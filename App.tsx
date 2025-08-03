
import React, { useState, useCallback } from 'react';
import type { Chat } from '@google/genai';
import { AppState, ViewMode, ExplanationLevel, ChatMessage, QuizQuestion } from './types';
import { INITIAL_PROMPT } from './constants';
import * as GeminiService from './services/geminiService';

import Header from './components/Header';
import TopicInput from './components/TopicInput';
import ExplanationView from './components/ExplanationView';
import ChatView from './components/ChatView';
import QuizView from './components/QuizView';
import ImageView from './components/ImageView';
import LoadingSpinner from './components/LoadingSpinner';

const initialState: AppState = {
  topic: '',
  view: ViewMode.IDLE,
  explanation: '',
  explanationLevel: ExplanationLevel.BTECH,
  quiz: [],
  chatHistory: [],
  chatSession: null,
  generatedImageUrl: null,
  isLoading: false,
  error: null,
};

function App() {
  const [state, setState] = useState<AppState>(initialState);

  const setLoading = (isLoading: boolean) => setState(prev => ({ ...prev, isLoading }));
  const setError = (error: string | null) => setState(prev => ({ ...prev, error }));

  const handleTopicSubmit = useCallback(async (topic: string) => {
    setLoading(true);
    setError(null);
    
    // Reset previous state for new topic
    setState(prev => ({
        ...initialState,
        topic,
        isLoading: true,
        explanationLevel: prev.explanationLevel, // keep level
    }));

    try {
      const explanation = await GeminiService.generateExplanation(topic, state.explanationLevel);
      const chatSession = GeminiService.createChatSession();
      setState(prev => ({
        ...prev,
        view: ViewMode.EXPLAIN,
        explanation,
        chatSession,
        chatHistory: [{ role: 'model', text: `Let's discuss ${topic}. What would you like to know?` }],
        isLoading: false,
      }));
    } catch (err) {
      setError('Failed to fetch explanation. Please check your connection or API key.');
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.explanationLevel]);

  const handleLevelChange = useCallback(async (level: ExplanationLevel) => {
    if (!state.topic || state.isLoading) return;
    setLoading(true);
    setError(null);
    setState(prev => ({ ...prev, explanationLevel: level }));
    try {
      const explanation = await GeminiService.generateExplanation(state.topic, level);
      setState(prev => ({ ...prev, explanation, isLoading: false }));
    } catch (err) {
      setError('Failed to refresh explanation.');
      setLoading(false);
    }
  }, [state.topic, state.isLoading]);

  const handleGenerateQuiz = useCallback(async () => {
    if (!state.topic) return;
    setLoading(true);
    setError(null);
    setState(prev => ({...prev, view: ViewMode.QUIZ}))
    try {
      const questions = await GeminiService.generateQuiz(state.topic);
      setState(prev => ({ ...prev, quiz: questions, isLoading: false }));
    } catch (err) {
      setError('Failed to generate quiz.');
      setState(prev => ({ ...prev, view: ViewMode.EXPLAIN, isLoading: false }));
    }
  }, [state.topic]);
  
  const handleGenerateImage = useCallback(async (prompt: string) => {
    setLoading(true);
    setError(null);
    try {
      const imageUrl = await GeminiService.generateImage(prompt);
      setState(prev => ({ ...prev, generatedImageUrl: imageUrl, isLoading: false }));
    } catch (err) {
        setError('Failed to generate image.');
        setLoading(false);
    }
  }, []);

  const handleChatNewMessage = useCallback((message: ChatMessage) => {
    setState(prev => ({ ...prev, chatHistory: [...prev.chatHistory, message] }));
  }, []);

  const handleChatHistoryUpdate = useCallback((history: ChatMessage[]) => {
      setState(prev => ({ ...prev, chatHistory: history }));
  }, []);

  const renderContent = () => {
    if (state.isLoading && state.view === ViewMode.IDLE) {
        return <LoadingSpinner text="Getting things ready..."/>;
    }
    
    if (state.view === ViewMode.IDLE) {
      return <p className="text-center text-lg text-text-secondary p-8">{INITIAL_PROMPT}</p>;
    }
    
    if(state.error) {
        return <div className="text-center text-red-400 p-8 bg-surface rounded-lg">{state.error}</div>
    }

    return (
      <div className="w-full space-y-6">
        <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => setState(p => ({...p, view: ViewMode.EXPLAIN}))} className={`px-4 py-2 rounded-md transition-colors ${state.view === ViewMode.EXPLAIN ? 'bg-primary' : 'bg-surface'}`}>Explanation</button>
            <button onClick={() => setState(p => ({...p, view: ViewMode.CHAT}))} className={`px-4 py-2 rounded-md transition-colors ${state.view === ViewMode.CHAT ? 'bg-primary' : 'bg-surface'}`}>Q&A</button>
            <button onClick={() => { if(state.quiz.length === 0) handleGenerateQuiz(); else setState(p => ({...p, view: ViewMode.QUIZ})); }} className={`px-4 py-2 rounded-md transition-colors ${state.view === ViewMode.QUIZ ? 'bg-primary' : 'bg-surface'}`}>Quiz</button>
            <button onClick={() => setState(p => ({...p, view: ViewMode.IMAGE}))} className={`px-4 py-2 rounded-md transition-colors ${state.view === ViewMode.IMAGE ? 'bg-primary' : 'bg-surface'}`}>Visual Aid</button>
        </div>
        
        {state.isLoading && <LoadingSpinner />}

        {!state.isLoading && state.view === ViewMode.EXPLAIN && (
          <ExplanationView 
            topic={state.topic}
            explanation={state.explanation}
            level={state.explanationLevel}
            onLevelChange={handleLevelChange}
            isLoading={state.isLoading}
          />
        )}
        {!state.isLoading && state.view === ViewMode.CHAT && (
          <ChatView 
            topic={state.topic}
            chatSession={state.chatSession}
            history={state.chatHistory}
            onNewMessage={handleChatNewMessage}
            onHistoryUpdate={handleChatHistoryUpdate}
          />
        )}
        {!state.isLoading && state.view === ViewMode.QUIZ && state.quiz.length > 0 && (
          <QuizView 
            topic={state.topic}
            questions={state.quiz}
            onRestart={handleGenerateQuiz}
          />
        )}
        {!state.isLoading && state.view === ViewMode.IMAGE && (
          <ImageView 
            onGenerate={handleGenerateImage}
            imageUrl={state.generatedImageUrl}
            isLoading={state.isLoading}
          />
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8 flex flex-col items-center gap-8">
        <TopicInput onSubmit={handleTopicSubmit} isLoading={state.isLoading && state.topic === ''} />
        <div className="w-full max-w-4xl">
          {renderContent()}
        </div>
      </main>
      <footer className="text-center p-4 text-xs text-gray-500 border-t border-surface">
        <p>Powered by Gemini AI | Designed for B.Tech students.</p>
      </footer>
    </div>
  );
}

export default App;
