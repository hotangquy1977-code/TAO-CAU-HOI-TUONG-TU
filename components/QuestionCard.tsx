
import React, { useState } from 'react';
import { GeneratedQuestion, CognitiveLevel, QuestionFormat } from '../types';
import { CheckCircle, Info, Tag, BookOpen, BrainCircuit, Target, HelpCircle, ListChecks, CheckSquare, Type, FileDown, ArrowRightLeft, XCircle } from 'lucide-react';
import { exportQuestionToWord } from '../services/wordExportService';
import { Button } from './Button';

interface QuestionCardProps {
  data: GeneratedQuestion;
  onTransform?: (newFormat: QuestionFormat) => Promise<void>;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({ data, onTransform }) => {
  const [isTransforming, setIsTransforming] = useState<QuestionFormat | null>(null);

  const levelColors = {
    [CognitiveLevel.BIET]: "bg-blue-50 text-blue-700 border-blue-200 ring-blue-100",
    [CognitiveLevel.HIEU]: "bg-amber-50 text-amber-700 border-amber-200 ring-amber-100",
    [CognitiveLevel.VAN_DUNG]: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 ring-fuchsia-100",
  };

  const levelBadgeColors = {
    [CognitiveLevel.BIET]: "bg-blue-100 text-blue-700 border-blue-200",
    [CognitiveLevel.HIEU]: "bg-amber-100 text-amber-800 border-amber-200",
    [CognitiveLevel.VAN_DUNG]: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
  };

  const handleDownload = () => {
    exportQuestionToWord(data);
  };

  const handleTransformClick = async (format: QuestionFormat) => {
    if (format === data.metadata.format || !onTransform) return;
    setIsTransforming(format);
    try {
        await onTransform(format);
    } finally {
        setIsTransforming(null);
    }
  };

  // Helper function to render text containing LaTeX wrapped in $
  const renderContentWithLatex = (text: string) => {
    if (!text) return null;
    const parts = text.split('$');
    return (
      <span>
        {parts.map((part, index) => {
          // Even indices are normal text, Odd indices are LaTeX formulas
          if (index % 2 === 0) {
            return <span key={index}>{part}</span>;
          } else {
            // Stylized container for LaTeX to make it stand out beautifully
            return (
              <span key={index} className="mx-1 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-fuchsia-800 font-serif font-medium italic text-[0.95em] inline-block shadow-sm">
                ${part}$
              </span>
            );
          }
        })}
      </span>
    );
  };

  const renderQuestionContent = () => {
    const format = data.metadata.format;

    // 1. Short Answer
    if (format === QuestionFormat.SHORT_ANSWER) {
      return (
        <div className="mb-8">
          <div className="p-5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center gap-4">
             <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm text-slate-400">
               <HelpCircle size={20} />
             </div>
             <div className="font-medium text-slate-500 italic">
               Học sinh điền đáp án ngắn vào phiếu trả lời.
             </div>
          </div>
        </div>
      );
    }

    // 2. True/False
    if (format === QuestionFormat.TRUE_FALSE && data.options) {
      const optionsList = Object.entries(data.options).filter(([_, value]) => value !== null && value !== "");
      return (
        <div className="space-y-4 mb-8">
          {optionsList.map(([key, value]) => {
            // Case insensitive matching for sub-analysis (a vs A)
            const subAnalysis = data.subQuestionAnalysis?.[key] || data.subQuestionAnalysis?.[key.toLowerCase()] || data.subQuestionAnalysis?.[key.toUpperCase()];
            
            return (
              <div key={key} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-all relative overflow-hidden">
                 {/* Top row: Key + Content */}
                 <div className="flex items-start gap-3 relative z-10">
                   <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 text-fuchsia-600 font-bold text-sm flex items-center justify-center border border-slate-200 mt-0.5">
                     {key.toLowerCase()}
                   </span>
                   <p className="text-slate-800 leading-relaxed font-medium text-lg flex-1">
                      {renderContentWithLatex(value)}
                   </p>
                 </div>
                 
                 {/* Bottom row: Detailed Metadata tags */}
                 {subAnalysis ? (
                   <div className="ml-11 mt-3 flex flex-wrap gap-2 items-start">
                      {/* True/False Badge */}
                      {subAnalysis.isCorrect !== undefined && (
                        <div className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold border ${subAnalysis.isCorrect ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                           {subAnalysis.isCorrect ? <CheckCircle size={12} /> : <XCircle size={12} />}
                           {subAnalysis.isCorrect ? 'ĐÚNG' : 'SAI'}
                        </div>
                      )}

                      {/* Level Badge */}
                      <div className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold border ${levelBadgeColors[subAnalysis.level] || 'bg-gray-100 text-gray-600'}`}>
                        <BrainCircuit size={12} />
                        {subAnalysis.level}
                      </div>
                      
                      {/* Competency Badge */}
                      <div className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
                        <Target size={12} />
                        {subAnalysis.competencyCode}
                      </div>

                      {/* Rationale Tooltip/Text */}
                      {subAnalysis.rationale && (
                        <div className="w-full mt-2 pt-2 border-t border-slate-100 text-xs text-slate-500 italic flex gap-2">
                          <Info size={12} className="shrink-0 mt-0.5 text-slate-400" />
                          <span>{subAnalysis.rationale}</span>
                        </div>
                      )}
                   </div>
                 ) : (
                   <div className="ml-11 mt-2 text-xs text-amber-500 italic">
                     * Đang chờ cập nhật phân tích chi tiết...
                   </div>
                 )}
              </div>
            );
          })}
        </div>
      );
    }

    // 3. Multiple Choice (Default)
    if (data.options) {
      const optionsList = Object.entries(data.options).filter(([_, value]) => value !== null && value !== "");
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {optionsList.map(([key, value]) => (
            <div 
              key={key} 
              className={`p-5 rounded-xl border-2 transition-all duration-200 relative group ${
                key === data.correctAnswer 
                  ? "border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-100" 
                  : "border-slate-100 bg-white hover:border-violet-200 hover:shadow-md hover:shadow-violet-100"
              }`}
            >
              <div className="flex gap-3">
                  <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border ${
                      key === data.correctAnswer ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-100 text-slate-500 border-slate-200 group-hover:bg-violet-50 group-hover:text-violet-700 group-hover:border-violet-200"
                  }`}>
                    {key}
                  </span>
                  <span className={`font-medium leading-relaxed mt-0.5 ${key === data.correctAnswer ? "text-emerald-800" : "text-slate-700 group-hover:text-slate-900"}`}>
                    {renderContentWithLatex(value)}
                  </span>
              </div>
            </div>
          ))}
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden animate-fade-in-up ring-1 ring-slate-900/5 relative">
      
      {/* Format Transformation Toolbar */}
      {onTransform && (
          <div className="bg-slate-50 border-b border-slate-100 px-6 py-2 flex items-center gap-3 overflow-x-auto scrollbar-hide">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide whitespace-nowrap flex items-center gap-1">
                  <ArrowRightLeft size={12} />
                  Chuyển đổi:
              </span>
              <div className="flex items-center gap-1">
                  <button 
                      onClick={() => handleTransformClick(QuestionFormat.MULTIPLE_CHOICE)}
                      disabled={data.metadata.format === QuestionFormat.MULTIPLE_CHOICE || isTransforming !== null}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                          data.metadata.format === QuestionFormat.MULTIPLE_CHOICE 
                              ? 'bg-white text-slate-800 shadow-sm border border-slate-200 cursor-default ring-1 ring-slate-100' 
                              : 'text-slate-500 hover:bg-white hover:text-violet-600 hover:shadow-sm'
                      }`}
                  >
                      {isTransforming === QuestionFormat.MULTIPLE_CHOICE ? <span className="animate-spin">⌛</span> : <ListChecks size={14} />}
                      Trắc nghiệm
                  </button>

                  <button 
                      onClick={() => handleTransformClick(QuestionFormat.TRUE_FALSE)}
                      disabled={data.metadata.format === QuestionFormat.TRUE_FALSE || isTransforming !== null}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                          data.metadata.format === QuestionFormat.TRUE_FALSE 
                              ? 'bg-white text-slate-800 shadow-sm border border-slate-200 cursor-default ring-1 ring-slate-100' 
                              : 'text-slate-500 hover:bg-white hover:text-fuchsia-600 hover:shadow-sm'
                      }`}
                  >
                      {isTransforming === QuestionFormat.TRUE_FALSE ? <span className="animate-spin">⌛</span> : <CheckSquare size={14} />}
                      Đúng/Sai
                  </button>

                  <button 
                      onClick={() => handleTransformClick(QuestionFormat.SHORT_ANSWER)}
                      disabled={data.metadata.format === QuestionFormat.SHORT_ANSWER || isTransforming !== null}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                          data.metadata.format === QuestionFormat.SHORT_ANSWER 
                              ? 'bg-white text-slate-800 shadow-sm border border-slate-200 cursor-default ring-1 ring-slate-100' 
                              : 'text-slate-500 hover:bg-white hover:text-indigo-600 hover:shadow-sm'
                      }`}
                  >
                      {isTransforming === QuestionFormat.SHORT_ANSWER ? <span className="animate-spin">⌛</span> : <Type size={14} />}
                      Trả lời ngắn
                  </button>
              </div>
          </div>
      )}

      {/* Download Button (Absolute Positioned for Desktop) */}
      <div className="absolute top-14 right-4 z-10 md:top-14">
        <Button 
            onClick={handleDownload} 
            variant="outline" 
            className="bg-white/80 backdrop-blur border-blue-200 text-blue-700 hover:bg-blue-50 text-xs px-3 py-1.5 h-auto"
            title="Tải file Word (Bao gồm đề bài và đáp án chi tiết)"
        >
            <FileDown size={16} />
            <span className="hidden sm:inline">Tải Word (Đề + Đáp án)</span>
        </Button>
      </div>

      {/* Header / Metadata Badge Bar */}
      <div className="bg-white px-6 py-4 border-b border-slate-100 flex flex-wrap gap-3 items-center pr-24">
        <div className="flex items-center gap-2">
            <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ring-2 ring-offset-1 ring-offset-white flex items-center gap-1.5 ${levelColors[data.metadata.level]}`}>
            <Tag size={14} className="stroke-[2.5px]" />
            {data.metadata.level} <span className="opacity-60 font-normal">(Chung)</span>
            </span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200 ring-2 ring-teal-50 ring-offset-1 ring-offset-white flex items-center gap-1.5">
            <BookOpen size={14} className="stroke-[2.5px]" />
            {data.metadata.competencyCode}
            </span>
        </div>
        <span className="text-xs text-slate-500 flex items-center ml-auto italic font-medium bg-slate-50 px-2 py-1 rounded border border-slate-200 shadow-sm">
          {data.metadata.format}
        </span>
      </div>

      <div className="p-6 md:p-8">
        {/* Question Stem */}
        <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 leading-relaxed whitespace-pre-wrap font-serif tracking-wide">
          {renderContentWithLatex(data.stem)}
        </h3>

        {/* Render Options based on Format */}
        {renderQuestionContent()}

        {/* Pedagogical Analysis Section (General) */}
        {data.metadata.format !== QuestionFormat.TRUE_FALSE && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
            {/* Frame 1: Explanation for Cognitive Level */}
            <div className="bg-blue-50/50 rounded-xl p-5 border border-blue-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-blue-100 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="flex items-start gap-3 relative z-10">
                <div className="bg-white p-2 rounded-lg text-blue-600 border border-blue-100 shadow-sm">
                   <BrainCircuit size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-blue-800 text-xs mb-2 uppercase tracking-wider">
                    Căn cứ Cấp độ (Tổng thể)
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {data.metadata.rationaleLevel}
                  </p>
                </div>
              </div>
            </div>

            {/* Frame 2: Explanation for Competency Code */}
            <div className="bg-teal-50/50 rounded-xl p-5 border border-teal-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-teal-100 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="flex items-start gap-3 relative z-10">
                <div className="bg-white p-2 rounded-lg text-teal-600 border border-teal-100 shadow-sm">
                   <Target size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-teal-800 text-xs mb-2 uppercase tracking-wider">
                    Căn cứ Chỉ báo (Chủ đạo)
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {data.metadata.rationaleCompetency}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Answer Section */}
        <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 text-slate-700">
          <div className="flex items-start gap-3 mb-4">
            <Info className="text-violet-600 mt-1 shrink-0" size={20} />
            <div>
              <h4 className="font-bold text-violet-700 text-xs uppercase mb-1 tracking-wide">Mô tả năng lực</h4>
              <p className="text-slate-600 text-sm">{data.metadata.competencyDescription}</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 pt-4 border-t border-slate-200">
            <CheckCircle className="text-emerald-600 mt-1 shrink-0" size={20} />
            <div>
              <h4 className="font-bold text-emerald-700 text-xs uppercase mb-1 tracking-wide">Đáp án & Giải thích</h4>
              <div className="mb-2">
                 <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-bold border border-emerald-200 inline-block mb-1">
                    ĐÁP ÁN: {data.correctAnswer}
                 </span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">
                {renderContentWithLatex(data.explanation)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
