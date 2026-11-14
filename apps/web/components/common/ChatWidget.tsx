'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { getApiBase } from '@/lib/api';

export function ChatWidget({ currentSku }: { currentSku?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    {
      sender: 'ai',
      text: `Chào bạn! Tôi là Trợ lý So Giá Thông Minh. Bạn đang cần kiểm tra chứng lý, đối chiếu 5-7 nguồn hàng hoặc kiểm tra biến động giá 90 ngày của ${currentSku || 'sản phẩm nào'}?`
    }
  ]);
  const [loading, setLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userText = inputMsg;
    setMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setInputMsg('');
    setLoading(true);

    try {
      const res = await fetch(`${getApiBase()}/api/v1/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, contextSku: currentSku })
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { sender: 'ai', text: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Hệ thống đang phục vụ lượng lớn người dùng. Bạn có thể tra cứu nhanh tên sản phẩm trên thanh tìm kiếm để đối chiếu ngay 5-7 nguồn hàng!'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-[#eef2f7] shadow-[5px_5px_12px_#d1d9e6,-5px_-5px_12px_#ffffff] active:shadow-[inset_2px_2px_5px_#d1d9e6] flex items-center justify-center transition-transform hover:scale-105 border border-white/60"
          aria-label="Mở Trợ lý AI"
        >
          <Bot className="w-6 h-6 text-amber-500" />
        </button>
      )}

      {isOpen && (
        <div className="bg-[#eef2f7] rounded-[24px] shadow-[10px_10px_26px_#cacedb,-10px_-10px_26px_#ffffff] border border-white/60 w-[calc(100vw-2rem)] sm:w-96 h-[min(520px,calc(100dvh-6rem))] flex flex-col overflow-hidden animate-fade-in">
          {/* HEADER */}
          <div className="p-4 border-b border-[#d1d9e6]/60 flex justify-between items-center bg-[#eef2f7]">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-[#eef2f7] shadow-[2px_2px_5px_#d1d9e6,-2px_-2px_5px_#ffffff] flex items-center justify-center text-amber-500 font-bold">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-800 flex items-center uppercase tracking-wider">
                  Trợ Lý So Giá AI <Sparkles className="w-3 h-3 ml-1 text-amber-500" />
                </h3>
                <span className="text-[10px] text-teal-700 font-semibold flex items-center">
                  <ShieldCheck className="w-2.5 h-2.5 mr-0.5" /> Chuẩn Tiêu Chuẩn 08
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-full bg-[#eef2f7] shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* CHAT MESSAGES */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl p-3 leading-relaxed text-xs ${
                    m.sender === 'user'
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-white font-medium shadow-[3px_3px_7px_rgba(245,158,11,0.3)]'
                      : 'bg-[#eef2f7] text-slate-700 shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] font-medium'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center space-x-2 text-xs text-amber-600 italic">
                <Bot className="w-3.5 h-3.5 animate-spin" />
                <span>AI đang đối soát dữ liệu thị trường...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* QUICK PROMPTS */}
          <div className="p-2 bg-[#eef2f7] border-t border-[#d1d9e6]/50 flex gap-1.5 overflow-x-auto text-[10px]">
            <button
              onClick={() => setInputMsg('Hồ sơ này có đúng Tiêu chuẩn 08 không?')}
              className="bg-[#eef2f7] px-2.5 py-1 rounded-lg text-slate-600 font-semibold shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] active:shadow-[inset_1px_1px_2px_#d1d9e6] whitespace-nowrap"
            >
              Tiêu chuẩn TĐG 08?
            </button>
            <button
              onClick={() => setInputMsg('Cách mở khóa Top 3 nguồn sỉ cấp 1?')}
              className="bg-[#eef2f7] px-2.5 py-1 rounded-lg text-slate-600 font-semibold shadow-[2px_2px_4px_#d1d9e6,-2px_-2px_4px_#ffffff] active:shadow-[inset_1px_1px_2px_#d1d9e6] whitespace-nowrap"
            >
              Mở khóa Top 3 nguồn sỉ?
            </button>
          </div>

          {/* INPUT FORM */}
          <form onSubmit={handleSendMessage} className="p-3 bg-[#eef2f7] border-t border-[#d1d9e6]/60 flex gap-2">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Nhập câu hỏi hoặc mã Model..."
              className="flex-1 bg-[#eef2f7] shadow-[inset_3px_3px_6px_#d1d9e6,inset_-3px_-3px_6px_#ffffff] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-amber-400 to-amber-500 text-white font-bold px-3 py-2 rounded-xl shadow-[2px_2px_6px_rgba(245,158,11,0.4)] disabled:opacity-50 transition-all flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
