import { useEffect, useState } from 'react';
import {
  Landmark,
  RotateCcw,
  ShieldCheck,
  PhoneCall,
  CreditCard,
  PiggyBank,
  Smartphone,
  Building2
} from 'lucide-react';
import ChatWindow from './components/ChatWindow.jsx';
import ChatInput from './components/ChatInput.jsx';
import SuggestedQuestions from './components/SuggestedQuestions.jsx';
import { checkBackendHealth, sendChatMessage } from './services/chatApi.js';

function createSessionId() {
  return `au-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const BANKING_TOPICS = [
  { label: 'Savings Accounts', icon: PiggyBank, query: 'Tell me about AU Digital and Royale Savings Accounts' },
  { label: 'Fixed & Recurring Deposits', icon: Landmark, query: 'What are the features of AU Fixed Deposit?' },
  { label: 'Credit & Debit Cards', icon: CreditCard, query: 'Tell me about AU LIT and Zenith+ Credit Cards' },
  { label: 'AU 0101 & UPI', icon: Smartphone, query: 'What services are available on AU 0101 App?' },
  { label: 'Personal & Home Loans', icon: Building2, query: 'What loans does AU Small Finance Bank offer?' },
  { label: 'Customer Care', icon: PhoneCall, query: 'How can I contact AU Customer Care?' }
];

export default function App() {
  const [sessionId, setSessionId] = useState(() => createSessionId());
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [backendOnline, setBackendOnline] = useState(null);

  useEffect(() => {
    let active = true;
    checkBackendHealth()
      .then(() => {
        if (active) setBackendOnline(true);
      })
      .catch(() => {
        if (active) setBackendOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSend(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) {
      return;
    }

    setError('');
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await sendChatMessage(trimmed, sessionId);
      setBackendOnline(true);

      if (response.sessionId) {
        setSessionId(response.sessionId);
      }

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        sources: response.sources || [],
        grounded: response.grounded,
        timestamp: response.timestamp || new Date().toISOString()
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  function handleClearConversation() {
    setSessionId(createSessionId());
    setMessages([]);
    setError('');
  }

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Top Banking Header */}
      <header className="bg-[#0A192F] text-white border-b border-slate-800 px-4 py-3.5 sm:px-6 shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
              <Landmark className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight">AU SmartAssist</h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-slate-200">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      backendOnline === true
                        ? 'bg-emerald-400'
                        : backendOnline === false
                        ? 'bg-amber-400'
                        : 'bg-slate-400'
                    }`}
                  />
                  {backendOnline === true
                    ? 'Connected'
                    : backendOnline === false
                    ? 'Backend Offline'
                    : 'Checking...'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                AU Small Finance Bank · AI Conversational Search
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClearConversation}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-medium text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear Conversation</span>
          </button>
        </div>
      </header>

      {/* Dashboard Body */}
      <div className="flex-1 flex overflow-hidden max-w-7xl w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-72 flex-col justify-between bg-white border-r border-slate-200 p-5 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Banking Topics
            </p>
            <nav className="space-y-1.5">
              {BANKING_TOPICS.map((topic) => {
                const Icon = topic.icon;
                return (
                  <button
                    key={topic.label}
                    type="button"
                    disabled={loading}
                    onClick={() => handleSend(topic.query)}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0F294A] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#0F294A] shrink-0" />
                    <span>{topic.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F294A] mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Safe Banking Guard</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Answers are grounded strictly in verified AU Bank records. Never share OTP, PIN,
                CVV, or passwords.
              </p>
            </div>
            <div className="text-[11px] text-slate-400 px-1 truncate" title={sessionId}>
              Session: {sessionId}
            </div>
          </div>
        </aside>

        {/* Main Chat Panel */}
        <main className="flex-1 flex flex-col min-w-0 bg-slate-50">
          <ChatWindow
            messages={messages}
            loading={loading}
            error={error}
            onSelectQuestion={handleSend}
          />

          {messages.length > 0 && (
            <div className="px-4 sm:px-6 pb-2 max-w-4xl w-full mx-auto">
              <SuggestedQuestions
                compact
                onSelect={handleSend}
                disabled={loading}
              />
            </div>
          )}

          <ChatInput onSend={handleSend} disabled={loading} />
        </main>
      </div>
    </div>
  );
}
