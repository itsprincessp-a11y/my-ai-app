
import React, { useState, useEffect } from 'react';
import { Bite } from '../types';

interface CardProps {
  bite: Bite;
  isActive: boolean;
  isSaved: boolean;
  isLiked: boolean;
  onToggleSave: () => void;
  onToggleLike: () => void;
  onExpand: () => void;
  onReport: () => void;
}

export const Card: React.FC<CardProps> = ({ bite, isActive, isSaved, isLiked, onToggleSave, onToggleLike, onExpand, onReport }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Use a deterministic image based on ID to prevent flickering, using Picsum
  const seed = bite.id; 
  const imageUrl = `https://picsum.photos/seed/${seed}/800/1200`;

  // Stop speaking when card is swiped away or component unmounts
  useEffect(() => {
    if (!isActive) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    return () => {
      // Cleanup on unmount
      if (!isActive) window.speechSynthesis.cancel();
    };
  }, [isActive]);

  const handleToggleExpand = () => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    if (newState) {
      onExpand();
    }
  };

  const handleToggleSpeech = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    // Construct the text to read
    const fullText = `${bite.title}. ${bite.hook}. ${bite.content}. Did you know? ${bite.funFact}`;
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    
    // Attempt to select a preferred voice (English)
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.includes('en-US')) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.cancel(); // Cancel any overlapping speech
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <div className="w-full h-full relative flex flex-col justify-end snap-start shrink-0 overflow-hidden bg-black">
      {/* Background Image - Animated Ken Burns Effect */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img 
          src={imageUrl} 
          alt={bite.visualDescription} 
          className={`w-full h-full object-cover transition-transform duration-[20s] ease-out will-change-transform ${
            isActive ? 'scale-110' : 'scale-100'
          }`}
          style={{ opacity: 0.8 }} // Slight dim to help text contrast, overlaid by gradients below
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90" />
        <div className="absolute inset-0 bg-black/20" /> 
      </div>

      {/* Content Container */}
      <div className="relative z-10 p-6 pb-24 flex flex-col gap-4 max-w-2xl mx-auto w-full">
        
        {/* Top Row: Topic Badge & Actions */}
        <div className="flex justify-between items-center w-full">
          <div className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold text-white uppercase tracking-wider border border-white/10 shadow-sm">
            {bite.topic}
          </div>
          
          <div className="flex gap-2">
            {/* Narration Button */}
            <button
                onClick={handleToggleSpeech}
                className={`p-2 transition-all rounded-full hover:bg-white/10 ${isSpeaking ? 'text-amber-400 bg-white/10' : 'text-white/70 hover:text-white'}`}
                title={isSpeaking ? "Stop Narration" : "Read Aloud"}
            >
                {isSpeaking ? (
                    <div className="flex items-center justify-center w-5 h-5">
                       <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-amber-400 opacity-75"></span>
                       <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="10" y1="15" x2="10" y2="9"></line><line x1="14" y1="15" x2="14" y2="9"></line></svg>
                    </div>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                )}
            </button>

            {/* Report Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReport();
              }}
              className="p-2 text-white/50 hover:text-red-400 transition-colors rounded-full hover:bg-white/10"
              title="Report Issue"
              aria-label="Report Issue"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
                <line x1="4" y1="22" x2="4" y2="15"></line>
              </svg>
            </button>
          </div>
        </div>

        {/* Title & Hook */}
        <div className={`transition-all duration-700 ease-out ${isActive ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-1'}`}>
          <h2 className="text-3xl md:text-4xl font-bold text-white serif mb-2 leading-tight shadow-black drop-shadow-md">
            {bite.title}
          </h2>
          <p className="text-lg md:text-xl text-amber-300 font-medium italic serif">
            "{bite.hook}"
          </p>
        </div>

        {/* Main Content */}
        <div 
          className={`bg-stone-900/80 backdrop-blur-xl rounded-2xl p-5 border border-white/10 transition-all duration-500 ease-in-out overflow-hidden ${
            isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 py-0 border-0'
          }`}
        >
          <p className="text-stone-200 leading-relaxed mb-4">
            {bite.content}
          </p>
          <div className="bg-amber-900/30 p-3 rounded-lg border-l-4 border-amber-500">
            <p className="text-amber-200 text-sm font-semibold">💡 Did You Know?</p>
            <p className="text-amber-100 text-sm mt-1">{bite.funFact}</p>
          </div>

          {/* Insightful/Like Button */}
          <div className="mt-4 flex justify-end">
             <button 
               onClick={(e) => {
                 e.stopPropagation();
                 onToggleLike();
               }}
               className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border transition-all duration-300 ${
                 isLiked 
                   ? 'bg-rose-900/30 border-rose-500 text-rose-300' 
                   : 'bg-stone-800 border-stone-700 text-stone-400 hover:border-stone-500 hover:text-stone-200'
               }`}
             >
               <svg className={`w-4 h-4 ${isLiked ? 'fill-current text-rose-500' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
               </svg>
               <span>{isLiked ? 'Insightful!' : 'Mark as Insightful'}</span>
             </button>
          </div>
        </div>

        {/* Interaction Buttons */}
        <div className="flex items-center gap-4 mt-2">
          <button
            onClick={handleToggleExpand}
            className="flex-1 bg-white text-black font-bold py-3 rounded-full hover:bg-stone-200 transition-colors flex items-center justify-center gap-2 shadow-lg"
            aria-label={isExpanded ? "Show less content" : "Show more content"}
          >
            {isExpanded ? (
               <>
               <span>Show Less</span>
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
             </>
            ) : (
              <>
                <span>Learn More</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
              </>
            )}
          </button>
          
          <button 
            onClick={onToggleSave}
            className={`p-3 rounded-full backdrop-blur-md transition shadow-lg ${
              isSaved 
                ? 'bg-amber-500 text-white hover:bg-amber-600' 
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            aria-label={isSaved ? "Remove bookmark" : "Bookmark this bite"}
            title={isSaved ? "Remove bookmark" : "Bookmark this bite"}
          >
             {isSaved ? (
               // Solid Bookmark (Saved)
               <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                 <path fillRule="evenodd" d="M6.32 2.577a49.255 49.255 0 0111.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 01-1.085.67L12 18.089l-7.165 3.583A.75.75 0 013.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93z" clipRule="evenodd" />
               </svg>
             ) : (
               // Outline Bookmark (Not Saved)
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
               </svg>
             )}
          </button>
        </div>
      </div>
    </div>
  );
};
