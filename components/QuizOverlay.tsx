import React, { useState, useEffect } from 'react';
import { QuizQuestion } from '../types';

interface QuizOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  questions: QuizQuestion[];
  isLoading: boolean;
  elementName: string;
}

const QuizOverlay: React.FC<QuizOverlayProps> = ({ isOpen, onClose, questions, isLoading, elementName }) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentQIndex(0);
      setSelectedOption(null);
      setIsCorrect(null);
      setScore(0);
      setShowResult(false);
    }
  }, [isOpen, questions]);

  if (!isOpen) return null;

  const handleOptionClick = (index: number) => {
    if (selectedOption !== null) return; // Prevent changing choice
    
    setSelectedOption(index);
    const correct = index === questions[currentQIndex].correctAnswer;
    setIsCorrect(correct);
    if (correct) setScore(s => s + 1);
  };

  const handleNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      setShowResult(true);
    }
  };

  return (
    // Container Z-Index and Position
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      
      {/* Dimming Backdrop */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Content Card */}
      <div className="relative z-[110] w-full max-w-lg bg-slate-900/90 border border-blue-500/30 rounded-3xl shadow-[0_0_50px_rgba(37,99,235,0.3)] overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/40 shrink-0">
           <div>
              <h2 className="text-xl font-mono font-bold text-white tracking-widest uppercase">
                  {showResult ? 'Assessment Complete' : `Quiz: ${elementName}`}
              </h2>
              {!showResult && !isLoading && (
                 <p className="text-[10px] text-blue-400 font-mono mt-1">
                    QUESTION {currentQIndex + 1} OF {questions.length}
                 </p>
              )}
           </div>
           <button 
             onClick={onClose}
             className="text-slate-400 hover:text-white transition-colors"
           >
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
             </svg>
           </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
           {isLoading ? (
             <div className="flex flex-col items-center justify-center h-full space-y-4 min-h-[200px]">
               <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
               <p className="text-blue-300 font-mono text-sm animate-pulse">Generating Challenge...</p>
             </div>
           ) : showResult ? (
             <div className="text-center py-8 flex flex-col items-center h-full justify-center">
                <div className="text-6xl mb-4 animate-bounce">
                  {score === questions.length ? '🏆' : score > (questions.length / 2) ? '👍' : '📚'}
                </div>
                <h3 className="text-3xl font-bold text-white mb-2">Score: {score} / {questions.length}</h3>
                <p className="text-slate-400 mb-8 max-w-xs mx-auto">
                  {score === questions.length ? 'Perfect mastery of the material! You are ready for the next element.' : 'Review the atomic data and try again to achieve 100% synchronization.'}
                </p>
                <button
                  onClick={onClose}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)] w-full max-w-[200px]"
                >
                  Return to Lab
                </button>
             </div>
           ) : (
             <div className="space-y-6">
                {/* Progress Bar */}
                <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden shrink-0">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-300 ease-out"
                    style={{ width: `${((currentQIndex + 1) / questions.length) * 100}%` }}
                  />
                </div>

                <div className="text-lg text-white font-medium leading-relaxed font-sans">
                  {questions[currentQIndex]?.question}
                </div>

                <div className="space-y-3">
                  {questions[currentQIndex]?.options.map((option, idx) => {
                    let btnClass = "w-full text-left p-4 rounded-xl border transition-all duration-200 font-mono text-sm relative group overflow-hidden ";
                    
                    if (selectedOption === null) {
                      btnClass += "bg-white/5 border-white/10 hover:bg-white/10 hover:border-blue-500/50 text-slate-300";
                    } else if (idx === questions[currentQIndex].correctAnswer) {
                      btnClass += "bg-green-500/20 border-green-500 text-green-100 shadow-[0_0_15px_rgba(34,197,94,0.3)]";
                    } else if (selectedOption === idx) {
                      btnClass += "bg-red-500/20 border-red-500 text-red-100";
                    } else {
                      btnClass += "bg-black/20 border-transparent text-slate-600 opacity-50";
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleOptionClick(idx)}
                        disabled={selectedOption !== null}
                        className={btnClass}
                      >
                        <span className="opacity-50 mr-3 text-xs font-bold">{String.fromCharCode(65 + idx)}.</span>
                        {option}
                        {/* Hover Glare */}
                        {selectedOption === null && (
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500 pointer-events-none" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation / Next Button */}
                {selectedOption !== null && (
                  <div className="mt-6 animate-fadeIn pb-4">
                    <div className={`p-4 rounded-lg mb-4 text-sm ${isCorrect ? 'bg-green-900/30 border border-green-500/30 text-green-200' : 'bg-red-900/30 border border-red-500/30 text-red-200'}`}>
                       <strong className="block mb-1 uppercase tracking-wider text-xs">{isCorrect ? 'Correct Analysis' : 'Incorrect Analysis'}</strong>
                       {questions[currentQIndex].explanation}
                    </div>
                    
                    <button
                      onClick={handleNext}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 hover:translate-x-1"
                    >
                      {currentQIndex < questions.length - 1 ? 'Next Question' : 'View Results'}
                      <span>→</span>
                    </button>
                  </div>
                )}
             </div>
           )}
        </div>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default QuizOverlay;