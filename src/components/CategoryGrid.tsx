import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useAppContext } from '../lib/AppContext';
import { translations } from '../lib/translations';
import { categories } from '../data/categories';
import { cn } from '../lib/utils';

export function CategoryGrid({ onSelectCategory, onSearch }: { onSelectCategory: (categoryId: string) => void, onSearch: (text: string) => void }) {
  const { language } = useAppContext();
  const t = translations[language];
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = categories.filter(cat => 
    cat.nameAr.includes(searchQuery) || 
    cat.nameEn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            {t.appTitle}
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            {t.appTagline}
          </p>
          
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto mt-8 relative">
            <div className="relative flex items-center">
              <Search className="absolute left-4 text-gray-400" size={20} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className={cn(
                  "w-full h-14 pl-12 pr-4 bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-[#222] shadow-sm outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all text-gray-900 dark:text-white dark:placeholder-gray-600",
                  language === 'ar' && "pr-12 pl-4"
                )}
              />
              {language === 'ar' && (
                <Search className="absolute right-4 text-gray-400" size={20} />
              )}
            </div>
          </form>
        </div>

        {/* Categories */}
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t.categoriesTitle}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className="flex flex-col items-center justify-center p-4 gap-3 rounded-2xl border border-gray-100 dark:border-[#222] bg-white dark:bg-[#151515] hover:border-blue-500 hover:dark:bg-[#111] hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-[#0a0a0a] text-blue-600 dark:text-gray-300 flex items-center justify-center group-hover:text-blue-500 group-hover:scale-110 transition-transform">
                  <cat.icon size={24} />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200 text-center">
                  {language === 'ar' ? cat.nameAr : cat.nameEn}
                </span>
              </button>
            ))}
          </div>
          {filteredCategories.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              {language === 'ar' ? 'لا توجد فئات مطابقة لبحثك.' : 'No categories match your search.'}
            </p>
          )}
        </div>

      </div>
    </div>
  );
}
