
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Question, QuizYear } from '../types';

interface QuizViewProps {
  year: QuizYear;
  questions: Question[];
  onFinish: (score: number, responses: Record<number, string>) => void;
}

const QuizView: React.FC<QuizViewProps> = ({ year, questions, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(40);
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; correctAnswer: string } | null>(null);
  const timerRef = useRef<number | null>(null);

  const currentQuestion = questions[currentIndex];

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setTimeLeft(40);
      setFeedback(null);
    } else {
      onFinish(score, responses);
    }
  }, [currentIndex, questions.length, onFinish, score, responses]);

  // Handle auto-next on timer zero
  useEffect(() => {
    if (timeLeft === 0) {
      handleNext();
    }
    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, handleNext]);

  const handleSelect = (optionKey: string) => {
    if (feedback) return; // Prevent multiple clicks during feedback phase

    const isCorrect = optionKey === currentQuestion.answer;
    setResponses(prev => ({ ...prev, [currentQuestion.id]: optionKey }));
    
    if (isCorrect) setScore(prev => prev + 1);

    setFeedback({
      isCorrect,
      correctAnswer: currentQuestion.options[currentQuestion.answer as keyof typeof currentQuestion.options],
    });

    // Pause briefly to show feedback then move on
    setTimeout(() => {
      handleNext();
    }, 2000);
  };

  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="flex-1 flex flex-col p-6 md:p-10 relative">
      {/* Feedback Overlay */}
      {feedback && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full mx-4 transform animate-in zoom-in-95 duration-300 ${feedback.isCorrect ? 'bg-emerald-50 border-4 border-emerald-500' : 'bg-red-50 border-4 border-red-500'}`}>
            {feedback.isCorrect ? (
              <div className="space-y-4">
                <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-3xl font-black text-emerald-700">CORRECT!</h3>
                <p className="text-emerald-600 font-medium">Keep it up, Genius!</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-red-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h3 className="text-3xl font-black text-red-700">WRONG</h3>
                <div className="text-gray-700">
                  <p className="text-sm uppercase tracking-widest font-bold opacity-50 mb-1">Correct Answer:</p>
                  <p className="font-bold text-lg">{feedback.correctAnswer}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-2">
          <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded">QUESTION</span>
          <span className="text-lg font-bold text-gray-700">{currentIndex + 1} / {questions.length}</span>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl border-2 transition-colors ${timeLeft <= 10 ? 'border-red-500 bg-red-50 text-red-600 animate-pulse' : 'border-gray-100 bg-gray-50 text-gray-600'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-xl font-mono font-bold">{timeLeft}s</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-100 h-2 rounded-full mb-10 overflow-hidden">
        <div 
          className="bg-indigo-500 h-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Question Content */}
      <div className="flex-1">
        <h2 className="text-2xl font-bold text-gray-800 mb-8 leading-tight">
          {currentQuestion.question}
        </h2>

        <div className="grid grid-cols-1 gap-4">
          {/* Fix: Ensured keys are narrowed to strings using intersection with 'string' to resolve toUpperCase and handleSelect parameter errors */}
          {(Object.keys(currentQuestion.options) as (keyof typeof currentQuestion.options & string)[]).map((key) => (
            <button
              key={key}
              disabled={!!feedback}
              onClick={() => handleSelect(key)}
              className={`group flex items-center w-full p-4 rounded-2xl border-2 text-left transition-all duration-200 
                ${responses[currentQuestion.id] === key 
                  ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-50' 
                  : 'border-gray-100 hover:border-indigo-300 hover:bg-gray-50'}`}
            >
              <span className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold mr-4 transition-colors
                ${responses[currentQuestion.id] === key ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'}`}>
                {key.toUpperCase()}
              </span>
              <span className="text-gray-700 font-medium">{currentQuestion.options[key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t flex justify-end">
        <p className="text-xs text-gray-400 font-medium">Automatic submission enabled on page exit.</p>
      </div>
    </div>
  );
};

export default QuizView;
