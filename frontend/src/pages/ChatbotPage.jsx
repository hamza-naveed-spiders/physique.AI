import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { MessageCircle, Send, Sparkles, User, Bot, Info, Loader2 } from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  'How should I improve my upper chest?',
  'Why are my rear delts underdeveloped?',
  'What should I train today?',
  'How much protein do I need daily?',
  'What should I eat after my workout?',
  'Is my current workout split balanced?',
];

const ChatbotPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hey ${
        user?.full_name || 'Athlete'
      }! I’m your PhysiqueAI Personal Coach. I have access to your profile (${
        user?.primary_goal || 'Fitness'
      }), body analysis priorities, workout split, and nutrition targets. Ask me anything!`,
      isDemo: false,
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [demoNotice, setDemoNotice] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textToSend) => {
    const msg = (textToSend ?? input).trim();
    if (!msg || sending) return;

    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const res = await api.post('/chatbot/message', { message: msg });
      if (res.data.is_demo) setDemoNotice(true);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.data.response,
          isDemo: res.data.is_demo,
        },
      ]);
    } catch {
      toast.error('Failed to get response from AI Coach');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-h-[820px] space-y-4">
      {/* Header */}
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              AI Personal Fitness Coach
              <Sparkles className="w-4 h-4 text-red-500" />
            </h1>
            <p className="text-xs text-gray-400">
              Context-aware coaching for your physique scan, split, and Pakistani diet
            </p>
          </div>
        </div>

        {demoNotice && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-xs text-yellow-300">
            <Info className="w-3.5 h-3.5" />
            Demo Mode (Add GEMINI_API_KEY for live LLM)
          </span>
        )}
      </div>

      {/* Chat Container */}
      <div className="flex-1 bg-[#171717] border border-[#262626] rounded-2xl flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 ${
                m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  m.role === 'user'
                    ? 'bg-red-600 text-white'
                    : 'bg-[#262626] border border-red-500/30 text-red-400'
                }`}
              >
                {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#262626] text-white'
                    : 'bg-[#0A0A0A] border border-red-500/20 text-gray-200'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#262626] border border-red-500/30 text-red-400 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#0A0A0A] border border-red-500/20 rounded-2xl px-4 py-3 text-sm text-gray-400 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                Coach is thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested Chips */}
        <div className="px-4 py-2.5 border-t border-[#262626] bg-[#121212] flex gap-2 overflow-x-auto">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full bg-[#262626] hover:bg-red-600/20 hover:border-red-500/40 border border-[#333333] text-xs text-gray-300 hover:text-white transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-[#262626] flex gap-3 bg-[#141414]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI Coach about chest growth, protein, recovery..."
            className="flex-1 bg-[#262626] border border-[#404040] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="px-5 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-all"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatbotPage;
