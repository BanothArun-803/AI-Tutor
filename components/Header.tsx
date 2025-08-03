
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center p-4 md:p-6 border-b border-surface">
      <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
        B.Tech Study Buddy AI
      </h1>
      <p className="mt-2 text-text-secondary text-sm md:text-base">Your personal AI tutor for mastering complex engineering concepts.</p>
    </header>
  );
};

export default Header;
