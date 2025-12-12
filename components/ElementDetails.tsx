import React, { useEffect, useState } from 'react';
import { ElementData } from '../types';
import { getSpectroscopicConfig, getGroupNumber } from '../constants';

interface ElementDetailsProps {
  element: ElementData;
  show: boolean;
  onToggle: () => void;
}

const ElementDetails: React.FC<ElementDetailsProps> = ({ element, show, onToggle }) => {
  // Reset animation key when element changes to trigger re-entry effects
  const [key, setKey] = useState(0);
  useEffect(() => {
    setKey(prev => prev + 1);
  }, [element]);

  // Calculate total electrons and mass number
  const totalElectrons = element.configuration.reduce((a, b) => a + b, 0);
  const massNumber = element.atomicNumber + element.neutrons;
  
  // Calculate Periodic Position
  const groupNum = getGroupNumber(element.atomicNumber);
  const periodNum = element.configuration.length;

  // Get the Spectroscopic string
  const quantumConfig = getSpectroscopicConfig(element.atomicNumber);

  return (
    <>
        {/* Toggle Button - Bottom Right */}
        <div className="absolute bottom-8 right-8 z-40">
            <button
                onClick={onToggle}
                className="
                    group relative
                    bg-slate-900/60 backdrop-blur-xl
                    hover:bg-blue-600/20
                    text-blue-300 border border-blue-500/30
                    font-mono text-[10px] font-bold uppercase tracking-[0.2em]
                    py-3 px-6 rounded-full
                    shadow-[0_0_15px_rgba(0,0,0,0.5)]
                    hover:shadow-[0_0_30px_rgba(37,99,235,0.4)]
                    hover:border-blue-400
                    transition-all duration-300 ease-out
                    flex items-center gap-3
                    overflow-hidden
                "
            >
                {/* Button Hover Highlight */}
                <div className="absolute inset-0 bg-blue-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                
                {/* Indicator Dot */}
                <span className={`w-2 h-2 rounded-full ${show ? 'bg-blue-400 shadow-[0_0_10px_#60a5fa]' : 'bg-slate-500'} transition-colors relative z-10`} />
                
                {/* Text */}
                <span className="relative z-10 transition-colors group-hover:text-white">
                  {show ? 'Terminating Stream' : 'Initialize Data Stream'}
                </span>
            </button>
        </div>

        {/* Main Holographic Card */}
        <div
            className={`
                absolute bottom-24 right-8 z-30 w-[420px]
                transition-all duration-700 cubic-bezier(0.34, 1.56, 0.64, 1) origin-bottom-right
                ${show ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-20 scale-95 pointer-events-none'}
            `}
        >
            <div
                key={key} // Force re-render on element change to play animations
                className="
                    relative
                    bg-slate-950/60 backdrop-blur-2xl
                    border border-blue-500/30
                    rounded-3xl
                    p-8
                    shadow-[0_0_40px_-10px_rgba(0,0,0,0.8),0_0_20px_-5px_rgba(59,130,246,0.2)]
                    overflow-hidden
                    animate-slideUpFade
                "
            >
                {/* Decorative Elements */}
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
                <div className="absolute -left-20 -top-20 w-60 h-60 bg-blue-500/10 blur-[60px] rounded-full pointer-events-none" />
                
                {/* Scanline overlay effect */}
                <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,6px_100%]" />

                {/* --- SECTION 1: IDENTITY & PERIODIC POSITION --- */}
                <div className="flex justify-between items-start mb-6 relative z-10">
                    <div>
                         {/* Header: Number & Group/Period */}
                         <div className="flex items-center gap-3 mb-2">
                            <div className="bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 rounded text-[10px] font-mono text-blue-300 font-bold uppercase tracking-wider">
                                No. {element.atomicNumber}
                            </div>
                            {/* Periodic Position Box */}
                            <div className="flex items-center gap-2 text-[10px] font-mono border border-slate-700/50 rounded px-2 py-0.5 bg-slate-800/30 backdrop-blur-sm">
                                <span className="text-slate-500 uppercase">Group</span>
                                <span className="text-white font-bold">{groupNum}</span>
                                <span className="w-px h-3 bg-slate-700"></span>
                                <span className="text-slate-500 uppercase">Period</span>
                                <span className="text-white font-bold">{periodNum}</span>
                            </div>
                         </div>
                         
                         <h1 className="
                            text-8xl font-black tracking-tighter leading-[0.8]
                            text-transparent bg-clip-text bg-gradient-to-br from-white via-blue-100 to-blue-400
                            drop-shadow-[0_0_25px_rgba(59,130,246,0.4)]
                         ">
                            {element.symbol}
                         </h1>
                    </div>
                    <div className="text-right flex flex-col items-end">
                        <div className="text-2xl font-bold text-white tracking-widest uppercase opacity-90 drop-shadow-md">
                            {element.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-2 max-w-[160px] leading-relaxed border-r-2 border-blue-500/30 pr-3">
                           {element.description.split('.')[0]}.
                        </div>
                    </div>
                </div>

                {/* --- SECTION 2: CORE STATISTICS --- */}
                <div className="grid grid-cols-3 gap-3 mb-6 relative z-10">
                    <StatBox 
                        label="Protons" 
                        value={element.atomicNumber} 
                        sub="p⁺"
                        color="text-red-400" 
                        border="border-red-500/20" 
                        glow="shadow-red-500/10"
                        bg="bg-red-500/5"
                    />
                    <StatBox 
                        label="Neutrons" 
                        value={element.neutrons} 
                        sub="n⁰"
                        color="text-blue-400" 
                        border="border-blue-500/20" 
                        glow="shadow-blue-500/10"
                        bg="bg-blue-500/5"
                    />
                    <StatBox 
                        label="Mass" 
                        value={massNumber} 
                        sub="AMU" 
                        color="text-yellow-400" 
                        border="border-yellow-500/20" 
                        glow="shadow-yellow-500/10"
                        bg="bg-yellow-500/5"
                    />
                </div>

                {/* --- SECTION 3: ELECTRON SHELLS --- */}
                <div className="relative z-10 mb-4">
                    <div className="flex items-center justify-between mb-2 border-b border-white/5 pb-2">
                         <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                            Electron Shells
                         </span>
                         <span className="text-[10px] font-mono text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                            {totalElectrons}e⁻ Total
                         </span>
                    </div>
                    
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                         {element.configuration.map((count, i) => (
                             <div 
                                key={i} 
                                className="
                                    group flex-1 min-w-[50px] 
                                    bg-slate-900/40 border border-white/10 hover:border-blue-500/50 
                                    rounded-lg p-2 
                                    flex flex-col items-center justify-center 
                                    transition-all duration-300 hover:bg-blue-500/10 hover:-translate-y-1
                                "
                                style={{ animationDelay: `${i * 100}ms` }}
                             >
                                 <span className="text-[9px] text-slate-500 font-mono mb-1 group-hover:text-blue-300 transition-colors uppercase">
                                    K{i+1}
                                 </span>
                                 <span className="text-xl font-mono font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.2)] group-hover:text-blue-100">
                                    {count}
                                 </span>
                                 {/* Underline Glow */}
                                 <div className="w-full h-0.5 bg-white/10 mt-1 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 w-full transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                                 </div>
                             </div>
                         ))}
                    </div>
                </div>

                {/* --- SECTION 4: QUANTUM CONFIGURATION (NEW) --- */}
                <div className="relative z-10">
                    <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-2 flex items-center gap-2">
                         <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.8)]"></span>
                         Quantum Configuration
                    </div>
                    <div className="
                         bg-black/40 border border-green-500/30 rounded-lg p-3 
                         overflow-x-auto scrollbar-hide whitespace-nowrap
                         shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]
                         flex items-center
                    ">
                         <span className="font-mono text-sm text-green-400 drop-shadow-[0_0_5px_rgba(74,222,128,0.5)]">
                             {quantumConfig}
                         </span>
                    </div>
                </div>

            </div>
        </div>
        
        {/* Local Animation Styles */}
        <style>{`
            @keyframes slideUpFade {
                0% { opacity: 0; transform: translateY(30px) scale(0.95); filter: blur(10px); }
                100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
            }
            .animate-slideUpFade {
                animation: slideUpFade 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
            }
            .scrollbar-hide::-webkit-scrollbar {
                display: none;
            }
        `}</style>
    </>
  );
};

const StatBox = ({ label, value, sub, color, border, glow, bg }: any) => (
    <div className={`
        ${bg} backdrop-blur-sm border ${border} 
        rounded-2xl p-3 
        flex flex-col items-center justify-center 
        shadow-lg ${glow} 
        transition-all duration-300 hover:scale-105 hover:bg-opacity-20
    `}>
        <div className={`text-2xl font-mono font-bold ${color} drop-shadow-md`}>
            {value}
        </div>
        <div className="text-[9px] uppercase tracking-wider text-slate-400 mt-1 font-semibold">
            {label} <span className="opacity-40 ml-0.5 normal-case font-mono">{sub}</span>
        </div>
    </div>
);

export default ElementDetails;