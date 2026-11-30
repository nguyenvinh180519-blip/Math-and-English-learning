/**
 * Simplified SM-2 Spaced Repetition Engine
 * Tracks mastery state: 'Mới' | 'Đang học' | 'Cần ôn gấp' | 'Thành thạo'
 */

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialProgress(meta = {}) {
  return {
    questionId: meta.questionId || '',
    deckId: meta.deckId || '',
    subject: meta.subject || 'toan',
    level: meta.level || 'cap-2',
    topic: meta.topic || 'Chung',
    promptPreview: meta.promptPreview || '',
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
    nextReview: 0,
    lastReviewed: 0,
    correctCount: 0,
    wrongCount: 0,
    totalResponseMs: 0,
    avgResponseMs: 0,
  };
}

/**
 * Compute quality grade (0-5) from correctness & response time.
 */
export function computeQuality(isCorrect, responseMs = 5000) {
  if (!isCorrect) return 1;
  if (responseMs <= 5000) return 5;
  if (responseMs <= 12000) return 4;
  return 3;
}

/**
 * Update SM-2 record after a user answers a question.
 */
export function updateSM2Record(existing, isCorrect, responseMs = 5000, meta = {}) {
  const prev = existing ? { ...existing } : createInitialProgress(meta);
  const now = Date.now();
  const quality = computeQuality(isCorrect, responseMs);

  let { repetitions, interval, easeFactor } = prev;

  if (quality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const correctCount = prev.correctCount + (isCorrect ? 1 : 0);
  const wrongCount = prev.wrongCount + (isCorrect ? 0 : 1);
  const totalAttempts = correctCount + wrongCount;
  const totalResponseMs = (prev.totalResponseMs || 0) + responseMs;

  return {
    ...prev,
    ...meta,
    repetitions,
    interval,
    easeFactor: Number(easeFactor.toFixed(2)),
    nextReview: now + interval * DAY_MS,
    lastReviewed: now,
    correctCount,
    wrongCount,
    totalResponseMs,
    avgResponseMs: totalAttempts > 0 ? Math.round(totalResponseMs / totalAttempts) : 0,
  };
}

export function getMasteryStatus(record) {
  if (!record || (record.correctCount === 0 && record.wrongCount === 0)) {
    return 'Mới';
  }
  const now = Date.now();
  const isDue = record.nextReview > 0 && record.nextReview <= now;

  if (record.repetitions === 0 || (record.wrongCount > record.correctCount) || (isDue && record.wrongCount > 0)) {
    return 'Cần ôn gấp';
  }
  if (record.repetitions >= 3 && record.easeFactor >= 2.2 && record.correctCount >= record.wrongCount * 2) {
    return 'Thành thạo';
  }
  return 'Đang học';
}

export const MASTERY_BADGE_STYLES = {
  'Mới': 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700',
  'Đang học': 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  'Cần ôn gấp': 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  'Thành thạo': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
};
