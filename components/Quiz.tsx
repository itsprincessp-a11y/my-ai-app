import React, { useState } from 'react';
import { QuizData, QuizQuestion } from '../types';

interface QuizProps {
  data: QuizData;
  onComplete: (score: number) => void;
  onCancel: () => void;
}

export const Quiz: React.FC<QuizProps> = ({ data, onComplete, onCancel }) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const currentQuestion: QuizQuestion = data.questions[currentQIndex];

  const handleOptionClick = (index: number) => {
    if (showFeedback) return;
    setSelectedOption(index);
    setShowFeedback(true);

    if (index === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQIndex < data.questions.length - 1) {
      setCurrentQIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowFeedback(false);
    } else {
      onComplete(selectedOption === currentQuestion.correctIndex ? score + 1 : score);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-stone-900 w-full max-w-md rounded-2xl border border-stone-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-stone-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-amber-500 serif">Knowledge Check</h2>
          <span className="text-stone-400 text-sm">
            {currentQIndex + 1} / {data.questions.length}
          </span>
        </div>

        {/* Question Body */}
        <div className="p-6 flex-1 overflow-y-auto">
          <h3 className="text-lg text-white mb-6 font-medium leading-snug">
            {currentQuestion.question}
          </h3>

          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              let btnClass = "w-full p-4 rounded-xl text-left text-sm font-medium border transition-all duration-200 ";
              
              if (showFeedback) {
                if (idx === currentQuestion.correctIndex) {
                  btnClass += "bg-green-900/40 border-green-500 text-green-100";
                } else if (idx === selectedOption) {
                  btnClass += "bg-red-900/40 border-red-500 text-red-100";
                } else {
                  btnClass += "bg-stone-800 border-stone-700 text-stone-500 opacity-50";
                }
              } else {
                btnClass += "bg-stone-800 border-stone-700 text-stone-300 hover:bg-stone-700 hover:border-stone-500";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionClick(idx)}
                  disabled={showFeedback}
                  className={btnClass}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {showFeedback && (
            <div className="mt-6 p-4 bg-stone-800/50 rounded-lg border border-stone-700 animate-fade-in">
              <p className="text-stone-300 text-sm">
                <span className="font-bold text-white">Explanation: </span>
                {currentQuestion.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-stone-800 flex justify-between">
            <button 
                onClick={onCancel}
                className="text-stone-500 hover:text-white transition px-4"
            >
                Skip
            </button>
          {showFeedback && (
            <button
              onClick={handleNext}
              className="bg-white text-black px-6 py-2 rounded-full font-bold hover:bg-stone-200 transition"
            >
              {currentQIndex === data.questions.length - 1 ? "Finish" : "Next"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};