import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Check,
  FileCheck2,
  Flag,
  GraduationCap,
  LayoutDashboard,
  RefreshCw,
  Rocket,
  Settings,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { GRANT_CATEGORIES, UZBEKISTAN_REGIONS } from '../data/seedData';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import type { GrantApplicationStatus, GrantCategory } from '../types';

type AdminSection =
  | 'overview'
  | 'users'
  | 'startups'
  | 'jobs'
  | 'grants'
  | 'mentors'
  | 'club'
  | 'applications'
  | 'reports'
  | 'analytics'
  | 'settings';

const SIDEBAR_ITEMS: {
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Boshqaruv markazi', icon: LayoutDashboard },
  { id: 'users', label: 'Foydalanuvchilar', icon: Users },
  { id: 'startups', label: 'Startaplar boshqaruvi', icon: Rocket },
  { id: 'jobs', label: 'Vakansiyalar boshqaruvi', icon: Briefcase },
  { id: 'grants', label: 'Grantlar va tanlovlar', icon: Award },
  { id: 'mentors', label: 'Mentorlar boshqaruvi', icon: GraduationCap },
  { id: 'club', label: 'Klublar va kontent', icon: BookOpen },
  { id: 'applications', label: 'Arizalar', icon: FileCheck2 },
  { id: 'reports', label: 'Shikoyatlar va moderatsiya', icon: Flag },
  { id: 'analytics', label: 'Hisobotlar va statistika', icon: BarChart3 },
  { id: 'settings', label: 'Platforma sozlamalari', icon: Settings },
];

const MONTHLY_DEMO_SERIES = [
  { oy: 'Iyul', startaplar: 14, arizalar: 38, klub: 22 },
  { oy: 'Avgust', startaplar: 21, arizalar: 52, klub: 34 },
  { oy: 'Sentabr', startaplar: 28, arizalar: 69, klub: 45 },
  { oy: 'Oktabr', startaplar: 35, arizalar: 84, klub: 58 },
  { oy: 'Noyabr', startaplar: 46, arizalar: 112, klub: 71 },
  { oy: 'Dekabr', startaplar: 58, arizalar: 138, klub: 92 },
];

