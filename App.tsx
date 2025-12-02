
import React, { useState, useRef } from 'react';
import { Upload, FileText, Sparkles, RefreshCw, Image as ImageIcon, FileType, X, Zap, BookOpen, ListChecks, CheckSquare, Type, Layers } from 'lucide-react';
import { Button } from './components/Button';
import { QuestionCard } from './components/QuestionCard';
import { SourceAnalysisCard } from './components/SourceAnalysisCard';
import { CritiqueSection } from './components/CritiqueSection';
import { generateSimilarQuestion, transformQuestion } from './services/geminiService';
import { AnalysisState, QuestionFormat } from './types';

function App() {
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<File | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<QuestionFormat>(QuestionFormat.MULTIPLE_CHOICE);
  
  // Refs for file inputs
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  
  const [state, setState] = useState<AnalysisState>({
    isLoading: false,
    error: null,
    result: null
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData.items;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          e.preventDefault();
          const file = new File([blob], "pasted-image.png", { type: blob.type });
          setSelectedImage(file);
          const reader = new FileReader();
          reader.onloadend = () => {
            setImagePreview(reader.result as string);
          };
          reader.readAsDataURL(file);
          if (imageInputRef.current) imageInputRef.current.value = '';
        }
        break; 
      }
    }
  };

  const handleDocumentChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fileType = file.type;

      if (fileType === 'application/pdf') {
        setSelectedDocument(file);
      } else if (
        fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
        file.name.endsWith('.docx')
      ) {
        try {
          const arrayBuffer = await file.arrayBuffer();
          const result = await window.mammoth.extractRawText({ arrayBuffer });
          setInputText(prev => prev + (prev ? '\n\n' : '') + result.value);
          alert("Đã trích xuất nội dung từ file Word vào ô văn bản.");
          if (docInputRef.current) docInputRef.current.value = '';
        } catch (err) {
          console.error("Lỗi đọc file Word:", err);
          setState(prev => ({ ...prev, error: "Không thể đọc file Word. Vui lòng thử lại hoặc copy nội dung." }));
        }
      }
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const removeDocument = () => {
    setSelectedDocument(null);
    if (docInputRef.current) docInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    if (!inputText && !selectedImage && !selectedDocument) {
      setState(prev => ({ ...prev, error: "Vui lòng cung cấp nội dung (văn bản, ảnh hoặc PDF)." }));
      return;
    }

    setState({ isLoading: true, error: null, result: null });

    try {
      const result = await generateSimilarQuestion(
        inputText, 
        selectedFormat, 
        selectedImage || undefined, 
        selectedDocument || undefined
      );
      setState({ isLoading: false, error: null, result });
    } catch (err: any) {
      console.error(err);
      let errorMessage = "Đã xảy ra lỗi khi giao tiếp với AI.";
      if (err.message) errorMessage = err.message;
      if (err.message?.includes("API_KEY")) {
         errorMessage = "Thiếu API Key. Vui lòng kiểm tra cấu hình môi trường.";
      }
      setState({ isLoading: false, error: errorMessage, result: null });
    }
  };

  const handleReset = () => {
    setInputText('');
    removeImage();
    removeDocument();
    setState({ isLoading: false, error: null, result: null });
  };

  const handleTransform = async (index: number, newFormat: QuestionFormat) => {
     if (!state.result || !state.result[index]) return;
     
     const currentItem = state.result[index];
     
     // Optimistically UI update or just wait? Better to wait and show loading in card.
     // But we need to update the global state after API returns.
     try {
         const transformedResult = await transformQuestion(currentItem, newFormat);
         
         setState(prev => {
             if (!prev.result) return prev;
             const newResults = [...prev.result];
             newResults[index] = transformedResult;
             return { ...prev, result: newResults };
         });

     } catch (error) {
         console.error("Failed to transform question", error);
         alert("Không thể chuyển đổi dạng thức câu hỏi. Vui lòng thử lại.");
     }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-50 via-purple-50 to-pink-50 bg-grid-pattern relative overflow-x-hidden text-slate-800 font-sans">
      
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-white/40 blur-[120px] rounded-full pointer-events-none"></div>

      <header className="sticky top-0 z-20 border-b border-purple-100 bg-white/80 backdrop-blur-xl shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 md:gap-6">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="bg-gradient-to-br from-violet-600 to-fuchsia-600 p-2.5 rounded-xl text-white shadow-lg shadow-violet-200 transform transition-transform group-hover:scale-105 group-hover:rotate-3">
                <Sparkles size={20} />
              </div>
              <div className="flex flex-col">
                <h1 className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600 text-xl leading-none tracking-tight">ChemGen</h1>
                <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mt-0.5 group-hover:text-violet-600 transition-colors">Chuẩn GDPT 2018</span>
              </div>
            </div>
            
            <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
            
            <div className="flex items-center gap-3 bg-purple-50 px-2 py-1 rounded-full border border-purple-100 hover:bg-purple-100 transition-colors">
              <h2 className="text-sm md:text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500 uppercase tracking-tight pl-3">
                THẦY HỒ CANG - THPT CHU VĂN AN
              </h2>
              <div className="relative h-10 w-10 rounded-full p-0.5 bg-gradient-to-br from-orange-400 to-purple-500 shadow-md">
                <img 
                  src="https://ui-avatars.com/api/?name=Ho+Cang&background=f97316&color=fff&size=128&bold=true" 
                  alt="Thầy Hồ Cang" 
                  className="h-full w-full rounded-full object-cover border-2 border-white"
                />
              </div>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-fuchsia-700 bg-fuchsia-50 px-4 py-1.5 rounded-full border border-fuchsia-100">
             <Zap size={14} className="fill-fuchsia-500" />
             Công nghệ AI
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-10 relative z-10">
        
        {!state.result && (
          <div className="mb-12 text-center max-w-3xl mx-auto animate-fade-in-down">
            <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-6 tracking-tight leading-tight">
              Kiến Tạo <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Câu Hỏi Hóa Học</span> <br/> Phát Triển Năng Lực
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed font-medium">
              Tải lên nội dung (hỗ trợ nhiều câu hỏi cùng lúc). AI sẽ phân tích từng câu, xác định mã chỉ báo và đề xuất câu hỏi tương đương với bối cảnh thực tiễn.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: INPUT */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl shadow-purple-100/50 border border-white ring-1 ring-purple-50">
              
              <div className="mb-6 bg-slate-100 p-1 rounded-xl border border-slate-200 flex gap-1">
                <button 
                  onClick={() => setSelectedFormat(QuestionFormat.MULTIPLE_CHOICE)}
                  className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${selectedFormat === QuestionFormat.MULTIPLE_CHOICE ? 'bg-white text-violet-700 shadow-sm ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
                >
                  <ListChecks size={16} />
                  Trắc nghiệm
                </button>
                <button 
                  onClick={() => setSelectedFormat(QuestionFormat.TRUE_FALSE)}
                  className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${selectedFormat === QuestionFormat.TRUE_FALSE ? 'bg-white text-fuchsia-700 shadow-sm ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
                >
                  <CheckSquare size={16} />
                  Đúng/Sai
                </button>
                <button 
                  onClick={() => setSelectedFormat(QuestionFormat.SHORT_ANSWER)}
                  className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${selectedFormat === QuestionFormat.SHORT_ANSWER ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
                >
                  <Type size={16} />
                  Trả lời ngắn
                </button>
              </div>

              <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2 text-sm uppercase tracking-wide">
                <FileText size={16} className="text-violet-500" />
                Nội dung đầu vào
              </h3>

              <div className="mb-5 relative group">
                <textarea
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-200 focus:border-violet-400 transition-all outline-none text-sm min-h-[140px] shadow-inner placeholder:text-slate-400 resize-none text-slate-700"
                  placeholder={`Nhập nội dung (có thể nhập nhiều câu hỏi liên tiếp)... \nHỗ trợ dán ảnh (Ctrl+V)...`}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onPaste={handlePaste}
                />
                <div className="absolute bottom-2 right-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] text-slate-400 bg-white/80 px-2 py-1 rounded border border-slate-200">Hỗ trợ dán ảnh</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="relative group">
                   <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    ref={imageInputRef}
                    className="hidden"
                    id="image-upload"
                  />
                  <label 
                    htmlFor="image-upload"
                    className={`border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50 cursor-pointer transition-all duration-300 h-32 group-hover:border-violet-300 group-hover:bg-violet-50 ${imagePreview ? 'border-violet-300 bg-violet-50' : ''}`}
                  >
                    {imagePreview ? (
                      <div className="relative w-full h-full">
                         <img src={imagePreview} alt="Preview" className="w-full h-full object-contain rounded-lg shadow-sm" />
                         <button 
                           onClick={(e) => { e.preventDefault(); removeImage(); }}
                           className="absolute -top-2 -right-2 bg-white text-slate-500 rounded-full p-1 shadow-md border border-slate-200 hover:text-red-500 hover:border-red-200 transition-colors"
                         >
                           <X size={14} />
                         </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400 group-hover:text-violet-500">
                        <div className="bg-white p-2.5 rounded-full shadow-sm border border-slate-200 group-hover:border-violet-200 group-hover:shadow-violet-100 transition-all">
                          <ImageIcon size={20} />
                        </div>
                        <span className="text-xs font-bold text-center">Tải ảnh hoặc dán (Ctrl+V)</span>
                      </div>
                    )}
                  </label>
                </div>

                <div className="relative group">
                   <input
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleDocumentChange}
                    ref={docInputRef}
                    className="hidden"
                    id="doc-upload"
                  />
                  <label 
                    htmlFor="doc-upload"
                    className={`border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50 cursor-pointer transition-all duration-300 h-32 group-hover:border-violet-300 group-hover:bg-violet-50 ${selectedDocument ? 'border-violet-300 bg-violet-50' : ''}`}
                  >
                    {selectedDocument ? (
                      <div className="relative w-full h-full flex flex-col items-center justify-center text-violet-600 animate-pulse-slow">
                         <FileType size={32} className="mb-2" />
                         <span className="text-xs font-bold text-center px-2 truncate w-full text-slate-700">{selectedDocument.name}</span>
                         <button 
                           onClick={(e) => { e.preventDefault(); removeDocument(); }}
                           className="absolute -top-2 -right-2 bg-white text-slate-500 rounded-full p-1 shadow-md border border-slate-200 hover:text-red-500 hover:border-red-200 transition-colors"
                         >
                           <X size={14} />
                         </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400 group-hover:text-violet-500">
                        <div className="bg-white p-2.5 rounded-full shadow-sm border border-slate-200 group-hover:border-violet-200 group-hover:shadow-violet-100 transition-all">
                          <FileType size={20} />
                        </div>
                        <span className="text-xs font-bold">Tải tài liệu</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="flex gap-3">
                 <Button 
                   onClick={handleGenerate} 
                   className="flex-1 py-3 text-base"
                   isLoading={state.isLoading}
                 >
                   <Sparkles size={18} className="fill-white/20" />
                   Phân tích & Tạo mới
                 </Button>
                 {state.result && (
                   <Button onClick={handleReset} variant="outline" className="px-4 rounded-xl border hover:bg-slate-50">
                     <RefreshCw size={20} />
                   </Button>
                 )}
              </div>
              
              {state.error && (
                <div className="mt-4 p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 flex items-center gap-3 animate-slide-up">
                  <X size={18} className="shrink-0" />
                  <span>{state.error}</span>
                </div>
              )}
            </div>
            
            <div className="bg-gradient-to-br from-slate-800 to-indigo-900 text-white p-6 rounded-2xl text-sm leading-relaxed shadow-xl border border-indigo-100/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl"></div>
              <h4 className="font-bold text-indigo-100 mb-3 flex items-center gap-2">
                <BookOpen size={16} className="text-indigo-300" />
                Lưu ý sư phạm ({selectedFormat})
              </h4>
              <ul className="space-y-2 opacity-90 text-xs font-medium">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-300">•</span>
                  Câu hỏi gắn với bối cảnh thực nghiệm, đời sống.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-300">•</span>
                  Toán học hiển thị dạng LaTeX ($...$).
                </li>
              </ul>
            </div>
          </div>

          {/* RIGHT COLUMN: OUTPUT */}
          <div className="lg:col-span-7">
            {state.isLoading ? (
               <div className="h-[500px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-purple-200 rounded-3xl bg-white/50 backdrop-blur-sm">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-purple-100 border-t-violet-600 rounded-full animate-spin mb-6"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles className="text-violet-600 animate-pulse" size={24} />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">Thầy Hồ Cang đang phân tích & biên soạn</h3>
                  <p className="text-slate-500 max-w-xs mt-3 text-sm font-medium">
                    Đang tách câu hỏi, xác định mã chỉ báo và xây dựng nội dung mới dạng {selectedFormat}...
                  </p>
               </div>
            ) : state.result && Array.isArray(state.result) && state.result.length > 0 ? (
               <div className="space-y-12 pb-10 animate-slide-up">
                 
                 {state.result.length > 1 && (
                    <div className="flex items-center gap-3 bg-violet-100/50 p-4 rounded-xl border border-violet-200/50">
                        <Layers className="text-violet-600" size={20} />
                        <span className="font-bold text-violet-800">Đã xử lý {state.result.length} câu hỏi từ nội dung đầu vào.</span>
                    </div>
                 )}

                 {state.result.map((item, index) => (
                    <div key={index} className="relative">
                        {/* Numbering Badge for List */}
                        {state.result!.length > 1 && (
                            <div className="absolute -left-3 -top-3 z-10 bg-slate-800 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-lg border-2 border-white">
                                {index + 1}
                            </div>
                        )}

                        <div className={`space-y-8 ${state.result!.length > 1 ? 'p-6 bg-slate-50/50 rounded-3xl border border-slate-200/60' : ''}`}>
                            {item.source && (
                              <div>
                                  <div className="flex items-center gap-3 mb-3">
                                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-violet-600 text-white font-bold shadow-md shadow-violet-200 ring-2 ring-violet-100">1</span>
                                      <h3 className="font-bold text-violet-800 text-xl tracking-tight">Đánh giá câu hỏi gốc</h3>
                                  </div>
                                  <SourceAnalysisCard data={item.source} />
                              </div>
                            )}

                            {item.generated && (
                              <div>
                                  <div className="flex items-center gap-3 mb-3">
                                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-fuchsia-600 text-white font-bold shadow-md shadow-fuchsia-200 ring-2 ring-fuchsia-100">2</span>
                                      <h3 className="font-bold text-slate-800 text-xl tracking-tight">Câu hỏi đề xuất (Tương tự)</h3>
                                  </div>
                                  <QuestionCard 
                                     data={item.generated} 
                                     onTransform={(newFormat) => handleTransform(index, newFormat)}
                                  />
                              </div>
                            )}

                            <CritiqueSection analysisResult={item} />
                        </div>
                    </div>
                 ))}
               </div>
            ) : (
              <div className="h-full min-h-[450px] flex flex-col items-center justify-center text-center p-10 border border-white bg-white/60 backdrop-blur-md rounded-3xl shadow-sm group hover:bg-white/80 transition-all duration-500">
                 <div className="bg-white p-6 rounded-full mb-6 shadow-xl shadow-purple-100 group-hover:scale-110 transition-transform duration-300 border border-purple-50">
                   <Sparkles className="text-fuchsia-500" size={48} />
                 </div>
                 <h3 className="text-2xl font-bold text-slate-800 mb-2">Sẵn sàng khởi tạo</h3>
                 <p className="text-slate-500 max-w-sm text-sm leading-relaxed">
                   Hệ thống sẽ tự động nhận diện cấp độ tư duy và mã chỉ báo của câu hỏi bạn tải lên (hỗ trợ nhiều câu hỏi cùng lúc), sau đó đề xuất câu hỏi mới chuẩn GDPT 2018.
                 </p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
