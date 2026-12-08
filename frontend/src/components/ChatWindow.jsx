import { useEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import WelcomeScreen from './WelcomeScreen.jsx';
import MessageBubble from './MessageBubble.jsx';
import LoadingIndicator from './LoadingIndicator.jsx';

export default function ChatWindow({
  messages,
  loading,
  error,
  onSelectQuestion
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, error]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-5">
        {messages.length === 0 ? (
          <WelcomeScreen onSelectQuestion={onSelectQuestion} disabled={loading} />
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}

        {loading && <LoadingIndicator />}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
