import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Loader2, Moon, Sun, History, Building2, UploadCloud } from 'lucide-react';
import { findCeo, CeoData } from './lib/gemini';
import { getHistory, saveHistory, SearchHistoryItem, getTheme, saveTheme } from './lib/storage';
import { ResultCard } from './components/ResultCard';
import { HistorySidebar } from './components/HistorySidebar';
import { BulkUpload } from './components/BulkUpload';

export default function App() {
  const [activeTab, setActiveTab] = useState<'search' | 'bulk'>('search');
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<CeoData | null>(null);
  const [history, setHistoryState] = useState<SearchHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    setHistoryState(getHistory());
    const initialTheme = getTheme();
    setThemeState(initialTheme);
    if (initialTheme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setThemeState(newTheme);
    saveTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    setQuery(searchQuery);
    setIsSearching(true);
    setResult(null);

    const data = await findCeo(searchQuery);
    setResult(data);
    setIsSearching(false);

    const newItem: SearchHistoryItem = {
      id: Date.now().toString(),
      query: searchQuery,
      timestamp: Date.now(),
      result: data
    };

    const newHistory = [newItem, ...history.filter(h => h.query.toLowerCase() !== searchQuery.toLowerCase())].slice(0, 20);
    setHistoryState(newHistory);
    saveHistory(newHistory);
  };

  const clearHistory = () => {
    setHistoryState([]);
    saveHistory([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Header */}
      <header className="fixed top-0 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">Korex-CEO-Finder</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Search History"
            >
              <History className="w-5 h-5" />
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen flex flex-col">
        
        {/* Tab Switcher */}
        <div className="flex justify-center mb-10">
          <div className="bg-white dark:bg-slate-900 p-1 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 inline-flex">
            <button
              onClick={() => setActiveTab('search')}
              className={`px-6 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center ${
                activeTab === 'search'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Search className="w-4 h-4 mr-2" />
              Single Search
            </button>
            <button
              onClick={() => setActiveTab('bulk')}
              className={`px-6 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center ${
                activeTab === 'bulk'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <UploadCloud className="w-4 h-4 mr-2" />
              Bulk Upload
            </button>
          </div>
        </div>

        {activeTab === 'search' ? (
          <div className="flex-1 flex flex-col items-center justify-start max-w-3xl mx-auto w-full pt-8">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-10 w-full"
            >
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 text-slate-900 dark:text-white">
                Find the leader behind <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                  any great company.
                </span>
              </h1>
              <p className="text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                Enter a company name to instantly discover their Chief Executive Officer, industry details, and contact information.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="w-full max-w-2xl relative"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSearch(query);
                }}
                className="relative flex items-center"
              >
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Apple, Microsoft, Stripe..."
                  className="block w-full pl-12 pr-32 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:ring-blue-400 dark:focus:border-blue-400 transition-all placeholder-slate-400 dark:placeholder-slate-500"
                  disabled={isSearching}
                />
                <div className="absolute inset-y-0 right-2 flex items-center">
                  <button
                    type="submit"
                    disabled={isSearching || !query.trim()}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 dark:disabled:bg-blue-800 text-white font-medium rounded-xl transition-colors flex items-center"
                  >
                    {isSearching ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Searching
                      </>
                    ) : (
                      'Search'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>

            <div className="w-full mt-8 min-h-[400px]">
              {isSearching && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-20 space-y-4"
                >
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-slate-100 dark:border-slate-800 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">
                    Analyzing business intelligence data...
                  </p>
                </motion.div>
              )}

              {!isSearching && result && (
                <ResultCard data={result} />
              )}
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full pt-8"
          >
            <BulkUpload />
          </motion.div>
        )}
      </main>

      <HistorySidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={(q) => {
          setActiveTab('search');
          handleSearch(q);
        }}
        onClear={clearHistory}
      />
    </div>
  );
}

