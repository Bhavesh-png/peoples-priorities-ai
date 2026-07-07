import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles, Brain, TrendingUp, MapPin, MessageSquare } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { chatWithAI } from '@/ai/geminiService';
import { generateId, timeAgo } from '@/utils';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  { icon: TrendingUp, label: 'Top priorities', prompt: 'What should be the top 3 development priorities for our constituency?' },
  { icon: MapPin, label: 'Water supply', prompt: 'Which village needs water supply the most urgently?' },
  { icon: Brain, label: 'Road status', prompt: 'What is the current status of road repair requests?' },
  { icon: MessageSquare, label: 'Education issues', prompt: 'What are the most urgent education issues reported by citizens?' },
];

const CONTEXT = {
  totalRequests: 1247,
  topCategory: 'Roads & Infrastructure',
  topVillage: 'Hadapsar',
  constituency: 'Pune South',
  recentIssues: ['Broken road on NH-48', 'Water shortage in Wakad', 'School toilets in Kharadi need repair'],
};

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: generateId(),
      role: 'assistant',
      content: `👋 Hello! I'm the **People's Priorities AI** assistant for **${CONTEXT.constituency}** constituency.\n\nI have access to **${CONTEXT.totalRequests.toLocaleString()} citizen requests** and can help you understand development priorities, issue trends, and government scheme status.\n\nWhat would you like to know?`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role === 'assistant' ? 'model' as const : 'user' as const, text: m.content }));
      const reply = await chatWithAI(text, history, CONTEXT);
      const aiMsg: Message = {
        id: generateId(),
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      toast.error('AI response failed. Check your Gemini API key.');
      const errMsg: Message = {
        id: generateId(),
        role: 'assistant',
        content: 'I apologise, I encountered an error. Please ensure your Gemini API key is configured correctly.',
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const formatContent = (text: string) => {
    // Simple markdown-like rendering
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .split('\n')
      .map((line, i) => `<p key="${i}" class="mb-1">${line}</p>`)
      .join('');
  };

  return (
    <PageWrapper noFooter>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        {/* Header */}
        <div className="bg-[var(--bg-card)] border-b border-[var(--border)] px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <Bot size={20} className="text-white" />
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[var(--bg-card)] animate-pulse" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-[var(--text-primary)]">People's Priorities AI Assistant</h1>
              <p className="text-xs text-[var(--text-muted)]">Trained on {CONTEXT.totalRequests.toLocaleString()} citizen requests • {CONTEXT.constituency}</p>
            </div>
            <div className="ml-auto badge badge-success text-[10px]">Online</div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((msg, i) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'assistant' ? 'gradient-bg' : 'bg-[var(--bg-elevated)] border border-[var(--border)]'
                }`}>
                  {msg.role === 'assistant' ? (
                    <Bot size={16} className="text-white" />
                  ) : (
                    <User size={16} className="text-[var(--text-secondary)]" />
                  )}
                </div>

                {/* Bubble */}
                <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'gradient-bg text-white rounded-tr-none'
                      : 'bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-primary)] rounded-tl-none'
                  }`}>
                    {msg.role === 'assistant' ? (
                      <div dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }} />
                    ) : (
                      msg.content
                    )}
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)] mt-1 px-1">
                    {timeAgo(msg.timestamp)}
                  </span>
                </div>
              </motion.div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-xl gradient-bg flex items-center justify-center">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-tl-none bg-[var(--bg-card)] border border-[var(--border)] flex items-center gap-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full gradient-bg"
                        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 0.8, delay: i * 0.2, repeat: Infinity }}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">AI is thinking…</span>
                </div>
              </motion.div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Quick Prompts */}
        {messages.length === 1 && (
          <div className="px-4 pb-2">
            <div className="max-w-4xl mx-auto">
              <p className="text-xs text-[var(--text-muted)] mb-2">Quick questions:</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map(({ icon: Icon, label, prompt }) => (
                  <button
                    key={label}
                    onClick={() => sendMessage(prompt)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-secondary)] hover:border-blue-500 hover:text-blue-400 transition-all"
                  >
                    <Icon size={12} /> {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="bg-[var(--bg-card)] border-t border-[var(--border)] px-4 py-3">
          <div className="max-w-4xl mx-auto flex gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
                placeholder="Ask about priorities, issues, schemes, villages…"
                className="input-base pr-10"
                disabled={loading}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Sparkles size={14} className="text-[var(--text-muted)]" />
              </div>
            </div>
            <button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              className="btn-primary px-4 py-2.5 rounded-xl disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
