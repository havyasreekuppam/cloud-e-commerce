import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
  hover?: boolean;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className = '', padding = true, hover = false, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm ${
        padding ? 'p-6' : ''
      } ${hover ? 'hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 cursor-pointer transition-shadow duration-150' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
