
import React from 'react';
import { ExamSession } from '../types';

interface ReviewScreenProps {
  session: ExamSession;
  onBack: () => void;
}

export const ReviewScreen: React.FC<ReviewScreenProps> = ({ session, onBack }) => {
  const options = ['A', 'B', 'C', 'D', 'E'].slice(0, session.config.numOptions);

  const getBubbleStyles = (qNum: number, opt: string) => {
    const userAns = session.userAnswers[qNum];
    const correctAns = session.correctAnswers[qNum];

    // User chose this option
    if (userAns === opt) {
      // User was correct
      if (opt === correctAns) {
        return 'bg-green-600 border-green-600 text-white ring-4 ring-green-100';
      }
      // User was wrong
      return 'bg-red-500 border-red-500 text-white ring-4 ring-red-100';
    }

    // User did NOT choose this, but it is the correct answer
    if (opt === correctAns) {
      return 'bg-white border-green-600 text-green-600 border-dashed border-2';
    }

    return 'bg-white border-gray-200 text-gray-300';
  };

  const getIcon = (qNum: number, opt: string) => {
    const userAns = session.userAnswers[qNum];
    const correctAns = session.correctAnswers[qNum];

    if (userAns === opt) {
      return opt === correctAns ? (
        <i className="fas fa-check text-[10px] absolute -top-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border border-white"></i>
      ) : (
        <i className="fas fa-times text-[10px] absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 border border-white"></i>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col h-screen bg-white animate-fadeIn">
      {/* Header */}
      <div className="sticky top-0 bg-emerald-600 text-white p-4 shadow-md z-10 flex items-center space-x-4">
        <button onClick={onBack} className="p-2 hover:bg-emerald-700 rounded-lg">
          <i className="fas fa-arrow-left"></i>
        </button>
        <div>
          <h2 className="text-lg font-bold">Answer Key Review</h2>
          <p className="text-xs opacity-75">Reviewing {session.config.numQuestions} questions</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Legend */}
          <div className="bg-white p-4 rounded-2xl border border-gray-100 flex flex-wrap gap-4 text-xs font-semibold justify-center mb-6">
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 bg-green-600 rounded-full"></div>
              <span>Correct Choice</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 bg-red-500 rounded-full"></div>
              <span>Your Wrong Answer</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 bg-white border-2 border-green-600 border-dashed rounded-full"></div>
              <span>Correct Key (Missing)</span>
            </div>
          </div>

          {/* OMR List */}
          {Array.from({ length: session.config.numQuestions }, (_, i) => i + 1).map(num => (
            <div 
              key={num} 
              className="p-4 rounded-2xl bg-white border border-gray-100 flex items-center space-x-6"
            >
              <div className="flex flex-col items-center min-w-[32px]">
                <span className="text-xs text-gray-400 font-bold mb-1">Q</span>
                <span className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-sm text-gray-700">
                  {num}
                </span>
              </div>
              
              <div className="flex-1 flex justify-around">
                {options.map(opt => (
                  <div key={opt} className="relative flex flex-col items-center group">
                    <div
                      className={`h-12 w-12 rounded-full border-2 flex items-center justify-center text-lg font-bold transition-all ${getBubbleStyles(num, opt)}`}
                    >
                      {opt}
                      {getIcon(num, opt)}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1">{opt}</span>
                    
                    {/* Tooltip on hover */}
                    {session.correctAnswers[num] === opt && (
                       <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                         Correct Key
                       </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-white border-t border-gray-200 sticky bottom-0">
        <button
          onClick={onBack}
          className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-indigo-700 transition-all"
        >
          BACK TO SCORECARD
        </button>
      </div>
    </div>
  );
};
