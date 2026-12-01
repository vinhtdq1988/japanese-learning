import { useEffect, useRef, useState } from 'react';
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
export function studyError(error: unknown, lang: Language) {
  const m = messages[lang];
  if (error instanceof ApiError) {
    if (error.code === 'CLASS_MANAGED') return m.classNotice;
    if (error.code === 'PRACTICE_LOCKED') return m.practiceLocked;
    if (error.code === 'PATH_PAUSED') return m.pathPaused;
    return error.message || m.stateErrorTitle;
  }
  return m.stateErrorTitle;
}

export function useMutation(lang: Language) {
  const flight = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => () => flight.current?.abort(), []);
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
