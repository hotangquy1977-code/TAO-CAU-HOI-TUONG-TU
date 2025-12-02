
import React from 'react';
import { SourceAnalysis, CognitiveLevel } from '../types';
import { Search, FileSearch, Sparkles, BrainCircuit, Target, ListTree, Info } from 'lucide-react';

interface SourceAnalysisCardProps {
  data: SourceAnalysis;
}

export const SourceAnalysisCard: React.FC<SourceAnalysisCardProps> = ({ data }) => {
  const levelColors = {
    [CognitiveLevel.BIET]: "bg-blue-50 text-blue-700 border-blue-200",
    [CognitiveLevel.HIEU]: "bg-amber-50 text-amber-700 border-amber-200",
    [CognitiveLevel.VAN_DUNG]: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  };

  const levelBadgeColors = {
    [CognitiveLevel.BIET]: "bg-blue-100 text-blue-700 border-blue-200",
    [CognitiveLevel.HIEU]: "bg-amber-100 text-amber-800 border-amber-200",
    [CognitiveLevel.VAN_DUNG]: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
  };

  return (
    <div className="bg-white rounded-xl shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden mb-8 animate-fade-in-up ring-1 ring-slate-900/5">
      <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 flex items-center gap-2 text-white shadow-sm">
        <Search className="text-violet-100" size={20} />
        <h3 className="font-bold text-sm uppercase tracking-wider text-white">Phân tích Sư phạm (AI)</h3>
        <Sparkles size={16} className="text-yellow-300 ml-auto animate-pulse" />
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Chủ đề kiến thức</span>
            <p className="text-slate-800 font-semibold text-sm line-clamp-2">{data.originalTopic}</p>
          </div>
          
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Mã chỉ báo năng lực (Chung)</span>
             <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-sm font-bold bg-teal-50 text-teal-700 border border-teal-200 shadow-sm">
                  {data.competencyCode}
                </span>
             </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Cấp độ tư duy (Chung)</span>
             <span className={`px-2 py-0.5 rounded text-sm font-bold border shadow-sm inline-block ${levelColors[data.level] || 'bg-slate-100 text-slate-700'}`}>
                {data.level}
             </span>
          </div>
        </div>

        <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100 mb-5">
          <div className="flex items-start gap-3">
            <FileSearch className="text-indigo-600 mt-0.5 shrink-0" size={18} />
            <div>
              <h4 className="font-bold text-indigo-700 text-xs uppercase tracking-wide mb-1">Cơ sở đánh giá</h4>
              <p className="text-indigo-900/80 text-sm leading-relaxed font-medium">
                {data.analysisReasoning}
              </p>
            </div>
          </div>
        </div>

        {/* Render Sub-question Analysis for Source Question if available */}
        {data.subQuestionAnalysis && Object.keys(data.subQuestionAnalysis).length > 0 && (
          <div className="border-t border-slate-100 pt-5 mt-5">
            <h4 className="font-bold text-slate-700 text-sm flex items-center gap-2 mb-4 uppercase tracking-wide">
              <ListTree size={16} className="text-fuchsia-500" />
              Đánh giá chi tiết từng lệnh hỏi (a, b, c, d)
            </h4>
            <div className="grid grid-cols-1 gap-3">
              {['a', 'b', 'c', 'd'].map((key) => {
                const subItem = data.subQuestionAnalysis?.[key];
                if (!subItem) return null;
                return (
                  <div key={key} className="flex flex-col md:flex-row items-start md:items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white transition-colors">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-200 text-slate-600 font-bold text-xs flex items-center justify-center border border-slate-300 mt-1 md:mt-0">
                      {key}
                    </span>
                    <div className="flex-1 flex flex-wrap items-center gap-3">
                       <div className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${levelBadgeColors[subItem.level] || 'bg-gray-100 text-gray-600'}`}>
                          <BrainCircuit size={10} />
                          {subItem.level}
                       </div>
                       <div className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                          <Target size={10} />
                          {subItem.competencyCode}
                       </div>
                       <div className="flex items-center gap-1 text-xs text-slate-500 italic border-l border-slate-200 pl-3 w-full md:w-auto">
                         <Info size={10} className="shrink-0" />
                         <span className="line-clamp-2 md:line-clamp-1" title={subItem.rationale}>{subItem.rationale}</span>
                       </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
