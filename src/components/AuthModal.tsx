import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  Cloud,
  GraduationCap,
  Lock,
  Rocket,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

interface RoleOption {
  id: UserRole;
  title: string;
  subtitle: string;
  unlocks: string;
  badge: string;
  accentClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'youth',
    title: 'Yosh / Talaba',
    subtitle: 'Startap yaratish, ish va grant topish',
    unlocks: '9 bosqichli startap ustasi, 3 shablonli CV Builder, vakansiyalar va grant arizalari.',
    badge: 'Ommabop',
    accentClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
    icon: Rocket,
  },
  {
    id: 'minor',
    title: 'O‘quvchi (18 yoshgacha)',
    subtitle: 'Himoyalangan ta’lim va mentorlik',
    unlocks: 'Avtomatik maxfiylik qalqoni, moliyaviy cheklovlar, yoshlar klubi va maktab grantlari.',
    badge: 'Xavfsiz rejim',
    accentClass: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60',
    icon: ShieldCheck,
  },
  {
    id: 'mentor',
    title: 'Ustoz / Mentor',
    subtitle: 'Tajriba ulashish va yo‘l-yo‘riq berish',
    unlocks: 'Mentor kabineti, yosh startaplarga maslahat, Yoshlar klubida amaliy maqolalar chop etish.',
    badge: 'Ekspert',
    accentClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60',
    icon: GraduationCap,
  },
  {
    id: 'employer',
    title: 'Ish beruvchi / Kompaniya',
    subtitle: 'Vakansiya joylash va kadrlar tanlash',
    unlocks: 'Yangi vakansiya e’lon qilish, kelib tushgan nomzod CVlarini ko‘rish va suhbatga chaqirish.',
    badge: 'HR Studio',
    accentClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
    icon: Briefcase,
  },
  {
    id: 'investor',
    title: 'Hamkor / Investor',
    subtitle: 'Istiqbolli startaplarni kashf etish',
    unlocks: 'MVP va ishga tushirilgan loyihalar radari, hamkorlik so‘rovlari va hududiy ko‘rsatkichlar.',
    badge: 'Radar',
    accentClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60',
    icon: TrendingUp,
  },
];

export function AuthModal() {
  const {
    authModalMode,
    openAuthModal,
    signInWithGoogle,
    authBusy,
    authError,
    clearAuthError,
    pendingRole,
    setPendingRole,
  } = useApp();
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (authModalMode) {
      setLocalError('');
    }
  }, [authModalMode]);

  if (!authModalMode) return null;

  const selectedRoleOption =
    ROLE_OPTIONS.find((item) => item.id === pendingRole) ?? ROLE_OPTIONS[0];
  const activeError = localError || authError;

  const handleSelectRole = (role: UserRole) => {
    setPendingRole(role);
    setLocalError('');
    clearAuthError();
  };

  const handleGoogleSignIn = async () => {
    setLocalError('');
    clearAuthError();
    const res = await signInWithGoogle(pendingRole);
    if (!res.ok && res.error) {
      setLocalError(res.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hisob bilan kirish va rol tanlash"
    >
      <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              YoshlarHub ekotizimiga kirish
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1630] dark:text-white">
              O‘z rolingizni tanlang va kiring
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Har bir rol uchun ichki ish maydoni, imkoniyatlar va tezkor amallar alohida moslashtiriladi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal(null)}
            aria-label="Oynani yopish"
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5 Role Selection Cards */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1-qadam · Rolni tanlang
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ROLE_OPTIONS.map((item) => {
              const Icon = item.icon;
              const selected = pendingRole === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectRole(item.id)}
                  aria-pressed={selected}
                  data-role-option={item.id}
                  className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                    selected
                      ? 'border-blue-600 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 ring-2 ring-blue-600/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-[#080F20]/70'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.accentClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-[#0B1630] dark:text-white truncate">
                        {item.title}
                      </span>
                      {selected ? (
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live selected role capability summary */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#080F20] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1">
          <div className="font-semibold text-[#0B1630] dark:text-white">
            Tanlangan kabinet: {selectedRoleOption.title}
          </div>
          <p className="leading-relaxed">{selectedRoleOption.unlocks}</p>
        </div>

        {activeError && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{activeError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={authBusy}
          className="w-full py-3.5 px-4 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-3 cursor-pointer"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.4 0 10.6 0 13s.6 4.6 1.6 6.6l3.7-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.9C3.5 21.4 7.4 24 12 24z"
            />
          </svg>
          <span>
            {authBusy
              ? 'Google hisobi tekshirilmoqda...'
              : `Google bilan kirish — ${selectedRoleOption.title}`}
          </span>
        </button>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-start gap-2">
            <Cloud className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <span>Ma’lumotlar bulutda saqlanadi</span>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <span>18- yoshlar uchun xavfsiz rejim</span>
          </div>
          <div className="flex items-start gap-2">
            <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <span>Google OAuth himoyasi</span>
          </div>
        </div>
      </div>
    </div>
  );
}
