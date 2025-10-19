import React from 'react';
import { HomeIcon } from './Icon';

interface HeaderProps {
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onReset }) => {
  return (
    <header className="bg-dark-card border-b border-dark-border shadow-md">
      <div className="container mx-auto px-4 py-4">
        <button 
          onClick={onReset} 
          className="flex items-center space-x-3 group focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-card focus:ring-brand-primary rounded-lg p-1 -m-1"
          aria-label="Go to homepage"
        >
            <div className="p-2 bg-brand-primary rounded-lg group-hover:bg-brand-secondary transition-colors duration-200">
                <HomeIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-dark-text group-hover:text-brand-light transition-colors duration-200">
                Stage Vision AI
            </h1>
        </button>
      </div>
    </header>
  );
};