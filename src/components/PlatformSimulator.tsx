
import React, { useState } from 'react';
import { PlatformType } from '../types'; // Removed 'type' so it can be used in logic
import type { Message } from '../types';   // Kept 'type' for the interfaceimport { Send, Plus, Paperclip, Smile } from 'lucide-react';
import { Send, Plus, Paperclip, Smile } from 'lucide-react';

interface PlatformSimulatorProps {
  platform: PlatformType;
  onTextSelect: (text: string) => void;
}

const PlatformSimulator: React.FC<PlatformSimulatorProps> = ({ platform, onTextSelect }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'Alice', text: 'Hey, did you see the news about the new accessibility laws?', timestamp: '10:00 AM', isMe: false },
    { id: '2', sender: 'Me', text: 'Not yet! Send me the link.', timestamp: '10:01 AM', isMe: true },
    { id: '3', sender: 'Alice', text: 'Singapore is introducing new standards for all digital services by 2026. It is a long document but quite interesting.', timestamp: '10:02 AM', isMe: false },
  ]);
  const [inputValue, setInputValue] = useState('');

  const newsArticle = {
    title: "Global Tech Summit 2025: Accessibility at the Forefront",
    content: "The annual Global Tech Summit convened today in Singapore, bringing together thousands of engineers and designers to discuss the future of inclusive technology. Keynote speakers highlighted that 'accessibility is not a feature, but a fundamental human right.' The summit unveiled new AI-driven tools that can translate spoken language into sign language in real-time, bridging the gap for the auditory impaired community. Furthermore, advancements in neural-link interfaces are promising to revolutionize how individuals with motor impairments interact with complex operating systems."
  };

  const handleSelect = () => {
    const selection = window.getSelection();
    if (selection && selection.toString()) {
      onTextSelect(selection.toString());
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'Me',
      text: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true
    };

    setMessages([...messages, newMessage]);
    setInputValue('');
  };

  if (platform === PlatformType.WHATSAPP || platform === PlatformType.TELEGRAM) {
    const isWA = platform === PlatformType.WHATSAPP;
    return (
      <div className={`flex flex-col h-full ${isWA ? 'bg-[#e5ddd5]' : 'bg-[#7695ff]'}`} onMouseUp={handleSelect}>
        {/* Header */}
        <div className={`p-4 flex items-center gap-4 shadow-md z-10 ${isWA ? 'bg-[#075e54] text-white' : 'bg-[#2481cc] text-white'}`}>
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold">A</div>
          <div>
            <h2 className="font-bold text-md leading-none">Alice</h2>
            <p className="text-xs opacity-70 mt-1">online</p>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.isMe ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[80%] p-3 rounded-xl shadow-sm relative group select-text ${
                  m.isMe ? (isWA ? 'bg-[#dcf8c6]' : 'bg-[#effdde]') : 'bg-white'
                }`}
              >
                {!m.isMe && <p className="text-[10px] font-bold text-gray-500 mb-1">{m.sender}</p>}
                <p className="text-sm leading-relaxed">{m.text}</p>
                <p className="text-[9px] text-gray-400 text-right mt-1">{m.timestamp}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input Bar */}
        <form onSubmit={handleSendMessage} className={`p-3 flex items-center gap-3 border-t ${isWA ? 'bg-[#f0f2f5]' : 'bg-white'}`}>
          {isWA ? (
             <>
               <Smile className="text-gray-500 cursor-pointer" />
               <Paperclip className="text-gray-500 cursor-pointer" />
             </>
          ) : (
             <Plus className="text-blue-500 cursor-pointer" />
          )}
          
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type a message..."
            className={`flex-1 px-4 py-2 rounded-full outline-none text-sm ${isWA ? 'bg-white' : 'bg-gray-100'}`}
          />
          
          <button type="submit" className={`p-2 rounded-full transition-colors ${isWA ? 'text-[#075e54]' : 'bg-[#2481cc] text-white shadow-lg hover:scale-110 active:scale-95'}`}>
            <Send size={20} />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-white h-full overflow-y-auto p-8 font-serif" onMouseUp={handleSelect}>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-6 text-gray-900 border-b pb-4">{newsArticle.title}</h1>
        <div className="flex flex-col text-lg leading-relaxed text-gray-800 space-y-6">
           <p className="first-letter:text-5xl first-letter:font-bold first-letter:mr-2 first-letter:float-left">
             {newsArticle.content}
           </p>
           <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 italic text-sm text-gray-600">
             Highlight text anywhere on this page to trigger the accessibility assist tool.
           </div>
           <img 
            src="https://picsum.photos/seed/tech/800/400" 
            alt="Tech Summit" 
            className="rounded-2xl shadow-xl w-full object-cover h-64"
           />
           <p>
             Experts suggest that within the next decade, the barrier between digital interfaces and physical human intent will virtually disappear, creating a truly seamless experience for all users regardless of their physical or cognitive capabilities.
           </p>
        </div>
      </div>
    </div>
  );
};

export default PlatformSimulator;
