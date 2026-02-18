
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ExamSession, TimerType } from '../types';

interface ExamScreenProps {
  session: ExamSession;
  onFinish: (answers: Record<number, string | null>) => void;
  onBack: () => void;
}

export const ExamScreen: React.FC<ExamScreenProps> = ({ session, onFinish, onBack }) => {
  const [userAnswers, setUserAnswers] = useState<Record<number, string | null>>({});
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let initialTime: number | null = null;
    if (session.config.timerType === TimerType.AUTO) {
      initialTime = session.config.numQuestions * 60;
    } else if (session.config.timerType === TimerType.MANUAL) {
      initialTime = (session.config.manualTimeLimit || 0) * 60;
    }
    setTimeLeft(initialTime);
  }, [session]);

  useEffect(() => {
    if (timeLeft === null || isFinished) return;
    if (timeLeft <= 0) {
      handleFinish();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => (prev !== null ? prev - 1 : null)), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isFinished]);

  const handleOptionSelect = (q: number, opt: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [q]: prev[q] === opt ? null : opt
    }));

    if (q < session.config.numQuestions && userAnswers[q] !== opt) {
      setTimeout(() => {
        setCurrentQuestion(q + 1);
        const nextEl = document.getElementById(`q-${q + 1}`);
        if (nextEl) nextEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    }
  };

  const handleFinish = useCallback(() => {
    if (isFinished) return;
    setIsFinished(true);
    onFinish(userAnswers);
  }, [isFinished, userAnswers, onFinish]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const options = ['A', 'B', 'C', 'D', 'E'].slice(0, session.config.numOptions);

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-900 transition-colors">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-indigo-600 dark:bg-indigo-800 text-white p-4 shadow-md z-10 flex items-center justify-between">
        <button onClick={onBack} className="p-2 hover:bg-indigo-700 rounded-lg">
          <i className="fas fa-arrow-left"></i>
        </button>
        <div className="flex flex-col items-center">
          <span className="text-xs font-semibold opacity-75 uppercase">Time Remaining</span>
          <span className="text-xl font-mono font-bold">
            {timeLeft !== null ? formatTime(timeLeft) : '∞'}
          </span>
        </div>
        <button 
          onClick={handleFinish}
          className="bg-white dark:bg-slate-100 text-indigo-600 dark:text-indigo-800 px-4 py-2 rounded-lg font-bold text-sm shadow hover:bg-indigo-50 transition-colors"
        >
          FINISH
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <div className="w-full md:w-64 bg-gray-50 dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 overflow-y-auto p-4 md:block hidden">
          <h3 className="text-sm font-bold text-gray-500 dark:text-slate-400 mb-4 uppercase">Questions</h3>
          <div className="grid grid-cols-4 lg:grid-cols-5 gap-2">
            {Array.from({ length: session.config.numQuestions }, (_, i) => i + 1).map(num => (
              <button
                key={num}
                onClick={() => {
                  setCurrentQuestion(num);
                  document.getElementById(`q-${num}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className={`h-10 w-10 rounded-lg flex items-center justify-center text-sm font-medium transition-all ${
                  currentQuestion === num 
                    ? 'bg-indigo-600 text-white scale-110 shadow-lg' 
                    : userAnswers[num] 
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800' 
                      : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-600 hover:border-indigo-400'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* OMR Sheet Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 dark:bg-slate-900" ref={scrollRef}>
          <div className="max-w-xl mx-auto space-y-4">
            {Array.from({ length: session.config.numQuestions }, (_, i) => i + 1).map(num => (
              <div 
                key={num} 
                id={`q-${num}`}
                className={`p-4 rounded-2xl border transition-all ${
                  currentQuestion === num 
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/10 shadow-sm ring-1 ring-indigo-500' 
                    : 'border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <span className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    currentQuestion === num ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400'
                  }`}>
                    {num}
                  </span>
                  <div className="flex-1 flex justify-around">
                    {options.map(opt => (
                      <div key={opt} className="flex flex-col items-center">
                        <button
                          onClick={() => handleOptionSelect(num, opt)}
                          className={`omr-bubble h-12 w-12 rounded-full border-2 flex items-center justify-center text-lg font-bold transition-all ${
                            userAnswers[num] === opt
                              ? 'bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-500 text-white scale-110 shadow-md'
                              : 'bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-gray-400 dark:text-slate-500 hover:border-indigo-400'
                          }`}
                        >
                          {opt}
                        </button>
                        <span className="text-[10px] text-gray-400 dark:text-slate-500 mt-1">{opt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Navigation Footer */}
      <div className="md:hidden bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 p-4 flex items-center justify-between">
         <div className="text-sm font-medium text-gray-500 dark:text-slate-400">
            Progress: {Object.keys(userAnswers).length} / {session.config.numQuestions}
         </div>
         <div className="flex space-x-2">
            <button 
              disabled={currentQuestion === 1}
              onClick={() => setCurrentQuestion(q => Math.max(1, q - 1))}
              className="p-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-white rounded-lg disabled:opacity-30"
            >
              <i className="fas fa-chevron-left"></i>
            </button>
            <button 
              disabled={currentQuestion === session.config.numQuestions}
              onClick={() => setCurrentQuestion(q => Math.min(session.config.numQuestions, q + 1))}
              className="p-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-white rounded-lg disabled:opacity-30"
            >
              <i className="fas fa-chevron-right"></i>
            </button>
         </div>
      </div>
    </div>
  );
};