export function AdminPage() {
  const {
    state,
    theme,
    navigate,
    moderateStartup,
    toggleJobVerification,
    addGrant,
    updateGrantApplicationStatus,
    toggleMentorApproval,
    toggleUserBlock,
    resolveReport,
    updateSettings,
    resetDemoData,
  } = useApp();

  const [section, setSection] = useState<AdminSection>('overview');
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  // New grant form state
  const [grantTitle, setGrantTitle] = useState('');
  const [grantOrg, setGrantOrg] = useState('');
  const [grantCat, setGrantCat] = useState<GrantCategory>('Startap tanlovlari');
  const [grantDeadline, setGrantDeadline] = useState('2027-03-15');
  const [grantDesc, setGrantDesc] = useState('');
  const [grantBenefit, setGrantBenefit] = useState('25 mln so‘m (Demo)');

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#475569';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0B1630' : '#FFFFFF',
    borderColor: isDark ? '#1E293B' : '#E2E8F0',
    color: isDark ? '#F8FAFC' : '#0B1630',
    borderRadius: '10px',
    fontSize: '12px',
  };

  const categoryChartData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of state.startups) {
      map[s.category] = (map[s.category] ?? 0) + 1;
    }
    return Object.entries(map).map(([name, soni]) => ({ name, soni }));
  }, [state.startups]);

  const handleAddGrant = (e: React.FormEvent) => {
    e.preventDefault();
    if (grantTitle.trim().length < 4 || grantOrg.trim().length < 3) return;
    addGrant({
      title: grantTitle.trim(),
      organization: `${grantOrg.trim()} (Demo)`,
      category: grantCat,
      shortDesc: grantDesc.trim() || 'Admin panel orqali qo‘shilgan namuna grant e’loni.',
      fullDesc:
        grantDesc.trim() || 'Ushbu e’lon demo boshqaruv paneli orqali sinov maqsadida joylashtirildi.',
      deadline: grantDeadline,
      eligibility: '18–30 yoshdagi yoshlar (Demo)',
      requiredDocs: ['Anketa', 'Loyiha tavsifi'],
      region: state.settings.activeRegion,
      amountOrBenefit: grantBenefit.trim(),
    });
    setGrantTitle('');
    setGrantOrg('');
    setGrantDesc('');
  };

  const inputClass =
    'w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          { label: 'Admin boshqaruv markazi' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            Admin Panel · Bulutli Boshqaruv Markazi
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B1630] dark:text-white">
            YoshlarHub Boshqaruv Paneli
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            setConfirmAction({
              title: 'Demo ma’lumotlarni tiklash',
              description:
                'Barcha lokal o‘zgarishlar (qo‘shilgan startaplar, arizalar, CV tahrirlari va sozlamalar) dastlabki namuna holatiga qaytariladi.',
              confirmLabel: 'Ha, tiklash',
              onConfirm: () => {
                resetDemoData();
                setConfirmAction(null);
              },
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1630] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Demo ma’lumotlarni tiklash</span>
        </button>
      </div>

      {/* Demo Security Notice */}
      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <span>
          <strong>Demo Admin Rejimi:</strong> Ushbu boshqaruv paneli prototip funksiyalarini ko‘rish uchun mo‘ljallangan va barcha o‘zgarishlar brauzerning lokal xotirasida (localStorage) saqlanadi. Haqiqiy server autentifikatsiyasi keyingi bosqichda ulanadi.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3 bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors ${
                  active
                    ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-9 space-y-6">
          {(section === 'overview' || section === 'analytics') && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Jami foydalanuvchilar (Demo)
                  </div>
                  <div className="font-display font-extrabold text-2xl text-[#0B1630] dark:text-white tabular-nums mt-1">
                    {state.users.length}
                  </div>
                </div>
                <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Startaplar (Tekshiruvdagilar)
                  </div>
                  <div className="font-display font-extrabold text-2xl text-[#0B1630] dark:text-white tabular-nums mt-1">
                    {state.startups.length} ({state.startups.filter((s) => s.status === 'pending').length})
                  </div>
                </div>
                <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Jami arizalar (Ish + Grant)
                  </div>
                  <div className="font-display font-extrabold text-2xl text-[#0B1630] dark:text-white tabular-nums mt-1">
                    {state.jobApplications.length + state.grantApplications.length}
                  </div>
                </div>
                <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Yangi shikoyatlar</div>
                  <div className="font-display font-extrabold text-2xl text-rose-700 dark:text-rose-400 tabular-nums mt-1">
                    {state.reports.filter((r) => r.status !== 'Hal qilindi').length}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                    Oylik ekotizim faolligi (Demo dinamika)
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={MONTHLY_DEMO_SERIES}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                        <XAxis dataKey="oy" tick={{ fontSize: 12, fill: axisColor }} />
                        <YAxis tick={{ fontSize: 12, fill: axisColor }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Area
                          type="monotone"
                          dataKey="arizalar"
                          name="Arizalar"
                          stroke="#3B82F6"
                          fill={isDark ? '#1E3A8A' : '#DBEAFE'}
                          isAnimationActive={false}
                        />
                        <Area
                          type="monotone"
                          dataKey="startaplar"
                          name="Startaplar"
                          stroke="#14B8A6"
                          fill={isDark ? '#134E4A' : '#CCFBF1'}
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                    Startaplar yo‘nalishlar bo‘yicha (Joriy holat)
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={categoryChartData}
                        layout="vertical"
                        margin={{ left: 16, right: 16 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: axisColor }} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={130}
                          tick={{ fontSize: 11, fill: axisColor }}
                          interval={0}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar
                          dataKey="soni"
                          name="Startaplar soni"
                          fill={isDark ? '#3B82F6' : '#0B1630'}
                          radius={[0, 6, 6, 0]}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}

          {section === 'users' && (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Foydalanuvchilar moderatsiyasi
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="py-2.5 pr-4">Ism</th>
                      <th className="py-2.5 pr-4">Rol / Yosh</th>
                      <th className="py-2.5 pr-4">Hudud</th>
                      <th className="py-2.5 pr-4">Holat</th>
                      <th className="py-2.5 text-right">Amal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {state.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 pr-4 font-medium text-[#0B1630] dark:text-white">
                          {u.name}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                          {u.role} · {u.age} yosh {u.isMinor ? '(Himoyalangan)' : ''}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                          {u.region}
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          <span
                            className={
                              u.blocked
                                ? 'text-rose-700 dark:text-rose-400 font-semibold'
                                : 'text-teal-700 dark:text-teal-400 font-medium'
                            }
                          >
                            {u.blocked ? 'Bloklangan' : 'Faol'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              if (!u.blocked) {
                                setConfirmAction({
                                  title: `${u.name} foydalanuvchisini bloklash`,
                                  description:
                                    'Bloklangan foydalanuvchi yangi murojaatlar yubora olmaydi. Bu holatni istalgan payt bekor qilish mumkin.',
                                  confirmLabel: 'Bloklash',
                                  onConfirm: () => {
                                    toggleUserBlock(u.id);
                                    setConfirmAction(null);
                                  },
                                });
                              } else {
                                toggleUserBlock(u.id);
                              }
                            }}
                            className="px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
                          >
                            {u.blocked ? 'Blokdan chiqarish' : 'Bloklash'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'startups' && (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Startaplarni tasdiqlash va boshqarish
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.startups.map((st) => (
                  <div
                    key={st.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {st.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        Muallif: {st.authorName} · {st.category} · Holat:{' '}
                        <strong
                          className={
                            st.status === 'approved'
                              ? 'text-teal-700 dark:text-teal-400'
                              : st.status === 'pending'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-rose-700 dark:text-rose-400'
                          }
                        >
                          {st.status === 'approved'
                            ? 'Tasdiqlangan'
                            : st.status === 'pending'
                              ? 'Kutilmoqda'
                              : 'Rad etilgan'}
                        </strong>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => moderateStartup(st.id, 'approved')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Tasdiqlash</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: `"${st.name}" loyihasini rad etish`,
                            description:
                              'Rad etilgan startap umumiy bozor ro‘yxatida ko‘rinmaydi. Keyinchalik qayta tasdiqlashingiz mumkin.',
                            confirmLabel: 'Rad etish',
                            onConfirm: () => {
                              moderateStartup(st.id, 'rejected');
                              setConfirmAction(null);
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Rad etish</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'jobs' && (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Vakansiyalarni tekshirish
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.jobs.map((job) => (
                  <div
                    key={job.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {job.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {job.company} · {job.country} · Holat:{' '}
                        <strong
                          className={
                            job.verified
                              ? 'text-teal-700 dark:text-teal-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }
                        >
                          {job.verified ? 'Tasdiqlangan' : 'Tekshirilmagan'}
                        </strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleJobVerification(job.id)}
                      className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-xs font-semibold shrink-0"
                    >
                      {job.verified ? 'Tekshirilmaganga o‘tkazish' : 'Tasdiqlash'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'grants' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddGrant}
                className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
              >
                <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                  Yangi grant e’loni joylashtirish (Demo)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="adm-gr-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Grant nomi *
                    </label>
                    <input
                      id="adm-gr-title"
                      type="text"
                      required
                      value={grantTitle}
                      onChange={(e) => setGrantTitle(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-gr-org" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Tashkilot *
                    </label>
                    <input
                      id="adm-gr-org"
                      type="text"
                      required
                      value={grantOrg}
                      onChange={(e) => setGrantOrg(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-gr-cat" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Kategoriya
                    </label>
                    <select
                      id="adm-gr-cat"
                      value={grantCat}
                      onChange={(e) => setGrantCat(e.target.value as GrantCategory)}
                      className={inputClass}
                    >
                      {GRANT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-gr-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Oxirgi muddat
                    </label>
                    <input
                      id="adm-gr-date"
                      type="date"
                      value={grantDeadline}
                      onChange={(e) => setGrantDeadline(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="adm-gr-ben" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Grant miqdori / imtiyoz
                    </label>
                    <input
                      id="adm-gr-ben"
                      type="text"
                      value={grantBenefit}
                      onChange={(e) => setGrantBenefit(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-gr-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Qisqacha tavsif
                    </label>
                    <input
                      id="adm-gr-desc"
                      type="text"
                      value={grantDesc}
                      onChange={(e) => setGrantDesc(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg"
                >
                  Demo grant qo‘shish
                </button>
              </form>

              <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
                <h3 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                  Mavjud grantlar ({state.grants.length})
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.grants.map((g) => (
                    <div key={g.id} className="py-3 flex justify-between gap-3 text-sm">
                      <div>
                        <div className="font-semibold text-[#0B1630] dark:text-white">{g.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {g.organization} · {g.category}
                        </div>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                        {g.deadline}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'mentors' && (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Mentorlarni tasdiqlash
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.mentors.map((m) => (
                  <div key={m.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {m.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {m.specialty} · {m.direction} · Holat:{' '}
                        <strong
                          className={
                            m.approved
                              ? 'text-teal-700 dark:text-teal-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }
                        >
                          {m.approved ? 'Tasdiqlangan' : 'Kutilmoqda'}
                        </strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleMentorApproval(m.id)}
                      className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-xs font-semibold"
                    >
                      {m.approved ? 'To‘xtatish' : 'Tasdiqlash'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'club' && (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Klublar va kontent nazorati
              </h2>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Maqola va bilim kartalari: <strong>{state.articles.length}</strong> · Guruhlar:{' '}
                <strong>{state.groups.length}</strong>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.articles.slice(0, 8).map((art) => (
                  <div key={art.id} className="py-3 flex justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {art.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {art.category} · {art.contentType} · {art.authorName}
                      </div>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {art.comments.length} fikr
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'applications' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                  Grant arizalari boshqaruvi ({state.grantApplications.length})
                </h2>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.grantApplications.map((ga) => (
                    <div
                      key={ga.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                          {ga.grantTitle}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Ariza beruvchi: {ga.fullName} ({ga.institution}) · {ga.createdAt}
                        </div>
                      </div>
                      <select
                        aria-label={`${ga.fullName} ariza holati`}
                        value={ga.status}
                        onChange={(e) =>
                          updateGrantApplicationStatus(
                            ga.id,
                            e.target.value as GrantApplicationStatus
                          )
                        }
                        className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-xs font-medium"
                      >
                        <option value="Yuborildi">Yuborildi</option>
                        <option value="Ko‘rib chiqilmoqda">Ko‘rib chiqilmoqda</option>
                        <option value="Qo‘shimcha ma’lumot kerak">Qo‘shimcha ma’lumot kerak</option>
                        <option value="Qabul qilindi">Qabul qilindi</option>
                        <option value="Rad etildi">Rad etildi</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
                <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                  Mentorlik so‘rovlari ({state.mentorshipRequests.length}) va Hamkorlik qiziqishlari ({state.collaborations.length})
                </h2>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.mentorshipRequests.map((mr) => (
                    <div key={mr.id} className="py-3 text-xs text-slate-700 dark:text-slate-300">
                      <strong className="text-[#0B1630] dark:text-white">{mr.userName}</strong> →{' '}
                      {mr.mentorName} ({mr.topic}) · {mr.status}
                    </div>
                  ))}
                  {state.collaborations.map((col) => (
                    <div key={col.id} className="py-3 text-xs text-slate-700 dark:text-slate-300">
                      <strong className="text-[#0B1630] dark:text-white">{col.senderName}</strong> →{' '}
                      {col.startupName} ({col.inquiryType}) · {col.status}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'reports' && (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Shikoyatlar va xavfsizlik moderatsiyasi
              </h2>
              {state.reports.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">Hozircha shikoyatlar yo‘q.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                          [{rep.targetType.toUpperCase()}] {rep.targetTitle}
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300">{rep.reason}</p>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Xabar beruvchi: {rep.reporterName} · {rep.createdAt} · Holat:{' '}
                          <strong>{rep.status}</strong>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => resolveReport(rep.id, 'Ko‘rib chiqilmoqda')}
                          className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium"
                        >
                          Ko‘rib chiqish
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveReport(rep.id, 'Hal qilindi')}
                          className="px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-semibold"
                        >
                          Hal qilindi
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {section === 'settings' && (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 max-w-2xl">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Platforma xavfsizlik va hudud sozlamalari
              </h2>
              <div>
                <label htmlFor="adm-reg" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Asosiy hudud
                </label>
                <select
                  id="adm-reg"
                  value={state.settings.activeRegion}
                  onChange={(e) => updateSettings({ activeRegion: e.target.value })}
                  className={inputClass}
                >
                  {UZBEKISTAN_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={state.settings.minorSafetyStrictMode}
                  onChange={(e) =>
                    updateSettings({ minorSafetyStrictMode: e.target.checked })
                  }
                  className="rounded"
                />
                <span>
                  Voyaga yetmaganlar uchun qat’iy xavfsizlik rejimi (shaxsiy aloqa va moliyaviy bitimlarni yopish)
                </span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={state.settings.requireForeignJobVerification}
                  onChange={(e) =>
                    updateSettings({ requireForeignJobVerification: e.target.checked })
                  }
                  className="rounded"
                />
                <span>
                  Tasdiqlanmagan xorijiy vakansiyalarni “Tekshirilmagan” deb belgilash
                </span>
              </label>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title ?? ''}
        description={confirmAction?.description ?? ''}
        confirmLabel={confirmAction?.confirmLabel}
        onConfirm={() => confirmAction?.onConfirm()}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
