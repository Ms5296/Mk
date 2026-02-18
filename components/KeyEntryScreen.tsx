
import React, { useState } from 'react';
import { ExamSession } from '../types';

interface KeyEntryScreenProps {
  session: ExamSession;
  onSave: (correctAnswers: Record<number, string>) => void;
  onBack: () => void;
}

export const KeyEntryScreen: React.FC<KeyEntryScreenProps> = ({ session, onSave, onBack }) => {
  const [correctAnswers, setCorrectAnswers] = useState<Record<number, string>>(session.correctAnswers || {});
  const options = ['A', 'B', 'C', 'D', 'E'].slice(0, session.config.numOptions);

  const handleKeySelect = (q: number, opt: string) => {
    setCorrectAnswers(prev => ({ ...prev, [q]: opt }));
  };

  const isComplete = Object.keys(correctAnswers).length === session.config.numQuestions;
  const progress = (Object.keys(correctAnswers).length / session.config.numQuestions) * 100;

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-900 transition-colors animate-fadeIn">
      {/* Header */}
      <div className="sticky top-0 bg-amber-500 dark:bg-amber-600 text-white p-4 shadow-md z-10 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button onClick={onBack} className="p-2 hover:bg-amber-600 rounded-lg transition-colors">
            <i className="fas fa-edit"></i>
          </button>
          <div>
            <h2 className="text-lg font-bold">Official Answer Key</h2>
            <p className="text-xs opacity-90">Enter correct answers to grade the test</p>
          </div>
        </div>
        <button 
          onClick={() => onSave(correctAnswers)}
          className={`px-6 py-2 rounded-xl font-bold text-sm shadow transition-all ${
            isComplete 
              ? 'bg-white dark:bg-slate-100 text-amber-600 dark:text-amber-700 hover:bg-amber-50' 
              : 'bg-amber-400 text-amber-800 cursor-not-allowed opacity-50'
          }`}
        >
          GENERATE SCORECARD
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-amber-100 dark:bg-slate-800">
        <div 
          className="h-full bg-white transition-all duration-500" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-xl mx-auto space-y-4">
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 rounded-2xl text-amber-800 dark:text-amber-300 text-sm flex items-center space-x-3 mb-6">
            <i className="fas fa-info-circle text-lg"></i>
            <p>Please select the <b>correct option</b> for each question as per the official answer key.</p>
          </div>

          {Array.from({ length: session.config.numQuestions }, (_, i) => i + 1).map(num => (
            <div 
              key={num} 
              className={`p-4 rounded-2xl border transition-all ${
                correctAnswers[num] 
                  ? 'bg-white dark:bg-slate-800 border-amber-300 dark:border-amber-600 shadow-sm' 
                  : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-6">
                <span className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  correctAnswers[num] ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-slate-500'
                }`}>
                  {num}
                </span>
                <div className="flex-1 flex justify-around">
                  {options.map(opt => (
                    <div key={opt} className="flex flex-col items-center">
                      <button
                        onClick={() => handleKeySelect(num, opt)}
                        className={`h-12 w-12 rounded-full border-2 flex items-center justify-center text-lg font-bold transition-all ${
                          correctAnswers[num] === opt
                            ? 'bg-amber-500 border-amber-500 text-white scale-110 shadow-md ring-4 ring-amber-100 dark:ring-amber-900/30'
                            : 'bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-300 dark:text-slate-500 hover:border-amber-300'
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

      <div className="p-4 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 md:hidden">
        <button
          onClick={() => onSave(correctAnswers)}
          className={`w-full font-bold py-4 rounded-2xl shadow-lg transition-all ${
            isComplete 
              ? 'bg-amber-500 text-white hover:bg-amber-600' 
              : 'bg-gray-200 dark:bg-slate-700 text-gray-400 dark:text-slate-500 cursor-not-allowed'
          }`}
        >
          {isComplete ? 'VIEW RESULTS' : `FILL ALL ANSWERS (${Object.keys(correctAnswers).length}/${session.config.numQuestions})`}
        </button>
      </div>
    </div>
  );
};
