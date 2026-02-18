
import React, { useState } from 'react';
import { ExamConfig, TimerType } from '../types';

interface HomeScreenProps {
  onStart: (config: ExamConfig) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onStart }) => {
  const [config, setConfig] = useState<ExamConfig>({
    studentName: '',
    numQuestions: 50,
    numOptions: 4,
    marksPerCorrect: 1,
    negativeMarks: 0.25,
    timerType: TimerType.AUTO,
    manualTimeLimit: 60
  });

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.studentName) {
      alert("Please enter student name");
      return;
    }
    onStart(config);
  };

  return (
    <div className="p-6 md:p-10 space-y-8 animate-fadeIn bg-white dark:bg-slate-900 transition-colors">
      <header className="text-center">
        <div className="inline-block p-4 bg-indigo-100 dark:bg-indigo-900/40 rounded-full mb-4">
          <i className="fas fa-file-signature text-3xl text-indigo-600 dark:text-indigo-400"></i>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">OMR Expert Pro</h1>
        <p className="text-gray-500 dark:text-slate-400 mt-2">Set up your mock exam session</p>
      </header>

      <form onSubmit={handleStart} className="space-y-6 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 shadow-sm transition-colors">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Student Name</label>
            <input
              type="text"
              required
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              placeholder="e.g. John Doe"
              value={config.studentName}
              onChange={e => setConfig({ ...config, studentName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Number of Questions</label>
              <input
                type="number"
                min="1"
                max="200"
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={config.numQuestions}
                onChange={e => setConfig({ ...config, numQuestions: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Options per Question</label>
              <select
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={config.numOptions}
                onChange={e => setConfig({ ...config, numOptions: parseInt(e.target.value) as any })}
              >
                <option value={2}>2 (True/False)</option>
                <option value={4}>4 (A, B, C, D)</option>
                <option value={5}>5 (A, B, C, D, E)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Marks per Correct</label>
              <input
                type="number"
                step="0.1"
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={config.marksPerCorrect}
                onChange={e => setConfig({ ...config, marksPerCorrect: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Negative Marking</label>
              <input
                type="number"
                step="0.05"
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={config.negativeMarks}
                onChange={e => setConfig({ ...config, negativeMarks: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Timer Configuration</label>
            <div className="grid grid-cols-3 gap-2">
              {[TimerType.NONE, TimerType.AUTO, TimerType.MANUAL].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setConfig({ ...config, timerType: type })}
                  className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                    config.timerType === type 
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' 
                    : 'bg-gray-50 dark:bg-slate-700 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-600'
                  }`}
                >
                  {type === TimerType.NONE ? 'No Time' : type === TimerType.AUTO ? 'Auto' : 'Manual'}
                </button>
              ))}
            </div>
            {config.timerType === TimerType.MANUAL && (
              <div className="mt-3">
                <label className="text-xs text-gray-500 dark:text-slate-400">Minutes allowed</label>
                <input
                  type="number"
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white mt-1"
                  value={config.manualTimeLimit}
                  onChange={e => setConfig({ ...config, manualTimeLimit: parseInt(e.target.value) || 0 })}
                />
              </div>
            )}
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
              {config.timerType === TimerType.AUTO && "Auto: 1 minute per question."}
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center space-x-2"
        >
          <span>START EXAM</span>
          <i className="fas fa-chevron-right"></i>
        </button>
      </form>

      <footer className="text-center text-gray-400 dark:text-slate-500 text-sm">
        Professional Exam Environment v2.1
      </footer>
    </div>
  );
};
