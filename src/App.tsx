
import React, { useState, useEffect } from 'react';
import { ImpairmentMode, PlatformType } from './types';
import PlatformSimulator from './components/PlatformSimulator';
import VisualOverlay from './components/VisualOverlay';
import AuditoryOverlay from './components/AuditoryOverlay';
import CognitiveOverlay from './components/CognitiveOverlay';
import { summarizeContent } from './services/geminiService';
import { Eye, Ear, Brain, Settings, Info, Home, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<ImpairmentMode>(ImpairmentMode.NONE);
  const [platform, setPlatform] = useState<PlatformType>(PlatformType.WHATSAPP);
  const [selectedText, setSelectedText] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Mock data for summarization since it's a simulator
  const getPlatformContent = () => {
    if (platform === PlatformType.NEWS) {
      return "The annual Global Tech Summit convened today in Singapore, bringing together thousands of engineers and designers to discuss the future of inclusive technology. Keynote speakers highlighted that 'accessibility is not a feature, but a fundamental human right.'";
    }
    return "Chat history between Alice and Me regarding new accessibility laws in Singapore and standards for digital services by 2026.";
  };

  const handleModeSelect = async (newMode: ImpairmentMode) => {
    setMode(newMode);
    setSelectedText(""); 

    if (newMode === ImpairmentMode.VISUAL) {
      setIsSummarizing(true);
      try {
        const content = getPlatformContent();
        const summary = await summarizeContent(content, platform);
        setSelectedText(summary);
      } catch (e) {
        console.error("Failed to summarize", e);
        setSelectedText("I'm sorry, I couldn't summarize the page content right now.");
      } finally {
        setIsSummarizing(false);
      }
    }
  };

  const handleTextSelect = (text: string) => {
    // Manual selection still works if user wants to hear a specific part
    setSelectedText(text);
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-20 bg-gray-900 flex flex-col items-center py-8 gap-10 shadow-2xl z-50">
        <div 
          className="p-3 bg-blue-600 rounded-2xl cursor-pointer hover:scale-110 transition-transform shadow-lg"
          onClick={() => setMode(ImpairmentMode.NONE)}
        >
          <Home className="text-white" size={24} />
        </div>
        
        <nav className="flex flex-col gap-8">
          <button 
            onClick={() => handleModeSelect(ImpairmentMode.VISUAL)}
            className={`p-4 rounded-2xl transition-all ${mode === ImpairmentMode.VISUAL ? 'bg-orange-500 text-white shadow-xl scale-110' : 'text-gray-400 hover:text-white'}`}
            title="Visual Mode"
          >
            <Eye size={28} />
          </button>
          <button 
            onClick={() => handleModeSelect(ImpairmentMode.AUDITORY)}
            className={`p-4 rounded-2xl transition-all ${mode === ImpairmentMode.AUDITORY ? 'bg-blue-500 text-white shadow-xl scale-110' : 'text-gray-400 hover:text-white'}`}
            title="Auditory Mode"
          >
            <Ear size={28} />
          </button>
          <button 
            onClick={() => handleModeSelect(ImpairmentMode.COGNITIVE)}
            className={`p-4 rounded-2xl transition-all ${mode === ImpairmentMode.COGNITIVE ? 'bg-purple-500 text-white shadow-xl scale-110' : 'text-gray-400 hover:text-white'}`}
            title="Cognitive Mode"
          >
            <Brain size={28} />
          </button>
        </nav>

        <div className="mt-auto flex flex-col gap-6">
          <Settings className="text-gray-600 hover:text-white cursor-pointer transition-colors" />
          <Info className="text-gray-600 hover:text-white cursor-pointer transition-colors" />
        </div>
      </aside>

      {/* Simulator Area */}
      <main className="flex-1 relative overflow-hidden bg-white shadow-inner">
        {/* Header/Platform Switcher */}
        <div className="absolute top-4 left-4 z-40 flex gap-2 bg-white/90 backdrop-blur p-1.5 rounded-2xl shadow-xl border border-gray-100">
          <button 
            onClick={() => setPlatform(PlatformType.WHATSAPP)}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all ${platform === PlatformType.WHATSAPP ? 'bg-[#25D366] text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            WhatsApp
          </button>
          <button 
            onClick={() => setPlatform(PlatformType.TELEGRAM)}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all ${platform === PlatformType.TELEGRAM ? 'bg-[#0088cc] text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            Telegram
          </button>
          <button 
            onClick={() => setPlatform(PlatformType.NEWS)}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all ${platform === PlatformType.NEWS ? 'bg-gray-800 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            News Site
          </button>
        </div>

        <PlatformSimulator platform={platform} onTextSelect={handleTextSelect} />

        {/* Guidance Toast */}
        {!selectedText && !isSummarizing && mode !== ImpairmentMode.NONE && (
           <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-white/95 px-8 py-4 rounded-full shadow-2xl border border-blue-200 flex items-center gap-4 animate-bounce z-40">
              <div className="w-4 h-4 bg-blue-500 rounded-full animate-ping" />
              <p className="text-sm font-black text-blue-900 uppercase tracking-tight">Select text to activate Assistive Mode</p>
           </div>
        )}

        {/* Floating Assistive UI */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-10 z-[60]">
          <div className="pointer-events-auto w-full max-w-lg flex justify-center">
            {isSummarizing && (
              <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 shadow-2xl flex flex-col items-center gap-4 border-t-8 border-orange-500">
                <Loader2 className="animate-spin text-orange-500" size={48} />
                <p className="text-xl font-black text-orange-700 uppercase">Analyzing Page Content...</p>
              </div>
            )}
            {mode === ImpairmentMode.VISUAL && selectedText && !isSummarizing && <VisualOverlay text={selectedText} />}
            {mode === ImpairmentMode.AUDITORY && selectedText && <AuditoryOverlay text={selectedText} />}
            {mode === ImpairmentMode.COGNITIVE && selectedText && <CognitiveOverlay text={selectedText} />}
          </div>
        </div>

        {/* Onboarding Screen */}
        {mode === ImpairmentMode.NONE && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-[100] flex flex-col items-center justify-center p-8">
            <div className="max-w-4xl text-center">
              <div className="inline-block bg-blue-100 text-blue-700 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4">
                Accessible Singapore Project
              </div>
              <h2 className="text-7xl font-black text-gray-900 mb-6 tracking-tighter">Impairments <span className="text-blue-600">Assist</span></h2>
              <p className="text-xl text-gray-500 mb-16 max-w-2xl mx-auto">Bridging the digital gap with adaptive AI. Select your interaction profile to launch the assistive overlay.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <button 
                  onClick={() => handleModeSelect(ImpairmentMode.VISUAL)}
                  className="group p-10 bg-white border-4 border-gray-50 hover:border-orange-500 rounded-[3rem] transition-all hover:scale-105 shadow-2xl flex flex-col items-center gap-6"
                >
                  <div className="p-8 bg-orange-50 text-orange-600 rounded-[2rem] group-hover:bg-orange-500 group-hover:text-white transition-all shadow-sm">
                    <Eye size={56} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black mb-2">Visual</h3>
                    <p className="text-sm text-gray-400">Auto-Summarize & Read Page</p>
                  </div>
                </button>

                <button 
                  onClick={() => handleModeSelect(ImpairmentMode.AUDITORY)}
                  className="group p-10 bg-white border-4 border-gray-50 hover:border-blue-500 rounded-[3rem] transition-all hover:scale-105 shadow-2xl flex flex-col items-center gap-6"
                >
                  <div className="p-8 bg-blue-50 text-blue-600 rounded-[2rem] group-hover:bg-blue-500 group-hover:text-white transition-all shadow-sm">
                    <Ear size={56} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black mb-2">Auditory</h3>
                    <p className="text-sm text-gray-400">SGSL Humanoid Avatar</p>
                  </div>
                </button>

                <button 
                  onClick={() => handleModeSelect(ImpairmentMode.COGNITIVE)}
                  className="group p-10 bg-white border-4 border-gray-50 hover:border-purple-500 rounded-[3rem] transition-all hover:scale-105 shadow-2xl flex flex-col items-center gap-6"
                >
                  <div className="p-8 bg-purple-50 text-purple-600 rounded-[2rem] group-hover:bg-purple-500 group-hover:text-white transition-all shadow-sm">
                    <Brain size={56} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black mb-2">Cognitive</h3>
                    <p className="text-sm text-gray-400">AI Focus & Simplification</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;