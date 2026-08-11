import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Square } from 'lucide-react';
import { Button } from './Button';
import { useAppContext } from '../../lib/AppContext';
import { translations } from '../../lib/translations';
import { cn } from '../../lib/utils';

export function ChatInput({ onSend, isLoading, onStop }: { onSend: (text: string) => void, isLoading: boolean, onStop?: () => void }) {
  const [text, setText] = useState('');
  const { language } = useAppContext();
  const t = translations[language];
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onSend(text.trim());
      setText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const [isListening, setIsListening] = useState(false);

  const handleMicClick = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert(language === 'ar' ? 'متصفحك لا يدعم التعرف على الصوت.' : 'Your browser does not support speech recognition.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'ar' ? 'ar-EG' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setText(prev => prev ? prev + ' ' + transcript : transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <div className="relative flex items-center bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-[#222] shadow-sm dark:shadow-2xl overflow-hidden focus-within:ring-1 focus-within:ring-blue-600 focus-within:border-blue-600 transition-all group">
        <Button 
          type="button" 
          variant="ghost" 
          size="icon" 
          className={cn("text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 ml-1 mr-1 transition-colors", isListening && "text-red-500 animate-pulse")}
          onClick={handleMicClick}
          disabled={isLoading || isListening}
        >
          <Mic size={20} />
        </Button>
        
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t.typeMessage}
          disabled={isLoading}
          className="flex-1 max-h-32 min-h-[56px] py-4 bg-transparent border-none outline-none resize-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 disabled:opacity-50"
          rows={1}
        />

        <div className="mx-2 flex items-center">
          {isLoading ? (
            <Button type="button" size="icon" variant="danger" onClick={onStop} className="rounded-xl h-10 w-10">
              <Square size={18} fill="currentColor" />
            </Button>
          ) : (
            <Button type="submit" size="icon" variant="default" disabled={!text.trim()} className="rounded-xl h-10 w-10 bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/40">
              <Send size={18} className={language === 'ar' ? "rotate-180" : ""} />
            </Button>
          )}
        </div>
      </div>
      <p className="text-center text-[10px] text-gray-500 mt-4 uppercase tracking-[0.2em]">{language === 'ar' ? 'نظام تشخيص مدعوم بمحرك Gemini' : 'DIAGNOSTIC SYSTEM POWERED BY GEMINI'}</p>
    </form>
  );
}
