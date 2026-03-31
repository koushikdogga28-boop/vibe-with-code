import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RefreshCw, Play } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const directionRef = useRef(direction);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // Keep direction ref in sync for the game loop to avoid stale closures
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setHasStarted(true);
    setIsPaused(false);
    setSpeed(INITIAL_SPEED);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ' && hasStarted && !gameOver) {
      setIsPaused(prev => !prev);
      return;
    }

    if (!hasStarted || isPaused || gameOver) return;

    const currentDir = directionRef.current;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
        break;
    }
  }, [hasStarted, isPaused, gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const gameTick = useCallback(() => {
    if (isPaused || gameOver || !hasStarted) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y,
      };

      // Check wall collision
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      // Check self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          if (newScore > highScore) setHighScore(newScore);
          // Increase speed slightly every 50 points
          if (newScore % 50 === 0) {
            setSpeed(prev => Math.max(50, prev - 10));
          }
          return newScore;
        });
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop(); // Remove tail if no food eaten
      }

      return newSnake;
    });
  }, [isPaused, gameOver, hasStarted, food, generateFood, highScore]);

  useEffect(() => {
    if (hasStarted && !isPaused && !gameOver) {
      gameLoopRef.current = setInterval(gameTick, speed);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [gameTick, hasStarted, isPaused, gameOver, speed]);

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto">
      {/* Score Header */}
      <div className="flex items-center justify-between w-full mb-6 px-4 py-3 bg-gray-900/80 backdrop-blur-md border border-pink-500/30 rounded-xl shadow-[0_0_15px_rgba(236,72,153,0.2)]">
        <div className="flex items-center space-x-2">
          <div className="text-pink-500">
            <Trophy size={24} className="drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]" />
          </div>
          <div>
            <p className="text-xs text-pink-400/70 uppercase tracking-wider font-bold">Score</p>
            <p className="text-3xl font-digital text-pink-50 leading-none">{score}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-cyan-400/70 uppercase tracking-wider font-bold">High Score</p>
          <p className="text-2xl font-digital text-cyan-50 leading-none">{highScore}</p>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative p-1 bg-gray-900 rounded-xl border-2 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.4)]">
        <div 
          className="bg-black/90 rounded-lg overflow-hidden relative"
          style={{
            width: `${GRID_SIZE * 20}px`,
            height: `${GRID_SIZE * 20}px`,
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
          }}
        >
          {/* Grid lines (optional, subtle) */}
          <div className="absolute inset-0 pointer-events-none" 
               style={{
                 backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
                 backgroundSize: '20px 20px'
               }} 
          />

          {/* Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`${isHead ? 'bg-green-400 z-10' : 'bg-green-500/80'} rounded-sm`}
                style={{
                  gridColumnStart: segment.x + 1,
                  gridRowStart: segment.y + 1,
                  boxShadow: isHead ? '0 0 10px rgba(74,222,128,0.8), inset 0 0 5px rgba(255,255,255,0.5)' : '0 0 5px rgba(34,197,94,0.5)',
                  transform: isHead ? 'scale(1.1)' : 'scale(0.9)',
                }}
              />
            );
          })}

          {/* Food */}
          <div
            className="bg-pink-500 rounded-full animate-pulse z-0"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
              boxShadow: '0 0 15px rgba(236,72,153,1), inset 0 0 5px rgba(255,255,255,0.8)',
              transform: 'scale(0.8)',
            }}
          />

          {/* Overlays */}
          {!hasStarted && !gameOver && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
              <button 
                onClick={resetGame}
                className="flex items-center space-x-2 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-full font-bold tracking-wider transition-all shadow-[0_0_20px_rgba(168,85,247,0.6)] hover:shadow-[0_0_30px_rgba(168,85,247,0.8)] hover:scale-105"
              >
                <Play size={20} fill="currentColor" />
                <span>START GAME</span>
              </button>
              <p className="mt-4 text-purple-300/70 text-sm font-mono">Use Arrow Keys or WASD</p>
            </div>
          )}

          {isPaused && hasStarted && !gameOver && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-20">
              <p className="text-6xl font-digital glitch-text text-white tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" data-text="PAUSED">PAUSED</p>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 bg-red-950/80 backdrop-blur-md flex flex-col items-center justify-center z-20 border-2 border-red-500/50 rounded-lg">
              <p className="text-6xl font-digital glitch-text text-red-500 mb-2 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)] tracking-widest" data-text="GAME OVER">GAME OVER</p>
              <p className="text-red-200 mb-6 font-mono">Final Score: {score}</p>
              <button 
                onClick={resetGame}
                className="flex items-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-full font-bold tracking-wider transition-all shadow-[0_0_20px_rgba(239,68,68,0.6)] hover:shadow-[0_0_30px_rgba(239,68,68,0.8)] hover:scale-105"
              >
                <RefreshCw size={20} />
                <span>PLAY AGAIN</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Controls Hint */}
      <div className="mt-4 text-center text-gray-500 text-xs font-mono">
        <p>Press <kbd className="bg-gray-800 px-1.5 py-0.5 rounded text-gray-300 border border-gray-700">SPACE</kbd> to pause/resume</p>
      </div>
    </div>
  );
}
