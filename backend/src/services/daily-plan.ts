import {
  findPlan,
  getUnitInfo,
  insertPlanIfAbsent,
  insertPlanItems,
  lastNewUnitPlanKinds,
  lastPracticeKind,
  listPlanItems,
  lockDailyPlan,
  previousPlanKind,
  replacePendingPlanLessons,
  reviewFacetsColumn,
  type DailyPlanItemRow,
  type DailyPlanRow,
} from '../db/repositories/plans.js';
import { loadUnitProgress } from '../db/repositories/paths.js';
import {
  latestActiveDay,
  listPausePeriods,
  listUserIntervals,
} from '../db/repositories/progress.js';
import { listDueReviewItems } from '../db/repositories/review.js';
import {
  countPrimaryResults,
  listPlanSessionIds,
  listSessionIntervals,
  markPlanCompleted,
} from '../db/repositories/sessions.js';
import { unionDurationSeconds } from '../domain/intervals.js';
import { isPracticeEligible } from '../domain/practice.js';
import { decodeReviewKey, encodeReviewKey } from '../domain/review-key.js';
import { localize } from '../domain/i18n.js';
import { AppError, type Language, type Skill } from '../domain/types.js';
import { localToday } from '../engine/clock.js';
import type { CompetencyLevel } from '../engine/competency.js';
import {
  GAP_NOTICE,
  applyKanjiSlot,
  applyPracticeSlot,
  hasLearningGap,
  packReviewBatches,
  planDailyPlan,
  rankDueItems,
} from '../engine/daily-plan.js';
import { levelIndex, upcomingUnits, type PathParams } from '../engine/path.js';
import { loadCompetency, type Competency } from './competency.js';
import type { CatalogUnit } from './content-cache.js';
import type { ServiceDeps } from './deps.js';
import { buildEncouragement, type EncouragementDto } from './encouragement.js';
import type { SessionSummaryDto } from './lesson-session.js';
import {
  rankForContext,
  resolveLearningContext,
  type LearningContext,
} from './learning-context.js';
import { notOnboarded } from './path.js';

// Kế hoạch được lưu theo ngày địa phương. Chỉ thay các bài chưa bắt đầu khi tiến độ xác nhận đã học.

/** Mã thông báo gắn vào kế hoạch (`DailyPlan.notice`). */
export const PLAN_NOTICES = {
  /** Đã học hết nội dung phù hợp và không có bài ôn đến hạn. */
  contentExhausted: 'content_exhausted',
  /** Còn nội dung nhưng không đơn vị nào vừa quỹ thời gian hôm nay. */
  noFittingUnit: 'no_fitting_unit',
  /** Kế hoạch được lập lại ở mức xử lý được sau khoảng nghỉ ≥ 2 ngày (FR-015); không hiển thị "nợ". */
  replannedAfterGap: GAP_NOTICE,
} as const;

export interface PlanItemDto {
  id: string;
  type: 'new_unit' | 'review_batch';
  /** Kỹ năng của đơn vị với `new_unit` (client hiển thị nhãn Kanji); null với `review_batch`. */
  kind: Skill | null;
  title: string;
  estMinutes: number;
  status: 'pending' | 'in_progress' | 'completed';
  itemCount: number | null;
  /** Mức năng lực của KỸ NĂNG của đơn vị với `new_unit` (spec 007); null với `review_batch`. */
  competency: CompetencyLevel | null;
  masterableUnitId?: string;
}

export interface DailyPlanDto {
  id: string;
  localDate: string;
  budgetMinutes: number;
  estimatedMinutes: number;
  status: 'open' | 'completed';
  items: PlanItemDto[];
  notice: string | null;
  /**
   * Chỉ có khi người học đã chọn Kanji và đã học hết bài Kanji phù hợp trình độ (FR-013); tách khỏi `notice`
   * để không đè thông báo khoảng nghỉ/hết nội dung chung. Kế hoạch vẫn có bài kỹ năng khác và ôn tập.
   */
  kanjiNotice?: KanjiNoticeDto;
  /**
   * Lời khích lệ của `GET /today` (spec 007, FR-026): trạng thái chọn tất định từ tiến độ đã ghi + câu theo ngôn ngữ
   * hồ sơ. Chỉ gắn ở `getTodayPlan` (không có ở `POST /today/extra`, không có khi lộ trình tạm dừng).
   */
  encouragement?: EncouragementDto;
  /** Chỉ có khi ngày đã hoàn thành: kết quả tổng hợp của mọi phiên trong kế hoạch (US2.3). */
  summary?: SessionSummaryDto;
  suggestedExtra?: { id: string; title: string; estMinutes: number };
}

