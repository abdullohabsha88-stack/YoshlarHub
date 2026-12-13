import React, { useState } from 'react';
import { LogIn, Menu, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PUBLIC_SECTIONS = [
  { href: '#imkoniyatlar', label: 'Imkoniyatlar' },
  { href: '#qanday-ishlaydi', label: 'Qanday ishlaydi' },
  { href: '#xavfsizlik', label: 'Xavfsizlik' },
  { href: '#hamkorlar', label: 'Hamkorlar' },
];

export function PublicNavbar() {
  const { theme, toggleTheme, openAuthModal } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B1630]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="#0B1630" className="dark:fill-blue-600" />
            <path d="M8 9L14 15L20 9" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 15V21" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="20" cy="19" r="2" fill="#14B8A6" />
          </svg>
          <span className="font-display font-bold text-lg tracking-tight text-[#0B1630] dark:text-white whitespace-nowrap">
            YoshlarHub
          </span>
        </a>

        {/* Zone 2: Concise anchor links */}
        <nav aria-label="Tashqi navigatsiya" className="hidden md:flex items-center gap-6">
          {PUBLIC_SECTIONS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1630] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme toggle + Primary Sign-In action */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Kirish</span>
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-[#0B1630] border-t border-slate-200 dark:border-slate-800 px-4 py-4 space-y-2 shadow-lg">
          <nav className="flex flex-col space-y-1">
            {PUBLIC_SECTIONS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAuthModal('login');
              }}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1630] dark:bg-blue-600 rounded-xl flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Hisob bilan kirish</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
