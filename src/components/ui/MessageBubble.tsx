import React, { useState } from 'react';
import { ChatMessage } from '../../types';
import { useAppContext } from '../../lib/AppContext';
import { translations } from '../../lib/translations';
import { Bot, User, AlertTriangle, CheckCircle, Info, ChevronRight, ChevronLeft, Volume2, Square } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './Button';

export const MessageBubble: React.FC<{ message: ChatMessage; onOptionSelect: (option: string) => void }> = ({ message, onOptionSelect }) => {
  const { language } = useAppContext();
  const t = translations[language];
  const isAI = message.role === 'model';
  const [isPlaying, setIsPlaying] = useState(false);

  const handleTTS = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const textToSpeak = message.text + (message.likelyCause ? '. ' + message.likelyCause : '');
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = language === 'ar' ? 'ar-SA' : 'en-US';
    
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className={cn("flex w-full mb-6", isAI ? "justify-start" : "justify-end")}>
      <div className={cn(
        "flex max-w-[90%] md:max-w-[80%] items-start gap-4",
        isAI ? "flex-row" : "flex-row-reverse"
      )}>
        <div className={cn(
          "flex-shrink-0 w-8 h-8 mt-1 rounded-full flex items-center justify-center text-white",
          isAI ? "bg-blue-600" : "bg-gray-700"
        )}>
          {isAI ? <Bot size={16} /> : <User size={16} />}
        </div>
        
        <div className={cn(
          "flex flex-col gap-2 rounded-2xl p-4 relative group",
          isAI 
            ? "bg-white dark:bg-[#0d0d0d] border border-gray-100 dark:border-[#1a1a1a] shadow-sm text-gray-800 dark:text-gray-200 rounded-tr-none" 
            : "bg-blue-600 dark:bg-blue-900/10 border dark:border-blue-900/30 text-white dark:text-blue-50 rounded-tl-none"
        )}>
          
          {isAI && (
            <button 
              onClick={handleTTS}
              className={cn(
                "absolute top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500",
                language === 'ar' ? "left-2" : "right-2",
                isPlaying && "opacity-100 text-blue-500"
              )}
            >
              {isPlaying ? <Square size={16} fill="currentColor" /> : <Volume2 size={16} />}
            </button>
          )}

          <div className={cn("whitespace-pre-wrap text-sm leading-relaxed font-medium", isAI && "mt-1")}>
            {message.text}
          </div>

          {/* Render Result Details if this is a final result */}
          {isAI && message.type === 'result' && (
            <div className="mt-4 flex flex-col gap-4 border-t border-gray-100 dark:border-[#1a1a1a] pt-4">
              {message.likelyCause && (
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-1">
                    <CheckCircle size={16} className="text-green-500" />
                    {t.likelyCause}
                  </h4>
                  <p className="text-sm">{message.likelyCause}</p>
                </div>
              )}
              
              {message.confidence && (
                <div className="text-xs">
                  <span className="font-semibold text-gray-500">{t.confidence}: </span>
                  <span className={cn(
                    "px-2 py-1 rounded-full",
                    message.confidence === 'high' ? "bg-green-100 text-green-800" :
                    message.confidence === 'medium' ? "bg-yellow-100 text-yellow-800" :
                    "bg-red-100 text-red-800"
                  )}>
                    {t[message.confidence] || message.confidence}
                  </span>
                </div>
              )}

              {message.steps && message.steps.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-2">{t.steps}</h4>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    {message.steps.map((step, i) => <li key={i}>{step}</li>)}
                  </ul>
                </div>
              )}

              {message.possibleCauses && message.possibleCauses.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                    <Info size={16} className="text-blue-500" />
                    {t.possibleCauses}
                  </h4>
                  <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400">
                    {message.possibleCauses.map((cause, i) => <li key={i}>{cause}</li>)}
                  </ul>
                </div>
              )}

              {message.warnings && message.warnings.length > 0 && (
                <div className="bg-red-50 dark:bg-red-950/20 p-3 rounded-xl border border-red-100 dark:border-red-900/30">
                  <h4 className="text-xs font-bold text-red-700 dark:text-red-500 mb-1 flex items-center gap-2 uppercase">
                    <AlertTriangle size={16} />
                    {t.warnings}
                  </h4>
                  <ul className="list-disc list-inside text-[11px] text-red-600 dark:text-red-200/80 leading-snug">
                    {message.warnings.map((warn, i) => <li key={i}>{warn}</li>)}
                  </ul>
                </div>
              )}

              {message.professionalHelp && (
                <div className="bg-orange-100 dark:bg-orange-950/20 p-3 rounded-xl border border-orange-200 dark:border-orange-900/30 mt-2">
                  <p className="text-[11px] font-bold text-orange-800 dark:text-orange-500 text-center uppercase tracking-wide">
                    {t.professionalHelp}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Render Input Options if requested */}
          {isAI && message.type === 'question' && message.inputType && message.inputType !== 'none' && message.inputType !== 'text' && (
            <div className="mt-3 flex flex-wrap gap-2">
              {message.inputType === 'yes_no' && (
                <>
                  <button className="px-6 py-2 bg-blue-600 text-white rounded-full text-sm font-bold shadow-lg shadow-blue-900/20 hover:bg-blue-500 transition-all" onClick={() => onOptionSelect(t.yes)}>{t.yes}</button>
                  <button className="px-6 py-2 bg-white dark:bg-[#151515] border border-gray-200 dark:border-[#222] text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium hover:bg-gray-50 dark:hover:bg-[#202020] transition-all" onClick={() => onOptionSelect(t.no)}>{t.no}</button>
                </>
              )}
              {message.inputType === 'multiple_choice' && message.options && message.options.map((opt, i) => (
                <button key={i} className="px-6 py-2 bg-white dark:bg-[#151515] border border-gray-200 dark:border-[#222] text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium hover:bg-gray-50 dark:hover:bg-[#202020] transition-all" onClick={() => onOptionSelect(opt)}>
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
