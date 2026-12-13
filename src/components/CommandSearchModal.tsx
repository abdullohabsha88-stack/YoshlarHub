import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Clock,
  GraduationCap,
  Rocket,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSearchSuggestions, globalSearch } from '../utils/logic';
import type { PageRoute } from '../types';

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  route: PageRoute;
  itemId?: string;
}

export function CommandSearchModal() {
  const {
    state,
    commandPaletteOpen,
    setCommandPaletteOpen,
    searchQuery,
    setSearchQuery,
    recordSearch,
    clearRecentSearches,
    navigate,
  } = useApp();

  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setLocalQuery(searchQuery);
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen, searchQuery]);

  const results = useMemo(() => globalSearch(state, localQuery), [state, localQuery]);

  const flatItems = useMemo<PaletteItem[]>(() => {
    const list: PaletteItem[] = [];
    for (const s of results.startups.slice(0, 4)) {
      list.push({
        id: `st-${s.id}`,
        group: 'Startaplar',
        title: s.name,
        subtitle: `${s.category} · ${s.stage} · ${s.region}`,
        route: 'startups',
        itemId: s.id,
      });
    }
    for (const j of results.jobs.slice(0, 4)) {
      list.push({
        id: `jb-${j.id}`,
        group: 'Vakansiyalar',
        title: j.title,
        subtitle: `${j.company} · ${j.city}`,
        route: 'jobs',
        itemId: j.id,
      });
    }
    for (const g of results.grants.slice(0, 3)) {
      list.push({
        id: `gr-${g.id}`,
        group: 'Grantlar (Namuna)',
        title: g.title,
        subtitle: `${g.organization} · Muddat: ${g.deadline}`,
        route: 'grants',
        itemId: g.id,
      });
    }
    for (const m of results.mentors.slice(0, 3)) {
      list.push({
        id: `mn-${m.id}`,
        group: 'Mentorlar',
        title: m.name,
        subtitle: `${m.specialty} · ${m.direction}`,
        route: 'mentors',
        itemId: m.id,
      });
    }
    for (const a of results.articles.slice(0, 3)) {
      list.push({
        id: `ar-${a.id}`,
        group: 'Yoshlar klubi',
        title: a.title,
        subtitle: `${a.category} · ${a.contentType}`,
        route: 'club',
        itemId: a.id,
      });
    }
    for (const gr of results.groups.slice(0, 2)) {
      list.push({
        id: `gp-${gr.id}`,
        group: 'Guruhlar',
        title: gr.name,
        subtitle: `${gr.category} · ${gr.memberCount} a’zo`,
        route: 'club',
      });
    }
    return list;
  }, [results]);

  if (!commandPaletteOpen) return null;

  const suggestions = getSearchSuggestions();
  const recentSearches = state.recentSearches ?? [];

  const handleSelectItem = (item: PaletteItem) => {
    if (localQuery.trim().length >= 2) {
      recordSearch(localQuery);
    }
    setSearchQuery(localQuery);
    setCommandPaletteOpen(false);
    navigate(item.route, item.itemId ?? null);
  };

  const handleOpenFullSearch = () => {
    if (localQuery.trim().length >= 2) {
      recordSearch(localQuery);
    }
    setSearchQuery(localQuery);
    setCommandPaletteOpen(false);
    navigate('search');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setCommandPaletteOpen(false);
      return;
    }
    if (e.key === 'ArrowDown' && flatItems.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
      return;
    }
    if (e.key === 'ArrowUp' && flatItems.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (flatItems[activeIndex]) {
        handleSelectItem(flatItems[activeIndex]);
      } else if (localQuery.trim()) {
        handleOpenFullSearch();
      }
    }
  };

  const renderGroupIcon = (group: string) => {
    switch (group) {
      case 'Startaplar':
        return <Rocket className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />;
      case 'Vakansiyalar':
        return <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />;
      case 'Grantlar (Namuna)':
        return <Award className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />;
      case 'Mentorlar':
        return <GraduationCap className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />;
      case 'Yoshlar klubi':
        return <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />;
      default:
        return <Users className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 backdrop-blur-xs pt-14 sm:pt-20 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tezkor global qidiruv oynasi"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Tezkor qidiruv"
            value={localQuery}
            onChange={(e) => {
              setLocalQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Startap, vakansiya, grant, mentor yoki maqola qidiring..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#0B1630] dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => {
                setLocalQuery('');
                setSearchQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Qidiruvni tozalash"
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            aria-label="Qidiruv oynasini yopish"
            className="px-2 py-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-md"
          >
            ESC
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5">
          {!localQuery.trim() ? (
            <>
              {recentSearches.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold">So‘nggi qidiruvlar</span>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Tozalash</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setLocalQuery(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                      >
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Tavsiya etilgan so‘rovlar
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => setLocalQuery(kw)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : flatItems.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <div className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                “{localQuery}” bo‘yicha natija topilmadi
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Boshqa kalit so‘z kiriting yoki to‘liq qidiruv sahifasini oching.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {flatItems.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelectItem(item)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {renderGroupIcon(item.group)}
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0B1630] dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {item.group} · {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Hints & Full Search Action */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#080F20] border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="hidden sm:flex items-center gap-3">
            <span>↑↓ tanlash</span>
            <span>Enter ochish</span>
            <span>Esc yopish</span>
          </div>
          <button
            type="button"
            onClick={handleOpenFullSearch}
            className="text-blue-600 dark:text-blue-400 font-semibold hover:underline ml-auto"
          >
            Barcha natijalarni sahifada ko‘rish →
          </button>
        </div>
      </div>
    </div>
  );
}
