import React, { useState, useMemo } from 'react';
import { QuizQuestion } from '../types';

interface QuizViewProps {
  topic: string;
  questions: QuizQuestion[];
  onRestart: () => void;
}

const QuizView: React.FC<QuizViewProps> = ({ topic, questions, onRestart }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);

  const score = useMemo(() => {
    if (!showResults) return 0;
    return questions.reduce((total, q, index) => {
      return selectedAnswers[index] === q.correctAnswer ? total + 1 : total;
    }, 0);
  }, [showResults, questions, selectedAnswers]);

  const handleAnswerSelect = (option: string) => {
    setSelectedAnswers(prev => ({ ...prev, [currentQuestionIndex]: option }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleResetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    onRestart();
  }

  if (showResults) {
    return (
      <div className="bg-surface rounded-lg shadow-xl p-6 w-full text-center animate-fade-in">
        <h2 className="text-3xl font-bold text-secondary mb-4">Quiz Results</h2>
        <p className="text-xl text-text-primary mb-2">You scored</p>
        <p className="text-6xl font-bold text-white mb-6">{score} / {questions.length}</p>
        <div className="text-left space-y-4 mb-6 max-h-96 overflow-y-auto pr-2">
            {questions.map((q, index) => (
                <div key={index} className={`p-3 rounded-lg border-l-4 ${selectedAnswers[index] === q.correctAnswer ? 'border-green-500' : 'border-red-500'} bg-gray-700`}>
                    <p className="font-semibold">{q.question}</p>
                    <p className="text-sm mt-1">Your answer: <span className={selectedAnswers[index] === q.correctAnswer ? 'text-green-400' : 'text-red-400'}>{selectedAnswers[index] || 'Not answered'}</span></p>
                    <p className="text-sm">Correct answer: <span className="text-green-400">{q.correctAnswer}</span></p>
                    <p className="text-xs text-gray-400 mt-2">{q.explanation}</p>
                </div>
            ))}
        </div>
        <button
          onClick={handleResetQuiz}
          className="mt-4 px-8 py-3 bg-primary text-white font-semibold rounded-md hover:bg-blue-800 transition duration-200"
        >
          Try Another Quiz
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  return (
    <div className="bg-surface rounded-lg shadow-xl p-6 w-full animate-fade-in">
      <h2 className="text-2xl font-bold mb-2 text-text-primary">
        Quiz on <span className="text-secondary">{topic}</span>
      </h2>
      <p className="text-sm text-text-secondary mb-6">Question {currentQuestionIndex + 1} of {questions.length}</p>

      <div className="mb-6">
        <p className="text-lg font-semibold text-text-primary">{currentQuestion.question}</p>
      </div>

      <div className="space-y-3 mb-8">
        {currentQuestion.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerSelect(option)}
            className={`w-full text-left p-3 rounded-md border-2 transition-colors duration-200 ${
              selectedAnswers[currentQuestionIndex] === option
                ? 'bg-primary border-primary text-white'
                : 'bg-gray-700 border-gray-600 hover:border-primary'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      
      <button
        onClick={handleNext}
        disabled={!selectedAnswers[currentQuestionIndex]}
        className="w-full px-6 py-3 bg-secondary text-white font-semibold rounded-md hover:bg-emerald-500 transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
      >
        {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
      </button>
    </div>
  );
};

export default QuizView;