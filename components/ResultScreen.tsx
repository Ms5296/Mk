
import React, { useMemo, useState } from 'react';
import { ExamSession, ExamResult } from '../types';
import { generatePDF } from '../services/pdfService';
import { getAIFeedback } from '../services/geminiService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface ResultScreenProps {
  session: ExamSession;
  onRestart: () => void;
  onReview: () => void;
  onUpdateKey: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ session, onRestart, onReview, onUpdateKey }) => {
  const [aiFeedback, setAiFeedback] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const results = useMemo((): ExamResult => {
    let correct = 0;
    let attempted = 0;
    let wrong = 0;

    Object.entries(session.userAnswers).forEach(([qNum, ans]) => {
      if (ans) {
        attempted++;
        if (session.correctAnswers[parseInt(qNum)] === ans) {
          correct++;
        } else {
          wrong++;
        }
      }
    });

    const score = (correct * session.config.marksPerCorrect) - (wrong * session.config.negativeMarks);
    const maxScore = session.config.numQuestions * session.config.marksPerCorrect;
    const percentage = (score / maxScore) * 100;

    return {
      totalQuestions: session.config.numQuestions,
      attempted,
      correct,
      wrong,
      score: Math.max(0, score),
      maxScore,
      percentage: Math.max(0, percentage),
      isPassed: percentage >= 40,
      timeTaken: Math.floor((Date.now() - session.startTime) / 1000)
    };
  }, [session]);

  const chartData = [
    { name: 'Correct', value: results.correct, color: '#10b981' },
    { name: 'Wrong', value: results.wrong, color: '#ef4444' },
    { name: 'Unattempted', value: results.totalQuestions - results.attempted, color: '#94a3b8' },
  ];

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const feedback = await getAIFeedback(results);
      setAiFeedback(feedback);
    } catch (err) {
      console.error(err);
      setAiFeedback("Unable to generate AI analysis at this time.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-8 bg-white dark:bg-slate-900 transition-colors animate-fadeIn pb-40">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Scorecard</h1>
        <p className="text-gray-500 dark:text-slate-400 mt-1">{session.config.studentName} • {new Date().toLocaleDateString()}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-indigo-600 dark:bg-indigo-800 rounded-3xl p-8 text-white flex flex-col items-center justify-center text-center space-y-4 shadow-xl">
          <div className="relative">
             <div className="text-6xl font-black">{results.percentage.toFixed(1)}%</div>
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold">{results.isPassed ? "Congratulations! 🎉" : "Keep Practicing! 💪"}</h2>
            <p className="opacity-80">You scored {results.score.toFixed(2)} out of {results.maxScore}</p>
          </div>
          <div className={`px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider ${results.isPassed ? 'bg-green-400 text-green-900' : 'bg-red-400 text-red-900'}`}>
            {results.isPassed ? 'Passed' : 'Failed'}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Correct', val: results.correct, color: 'text-green-600 dark:text-green-400' },
            { label: 'Wrong', val: results.wrong, color: 'text-red-500 dark:text-red-400' },
            { label: 'Attempted', val: results.attempted, color: 'text-indigo-600 dark:text-indigo-400' },
            { label: 'Accuracy', val: `${results.attempted > 0 ? ((results.correct / results.attempted) * 100).toFixed(0) : 0}%`, color: 'text-orange-500 dark:text-orange-400' }
          ].map(stat => (
            <div key={stat.label} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center">
              <span className="text-gray-400 dark:text-slate-500 text-xs font-bold uppercase">{stat.label}</span>
              <span className={`text-2xl font-bold ${stat.color}`}>{stat.val}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button onClick={onReview} className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-2 border-emerald-200 dark:border-emerald-800 font-bold py-4 rounded-2xl hover:bg-emerald-100 dark:hover:bg-emerald-800/40 transition-all flex items-center justify-center space-x-2">
          <i className="fas fa-eye"></i>
          <span>REVIEW ANSWERS</span>
        </button>
        <button onClick={onUpdateKey} className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-2 border-amber-200 dark:border-amber-800 font-bold py-4 rounded-2xl hover:bg-amber-100 dark:hover:bg-amber-800/40 transition-all flex items-center justify-center space-x-2">
          <i className="fas fa-key"></i>
          <span>UPDATE KEY</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-3xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center space-x-6">
          {chartData.map(item => (
            <div key={item.name} className="flex items-center space-x-2">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }}></div>
              <span className="text-sm text-gray-600 dark:text-slate-400 font-medium">{item.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-slate-800 rounded-3xl p-6 border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center">
            <i className="fas fa-robot text-indigo-600 dark:text-indigo-400 mr-2"></i>
            AI Review
          </h3>
          {!aiFeedback && (
            <button onClick={handleAIAnalysis} disabled={isAnalyzing} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full hover:bg-indigo-100 transition-colors">
              {isAnalyzing ? "Analyzing..." : "Review"}
            </button>
          )}
        </div>
        {isAnalyzing ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full"></div>
          </div>
        ) : aiFeedback ? (
          <div className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{aiFeedback}</div>
        ) : (
          <p className="text-sm text-gray-400 italic text-center">AI analysis unavailable until requested.</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sticky bottom-6 z-20">
        <button onClick={() => generatePDF(session, results)} className="bg-white dark:bg-slate-800 border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold py-4 rounded-2xl shadow-lg">
          <i className="fas fa-file-pdf mr-2"></i>PDF
        </button>
        <button onClick={onRestart} className="bg-indigo-600 dark:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg">
          <i className="fas fa-redo mr-2"></i>HOME
        </button>
      </div>
    </div>
  );
};
