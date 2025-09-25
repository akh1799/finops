'use client';

import { MessageCircle, User } from 'lucide-react';
import { clsx } from 'clsx';

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  timestamp: string;
}

export default function ChatMessage({ message, isUser, timestamp }: ChatMessageProps) {
  return (
    <div className={clsx(
      'flex gap-3 p-4 rounded-lg max-w-[80%]',
      isUser ? 'ml-auto bg-blue-500 text-white' : 'mr-auto bg-gray-100 text-gray-900'
    )}>
      <div className={clsx(
        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
        isUser ? 'bg-blue-600' : 'bg-gray-200'
      )}>
        {isUser ? (
          <User className="w-4 h-4" />
        ) : (
          <MessageCircle className="w-4 h-4" />
        )}
      </div>
      <div className="flex-1">
        <p className="text-sm leading-relaxed">{message}</p>
        <p className={clsx(
          'text-xs mt-1 opacity-70',
          isUser ? 'text-blue-100' : 'text-gray-500'
        )}>
          {new Date(timestamp).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}

