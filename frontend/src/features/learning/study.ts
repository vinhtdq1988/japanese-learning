import { useLayoutEffect, useRef, useState } from 'react';
import { ApiError } from '../../api/http';
import { messages, type Language } from '../../ui/messages';

export const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
export const goals = ['daily_conversation', 'jlpt', 'work'];
export const skills = ['vocabulary', 'grammar', 'kanji', 'reading', 'writing'];
export interface StudySettings {
  currentLevel?: string;
  goalType?: string;
  targetLevel?: string | null;
  targetDate?: string | null;
  dailyMinutes?: number;
  skills?: string[];
  prioritizedSkill?: string | null;
  placementResultId?: string | null;
  timezone?: string;
}
export interface StudyDefaults {
  practiceMinDailyMinutes: number;
  items: { dailyMinutes: number; skills: string[] }[];
}
export interface Summary {
  correct: number;
  total: number;
  minutesSpent: number;
  dayCompleted: boolean;
  celebrations?: {
    dayCompleted: boolean;
    achievements: { code: string; name: string; description: string }[];
  };
}

export interface PlanItem {
  id: string;
  type: 'new_unit' | 'review_batch';
  title: string;
  estMinutes: number;
  status: 'pending' | 'in_progress' | 'completed';
  itemCount: number | null;
  masterableUnitId?: string;
}

export interface DailyPlan {
  id: string;
  localDate: string;
  budgetMinutes: number;
  estimatedMinutes: number;
  items: PlanItem[];
  summary?: Omit<Summary, 'celebrations'>;
  notice?: string | null;
  encouragement?: { message: string };
  suggestedExtra?: { id: string; title: string; estMinutes: number };
}

export function planNext(items: PlanItem[]) {
  const item =
    items.find(({ status }) => status === 'in_progress') ??
    items.find(({ status }) => status === 'pending');
  if (item) return { state: 'ready', item } as const;
  return { state: items.length ? 'completed' : 'empty' } as const;
}

export function planItemLabel(item: PlanItem, lang: Language) {
  const m = messages[lang];
  if (item.status === 'completed') return m.viewResults;
  if (item.status === 'in_progress') return m.next;
  return item.type === 'review_batch' ? m.startReview : m.startLesson;
}

export function planLoadError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 409 && error.code === 'PATH_PAUSED') return 'paused';
    if (error.status === 404 && error.code === 'NOT_FOUND') return 'missing';
  }
  return 'error';
}
export function studyError(error: unknown, lang: Language) {
  const m = messages[lang];
  if (error instanceof ApiError) {
    if (error.code === 'CLASS_MANAGED') return m.classNotice;
    if (error.code === 'PRACTICE_LOCKED') return m.practiceLocked;
    if (error.code === 'PATH_PAUSED') return m.pathPaused;
    if (error.status === 404 && error.code === 'CONTENT_EXHAUSTED') {
      if (error.fields?.suggestion === 'raise_level') return m.extraRaiseLevel;
      if (error.fields?.suggestion === 'add_skill') return m.extraAddSkill;
      return m.extraExhausted;
    }
    return error.message || m.stateErrorTitle;
  }
  return m.stateErrorTitle;
}

export function useMutation(lang: Language) {
  const flight = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useLayoutEffect(() => () => flight.current?.abort(), []);
  async function run(action: (signal: AbortSignal) => Promise<void>) {
    if (flight.current) return;
    const controller = new AbortController();
    flight.current = controller;
    setBusy(true);
    setError('');
    try {
      await action(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) setError(studyError(error, lang));
    } finally {
      flight.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return { busy, error, setError, run };
}
