
import React, { useState, useEffect, useRef } from 'react';
import { Brain, Eye, Sparkles, Clock, List, RefreshCw } from 'lucide-react';
import { simplifyText } from '../services/geminiService';

interface CognitiveOverlayProps {
  text: string;
}

const CognitiveOverlay: React.FC<CognitiveOverlayProps> = ({ text }) => {
  const [stuckSeconds, setStuckSeconds] = useState(0);
  const [isStuck, setIsStuck] = useState(false);
  const [simplified, setSimplified] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prevFrameRef = useRef<ImageData | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: { width: 160, height: 120 } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasCamera(true);
        }
      })
      .catch(e => {
        console.error("Webcam failed", e);
        setHasCamera(false);
      });

    const checkMovementAndTick = () => {
      let movementDetected = false;
      
      if (videoRef.current && canvasRef.current && hasCamera) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);

          if (prevFrameRef.current) {
            let diffCount = 0;
            const data1 = currentFrame.data;
            const data2 = prevFrameRef.current.data;

            for (let i = 0; i < data1.length; i += 16) { // More frequent sampling
              const rDiff = Math.abs(data1[i] - data2[i]);
              const gDiff = Math.abs(data1[i+1] - data2[i+1]);
              const bDiff = Math.abs(data1[i+2] - data2[i+2]);
              if (rDiff + gDiff + bDiff > 40) diffCount++;
            }

            // High sensitivity movement detection
            if (diffCount > 20) {
              movementDetected = true;
            }
          }
          prevFrameRef.current = currentFrame;
        }
      }

      if (movementDetected) {
        setStuckSeconds(0);
        setIsStuck(false);
      } else {
        setStuckSeconds(prev => {
          const next = prev + (1 / 10); // Interval is 100ms
          if (next >= 9) {
            setIsStuck(true);
            return 9;
          }
          return next;
        });
      }
    };

    timerRef.current = window.setInterval(checkMovementAndTick, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [hasCamera]);

  const handleSimplify = async (mode: 'easy' | 'summary' | 'keypoints') => {
    if (!text) return;
    setLoading(true);
    try {
      const res = await simplifyText(text, mode);
      setSimplified(res);
      setIsStuck(false);
      setStuckSeconds(0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const resetTimerManual = () => {
    setStuckSeconds(0);
    setIsStuck(false);
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-lg border-l-8 border-purple-500 animate-in slide-in-from-left-10 duration-500">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-black text-purple-700">Focus Assistant</h3>
        <div className="flex items-center gap-2">
           <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold transition-colors ${isStuck ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-purple-100 text-purple-700'}`}>
            <Clock size={14} />
            <span>Timer: {Math.floor(stuckSeconds)}s / 9s</span>
          </div>
          <button onClick={resetTimerManual} className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400" title="Reset">
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden mb-6 h-40 bg-gray-900 border-2 border-purple-200">
        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover grayscale opacity-60" />
        <canvas ref={canvasRef} width="160" height="120" className="hidden" />
        <div className="absolute inset-0 flex items-center justify-center">
           <div className={`p-4 rounded-full border-4 transition-all duration-300 ${isStuck ? 'border-red-500 bg-red-500/20 animate-ping' : 'border-purple-400 opacity-20'}`}>
              <Eye className={isStuck ? 'text-red-500' : 'text-purple-400'} />
           </div>
        </div>
        {isStuck && <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">Stuck Detected</div>}
      </div>

      {simplified ? (
        <div className="bg-purple-50 p-5 rounded-2xl border border-purple-200 mb-6">
           <div className="flex items-center gap-2 text-purple-700 font-bold mb-3">
             <Sparkles size={18} />
             Simplified Version
           </div>
           <p className="text-gray-800 leading-relaxed text-md">{simplified}</p>
           <button onClick={() => setSimplified(null)} className="mt-4 text-purple-600 font-bold text-sm hover:underline">Go back</button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Move your head to reset the timer. If you stay still for 9s, we'll suggest simplifying the text.</p>
          <div className="grid grid-cols-1 gap-3">
            <button 
              onClick={() => handleSimplify('easy')}
              disabled={loading}
              className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-lg ${isStuck ? 'bg-red-600 text-white scale-105' : 'bg-purple-600 text-white'}`}
            >
              {loading ? 'Processing...' : 'Easy Read Mode'}
            </button>
            <div className="flex gap-3">
              <button onClick={() => handleSimplify('summary')} disabled={loading} className="flex-1 py-3 bg-white border-2 border-purple-600 text-purple-600 rounded-xl font-bold">Summary</button>
              <button onClick={() => handleSimplify('keypoints')} disabled={loading} className="flex-1 py-3 bg-white border-2 border-purple-600 text-purple-600 rounded-xl font-bold">Key Points</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CognitiveOverlay;
