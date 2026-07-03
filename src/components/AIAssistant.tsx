/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, AlertCircle, RefreshCw, Trash2, Cpu, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

interface AIAssistantProps {
  initialPrompt: string;
  onClearInitialPrompt: () => void;
}

export default function AIAssistant({ initialPrompt, onClearInitialPrompt }: AIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKeyStatus, setApiKeyStatus] = useState<boolean>(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sampleQuestions = [
    "Which building consumes the most electricity?",
    "Why did energy usage increase yesterday?",
    "Predict next week's energy demand.",
    "Which building should be inspected first?",
    "How can we reduce our electricity bill?"
  ];

  // Fetch initial history and API key status
  useEffect(() => {
    fetchHistory();
    checkHealth();
  }, []);

  // Trigger chat if navigating from Anomaly Detection details page
  useEffect(() => {
    if (initialPrompt) {
      handleSendMessage(initialPrompt);
      onClearInitialPrompt();
    }
  }, [initialPrompt]);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const checkHealth = async () => {
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      setApiKeyStatus(data.api_key_available);
    } catch {
      setApiKeyStatus(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/chat/history');
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch {
      setError("Unable to retrieve chat history from server.");
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    setError(null);
    setInput('');
    setIsLoading(true);

    // Add user message locally first for fast rendering
    const tempUserMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: trimmed })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to generate AI response.");
      }

      const aiMsg = await res.json();
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to contact Gemini server. Please check your network connection.");
      // Remove temporary user message if failed to keep state consistent
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm("Are you sure you want to clear the conversation history?")) return;
    try {
      const res = await fetch('/api/chat/clear', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch {
      setError("Failed to clear history.");
    }
  };

  return (
    <div id="ai-assistant-container" className="h-[calc(100vh-100px)] flex flex-col justify-between font-sans relative">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900 tracking-tight">
            Energy Guard AI Assistant
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Query UNICON metrics, forecast loading anomalies, and ask for electrical recommendations
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* AI Status Badge */}
          <span className={`text-[9px] font-mono font-bold px-2.5 py-1 rounded-full border ${
            apiKeyStatus 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
              : 'bg-amber-50 text-amber-600 border-amber-200'
          }`}>
            {apiKeyStatus ? '● Gemini Server Online' : '○ Standby AI Mode'}
          </span>
          
          <button
            onClick={handleClearHistory}
            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-red-500 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-slate-200"
            title="Clear Chat History"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Chat Conversation Scroll Area */}
      <div className="flex-1 overflow-y-auto py-4 px-1 space-y-4">
        
        {/* API Key Instructions Alert if offline or sandbox warning */}
        {!apiKeyStatus && (
          <div className="p-3 bg-sky-50 border border-sky-100 rounded-2xl flex items-start gap-3">
            <Sparkles className="h-4.5 w-4.5 text-sky-600 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <span className="text-[11px] font-bold text-sky-950 block">Full-Stack Gemini Activation Ready</span>
              <p className="text-[10px] text-sky-800 leading-relaxed mt-0.5">
                I've updated your app's Gemini API calls to our recommended approach for full-stack apps. You can see your app's attached API key in the <strong>Settings &gt; Secrets</strong> panel. Running in standalone local context.
              </p>
            </div>
          </div>
        )}

        {/* Message bubbles */}
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isAI = msg.sender === 'ai';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}
                >
                  <div className={`max-w-[85%] rounded-2xl p-4 shadow-[0_1px_4px_rgba(0,0,0,0.02)] border ${
                    isAI 
                      ? 'bg-white text-slate-800 border-slate-100 rounded-tl-none' 
                      : 'bg-slate-900 text-slate-100 border-slate-800 rounded-tr-none'
                  }`}>
                    {/* Message Sender Header */}
                    <div className="flex items-center gap-1.5 mb-1.5 text-[9px] font-mono tracking-widest font-bold opacity-60">
                      {isAI ? (
                        <>
                          <Cpu className="h-3 w-3 text-sky-500" />
                          <span>ENERGY GUARD AI</span>
                        </>
                      ) : (
                        <span>ADMINISTRATOR</span>
                      )}
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    {/* Message Text Block with Markdown styling support */}
                    <div className="text-xs leading-relaxed space-y-2 whitespace-pre-wrap select-text">
                      {msg.text}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Loading bubble */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-white text-slate-800 border border-slate-100 rounded-2xl p-4 rounded-tl-none shadow-sm flex items-center gap-2">
                <div className="h-4 w-4 border-2 border-sky-600/30 border-t-sky-600 rounded-full animate-spin" />
                <span className="text-xs text-slate-400 font-mono">Generating UNICON Insight...</span>
              </div>
            </motion.div>
          )}

          {/* Error Alert Bubble */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-800 rounded-xl flex items-center gap-2 text-xs">
              <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Suggested Input Prompts Row */}
      {messages.length <= 1 && (
        <div className="py-2">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Suggested UNICON Queries
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => setInput(q)}
                className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 text-[11px] border border-slate-200 rounded-xl transition-all duration-150 flex items-center gap-1 cursor-pointer"
              >
                <span>{q}</span>
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="border-t border-slate-100 pt-3 flex items-center gap-3 bg-white"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about building spikes, geysers overnight, demand forecasts..."
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 disabled:opacity-80 font-medium"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="p-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:hover:bg-slate-900 flex items-center justify-center shrink-0"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </form>

    </div>
  );
}
