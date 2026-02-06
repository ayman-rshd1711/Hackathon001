
import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, FastForward, Rewind, Volume2 } from 'lucide-react';

interface VisualOverlayProps {
  text: string;
}

const VisualOverlay: React.FC<VisualOverlayProps> = ({ text }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [sentences, setSentences] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (text) {
      const split = text.match(/[^.!?]+[.!?]+/g) || [text];
      setSentences(split);
      setCurrentIndex(0);
      // Auto-start playback
      setIsPlaying(true);
    }
  }, [text]);

  const speak = useCallback((index: number) => {
    window.speechSynthesis.cancel();
    if (!sentences[index]) return;

    const utterance = new SpeechSynthesisUtterance(sentences[index]);
    utterance.rate = rate;
    if (voice) utterance.voice = voice;
    
    utterance.onend = () => {
      if (currentIndex < sentences.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setIsPlaying(false);
      }
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  }, [sentences, rate, voice, currentIndex]);

  // Handle the side effect of auto-playing when currentIndex or text changes
  useEffect(() => {
    if (isPlaying && sentences.length > 0) {
      speak(currentIndex);
    }
  }, [currentIndex, sentences, isPlaying, speak]);

  const togglePlay = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      speak(currentIndex);
    }
  };

  const next = () => {
    const n = Math.min(currentIndex + 1, sentences.length - 1);
    setCurrentIndex(n);
  };

  const prev = () => {
    const p = Math.max(currentIndex - 1, 0);
    setCurrentIndex(p);
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-6 w-full max-w-md border-t-8 border-orange-500 animate-in fade-in slide-in-from-bottom-10 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-black text-orange-600 uppercase tracking-tighter">Reader Assist</h3>
        <Volume2 className="text-orange-400" />
      </div>

      <div className="bg-gray-100 p-4 rounded-xl mb-6 max-h-32 overflow-y-auto border-l-4 border-orange-200">
        <p className="text-sm text-gray-700 italic">
          {sentences.map((s, i) => (
            <span key={i} className={i === currentIndex ? 'bg-orange-200 font-bold p-1 rounded' : ''}>
              {s}{' '}
            </span>
          ))}
        </p>
      </div>

      <div className="flex justify-center items-center gap-8 mb-8">
        <button onClick={prev} className="p-3 hover:bg-orange-100 rounded-full transition-colors text-orange-600">
          <Rewind size={32} />
        </button>
        <button onClick={togglePlay} className="p-6 bg-orange-500 text-white rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all">
          {isPlaying ? <Pause size={48} /> : <Play size={48} fill="currentColor" />}
        </button>
        <button onClick={next} className="p-3 hover:bg-orange-100 rounded-full transition-colors text-orange-600">
          <FastForward size={32} />
        </button>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-bold text-gray-600 uppercase">Speed Control: {rate}x</label>
        <input 
          type="range" 
          min="0.5" max="2" step="0.1" 
          value={rate} 
          onChange={(e) => setRate(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
        />
      </div>
    </div>
  );
};

export default VisualOverlay;
