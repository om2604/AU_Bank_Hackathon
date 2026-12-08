import { Bot, User, ShieldAlert } from 'lucide-react';
import SourceLinks from './SourceLinks.jsx';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
          isUser
            ? 'bg-[#1E3A8A] text-white'
            : 'bg-[#0A192F] text-white'
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      <div className={`max-w-[85%] sm:max-w-[78%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
            isUser
              ? 'bg-[#0F294A] text-white rounded-tr-sm'
              : 'bg-white text-slate-800 border border-slate-200 rounded-tl-sm'
          }`}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>

          {!isUser && message.grounded === false && (
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Information not found in local knowledge base or restricted by safety policy.</span>
            </div>
          )}

          {!isUser && <SourceLinks sources={message.sources} />}
        </div>

        {message.timestamp && (
          <span className="mt-1 px-1 text-[11px] text-slate-400">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        )}
      </div>
    </div>
  );
}
