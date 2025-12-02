import React, { useState } from 'react';
import { AnalysisResult, CritiqueInteraction } from '../types';
import { MessageSquare, Send, User, Bot, AlertCircle, ShieldCheck } from 'lucide-react';
import { Button } from './Button';
import { evaluateCritique } from '../services/geminiService';

interface CritiqueSectionProps {
  analysisResult: AnalysisResult;
}

export const CritiqueSection: React.FC<CritiqueSectionProps> = ({ analysisResult }) => {
  const [critiqueText, setCritiqueText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [history, setHistory] = useState<CritiqueInteraction[]>([]);

  const handleSubmit = async () => {
    if (!critiqueText.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await evaluateCritique(analysisResult, critiqueText);
      
      const newInteraction: CritiqueInteraction = {
        userQuery: critiqueText,
        aiResponse: response,
        timestamp: Date.now()
      };

      setHistory(prev => [...prev, newInteraction]);
      setCritiqueText('');
    } catch (error) {
      console.error("Critique submission failed", error);
      alert("Có lỗi xảy ra khi gửi phản biện. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg shadow-amber-100/50 border border-amber-100 overflow-hidden animate-fade-in-up mt-8 ring-1 ring-amber-50">
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-3 border-b border-amber-100 flex items-center gap-2">
        <ShieldCheck className="text-amber-600" size={20} />
        <h3 className="font-bold text-amber-700 text-sm uppercase tracking-wide">Phản biện & Tranh luận Sư phạm</h3>
      </div>

      <div className="p-6">
        {history.length === 0 && (
            <div className="mb-6 text-sm text-slate-600 flex items-start gap-3 bg-amber-50/50 p-4 rounded-xl border border-amber-100/50">
            <div className="bg-white text-amber-500 p-1.5 rounded-full shrink-0 border border-amber-100 shadow-sm">
                <AlertCircle size={18} />
            </div>
            <p className="leading-relaxed">
                Hệ thống xác định: <strong className="text-slate-800">{analysisResult.source.level}</strong> - <strong className="text-slate-800">{analysisResult.source.competencyCode}</strong>. 
                <br/>
                Nếu bạn có quan điểm khác, hãy nhập lập luận bên dưới. AI sẽ bảo vệ quan điểm hoặc đồng thuận dựa trên minh chứng từ tài liệu GDPT 2018.
            </p>
            </div>
        )}

        {/* History */}
        <div className="space-y-6 mb-6">
          {history.map((item, index) => (
            <div key={index} className="space-y-4 animate-fade-in">
              {/* User Message */}
              <div className="flex justify-end">
                <div className="bg-violet-600 text-white rounded-2xl rounded-tr-sm py-3 px-5 max-w-[85%] shadow-md shadow-violet-100 relative group">
                  <p className="text-sm leading-relaxed">{item.userQuery}</p>
                  <div className="absolute -right-2 -top-2 bg-white p-1 rounded-full border border-violet-100 shadow-sm text-violet-600">
                    <User size={14} />
                  </div>
                </div>
              </div>

              {/* AI Response */}
              <div className="flex justify-start">
                <div className="bg-slate-50 border border-slate-100 text-slate-700 rounded-2xl rounded-tl-sm py-4 px-6 max-w-[95%] shadow-sm relative">
                  <div className="prose prose-sm max-w-none whitespace-pre-wrap leading-relaxed">
                    {item.aiResponse}
                  </div>
                  <div className="absolute -left-2 -top-2 bg-gradient-to-br from-amber-500 to-orange-500 text-white p-1 rounded-full shadow-sm">
                    <Bot size={14} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input Area */}
        <div className="relative group">
          <textarea
            value={critiqueText}
            onChange={(e) => setCritiqueText(e.target.value)}
            placeholder="Ví dụ: Động từ 'So sánh' trong câu hỏi này yêu cầu tư duy bậc cao hơn mức 'Hiểu' vì..."
            className="w-full p-4 pr-20 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all outline-none text-sm min-h-[80px] shadow-inner placeholder:text-slate-400 resize-none text-slate-700"
          />
          <div className="absolute bottom-3 right-3">
            <Button 
              onClick={handleSubmit} 
              disabled={!critiqueText.trim()} 
              isLoading={isSubmitting}
              className="!bg-amber-500 hover:!bg-amber-600 !px-4 !py-2 !text-xs !rounded-lg !shadow-amber-200"
            >
              <Send size={14} />
              Gửi
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};