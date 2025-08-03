
import React, { useState, useRef, useEffect } from 'react';
import type { Chat } from '@google/genai';
import { ChatMessage } from '../types';
import { sendMessageToChatStream } from '../services/geminiService';

interface ChatViewProps {
  topic: string;
  chatSession: Chat | null;
  history: ChatMessage[];
  onNewMessage: (message: ChatMessage) => void;
  onHistoryUpdate: (history: ChatMessage[]) => void;
}

const ChatView: React.FC<ChatViewProps> = ({ topic, chatSession, history, onNewMessage, onHistoryUpdate }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [history]);

  const handleSend = async () => {
    if (!input.trim() || !chatSession || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    onNewMessage(userMessage);
    setInput('');
    setIsLoading(true);

    let fullModelResponse = '';
    const modelMessage: ChatMessage = { role: 'model', text: '...' };
    onNewMessage(modelMessage);

    try {
      const stream = await sendMessageToChatStream(chatSession, input);
      let updatedHistory = [...history, userMessage];

      for await (const chunk of stream) {
        fullModelResponse += chunk.text;
        updatedHistory = [...updatedHistory.slice(0, -1), { role: 'model', text: fullModelResponse }];
        onHistoryUpdate(updatedHistory);
      }
    } catch (error) {
      console.error(error);
      const errorMsg = { role: 'model' as const, text: "Sorry, I encountered an error. Please try again." };
      onNewMessage(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface rounded-lg shadow-xl p-4 sm:p-6 w-full flex flex-col h-[70vh] animate-fade-in">
      <h2 className="text-xl sm:text-2xl font-bold mb-4 text-text-primary">
        Q&A on <span className="text-secondary">{topic}</span>
      </h2>
      <div className="flex-grow overflow-y-auto pr-4 space-y-4">
        {history.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-md p-3 rounded-lg ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-gray-700 text-text-primary'}`}>
              <p className="text-sm sm:text-base">{msg.text}</p>
            </div>
          </div>
        ))}
         <div ref={messagesEndRef} />
      </div>
      <div className="mt-4 flex gap-3 border-t border-gray-700 pt-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a follow-up question..."
          className="flex-grow p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary focus:outline-none transition duration-200"
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="px-6 py-3 bg-secondary text-white font-semibold rounded-md hover:bg-emerald-500 transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatView;