/** Tóm tắt kết quả của các phiên thuộc một kế hoạch ngày: đúng/tổng (lượt chính) và thời gian học. */
async function planSummary(
  deps: Pick<ServiceDeps, 'db'>,
  plan: DailyPlanRow,
): Promise<SessionSummaryDto> {
  const sessionIds = await listPlanSessionIds(deps.db, plan.id);
  const [{ correct, total }, intervals] = await Promise.all([
    countPrimaryResults(deps.db, sessionIds),
    listSessionIntervals(deps.db, sessionIds),
  ]);
  return {
    correct,
    total,
    minutesSpent: Math.round((unionDurationSeconds(intervals) / 60) * 10) / 10,
    dayCompleted: true,
  };
}

export interface KanjiNoticeDto {
  code: 'kanji_exhausted';
  suggestion: 'raise_level' | 'content_exhausted';
}

/**
 * Thông báo hết bài Kanji (FR-013): người học đã chọn Kanji nhưng không còn bài Kanji sắp tới trong khoảng
 * trình độ của lộ trình. Gợi ý `raise_level` khi còn bài Kanji `active` ở trình độ cao hơn (≤ N3), ngược lại
 * `content_exhausted`. Hàm thuần để kiểm thử.
 */
export function computeKanjiNotice(
  params: Pick<PathParams, 'levelRange'>,
  skills: readonly string[],
  upcoming: readonly Pick<CatalogUnit, 'kind'>[],
  catalog: readonly Pick<CatalogUnit, 'kind' | 'level'>[],
): KanjiNoticeDto | null {
  if (!skills.includes('kanji')) return null;
  if (upcoming.some((u) => u.kind === 'kanji')) return null;
  const ceiling = levelIndex(params.levelRange[1]);
  const higher = catalog.some((u) => u.kind === 'kanji' && levelIndex(u.level) > ceiling);
  return { code: 'kanji_exhausted', suggestion: higher ? 'raise_level' : 'content_exhausted' };
}

const REVIEW_TITLE: Record<Language, string> = { vi: 'Ôn tập', en: 'Review' };

async function toDto(
  deps: Pick<ServiceDeps, 'db'>,
  plan: DailyPlanRow,
  language: Language,
  competency: Competency,
  kanjiNotice: KanjiNoticeDto | null = null,
  canMarkMastered = false,
): Promise<DailyPlanDto> {
  const items = await listPlanItems(deps.db, plan.id);
  const units = await getUnitInfo(
    deps.db,
    items.flatMap((i) => (i.unitId ? [i.unitId] : [])),
  );
  return {
    id: plan.id,
    localDate: plan.localDate,
    budgetMinutes: plan.budgetMinutes,
    estimatedMinutes: plan.estimatedMinutes,
    status: plan.status,
    notice: plan.notice,
    ...(kanjiNotice ? { kanjiNotice } : {}),
    ...(plan.status === 'completed' ? { summary: await planSummary(deps, plan) } : {}),
    items: items.map((i) => ({
      id: i.id,
      type: i.type,
      kind: i.type === 'new_unit' && i.unitId ? (units.get(i.unitId)?.kind ?? null) : null,
      title:
        i.type === 'review_batch'
          ? REVIEW_TITLE[language]
          : localize(i.unitId ? units.get(i.unitId)?.title : undefined, language),
      estMinutes: i.estMinutes,
      status: i.status,
      itemCount: i.type === 'review_batch' ? (i.reviewItemIds?.length ?? 0) : null,
      ...(canMarkMastered && i.status === 'pending' && i.unitId
        ? { masterableUnitId: i.unitId }
        : {}),
      competency:
        i.type === 'new_unit' && i.unitId && units.get(i.unitId)
          ? competency.skillLevel(units.get(i.unitId)!.kind)
          : null,
    })),
  };
}

async function generatePlan(
  deps: ServiceDeps,
  userId: string,
  ctx: LearningContext,
  localDate: string,
): Promise<void> {
  // Nguồn học (cá nhân hay lớp) quyết định hồ sơ hiệu lực: phút/ngày, kỹ năng, tạm dừng (spec 004, O6).
  const profile = ctx.profile;
  const ranked = await rankForContext(deps, userId, ctx);
  const upcoming = upcomingUnits(ranked);
  const previousKind = await previousPlanKind(deps.db, userId, localDate);
  const budgetMinutes = profile.dailyMinutes ?? 0;
  // Suất Kanji (research K5): bảo đảm bài Kanji có mặt từ ngày đầu và tối thiểu cách một ngày có bài mới;
  // no-op khi người học không chọn Kanji nên kế hoạch cũ giống hệt (FR-009, SC-006).
  const lastKinds = await lastNewUnitPlanKinds(deps.db, userId, localDate);
  // Suất luyện đọc/viết (spec 007, data-model §3.2) đi TRƯỚC suất Kanji; `profile.skills` đã là kỹ năng hiệu
  // lực nên người dưới 30 phút (hoặc không chọn luyện) không bao giờ có ứng viên luyện được đẩy lên (I2, I3).
  const practiced = applyPracticeSlot(
    upcoming.map((u) => ({ unitId: u.id, estMinutes: u.estMinutes, kind: u.kind })),
    {
      skills: profile.skills,
      prioritizedSkill: profile.prioritizedSkill,
      lastNewUnitPlanKinds: lastKinds,
      lastPracticeKind: await lastPracticeKind(deps.db, userId, localDate),
      budgetMinutes,
    },
  );
  const candidates = applyKanjiSlot(practiced, {
    skills: profile.skills,
    prioritizedSkill: profile.prioritizedSkill,
    lastNewUnitPlanHadKanji: lastKinds === null ? null : lastKinds.includes('kanji'),
    budgetMinutes,
  });
  // Mục ôn đến hạn xếp theo ưu tiên (mục khó, quá hạn lâu nhất); mục không vừa quỹ hôm nay không bị
  // sửa `due_date` nên tiếp tục được ưu tiên ở ngày sau (T078, R7).
  // Khóa ghép `itemId[:facet]` (research K3) đi qua engine không đổi chữ ký; facet `item` giữ nguyên `itemId`.
  const dueRows = await listDueReviewItems(deps.db, userId, localDate);
  const rankedDue = rankDueItems(
    dueRows.map((r) => ({
      itemId: encodeReviewKey(r.itemId, r.facet),
      dueDate: r.dueDate,
      isHard: r.isHard,
    })),
    localDate,
  );
  const rankedIds = rankedDue.map((i) => i.itemId);

  const result = planDailyPlan({
    budgetMinutes,
    paused: profile.paused,
    newUnits: candidates,
    packReview: (minutes) =>
      packReviewBatches(rankedIds, minutes, deps.config.REVIEW_SECONDS_PER_ITEM),
    previousKind,
  });
  if (!result) throw new AppError(409, 'PATH_PAUSED', 'Lộ trình đang tạm dừng');

  // Khoảng nghỉ (T092, FR-015): kế hoạch đã bị chặn bởi 60% quỹ cho ôn nên luôn xử lý được; mục quá hạn
  // dư giữ nguyên `due_date` gốc nên tự được ưu tiên ở các ngày sau. Chỉ báo cho người học, không có "nợ".
  // Trong lớp chỉ khoảng tạm dừng của lớp áp dụng (pause_periods cá nhân bị bỏ qua, research O9).
  const [lastActive, pauses] = await Promise.all([
    latestActiveDay(deps.db, userId),
    ctx.source === 'class' ? Promise.resolve(ctx.pauses) : listPausePeriods(deps.db, userId),
  ]);
  const afterGap = hasLearningGap(lastActive, localDate, pauses);

  const notice =
    result.items.length > 0
      ? afterGap
        ? PLAN_NOTICES.replannedAfterGap
        : null
      : upcoming.length === 0
        ? PLAN_NOTICES.contentExhausted
        : PLAN_NOTICES.noFittingUnit;

  await deps.db.transaction(async (tx) => {
    const inserted = await insertPlanIfAbsent(tx, {
      userId,
      localDate,
      budgetMinutes: profile.dailyMinutes ?? 0,
      estimatedMinutes: result.estimatedMinutes,
      status: 'open',
      notice,
    });
    // Yêu cầu đồng thời khác đã tạo kế hoạch ngày này: dùng bản đó.
    if (!inserted) return;
    await insertPlanItems(
      tx,
      result.items.map((item, position) => {
        const pairs = item.type === 'review_batch' ? item.itemIds.map(decodeReviewKey) : null;
        return {
          planId: inserted.id,
          type: item.type,
          unitId: item.type === 'new_unit' ? item.unitId : null,
          reviewItemIds: pairs ? pairs.map((p) => p.itemId) : null,
          reviewFacets: pairs ? reviewFacetsColumn(pairs) : null,
          estMinutes: item.estMinutes,
          position,
          status: 'pending' as const,
        };
      }),
    );
  });
}

