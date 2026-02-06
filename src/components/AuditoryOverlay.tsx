
import React, { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff, MessageSquare, Download } from 'lucide-react';
import SGSLAvatar from './SGSLAvatar';
import { translateToSGSL } from '../services/geminiService';
import type { SGSLGloss } from '../../../types';

interface AuditoryOverlayProps {
  text: string;
}

const AuditoryOverlay: React.FC<AuditoryOverlayProps> = ({ text }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [glosses, setGlosses] = useState<SGSLGloss[]>([]);
  const [loadingSign, setLoadingSign] = useState(false);

  // Web Speech API Transcription
  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Speech Recognition not supported in this browser.");

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-SG';

    recognition.onresult = (event: any) => {
      const current = event.resultIndex;
      const result = event.results[current][0].transcript;
      if (event.results[current].isFinal) {
        setTranscript(prev => [...prev, result]);
      }
    };

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.start();
  };

  useEffect(() => {
    const handleSignTranslation = async () => {
      if (text) {
        setLoadingSign(true);
        try {
          const result = await translateToSGSL(text);
          setGlosses(result);
        } catch (e) {
          console.error(e);
        } finally {
          setLoadingSign(false);
        }
      }
    };
    handleSignTranslation();
  }, [text]);

  const exportTranscript = () => {
    const element = document.createElement("a");
    const file = new Blob([transcript.join('\n')], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "transcript.txt";
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-lg border-b-8 border-blue-600 animate-in zoom-in duration-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-blue-800">SGSL Assist</h3>
        <button onClick={exportTranscript} className="text-gray-400 hover:text-blue-600"><Download size={20}/></button>
      </div>

      <div className="relative mb-6">
        <SGSLAvatar glosses={glosses} />
        {loadingSign && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="bg-blue-50 p-4 rounded-xl max-h-40 overflow-y-auto border border-blue-100">
          <div className="flex items-center gap-2 mb-2 text-blue-700 font-bold text-xs uppercase tracking-widest">
            <MessageSquare size={14} />
            Live Transcription
          </div>
          {transcript.length === 0 ? (
            <p className="text-gray-400 text-sm italic">Press mic to start transcribing...</p>
          ) : (
            transcript.map((t, i) => <p key={i} className="text-sm text-gray-800 mb-1 border-b border-blue-100 pb-1">{t}</p>)
          )}
        </div>

        <button 
          onClick={startListening}
          className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-bold transition-all shadow-lg ${
            isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isListening ? <MicOff /> : <Mic />}
          {isListening ? 'Transcribing...' : 'Activate Microphone'}
        </button>
      </div>
    </div>
  );
};

export default AuditoryOverlay;
