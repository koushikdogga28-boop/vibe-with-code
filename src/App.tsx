/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-cyan-500/30 flex flex-col">
      {/* Background ambient glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-600/10 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 w-full py-8 px-4 border-b border-gray-800/50 bg-gray-950/50 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto flex items-center justify-center">
          <h1 
            className="text-6xl md:text-8xl font-digital glitch-text tracking-widest text-white drop-shadow-[0_0_15px_rgba(192,132,252,0.8)]"
            data-text="NEON SNAKE & BEATS"
          >
            NEON SNAKE & BEATS
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 w-full max-w-4xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-8 items-start justify-center">
        
        {/* Game Area */}
        <div className="flex-1 w-full flex justify-center">
          <SnakeGame />
        </div>

      </main>

      {/* Footer / Music Player */}
      <footer className="relative z-20 w-full p-4 mt-auto border-t border-gray-800/50 bg-gray-950/80 backdrop-blur-xl">
        <MusicPlayer />
      </footer>
    </div>
  );
}
