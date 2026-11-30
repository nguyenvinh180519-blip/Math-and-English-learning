import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BarChart3,
  BookOpen,
  Download,
  Edit3,
  FilePlus2,
  Moon,
  Sparkles,
  Sun,
  Swords,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SAMPLE_DECKS } from './data/sampleDecks';
import {
  parseMarkdownDeck,
  SUBJECT_LABELS,
  LEVEL_LABELS,
} from './utils/markdownParser';
import { updateSM2Record, getMasteryStatus } from './utils/sm2';
import { soundEngine } from './utils/sound';
import {
  DEFAULT_SETTINGS,
  exportBackupJSON,
  loadBattleHistory,
  loadDecks,
  loadProgress,
  loadSettings,
  saveBattleHistory,
  saveDecks,
  saveProgress,
  saveSettings,
} from './utils/storage';
import MarkdownEditor from './components/MarkdownEditor';
import BossBattle from './components/BossBattle';
import AnalyticsDashboard from './components/AnalyticsDashboard';

const NEW_DECK_TEMPLATE = `#mon: toan
#cap: cap-2
#title: Bộ đề mới của tôi
#chu-de: Đại số

## Giải phương trình: $2x + 6 = 14$
>> Đáp án: 4
> Giải thích: $2x = 14 - 6 = 8 \\Rightarrow x = 4$.

## Chọn đáp án đúng cho $\\sqrt{49}$:
- [ ] $6$
- [x] $7$
- [ ] $8$
> Giải thích: Vì $7^2 = 49$ và $7 > 0$ nên $\\sqrt{49} = 7$.
`;

