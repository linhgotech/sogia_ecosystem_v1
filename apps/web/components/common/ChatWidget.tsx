'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, ShieldCheck, Sparkles } from 'lucide-react';

export function ChatWidget({ currentSku }: { currentSku?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    {
      sender: 'ai',
      text: `Chào Quý Thẩm định viên! Tôi là Trợ lý Dữ liệu So Giá (Nexus-Val). Bạn đang cần kiểm tra chứng lý hoặc biên độ giá của mã ${currentSku || 'sản phẩm này'}?`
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
      const res = await fetch('/api/v1/assistant/chat', {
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
          text: 'Hệ thống đang phục vụ lượng lớn thẩm định viên. Bạn có thể quét trực tiếp mã VietQR trên trang để mở khóa hồ sơ kiểm toán ngay lập tức!'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-teal-600 to-teal-800 hover:from-teal-500 hover:to-teal-700 text-white p-3.5 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 border border-teal-500/40"
          aria-label="Mở Trợ lý AI"
        >
          <Bot className="w-6 h-6 text-amber-300" />
        </button>
      )}

      {isOpen && (
        <div className="bg-slate-900 border border-slate-700 w-96 max-w-[90vw] h-[520px] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in">
          <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-teal-900/50 flex items-center justify-center border border-teal-700">
                <Bot className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center">
                  ValDex Trợ Lý AI <Sparkles className="w-3 h-3 ml-1 text-amber-400" />
                </h3>
                <span className="text-[10px] text-teal-400 flex items-center">
                  <ShieldCheck className="w-2.5 h-2.5 mr-0.5" /> Chuẩn Kiểm Toán 24/7
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-xl p-3 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-teal-700 text-white shadow-md'
                      : 'bg-slate-800/90 text-slate-200 border border-slate-700/80'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center space-x-2 text-xs text-teal-400 italic">
                <Bot className="w-3.5 h-3.5 animate-spin" />
                <span>AI đang đối soát dữ liệu thị trường...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          <div className="p-2 bg-slate-950/60 border-t border-slate-800 flex gap-1 overflow-x-auto text-[10px]">
            <button
              onClick={() => setInputMsg('Hồ sơ này có đúng Tiêu chuẩn 08 không?')}
              className="bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-slate-300 whitespace-nowrap"
            >
              Tiêu chuẩn TĐG 08?
            </button>
            <button
              onClick={() => setInputMsg('Cách thanh toán VietQR và xuất hóa đơn?')}
              className="bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-slate-300 whitespace-nowrap"
            >
              VietQR & Hóa đơn?
            </button>
          </div>

          <form onSubmit={handleSendMessage} className="p-3 bg-slate-800 border-t border-slate-700 flex gap-2">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Nhập câu hỏi hoặc mã Model..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-3 py-2 rounded-lg disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
