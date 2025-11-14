
import React from 'react';
import { HomeIcon, ChartBarIcon, TableIcon, DocumentTextIcon, InformationCircleIcon, XMarkIcon, CogIcon, SunIcon, MoonIcon } from './common/icons';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  primaryColor: string;
  setPrimaryColor: (color: string) => void;
  accentColor: string;
  setAccentColor: (color: string) => void;
  mode: 'light' | 'dark';
  setMode: (mode: 'light' | 'dark') => void;
}

const navItems = [
  { name: 'Home', icon: HomeIcon },
  { name: 'Batch', icon: TableIcon },
  { name: 'Visualizations', icon: ChartBarIcon },
  { name: 'Export', icon: DocumentTextIcon },
  { name: 'Info', icon: InformationCircleIcon },
];

export const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, isOpen, setIsOpen, primaryColor, setPrimaryColor, accentColor, setAccentColor, mode, setMode }) => {
  
  const handleNavigation = (page: string) => {
    setActivePage(page);
    if(window.innerWidth < 1024) { // Close sidebar on mobile after navigation
      setIsOpen(false);
    }
  };
  
  const handleModeToggle = () => {
    setMode(mode === 'light' ? 'dark' : 'light');
  };

  return (
    <>
      <div className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${isOpen ? 'block' : 'hidden'}`} onClick={() => setIsOpen(false)}></div>
      <div className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-primary text-white transition-transform duration-300 ease-in-out lg:static lg:inset-auto lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
        <div className="flex items-center justify-between p-4 border-b border-white border-opacity-20">
          <h2 className="text-2xl font-semibold">SentimentSphere</h2>
           <button onClick={() => setIsOpen(false)} className="text-white lg:hidden">
              <XMarkIcon className="w-6 h-6" />
           </button>
        </div>
        <nav className="mt-5 flex-1">
          {navItems.map((item) => (
            <a
              key={item.name}
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleNavigation(item.name);
              }}
              className={`flex items-center px-4 py-3 mt-1 transition-colors duration-200 transform ${
                activePage === item.name
                  ? 'bg-secondary text-white'
                  : 'text-white opacity-80 hover:bg-accent hover:text-white hover:opacity-100'
              }`}
            >
              <item.icon className="w-6 h-6" />
              <span className="mx-4 font-medium">{item.name}</span>
            </a>
          ))}
        </nav>
        <div className="p-4 border-t border-white border-opacity-20">
          <h3 className="flex items-center text-lg font-semibold text-white opacity-90">
            <CogIcon className="w-6 h-6 mr-3" />
            Customize
          </h3>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="primaryColor" className="block text-sm font-medium text-white opacity-80">Primary Color</label>
              <input 
                type="color" 
                id="primaryColor"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-full h-8 mt-1 p-0 border-none rounded cursor-pointer"
              />
            </div>
            <div>
              <label htmlFor="accentColor" className="block text-sm font-medium text-white opacity-80">Accent Color</label>
              <input 
                type="color"
                id="accentColor"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-full h-8 mt-1 p-0 border-none rounded cursor-pointer"
              />
            </div>
            <div>
                <label className="block text-sm font-medium text-white opacity-80">Mode</label>
                <div className="mt-2 flex items-center justify-between bg-secondary p-1 rounded-full">
                    <button onClick={handleModeToggle} disabled={mode === 'light'} className={`w-1/2 flex justify-center items-center p-1 rounded-full text-sm transition ${mode === 'light' ? 'bg-accent text-white' : 'text-white/70'}`}>
                        <SunIcon className="w-5 h-5 mr-1" /> Light
                    </button>
                    <button onClick={handleModeToggle} disabled={mode === 'dark'} className={`w-1/2 flex justify-center items-center p-1 rounded-full text-sm transition ${mode === 'dark' ? 'bg-accent text-white' : 'text-white/70'}`}>
                        <MoonIcon className="w-5 h-5 mr-1" /> Dark
                    </button>
                </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