export default function App() {
  const [settings, setSettings] = useState(() => loadSettings());
  const [decks, setDecks] = useState(() => {
    const stored = loadDecks();
    if (stored && stored.length > 0) {
      const existingIds = new Set(stored.map((d) => d.id));
      const newSamples = SAMPLE_DECKS.filter((s) => !existingIds.has(s.id));
      if (newSamples.length > 0) {
        const merged = [...stored, ...newSamples];
        saveDecks(merged);
        return merged;
      }
      return stored;
    }
    saveDecks(SAMPLE_DECKS);
    return SAMPLE_DECKS;
  });
  const [progressMap, setProgressMap] = useState(() => loadProgress());
  const [battleHistory, setBattleHistory] = useState(() => loadBattleHistory());

  const [activeTab, setActiveTab] = useState('library'); // 'library' | 'editor' | 'analytics'
  const [selectedDeckId, setSelectedDeckId] = useState(() => decks[0]?.id || null);
  const [draftMarkdown, setDraftMarkdown] = useState(() => decks[0]?.markdown || NEW_DECK_TEMPLATE);

  const [filterSubject, setFilterSubject] = useState('all');
  const [filterLevel, setFilterLevel] = useState('all');

  const [activeBattle, setActiveBattle] = useState(null);
  const [toast, setToast] = useState('');
  const jsonInputRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  // Sync Dark Mode class & Sound setting
  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(settings.darkMode));
    soundEngine.setEnabled(settings.soundEnabled);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveDecks(decks);
  }, [decks]);

  useEffect(() => {
    saveProgress(progressMap);
  }, [progressMap]);

  useEffect(() => {
    saveBattleHistory(battleHistory);
  }, [battleHistory]);

  const parsedDecks = useMemo(
    () =>
      decks.map((d) => ({
        deck: d,
        parsed: parseMarkdownDeck(d.markdown, d.id),
      })),
    [decks]
  );

  const filteredDecks = useMemo(
    () =>
      parsedDecks.filter(({ parsed }) => {
        if (filterSubject !== 'all' && parsed.meta.subject !== filterSubject) return false;
        if (filterLevel !== 'all' && parsed.meta.level !== filterLevel) return false;
        return true;
      }),
    [parsedDecks, filterSubject, filterLevel]
  );

  const currentEditingDeck = useMemo(
    () => decks.find((d) => d.id === selectedDeckId) || { id: 'custom', markdown: draftMarkdown },
    [decks, selectedDeckId, draftMarkdown]
  );

  const handleLoadSampleDecks = () => {
    soundEngine.playClick();
    setDecks((prev) => {
      const existingIds = new Set(prev.map((d) => d.id));
      const merged = [...prev];
      SAMPLE_DECKS.forEach((sample) => {
        if (!existingIds.has(sample.id)) {
          merged.push(sample);
        }
      });
      return merged;
    });
    showToast(`Đã nạp đầy đủ ${SAMPLE_DECKS.length} bộ đề mẫu Toán & Tiếng Anh!`);
  };

  const handleCreateNewDeck = () => {
    soundEngine.playClick();
    const newDeck = {
      id: `deck_${Date.now()}`,
      isSample: false,
      createdAt: new Date().toISOString(),
      markdown: NEW_DECK_TEMPLATE,
    };
    setDecks((prev) => [newDeck, ...prev]);
    setSelectedDeckId(newDeck.id);
    setDraftMarkdown(newDeck.markdown);
    setActiveTab('editor');
  };

  const handleEditDeck = (deck) => {
    soundEngine.playClick();
    setSelectedDeckId(deck.id);
    setDraftMarkdown(deck.markdown);
    setActiveTab('editor');
  };

  const handleDeleteDeck = (deckId) => {
    soundEngine.playClick();
    setDecks((prev) => prev.filter((d) => d.id !== deckId));
    if (selectedDeckId === deckId) {
      setSelectedDeckId(null);
    }
    showToast('Đã xóa bộ đề.');
  };

  const handleSaveEditorDeck = () => {
    soundEngine.playClick();
    setDecks((prev) => {
      const exists = prev.some((d) => d.id === selectedDeckId);
      if (exists) {
        return prev.map((d) =>
          d.id === selectedDeckId ? { ...d, markdown: draftMarkdown } : d
        );
      }
      const created = {
        id: `deck_${Date.now()}`,
        isSample: false,
        createdAt: new Date().toISOString(),
        markdown: draftMarkdown,
      };
      setSelectedDeckId(created.id);
      return [created, ...prev];
    });
    showToast('Đã lưu bộ đề vào trình duyệt!');
  };

  const handleStartBattle = (deck, parsed) => {
    if (!parsed || parsed.questions.length === 0) {
      showToast('Bộ đề chưa có câu hỏi hợp lệ!');
      return;
    }
    soundEngine.playClick();
    setActiveBattle({
      deckId: deck.id,
      title: parsed.meta.title,
      subject: parsed.meta.subject,
      level: parsed.meta.level,
      questions: parsed.questions,
    });
  };

  const handlePracticeWeakQuestions = (weakQuestions) => {
    if (!weakQuestions || weakQuestions.length === 0) return;
    soundEngine.playClick();
    const primarySubject = weakQuestions[0].subject || 'toan';
    const primaryLevel = weakQuestions[0].level || 'cap-2';
    setActiveBattle({
      deckId: 'weakness-arena',
      title: `Phục thù ${weakQuestions.length} câu hay sai nhất`,
      subject: primarySubject,
      level: primaryLevel,
      questions: weakQuestions,
    });
  };

  const handleRecordAnswer = (question, isCorrect, responseMs, meta) => {
    setProgressMap((prev) => {
      const existing = prev[question.id];
      const updated = updateSM2Record(existing, isCorrect, responseMs, {
        questionId: question.id,
        deckId: activeBattle?.deckId || 'custom',
        subject: question.subject || meta.subject,
        level: question.level || meta.level,
        topic: question.topic || meta.topic || 'Chung',
        promptPreview: question.prompt.slice(0, 120),
      });
      return {
        ...prev,
        [question.id]: updated,
      };
    });
  };

  const handleBattleComplete = (summary) => {
    setBattleHistory((prev) => [
      { ...summary, finishedAt: new Date().toISOString() },
      ...prev,
    ]);
  };

  const handleImportBackupJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result);
        if (Array.isArray(data.decks)) setDecks(data.decks);
        if (data.progress && typeof data.progress === 'object') setProgressMap(data.progress);
        if (Array.isArray(data.history)) setBattleHistory(data.history);
        if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
        showToast('Đã khôi phục dữ liệu từ file JSON!');
      } catch {
        showToast('Tệp JSON không hợp lệ!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-slate-950/85 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveBattle(null);
              setActiveTab('library');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base tracking-tight leading-none">
                Markdown-to-Quiz Arena
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block mt-0.5">
                Toán & Tiếng Anh • Cấp 1 → Đại học
              </div>
            </div>
          </button>

          {/* Navigation Tabs (hidden during active Boss Battle) */}
          {!activeBattle && (
            <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'library'
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Kho Bộ Đề
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'editor'
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                Soạn Thảo Markdown
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'analytics'
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Thống Kê Điểm Yếu
              </button>
            </nav>
          )}

          {/* Global Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <select
              value={settings.speechLang}
              onChange={(e) =>
                setSettings((s) => ({ ...s, speechLang: e.target.value }))
              }
              title="Giọng đọc Tiếng Anh"
              className="px-2 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none"
            >
              <option value="en-US">🇺🇸 en-US</option>
              <option value="en-GB">🇬🇧 en-GB</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))
              }
              title={settings.soundEnabled ? 'Tắt âm thanh 8-bit' : 'Bật âm thanh 8-bit'}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettings((s) => ({ ...s, darkMode: !s.darkMode }))}
              title="Chuyển Dark / Light Mode"
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            >
              {settings.darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {!activeBattle && (
          <div className="md:hidden flex border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
            {[
              { id: 'library', label: 'Kho Đề', icon: BookOpen },
              { id: 'editor', label: 'Soạn Thảo', icon: Edit3 },
              { id: 'analytics', label: 'Điểm Yếu', icon: BarChart3 },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    activeTab === tab.id
                      ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600'
                      : 'text-slate-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeBattle ? (
          <BossBattle
            battleConfig={activeBattle}
            settings={settings}
            progressMap={progressMap}
            onRecordAnswer={handleRecordAnswer}
            onBattleComplete={handleBattleComplete}
            onExit={() => setActiveBattle(null)}
          />
        ) : activeTab === 'editor' ? (
          <MarkdownEditor
            deck={{ ...currentEditingDeck, markdown: draftMarkdown }}
            onUpdateMarkdown={setDraftMarkdown}
            onSaveDeck={handleSaveEditorDeck}
            onStartBattle={handleStartBattle}
            progressMap={progressMap}
            speechLang={settings.speechLang}
          />
        ) : activeTab === 'analytics' ? (
          <AnalyticsDashboard
            decks={decks}
            progressMap={progressMap}
            battleHistory={battleHistory}
            onPracticeWeakQuestions={handlePracticeWeakQuestions}
          />
        ) : (
          /* Library & Arena Lobby */
          <div className="space-y-6">
            {/* Hero Banner */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  100% Client-Side • KaTeX • SM-2 Spaced Repetition
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Biến ghi chú Markdown thành Đấu Trường Boss!
                </h1>
                <p className="text-sm text-indigo-100 leading-relaxed">
                  Hỗ trợ Trắc nghiệm, Điền khuyết, Nhập đáp án, Xếp câu Tiếng Anh, công thức Toán KaTeX và theo dõi điểm yếu từ Cấp 1 đến Đại học.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleLoadSampleDecks}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-md transition"
                >
                  <Sparkles className="w-4 h-4" />
                  Nạp bộ đề mẫu (Sample Decks)
                </button>
                <button
                  type="button"
                  onClick={handleCreateNewDeck}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white text-indigo-700 hover:bg-indigo-50 shadow-md transition"
                >
                  <FilePlus2 className="w-4 h-4" />
                  Tạo bộ đề mới
                </button>
              </div>
            </div>

            {/* Filter & Backup Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                >
                  <option value="all">Tất cả môn học</option>
                  <option value="toan">Toán học</option>
                  <option value="tieng-anh">Tiếng Anh</option>
                </select>

                <select
                  value={filterLevel}
                  onChange={(e) => setFilterLevel(e.target.value)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                >
                  <option value="all">Tất cả cấp học</option>
                  <option value="cap-1">Cấp 1 (Tiểu học)</option>
                  <option value="cap-2">Cấp 2 (THCS)</option>
                  <option value="cap-3">Cấp 3 (THPT)</option>
                  <option value="dai-hoc">Đại học & Học thuật</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={jsonInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImportBackupJSON}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Khôi phục .json
                </button>
                <button
                  type="button"
                  onClick={() => exportBackupJSON(decks, progressMap, battleHistory, settings)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Sao lưu .json
                </button>
              </div>
            </div>

            {/* Deck Cards Grid */}
            {filteredDecks.length === 0 ? (
              <div className="text-center py-16 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Không tìm thấy bộ đề phù hợp bộ lọc. Hãy thử nạp lại bộ đề mẫu hoặc tạo mới!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDecks.map(({ deck, parsed }) => {
                  const dueCount = parsed.questions.filter(
                    (q) => getMasteryStatus(progressMap[q.id]) === 'Cần ôn gấp'
                  ).length;
                  const masteredCount = parsed.questions.filter(
                    (q) => getMasteryStatus(progressMap[q.id]) === 'Thành thạo'
                  ).length;

                  return (
                    <div
                      key={deck.id}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                parsed.meta.subject === 'toan'
                                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              }`}
                            >
                              {SUBJECT_LABELS[parsed.meta.subject]}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {LEVEL_LABELS[parsed.meta.level]}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteDeck(deck.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                            title="Xóa bộ đề"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {parsed.meta.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span>{parsed.questions.length} câu hỏi</span>
                          <span>• Thành thạo: {masteredCount}</span>
                          {dueCount > 0 && (
                            <span className="text-rose-600 dark:text-rose-400 font-semibold">
                              • Cần ôn gấp: {dueCount}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => handleEditDeck(deck)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Sửa Markdown
                        </button>
                        <button
                          type="button"
                          disabled={parsed.questions.length === 0}
                          onClick={() => handleStartBattle(deck, parsed)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 shadow-sm disabled:opacity-40 transition"
                        >
                          <Swords className="w-4 h-4" />
                          Chiến Boss ({parsed.questions.length} câu)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
