import React, { useState } from 'react';
import { AppMode } from './types';
import ResumeBuilder from './components/ResumeBuilder';
import ResumeGrader from './components/ResumeGrader';
import Background3D from './components/Background3D';
import { FileText, CheckSquare, Sparkles, Hexagon } from 'lucide-react';

function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.BUILDER);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col relative overflow-x-hidden font-sans selection:bg-blue-500 selection:text-white">
      
      {/* 3D Animated Background */}
      <Background3D />
      
      {/* Overlay Gradient for readability and aesthetics */}
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-transparent via-slate-950/20 to-slate-950/80 pointer-events-none"></div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 no-print backdrop-blur-md bg-slate-900/70 border-b border-white/10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            
            {/* Logo */}
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.location.reload()}>
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-600 rounded-xl blur opacity-30 group-hover:opacity-60 transition-opacity"></div>
                  <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 p-2.5 rounded-xl border border-slate-700 transform group-hover:rotate-12 transition-transform duration-300 shadow-xl">
                    <Hexagon className="h-6 w-6 text-blue-500 fill-blue-500/10" />
                  </div>
                </div>
                <div>
                   <h1 className="font-bold text-2xl text-white tracking-tight leading-none">Auto-Builder<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">.AI</span></h1>
                   <span className="text-[10px] font-bold text-slate-400 tracking-[0.2em] uppercase">Career Intelligence</span>
                </div>
              </div>

              {/* Desktop Nav */}
              <div className="hidden md:flex bg-slate-800/50 p-1.5 rounded-xl border border-white/10 shadow-inner">
                <button
                  onClick={() => setMode(AppMode.BUILDER)}
                  className={`relative flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${
                    mode === AppMode.BUILDER
                      ? 'bg-blue-600 text-white shadow-[0_2px_15px_rgba(37,99,235,0.4)]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <FileText className={`w-4 h-4 mr-2 transition-transform ${mode === AppMode.BUILDER ? 'scale-110' : ''}`} />
                  Builder
                </button>
                <button
                  onClick={() => setMode(AppMode.GRADER)}
                  className={`relative flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${
                    mode === AppMode.GRADER
                      ? 'bg-blue-600 text-white shadow-[0_2px_15px_rgba(37,99,235,0.4)]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <CheckSquare className={`w-4 h-4 mr-2 transition-transform ${mode === AppMode.GRADER ? 'scale-110' : ''}`} />
                  ATS Grader
                </button>
              </div>
            </div>
            
            {/* Right Side */}
            <div className="flex items-center gap-4">
               <div className="hidden sm:flex flex-col items-end">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Model</span>
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span className="text-sm font-bold text-slate-300">openAI</span>
                  </div>
               </div>
               <div className="relative group">
                 <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur opacity-40 group-hover:opacity-70 transition-opacity"></div>
                 <div className="relative bg-slate-900 border border-slate-700 p-2 rounded-full shadow-sm">
                    <Sparkles className="w-5 h-5 text-blue-400" />
                 </div>
               </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div className="md:hidden no-print bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 flex justify-around p-2 sticky top-20 z-40 shadow-lg">
          <button
              onClick={() => setMode(AppMode.BUILDER)}
              className={`flex-1 py-2.5 mx-1 text-sm font-bold rounded-xl transition-all ${mode === AppMode.BUILDER ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
          >
              Builder
          </button>
          <button
              onClick={() => setMode(AppMode.GRADER)}
              className={`flex-1 py-2.5 mx-1 text-sm font-bold rounded-xl transition-all ${mode === AppMode.GRADER ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
          >
              Grader
          </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="animate-fade-in-up duration-700">
           {mode === AppMode.BUILDER ? <ResumeBuilder /> : <ResumeGrader />}
        </div>
      </main>

      <footer className="bg-slate-900/40 backdrop-blur-md border-t border-white/5 py-8 mt-auto no-print relative z-10">
          <div className="max-w-7xl mx-auto px-4 text-center">
              <p className="text-slate-500 text-sm font-medium">&copy; {new Date().getFullYear()} ResuMate AI. <span className="opacity-50">Designed with Next-Gen Tech.</span></p>
          </div>
      </footer>
    </div>
  );
}

export default App;