async function refreshLearnedLessons(
  deps: ServiceDeps,
  plan: DailyPlanRow,
  upcoming: readonly CatalogUnit[],
): Promise<DailyPlanRow> {
  const learnedUnits = async (db: Parameters<typeof loadUnitProgress>[0]) => {
    const progress = await loadUnitProgress(db, plan.userId);
    return new Set(
      [...progress]
        .filter(([, status]) => status === 'completed' || status === 'mastered')
        .map(([unitId]) => unitId),
    );
  };
  const isReplaceable = (item: DailyPlanItemRow, learned: ReadonlySet<string>) =>
    item.status === 'pending' && item.unitId !== null && learned.has(item.unitId);
  const [existingItems, existingLearned] = await Promise.all([
    listPlanItems(deps.db, plan.id),
    learnedUnits(deps.db),
  ]);
  if (!existingItems.some((item) => isReplaceable(item, existingLearned))) return plan;

  return deps.db.transaction(async (tx) => {
    const current = await lockDailyPlan(tx, plan.id);
    if (!current || current.status !== 'open') return current ?? plan;
    const items = await listPlanItems(tx, current.id);
    const learned = await learnedUnits(tx);
    const stale = items.filter((item) => isReplaceable(item, learned));
    if (stale.length === 0) return current;
    const kept = items.filter((item) => !isReplaceable(item, learned));
    const plannedIds = new Set(kept.map((item) => item.unitId));
    let estimatedMinutes = kept.reduce((sum, item) => sum + item.estMinutes, 0);
    const candidates = upcoming.filter((unit) => !learned.has(unit.id));
    const replacements = stale.flatMap((item) => {
      const unit = candidates.find(
        (candidate) =>
          !plannedIds.has(candidate.id) &&
          candidate.estMinutes + estimatedMinutes <= current.budgetMinutes,
      );
      if (!unit) return [];
      plannedIds.add(unit.id);
      estimatedMinutes += unit.estMinutes;
      return [
        {
          planId: current.id,
          type: 'new_unit' as const,
          unitId: unit.id,
          estMinutes: unit.estMinutes,
          position: item.position,
        },
      ];
    });
    await replacePendingPlanLessons(
      tx,
      current.id,
      stale.map((item) => item.id),
      replacements,
      estimatedMinutes,
    );
    const finished =
      replacements.length === 0 &&
      kept.length > 0 &&
      kept.every((item) => item.status === 'completed');
    if (finished) await markPlanCompleted(tx, current.id, deps.clock.now());
    return { ...current, estimatedMinutes, status: finished ? 'completed' : current.status };
  });
}

export function pickAcceleratedUnit<U extends { estMinutes: number }>(
  upcoming: readonly U[],
  budgetMinutes: number,
  actualSeconds: number,
): U | undefined {
  if (actualSeconds <= 0) return undefined;
  return upcoming.find((unit) => unit.estMinutes * 60 + actualSeconds <= budgetMinutes * 60);
}

/**
 * `GET /today`: sinh kế hoạch cho ngày địa phương và cập nhật bài chưa bắt đầu đã được học.
 * 409 `PATH_PAUSED` khi lộ trình đang tạm dừng (không có kế hoạch, không có ngày bỏ lỡ).
 */
export async function getTodayPlan(deps: ServiceDeps, userId: string): Promise<DailyPlanDto> {
  const ctx = await resolveLearningContext(deps, userId);
  if (!ctx) throw notOnboarded();
  const profile = ctx.profile;
  if (profile.paused) throw new AppError(409, 'PATH_PAUSED', 'Lộ trình đang tạm dừng');

  const localDate = localToday(deps.clock, profile.timezone);
  let plan = await findPlan(deps.db, userId, localDate);
  if (!plan) {
    await generatePlan(deps, userId, ctx, localDate);
    plan = await findPlan(deps.db, userId, localDate);
  }
  if (!plan) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy kế hoạch hôm nay');
  const upcoming = upcomingUnits(await rankForContext(deps, userId, ctx));
  if (plan.status === 'open') plan = await refreshLearnedLessons(deps, plan, upcoming);
  const kanjiNotice = profile.skills.includes('kanji')
    ? computeKanjiNotice(
        ctx.params,
        profile.skills,
        upcoming,
        await deps.contentCache.activeUnits(),
      )
    : null;
  const competency = await loadCompetency(deps, userId, profile.skills);
  const dto = await toDto(
    deps,
    plan,
    profile.language,
    competency,
    kanjiNotice,
    ctx.source === 'personal',
  );
  const next =
    plan.status === 'completed' && upcoming.length > 0
      ? pickAcceleratedUnit(
          upcoming,
          plan.budgetMinutes,
          unionDurationSeconds(await listUserIntervals(deps.db, userId, localDate)),
        )
      : undefined;
  return {
    ...dto,
    ...(next
      ? {
          suggestedExtra: {
            id: next.id,
            title: localize(next.title, profile.language),
            estMinutes: next.estMinutes,
          },
        }
      : {}),
    encouragement: await buildEncouragement(deps, userId, ctx, dto),
  };
}

