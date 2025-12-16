import React, { useState, useRef } from 'react';
import { gradeResume } from '../services/geminiService';
import { GradeResult } from '../types';
import ScoreCard from './ScoreCard';
import { AlertCircle, Search, ArrowRight, Loader2, Copy, UploadCloud, FileType, X, CheckCircle2, LayoutDashboard, Sparkles } from 'lucide-react';

const ResumeGrader: React.FC = () => {
  const [inputMode, setInputMode] = useState<'text' | 'file'>('file');
  const [resumeText, setResumeText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleAnalyze = async () => {
    if (inputMode === 'text' && !resumeText.trim()) return;
    if (inputMode === 'file' && !selectedFile) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      let payload = {};
      
      if (inputMode === 'file' && selectedFile) {
        const base64Data = await fileToBase64(selectedFile);
        payload = {
          fileData: {
            data: base64Data,
            mimeType: selectedFile.type,
          }
        };
      } else {
        payload = { text: resumeText };
      }

      const data = await gradeResume(payload, jobDescription);
      setResult(data);
    } catch (error) {
      alert("Failed to analyze resume. Please try again.");
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12">
      {/* LEFT: Input Section */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 relative overflow-hidden group transition-all duration-300">
           
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20 text-white">
               <Search className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Scan & Grade</h2>
          </div>
          
          <div className="mb-6 relative z-10">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
              1. Job Description (Optional)
            </label>
            <textarea
              className="w-full p-4 border border-transparent bg-slate-50/80 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 h-28 text-sm transition-all shadow-inner resize-none outline-none"
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </div>

          <div className="mb-6 relative z-10">
            <div className="flex justify-between items-center mb-3">
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                2. Your Resume
               </label>
               <div className="flex bg-slate-100/80 p-1 rounded-xl shadow-inner">
                  <button 
                    onClick={() => setInputMode('file')}
                    className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${inputMode === 'file' ? 'bg-white text-blue-600 shadow-sm scale-105' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Upload PDF
                  </button>
                  <button 
                    onClick={() => setInputMode('text')}
                    className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${inputMode === 'text' ? 'bg-white text-blue-600 shadow-sm scale-105' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Paste Text
                  </button>
               </div>
            </div>

            {inputMode === 'file' ? (
              <div 
                className={`border-3 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer group/upload relative overflow-hidden
                  ${selectedFile ? 'border-blue-400 bg-blue-50/50' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  accept=".pdf,application/pdf,image/*" 
                  onChange={handleFileChange}
                />
                
                {selectedFile ? (
                   <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300 relative z-10">
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-3 text-blue-600 shadow-lg shadow-blue-100 border border-blue-50">
                        <FileType className="w-8 h-8" />
                      </div>
                      <p className="font-bold text-slate-800 text-sm">{selectedFile.name}</p>
                      <p className="text-xs text-slate-500 mt-1 mb-4">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                        className="text-xs text-red-500 hover:text-red-600 font-bold flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg shadow-sm border border-red-100 hover:shadow-md transition-all"
                      >
                         <X className="w-3.5 h-3.5" /> Remove
                      </button>
                   </div>
                ) : (
                   <div className="flex flex-col items-center relative z-10">
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-3 text-slate-300 shadow-sm border border-slate-100 group-hover/upload:text-blue-500 group-hover/upload:scale-110 group-hover/upload:shadow-md transition-all duration-300">
                        <UploadCloud className="w-8 h-8" />
                      </div>
                      <p className="text-slate-600 font-bold text-sm group-hover/upload:text-blue-600 transition-colors">Click to upload PDF</p>
                      <p className="text-xs text-slate-400 mt-1">Supported: PDF, PNG, JPG</p>
                   </div>
                )}
              </div>
            ) : (
              <textarea
                className="w-full p-4 border border-transparent bg-slate-50/80 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 h-64 text-sm font-mono transition-all shadow-inner resize-none outline-none"
                placeholder="Paste your resume content here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />
            )}
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || (inputMode === 'text' ? !resumeText : !selectedFile)}
            className={`w-full py-4 px-6 rounded-xl text-white font-bold text-lg flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1 active:translate-y-0 relative z-10 shadow-lg ${
              isAnalyzing || (inputMode === 'text' ? !resumeText : !selectedFile)
                ? 'bg-slate-300 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/30'
            }`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                Analyze Now <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT: Results Section */}
      <div className="lg:col-span-7">
        {!result && !isAnalyzing && (
          <div className="h-full flex flex-col items-center justify-center bg-white/40 backdrop-blur-md border-3 border-dashed border-slate-200/60 rounded-3xl p-12 text-center min-h-[500px] group hover:bg-white/50 transition-colors">
             <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-500">
                <LayoutDashboard className="w-10 h-10 text-slate-300" />
             </div>
            <p className="text-xl font-bold text-slate-500">Waiting for resume...</p>
            <p className="text-sm text-slate-400 mt-2 max-w-xs mx-auto">Upload your document on the left to get a detailed ATS analysis and actionable feedback.</p>
          </div>
        )}

        {isAnalyzing && (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-12 border border-white/40">
               <div className="relative w-28 h-28 mb-8">
                  <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-10 h-10 text-blue-500 animate-pulse" />
                  </div>
               </div>
               <h3 className="text-2xl font-bold text-slate-800 mb-2">Analyzing Resume</h3>
               <p className="text-slate-500 text-center max-w-xs text-sm font-medium">Reading structure, checking keywords, and calculating ATS score...</p>
            </div>
        )}

        {result && (
          <div className="space-y-6 animate-fade-in-up">
            {/* Score & Stats Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 border border-white/50 transform transition-all hover:scale-[1.02] hover:shadow-xl">
                  <ScoreCard score={result.atsScore} />
               </div>
               
               <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 border border-white/50 flex flex-col justify-center">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-600"><CheckCircle2 className="w-5 h-5"/></div>
                      AI Summary
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6 font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                    "{result.summary}"
                  </p>
                  <div className="mt-auto space-y-4">
                     <div>
                        <div className="flex justify-between items-center mb-2">
                           <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Keywords Found</span>
                           <span className="text-xs font-bold text-green-600 bg-green-50 px-2.5 py-0.5 rounded-full ring-1 ring-green-100">{result.foundKeywords.length}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {result.foundKeywords.slice(0, 5).map(k => (
                              <span key={k} className="px-2.5 py-1 bg-green-50 text-green-700 text-[10px] font-bold rounded-lg border border-green-100/50">{k}</span>
                           ))}
                           {result.foundKeywords.length > 5 && <span className="text-[10px] text-slate-400 font-bold self-center">+{result.foundKeywords.length - 5} more</span>}
                        </div>
                     </div>
                     <div>
                        <div className="flex justify-between items-center mb-2">
                           <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Missing Keywords</span>
                           <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full ring-1 ring-red-100">{result.missingKeywords.length}</span>
                        </div>
                         <div className="flex flex-wrap gap-2">
                           {result.missingKeywords.slice(0, 5).map(k => (
                              <span key={k} className="px-2.5 py-1 bg-red-50 text-red-700 text-[10px] font-bold rounded-lg border border-red-100/50">{k}</span>
                           ))}
                           {result.missingKeywords.length > 5 && <span className="text-[10px] text-slate-400 font-bold self-center">+{result.missingKeywords.length - 5} more</span>}
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Mistakes & Corrections */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <div className="bg-amber-100 p-1.5 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                  </div>
                  Found Issues & Improvements <span className="text-slate-400 text-sm font-medium ml-1">({result.issues.length})</span>
                </h3>
              </div>
              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto custom-scrollbar">
                {result.issues.map((issue, idx) => (
                  <div key={idx} className="p-8 hover:bg-slate-50/80 transition-colors group">
                    <div className="flex items-center gap-3 mb-4">
                       <span className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-widest shadow-sm
                        ${issue.type === 'grammar' ? 'bg-red-50 text-red-600 ring-1 ring-red-100' : 
                          issue.type === 'impact' ? 'bg-blue-50 text-blue-600 ring-1 ring-blue-100' : 
                          'bg-amber-50 text-amber-600 ring-1 ring-amber-100'}`}>
                        {issue.type}
                      </span>
                      {issue.location && <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">{issue.location}</span>}
                    </div>

                    <div className="flex flex-col md:flex-row gap-6 relative">
                        {/* Original Side */}
                        <div className="flex-1 relative">
                            <div className="pl-4 border-l-2 border-red-200">
                                <span className="text-[10px] font-bold text-red-400 block mb-2 uppercase tracking-widest">Original</span>
                                <p className="text-sm text-slate-600 bg-red-50/50 p-4 rounded-xl border border-red-100/50 italic leading-relaxed">
                                    "{issue.text}"
                                </p>
                            </div>
                        </div>

                        {/* Arrow */}
                        <div className="hidden md:flex items-center justify-center text-slate-300">
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </div>

                        {/* Suggestion Side */}
                        <div className="flex-1 relative">
                             <div className="pl-4 border-l-2 border-green-200 md:border-l-0 md:pl-0">
                                 <span className="text-[10px] font-bold text-green-500 block mb-2 uppercase tracking-widest">Suggestion</span>
                                 <div className="text-sm text-slate-800 bg-green-50/50 p-4 rounded-xl border border-green-100 relative group/box shadow-sm group-hover:shadow-md transition-all">
                                    <p className="font-medium leading-relaxed">"{issue.suggestion}"</p>
                                    <button 
                                        onClick={() => copyToClipboard(issue.suggestion)}
                                        className="absolute top-2 right-2 p-1.5 bg-white text-slate-400 hover:text-green-600 rounded-lg shadow-sm opacity-0 group-hover/box:opacity-100 transition-all hover:scale-110"
                                        title="Copy suggestion"
                                    >
                                        <Copy className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeGrader;