import React from 'react';
import { BookOpen, BookOpenText, Compass, Headphones, Home } from 'lucide-react';
import { AppView } from '../types';
import { Translations } from '../i18n';

interface BottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  t: Translations;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeView, onNavigate, t }) => {
  const ITEMS: Array<{ id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'surahs', label: t.navQuran, icon: BookOpen },
    { id: 'audio', label: t.navAudio, icon: Headphones },
    { id: 'shatibiyyah', label: t.navShatibiyyah, icon: BookOpenText },
    { id: 'qibla', label: t.navQibla, icon: Compass },
  ];

  const isActive = (id: AppView) => {
    if (id === 'surahs' && activeView === 'reader') return true;
    return activeView === id;
  };

  return (
    <nav
      aria-label="Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/92 backdrop-blur-md border-t border-emerald-100 shadow-[0_-4px_20px_rgba(0,77,20,0.08)] pb-safe"
    >
      <div className="mx-auto max-w-4xl grid grid-cols-5 h-[62px]">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.id);
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 transition active:scale-95 ${
                active ? 'text-[#006B1B]' : 'text-slate-500 hover:text-[#006B1B]'
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                  active ? 'bg-[#dcfce7]' : ''
                }`}
              >
                <Icon className="h-[20px] w-[20px]" />
              </span>
              <span className={`text-[10px] leading-tight whitespace-nowrap ${active ? 'font-extrabold' : 'font-semibold'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
