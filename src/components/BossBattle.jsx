import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Flame,
  Heart,
  ShieldAlert,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Skull,
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  BookOpen,
} from 'lucide-react';
import { checkQuestionAnswer, SUBJECT_LABELS, LEVEL_LABELS } from '../utils/markdownParser';
import { soundEngine } from '../utils/sound';
import { speakEnglish, stopSpeaking } from '../utils/speech';
import { getMasteryStatus, MASTERY_BADGE_STYLES } from '../utils/sm2';
import RichText from './RichText';
import MathCheatSheet from './MathCheatSheet';

function getBossProfile(subject, level) {
  if (subject === 'toan') {
    if (level === 'dai-hoc' || level === 'cap-3') {
      return {
        name: 'Đại Ma Vương Tích Phân',
        emoji: '🧮',
        badge: 'Boss Giải Tích & Ma Trận',
        gradient: 'from-indigo-600 via-purple-600 to-fuchsia-600',
      };
    }
    return {
      name: 'Quỷ Vương Số Học',
      emoji: '📐',
      badge: 'Boss Đại Số & Hình Học',
      gradient: 'from-blue-600 via-indigo-600 to-cyan-600',
    };
  }
  if (level === 'dai-hoc') {
    return {
      name: 'Academic Sphinx',
      emoji: '🦉',
      badge: 'Boss Học Thuật & Đảo Ngữ',
      gradient: 'from-amber-600 via-orange-600 to-rose-600',
    };
  }
  return {
    name: 'Grammar Hydra',
    emoji: '🐉',
    badge: 'Boss Ngữ Pháp & Từ Vựng',
    gradient: 'from-emerald-600 via-teal-600 to-cyan-600',
  };
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function BossBattle({
  battleConfig,
  settings,
  progressMap,
  onRecordAnswer,
  onBattleComplete,
  onExit,
}) {
  const { title, subject, level, questions } = battleConfig;
  const bossProfile = useMemo(() => getBossProfile(subject, level), [subject, level]);

  const maxBossHp = Math.max(100, questions.length * 100);
  const maxPlayerHp = 100;
  const bossAttackDamage = Math.max(20, Math.ceil(maxPlayerHp / Math.max(3, Math.ceil(questions.length * 0.6))));

  const [qIndex, setQIndex] = useState(0);
  const [bossHp, setBossHp] = useState(maxBossHp);
  const [playerHp, setPlayerHp] = useState(maxPlayerHp);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const [selectedMcq, setSelectedMcq] = useState([]);
  const [clozeInputs, setClozeInputs] = useState([]);
  const [shortInput, setShortInput] = useState('');
  const [scramblePool, setScramblePool] = useState([]);
  const [scramblePicked, setScramblePicked] = useState([]);

  const [feedback, setFeedback] = useState(null); // { isCorrect, timedOut, damage, explanation }
  const [screenShake, setScreenShake] = useState(false);
  const [bossHitAnim, setBossHitAnim] = useState(false);
  const [floatingDmg, setFloatingDmg] = useState(null);
  const [showCheatSheet, setShowCheatSheet] = useState(subject === 'toan');

  const [timeLeft, setTimeLeft] = useState(settings.timerSeconds || 35);
  const [battleStatus, setBattleStatus] = useState('fighting'); // 'fighting' | 'victory' | 'defeat'
  const [resultsLog, setResultsLog] = useState([]);

  const questionStartRef = useRef(Date.now());
  const currentQuestion = questions[qIndex];

  // Reset per-question input state
  useEffect(() => {
    if (!currentQuestion) return;
    setSelectedMcq([]);
    setClozeInputs(Array(currentQuestion.blanks?.length || 0).fill(''));
    setShortInput('');
    if (currentQuestion.type === 'scramble') {
      const indexed = currentQuestion.scrambleAnswer.map((word, idx) => ({
        id: `${idx}_${word}`,
        word,
      }));
      setScramblePool(shuffleArray(indexed));
      setScramblePicked([]);
    } else {
      setScramblePool([]);
      setScramblePicked([]);
    }
    setFeedback(null);
    setTimeLeft(settings.timerSeconds || 35);
    questionStartRef.current = Date.now();
  }, [qIndex, currentQuestion, settings.timerSeconds]);

  // Countdown timer
  useEffect(() => {
    if (battleStatus !== 'fighting' || feedback || !settings.timerEnabled) return undefined;
    if (timeLeft <= 0) {
      handleSubmitAnswer(true);
      return undefined;
    }
    const timer = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, battleStatus, feedback, settings.timerEnabled]);

  useEffect(() => () => stopSpeaking(), []);

  const triggerShake = () => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 480);
  };

  const triggerBossHit = (dmgText, isCrit) => {
    setBossHitAnim(true);
    setFloatingDmg({ id: Date.now(), text: dmgText, isCrit });
    setTimeout(() => setBossHitAnim(false), 420);
    setTimeout(() => setFloatingDmg(null), 950);
  };

  const handleSubmitAnswer = (timedOut = false) => {
    if (feedback || !currentQuestion || battleStatus !== 'fighting') return;

    const responseMs = Math.max(500, Date.now() - questionStartRef.current);
    let userAnswer = null;

    if (currentQuestion.type === 'mcq') userAnswer = selectedMcq;
    else if (currentQuestion.type === 'cloze') userAnswer = clozeInputs;
    else if (currentQuestion.type === 'short') userAnswer = shortInput;
    else if (currentQuestion.type === 'scramble') userAnswer = scramblePicked.map((p) => p.word);

    const isCorrect = !timedOut && checkQuestionAnswer(currentQuestion, userAnswer, subject);

    onRecordAnswer(currentQuestion, isCorrect, responseMs, {
      subject,
      level,
      topic: currentQuestion.topic,
    });

    setResultsLog((prev) => [
      ...prev,
      { question: currentQuestion, isCorrect, timedOut },
    ]);

    if (isCorrect) {
      const nextCombo = combo + 1;
      const multiplier = nextCombo >= 3 ? 1.5 : nextCombo === 2 ? 1.25 : 1;
      const dmg = Math.round(100 * multiplier);
      const nextBossHp = Math.max(0, bossHp - dmg);

      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectCount((c) => c + 1);
      setBossHp(nextBossHp);

      if (nextCombo >= 2) {
        soundEngine.playCrit(nextCombo);
        triggerShake();
        triggerBossHit(`-${dmg} CRIT x${nextCombo}!`, true);
      } else {
        soundEngine.playHit(nextCombo);
        triggerBossHit(`-${dmg}`, false);
      }

      // Auto-read English target sentence on Cloze or Scramble completion
      if (
        subject === 'tieng-anh' &&
        settings.autoReadEnglish &&
        (currentQuestion.type === 'cloze' || currentQuestion.type === 'scramble')
      ) {
        const textToSpeak =
          currentQuestion.type === 'scramble'
            ? currentQuestion.scrambleAnswer.join(' ')
            : currentQuestion.prompt;
        speakEnglish(textToSpeak, settings.speechLang);
      }

      setFeedback({
        isCorrect: true,
        timedOut: false,
        damage: dmg,
        explanation: currentQuestion.explanation,
      });

      if (nextBossHp <= 0) {
        setTimeout(() => {
          soundEngine.playVictory();
          setBattleStatus('victory');
          onBattleComplete?.({
            title,
            subject,
            level,
            victory: true,
            total: questions.length,
            correct: correctCount + 1,
            maxCombo: Math.max(maxCombo, nextCombo),
          });
        }, 700);
      }
    } else {
      const nextPlayerHp = Math.max(0, playerHp - bossAttackDamage);
      setCombo(0);
      setPlayerHp(nextPlayerHp);
      soundEngine.playDamage();
      triggerShake();

      setFeedback({
        isCorrect: false,
        timedOut,
        damage: bossAttackDamage,
        explanation: currentQuestion.explanation,
      });

      if (nextPlayerHp <= 0) {
        setTimeout(() => {
          soundEngine.playDefeat();
          setBattleStatus('defeat');
          onBattleComplete?.({
            title,
            subject,
            level,
            victory: false,
            total: questions.length,
            correct: correctCount,
            maxCombo,
          });
        }, 700);
      }
    }
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    if (qIndex + 1 >= questions.length) {
      const won = bossHp <= 0 || correctCount >= Math.ceil(questions.length * 0.5);
      if (won) soundEngine.playVictory();
      else soundEngine.playDefeat();
      setBattleStatus(won ? 'victory' : 'defeat');
      onBattleComplete?.({
        title,
        subject,
        level,
        victory: won,
        total: questions.length,
        correct: correctCount,
        maxCombo,
      });
      return;
    }
    setQIndex((i) => i + 1);
  };

  const handleRetry = () => {
    soundEngine.playClick();
    setQIndex(0);
    setBossHp(maxBossHp);
    setPlayerHp(maxPlayerHp);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setResultsLog([]);
    setBattleStatus('fighting');
  };

  const handleToggleMcq = (optId) => {
    if (feedback) return;
    soundEngine.playClick();
    if (currentQuestion.multiSelect) {
      setSelectedMcq((prev) =>
        prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId]
      );
    } else {
      setSelectedMcq([optId]);
    }
  };

  const handlePickScramble = (item) => {
    if (feedback) return;
    soundEngine.playClick();
    setScramblePool((prev) => prev.filter((p) => p.id !== item.id));
    setScramblePicked((prev) => [...prev, item]);
  };

  const handleUnpickScramble = (item) => {
    if (feedback) return;
    soundEngine.playClick();
    setScramblePicked((prev) => prev.filter((p) => p.id !== item.id));
    setScramblePool((prev) => [...prev, item]);
  };

  if (!currentQuestion && battleStatus === 'fighting') {
    return null;
  }

  const sm2Status = currentQuestion ? getMasteryStatus(progressMap[currentQuestion.id]) : 'Mới';

  return (
    <div className={`min-h-[calc(100vh-5rem)] ${screenShake ? 'animate-shake' : ''}`}>
      {/* Top Arena Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Rời Đấu Trường
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {SUBJECT_LABELS[subject]}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {LEVEL_LABELS[level]}
          </span>
          {subject === 'toan' && (
            <button
              type="button"
              onClick={() => setShowCheatSheet((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {showCheatSheet ? 'Ẩn công thức' : 'Tra công thức'}
            </button>
          )}
        </div>
      </div>

      {/* Victory / Defeat Screen */}
      {battleStatus !== 'fighting' ? (
        <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-6">
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-amber-500/15">
            {battleStatus === 'victory' ? (
              <Trophy className="w-16 h-16 text-amber-500" />
            ) : (
              <Skull className="w-16 h-16 text-rose-500" />
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {battleStatus === 'victory'
                ? `CHIẾN THẮNG! ${bossProfile.name} đã bị hạ gục!`
                : `THẤT BẠI! ${bossProfile.name} đã phản công!`}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Bộ đề: <strong className="text-slate-700 dark:text-slate-200">{title}</strong>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
              <div className="text-xs text-slate-500 dark:text-slate-400">Chính xác</div>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {correctCount}/{questions.length}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
              <div className="text-xs text-slate-500 dark:text-slate-400">Combo tối đa</div>
              <div className="text-xl font-bold text-amber-500">x{maxCombo}</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
              <div className="text-xs text-slate-500 dark:text-slate-400">HP còn lại</div>
              <div className="text-xl font-bold text-rose-500">{playerHp}%</div>
            </div>
          </div>

          {/* Mistake Review */}
          {resultsLog.some((r) => !r.isCorrect) && (
            <div className="text-left space-y-2 max-h-60 overflow-y-auto p-3 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-900/50">
              <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                Các câu cần ôn lại ({resultsLog.filter((r) => !r.isCorrect).length}):
              </div>
              {resultsLog
                .filter((r) => !r.isCorrect)
                .map((item, i) => (
                  <div key={i} className="text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/40">
                    <RichText text={item.question.prompt} />
                  </div>
                ))}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-indigo-600 text-white hover:bg-indigo-500 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Đấu lại trận này
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              Về danh sách bộ đề
            </button>
          </div>
        </div>
      ) : (
        <div className={`grid gap-5 ${showCheatSheet ? 'lg:grid-cols-12' : 'max-w-4xl mx-auto'}`}>
          {/* Main Battle Column */}
          <div className={`${showCheatSheet ? 'lg:col-span-8' : ''} space-y-4`}>
            {/* Boss & Player HUD */}
            <div className="relative p-4 sm:p-5 rounded-3xl bg-slate-900 text-white shadow-xl overflow-hidden border border-slate-800">
              <div className={`absolute inset-0 opacity-20 bg-gradient-to-r ${bossProfile.gradient}`} />

              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                {/* Boss Info */}
                <div className="flex items-center gap-3.5">
                  <div
                    className={`relative w-16 h-16 rounded-2xl bg-slate-800/90 border border-slate-700 flex items-center justify-center text-4xl shadow-inner ${
                      bossHitAnim ? 'animate-boss-hit' : ''
                    }`}
                  >
                    {bossProfile.emoji}
                    {floatingDmg && (
                      <span
                        className={`absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap font-extrabold text-sm animate-float-up ${
                          floatingDmg.isCrit ? 'text-amber-300' : 'text-rose-400'
                        }`}
                      >
                        {floatingDmg.text}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] uppercase tracking-wider text-indigo-300 font-semibold">
                      {bossProfile.badge}
                    </div>
                    <h3 className="text-base font-bold truncate">{bossProfile.name}</h3>
                    <div className="mt-1.5 w-full h-3 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                      <div
                        className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-300"
                        style={{ width: `${Math.round((bossHp / maxBossHp) * 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-300 mt-1">
                      <span>Boss HP</span>
                      <span className="font-mono font-bold">
                        {bossHp} / {maxBossHp}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Player HUD & Combo */}
                <div className="space-y-2.5 sm:pl-4 sm:border-l border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <Heart className="w-4 h-4 fill-emerald-400 text-emerald-400" />
                      HP Người chơi: {playerHp}%
                    </span>

                    {combo >= 2 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500 text-slate-950 animate-combo-glow">
                        <Flame className="w-3.5 h-3.5 fill-slate-950" />
                        COMBO x{combo}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Câu {qIndex + 1} / {questions.length}
                      </span>
                    )}
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                      style={{ width: `${playerHp}%` }}
                    />
                  </div>

                  {settings.timerEnabled && (
                    <div className="flex items-center gap-2 text-xs">
                      <Timer
                        className={`w-3.5 h-3.5 ${
                          timeLeft <= 8 ? 'text-rose-400 animate-pulse' : 'text-sky-400'
                        }`}
                      />
                      <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-1000 ${
                            timeLeft <= 8 ? 'bg-rose-500' : 'bg-sky-400'
                          }`}
                          style={{
                            width: `${Math.round((timeLeft / (settings.timerSeconds || 35)) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono font-bold w-8 text-right">{timeLeft}s</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Question Card */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {currentQuestion.topic}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${MASTERY_BADGE_STYLES[sm2Status]}`}
                  >
                    {sm2Status}
                  </span>
                </div>

                {subject === 'tieng-anh' && (
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuestion.prompt, settings.speechLang)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Nghe ({settings.speechLang})
                  </button>
                )}
              </div>

              {/* Prompt Body */}
              <div className="text-base sm:text-lg font-medium text-slate-900 dark:text-slate-100">
                {currentQuestion.type === 'cloze' ? (
                  <div className="leading-loose">
                    {currentQuestion.clozeSegments.map((seg, idx) =>
                      seg.type === 'text' ? (
                        <RichText key={idx} text={seg.value} inline />
                      ) : (
                        <input
                          key={idx}
                          type="text"
                          disabled={Boolean(feedback)}
                          value={clozeInputs[seg.index] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setClozeInputs((prev) => {
                              const next = [...prev];
                              next[seg.index] = val;
                              return next;
                            });
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSubmitAnswer(false);
                          }}
                          placeholder={seg.hint || 'Điền đáp án...'}
                          className={`inline-block mx-1.5 px-3 py-1 rounded-xl border-2 text-sm font-semibold min-w-[120px] max-w-[220px] focus:outline-none transition ${
                            feedback
                              ? feedback.isCorrect
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                                : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                              : 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-slate-800 focus:border-indigo-500'
                          }`}
                        />
                      )
                    )}
                    {feedback && !feedback.isCorrect && (
                      <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                        Đáp án đúng:{' '}
                        {currentQuestion.blanks.map((b, i) => (
                          <span key={i} className="mr-2 underline">
                            {b.answer}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <RichText text={currentQuestion.prompt} />
                )}
              </div>

              {/* MCQ Options */}
              {currentQuestion.type === 'mcq' && (
                <div className="space-y-2.5">
                  {currentQuestion.multiSelect && (
                    <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      * Chọn nhiều đáp án đúng
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-2.5">
                    {currentQuestion.options.map((opt, idx) => {
                      const isSelected = selectedMcq.includes(opt.id);
                      let style =
                        'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 hover:border-indigo-400';

                      if (feedback) {
                        if (opt.isCorrect) {
                          style =
                            'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200';
                        } else if (isSelected && !opt.isCorrect) {
                          style =
                            'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                        }
                      } else if (isSelected) {
                        style =
                          'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 ring-2 ring-indigo-500/25';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(feedback)}
                          onClick={() => handleToggleMcq(opt.id)}
                          className={`w-full text-left px-4 py-3 rounded-2xl border-2 flex items-center gap-3 transition ${style}`}
                        >
                          <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="flex-1 text-sm sm:text-base">
                            <RichText text={opt.text} inline />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Short Answer Input */}
              {currentQuestion.type === 'short' && (
                <div className="space-y-2">
                  <input
                    type="text"
                    disabled={Boolean(feedback)}
                    value={shortInput}
                    onChange={(e) => setShortInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSubmitAnswer(false);
                    }}
                    placeholder="Nhập đáp án của bạn (số, phân số a/b hoặc từ)..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm sm:text-base focus:outline-none focus:border-indigo-500"
                  />
                  {feedback && !feedback.isCorrect && (
                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Đáp án đúng: {currentQuestion.shortAnswers.join(' hoặc ')}
                    </div>
                  )}
                </div>
              )}

              {/* Sentence Scramble */}
              {currentQuestion.type === 'scramble' && (
                <div className="space-y-3">
                  <div className="min-h-[58px] p-3 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/30 dark:bg-indigo-950/20 flex flex-wrap gap-2 items-center">
                    {scramblePicked.length === 0 ? (
                      <span className="text-xs text-slate-400">
                        Bấm vào các thẻ từ bên dưới để xếp thành câu hoàn chỉnh...
                      </span>
                    ) : (
                      scramblePicked.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          disabled={Boolean(feedback)}
                          onClick={() => handleUnpickScramble(item)}
                          className="px-3 py-1.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white shadow-xs hover:bg-indigo-500 transition"
                        >
                          {item.word}
                        </button>
                      ))
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {scramblePool.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => handlePickScramble(item)}
                        className="px-3 py-1.5 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition"
                      >
                        {item.word}
                      </button>
                    ))}
                  </div>

                  {feedback && !feedback.isCorrect && (
                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Câu đúng: {currentQuestion.scrambleAnswer.join(' ')}
                    </div>
                  )}
                </div>
              )}

              {/* Action / Feedback Footer */}
              {!feedback ? (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleSubmitAnswer(false)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500 transition"
                  >
                    <Swords className="w-4 h-4" />
                    Tấn công Boss!
                  </button>
                </div>
              ) : (
                <div
                  className={`p-4 rounded-2xl border space-y-3 ${
                    feedback.isCorrect
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {feedback.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-800 dark:text-emerald-200">
                            Chính xác! Gây {feedback.damage} sát thương lên Boss!
                          </span>
                        </>
                      ) : (
                        <>
                          {feedback.timedOut ? (
                            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                          )}
                          <span className="text-rose-800 dark:text-rose-200">
                            {feedback.timedOut ? 'Hết giờ!' : 'Chưa chính xác!'} Boss phản công (-{feedback.damage}% HP)
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {feedback.explanation && (
                    <div className="text-sm text-slate-700 dark:text-slate-200 pt-1 border-t border-slate-200/70 dark:border-slate-700/60">
                      <span className="font-semibold inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 mr-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Giải thích:
                      </span>
                      <RichText text={feedback.explanation} inline />
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition"
                    >
                      {qIndex + 1 >= questions.length ? 'Xem kết quả trận đấu →' : 'Câu tiếp theo →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Collapsible Math Cheat Sheet Side Panel */}
          {showCheatSheet && (
            <div className="lg:col-span-4">
              <MathCheatSheet defaultLevel={level} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
