import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:japanese_api/japanese_api.dart';

import '../../data/api/api_error.dart';
import '../../data/event_queue.dart';
import '../../data/lesson_repository.dart';
import '../effects/correct_streak.dart';
import '../effects/effects_controller.dart';

/// Giai đoạn của một phiên học: giải thích → bài tập → hỏi lại câu sai một lần (R6) → tóm tắt.
enum LessonPhase { intro, exercises, retry, summary }

/// Câu trả lời đã chốt nhưng server chưa xác nhận (mất kết nối). Gửi lại với CÙNG `clientEventId`.
class PendingAnswer {
  const PendingAnswer({
    required this.exercise,
    required this.answer,
    required this.clientEventId,
    required this.answeredAt,
    required this.isRetry,
  });

  final Exercise exercise;
  final Object answer;
  final String clientEventId;
  final DateTime answeredAt;
  final bool isRetry;
}

/// Thời điểm trả lời được lưu để gửi lại sau khi có kết nối.
final lessonClockProvider = Provider<DateTime Function()>((_) => DateTime.now);

class LessonState {
  const LessonState({
    required this.session,
    required this.phase,
    required this.queue,
    required this.index,
    required this.answeredIds,
    required this.wrongIds,
    this.current,
    this.pending,
    this.submitting = false,
    this.completing = false,
    this.completeOffline = false,
    this.errorCode,
    this.summary,
    this.correctStreak = 0,
  });

  final LessonSession session;
  final LessonPhase phase;

  /// Các bài tập của giai đoạn hiện tại (toàn bộ ở `exercises`, các câu sai ở `retry`).
  final List<Exercise> queue;
  final int index;

  /// Bài tập đã có câu trả lời lượt chính được server xác nhận.
  final Set<String> answeredIds;
  final Set<String> wrongIds;

  /// Kết quả của câu đang hiển thị (phản hồi tức thì); `null` khi chưa trả lời.
  final AnswerResult? current;
  final PendingAnswer? pending;
  final bool submitting;
  final bool completing;

  /// Chưa lưu được kết quả khi hoàn thành do mất kết nối: không báo hoàn thành (R12).
  final bool completeOffline;
  final String? errorCode;
  final SessionSummary? summary;

  /// Số câu đúng liên tiếp (chỉ lượt chính) trong phiên này (spec 005, US4). Chỉ nằm trong bộ nhớ: mất khi
  /// controller bị hủy, không lưu, không gọi mạng.
  final int correctStreak;

  Exercise? get exercise => index < queue.length ? queue[index] : null;
  bool get isLastQuestion => index >= queue.length - 1;

  LessonState copyWith({
    LessonPhase? phase,
    List<Exercise>? queue,
    int? index,
    Set<String>? answeredIds,
    Set<String>? wrongIds,
    AnswerResult? current,
    bool clearCurrent = false,
    PendingAnswer? pending,
    bool clearPending = false,
    bool? submitting,
    bool? completing,
    bool? completeOffline,
    String? errorCode,
    bool clearError = false,
    SessionSummary? summary,
    int? correctStreak,
  }) {
    return LessonState(
      session: session,
      phase: phase ?? this.phase,
      queue: queue ?? this.queue,
      index: index ?? this.index,
      answeredIds: answeredIds ?? this.answeredIds,
      wrongIds: wrongIds ?? this.wrongIds,
      current: clearCurrent ? null : (current ?? this.current),
      pending: clearPending ? null : (pending ?? this.pending),
      submitting: submitting ?? this.submitting,
      completing: completing ?? this.completing,
      completeOffline: completeOffline ?? this.completeOffline,
      errorCode: clearError ? null : (errorCode ?? this.errorCode),
      summary: summary ?? this.summary,
      correctStreak: correctStreak ?? this.correctStreak,
    );
  }
}

