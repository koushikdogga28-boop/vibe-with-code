import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  { id: 1, title: "Neon Dreams (AI Gen)", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "Cybernetic Pulse (AI Gen)", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "Synthwave Rider (AI Gen)", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  const toggleMute = () => setIsMuted(!isMuted);

  const handleEnded = () => {
    nextTrack();
  };

  return (
    <div className="bg-gray-900/80 backdrop-blur-md border border-cyan-500/50 rounded-xl p-4 shadow-[0_0_15px_rgba(6,182,212,0.3)] w-full max-w-md mx-auto">
      <audio
        ref={audioRef}
        src={TRACKS[currentTrackIndex].url}
        onEnded={handleEnded}
      />
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-cyan-500/20 rounded-full text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.5)]">
            <Music size={20} className={isPlaying ? "animate-pulse" : ""} />
          </div>
          <div>
            <h3 className="text-cyan-50 font-medium text-sm truncate w-48">
              {TRACKS[currentTrackIndex].title}
            </h3>
            <p className="text-cyan-400/70 text-xs">AI Generated Track</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button onClick={prevTrack} className="text-gray-400 hover:text-cyan-400 transition-colors">
            <SkipBack size={20} />
          </button>
          <button 
            onClick={togglePlay} 
            className="p-3 bg-cyan-500 text-gray-950 rounded-full hover:bg-cyan-400 hover:shadow-[0_0_15px_rgba(6,182,212,0.8)] transition-all"
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
          </button>
          <button onClick={nextTrack} className="text-gray-400 hover:text-cyan-400 transition-colors">
            <SkipForward size={20} />
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button onClick={toggleMute} className="text-gray-400 hover:text-cyan-400 transition-colors">
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="w-20 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>
      </div>
    </div>
  );
}
