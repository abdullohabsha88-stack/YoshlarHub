import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Rocket,
  Search,
  Shield,
  ShieldCheck,
  Sun,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageRoute, UserRole } from '../types';

interface NavLinkItem {
  route: PageRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ALL_PRIMARY_NAV: Record<string, NavLinkItem> = {
  workspace: { route: 'workspace', label: 'Ekotizim markazi', icon: LayoutDashboard },
  startups: { route: 'startups', label: 'Startaplar bozori', icon: Rocket },
  jobs: { route: 'jobs', label: 'Ish va CV Builder', icon: Briefcase },
  grants: { route: 'grants', label: 'Grantlar va tanlovlar', icon: Award },
  mentors: { route: 'mentors', label: 'Mentorlar', icon: GraduationCap },
  club: { route: 'club', label: 'Yoshlar klubi', icon: BookOpen },
  search: { route: 'search', label: 'Global qidiruv', icon: Search },
};

const ROLE_NAV_ORDER: Record<UserRole, string[]> = {
  youth: ['workspace', 'startups', 'jobs', 'grants', 'mentors', 'club', 'search'],
  minor: ['workspace', 'club', 'grants', 'mentors', 'jobs', 'startups', 'search'],
  mentor: ['workspace', 'mentors', 'club', 'startups', 'grants', 'jobs', 'search'],
  employer: ['workspace', 'jobs', 'startups', 'mentors', 'grants', 'club', 'search'],
  investor: ['workspace', 'startups', 'grants', 'jobs', 'mentors', 'club', 'search'],
  admin: ['workspace', 'startups', 'jobs', 'grants', 'mentors', 'club', 'search'],
};

const SECONDARY_NAV: NavLinkItem[] = [
  { route: 'dashboard', label: 'Shaxsiy kabinet', icon: User },
  { route: 'about', label: 'Xavfsizlik va qoidalar', icon: Shield },
];

const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'Ekotizim markazi',
  workspace: 'Ekotizim markazi',
  startups: 'Startaplar bozori',
  jobs: 'Ish, amaliyot va CV Builder',
  grants: 'Grantlar va tanlovlar',
  mentors: 'Ustoz va mentorlar',
  club: 'Yoshlar qiziqishlar klubi',
  about: 'Xavfsizlik qoidalari va platforma haqida',
  dashboard: 'Shaxsiy kabinet',
  admin: 'Admin boshqaruv markazi',
  search: 'Global qidiruv',
  'not-found': 'Sahifa topilmadi',
};

const ROLE_META: Record<
  UserRole,
  {
    label: string;
    workspaceSubtitle: string;
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  youth: {
    label: 'Yosh / Talaba',
    workspaceSubtitle: 'Yoshlar kabineti',
    badgeClass: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    icon: Rocket,
  },
  minor: {
    label: 'O‘quvchi (18- Himoyalangan)',
    workspaceSubtitle: 'Xavfsiz o‘quvchi maydoni',
    badgeClass: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    icon: ShieldCheck,
  },
  mentor: {
    label: 'Ustoz / Mentor',
    workspaceSubtitle: 'Mentor eksperti kabineti',
    badgeClass: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    icon: GraduationCap,
  },
  employer: {
    label: 'Ish beruvchi / Kompaniya',
    workspaceSubtitle: 'HR va vakansiyalar studiyasi',
    badgeClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: Briefcase,
  },
  investor: {
    label: 'Hamkor / Investor',
    workspaceSubtitle: 'Investor va hamkorlik radari',
    badgeClass: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    icon: TrendingUp,
  },
  admin: {
    label: 'Administrator',
    workspaceSubtitle: 'Tizim boshqaruv markazi',
    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700',
    icon: ShieldCheck,
  },
};

