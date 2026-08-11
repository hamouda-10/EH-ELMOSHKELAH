import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, HistorySession, ChatMessage } from '../types';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  history: HistorySession[];
  saveSession: (session: HistorySession) => void;
  deleteSession: (id: string) => void;
  clearHistory: () => void;
  toggleFavorite: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('language') as Language) || 'ar';
  });

  const [history, setHistory] = useState<HistorySession[]>(() => {
    const saved = localStorage.getItem('history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    // Force dark mode
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('history', JSON.stringify(history));
  }, [history]);

  const saveSession = (session: HistorySession) => {
    setHistory(prev => {
      const existing = prev.findIndex(s => s.id === session.id);
      if (existing >= 0) {
        const newHistory = [...prev];
        newHistory[existing] = session;
        return newHistory;
      }
      return [session, ...prev];
    });
  };

  const deleteSession = (id: string) => {
    setHistory(prev => prev.filter(s => s.id !== id));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('history');
  };

  const toggleFavorite = (id: string) => {
    const target = history.find(s => s.id === id);
    if (!target) return;
    
    const updated = { ...target, isFavorite: !target.isFavorite };
    saveSession(updated);
  };

  return (
    <AppContext.Provider value={{ language, setLanguage, history, saveSession, deleteSession, clearHistory, toggleFavorite }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
