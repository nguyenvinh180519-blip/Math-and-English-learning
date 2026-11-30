import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import RichText from './RichText';

const CHEAT_SHEET_SECTIONS = [
  {
    id: 'cap-1-2',
    label: 'Cấp 1 & Cấp 2',
    items: [
      { title: 'Phân số', formula: '$\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}$' },
      { title: 'Hằng đẳng thức 1–3', formula: '$(a \\pm b)^2 = a^2 \\pm 2ab + b^2,\\quad a^2 - b^2 = (a-b)(a+b)$' },
      { title: 'PT bậc hai $ax^2+bx+c=0$', formula: '$\\Delta = b^2 - 4ac,\\quad x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$' },
      { title: 'Định lý Pytago', formula: '$c^2 = a^2 + b^2 \\Rightarrow c = \\sqrt{a^2 + b^2}$' },
    ],
  },
  {
    id: 'cap-3',
    label: 'Cấp 3 (THPT)',
    items: [
      { title: 'Đạo hàm cơ bản', formula: '$(x^n)\' = nx^{n-1},\\quad (\\ln x)\' = \\frac{1}{x},\\quad (e^x)\' = e^x$' },
      { title: 'Đạo hàm lượng giác', formula: '$(\\sin x)\' = \\cos x,\\quad (\\cos x)\' = -\\sin x$' },
      { title: 'Giới hạn lượng giác', formula: '$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$' },
      { title: 'Tích phân xác định', formula: '$\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)$' },
    ],
  },
  {
    id: 'dai-hoc',
    label: 'Đại học',
    items: [
      { title: 'Quy tắc L\'Hôpital (dạng $0/0,\\ \\infty/\\infty$)', formula: '$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f\'(x)}{g\'(x)}$' },
      { title: 'Tích phân từng phần', formula: '$\\int u\\,dv = uv - \\int v\\,du$' },
      { title: 'Khai triển Maclaurin $e^x$', formula: '$e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!} = 1 + x + \\frac{x^2}{2!} + \\cdots$' },
      { title: 'Chuỗi Riemann hội tụ', formula: '$\\sum_{n=1}^{\\infty} \\frac{1}{n^\\alpha}$ hội tụ $\\iff \\alpha > 1$' },
      { title: 'Đạo hàm riêng & Gradient', formula: '$\\nabla f(x,y) = \\left(\\frac{\\partial f}{\\partial x},\\ \\frac{\\partial f}{\\partial y}\\right)$' },
      { title: 'Định thức & Giá trị riêng ma trận', formula: '$\\det\\begin{pmatrix}a & b\\\\ c & d\\end{pmatrix} = ad - bc,\\quad \\det(A - \\lambda I) = 0$' },
      { title: 'PTVP cấp 2 thuần nhất $ay\'\'+by\'+cy=0$', formula: '$ar^2 + br + c = 0 \\Rightarrow y = C_1 e^{r_1 x} + C_2 e^{r_2 x}$' },
      { title: 'Xác suất & Phương sai', formula: '$P(A\\mid B) = \\frac{P(A \\cap B)}{P(B)},\\quad Var(X) = E(X^2) - [E(X)]^2$' },
    ],
  },
];

export default function MathCheatSheet({ defaultLevel = 'cap-2' }) {
  const [open, setOpen] = useState(true);
  const [activeTab, setActiveTab] = useState(
    defaultLevel === 'dai-hoc' ? 'dai-hoc' : defaultLevel === 'cap-3' ? 'cap-3' : 'cap-1-2'
  );

  const currentSection = CHEAT_SHEET_SECTIONS.find((s) => s.id === activeTab) || CHEAT_SHEET_SECTIONS[0];

  return (
    <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/60 transition"
      >
        <span className="flex items-center gap-2 font-semibold text-sm text-indigo-700 dark:text-indigo-300">
          <BookOpen className="w-4 h-4" />
          Bảng tra cứu công thức Toán
        </span>
        {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>

      {open && (
        <div className="p-3 space-y-3">
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {CHEAT_SHEET_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveTab(sec.id)}
                className={`flex-1 text-xs font-medium py-1.5 px-2 rounded-lg transition ${
                  activeTab === sec.id
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {currentSection.items.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60"
              >
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  <RichText text={item.title} inline />
                </div>
                <div className="text-sm text-slate-900 dark:text-slate-100 overflow-x-auto">
                  <RichText text={item.formula} inline />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