export function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const {
    state,
    theme,
    route,
    isAdminUser,
    navigate,
    toggleTheme,
    setCommandPaletteOpen,
    markNotificationsRead,
    markNotificationRead,
    switchRole,
    logout,
  } = useApp();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const user = state.currentUser;
  const activeRole: UserRole = user?.isMinor ? 'minor' : user?.role ?? 'youth';
  const roleMeta = ROLE_META[activeRole] ?? ROLE_META.youth;
  const RoleIcon = roleMeta.icon;
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const primaryNav = (ROLE_NAV_ORDER[activeRole] ?? ROLE_NAV_ORDER.youth).map((key) => {
    const base = ALL_PRIMARY_NAV[key];
    if (key === 'jobs' && activeRole === 'employer') {
      return { ...base, label: 'Vakansiyalar va nomzodlar' };
    }
    if (key === 'startups' && activeRole === 'investor') {
      return { ...base, label: 'Startaplar radari' };
    }
    if (key === 'mentors' && activeRole === 'mentor') {
      return { ...base, label: 'Mentorlar tarmog‘i' };
    }
    return base;
  });

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  const handleNav = (target: PageRoute, itemId: string | null = null) => {
    setMobileDrawerOpen(false);
    setNotifOpen(false);
    navigate(target, itemId);
  };

  const initials = (user?.name ?? 'YH')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-[#0B1630] border-r border-slate-200 dark:border-slate-800">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => handleNav('workspace')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md cursor-pointer"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="#0B1630" className="dark:fill-blue-600" />
            <path d="M8 9L14 15L20 9" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 15V21" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="20" cy="19" r="2" fill="#14B8A6" />
          </svg>
          <div>
            <div className="font-display font-bold text-base tracking-tight text-[#0B1630] dark:text-white leading-none">
              YoshlarHub
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[140px]">
              {roleMeta.workspaceSubtitle}
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          aria-label="Menyuni yopish"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Active Role Badge */}
      <div className="px-3 pt-3 shrink-0">
        <div className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${roleMeta.badgeClass}`}>
          <RoleIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{roleMeta.label}</span>
        </div>
      </div>

      {/* Navigation groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Asosiy bo‘limlar
          </div>
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = route === item.route || (item.route === 'workspace' && route === 'home');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-[#0B1630] dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Kabinet va nazorat
          </div>
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-[#0B1630] dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {isAdminUser && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                route === 'admin'
                  ? 'bg-teal-600 text-white font-semibold'
                  : 'text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/40 hover:bg-teal-100 dark:hover:bg-teal-900/50'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">Admin markazi</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom user profile card, quick role switcher & sign out */}
      {user && (
        <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5 shrink-0">
          {!user.isMinor && user.age >= 18 && (
            <div className="space-y-1">
              <label
                htmlFor="sidebar-role-switcher"
                className="block px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500"
              >
                Ish maydoni roli
              </label>
              <select
                id="sidebar-role-switcher"
                value={activeRole}
                onChange={(e) => void switchRole(e.target.value as UserRole)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#080F20] text-xs font-medium text-[#0B1630] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="youth">Yosh / Talaba</option>
                <option value="mentor">Ustoz / Mentor</option>
                <option value="employer">Ish beruvchi / Kompaniya</option>
                <option value="investor">Hamkor / Investor</option>
                {isAdminUser && <option value="admin">Administrator</option>}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left cursor-pointer"
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#0B1630] dark:bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-[#0B1630] dark:text-white truncate">
                {user.name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.region}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => void logout()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300 hover:border-rose-200 dark:hover:border-rose-900 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Hisobdan chiqish</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8FC] dark:bg-[#080F20] text-[#0B1630] dark:text-slate-100 transition-colors duration-200">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Workspace Context Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0B1630]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Navigatsiyani ochish"
              className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base text-[#0B1630] dark:text-white truncate">
                {ROUTE_TITLES[route] ?? 'Ekotizim markazi'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:block">
                {roleMeta.workspaceSubtitle} · {state.settings.activeRegion}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Tezkor qidiruv"
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Qidiruv</span>
              <kbd className="hidden md:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
              className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Bildirishnomalar"
                aria-expanded={notifOpen}
                className="relative p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-blue-600 text-white font-mono text-[10px] font-bold tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  role="region"
                  aria-label="Bildirishnomalar paneli"
                  className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-[#0B1630] dark:text-white tabular-nums">
                      Bildirishnomalar ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Barchasini o‘qish</span>
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {state.notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        Hozircha bildirishnomalar yo‘q.
                      </div>
                    ) : (
                      state.notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 space-y-1 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer ${
                            !n.read ? 'bg-blue-50/50 dark:bg-blue-950/30' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0B1630] dark:text-white">
                            <span className="truncate">{n.title}</span>
                            <span className="font-mono text-[10px] font-normal text-slate-400 shrink-0 tabular-nums">
                              {n.createdAt}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{n.description}</p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#080F20] border-t border-slate-100 dark:border-slate-800 text-right">
                    <button
                      type="button"
                      onClick={() => handleNav('dashboard')}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Kabinetda hammasini ko‘rish →
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Kabinet</span>
            </button>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
