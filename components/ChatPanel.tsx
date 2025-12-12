import React, { useState, useEffect, useRef } from 'react';
import { ElementData, ChatMessage } from '../types';
import { generateAtomIntro, chatWithAtom } from '../services/geminiService';

interface ChatPanelProps {
  element: ElementData;
}

// Improved Typewriter Hook
const useTypewriter = (text: string, speed: number = 10) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let i = 0;
    setDisplayedText(''); // Reset text immediately when prop changes
    
    const timer = setInterval(() => {
      i++;
      if (i <= text.length) {
        setDisplayedText(text.substring(0, i));
      } else {
        clearInterval(timer);
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed]);

  return displayedText;
};

// Helper to highlight scientific terms
const highlightKeywords = (text: string): React.ReactNode[] => {
  const pattern = /\b(protons?|neutrons?|electrons?|atomic\s+mass|atomic\s+number|nucleus|orbitals?|quantum|valence|groups?|periods?|shells?|configuration|atoms?|elements?|particles?|density|melting\s+point|boiling\s+point|single|zero|one|two|three|\d+(?:\.\d+)?)\b/gi;
  
  return text.split(pattern).map((part, i) => {
    if (i % 2 === 1) {
       return (
         <span key={i} className="text-cyan-300 font-bold drop-shadow-[0_0_5px_rgba(103,232,249,0.5)]">
           {part}
         </span>
       );
    }
    return part;
  });
};

// Markdown Parser handling Bold, Keywords, and Live YouTube Links
const MarkdownText: React.FC<{ text: string }> = ({ text }) => {
  const videoBlockRegex = /(Video Title: .*?)\n(Link: https:\/\/[^\s]+)/g;
  const parts = text.split(videoBlockRegex);
  const isVideoPart = (s: string) => s.startsWith('Video Title: ') || s.startsWith('Link: https://');

  const elements: React.ReactNode[] = [];
  
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    
    if (part.startsWith('Video Title: ') && parts[i+1]?.startsWith('Link: https://')) {
        const title = part.replace('Video Title: ', '').trim();
        const url = parts[i+1].replace('Link: ', '').trim();
        
        elements.push(
            <div key={`video-${i}`} className="my-3 animate-[fadeIn_0.5s_ease-out]">
                <a 
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    group w-full block
                    bg-red-950/40 border border-red-500/30 
                    p-3 rounded-xl 
                    hover:bg-red-900/60 hover:border-red-500/80 
                    transition-all duration-300
                    shadow-lg text-left
                    relative overflow-hidden
                    no-underline
                  ">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <div className="flex items-center gap-3">
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-black border border-white/10 flex items-center justify-center text-lg group-hover:scale-110 transition-transform shadow-inner text-white">▶️</div>
                      <div className="flex-1 min-w-0 z-10">
                        <div className="text-[9px] text-red-400 uppercase tracking-widest font-bold mb-0.5 flex items-center gap-2">Watch on YouTube <span className="text-[8px] opacity-50">↗</span></div>
                        <div className="text-xs text-red-100 font-bold font-mono truncate group-hover:text-white transition-colors">{title}</div>
                      </div>
                  </div>
                </a>
             </div>
        );
        i++;
    } else if (!isVideoPart(part) && part.trim() !== '') {
        const boldRegex = /(\*\*.*?\*\*)/g;
        const subParts = part.split(boldRegex);
        const textElements = subParts.map((sub, subIdx) => {
             if (sub.startsWith('**') && sub.endsWith('**')) {
                return <strong key={`b-${i}-${subIdx}`} className="text-blue-300 font-bold">{sub.slice(2, -2)}</strong>;
             }
             return sub.split('\n').map((line, lineIdx) => (
                <React.Fragment key={`l-${i}-${subIdx}-${lineIdx}`}>
                    {line.trim().startsWith('- ') || line.trim().startsWith('* ') ? (
                         <div className="pl-4 py-1 text-neutral-300 flex items-start">
                           <span className="mr-2 text-blue-500">›</span>
                           <span className="leading-relaxed">{highlightKeywords(line.replace(/^[-*]\s+/, ''))}</span>
                         </div>
                     ) : (
                         <span className="leading-relaxed">{highlightKeywords(line)}</span>
                     )}
                     {lineIdx < line.split('\n').length - 1 && <br />}
                </React.Fragment>
             ));
        });
        elements.push(<div key={`text-${i}`} className="leading-relaxed whitespace-pre-wrap">{textElements}</div>);
    }
  }

  return <div>{elements}</div>;
};

// Component for a single message bubble
const BotMessageBubble: React.FC<{ text: string }> = ({ text }) => {
  const typed = useTypewriter(text, 5);
  
  return (
    <div className="flex flex-col gap-2">
      <MarkdownText text={typed} />
    </div>
  );
};

