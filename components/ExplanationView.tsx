
import React from 'react';
import { ExplanationLevel } from '../types';

interface ExplanationViewProps {
  topic: string;
  explanation: string;
  level: ExplanationLevel;
  onLevelChange: (level: ExplanationLevel) => void;
  isLoading: boolean;
}

const ExplanationView: React.FC<ExplanationViewProps> = ({ topic, explanation, level, onLevelChange, isLoading }) => {
  const levels = Object.values(ExplanationLevel);

  // A simple markdown-to-HTML parser
  const renderMarkdown = (text: string) => {
    let html = text
      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-semibold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-semibold mt-6 mb-3">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mt-8 mb-4">$1</h1>')
      .replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="bg-gray-700 text-secondary rounded px-1 py-0.5">$1</code>')
      .replace(/\n/g, '<br />');
    return { __html: html };
  };


  return (
    <div className="bg-surface rounded-lg shadow-xl p-6 w-full animate-fade-in">
      <h2 className="text-2xl font-bold mb-4 text-text-primary">
        Explanation of <span className="text-secondary">{topic}</span>
      </h2>
      
      <div className="mb-6">
        <p className="text-sm text-text-secondary mb-2">Adjust complexity:</p>
        <div className="flex flex-wrap gap-2">
          {levels.map((lvl) => (
            <button
              key={lvl}
              onClick={() => onLevelChange(lvl)}
              disabled={isLoading}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                level === lvl
                  ? 'bg-primary text-white'
                  : 'bg-gray-600 hover:bg-gray-500 text-text-primary'
              } disabled:bg-gray-700 disabled:cursor-not-allowed`}
            >
              For {lvl}
            </button>
          ))}
        </div>
      </div>
      
      <div 
        className="prose prose-invert max-w-none text-text-secondary leading-relaxed"
        dangerouslySetInnerHTML={renderMarkdown(explanation)}
      />
    </div>
  );
};

export default ExplanationView;
