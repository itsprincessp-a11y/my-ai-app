import React, { useState } from 'react';
import { Topic } from '../types';

interface OnboardingProps {
  selectedTopics: Topic[];
  onToggleTopic: (topic: Topic) => void;
  onComplete: () => void;
}

const INTRO_STEPS = [
  {
    title: "Welcome to CultureBite",
    desc: "Turn doom scrolling into mindful micro-learning. Discover art, history, and science in seconds.",
    icon: "🏛️",
    buttonText: "How it works"
  },
  {
    title: "Scroll & Learn",
    desc: "Swipe through bite-sized cards. Tap 'Learn More' to dive deeper. You must read 3 cards to unlock a Daily Quiz.",
    icon: "👆",
    buttonText: "Next"
  },
  {
    title: "Earn & Compete",
    desc: "Ace quizzes to earn Knowledge Points. Maintain your daily streak and unlock badges like 'Polymath' and 'The Curator'.",
    icon: "🏆",
    buttonText: "Choose Interests"
  }
];

export const Onboarding: React.FC<OnboardingProps> = ({ selectedTopics, onToggleTopic, onComplete }) => {
  const [step, setStep] = useState(0);
  const allTopics = Object.values(Topic);

  const handleNext = () => {
    setStep(prev => prev + 1);
  };

  // Intro Screens
  if (step < INTRO_STEPS.length) {
    const currentStepData = INTRO_STEPS[step];
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-stone-50 text-stone-800 text-center relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-amber-200 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-200 rounded-full blur-[100px]"></div>
        </div>

        <div className="z-10 max-w-md w-full flex flex-col items-center gap-8 animate-fade-in">
          <div className="text-8xl mb-4 drop-shadow-sm animate-bounce-slow">
            {currentStepData.icon}
          </div>
          
          <div className="space-y-4">
            <h1 className="text-4xl font-bold serif text-amber-600">
              {currentStepData.title}
            </h1>
            <p className="text-lg text-stone-600 leading-relaxed">
              {currentStepData.desc}
            </p>
          </div>

          {/* Progress Dots */}
          <div className="flex gap-2 my-4">
            {INTRO_STEPS.map((_, idx) => (
              <div 
                key={idx} 
                className={`w-2 h-2 rounded-full transition-all ${
                  idx === step ? 'bg-amber-500 w-6' : 'bg-stone-300'
                }`}
              />
            ))}
            <div className="w-2 h-2 rounded-full bg-stone-300" /> {/* Placeholder for topic step */}
          </div>

          <button
            onClick={handleNext}
            className="w-full py-4 bg-stone-900 text-white font-bold text-lg rounded-full hover:bg-stone-800 transition shadow-lg shadow-stone-900/20"
          >
            {currentStepData.buttonText}
          </button>
        </div>
      </div>
    );
  }

  // Topic Selection Screen (Final Step)
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-stone-50 text-stone-800">
      <div className="max-w-md w-full space-y-8 animate-fade-in">
        <div className="text-center space-y-2">
          <div className="flex justify-center gap-2 mb-6">
             {INTRO_STEPS.map((_, idx) => (
              <div key={idx} className="w-2 h-2 rounded-full bg-stone-300" />
            ))}
            <div className="w-6 h-2 rounded-full bg-amber-500" />
          </div>
          <h1 className="text-3xl font-bold serif text-amber-600">Tailor Your Feed</h1>
          <p className="text-stone-500">Select at least 3 topics to generate your first cultural feed.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {allTopics.map((topic) => {
            const isSelected = selectedTopics.includes(topic);
            return (
              <button
                key={topic}
                onClick={() => onToggleTopic(topic)}
                className={`p-4 rounded-xl text-sm font-medium transition-all duration-200 border ${
                  isSelected
                    ? 'bg-amber-600 border-amber-600 text-white shadow-lg shadow-amber-900/20 transform scale-[1.02]'
                    : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100 shadow-sm'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        <button
          onClick={onComplete}
          disabled={selectedTopics.length < 3}
          className={`w-full py-4 rounded-full text-lg font-bold transition-all ${
            selectedTopics.length >= 3
              ? 'bg-stone-900 text-white hover:bg-stone-700 cursor-pointer shadow-lg shadow-stone-900/20'
              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
          }`}
        >
          Start Learning
        </button>
        
        <p className="text-xs text-stone-400 text-center">
            AI can make mistakes, verify important info.
        </p>
      </div>
    </div>
  );
};