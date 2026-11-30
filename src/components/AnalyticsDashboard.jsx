import React, { useMemo } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Brain,
  CheckCircle2,
  Flame,
  Swords,
  Target,
  TrendingUp,
} from 'lucide-react';
import { SUBJECT_LABELS, LEVEL_LABELS, parseMarkdownDeck } from '../utils/markdownParser';
import { getMasteryStatus, MASTERY_BADGE_STYLES } from '../utils/sm2';
import RichText from './RichText';

function AccuracyBar({ label, correct, total }) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const barColor =
    pct >= 80
      ? 'bg-emerald-500'
      : pct >= 55
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-2">
          {label}
        </span>
        <span className="font-mono font-bold text-slate-600 dark:text-slate-300 shrink-0">
          {pct}% ({correct}/{total})
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function AnalyticsDashboard({
  decks,
  progressMap,
  battleHistory,
  onPracticeWeakQuestions,
}) {
  const analytics = useMemo(() => {
    const allParsedQuestions = new Map();
    decks.forEach((deck) => {
      const parsed = parseMarkdownDeck(deck.markdown, deck.id);
      parsed.questions.forEach((q) => {
        allParsedQuestions.set(q.id, {
          ...q,
          subject: parsed.meta.subject,
          level: parsed.meta.level,
          deckTitle: parsed.meta.title,
        });
      });
    });

    const records = Object.values(progressMap || {});
    let totalCorrect = 0;
    let totalWrong = 0;

    const bySubject = {};
    const byLevel = {};
    const byTopic = {};
    const masteryCounts = {
      'Mới': 0,
      'Đang học': 0,
      'Cần ôn gấp': 0,
      'Thành thạo': 0,
    };

    // Count all questions in decks for mastery distribution
    allParsedQuestions.forEach((q, qId) => {
      const status = getMasteryStatus(progressMap[qId]);
      masteryCounts[status] = (masteryCounts[status] || 0) + 1;
    });

    const weakList = [];

    records.forEach((rec) => {
      const c = rec.correctCount || 0;
      const w = rec.wrongCount || 0;
      const attempts = c + w;
      if (attempts === 0) return;

      totalCorrect += c;
      totalWrong += w;

      const subj = rec.subject || 'toan';
      const lvl = rec.level || 'cap-2';
      const topic = rec.topic || 'Tổng hợp';

      if (!bySubject[subj]) bySubject[subj] = { correct: 0, total: 0 };
      bySubject[subj].correct += c;
      bySubject[subj].total += attempts;

      if (!byLevel[lvl]) byLevel[lvl] = { correct: 0, total: 0 };
      byLevel[lvl].correct += c;
      byLevel[lvl].total += attempts;

      if (!byTopic[topic]) byTopic[topic] = { correct: 0, total: 0 };
      byTopic[topic].correct += c;
      byTopic[topic].total += attempts;

      if (w > 0) {
        const questionObj = allParsedQuestions.get(rec.questionId);
        weakList.push({
          rec,
          questionObj,
          accuracy: Math.round((c / attempts) * 100),
          status: getMasteryStatus(rec),
        });
      }
    });

    weakList.sort((a, b) => {
      if (b.rec.wrongCount !== a.rec.wrongCount) {
        return b.rec.wrongCount - a.rec.wrongCount;
      }
      return a.accuracy - b.accuracy;
    });

    const totalAttempts = totalCorrect + totalWrong;
    const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    return {
      totalQuestions: allParsedQuestions.size,
      totalAttempts,
      overallAccuracy,
      masteryCounts,
      bySubject,
      byLevel,
      byTopic,
      weakList,
    };
  }, [decks, progressMap]);

  const playableWeakQuestions = analytics.weakList
    .filter((item) => Boolean(item.questionObj))
    .map((item) => item.questionObj);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Tỷ lệ chính xác</span>
            <Target className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {analytics.overallAccuracy}%
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Trên {analytics.totalAttempts} lượt trả lời
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Cần ôn gấp</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            {analytics.masteryCounts['Cần ôn gấp'] || 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Ưu tiên lặp lại ngắt quãng</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Thành thạo</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {analytics.masteryCounts['Thành thạo'] || 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            / {analytics.totalQuestions} tổng câu hỏi
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Trận đã đấu</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {battleHistory.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Thắng {battleHistory.filter((b) => b.victory).length} trận
          </div>
        </div>
      </div>

      {/* SM-2 Mastery Distribution */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <Brain className="w-4 h-4 text-indigo-500" />
          Phân bố mức độ thành thạo (SM-2 Spaced Repetition)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {['Mới', 'Đang học', 'Cần ôn gấp', 'Thành thạo'].map((status) => (
            <div
              key={status}
              className={`p-3 rounded-xl border text-center ${MASTERY_BADGE_STYLES[status]}`}
            >
              <div className="text-xl font-extrabold">{analytics.masteryCounts[status] || 0}</div>
              <div className="text-xs font-semibold mt-0.5">{status}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Accuracy Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* By Subject */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            Theo Môn học
          </h3>
          {Object.keys(analytics.bySubject).length === 0 ? (
            <p className="text-xs text-slate-400 py-4">Chưa có dữ liệu thi đấu.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(analytics.bySubject).map(([subj, stats]) => (
                <AccuracyBar
                  key={subj}
                  label={SUBJECT_LABELS[subj] || subj}
                  correct={stats.correct}
                  total={stats.total}
                />
              ))}
            </div>
          )}
        </div>

        {/* By Level */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            Theo Cấp học
          </h3>
          {Object.keys(analytics.byLevel).length === 0 ? (
            <p className="text-xs text-slate-400 py-4">Chưa có dữ liệu thi đấu.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(analytics.byLevel).map(([lvl, stats]) => (
                <AccuracyBar
                  key={lvl}
                  label={LEVEL_LABELS[lvl] || lvl}
                  correct={stats.correct}
                  total={stats.total}
                />
              ))}
            </div>
          )}
        </div>

        {/* By Sub-topic */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <Target className="w-4 h-4 text-amber-500" />
            Theo Chủ đề con
          </h3>
          {Object.keys(analytics.byTopic).length === 0 ? (
            <p className="text-xs text-slate-400 py-4">Chưa có dữ liệu thi đấu.</p>
          ) : (
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {Object.entries(analytics.byTopic).map(([topic, stats]) => (
                <AccuracyBar
                  key={topic}
                  label={topic}
                  correct={stats.correct}
                  total={stats.total}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Missed Questions + Instant Weak Practice */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Top câu hay sai nhất
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hệ thống tự động gom các câu có tỷ lệ sai cao để bạn phục thù ngay.
            </p>
          </div>

          <button
            type="button"
            disabled={playableWeakQuestions.length === 0}
            onClick={() => onPracticeWeakQuestions(playableWeakQuestions)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-rose-600 to-orange-600 text-white shadow-md shadow-rose-500/20 hover:from-rose-500 hover:to-orange-500 disabled:opacity-40 transition"
          >
            <Swords className="w-4 h-4" />
            Luyện tập ngay các câu yếu ({playableWeakQuestions.length})
          </button>
        </div>

        {analytics.weakList.length === 0 ? (
          <div className="text-center py-10 text-sm text-slate-400">
            Chưa có câu nào bị làm sai! Hãy vào Đấu trường Boss để thử thách bản thân.
          </div>
        ) : (
          <div className="space-y-2.5">
            {analytics.weakList.slice(0, 10).map(({ rec, questionObj, accuracy, status }) => (
              <div
                key={rec.questionId}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {SUBJECT_LABELS[rec.subject] || rec.subject} • {rec.topic}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${MASTERY_BADGE_STYLES[status]}`}
                    >
                      {status}
                    </span>
                  </div>
                  <div className="text-sm text-slate-800 dark:text-slate-200 line-clamp-2">
                    <RichText
                      text={questionObj?.prompt || rec.promptPreview || rec.questionId}
                      inline
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-xs">
                  <div className="text-right">
                    <div className="font-bold text-rose-600 dark:text-rose-400">
                      Sai {rec.wrongCount} lần
                    </div>
                    <div className="text-slate-400">Chính xác {accuracy}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