/// Điều khiển một phiên học. `arg` là id mục kế hoạch (hoặc id đơn vị "học thêm"); mở lại cùng id thì
/// server trả lại đúng phiên dở dang nên tiếp tục từ câu chưa trả lời (FR-020).
class LessonController
    extends AutoDisposeFamilyAsyncNotifier<LessonState, String> {
  late LessonRepository _repo;
  late DateTime Function() _now;

  @override
  Future<LessonState> build(String arg) async {
    _repo = ref.watch(lessonRepositoryProvider);
    _now = ref.watch(lessonClockProvider);

    final session = await _repo.startSession(arg);
    final sessionId = session.id!;
    final answered = <String?, LessonSessionAnsweredInner>{
      for (final answer in session.answered ?? <LessonSessionAnsweredInner>[])
        answer.exerciseId: answer,
    };
    try {
      await _repo.flushPending(
        sessionId,
        onAnswer: (answer) => answered[answer.exerciseId] = answer,
      );
    } on ApiError {
      // Giữ phần chưa được xác nhận trong hàng đợi nếu kết nối lại bị gián đoạn.
    }
    final initial = _initialState(session, answered.values);
    if (initial.phase != LessonPhase.summary) return initial;
    // Mọi câu đã có kết quả (hoặc phiên đã xong): lấy tóm tắt từ server (hoàn thành là idempotent).
    try {
      return initial.copyWith(summary: await _repo.complete(session.id!));
    } on ApiError catch (e) {
      if (!e.isNetwork) rethrow;
      return initial.copyWith(completeOffline: true);
    }
  }

  LessonState _initialState(
    LessonSession session,
    Iterable<LessonSessionAnsweredInner> results,
  ) {
    final exercises = session.exercises ?? const <Exercise>[];
    final answered = <String>{
      for (final a in results)
        if (a.exerciseId != null) a.exerciseId!,
    };
    final wrong = <String>{
      for (final a in results)
        if (a.exerciseId != null && a.isCorrect == false) a.exerciseId!,
    };
    final base = LessonState(
      session: session,
      phase: LessonPhase.intro,
      queue: exercises,
      index: 0,
      answeredIds: answered,
      wrongIds: wrong,
    );
    if (session.status == LessonSessionStatusEnum.completed ||
        (exercises.isNotEmpty && answered.length >= exercises.length)) {
      // Đã trả lời hết: chỉ còn hỏi lại câu sai (nếu có) rồi hoàn thành.
      return _afterExercises(base);
    }
    // Phiên ôn tập (US3) không có phần giải thích: vào thẳng câu hỏi đầu tiên.
    if (answered.isEmpty) {
      return session.kind == LessonSessionKindEnum.review &&
              exercises.isNotEmpty
          ? base.copyWith(phase: LessonPhase.exercises)
          : base;
    }
    final firstOpen = exercises.indexWhere((e) => !answered.contains(e.id));
    return base.copyWith(phase: LessonPhase.exercises, index: firstOpen);
  }

  LessonState _afterExercises(LessonState s) {
    final retry = s.queue.where((e) => s.wrongIds.contains(e.id)).toList();
    if (retry.isNotEmpty &&
        s.session.status != LessonSessionStatusEnum.completed) {
      return s.copyWith(
        phase: LessonPhase.retry,
        queue: retry,
        index: 0,
        clearCurrent: true,
      );
    }
    return s.copyWith(phase: LessonPhase.summary);
  }

  LessonState get _s => state.requireValue;

  /// Từ phần giải thích sang bài tập.
  void startExercises() {
    final s = _s;
    if (s.phase != LessonPhase.intro) return;
    if (s.queue.isEmpty) {
      finish();
      return;
    }
    state = AsyncData(s.copyWith(phase: LessonPhase.exercises, index: 0));
  }

  /// Chốt đáp án của câu hiện tại; server chấm và trả phản hồi tức thì (FR-018).
  Future<void> submit(Object answer) async {
    final s = _s;
    final exercise = s.exercise;
    if (exercise == null || s.submitting || s.current != null) return;
    final pending = PendingAnswer(
      exercise: exercise,
      answer: answer,
      clientEventId: EventQueue.newEventId(),
      answeredAt: _now(),
      isRetry: s.phase == LessonPhase.retry,
    );
    await _send(pending);
  }

  /// Gửi lại câu trả lời đang chờ (cùng `clientEventId`).
  Future<void> retryPending() async {
    final pending = _s.pending;
    if (pending != null && !_s.submitting) await _send(pending);
  }

  Future<void> _send(PendingAnswer p) async {
    state = AsyncData(_s.copyWith(submitting: true, clearError: true));
    try {
      final result = await _repo.submitAnswer(
        sessionId: _s.session.id!,
        exerciseId: p.exercise.id,
        answer: p.answer,
        clientEventId: p.clientEventId,
        answeredAt: p.answeredAt,
        isRetry: p.isRetry,
      );
      final s = _s;
      final wrong = Set<String>.of(s.wrongIds);
      final answered = Set<String>.of(s.answeredIds);
      var streak = CorrectStreak(s.correctStreak);
      int? milestone;
      if (!p.isRetry) {
        answered.add(p.exercise.id);
        if (result.isCorrect == false) wrong.add(p.exercise.id);
        // Kết quả trùng không phải câu mới (nhất quán với hiệu ứng): không đổi bộ đếm.
        if (result.duplicate != true) {
          final step = streak.record(correct: result.isCorrect ?? false);
          streak = step.next;
          milestone = step.milestone;
        }
      }
      state = AsyncData(
        s.copyWith(
          current: result,
          clearPending: true,
          submitting: false,
          answeredIds: answered,
          wrongIds: wrong,
          correctStreak: streak.count,
        ),
      );
      _notifyAnswered(result, streakMilestone: milestone);
    } on ApiError catch (e) {
      state = AsyncData(
        e.isNetwork
            ? _s.copyWith(pending: p, submitting: false)
            : _s.copyWith(
                clearPending: true,
                submitting: false,
                errorCode: e.code,
              ),
      );
    }
  }

  /// Phát hiệu ứng phản hồi cho kết quả MỚI của server (FR-001/002). Kết quả trùng (`duplicate == true`, gửi lại
  /// một câu đã ghi) không phát lại; khôi phục phiên dở và xả hàng đợi ngoại tuyến không đi qua đây. Hiệu ứng
  /// chỉ phụ thêm: mọi lỗi bị nuốt để không làm hỏng luồng học, và không đọc tốc độ trả lời (FR-009).
  void _notifyAnswered(AnswerResult result, {int? streakMilestone}) {
    if (result.duplicate == true) return;
    try {
      ref
          .read(effectsControllerProvider.notifier)
          .onAnswer(
            correct: result.isCorrect ?? false,
            streakMilestone: streakMilestone,
          );
    } on Object {
      // Bỏ qua: xem ghi chú ở trên.
    }
  }

  /// Chúc mừng thành tựu/hoàn thành ngày của lần hoàn thành MỚI (spec 005, US2): server chỉ trả `celebrations`
  /// ở lần `complete` thực sự hoàn thành phiên và vắng khi gọi lại, nên client không tự tính mốc nào. Hiệu ứng
  /// chỉ phụ thêm: mọi lỗi bị nuốt để không làm hỏng việc hiện tóm tắt bài.
  void _notifyCelebrations(SessionSummary summary) {
    final celebrations = summary.celebrations;
    if (celebrations == null) return;
    try {
      ref.read(effectsControllerProvider.notifier).onCelebrations(celebrations);
    } on Object {
      // Bỏ qua: xem ghi chú ở trên.
    }
  }

  /// Sang câu kế tiếp sau khi xem phản hồi; hết câu thì sang hỏi lại hoặc hoàn thành.
  Future<void> next() async {
    final s = _s;
    if (s.current == null) return;
    if (!s.isLastQuestion) {
      state = AsyncData(s.copyWith(index: s.index + 1, clearCurrent: true));
      return;
    }
    if (s.phase == LessonPhase.exercises) {
      final after = _afterExercises(s.copyWith(clearCurrent: true));
      if (after.phase == LessonPhase.retry) {
        state = AsyncData(after);
        return;
      }
    }
    await finish();
  }

  /// Hoàn thành phiên. Chưa lưu hết (mất kết nối) thì KHÔNG báo hoàn thành, cho phép thử lại.
  Future<void> finish() async {
    final s = _s;
    if (s.completing) return;
    state = AsyncData(
      s.copyWith(completing: true, completeOffline: false, clearError: true),
    );
    try {
      final summary = await _repo.complete(s.session.id!);
      state = AsyncData(
        _s.copyWith(
          phase: LessonPhase.summary,
          summary: summary,
          completing: false,
          clearCurrent: true,
        ),
      );
      _notifyCelebrations(summary);
    } on ApiError catch (e) {
      state = AsyncData(
        e.isNetwork
            ? _s.copyWith(completing: false, completeOffline: true)
            : _s.copyWith(completing: false, errorCode: e.code),
      );
    }
  }
}

final lessonControllerProvider = AsyncNotifierProvider.autoDispose
    .family<LessonController, LessonState, String>(LessonController.new);
