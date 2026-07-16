'use client';

import * as React from 'react';
import { MessageSquare, X, Send, Sparkles, User, ShieldAlert, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hello! I am your MediConnect AI Health Assistant. Ask me about booking appointments, finding clinics, or analyze your symptoms.',
    },
  ]);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (!textToSend) setInput('');

    const newMessages = [...messages, { role: 'user' as const, content: text }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!response.ok) throw new Error('Failed to fetch response');

      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.text }]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I am having trouble connecting to the server. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  const quickPills = [
    { label: 'Booking Help', text: 'How do I book an appointment?' },
    { label: 'Find Cardiologist', text: 'I need to find a cardiologist' },
    { label: 'AI Triage Info', text: 'What is AI symptom triage?' },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Icon */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer animate-bounce"
        >
          <MessageSquare className="h-6 w-6" />
        </button>
      )}

      {/* Chat Interface Panel */}
      {isOpen && (
        <div className="w-[360px] h-[480px] rounded-xl border border-slate-200/60 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between shadow-sm shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5" />
              <div>
                <span className="text-xs font-bold block">MediConnect AI</span>
                <span className="text-[9px] text-primary-foreground/80 leading-none">Virtual Health Assistant</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-primary-foreground/80 hover:text-primary-foreground rounded-full p-1 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages Area */}
          <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                    msg.role === 'user'
                      ? 'bg-secondary text-secondary-foreground'
                      : 'bg-primary/10 text-primary'
                  }`}
                >
                  {msg.role === 'user' ? <User className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                </div>
                <div
                  className={`p-2.5 rounded-xl border leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-secondary/5 border-secondary/20 text-slate-850 dark:text-slate-100'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-150/60 dark:border-slate-800'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2 max-w-[85%]">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-150/60 text-slate-400 italic">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Quick pills */}
          <div className="px-4 py-2 bg-slate-50/50 dark:bg-slate-900/30 flex gap-1.5 overflow-x-auto shrink-0 border-t border-slate-100 dark:border-slate-850">
            {quickPills.map((pill) => (
              <button
                key={pill.label}
                onClick={() => handleSend(pill.text)}
                disabled={loading}
                className="text-[9px] bg-white dark:bg-slate-950 text-slate-650 hover:text-slate-850 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-850 px-2 py-1 rounded-full font-semibold shrink-0 cursor-pointer"
              >
                {pill.label}
              </button>
            ))}
          </div>

          {/* Footer Input */}
          <div className="p-3 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-850/80 flex gap-2 shrink-0">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask anything..."
              className="flex-1 h-9 text-xs"
              disabled={loading}
            />
            <Button
              size="icon"
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="h-9 w-9 rounded-lg"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
