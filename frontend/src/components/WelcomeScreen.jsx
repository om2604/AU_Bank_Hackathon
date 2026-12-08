import { Landmark, ShieldCheck, BookOpenCheck, MessageSquareText } from 'lucide-react';
import SuggestedQuestions from './SuggestedQuestions.jsx';

export default function WelcomeScreen({ onSelectQuestion, disabled = false }) {
  return (
    <div className="flex flex-col items-center justify-center max-w-3xl mx-auto py-6 sm:py-10 px-2 text-center">
      <div className="w-14 h-14 rounded-2xl bg-[#0A192F] text-white flex items-center justify-center shadow-lg mb-4">
        <Landmark className="w-7 h-7" />
      </div>

      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#0F294A] text-xs font-semibold mb-3">
        AU Small Finance Bank · Conversational AI Search
      </span>

      <h2 className="text-2xl sm:text-3xl font-bold text-[#0A192F] tracking-tight">
        Welcome to AU SmartAssist
      </h2>
      <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-xl">
        Get instant, source-verified answers about AU Small Finance Bank products, digital banking,
        cards, deposits, loans, and customer support.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full my-6 text-left">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
          <BookOpenCheck className="w-4 h-4 text-[#0F294A] mb-1.5" />
          <p className="text-xs font-semibold text-slate-800">Grounded Answers</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Responses generated strictly from verified AU Bank knowledge records.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
          <MessageSquareText className="w-4 h-4 text-[#0F294A] mb-1.5" />
          <p className="text-xs font-semibold text-slate-800">Context Aware</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Supports natural follow-up questions within your active session.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
          <ShieldCheck className="w-4 h-4 text-[#0F294A] mb-1.5" />
          <p className="text-xs font-semibold text-slate-800">Privacy First</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Never asks for OTP, PIN, CVV, or executes real transactions.
          </p>
        </div>
      </div>

      <div className="w-full text-left">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5 px-1">
          Suggested Questions
        </p>
        <SuggestedQuestions onSelect={onSelectQuestion} disabled={disabled} />
      </div>
    </div>
  );
}
