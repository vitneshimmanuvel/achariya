
import React from 'react';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeRole: UserRole;
  setRole: (role: UserRole) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  theme?: 'light' | 'dark';
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeRole, 
  setRole, 
  activeTab, 
  onTabChange, 
  theme = 'light' 
}) => {
  const navItems = [
    { id: 'home', icon: 'fa-home', label: 'Home' },
    { id: 'tracking', icon: 'fa-map-marked-alt', label: 'Tracking' },
    { id: 'alerts', icon: 'fa-bell', label: 'Alerts' },
    { id: 'profile', icon: 'fa-user-circle', label: 'Profile' },
  ];

  return (
    <div className={`flex flex-col h-screen max-w-md mx-auto shadow-2xl relative overflow-hidden transition-colors duration-500 ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}`}>
      {/* Header */}
      <header className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-blue-600'} text-white p-5 flex justify-between items-center shadow-lg z-20 transition-colors`}>
        <div className="flex items-center gap-2">
          <div className="bg-white p-2 rounded-xl shadow-md">
            <i className={`fas fa-bus ${theme === 'dark' ? 'text-slate-800' : 'text-blue-600'} text-lg`}></i>
          </div>
          <h1 className="font-black text-xl tracking-tight">Achariya</h1>
        </div>
        <div className={`flex gap-1 ${theme === 'dark' ? 'bg-slate-700' : 'bg-blue-700/50'} backdrop-blur-md p-1.5 rounded-full border border-white/10`}>
          {(['PARENT', 'DRIVER', 'ADMIN'] as UserRole[]).map(r => (
            <button 
              key={r}
              onClick={() => setRole(r)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 text-xs font-black ${activeRole === r ? 'bg-white text-blue-600 shadow-xl scale-110' : 'text-blue-100'}`}
            >
              {r[0]}
            </button>
          ))}
        </div>
      </header>

      {/* Main Screen Content */}
      <main className={`flex-1 relative overflow-hidden transition-colors ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
        <div className="h-full w-full">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className={`${theme === 'dark' ? 'bg-slate-800/95 border-slate-700' : 'bg-white/95 border-slate-100'} backdrop-blur-xl border-t px-6 py-4 flex justify-around items-center z-30 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] transition-colors`}>
        {navItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center gap-1.5 transition-all duration-300 active:scale-90 relative ${isActive ? (theme === 'dark' ? 'text-blue-400' : 'text-blue-600') : 'text-slate-400'}`}
            >
              <div className={`text-2xl transition-all duration-500 ${isActive ? 'transform -translate-y-1' : ''}`}>
                <i className={`fas ${item.icon}`}></i>
              </div>
              <span className={`text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                {item.label}
              </span>
              {isActive && (
                <div className={`absolute -bottom-1.5 w-1 h-1 rounded-full ${theme === 'dark' ? 'bg-blue-400' : 'bg-blue-600'} animate-pop-in`}></div>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
