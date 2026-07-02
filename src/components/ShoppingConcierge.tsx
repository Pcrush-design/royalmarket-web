import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Sparkles, User, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  sender: "user" | "assistant";
  text: string;
}

interface ShoppingConciergeProps {
  authToken: string;
  activeCategory: string;
}

export default function ShoppingConcierge({ authToken, activeCategory }: ShoppingConciergeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "assistant",
      text: "Greetings, valued guest. I am Bartholomew, your royal virtual guide. How may I elevate your experience at the premium RoyalMarket today? I am fully versed in our Dynamic Pricing system and premium catalog collections."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setLoading(true);

    try {
      const chatLogs = [...messages, { sender: "user", text: userText }];
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify({ messages: chatLogs })
      });

      if (!res.ok) {
        throw new Error("Bartholomew's messenger line encountered a network error");
      }

      const data = await res.json();
      setMessages((prev) => [...prev, { sender: "assistant", text: data.response }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: "Forgive me, my lord. My telecommunication quill seems momentarily damp. Please check your connection or enquire about our catalogs directly!"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const askPushedQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Button */}
      <motion.button
        id="btn-chatbot-toggle"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 px-5 py-3.5 rounded-full shadow-lg shadow-amber-500/20 font-medium border border-amber-400 cursor-pointer"
      >
        <div className="relative">
          <MessageSquare className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-950 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-slate-950"></span>
          </span>
        </div>
        <span className="text-sm font-semibold tracking-wide uppercase">Royal Advisor</span>
      </motion.button>

      {/* Chat Window Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chatbot-drawer"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="absolute bottom-16 right-0 w-[420px] h-[550px] bg-[#141414] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#0A0A0A] p-4 border-b border-white/5 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-slate-950 font-bold text-lg border border-amber-400">
                  B
                </div>
                <div>
                  <h3 className="font-medium text-amber-400 text-sm flex items-center gap-1.5 leading-none">
                    Bartholomew <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
                  </h3>
                  <p className="text-white/40 text-xs mt-1">Royal Concierge & Advisor</p>
                </div>
              </div>
              <button 
                id="btn-chatbot-close"
                onClick={() => setIsOpen(false)} 
                className="text-white/50 hover:text-amber-400 p-1.5 rounded-lg border border-transparent hover:border-amber-500/25 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Logs Area */}
            <div 
              ref={scrollRef}
              className="flex-1 p-4 overflow-y-auto space-y-4 bg-gradient-to-b from-[#141414] via-[#141414] to-[#0A0A0A] scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent"
            >
              {messages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`flex gap-2.5 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.sender !== "user" && (
                    <div className="w-7 h-7 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs shrink-0 mt-0.5">
                      B
                    </div>
                  )}
                  
                  <div className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === "user" 
                      ? "bg-amber-500 text-slate-950 font-medium rounded-tr-none shadow-md shadow-amber-500/5" 
                      : "bg-[#0A0A0A] text-white/90 border border-white/5 rounded-tl-none"
                  }`}>
                    {msg.text}
                  </div>

                  {msg.sender === "user" && (
                    <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}
              
              {loading && (
                <div className="flex gap-2.5 justify-start items-center">
                  <div className="w-7 h-7 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs">
                    B
                  </div>
                  <div className="bg-[#0A0A0A] border border-white/5 rounded-xl rounded-tl-none px-4 py-3 flex gap-1.5 items-center">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Suggested Prompts Grid */}
            <div className="px-4 py-2 border-t border-white/5 bg-[#0A0A0A] flex flex-wrap gap-1.5">
              <button
                id="btn-bot-suggest-1"
                onClick={() => askPushedQuestion("Tell me how Dynamic Pricing works.")}
                className="text-[10px] bg-[#141414] border border-white/5 text-white/40 hover:border-amber-500/40 hover:text-amber-400 px-2 py-1 rounded-md transition-all cursor-pointer"
              >
                💡 How pricing works?
              </button>
              <button
                id="btn-bot-suggest-2"
                onClick={() => askPushedQuestion("Which luxury items have dynamic discounts today?")}
                className="text-[10px] bg-[#141414] border border-white/5 text-white/40 hover:border-amber-500/40 hover:text-amber-400 px-2 py-1 rounded-md transition-all cursor-pointer"
              >
                💎 Seek discounts?
              </button>
              <button
                id="btn-bot-suggest-3"
                onClick={() => askPushedQuestion("Are Brogue Leather Boots down in stock?")}
                className="text-[10px] bg-[#141414] border border-white/5 text-white/40 hover:border-amber-500/40 hover:text-amber-400 px-2 py-1 rounded-md transition-all cursor-pointer"
              >
                👢 Boots stock check?
              </button>
            </div>

            {/* Input Footer */}
            <form 
              onSubmit={handleSend}
              className="p-3 bg-[#0A0A0A] border-t border-white/5 flex gap-2"
            >
              <input
                id="inp-chat-message"
                type="text"
                placeholder="Compose a query for Bartholomew..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-[#141414] text-white border border-white/5 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-amber-500/65 focus:ring-1 focus:ring-amber-500/35 transition-all text-ellipsis"
              />
              <button
                id="btn-chat-send"
                type="submit"
                className="bg-amber-500 text-slate-950 p-2.5 rounded-xl border border-amber-400 hover:bg-amber-400 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
