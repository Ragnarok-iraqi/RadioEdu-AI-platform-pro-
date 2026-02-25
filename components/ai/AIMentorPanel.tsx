
import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, Sparkles, MessageCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { geminiService } from '../../services/geminiService';
import { Message } from '../../types';

interface AIMentorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  caseContext?: any;
}

export const AIMentorPanel: React.FC<AIMentorPanelProps> = ({ isOpen, onClose, caseContext }) => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      content: 'أهلاً! أنا Mentor AI. لاحظت أنك تنظر لحالة MRI Spine. هل تريدني أن أشرح لك النتائج؟', 
      timestamp: new Date().toLocaleTimeString() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = { role: 'user', content: input, timestamp: new Date().toLocaleTimeString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const result = await geminiService.mentorChat(input, messages, caseContext);
      setMessages(prev => [...prev, { role: 'model', content: result, timestamp: new Date().toLocaleTimeString() }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', content: "عذراً، حدث خطأ في الاتصال بخدمة الذكاء الاصطناعي.", timestamp: new Date().toLocaleTimeString() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickActions = [
    { label: 'اشرح الفحص', id: 'explain' },
    { label: 'اقتراح بروتوكول', id: 'protocol' },
    { label: 'تدريب تفاعلي', id: 'practice' }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed top-[80px] left-6 bottom-6 w-[380px] bg-[#161B22]/95 backdrop-blur-md border border-[#30363D] rounded-2xl shadow-2xl flex flex-col z-[60] overflow-hidden">
      <header className="p-4 border-b border-[#30363D] flex items-center justify-between bg-[#1A2642]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D9FF] to-[#00A3FF] flex items-center justify-center">
            <Bot size={18} className="text-[#0A1628]" />
          </div>
          <div>
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              AI Rsol <span className="text-[10px] bg-[#BC4B9B] text-white px-1.5 py-0.5 rounded uppercase tracking-wider">Beta</span>
            </h2>
            <p className="text-[10px] text-[#8B949E]">Expert Radiology Mentor</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <X size={20} className="text-[#8B949E]" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
              msg.role === 'user' 
                ? 'bg-[#1E3A5F] text-white rounded-br-none' 
                : 'bg-[#30363D] text-[#E6EDF3] rounded-bl-none'
            }`}>
              <div className="mb-1">{msg.content}</div>
              {msg.analysis && (
                <div className="mt-3 p-3 bg-black/40 rounded-xl border border-white/10 space-y-2">
                   <h4 className="text-xs font-bold text-[#00D9FF] flex items-center gap-1">
                     <Sparkles size={12}/> AI Analysis Results
                   </h4>
                   <div className="space-y-1">
                     {msg.analysis.findings.map((f, idx) => (
                       <div key={idx} className="text-[10px] flex items-center gap-1.5">
                         <CheckCircle2 size={10} className="text-[#48BB78]"/> {f}
                       </div>
                     ))}
                   </div>
                </div>
              )}
              <div className="text-[10px] opacity-40 text-left mt-1">{msg.timestamp}</div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-end">
            <div className="bg-[#30363D] p-3 rounded-2xl rounded-bl-none">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-[#8B949E] rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-[#8B949E] rounded-full animate-bounce delay-100"></div>
                <div className="w-1.5 h-1.5 bg-[#8B949E] rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-4 border-t border-[#30363D] bg-black/20">
        <div className="flex gap-2 overflow-x-auto pb-3 mb-3 no-scrollbar">
          {quickActions.map(action => (
            <button 
              key={action.id}
              onClick={() => setInput(action.label)}
              className="whitespace-nowrap px-3 py-1 bg-[#30363D] hover:bg-[#454d55] rounded-full text-[10px] font-bold transition-colors border border-white/5"
            >
              {action.label}
            </button>
          ))}
        </div>
        
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اسأل AI Mentor..."
            disabled={isTyping}
            className="w-full bg-[#0D1117] border border-[#30363D] rounded-xl pl-12 pr-4 py-3 text-sm focus:border-[#00D9FF] outline-none transition-colors"
          />
          <button 
            onClick={handleSend}
            disabled={isTyping || !input.trim()}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#00D9FF] text-[#0A1628] flex items-center justify-center hover:opacity-90 disabled:opacity-50 transition-all"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
