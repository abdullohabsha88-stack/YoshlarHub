import React from 'react';
import {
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
import { Breadcrumbs } from '../components/ui/Breadcrumbs';

export function SearchPage() {
  const {
    state,
    searchQuery,
    setSearchQuery,
    recordSearch,
    clearRecentSearches,
    navigate,
  } = useApp();

  const results = globalSearch(state, searchQuery);
  const recentSearches = state.recentSearches ?? [];
  const suggestions = getSearchSuggestions();

  const totalCount =
    results.startups.length +
    results.jobs.length +
    results.grants.length +
    results.mentors.length +
    results.articles.length +
    results.groups.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length >= 2) {
      recordSearch(searchQuery.trim());
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          { label: 'Global qidiruv' },
        ]}
      />

      <div className="space-y-3">
        <h1 className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white">
          Global qidiruv
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Startaplar, vakansiyalar, grantlar, mentorlar, bilim maqolalari va qiziqish guruhlari bo‘yicha yagona qidiruv.
        </p>
        <form onSubmit={handleSubmit} className="relative max-w-2xl">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            aria-label="Global qidiruv maydoni"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Masalan: Andijon, React, Agrotech, IELTS, Grant..."
            className="w-full pl-12 pr-10 py-3 bg-white dark:bg-[#0B1630] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Qidiruvni tozalash"
              className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>

      {!searchQuery.trim() ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-semibold text-sm text-[#0B1630] dark:text-white">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>So‘nggi qidiruvlar</span>
              </div>
              {recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={clearRecentSearches}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Tozalash</span>
                </button>
              )}
            </div>
            {recentSearches.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                So‘nggi qidiruvlar tarixi bo‘sh.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => {
                      setSearchQuery(kw);
                      recordSearch(kw);
                    }}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
              Tezkor qidiruv so‘zlari
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    setSearchQuery(kw);
                    recordSearch(kw);
                  }}
                  className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg text-xs font-medium text-blue-800 dark:text-blue-200"
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : totalCount === 0 ? (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <div className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Natija topilmadi
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            “{searchQuery}” bo‘yicha mos ma’lumot topilmadi. Boshqa kalit so‘z bilan urinib ko‘ring.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium rounded-lg"
          >
            Qidiruvni tozalash
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            Jami topilgan natijalar:{' '}
            <strong className="text-[#0B1630] dark:text-white tabular-nums">{totalCount}</strong>
          </div>

          {results.startups.length > 0 && (
            <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white flex items-center gap-2">
                <Rocket className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Startaplar ({results.startups.length})</span>
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.startups.map((s) => (
                  <div key={s.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {s.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {s.tagline} · {s.category}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        recordSearch(searchQuery);
                        navigate('startups', s.id);
                      }}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0"
                    >
                      Ochish →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {results.jobs.length > 0 && (
            <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Ish o‘rinlari ({results.jobs.length})</span>
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.jobs.map((j) => (
                  <div key={j.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {j.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {j.company} · {j.city}, {j.country}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        recordSearch(searchQuery);
                        navigate('jobs', j.id);
                      }}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0"
                    >
                      Ochish →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {results.grants.length > 0 && (
            <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Grantlar va tanlovlar ({results.grants.length})</span>
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.grants.map((g) => (
                  <div key={g.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {g.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {g.organization} · {g.category}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        recordSearch(searchQuery);
                        navigate('grants', g.id);
                      }}
                      className="text-xs font-semibold text-teal-700 dark:text-teal-400 shrink-0"
                    >
                      Ochish →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {results.mentors.length > 0 && (
            <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Mentorlar ({results.mentors.length})</span>
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.mentors.map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {m.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {m.specialty} · {m.direction}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        recordSearch(searchQuery);
                        navigate('mentors', m.id);
                      }}
                      className="text-xs font-semibold text-teal-700 dark:text-teal-400 shrink-0"
                    >
                      Ochish →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {results.articles.length > 0 && (
            <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Maqola va bilim kartalari ({results.articles.length})</span>
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.articles.map((a) => (
                  <div key={a.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {a.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {a.category} · {a.contentType}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        recordSearch(searchQuery);
                        navigate('club', a.id);
                      }}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0"
                    >
                      O‘qish →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {results.groups.length > 0 && (
            <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Guruhlar ({results.groups.length})</span>
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.groups.map((gr) => (
                  <div key={gr.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {gr.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {gr.category} · {gr.region}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        recordSearch(searchQuery);
                        navigate('club');
                      }}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0"
                    >
                      Klubga o‘tish →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
