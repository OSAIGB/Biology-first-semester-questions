
import React from 'react';
import { QuizResult } from '../types';

interface ResultsViewProps {
  result: QuizResult;
  onRestart: () => void;
}

const ResultsView: React.FC<ResultsViewProps> = ({ result, onRestart }) => {
  const percentage = Math.round((result.score / result.total) * 100);
  
  let grade = "Excellent";
  let color = "text-emerald-600";
  let bgColor = "bg-emerald-50";

  if (percentage < 40) {
    grade = "Need Improvement";
    color = "text-red-600";
    bgColor = "bg-red-50";
  } else if (percentage < 70) {
    grade = "Good Effort";
    color = "text-amber-600";
    bgColor = "bg-amber-50";
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 animate-in zoom-in duration-500">
      <div className="w-full max-w-lg text-center">
        <div className={`inline-block p-6 rounded-3xl mb-6 ${bgColor}`}>
          <p className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Final Score</p>
          <h2 className={`text-7xl font-black ${color}`}>{percentage}%</h2>
          <p className="text-gray-500 mt-2 font-medium">{result.score} out of {result.total} correct</p>
        </div>

        <h3 className="text-3xl font-bold text-gray-800 mb-2">{grade}!</h3>
        <p className="text-gray-500 mb-8">You have completed the {result.year} Biology First semester Past questions simulation.</p>

        <div className="space-y-4">
          <button
            onClick={onRestart}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-[0.98]"
          >
            Take Another Quiz
          </button>
          
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-white text-gray-700 py-4 rounded-2xl font-bold border-2 border-gray-100 hover:bg-gray-50 transition-all active:scale-[0.98]"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsView;
