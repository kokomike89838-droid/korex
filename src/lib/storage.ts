export interface SearchHistoryItem {
  id: string;
  query: string;
  timestamp: number;
  result?: any;
}

export const getHistory = (): SearchHistoryItem[] => {
  try {
    const stored = localStorage.getItem('ceo_search_history');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to parse history', e);
  }
  return [];
};

export const saveHistory = (history: SearchHistoryItem[]) => {
  try {
    localStorage.setItem('ceo_search_history', JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history', e);
  }
};

export const getTheme = (): 'light' | 'dark' => {
  try {
    const stored = localStorage.getItem('ceo_theme');
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch (e) {
    // ignore
  }
  return 'light';
};

export const saveTheme = (theme: 'light' | 'dark') => {
  try {
    localStorage.setItem('ceo_theme', theme);
  } catch (e) {
    // ignore
  }
};
