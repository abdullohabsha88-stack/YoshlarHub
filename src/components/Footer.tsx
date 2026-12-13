import React from 'react';
import { Globe, LogIn, MapPin, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UZBEKISTAN_REGIONS } from '../data/seedData';

export function Footer() {
  const { state, needsOnboarding, isAdminUser, navigate, openAuthModal, updateSettings } = useApp();
  const isAuthenticated = Boolean(state.currentUser) && !needsOnboarding;

  if (isAuthenticated) {
    return (
      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-[#0B1630]/60 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-display font-semibold text-[#0B1630] dark:text-white">YoshlarHub</span>
            <button type="button" onClick={() => navigate('about')} className="hover:text-[#0B1630] dark:hover:text-white cursor-pointer">
              Xavfsizlik qoidalari
            </button>
            <button type="button" onClick={() => navigate('dashboard')} className="hover:text-[#0B1630] dark:hover:text-white cursor-pointer">
              Shaxsiy kabinet
            </button>
            {isAdminUser && (
              <button type="button" onClick={() => navigate('admin')} className="hover:text-[#0B1630] dark:hover:text-white cursor-pointer">
                Admin markazi
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>Bulutli hisob faol · Namuna katalogi + shaxsiy yozuvlar</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[#0B1630] dark:bg-[#050A17] text-slate-300 border-t border-slate-800 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="font-display text-xl font-bold text-white">YoshlarHub</div>
          <p className="text-sm leading-relaxed text-slate-400">
            Yoshlik — imkoniyat. G‘oya — kelajak. YoshlarHub — sening imkoniyatlar maydoning.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            Dastlabki hudud: Andijon viloyati. Arxitektura O‘zbekistonning barcha viloyatlari uchun moslashuvchan tarzda qurilgan.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Platforma bo‘limlari</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="#imkoniyatlar" className="hover:text-white transition-colors">
                Ichki ekotizim imkoniyatlari
              </a>
            </li>
            <li>
              <a href="#qanday-ishlaydi" className="hover:text-white transition-colors">
                Qanday ishlaydi?
              </a>
            </li>
            <li>
              <a href="#xavfsizlik" className="hover:text-white transition-colors">
                Yoshlar xavfsizligi standarti
              </a>
            </li>
            <li>
              <a href="#hamkorlar" className="hover:text-white transition-colors">
                Hamkorlar modeli (Namuna)
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Hisobga kirish</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Startaplar bozori, vakansiyalar, CV Builder, grantlar va mentorlar bo‘limlari tizimga kirgandan so‘ng ochiladi.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Google hisob bilan kirish</span>
          </button>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-white">Hudud va til</h3>
          <div className="space-y-2">
            <label htmlFor="footer-region" className="flex items-center gap-1.5 text-xs text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-teal-400" />
              <span>Faol hudud</span>
            </label>
            <select
              id="footer-region"
              value={state.settings.activeRegion}
              onChange={(e) => updateSettings({ activeRegion: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg px-3 py-2"
            >
              {UZBEKISTAN_REGIONS.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="footer-lang" className="flex items-center gap-1.5 text-xs text-slate-400">
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              <span>Interfeys tili</span>
            </label>
            <select
              id="footer-lang"
              value={state.settings.language}
              onChange={(e) => updateSettings({ language: e.target.value as 'uz' | 'ru' | 'en' })}
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg px-3 py-2"
            >
              <option value="uz">O‘zbekcha (Lotin)</option>
              <option value="ru" disabled>
                Русский (Keyingi bosqichda)
              </option>
              <option value="en" disabled>
                English (Keyingi bosqichda)
              </option>
            </select>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-teal-400 shrink-0" />
            <span>
              Tashqi tanishtiruv sahifasi — barcha demo raqamlar va hamkorlar namuna sifatida ko‘rsatilgan.
            </span>
          </div>
          <div>© 2026 YoshlarHub. Barcha huquqlar himoyalangan.</div>
        </div>
      </div>
    </footer>
  );
}
