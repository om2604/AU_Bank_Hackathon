import { useState } from 'react';
import { SendHorizonal, Lock } from 'lucide-react';

export default function ChatInput({ onSend, disabled = false }) {
  const [value, setValue] = useState('');

  const trimmed = value.trim();

  function handleSubmit(event) {
    event.preventDefault();
    if (!trimmed || disabled) {
      return;
    }
    onSend(trimmed);
    setValue('');
  }

  return (
    <div className="bg-white border-t border-slate-200 px-4 py-3 sm:px-6">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
        <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-300 focus-within:border-[#0F294A] focus-within:ring-2 focus-within:ring-[#0F294A]/15 rounded-xl px-3.5 py-2 transition-all">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={1000}
            disabled={disabled}
            placeholder="Ask AU SmartAssist about accounts, FDs, cards, loans, or AU 0101..."
            aria-label="Ask a banking question"
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={disabled || !trimmed}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F294A] hover:bg-[#0A192F] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{disabled ? 'Thinking...' : 'Send'}</span>
            <SendHorizonal className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span className="inline-flex items-center gap-1">
            <Lock className="w-3 h-3 text-slate-400" />
            Never share OTP, PIN, CVV, or passwords.
          </span>
          <span>{value.length}/1000</span>
        </div>
      </form>
    </div>
  );
}