const ChatPanel: React.FC<ChatPanelProps> = ({ element }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Voice Control States
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Ref to track if the narrative has started (to skip initial system messages)
  const voiceStarted = useRef(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Simple Toggle for Mute/Unmute
  const toggleVoice = () => {
    // Cancel any current speech immediately
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsVoiceEnabled(prev => !prev);
  };

  // Initial greeting sequence
  useEffect(() => {
    const initChat = async () => {
      setIsLoading(true);
      setMessages([]);
      
      // Reset voice start flag on new element
      voiceStarted.current = false;
      
      // Stop any previous speech when switching elements
      if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
          setIsSpeaking(false);
      }
      
      // 1. Loader/System Status (Attempt Trigger, will be filtered by logic)
      const greeting = `System initializing... Accessing ${element.name} database...`;
      setMessages([{ role: 'model', text: greeting }]);
      if (isVoiceEnabled) triggerTTS(greeting); 
      
      // 2. Fetch and Display Intro (This contains "Hey future chemists!" and triggers voice)
      const intro = await generateAtomIntro(element);
      
      // Cancel any residual speech (safety) to ensure clean start
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      
      // Simultaneous Update: Render text and Trigger Voice
      setMessages([{ role: 'model', text: intro }]);
      if (isVoiceEnabled) triggerTTS(intro);
      
      setIsLoading(false);
    };
    initChat();
  }, [element]); 

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const triggerTTS = (text: string) => {
    if (!window.speechSynthesis || !isVoiceEnabled) return;

    // TARGETED START LOGIC
    // If voice hasn't "started" yet, we only enable it if the phrase is found.
    // This effectively filters out system status messages like "Analyzing..."
    if (!voiceStarted.current) {
        if (text.includes("Hey future chemists!")) {
            voiceStarted.current = true;
        } else {
            return; // Remain silent for system text
        }
    }

    // 1. Force Audio Initiation Workaround (Silent Audio)
    try {
        const silentAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAgZGF0YQQAAAAAAA==');
        silentAudio.play().catch(() => {});
    } catch (e) { /* ignore */ }

    // 2. Resume if paused
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    // 3. Prepare Utterance
    const cleanText = text.replace(/[*#]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // 4. Voice Selection Logic - LOCKED TO MALE
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.toLowerCase().includes('male')) ||
                         voices.find(v => v.name.toLowerCase().includes('david')) ||
                         voices.find(v => v.name.toLowerCase().includes('daniel')) ||
                         voices.find(v => v.name.toLowerCase().includes('uk english male'));
    
    // Adjust pitch if generic voice
    utterance.pitch = preferredVoice ? 1.0 : 0.9; 
    
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.rate = 1.1;

    // 5. Status Handlers
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (manualText?: string) => {
    const textToSend = manualText || input;
    if (!textToSend.trim() || isLoading) return;

    // Force voice started on user interaction (in case intro was missed/muted)
    voiceStarted.current = true;

    // Add User Message
    const userMsg = textToSend.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    // Cancel any current speech when user sends a new message
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    }

    // Capture current voice state for the reply
    const history = messages.map(m => ({ role: m.role, parts: m.text }));
    const responseText = await chatWithAtom(history, userMsg, element.name);
    
    // Add Bot Message
    setMessages(prev => [...prev, { role: 'model', text: responseText }]);

    // Trigger TTS if enabled - IMMEDIATELY after state update for frame synchronization
    if (isVoiceEnabled) {
        triggerTTS(responseText);
    }
    
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <div className="flex flex-col h-full bg-black/60 backdrop-blur-xl border-r border-white/10 shadow-2xl relative overflow-hidden">
      {/* Sci-fi Scanlines Background */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,6px_100%] z-0" />

      {/* Header */}
      <div className="p-6 border-b border-white/10 bg-black/40 z-10 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-mono font-bold text-white tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
            JARVIS<span className="text-blue-500">.CHEM</span>
          </h1>
          <p className="text-[10px] text-blue-400 mt-1 uppercase tracking-[0.2em]">
            System Online • {element.name.toUpperCase()}
          </p>
        </div>
        
        <div className="flex items-center gap-4">
             {/* Status Dot */}
             <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]"></div>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 z-10 scroll-smooth"
      >
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] p-4 text-sm font-mono ${
                msg.role === 'user' 
                  ? 'bg-blue-600/20 border border-blue-500/50 text-blue-100 rounded-2xl rounded-tr-none' 
                  : 'bg-white/5 border border-white/10 text-neutral-300 rounded-2xl rounded-tl-none shadow-lg'
              }`}
            >
              {msg.role === 'model' ? (
                // Only animate if it's the newest message, otherwise render static
                idx === messages.length - 1 && !isLoading ? (
                  <BotMessageBubble text={msg.text} />
                ) : (
                  <div className="flex flex-col gap-2">
                     <MarkdownText text={msg.text} />
                  </div>
                )
              ) : (
                msg.text
              )}
            </div>
          </div>
        ))}
        
        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-white/5 border border-white/10 px-4 py-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-150"></div>
             </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-black/40 border-t border-white/10 z-10 backdrop-blur-md">
        <div className="flex gap-3 relative">
          
          {/* Voice Toggle Button (Mute/Unmute) */}
          <button 
                onClick={toggleVoice}
                className={`
                    p-2 rounded-lg border transition-all duration-300 flex items-center justify-center w-10 shrink-0
                    ${isVoiceEnabled 
                        ? 'bg-blue-500/20 border-blue-400 text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.3)]' 
                        : 'bg-white/5 border-white/10 text-neutral-500 hover:text-white'
                    }
                    ${isSpeaking ? 'animate-pulse ring-1 ring-blue-400' : ''}
                `}
                title={isVoiceEnabled ? "Mute Voice" : "Enable Voice"}
          >
             {isVoiceEnabled ? '🔊' : '🔇'}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask: 'Show me a tutorial' or 'How is it made?'"
            className="flex-1 bg-black/50 border border-white/20 rounded-lg px-4 py-3 text-sm font-mono text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all disabled:opacity-50"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading}
            className="bg-blue-600/80 hover:bg-blue-600 text-white px-6 py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase border border-blue-400/50 transition-all hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Engage
          </button>
        </div>
      </div>
      
      {/* Animation Styles */}
      <style>{`
         @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
         }
      `}</style>
    </div>
  );
};

export default ChatPanel;