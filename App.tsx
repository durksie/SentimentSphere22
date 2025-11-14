
import React, { useState, useCallback, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import HomePage from './components/HomePage';
import BatchPage from './components/BatchPage';
import VisualizationsPage from './components/VisualizationsPage';
import ExportPage from './components/ExportPage';
import InfoPage from './components/InfoPage';
import { type AnalysisResult } from './types';

// Utility to darken a hex color, used for generating the secondary color
const darkenColor = (hex: string, percent: number): string => {
  try {
    let r = parseInt(hex.substring(1, 3), 16);
    let g = parseInt(hex.substring(3, 5), 16);
    let b = parseInt(hex.substring(5, 7), 16);

    r = Math.floor(r * (1 - percent / 100));
    g = Math.floor(g * (1 - percent / 100));
    b = Math.floor(b * (1 - percent / 100));
    
    const toHex = (c: number) => c.toString(16).padStart(2, '0');

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  } catch (e) {
    return hex; // Return original color if parsing fails
  }
};

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<string>('Home');
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // State for theme colors with localStorage persistence
  const [primaryColor, setPrimaryColor] = useState(() => localStorage.getItem('primaryColor') || '#1e40af');
  const [accentColor, setAccentColor] = useState(() => localStorage.getItem('accentColor') || '#3b82f6');
  
  // State for dark/light mode
  const [mode, setMode] = useState<'light' | 'dark'>(() => (localStorage.getItem('themeMode') as 'light' | 'dark') || 'light');

  // Effect to update CSS variables and localStorage when colors change
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', primaryColor);
    root.style.setProperty('--color-secondary', darkenColor(primaryColor, 5));
    root.style.setProperty('--color-accent', accentColor);
    
    localStorage.setItem('primaryColor', primaryColor);
    localStorage.setItem('accentColor', accentColor);
  }, [primaryColor, accentColor]);
  
  // Effect to toggle dark mode class and save preference
  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('themeMode', mode);
  }, [mode]);


  const addAnalysisResult = useCallback((result: AnalysisResult) => {
    setAnalysisResults([result]);
  }, []);

  const addBatchAnalysisResults = useCallback((results: AnalysisResult[]) => {
    setAnalysisResults(results);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'Home':
        return <HomePage onAnalysisComplete={addAnalysisResult} />;
      case 'Batch':
        return <BatchPage 
                 onBatchAnalysisComplete={addBatchAnalysisResults} 
                 primaryColor={primaryColor}
                 accentColor={accentColor}
                 mode={mode}
               />;
      case 'Visualizations':
        return <VisualizationsPage results={analysisResults} accentColor={accentColor} mode={mode} />;
      case 'Export':
        return <ExportPage results={analysisResults} primaryColor={primaryColor} />;
      case 'Info':
        return <InfoPage />;
      default:
        return <HomePage onAnalysisComplete={addAnalysisResult} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 font-sans">
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen}
        primaryColor={primaryColor}
        setPrimaryColor={setPrimaryColor}
        accentColor={accentColor}
        setAccentColor={setAccentColor}
        mode={mode}
        setMode={setMode}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 lg:justify-end">
           <button onClick={() => setIsSidebarOpen(true)} className="text-gray-500 dark:text-gray-400 focus:outline-none lg:hidden">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
           </button>
           <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">SentimentSphere</h1>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-200 dark:bg-black p-4 sm:p-6 md:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
