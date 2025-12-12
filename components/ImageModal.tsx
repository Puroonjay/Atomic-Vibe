import React from 'react';

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  query: string | null;
}

const ImageModal: React.FC<ImageModalProps> = ({ isOpen, onClose, query }) => {
  if (!isOpen || !query) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        {/* Backdrop */}
        <div 
            className="absolute inset-0 bg-black/95 backdrop-blur-xl transition-opacity duration-300"
            onClick={onClose}
        />
        
        {/* Modal Card */}
        <div className="relative z-[130] w-full max-w-4xl aspect-video bg-black border border-green-500 rounded-3xl shadow-[0_0_100px_rgba(34,197,94,0.2)] overflow-hidden flex flex-col animate-[scaleIn_0.3s_ease-out]">
            
            {/* Header */}
            <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-20 bg-gradient-to-b from-black/80 to-transparent">
                <div>
                    <div className="text-green-500 text-xs font-mono tracking-[0.2em] uppercase mb-1">
                        Video Database // External Link
                    </div>
                    <h2 className="text-2xl font-bold text-white tracking-wider truncate max-w-2xl shadow-black drop-shadow-md">
                        TUTORIAL LINK GENERATED
                    </h2>
                </div>
                <button 
                    onClick={onClose}
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors backdrop-blur-md border border-white/10 hover:border-white/30"
                >
                    ✕
                </button>
            </div>

            {/* Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(0,255,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.1)_1px,transparent_1px)] bg-[length:40px_40px]" />

            {/* Success Content */}
            <div className="flex-1 flex flex-col items-center justify-center relative z-10 text-center p-8">
                 <div className="w-20 h-20 rounded-full border-2 border-green-500 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.4)] bg-green-900/10 animate-[pulse_3s_infinite]">
                    <span className="text-3xl">🔗</span>
                 </div>
                 
                 <h3 className="text-3xl font-bold text-green-400 font-mono mb-4 tracking-wide drop-shadow-lg uppercase">
                    LINK READY
                 </h3>
                 
                 <div className="max-w-xl border-t border-green-500/30 pt-4 bg-green-900/10 p-4 rounded-lg border border-green-500/20">
                     <p className="text-green-100 font-mono text-sm leading-relaxed break-all">
                        {query}
                     </p>
                 </div>

                 <p className="text-green-500/40 text-[10px] mt-6 font-mono uppercase tracking-widest">
                    Protocol: YT_TUTORIAL_FETCH
                 </p>
            </div>
        </div>
        
        <style>{`
            @keyframes scaleIn {
                from { transform: scale(0.95); opacity: 0; }
                to { transform: scale(1); opacity: 1; }
            }
        `}</style>
    </div>
  );
}

export default ImageModal;