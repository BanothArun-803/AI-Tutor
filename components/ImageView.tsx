
import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface ImageViewProps {
  onGenerate: (prompt: string) => void;
  imageUrl: string | null;
  isLoading: boolean;
}

const ImageView: React.FC<ImageViewProps> = ({ onGenerate, imageUrl, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  const handleGenerate = () => {
    if (prompt.trim() && !isLoading) {
      onGenerate(prompt.trim());
    }
  };

  return (
    <div className="bg-surface rounded-lg shadow-xl p-6 w-full animate-fade-in space-y-6">
      <h2 className="text-2xl font-bold text-text-primary">
        Visual Aid Generator
      </h2>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe a visual to generate, e.g., 'Diagram of a neuron'"
          className="flex-grow p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary focus:outline-none transition duration-200"
          disabled={isLoading}
        />
        <button
          onClick={handleGenerate}
          disabled={isLoading || !prompt.trim()}
          className="px-6 py-3 bg-primary text-white font-semibold rounded-md hover:bg-blue-800 transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
        >
          Generate
        </button>
      </div>
      
      <div className="w-full aspect-video bg-background rounded-lg flex items-center justify-center border border-gray-700">
        {isLoading && <LoadingSpinner text="Generating Image..."/>}
        {!isLoading && imageUrl && <img src={imageUrl} alt="Generated visual aid" className="w-full h-full object-contain rounded-lg" />}
        {!isLoading && !imageUrl && <p className="text-text-secondary">Your generated image will appear here.</p>}
      </div>
    </div>
  );
};

export default ImageView;
