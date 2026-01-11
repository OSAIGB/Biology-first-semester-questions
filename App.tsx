
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User, QuizYear, QuizResult } from './types';
import { BIOLOGY_2025_PAST_QUESTIONS, CAT_2023_QUESTIONS } from './data';
import Login from './components/Login';
import QuizView from './components/QuizView';
import ResultsView from './components/ResultsView';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [quizYear, setQuizYear] = useState<QuizYear | null>(null);
  const [currentStep, setCurrentStep] = useState<'login' | 'select' | 'quiz' | 'finished'>('login');
  const [result, setResult] = useState<QuizResult | null>(null);

  const quizStateRef = useRef({ currentStep, user, result });

  useEffect(() => {
    quizStateRef.current = { currentStep, user, result };
  }, [currentStep, user, result]);

  const handleLogin = (userInfo: User) => {
    setUser(userInfo);
    setCurrentStep('select');
  };

  const startQuiz = (year: QuizYear) => {
    setQuizYear(year);
    setCurrentStep('quiz');
  };

  const finishQuiz = useCallback((finalScore: number, responses: Record<number, string>) => {
    const questions = quizYear === '2025' ? BIOLOGY_2025_PAST_QUESTIONS : CAT_2023_QUESTIONS;
    setResult({
      score: finalScore,
      total: questions.length,
      responses,
      year: quizYear!,
    });
    setCurrentStep('finished');
  }, [quizYear]);

  // Automatic submission when leaving page
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && quizStateRef.current.currentStep === 'quiz') {
        console.log("Visibility hidden - Auto-submitting if possible");
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (quizStateRef.current.currentStep === 'quiz') {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const isLogin = currentStep === 'login';

  return (
    <div className="min-h-screen flex flex-col items-center justify-start md:justify-center p-4 pt-8 md:pt-4">
      <header className="w-full max-w-4xl flex flex-col items-center mb-8 border-b pb-4 text-center">
        <h1 className={`font-extrabold text-indigo-600 tracking-tight leading-tight transition-all duration-500 ${
          isLogin 
          ? "text-3xl sm:text-4xl md:text-5xl mb-2" 
          : "text-lg sm:text-xl md:text-2xl"
        }`}>
          Biology First semester Past questions
        </h1>
        {user && (
          <div className="mt-1 text-xs sm:text-sm text-gray-500 animate-in fade-in slide-in-from-top-1 duration-500">
            <p className="font-semibold text-gray-800 inline">{user.name}</p>
            <span className="mx-2 hidden sm:inline">•</span>
            <p className="sm:inline block">{user.email}</p>
          </div>
        )}
      </header>

      <main className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden min-h-[500px] flex flex-col">
        {currentStep === 'login' && <Login onLogin={handleLogin} />}
        
        {currentStep === 'select' && (
          <div className="p-8 flex-1 flex flex-col items-center justify-center space-y-8 animate-in fade-in zoom-in duration-300">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Select Examination Year</h2>
              <p className="text-gray-500">Choose the year to start your past question session.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-lg">
              <button
                onClick={() => startQuiz('2025')}
                className="group relative flex flex-col items-center p-8 bg-indigo-50 border-2 border-indigo-100 rounded-2xl hover:border-indigo-500 hover:bg-indigo-100 transition-all duration-300"
              >
                <span className="text-5xl mb-4 group-hover:scale-110 transition-transform">🧬</span>
                <span className="text-xl font-bold text-indigo-700">Year 2025</span>
                <span className="text-sm text-indigo-400 mt-1">50 Questions</span>
              </button>
              
              <button
                onClick={() => startQuiz('2023')}
                className="group relative flex flex-col items-center p-8 bg-emerald-50 border-2 border-emerald-100 rounded-2xl hover:border-emerald-500 hover:bg-emerald-100 transition-all duration-300"
              >
                <span className="text-5xl mb-4 group-hover:scale-110 transition-transform">🔬</span>
                <span className="text-xl font-bold text-emerald-700">Year 2023</span>
                <span className="text-sm text-emerald-400 mt-1">40 Questions</span>
              </button>
            </div>
          </div>
        )}

        {currentStep === 'quiz' && quizYear && (
          <QuizView 
            year={quizYear} 
            questions={quizYear === '2025' ? BIOLOGY_2025_PAST_QUESTIONS : CAT_2023_QUESTIONS} 
            onFinish={finishQuiz}
          />
        )}

        {currentStep === 'finished' && result && (
          <ResultsView result={result} onRestart={() => setCurrentStep('select')} />
        )}
      </main>

      <footer className="mt-8 text-gray-400 text-[10px] sm:text-xs">
        &copy; 2025 Biology First semester Past questions. All rights reserved. No copying allowed.
      </footer>
    </div>
  );
};

export default App;
