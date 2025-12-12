import React, { useState, FormEvent, useEffect } from 'react';
import AtomScene from './components/AtomScene';
import ChatPanel from './components/ChatPanel';
import ElementDetails from './components/ElementDetails';
import QuizOverlay from './components/QuizOverlay';
import { searchElement } from './constants';
import { ViewMode, QuizQuestion } from './types';
import { generateQuiz } from './services/geminiService';

function App() {
  // Application State - Initialize with Hydrogen to demonstrate physics fix
  const [selectedElement, setSelectedElement] = useState(() => searchElement('Hydrogen'));
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.QUANTUM);
  const [searchQuery, setSearchQuery] = useState('');
  
  // UI State
  const [showInfo, setShowInfo] = useState(false);

  // Quiz State
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  // Search Handler
  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    const found = searchElement(searchQuery);
    setSelectedElement(found);
    setSearchQuery(''); // Clear input for cleaner UX
    setShowInfo(true); // Auto-reveal info on new search
  };

  const toggleViewMode = () => {
    setViewMode((prev) => (prev === ViewMode.QUANTUM ? ViewMode.BOHR : ViewMode.QUANTUM));
  };

  // Handler to start quiz
  const handleStartQuiz = async () => {
    setShowQuiz(true);
    setLoadingQuiz(true);
    // Fetch questions specifically for this element
    const questions = await generateQuiz(selectedElement.name);
    setQuizQuestions(questions);
    setLoadingQuiz(false);
  };

  // Calculate total electrons for the HUD
  const totalElectrons = selectedElement.configuration.reduce((a, b) => a + b, 0);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#050505] font-sans text-white">
      
      {/* LEFT: Chatbot Panel (30%) */}
      <aside className="w-[30%] h-full relative z-30">
        <ChatPanel 
          element={selectedElement} 
        />
      </aside>

      {/* RIGHT: 3D Visualization (70%) */}
      <main className="w-[70%] h-full relative flex flex-col">
        
        {/* Top Bar: Search & Controls */}
        <div className="absolute top-0 left-0 w-full p-8 z-30 flex justify-between items-start pointer-events-none">
          
          {/* Search Input */}
          <form onSubmit={handleSearch} className="pointer-events-auto w-96 relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-neutral-500 group-focus-within:text-blue-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search (e.g., Einsteinium, 99, Fe)"
              className="block w-full pl-12 pr-4 py-4 border border-white/10 rounded-2xl leading-5 bg-black/60 backdrop-blur-xl text-neutral-100 placeholder-neutral-600 focus:outline-none focus:bg-black/80 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 sm:text-sm transition-all shadow-2xl font-mono tracking-wide"
            />
          </form>

          {/* Right Side Controls */}
          <div className="flex gap-4 pointer-events-auto">
             {/* Quiz Button */}
             <button
              onClick={handleStartQuiz}
              className="
                flex items-center gap-2
                bg-blue-600/80 hover:bg-blue-500
                border border-blue-400/30
                text-white px-6 py-3 rounded-2xl
                transition-all duration-300 ease-out
                shadow-lg hover:shadow-[0_0_20px_rgba(37,99,235,0.4)]
              "
            >
              <span className="text-lg">🎓</span>
              <span className="text-xs font-bold uppercase tracking-widest">Quiz</span>
            </button>

            {/* View Mode Toggle */}
            <button
              onClick={toggleViewMode}
              className="
                flex items-center gap-4
                bg-black/60 backdrop-blur-xl
                border border-white/10 hover:border-blue-500/50
                text-white px-6 py-3 rounded-2xl
                transition-all duration-300 ease-out
                shadow-2xl hover:shadow-[0_0_20px_rgba(37,99,235,0.2)]
                group
              "
            >
              <span className={`text-xs font-bold uppercase tracking-widest ${viewMode === ViewMode.QUANTUM ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]' : 'text-neutral-600 group-hover:text-neutral-400'}`}>
                Quantum
              </span>
              <div className="h-8 w-[1px] bg-white/10"></div>
              <span className={`text-xs font-bold uppercase tracking-widest ${viewMode === ViewMode.BOHR ? 'text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.6)]' : 'text-neutral-600 group-hover:text-neutral-400'}`}>
                Bohr
              </span>
            </button>
          </div>
        </div>

        {/* 3D Canvas */}
        <div className="flex-1 cursor-move relative z-10">
          <AtomScene element={selectedElement} viewMode={viewMode} />
          
          {/* Particle Legend HUD */}
          <div className="absolute bottom-6 left-6 z-20 pointer-events-none select-none">
             <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-[0_0_20px_rgba(0,0,0,0.5)] w-48 animate-[slideIn_0.6s_cubic-bezier(0.2,0.8,0.2,1)_forwards]">
                <div className="text-[10px] text-neutral-500 uppercase tracking-widest mb-3 border-b border-white/5 pb-2">
                    Quantum HUD
                </div>
                <div className="space-y-3">
                    {/* Protons */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse"></div>
                            <span className="text-xs font-mono text-red-200">Protons</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-white">{selectedElement.atomicNumber}</span>
                    </div>
                    
                    {/* Neutrons */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.8)]"></div>
                            <span className="text-xs font-mono text-blue-200">Neutrons</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-white">{selectedElement.neutrons}</span>
                    </div>

                     {/* Electrons */}
                     <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.8)] animate-pulse"></div>
                            <span className="text-xs font-mono text-yellow-200">Electrons</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-white">{totalElectrons}</span>
                    </div>
                </div>
             </div>
          </div>
        </div>

        {/* Premium Element Details Component */}
        <ElementDetails 
           element={selectedElement} 
           show={showInfo} 
           onToggle={() => setShowInfo(!showInfo)} 
        />

        {/* QUIZ OVERLAY */}
        <QuizOverlay 
          isOpen={showQuiz}
          onClose={() => setShowQuiz(false)}
          questions={quizQuestions}
          isLoading={loadingQuiz}
          elementName={selectedElement.name}
        />

      </main>

      {/* Global Styles for Animations */}
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(50px); filter: blur(10px); }
          to { opacity: 1; transform: translateX(0); filter: blur(0); }
        }
      `}</style>
    </div>
  );
}

export default App;