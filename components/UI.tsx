import React, { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, ChevronLeft, ShieldAlert, ShieldX, Server, CheckCircle2, AlertTriangle, Fingerprint, Lock } from 'lucide-react';
import { STEPS } from '../constants';
import { SecurityStatus } from '../types';

interface UIProps {
  currentStepIndex: number;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onRestart: () => void;
}

const StepIcon = ({ status }: { status: SecurityStatus }) => {
    switch(status) {
        case SecurityStatus.CLEAN: return <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />;
        case SecurityStatus.WARNING: return <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" />;
        case SecurityStatus.MALICIOUS: return <ShieldX className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />;
        case SecurityStatus.BLOCKED: return <ShieldX className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />;
        case SecurityStatus.PROCESSING: return <Server className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 animate-pulse" />;
        default: return <div className="w-2 h-2 rounded-full bg-slate-600" />;
    }
}

export const UI: React.FC<UIProps> = ({ currentStepIndex, isPlaying, onPlayPause, onNext, onPrev, onRestart }) => {
  const currentStep = STEPS[currentStepIndex];
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the timeline
  useEffect(() => {
    if (scrollRef.current) {
        const activeItem = scrollRef.current.children[currentStepIndex] as HTMLElement;
        if (activeItem) {
            scrollRef.current.scrollTo({
                top: activeItem.offsetTop - 150,
                behavior: 'smooth'
            });
        }
    }
  }, [currentStepIndex]);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between">
      
      {/* Header */}
      <div className="bg-slate-950/80 backdrop-blur-md p-2 sm:p-4 border-b border-slate-800 pointer-events-auto flex justify-between items-center z-10">
        <div>
            <h1 className="text-base sm:text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            SecureMail Flow 3D ~ Nik
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">Enterprise Email Security Architecture Visualization</p>
        </div>
        <div className="flex gap-1 sm:gap-2">
            <button onClick={onPrev} disabled={currentStepIndex === 0} className="p-1.5 sm:p-2 hover:bg-slate-800 rounded disabled:opacity-30 transition-colors text-slate-200">
                <ChevronLeft size={18} className="sm:w-5 sm:h-5" />
            </button>
            <button onClick={onPlayPause} className="p-1.5 sm:p-2 bg-blue-600 hover:bg-blue-500 rounded text-white shadow-lg shadow-blue-900/50 transition-all flex items-center gap-1 sm:gap-2 px-3 sm:px-4">
                {isPlaying ? <Pause size={16} className="sm:w-[18px]" /> : <Play size={16} className="sm:w-[18px]" />}
                <span className="text-xs sm:text-sm font-bold">{isPlaying ? "PAUSE" : "PLAY"}</span>
            </button>
            <button onClick={onNext} disabled={currentStepIndex === STEPS.length - 1} className="p-1.5 sm:p-2 hover:bg-slate-800 rounded disabled:opacity-30 transition-colors text-slate-200">
                <ChevronRight size={18} className="sm:w-5 sm:h-5" />
            </button>
            <div className="w-px h-6 sm:h-8 bg-slate-700 mx-1 sm:mx-2"></div>
            <button onClick={onRestart} className="p-1.5 sm:p-2 hover:bg-slate-800 rounded text-red-400 hover:text-red-300 transition-colors" title="Restart Simulation">
                <RotateCcw size={18} className="sm:w-5 sm:h-5" />
            </button>
        </div>
      </div>

      {/* Main Content Area (Layout) */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Left: Timeline (Desktop Only) */}
        <div className="hidden lg:flex flex-col w-72 bg-slate-900/80 backdrop-blur-sm border-r border-slate-800 pointer-events-auto z-10 h-full">
            <div className="p-3 border-b border-slate-800 font-mono text-xs text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Lock size={12} /> Security Pipeline
            </div>
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-hide">
                {STEPS.map((step, idx) => (
                    <div 
                        key={step.id}
                        className={`
                            p-3 rounded-lg border transition-all duration-300 flex items-center gap-3 relative overflow-hidden
                            ${idx === currentStepIndex 
                                ? 'bg-slate-800 border-blue-500/50 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]' 
                                : 'bg-transparent border-transparent hover:bg-slate-800/30 opacity-60'}
                        `}
                    >
                        {idx === currentStepIndex && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>}
                        <div className="flex-shrink-0">
                            <StepIcon status={idx < currentStepIndex ? SecurityStatus.CLEAN : (idx === currentStepIndex ? step.status : SecurityStatus.PENDING)} />
                        </div>
                        <div className="flex-1 min-w-0">
                             <div className={`text-xs font-bold mb-0.5 ${idx === currentStepIndex ? 'text-blue-200' : 'text-slate-400'}`}>
                                STEP {idx + 1}
                             </div>
                             <div className="text-sm font-medium text-slate-200 truncate">{step.title}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Center: 3D Viewport is background */}
        
        {/* Bottom Info Card - Responsive Optimization */}
        <div className="absolute bottom-0 left-0 right-0 sm:bottom-6 sm:left-6 sm:right-6 lg:left-auto lg:right-6 lg:w-[28rem] pointer-events-auto z-20">
            <div className={`
                bg-slate-900/95 backdrop-blur-xl border-t sm:border border-slate-600 sm:rounded-xl overflow-hidden shadow-2xl
                flex flex-col max-h-[35vh] sm:max-h-[80vh]
            `}>
                {/* Progress Bar */}
                <div className="h-1 bg-slate-800 w-full flex-shrink-0">
                    <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500 ease-out"
                        style={{ width: `${((currentStepIndex + 1) / STEPS.length) * 100}%` }}
                    />
                </div>
                
                <div className="p-2 sm:p-5 overflow-y-auto custom-scrollbar">
                    <div className="flex justify-between items-start mb-1 sm:mb-3">
                        <div className="flex items-center gap-2 sm:gap-3">
                            <StepIcon status={currentStep.status} />
                            <h2 className="text-sm sm:text-lg font-bold text-white leading-tight">{currentStep.title}</h2>
                        </div>
                        <span className="text-[10px] sm:text-xs font-mono text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 flex-shrink-0">
                            {currentStep.id.toUpperCase()}
                        </span>
                    </div>
                    
                    <p className="text-slate-300 text-[10px] sm:text-sm mb-2 sm:mb-4 leading-relaxed border-b border-slate-800 pb-2 sm:pb-3">
                        {currentStep.description}
                    </p>
                    
                    <div className="bg-slate-950/50 rounded-lg p-2 sm:p-3 border border-slate-800/50">
                        <h3 className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Fingerprint size={12} /> Technical Analysis
                        </h3>
                        <ul className="space-y-1">
                            {currentStep.technicalDetails.map((detail, i) => {
                                // Determine text color based on content
                                let textColor = "";
                                if (detail.includes("FAIL") || detail.includes("Risk") || detail.includes("Malicious")) {
                                    textColor = "text-red-300";
                                } else if (detail.includes("EXTERNAL") || detail.includes("Banner") || detail.includes("Warning")) {
                                    textColor = "text-orange-400";
                                }

                                return (
                                    <li key={i} className="text-[10px] sm:text-xs font-mono text-cyan-400 flex items-start gap-2">
                                        <span className="mt-1.5 w-1 h-1 bg-cyan-600 rounded-full flex-shrink-0 shadow-[0_0_5px_rgba(8,145,178,0.8)]" />
                                        <span className={textColor}>
                                            {detail}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
                
                {/* Status Footer - Sticky at bottom of card */}
                <div className={`
                    px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-center flex-shrink-0
                    ${currentStep.status === SecurityStatus.CLEAN ? 'bg-green-500/10 text-green-400' : 
                      currentStep.status === SecurityStatus.WARNING ? 'bg-yellow-500/10 text-yellow-400' :
                      currentStep.status === SecurityStatus.MALICIOUS ? 'bg-red-500/10 text-red-400' : 'bg-slate-800 text-slate-400'}
                `}>
                    Status: {currentStep.status}
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};
