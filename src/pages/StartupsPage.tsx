import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eye,
  Flame,
  Flag,
  Plus,
  Rocket,
  Search,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COLLABORATION_TYPES,
  STARTUP_CATEGORIES,
  STARTUP_STAGES,
  UZBEKISTAN_REGIONS,
} from '../data/seedData';
import {
  canPerformFinancialOrInvestmentAction,
  filterStartups,
  sortStartups,
  type StartupSortMode,
} from '../utils/logic';
import { StartupCover } from '../components/StartupCover';
import { ReportModal } from '../components/ReportModal';
import { StartupWizardModal } from '../components/StartupWizardModal';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import type { CollaborationType } from '../types';

export function StartupsPage() {
  const {
    state,
    selectedId,
    navigate,
    submitCollaboration,
    toggleSaveStartup,
    incrementStartupView,
  } = useApp();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Barchasi');
  const [stage, setStage] = useState('Barchasi');
  const [collaborationType, setCollaborationType] = useState('Barchasi');
  const [region, setRegion] = useState('Barchasi');
  const [sortMode, setSortMode] = useState<StartupSortMode>('newest');

  const [showCreateModal, setShowCreateModal] = useState(selectedId === 'create');
  const [reportTarget, setReportTarget] = useState<{
    targetType: 'startup';
    targetId: string;
    targetTitle: string;
  } | null>(null);

  // Collaboration inquiry state on detail page
  const [inquiryType, setInquiryType] = useState<CollaborationType>('Hamkor izlayman');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryFeedback, setInquiryFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (selectedId === 'create') {
      setShowCreateModal(true);
    } else if (selectedId) {
      incrementStartupView(selectedId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const activeStartup =
    selectedId && selectedId !== 'create'
      ? state.startups.find((s) => s.id === selectedId)
      : null;

  const filtered = filterStartups(state.startups, {
    query,
    category,
    stage,
    collaborationType,
    region,
  });

  const sorted = sortStartups(filtered, sortMode, state.savedStartupIds);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStartup) return;
    if (inquiryMessage.trim().length < 8) {
      setInquiryFeedback({
        type: 'err',
        text: 'Murojaat matnini kamida 8 ta belgidan iborat qilib yozing.',
      });
      return;
    }
    const res = submitCollaboration(activeStartup.id, inquiryType, inquiryMessage.trim());
    if (!res.ok) {
      setInquiryFeedback({ type: 'err', text: res.error ?? 'Xatolik yuz berdi.' });
    } else {
      setInquiryFeedback({
        type: 'ok',
        text: 'Qiziqish bildirish so‘rovingiz yuborildi (Demo rejim — moliyaviy bitim amalga oshirilmadi).',
      });
      setInquiryMessage('');
    }
  };

  const resetAllFilters = () => {
    setQuery('');
    setCategory('Barchasi');
    setStage('Barchasi');
    setCollaborationType('Barchasi');
    setRegion('Barchasi');
    setSortMode('newest');
  };

  // DETAIL VIEW
  if (activeStartup) {
    const saved = state.savedStartupIds.includes(activeStartup.id);
    const financeCheck = canPerformFinancialOrInvestmentAction(state.currentUser);
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
            { label: 'Startaplar bozori', onClick: () => navigate('startups') },
            { label: activeStartup.name },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('startups')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1630] dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Startaplar bozoriga qaytish</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSaveStartup(activeStartup.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors ${
                saved
                  ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>{saved ? 'Saqlangan' : 'Saqlash'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setReportTarget({
                  targetType: 'startup',
                  targetId: activeStartup.id,
                  targetTitle: activeStartup.name,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-800"
            >
              <Flag className="w-4 h-4" />
              <span>Shikoyat qilish</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <StartupCover
                src={activeStartup.coverImage}
                name={activeStartup.name}
                category={activeStartup.category}
                className="h-64 w-full"
              />
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    {activeStartup.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Bosqich: {activeStartup.stage}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeStartup.region}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeStartup.views} marta ko‘rilgan</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-800 dark:text-amber-300 font-medium">Demo loyiha</span>
                </div>
                <div>
                  <h1 className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white">
                    {activeStartup.name}
                  </h1>
                  <p className="text-base text-slate-600 dark:text-slate-300 mt-2">
                    {activeStartup.tagline}
                  </p>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                    Loyiha haqida
                  </h2>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeStartup.description}
                  </p>
                </div>

                {activeStartup.features && activeStartup.features.length > 0 && (
                  <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                      Mahsulot imkoniyatlari
                    </h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeStartup.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-base text-[#0B1630] dark:text-white">Muammo</h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeStartup.problem}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                      Taklif etilayotgan yechim
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeStartup.solution}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                    Rivojlanish rejasi
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeStartup.roadmap}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1.5">
                    <h3 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                      Jamoa tarkibi
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{activeStartup.team}</p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                      Taqdimot va havola
                    </h3>
                    {activeStartup.mediaUrl ? (
                      <a
                        href={activeStartup.mediaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-blue-700 dark:text-blue-400 hover:underline break-all"
                      >
                        {activeStartup.mediaUrl}
                      </a>
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Taqdimot havolasi demo ko‘rinishida kiritilmagan
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Author & Collaboration Offer */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-600 text-white font-display font-bold flex items-center justify-center shrink-0">
                  {activeStartup.authorName
                    .split(' ')
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')}
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-[#0B1630] dark:text-white truncate">
                    {activeStartup.authorName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {activeStartup.authorRole} · {activeStartup.region}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-teal-700 dark:text-teal-400">
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Xavfsiz aloqa: shaxsiy raqamlar yopiq (faqat platforma so‘rovi)</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Hamkorlik taklifi
              </h2>
              <div className="text-sm text-slate-700 dark:text-slate-300 space-y-1.5">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Kerakli hamkorlik:</span>{' '}
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    {activeStartup.collaborationType}
                  </span>
                </div>
                {activeStartup.fundingNeeded && (
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Kerakli mablag‘:</span>{' '}
                    <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                      {activeStartup.fundingNeeded}
                    </span>
                  </div>
                )}
                {activeStartup.fundingUsage && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                    Mablag‘ maqsadi: {activeStartup.fundingUsage}
                  </p>
                )}
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
                <span>
                  MVP bosqichida haqiqiy pul o‘tkazish, investitsiya kiritish yoki biznesni sotib olish amalga oshirilmaydi. Faqat qiziqish bildirish va hamkorlik so‘rovi yuboriladi.
                </span>
              </div>

              {!financeCheck.allowed && state.currentUser?.isMinor && (
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200">
                  {financeCheck.reason}
                </div>
              )}

              <form
                onSubmit={handleInquirySubmit}
                className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800"
              >
                <div>
                  <label
                    htmlFor="collab-type"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Hamkorlik yo‘nalishi
                  </label>
                  <select
                    id="collab-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value as CollaborationType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white text-sm"
                  >
                    {COLLABORATION_TYPES.map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="collab-msg"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Muallifga murojaat xati
                  </label>
                  <textarea
                    id="collab-msg"
                    rows={3}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Loyihangiz bo‘yicha hamkorlik yoki mentorlik taklifingizni yozing..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white text-sm"
                    required
                  />
                </div>
                {inquiryFeedback && (
                  <div
                    className={`p-3 rounded-lg text-xs ${
                      inquiryFeedback.type === 'ok'
                        ? 'bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200'
                        : 'bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    {inquiryFeedback.text}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Qiziqish bildirish (So‘rov yuborish)
                </button>
              </form>
            </div>
          </div>
        </div>

        <ReportModal target={reportTarget} onClose={() => setReportTarget(null)} />
      </div>
    );
  }

  // MARKETPLACE LISTING VIEW
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          { label: 'Startaplar bozori' },
        ]}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">
            Startup Marketplace · Demo Ekotizim
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white">
            Startaplar bozori
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Yoshlar o‘z g‘oyalarini 9 bosqichli usta orqali joylashtirishi, jamoaga hamkor, mentor yoki qiziqish bildiruvchi topishi mumkin.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>
            {state.startupDraft?.name
              ? `Qoralamani davom ettirish (${state.startupDraft.step}/9)`
              : 'Startap joylashtirish'}
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            aria-label="Startap qidirish"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Startap nomi yoki so‘z..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm"
          />
        </div>
        <select
          aria-label="Yo‘nalish bo‘yicha filtr"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm"
        >
          <option value="Barchasi">Barcha yo‘nalishlar</option>
          {STARTUP_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Bosqich bo‘yicha filtr"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          className="px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm"
        >
          <option value="Barchasi">Barcha bosqichlar</option>
          {STARTUP_STAGES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          aria-label="Hamkorlik turi bo‘yicha filtr"
          value={collaborationType}
          onChange={(e) => setCollaborationType(e.target.value)}
          className="px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm"
        >
          <option value="Barchasi">Hamkorlik turi (barchasi)</option>
          {COLLABORATION_TYPES.map((ct) => (
            <option key={ct} value={ct}>
              {ct}
            </option>
          ))}
        </select>
        <select
          aria-label="Hudud bo‘yicha filtr"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm"
        >
          <option value="Barchasi">Barcha viloyatlar</option>
          {UZBEKISTAN_REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Sort Tabs & Results count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-600 dark:text-slate-300">
          Topilgan startaplar:{' '}
          <span className="font-semibold text-[#0B1630] dark:text-white tabular-nums">
            {sorted.length}
          </span>{' '}
          ta (Demo ro‘yxat)
        </div>

        <div className="inline-flex items-center gap-1.5 bg-white dark:bg-[#0B1630] p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSortMode('newest')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              sortMode === 'newest'
                ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Yangi startaplar
          </button>
          <button
            type="button"
            onClick={() => setSortMode('trending')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              sortMode === 'trending'
                ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Trendda</span>
          </button>
          <button
            type="button"
            onClick={() => setSortMode('savedOnly')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              sortMode === 'savedOnly'
                ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saqlanganlar ({state.savedStartupIds.length})</span>
          </button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <Rocket className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            {sortMode === 'savedOnly'
              ? 'Hozircha saqlangan startaplar yo‘q'
              : 'Mos startap topilmadi'}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {sortMode === 'savedOnly'
              ? 'Startap kartalaridagi saqlash tugmasini bosib o‘zingizga mos loyihalarni jamlang.'
              : 'Filtrlarni tozalang yoki yangi g‘oyangizni joylashtiring.'}
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium rounded-lg"
          >
            Barcha startaplarni ko‘rish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sorted.map((st) => {
            const saved = state.savedStartupIds.includes(st.id);
            return (
              <article
                key={st.id}
                className="group bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
              >
                <div>
                  <StartupCover
                    src={st.coverImage}
                    name={st.name}
                    category={st.category}
                    className="h-44 w-full"
                  />
                  <div className="p-5 space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-blue-700 dark:text-blue-400">
                        {st.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{st.stage}</span>
                      <span aria-hidden="true">·</span>
                      <span>Demo</span>
                    </div>
                    <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                      {st.name}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {st.tagline}
                    </p>
                    <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-1">
                      <div>
                        Muallif:{' '}
                        <span className="font-medium text-slate-900 dark:text-slate-200">
                          {st.authorName}
                        </span>{' '}
                        · {st.region}
                      </div>
                      <div>
                        Hamkorlik:{' '}
                        <span className="font-medium text-teal-700 dark:text-teal-400">
                          {st.collaborationType}
                        </span>
                      </div>
                      {st.fundingNeeded && (
                        <div className="font-mono text-xs text-slate-800 dark:text-slate-200">
                          Investitsiya maqsadi: {st.fundingNeeded}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{st.views}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSaveStartup(st.id)}
                      aria-label={`${st.name} saqlash`}
                      className={`p-2 rounded-lg border transition-colors ${
                        saved
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('startups', st.id)}
                      className="px-3.5 py-2 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                    >
                      Batafsil ko‘rish
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <StartupWizardModal
        open={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          if (selectedId === 'create') navigate('startups');
        }}
      />
    </div>
  );
}
