
import React, { useState, useEffect, useCallback } from 'react';
import { type Chat } from '@google/genai';
import { createChatSession } from './services/geminiService';
import { type Message } from './types';
import StoryDisplay from './components/StoryDisplay';
import PromptInput from './components/PromptInput';
import { PenIcon } from './components/icons';

function App() {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initializeChat = useCallback(() => {
    try {
      const chatSession = createChatSession();
      setChat(chatSession);
      setMessages([
        {
          role: 'model',
          content: "Welcome to Story Weaver! Give me a character, a setting, or a simple idea, and I'll start a story for you.",
        },
      ]);
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Failed to initialize the story engine. Please check your API key and refresh the page.');
    }
  }, []);

  useEffect(() => {
    initializeChat();
  }, [initializeChat]);

  const handleSendPrompt = async (prompt: string) => {
    if (!chat || isLoading) return;

    setIsLoading(true);
    setError(null);

    const userMessage: Message = { role: 'user', content: prompt };
    // Add user message and a placeholder for the model's response
    setMessages((prev) => [...prev, userMessage, { role: 'model', content: '' }]);

    try {
      const stream = await chat.sendMessageStream({ message: prompt });
      let fullResponse = '';
      for await (const chunk of stream) {
        fullResponse += chunk.text;
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = fullResponse;
          return newMessages;
        });
      }
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      console.error(e);
      setError(`Something went wrong. ${errorMessage}`);
      // Remove the empty model message on error
      setMessages(prev => prev.slice(0, prev.length -1));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-sans">
      <header className="flex items-center justify-center p-4 border-b bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
        <PenIcon className="h-8 w-8 text-slate-600" />
        <h1 className="text-3xl font-bold text-slate-800 ml-3 tracking-tight">
          Story Weaver
        </h1>
      </header>
      
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-3xl mx-auto">
          <StoryDisplay messages={messages} isLoading={isLoading} />
        </div>
      </main>

      <footer className="p-4 bg-white/80 backdrop-blur-md border-t sticky bottom-0">
        <div className="max-w-3xl mx-auto">
          {error && (
            <div className="text-center text-red-600 bg-red-100 p-3 rounded-lg mb-4 text-sm">
              <p><strong>Error:</strong> {error}</p>
            </div>
          )}
          <PromptInput onSubmit={handleSendPrompt} isLoading={isLoading} />
        </div>
      </footer>
    </div>
  );
}

export default App;
