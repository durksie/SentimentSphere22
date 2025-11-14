import React from 'react';
import { ExclamationCircleIcon } from './icons';

interface ErrorMessageProps {
  message: string | null;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div 
      className="p-4 bg-red-100 text-red-700 border-l-4 border-red-500 rounded-r-lg dark:bg-red-900/50 dark:text-red-300 dark:border-red-600 flex items-center gap-3"
      role="alert"
    >
      <ExclamationCircleIcon className="w-6 h-6 flex-shrink-0" />
      <span className="font-medium">{message}</span>
    </div>
  );
};

export default ErrorMessage;
