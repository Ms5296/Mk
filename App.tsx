
import React, { useState, useEffect } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { ExamScreen } from './components/ExamScreen';
import { ResultScreen } from './components/ResultScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { KeyEntryScreen } from './components/KeyEntryScreen';
import { ExamConfig, ExamSession } from './types';

const App: React.FC = () => {
  const [screen, setScreen] = useState<'HOME' | 'EXAM' | 'KEY_ENTRY' | 'RESULT' | 'REVIEW'>('HOME');
  const [session, setSession] = useState<ExamSession | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const startExam = (config: ExamConfig) => {
    setSession({
      config,
      startTime: Date.now(),
      userAnswers: {},
      correctAnswers: {}
    });
    setScreen('EXAM');
  };

  const finishExam = (userAnswers: Record<number, string | null>) => {
    if (session) {
      setSession({ ...session, userAnswers });
      setScreen('KEY_ENTRY');
    }
  };

  const saveKeyAndShowResults = (correctAnswers: Record<number, string>) => {
    if (session) {
      setSession({ ...session, correctAnswers });
      setScreen('RESULT');
    }
  };

  const resetToHome = () => {
    setScreen('HOME');
    setSession(null);
  };

  return (
    <div className={`min-h-screen max-w-4xl mx-auto bg-white dark:bg-slate-900 shadow-sm transition-colors duration-300 relative`}>
      {/* Universal Theme Toggle Button */}
      <button 
        onClick={toggleDarkMode}
        className="fixed top-4 right-4 z-[60] p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-yellow-400 shadow-lg hover:scale-110 transition-all border border-slate-200 dark:border-slate-700"
        title="Toggle Dark Mode"
      >
        <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'}`}></i>
      </button>

      {screen === 'HOME' && <HomeScreen onStart={startExam} />}
      
      {screen === 'EXAM' && session && (
        <ExamScreen session={session} onFinish={finishExam} onBack={resetToHome} />
      )}

      {screen === 'KEY_ENTRY' && session && (
        <KeyEntryScreen 
          session={session} 
          onSave={saveKeyAndShowResults} 
          onBack={() => setScreen('EXAM')} 
        />
      )}

      {screen === 'RESULT' && session && (
        <ResultScreen 
          session={session} 
          onRestart={resetToHome} 
          onReview={() => setScreen('REVIEW')}
          onUpdateKey={() => setScreen('KEY_ENTRY')}
        />
      )}

      {screen === 'REVIEW' && session && (
        <ReviewScreen 
          session={session} 
          onBack={() => setScreen('RESULT')} 
        />
      )}
    </div>
  );
};

export default App;