// --- Học thêm (T065, US2.5) ---

export type ExhaustionSuggestion = 'raise_level' | 'add_skill' | 'content_exhausted';

/**
 * Gợi ý khi hết đơn vị phù hợp: còn nội dung ở trình độ cao hơn trong N5–N3 → nâng trình độ; còn nội dung
 * ở kỹ năng người học chưa chọn → thêm kỹ năng; ngược lại đã hết nội dung hiện có.
 */
export function suggestAfterExhaustion(
  params: Pick<PathParams, 'levelRange'>,
  skills: readonly string[],
  catalog: readonly Pick<CatalogUnit, 'kind' | 'level'>[],
): ExhaustionSuggestion {
  const ceiling = levelIndex(params.levelRange[1]);
  if (catalog.some((u) => skills.includes(u.kind) && levelIndex(u.level) > ceiling)) {
    return 'raise_level';
  }
  if (catalog.some((u) => !skills.includes(u.kind))) return 'add_skill';
  return 'content_exhausted';
}

const EXHAUSTED_MESSAGES: Record<ExhaustionSuggestion, string> = {
  raise_level:
    'Bạn đã học hết nội dung phù hợp ở trình độ hiện tại; có thể nâng trình độ để học tiếp',
  add_skill:
    'Bạn đã học hết nội dung của các kỹ năng đã chọn; có thể thêm kỹ năng khác để học tiếp',
  content_exhausted: 'Bạn đã học hết nội dung hiện có trong phiên bản này',
};

/**
 * `POST /today/extra`: đơn vị kế tiếp (qua `rankUnits`) ngoài kế hoạch hôm nay, KHÔNG ghi đè kế hoạch
 * mặc định. Trả `id` là id đơn vị; client bắt đầu học bằng `POST /sessions {planItemId: id}`.
 * Hết nội dung phù hợp → 404 `CONTENT_EXHAUSTED` kèm gợi ý trong `fields.suggestion`.
 */
export async function getExtraUnit(deps: ServiceDeps, userId: string): Promise<PlanItemDto> {
  const ctx = await resolveLearningContext(deps, userId);
  if (!ctx) throw notOnboarded();
  const profile = ctx.profile;
  if (profile.paused) throw new AppError(409, 'PATH_PAUSED', 'Lộ trình đang tạm dừng');

  const params = ctx.params;
  const ranked = await rankForContext(deps, userId, ctx);
  const plan = await findPlan(deps.db, userId, localToday(deps.clock, profile.timezone));
  const planned = new Set(
    plan
      ? (await listPlanItems(deps.db, plan.id)).flatMap((i) => (i.unitId ? [i.unitId] : []))
      : [],
  );

  const eligible = ranked.filter(
    (r) => (r.status === 'pending' || r.status === 'in_progress') && !planned.has(r.unit.id),
  );
  const accelerated =
    plan?.status === 'completed' && eligible.length > 0
      ? pickAcceleratedUnit(
          eligible.map((r) => r.unit),
          plan.budgetMinutes,
          unionDurationSeconds(await listUserIntervals(deps.db, userId, plan.localDate)),
        )
      : undefined;
  const next = eligible.find((r) => r.unit.id === accelerated?.id) ?? eligible[0];
  if (!next) {
    // Người chưa đủ 30 phút không bao giờ được mời bật luyện đọc/viết qua gợi ý "thêm kỹ năng" (spec 007).
    const eligible = isPracticeEligible(profile.dailyMinutes);
    const suggestion = suggestAfterExhaustion(
      params,
      profile.skills,
      (await deps.contentCache.activeUnits()).filter(
        (u) => eligible || (u.kind !== 'reading' && u.kind !== 'writing'),
      ),
    );
    throw new AppError(404, 'CONTENT_EXHAUSTED', EXHAUSTED_MESSAGES[suggestion], { suggestion });
  }
  return {
    id: next.unit.id,
    type: 'new_unit',
    kind: next.unit.kind,
    title: localize(next.unit.title, profile.language),
    estMinutes: next.unit.estMinutes,
    status: next.status === 'in_progress' ? 'in_progress' : 'pending',
    itemCount: null,
    competency: (await loadCompetency(deps, userId, profile.skills)).skillLevel(next.unit.kind),
  };
}
