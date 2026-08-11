import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, useAppContext } from './lib/AppContext';
import { translations } from './lib/translations';
import { CategoryGrid } from './components/CategoryGrid';
import { MessageBubble } from './components/ui/MessageBubble';
import { ChatInput } from './components/ui/ChatInput';
import { useTroubleshootApi } from './lib/useTroubleshootApi';
import { ChatMessage, HistorySession } from './types';
import { categories } from './data/categories';
import { Button } from './components/ui/Button';
import { Menu, X, Settings, ArrowRight, ArrowLeft, History as HistoryIcon, PlusCircle, Trash2, ShieldAlert } from 'lucide-react';
import { cn } from './lib/utils';
import { v4 as uuidv4 } from 'uuid';
import appIcon from './assets/images/app_icon_1786324308094.jpg';

function AppContent() {
  const { language, setLanguage, history, saveSession, deleteSession, clearHistory } = useAppContext();
  const t = translations[language];
  const { sendMessage, isLoading, error } = useTroubleshootApi();

  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  // Handle window resize to auto-close/open sidebar appropriately only initially, 
  // but let user toggle it freely afterwards.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentCategory, setCurrentCategory] = useState<string>('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load session if currentSessionId changes
  useEffect(() => {
    if (currentSessionId) {
      const session = history.find(s => s.id === currentSessionId);
      if (session) {
        setMessages(session.messages);
        setCurrentCategory(session.category);
      }
    } else {
      setMessages([]);
      setCurrentCategory('');
    }
  }, [currentSessionId, history]);

  const handleStartNew = () => {
    setCurrentSessionId(null);
    setMessages([]);
    setCurrentCategory('');
    setIsSidebarOpen(false);
  };

  const handleSelectCategory = (categoryId: string) => {
    setCurrentCategory(categoryId);
    const cat = categories.find(c => c.id === categoryId);
    
    // Automatically start a new session with an initial prompt
    const newSessionId = uuidv4();
    setCurrentSessionId(newSessionId);
    
    const initialMessage = language === 'ar' 
      ? `لدي مشكلة تتعلق بـ (${cat?.nameAr}).`
      : `I have a problem related to (${cat?.nameEn}).`;
    
    handleSendMessage(initialMessage, categoryId, newSessionId, true);
  };

  const handleSendMessage = async (text: string, categoryOverride?: string, sessionIdOverride?: string, isInitial = false) => {
    const activeSessionId = sessionIdOverride || currentSessionId || uuidv4();
    const activeCategory = categoryOverride || currentCategory;
    
    if (!currentSessionId && !sessionIdOverride) {
      setCurrentSessionId(activeSessionId);
      setCurrentCategory(activeCategory);
    }

    const newUserMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      text,
      timestamp: Date.now()
    };

    let updatedMessages = [...messages, newUserMsg];
    if (isInitial) {
       updatedMessages = [newUserMsg];
    }
    setMessages(updatedMessages);

    // Call API
    const response = await sendMessage(text, isInitial ? [] : messages, language, activeCategory);
    
    if (response) {
      const aiMsg: ChatMessage = {
        id: uuidv4(),
        role: 'model',
        text: response.message || '',
        timestamp: Date.now(),
        type: response.type,
        inputType: response.inputType,
        options: response.options,
        confidence: response.confidence,
        likelyCause: response.likelyCause,
        possibleCauses: response.possibleCauses,
        steps: response.steps,
        warnings: response.warnings,
        professionalHelp: response.professionalHelp
      };
      
      const finalMessages = [...updatedMessages, aiMsg];
      setMessages(finalMessages);
      
      // Save session
      const title = finalMessages[0].text.slice(0, 30) + '...';
      saveSession({
        id: activeSessionId,
        title,
        date: Date.now(),
        category: activeCategory,
        messages: finalMessages,
        isFavorite: false
      });
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  return (
    <div className="flex h-screen w-full bg-gray-50 dark:bg-[#050505] overflow-hidden font-sans text-gray-900 dark:text-[#e0e0e0]">
      
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed md:static inset-y-0 w-72 bg-white dark:bg-[#0a0a0a] border-r border-l border-gray-200 dark:border-[#1a1a1a] z-50 flex flex-col transition-transform duration-300",
        language === 'ar' ? (isSidebarOpen ? "right-0" : "-right-full md:right-0") : (isSidebarOpen ? "left-0" : "-left-full md:left-0"),
        language === 'ar' ? "border-l-0 md:border-l border-r" : "border-r-0 md:border-r border-l"
      )}>
        <div className="p-6 border-b border-gray-100 dark:border-[#1a1a1a]">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-gray-200 dark:border-gray-800">
              <img src={appIcon} alt="App Icon" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">{t.appTitle}</h1>
          </div>
          <p className="text-[10px] uppercase tracking-widest text-gray-500">{language === 'ar' ? 'منصة فحص المشكلات الذكية' : 'Smart Diagnostic Platform'}</p>
          <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className={cn("absolute top-4", language === 'ar' ? "left-4" : "right-4")}>
            <X size={20} />
          </Button>
        </div>

        <div className="p-4">
          <button 
            onClick={handleStartNew}
            className="w-full py-2 px-4 text-xs font-medium bg-gray-100 dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-md hover:bg-gray-200 dark:hover:bg-[#1a1a1a] flex items-center justify-center gap-2 transition-colors text-gray-800 dark:text-white"
          >
            <PlusCircle size={14} />
            {t.newInvestigation}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3 px-2">
              <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">{t.historyTitle}</h3>
              {history.length > 0 && (
                <button onClick={clearHistory} className="text-[11px] text-red-500 hover:text-red-600 font-medium">
                  {t.clearAll}
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">{t.noHistory}</p>
            ) : (
              <div className="space-y-2">
                {history.map(session => (
                  <div key={session.id} className={cn(
                    "group flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer",
                    currentSessionId === session.id 
                      ? "bg-blue-50 border-blue-200 dark:bg-[#151515] dark:border-blue-900/30" 
                      : "bg-white border-gray-100 dark:bg-[#0d0d0d] dark:border-[#1a1a1a] opacity-80 hover:opacity-100"
                  )}>
                    <div 
                      className="flex-1 overflow-hidden"
                      onClick={() => { setCurrentSessionId(session.id); setIsSidebarOpen(false); }}
                    >
                      <div className="text-xs text-blue-500 dark:text-blue-400 mb-1">
                        {new Date(session.date).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}
                      </div>
                      <div className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                        {session.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all px-1">
                      <button onClick={(e) => { e.stopPropagation(); deleteSession(session.id); }} className="p-1 text-gray-400 hover:text-red-500">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-[#1a1a1a] space-y-3">
          <div className="flex justify-around pt-2">
            <Button variant="ghost" size="icon" onClick={toggleLanguage} title="Toggle Language">
              <span className="font-bold text-sm">{language === 'ar' ? 'EN' : 'AR'}</span>
            </Button>
          </div>
          
          <div className="pt-4 mt-2 border-t border-gray-200 dark:border-[#222] flex items-center gap-3">
            <div className="flex-1 overflow-hidden">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">{t.programmedBy}</p>
              <p className="text-xs font-bold text-gray-900 dark:text-white truncate">ABDELRAHMAN HAMOUDA</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-gray-50 dark:bg-[#050505] relative">
        {/* Topbar */}
        <header className="h-16 flex items-center px-4 md:px-8 border-b border-gray-200 dark:border-[#1a1a1a] bg-white/80 dark:bg-[#050505]/80 backdrop-blur-md sticky top-0 z-10 shrink-0 justify-between">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(true)} className="mr-2">
                <Menu size={20} />
              </Button>
            )}
            
            <div className="bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-[11px] font-bold border border-blue-200 dark:border-blue-900/30">
              {language === 'ar' ? 'الذكاء الاصطناعي نشط' : 'AI Active'}
            </div>
            
            {currentCategory && (
              <div className="hidden md:block text-sm text-gray-500">
                {language === 'ar' ? 'جلسة تشخيص:' : 'Session:'} <span className="text-gray-900 dark:text-gray-300">
                  {language === 'ar' 
                    ? categories.find(c => c.id === currentCategory)?.nameAr 
                    : categories.find(c => c.id === currentCategory)?.nameEn}
                </span>
              </div>
            )}
          </div>
          
          <div className="flex gap-4 items-center">
            <button onClick={toggleLanguage} className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white text-sm transition-colors hidden md:block">
              {language === 'ar' ? 'English' : 'عربي'}
            </button>
          </div>
        </header>

        {/* Dynamic Body */}
        {messages.length === 0 ? (
          <CategoryGrid 
            onSelectCategory={handleSelectCategory} 
            onSearch={(text) => handleSendMessage(text, 'General', undefined, true)}
          />
        ) : (
          <div className="flex-1 flex flex-col relative overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
              <div className="max-w-3xl mx-auto flex flex-col gap-2 pb-24">
                {messages.map((msg) => (
                  <MessageBubble 
                    key={msg.id} 
                    message={msg} 
                    onOptionSelect={(opt) => handleSendMessage(opt)} 
                  />
                ))}
                
                {isLoading && (
                  <div className="flex gap-4 max-w-2xl mt-4">
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 flex items-center justify-center">
                      <ShieldAlert size={16} color="white" />
                    </div>
                    <div className="bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-[#1a1a1a] px-4 py-2 rounded-full flex items-center gap-3">
                      <span className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-blue-500 dark:bg-blue-400 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-blue-500 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                        <span className="w-1.5 h-1.5 bg-blue-500 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                      </span>
                      <span className="text-xs text-gray-500 font-medium italic">{t.loading}</span>
                    </div>
                  </div>
                )}
                
                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm flex items-center justify-between">
                    <span>{t.error}</span>
                    <Button variant="outline" size="sm" onClick={() => handleSendMessage(messages[messages.length-1].text)}>{t.retry}</Button>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area */}
            <div className="absolute bottom-0 inset-x-0 p-4 md:p-8 bg-gradient-to-t from-gray-50 via-gray-50 dark:from-[#050505] dark:via-[#050505] to-transparent">
              <div className="max-w-3xl mx-auto">
                <ChatInput 
                  onSend={(text) => handleSendMessage(text)} 
                  isLoading={isLoading} 
                  onStop={() => {}}
                />
              </div>
            </div>
          </div>
        )}
      </main>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
