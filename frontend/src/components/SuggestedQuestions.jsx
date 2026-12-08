import { Sparkles, ArrowUpRight } from 'lucide-react';

const DEFAULT_QUESTIONS = [
  'How can I open an AU Digital Savings Account?',
  'What are the benefits of AU Fixed Deposit?',
  'Tell me about AU LIT Credit Card features',
  'How do I block a lost AU Debit Card?',
  'What services are available on AU 0101 App?',
  'How can I contact AU Customer Care?'
];

export default function SuggestedQuestions({
  questions = DEFAULT_QUESTIONS,
  onSelect,
  disabled = false,
  compact = false
}) {
  if (compact) {
    return (
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
          Try:
        </span>
        {questions.slice(0, 4).map((q) => (
          <button
            key={q}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(q)}
            className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-full bg-white hover:bg-[#0F294A] text-[#0F294A] hover:text-white border border-slate-200 hover:border-[#0F294A] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
      {questions.map((q) => (
        <button
          key={q}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(q)}
          className="group flex items-center justify-between gap-3 text-left p-3.5 rounded-xl bg-white hover:bg-[#0F294A] border border-slate-200 hover:border-[#0F294A] shadow-xs transition-all disabled:opacity-50 cursor-pointer"
        >
          <span className="text-xs sm:text-sm font-medium text-slate-700 group-hover:text-white">
            {q}
          </span>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-white shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      ))}
    </div>
  );
}
