import React from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileText,
  GraduationCap,
  MapPin,
  Plus,
  Rocket,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateProfileCompleteness, getPersonalizedRecommendations } from '../utils/logic';
import type { PageRoute, UserRole } from '../types';

export function WorkspaceHomePage() {
  const { state, navigate, isAdminUser, updateJobApplicationStatus } = useApp();
  const user = state.currentUser;

  if (!user) return null;

  const activeRole: UserRole = user.isMinor ? 'minor' : user.role;
  const firstName = user.name.split(' ').filter(Boolean)[0] || user.name;
  const approvedStartups = state.startups.filter((s) => s.status === 'approved');
  const myStartupsCount = state.startups.filter((s) => s.authorId === user.id).length;
  const myApplicationsCount = state.jobApplications.length + state.grantApplications.length;
  const myActivityCount = myStartupsCount + myApplicationsCount + state.mentorshipRequests.length;
  const completeness = calculateProfileCompleteness(user, state.cv);

  // Role-specific computed datasets
  const employerJobs = state.jobs.filter((j) => j.employerUid === user.id);
  const incomingApps = state.jobApplications.filter((a) => a.employerUid === user.id || isAdminUser);
  const mentorWantedStartups = approvedStartups.filter((s) => s.collaborationType === 'Mentor izlayman');
  const investReadyStartups = approvedStartups.filter(
    (s) => s.stage === 'MVP' || s.stage === 'Ishga tushirilgan' || s.stage === 'Rivojlanayotgan biznes'
  );
  const investorStartups = approvedStartups.filter((s) => s.collaborationType === 'Investor qidiryapman');
  const studentGrants = state.grants.filter(
    (g) => g.category === 'Bepul kurslar' || g.category === 'Yoshlar tanlovlari' || g.category === 'Stipendiyalar'
  );

  const recs = getPersonalizedRecommendations(user, state.startups, state.jobs, state.articles);

  const roleHeroConfig: Record<
    UserRole,
    {
      badge: string;
      badgeColor: string;
      headline: string;
      subtitle: string;
      primaryCta: { label: string; route: PageRoute; itemId?: string; icon: React.ComponentType<{ className?: string }> };
      secondaryCta: { label: string; route: PageRoute; itemId?: string; icon: React.ComponentType<{ className?: string }> };
    }
  > = {
    youth: {
      badge: 'Yosh / Talaba ish maydoni',
      badgeColor: 'text-blue-700 dark:text-blue-400',
      headline: `Xush kelibsiz, ${firstName}!`,
      subtitle: 'Startapingizni rivojlantiring, 3 xil shablonda CV yarating, vakansiyalar va grantlarga murojaat qiling.',
      primaryCta: { label: 'Startap joylashtirish', route: 'startups', icon: Plus },
      secondaryCta: { label: 'CV Builder', route: 'jobs', itemId: 'cv', icon: FileText },
    },
    minor: {
      badge: '18 yoshgacha himoyalangan o‘quvchi maydoni',
      badgeColor: 'text-teal-700 dark:text-teal-400',
      headline: `Salom, ${firstName}! O‘rganish va rivojlanish maydoni`,
      subtitle: 'Siz uchun xavfsiz ta’lim muhiti yoqilgan: Yoshlar klubi, bepul kurslar, ustozlar va ilk CV tayyorlash.',
      primaryCta: { label: 'Yoshlar klubi darslari', route: 'club', icon: BookOpen },
      secondaryCta: { label: 'Ilk CV yaratish', route: 'jobs', itemId: 'cv', icon: FileText },
    },
    mentor: {
      badge: 'Ustoz / Mentor kabineti',
      badgeColor: 'text-indigo-700 dark:text-indigo-400',
      headline: `Xush kelibsiz, ustoz ${firstName}!`,
      subtitle: 'Mentor izlayotgan startaplarga yo‘l-yo‘riq bering, klubda amaliy maqolalar ulashing va tajriba bo‘lishing.',
      primaryCta: { label: 'Klubda maqola yozish', route: 'club', icon: BookOpen },
      secondaryCta: { label: 'Startaplarga maslahat', route: 'startups', icon: Rocket },
    },
    employer: {
      badge: 'Ish beruvchi HR studiyasi',
      badgeColor: 'text-emerald-700 dark:text-emerald-400',
      headline: `Xush kelibsiz, ${firstName}! Kadrlar boshqaruvi`,
      subtitle: 'Kompaniyangiz uchun yangi vakansiya joylang, kelib tushgan nomzod CVlarini ko‘rib chiqing va suhbat belgilang.',
      primaryCta: { label: 'Yangi vakansiya joylash', route: 'jobs', itemId: 'post', icon: Plus },
      secondaryCta: { label: 'Nomzod arizalari', route: 'jobs', itemId: 'applicants', icon: Briefcase },
    },
    investor: {
      badge: 'Hamkor va Investor radari',
      badgeColor: 'text-amber-700 dark:text-amber-400',
      headline: `Xush kelibsiz, ${firstName}! Startaplar radari`,
      subtitle: 'Andijon va hududlardagi MVP hamda ishga tushirilgan loyihalarni tahlil qiling va hamkorlik qiziqishi bildiring.',
      primaryCta: { label: 'Startaplar radarini ochish', route: 'startups', icon: TrendingUp },
      secondaryCta: { label: 'Grant va dasturlar', route: 'grants', icon: Award },
    },
    admin: {
      badge: 'Administrator boshqaruv markazi',
      badgeColor: 'text-teal-700 dark:text-teal-400',
      headline: `Salom, ${firstName}! Tizim nazorati`,
      subtitle: 'Startap moderatsiyasi, grant arizalari, vakansiya tasdiqlash va xavfsizlik shikoyatlarini boshqaring.',
      primaryCta: { label: 'Admin markazini ochish', route: 'admin', icon: ShieldCheck },
      secondaryCta: { label: 'Startaplar bozori', route: 'startups', icon: Rocket },
    },
  };

  const hero = roleHeroConfig[activeRole] ?? roleHeroConfig.youth;
  const PrimaryIcon = hero.primaryCta.icon;
  const SecondaryIcon = hero.secondaryCta.icon;

  const modules: {
    route: PageRoute;
    itemId?: string;
    title: string;
    description: string;
    stat: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      route: 'startups',
      title: activeRole === 'investor' ? 'Startaplar radari' : 'Startaplar bozori',
      description: 'Loyihalar katalogini ko‘ring, hamkor toping yoki 9 bosqichli ustada yangi startap joylang.',
      stat: `${approvedStartups.length} faol loyiha`,
      icon: Rocket,
      accent: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
    },
    {
      route: 'jobs',
      title: activeRole === 'employer' ? 'Vakansiyalar va HR studiyasi' : 'Ish, amaliyot va CV Builder',
      description:
        activeRole === 'employer'
          ? 'Yangi vakansiya joylang, kelib tushgan nomzodlarning CV va arizalarini boshqaring.'
          : 'Mahalliy va xorijiy vakansiyalar, 3 xil shablonli jonli CV konstruktori va PDF eksport.',
      stat: `${state.jobs.length} vakansiya`,
      icon: Briefcase,
      accent: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60',
    },
    {
      route: 'grants',
      title: 'Grantlar va tanlovlar',
      description: 'Muddat nazorati, hujjatlar ro‘yxati va yuborilgan arizalaringiz holatini kuzating.',
      stat: `${state.grants.length} grant dasturi`,
      icon: Award,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60',
    },
    {
      route: 'mentors',
      title: 'Ustoz va mentorlar',
      description: 'IT, biznes, eksport va xalqaro ta’lim ekspertlariga bevosita mentorlik so‘rovi yo‘llang.',
      stat: `${state.mentors.filter((m) => m.approved).length} tasdiqlangan mentor`,
      icon: GraduationCap,
      accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60',
    },
    {
      route: 'club',
      title: 'Yoshlar qiziqishlar klubi',
      description: 'Amaliy keyslar, qisqa bilim kartalari, muhokamalar va hududiy qiziqish guruhlari.',
      stat: `${state.articles.length} material · ${state.groups.length} guruh`,
      icon: BookOpen,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
    },
    {
      route: 'dashboard',
      title: 'Shaxsiy kabinet',
      description: 'Profil sozlamalari, saqlanganlar, yuborilgan arizalar tarixi va bildirishnomalar.',
      stat: `${completeness}% profil to‘liqligi`,
      icon: User,
      accent: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800',
    },
  ];

  // Role-specific 4 KPIs
  const kpis =
    activeRole === 'employer'
      ? [
          { label: 'Mening vakansiyalarim', value: employerJobs.length, sub: 'Kompaniya e’lonlari', accent: false },
          { label: 'Nomzod arizalari', value: incomingApps.length, sub: 'Kelib tushgan CVlar', accent: true },
          {
            label: 'Suhbatga chaqirilgan',
            value: incomingApps.filter((a) => a.status === 'Suhbatga chaqirildi').length,
            sub: 'Faol jarayonda',
            accent: false,
          },
          { label: 'Bozordagi vakansiyalar', value: state.jobs.length, sub: 'Ochiq takliflar', accent: false },
        ]
      : activeRole === 'mentor'
      ? [
          { label: 'Mentor izlayotgan startap', value: mentorWantedStartups.length, sub: 'Yo‘l-yo‘riq kutilmoqda', accent: true },
          { label: 'Klub materiallari', value: state.articles.length, sub: 'Maqola va keyslar', accent: false },
          { label: 'Tasdiqlangan mentorlar', value: state.mentors.filter((m) => m.approved).length, sub: 'Faol ekspertlar', accent: false },
          { label: 'Mening murojaatlarim', value: state.mentorshipRequests.length, sub: 'Ustozlik sessiyalari', accent: false },
        ]
      : activeRole === 'investor'
      ? [
          { label: 'MVP va ishlaydigan startap', value: investReadyStartups.length, sub: 'Tahlil uchun tayyor', accent: true },
          { label: 'Investor izlayotganlar', value: investorStartups.length, sub: 'Ochiq takliflar', accent: false },
          { label: 'Mening so‘rovlarim', value: state.collaborations.length, sub: 'Yuborilgan murojaatlar', accent: false },
          { label: 'Jami startap katalogi', value: approvedStartups.length, sub: 'Barcha bosqichlar', accent: false },
        ]
      : activeRole === 'minor'
      ? [
          { label: 'Yoshlar klubi darslari', value: state.articles.length, sub: 'Maqola va bilim kartalari', accent: true },
          { label: 'O‘quvchi grantlari', value: studentGrants.length, sub: 'Bepul kurs va tanlovlar', accent: false },
          { label: 'Qiziqish guruhlari', value: state.groups.length, sub: 'Hududiy klublar', accent: false },
          { label: 'Profil va CV tayyorligi', value: `${completeness}%`, sub: 'Shaxsiy rivojlanish', accent: false },
        ]
      : [
          { label: 'Tasdiqlangan startaplar', value: approvedStartups.length, sub: 'Katalog va foydalanuvchi loyihalari', accent: false },
          { label: 'Ochiq vakansiyalar', value: state.jobs.length, sub: 'Mahalliy va xorijiy masofaviy', accent: false },
          { label: 'Grant va tanlovlar', value: state.grants.length, sub: 'Faol muddatli dasturlar', accent: false },
          { label: 'Mening faolligim', value: myActivityCount, sub: 'Arizalar, startaplar va so‘rovlar', accent: true },
        ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Role Command Header */}
      <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className={`inline-flex items-center gap-2 text-xs font-semibold ${hero.badgeColor}`}>
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {hero.badge} · {user.region}
              {user.district ? `, ${user.district}` : ''}
            </span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B1630] dark:text-white tracking-tight">
            {hero.headline}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">{hero.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate(hero.primaryCta.route, hero.primaryCta.itemId ?? null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <PrimaryIcon className="w-4 h-4" />
            <span>{hero.primaryCta.label}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(hero.secondaryCta.route, hero.secondaryCta.itemId ?? null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#0B1630] dark:text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <SecondaryIcon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>{hero.secondaryCta.label}</span>
          </button>
          {isAdminUser && activeRole !== 'admin' && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 text-xs font-semibold rounded-xl hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin markazi</span>
            </button>
          )}
        </div>
      </section>

      {user.isMinor && (
        <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-xs sm:text-sm text-teal-950 dark:text-teal-100 flex items-start gap-2.5">
          <Shield className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
          <span>
            <strong>18 yoshgacha xavfsizlik rejimi faol:</strong> Shaxsiy kontaktlaringiz yashirilgan va moliyaviy/investitsiya bitimlari avtomatik himoyalangan.
          </span>
        </div>
      )}

      {/* Role-Tailored 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</div>
            <div
              className={`font-display font-extrabold text-2xl sm:text-3xl tabular-nums ${
                kpi.accent ? 'text-blue-600 dark:text-blue-400' : 'text-[#0B1630] dark:text-white'
              }`}
            >
              {kpi.value}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* Dedicated Role Spotlight Panel */}
      {activeRole === 'employer' && (
        <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Kelib tushgan nomzodlar va tezkor boshqaruv
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Siz joylagan vakansiyalarga kelib tushgan CV arizalarini shu yerdan baholashingiz mumkin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('jobs', 'post')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Vakansiya qo‘shish</span>
            </button>
          </div>

          {incomingApps.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 dark:bg-[#080F20] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                  Hozircha kelib tushgan nomzod arizalari yo‘q
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Birinchi vakansiyangizni joylang — Andijon va boshqa viloyatlardagi yosh mutaxassislar CV bilan ariza topshirishi mumkin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('jobs', 'post')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shrink-0 cursor-pointer"
              >
                Vakansiya yaratish →
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incomingApps.slice(0, 4).map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080F20] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display font-bold text-sm text-[#0B1630] dark:text-white">
                        {app.applicantName}
                      </div>
                      <div className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                        {app.jobTitle} · {app.company}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                      {app.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{app.coverNote}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateJobApplicationStatus(app.id, 'Ko‘rib chiqilmoqda')}
                      className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 cursor-pointer"
                    >
                      Ko‘rib chiqish
                    </button>
                    <button
                      type="button"
                      onClick={() => updateJobApplicationStatus(app.id, 'Suhbatga chaqirildi')}
                      className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                    >
                      Suhbatga chaqirish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeRole === 'investor' && (
        <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Investor va hamkor radari — MVP va faol startaplar
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                MVP bosqichida real pul o‘tkazilmaydi — tanlangan loyiha muallifiga hamkorlik qiziqishini yuborishingiz mumkin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('startups')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Barcha startaplarni ko‘rish →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {investReadyStartups.slice(0, 3).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => navigate('startups', st.id)}
                className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080F20] hover:border-blue-400 transition-colors space-y-2 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-amber-700 dark:text-amber-400">{st.stage}</span>
                  <span className="text-slate-500 dark:text-slate-400">{st.region}</span>
                </div>
                <div className="font-display font-bold text-base text-[#0B1630] dark:text-white truncate">
                  {st.name}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{st.tagline}</p>
                {st.fundingNeeded && (
                  <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 pt-1">
                    Maqsad: {st.fundingNeeded}
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {activeRole === 'mentor' && (
        <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Mentor yordami kutilayotgan startaplar
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Yosh asoschilarga mahsulot, texnologiya yoki biznes modeli bo‘yicha tajriba ulashing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('club')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Klubga maqola joylash →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(mentorWantedStartups.length > 0 ? mentorWantedStartups : approvedStartups).slice(0, 3).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => navigate('startups', st.id)}
                className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080F20] hover:border-indigo-400 transition-colors space-y-2 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-indigo-700 dark:text-indigo-400">{st.category}</span>
                  <span className="text-slate-500 dark:text-slate-400">{st.stage}</span>
                </div>
                <div className="font-display font-bold text-base text-[#0B1630] dark:text-white truncate">
                  {st.name}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{st.tagline}</p>
                <div className="text-[11px] font-medium text-teal-700 dark:text-teal-400 pt-1">
                  Muallif: {st.authorName}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* All Ecosystem Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-[#0B1630] dark:text-white">
            Barcha ekotizim bo‘limlari
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Tezkor kirish</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.route}
                type="button"
                onClick={() => navigate(mod.route, mod.itemId ?? null)}
                className="group text-left bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5 hover:border-blue-400/80 dark:hover:border-blue-500/70 transition-colors cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${mod.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      {mod.stat}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#0B1630] dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                  <span>Bo‘limga o‘tish</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Personalized Recommendations + Activity & Completeness */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                {activeRole === 'minor' ? 'Yoshlar klubi va foydali tavsiyalar' : 'Sizga tavsiya etilganlar'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Qiziqishlarni sozlash →
            </button>
          </div>

          <div className="space-y-3">
            {activeRole === 'minor'
              ? recs.recommendedArticles.slice(0, 2).map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => navigate('club', art.id)}
                    className="w-full text-left p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 bg-slate-50/70 dark:bg-[#080F20] flex items-center justify-between gap-4 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                        Klub · {art.category}
                      </div>
                      <div className="font-display font-bold text-sm text-[#0B1630] dark:text-white truncate">
                        {art.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 truncate">{art.summary}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))
              : recs.recommendedStartups.slice(0, 2).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => navigate('startups', st.id)}
                    className="w-full text-left p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 bg-slate-50/70 dark:bg-[#080F20] flex items-center justify-between gap-4 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                        Startap · {st.category}
                      </div>
                      <div className="font-display font-bold text-sm text-[#0B1630] dark:text-white truncate">
                        {st.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 truncate">{st.tagline}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}

            {recs.recommendedJobs.slice(0, 2).map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => navigate('jobs', job.id)}
                className="w-full text-left p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 bg-slate-50/70 dark:bg-[#080F20] flex items-center justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                    Vakansiya · {job.city}
                  </div>
                  <div className="font-display font-bold text-sm text-[#0B1630] dark:text-white truncate">
                    {job.title}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {job.company} · {job.salaryRange}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Profile Completeness & Recent Notifications */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                Profil va CV tayyorligi
              </h2>
              <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400 tabular-nums">
                {completeness}%
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-teal-500 rounded-full transition-all"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {completeness >= 80
                ? 'Profil va CV ma’lumotlaringiz ish va grant arizalari uchun tayyor.'
                : 'Ko‘nikmalar, qisqacha bio va CV bo‘limlarini to‘ldiring — tavsiyalar yanada aniqroq bo‘ladi.'}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="px-3.5 py-2 text-xs font-semibold bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
              >
                Profilni to‘ldirish
              </button>
              <button
                type="button"
                onClick={() => navigate('jobs', 'cv')}
                className="px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                CV ni tahrirlash
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                  So‘nggi bildirishnomalar
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Barchasi →
              </button>
            </div>

            {state.notifications.length === 0 ? (
              <div className="text-xs text-slate-500 dark:text-slate-400 py-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-500" />
                <span>Hozircha yangi bildirishnomalar yo‘q.</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.notifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0B1630] dark:text-white">
                      <span className="truncate">{n.title}</span>
                      <span className="font-mono text-[10px] font-normal text-slate-400 shrink-0 tabular-nums">
                        {n.createdAt}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">{n.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
