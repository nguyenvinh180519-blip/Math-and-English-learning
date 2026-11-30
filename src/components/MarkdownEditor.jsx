import React, { useRef, useMemo } from 'react';
import {
  Download,
  Upload,
  Swords,
  Save,
  Sparkles,
  FileCode2,
  Eye,
  Volume2,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { parseMarkdownDeck, SUBJECT_LABELS, LEVEL_LABELS } from '../utils/markdownParser';
import { downloadFile } from '../utils/storage';
import { speakEnglish } from '../utils/speech';
import { getMasteryStatus, MASTERY_BADGE_STYLES } from '../utils/sm2';
import RichText from './RichText';

const LATEX_SNIPPETS = [
  { label: 'Phân số', code: '$\\frac{a}{b}$' },
  { label: 'Căn √', code: '$\\sqrt{x}$' },
  { label: 'Lũy thừa', code: '$x^{2}$' },
  { label: 'Tích phân', code: '$\\int_{a}^{b} f(x)\\,dx$' },
  { label: 'Đạo hàm riêng ∂', code: '$\\frac{\\partial f}{\\partial x}$' },
  { label: 'Giới hạn', code: '$\\lim_{x \\to 0}$' },
  { label: 'Ma trận', code: '$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$' },
  { label: 'Sigma ∑', code: '$\\sum_{n=1}^{\\infty} a_n$' },
];

const QUIZ_SNIPPETS = [
  {
    label: '+ Trắc nghiệm',
    code: '\n## Câu hỏi trắc nghiệm mới?\n- [x] Đáp án đúng\n- [ ] Đáp án sai 1\n- [ ] Đáp án sai 2\n> Giải thích: Viết giải thích tại đây.\n',
  },
  {
    label: '+ Điền khuyết',
    code: '\n## Điền vào chỗ trống:\nShe {{has studied|study}} English for 5 years.\n> Giải thích: Dùng thì hiện tại hoàn thành.\n',
  },
  {
    label: '+ Nhập đáp án',
    code: '\n## Tìm $x$ biết $2x + 4 = 10$:\n>> Đáp án: 3\n> Giải thích: $2x = 6 \\Rightarrow x = 3$.\n',
  },
  {
    label: '+ Xếp câu',
    code: '\n## Sắp xếp thành câu hoàn chỉnh:\n[scramble: Learning / English / is / very / fun]\n> Giải thích: Danh động từ làm chủ ngữ.\n',
  },
];

export default function MarkdownEditor({
  deck,
  onUpdateMarkdown,
  onSaveDeck,
  onStartBattle,
  progressMap = {},
  speechLang = 'en-US',
}) {
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const parsed = useMemo(
    () => parseMarkdownDeck(deck?.markdown || '', deck?.id || 'custom'),
    [deck?.markdown, deck?.id]
  );

  const insertAtCursor = (snippet) => {
    const el = textareaRef.current;
    if (!el) {
      onUpdateMarkdown((deck?.markdown || '') + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const current = deck?.markdown || '';
    const updated = current.slice(0, start) + snippet + current.slice(end);
    onUpdateMarkdown(updated);

    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleImportMd = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result;
      if (typeof content === 'string') {
        onUpdateMarkdown(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportMd = () => {
    const slug = (parsed.meta.title || 'quiz-deck')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    downloadFile(`${slug || 'quiz-deck'}.md`, deck?.markdown || '', 'text/markdown;charset=utf-8');
  };

  return (
    <div className="space-y-4">
      {/* Top Action & Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {SUBJECT_LABELS[parsed.meta.subject]}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {LEVEL_LABELS[parsed.meta.level]}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {parsed.questions.length} câu hỏi hợp lệ
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1">
            {parsed.meta.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.txt"
            onChange={handleImportMd}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            <Upload className="w-3.5 h-3.5" />
            Nhập .md
          </button>
          <button
            type="button"
            onClick={handleExportMd}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất .md
          </button>
          <button
            type="button"
            onClick={onSaveDeck}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition"
          >
            <Save className="w-3.5 h-3.5" />
            Lưu bộ đề
          </button>
          <button
            type="button"
            disabled={parsed.questions.length === 0}
            onClick={() => onStartBattle(deck, parsed)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 transition"
          >
            <Swords className="w-4 h-4" />
            Vào Đấu Trường!
          </button>
        </div>
      </div>

      {/* Split View: Editor & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Markdown Editor + Toolbars */}
        <div className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <FileCode2 className="w-4 h-4 text-indigo-500" />
              Trình soạn thảo Markdown
            </span>
            <span className="text-[11px] text-slate-400">Hỗ trợ LaTeX $...$ & $$...$$</span>
          </div>

          {/* LaTeX Quick Toolbar */}
          <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                LaTeX:
              </span>
              {LATEX_SNIPPETS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => insertAtCursor(item.code)}
                  className="px-2 py-1 rounded-lg text-[11px] font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 border border-indigo-200/70 dark:border-indigo-800/60 transition"
                  title={item.code}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Mẫu câu:
              </span>
              {QUIZ_SNIPPETS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => insertAtCursor(item.code)}
                  className="px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            ref={textareaRef}
            value={deck?.markdown || ''}
            onChange={(e) => onUpdateMarkdown(e.target.value)}
            spellCheck={false}
            placeholder="#mon: toan&#10;#cap: cap-2&#10;## Câu hỏi đầu tiên..."
            className="w-full flex-1 min-h-[480px] p-4 font-mono text-sm leading-relaxed bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none resize-y"
          />
        </div>

        {/* Right: Live Preview */}
        <div className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Eye className="w-4 h-4 text-emerald-500" />
              Xem trước trực tiếp (Live Preview)
            </span>
            <span className="text-[11px] text-slate-400">
              {parsed.questions.length} câu đã phân tích
            </span>
          </div>

          <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
            {parsed.questions.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-sm">
                Chưa có câu hỏi nào. Hãy bắt đầu câu hỏi bằng <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">## </code> hoặc <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Q: </code>.
              </div>
            ) : (
              parsed.questions.map((q, idx) => {
                const sm2 = progressMap[q.id];
                const status = getMasteryStatus(sm2);
                return (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          Câu {idx + 1}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300 uppercase font-semibold">
                          {q.type === 'mcq'
                            ? q.multiSelect
                              ? 'Nhiều đáp án'
                              : 'Trắc nghiệm'
                            : q.type === 'cloze'
                            ? 'Điền khuyết'
                            : q.type === 'scramble'
                            ? 'Xếp câu'
                            : 'Nhập đáp án'}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          • {q.topic}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {parsed.meta.subject === 'tieng-anh' && (
                          <button
                            type="button"
                            onClick={() => speakEnglish(q.prompt, speechLang)}
                            className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300"
                            title={`Đọc phát âm (${speechLang})`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${MASTERY_BADGE_STYLES[status]}`}
                        >
                          {status}
                        </span>
                      </div>
                    </div>

                    {/* Prompt */}
                    <div className="text-sm text-slate-800 dark:text-slate-100">
                      {q.type === 'cloze' ? (
                        <div className="leading-relaxed">
                          {q.clozeSegments.map((seg, sIdx) =>
                            seg.type === 'text' ? (
                              <RichText key={sIdx} text={seg.value} inline />
                            ) : (
                              <span
                                key={sIdx}
                                className="inline-flex items-center px-2 py-0.5 mx-1 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-dashed border-indigo-400 text-xs font-semibold"
                              >
                                <RichText text={seg.answer} inline />
                                {seg.hint && (
                                  <span className="ml-1 text-[10px] opacity-75">({seg.hint})</span>
                                )}
                              </span>
                            )
                          )}
                        </div>
                      ) : (
                        <RichText text={q.prompt} />
                      )}
                    </div>

                    {/* Options / Answer Preview */}
                    {q.type === 'mcq' && (
                      <ul className="space-y-1.5">
                        {q.options.map((opt) => (
                          <li
                            key={opt.id}
                            className={`flex items-start gap-2 text-xs px-2.5 py-1.5 rounded-lg border ${
                              opt.isCorrect
                                ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {opt.isCorrect ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                            )}
                            <RichText text={opt.text} inline />
                          </li>
                        ))}
                      </ul>
                    )}

                    {q.type === 'short' && (
                      <div className="text-xs px-2.5 py-1.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200">
                        Đáp án: <strong>{q.shortAnswers.join(' | ')}</strong>
                      </div>
                    )}

                    {q.type === 'scramble' && (
                      <div className="flex flex-wrap gap-1.5">
                        {q.scrambleAnswer.map((w, wIdx) => (
                          <span
                            key={wIdx}
                            className="px-2 py-0.5 rounded-md text-xs font-medium bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200 border border-violet-200 dark:border-violet-800"
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    )}

                    {q.explanation && (
                      <div className="text-xs p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border-l-2 border-amber-400 text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-amber-700 dark:text-amber-300">
                          Giải thích:{' '}
                        </span>
                        <RichText text={q.explanation} inline />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
