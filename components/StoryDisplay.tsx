
import React, { useEffect, useRef } from 'react';
import { type Message } from '../types';
import { UserIcon, SparklesIcon, LoadingSpinner } from './icons';

interface StoryDisplayProps {
  messages: Message[];
  isLoading: boolean;
}

const StoryMessage: React.FC<{ message: Message }> = ({ message }) => {
  const isModel = message.role === 'model';
  const contentWithBreaks = message.content.replace(/\n/g, '<br />');

  if (isModel) {
    return (
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
          <SparklesIcon className="h-5 w-5 text-slate-600" />
        </div>
        <div className="bg-white p-4 rounded-lg rounded-tl-none shadow-sm max-w-full prose prose-slate">
          <p dangerouslySetInnerHTML={{ __html: contentWithBreaks }} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-end space-x-4">
      <div className="bg-blue-600 text-white p-4 rounded-lg rounded-tr-none shadow-sm max-w-full prose prose-invert">
        <p>{message.content}</p>
      </div>
      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
        <UserIcon className="h-5 w-5 text-slate-600" />
      </div>
    </div>
  );
};

const StoryDisplay: React.FC<StoryDisplayProps> = ({ messages, isLoading }) => {
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="space-y-6">
      {messages.map((msg, index) => (
        <StoryMessage key={index} message={msg} />
      ))}
      {isLoading && messages[messages.length-1].role === 'user' && (
         <div className="flex items-start space-x-4">
           <div className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
             <SparklesIcon className="h-5 w-5 text-slate-600" />
           </div>
           <div className="bg-white p-4 rounded-lg rounded-tl-none shadow-sm flex items-center justify-center">
             <LoadingSpinner className="h-6 w-6 text-slate-500" />
           </div>
         </div>
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};

export default StoryDisplay;
