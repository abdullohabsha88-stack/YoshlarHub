import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  GraduationCap,
  Lock,
  LogIn,
  Rocket,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEMO_PARTNERS,
  DEMO_PLATFORM_STATS,
  HERO_IMAGE_PATH,
  HOW_IT_WORKS_STEPS,
} from '../data/seedData';

const EXTERIOR_CAPABILITIES = [
  {
    id: 'cap-startups',
    code: '01',
    icon: Rocket,
    title: 'Startaplar bozori',
    summary:
      'G‘oyangizni 9 bosqichli usta yordamida loyiha sahifasiga aylantiring, hamkor yoki ustoz toping.',
    meta: '9 bosqichli usta · Qoralama saqlash',
  },
  {
    id: 'cap-career',
    code: '02',
    icon: Briefcase,
    title: 'Ish, amaliyot va CV Builder',
    summary:
      'Andijon va xorijiy masofaviy vakansiyalar, shuningdek 3 xil shablonli va PDF eksportli jonli CV konstruktori.',
    meta: '3 ta shablon · PDF eksport',
  },
  {
    id: 'cap-grants',
    code: '03',
    icon: Award,
    title: 'Grantlar va stipendiyalar',
    summary:
      'Muddat eslatmalari, hujjatlar ro‘yxati va topshirilgan arizalar holatini kuzatib borish portali.',
    meta: 'Muddat nazorati · Ariza tarixi',
  },
  {
    id: 'cap-mentors',
    code: '04',
    icon: GraduationCap,
    title: 'Ustoz va mentorlar tarmog‘i',
    summary:
      'IT, startap, biznes va xorijiy ta’lim yo‘nalishlaridagi tajribali mutaxassislarga bevosita savol yo‘llang.',
    meta: 'Tasdiqlangan ustozlar · Xavfsiz muloqot',
  },
  {
    id: 'cap-club',
    code: '05',
    icon: BookOpen,
    title: 'Yoshlar klubi va hamjamiyat',
    summary:
      'Amaliy keyslar, o‘quv materiallari, muhokamalar va hududiy qiziqish guruhlariga qo‘shiling.',
    meta: 'Bilim kartalari · Hududiy guruhlar',
  },
];

export function PublicLandingPage() {
  const { openAuthModal } = useApp();

  return (
    <div id="top" className="space-y-20 pb-16">
      {/* HERO SECTION */}
      <section className="bg-[#0B1630] dark:bg-[#060C1A] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <div className="text-xs font-medium text-teal-300 tracking-wide">
              Andijon viloyatidan butun O‘zbekiston bo‘ylab · Yoshlar ekotizimi
            </div>
            <h1
              className="font-display font-extrabold tracking-tight text-white leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
            >
              Kelajagingni bugundan qur!
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Startapingni rivojlantir, CV tuz, grant va stajirovkalarga murojaat qil. Barcha ishchi bo‘limlar o‘z hisobing bilan tizimga kirganingdan so‘ng ichkarida ochiladi.
            </p>
            <p className="text-sm text-slate-400">
              “Yoshlik — imkoniyat. G‘oya — kelajak. YoshlarHub — sening imkoniyatlar maydoning.”
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Hisob bilan kirish</span>
              </button>
              <a
                href="#imkoniyatlar"
                className="inline-flex items-center gap-1.5 px-4 py-3 bg-slate-800/90 hover:bg-slate-700 text-slate-100 border border-slate-700 text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <span>Ichkarida nimalar bor?</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 min-h-[260px] lg:min-h-[380px]"
          >
            <img
              src={HERO_IMAGE_PATH}
              alt="YoshlarHub innovatsion texnologiya va yoshlar ekotizimi 3D illyustratsiyasi"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover lg:h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1630]/90 via-[#0B1630]/25 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-[#0B1630]/85 backdrop-blur-md border border-slate-700/80 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-teal-300 font-medium truncate">
                  Shaxsiy kirishli ekotizim · Bulutli saqlash
                </div>
                <div className="text-xs sm:text-sm font-semibold text-white truncate">
                  Startaplar · Karyera va CV · Grantlar · Mentorlar
                </div>
              </div>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="text-xs font-semibold text-blue-300 hover:text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Kirish</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* DEMO STATS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-12 relative z-10">
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-5 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
              Ekotizim ko‘lami
            </h2>
            <span className="text-xs font-medium text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 px-2.5 py-1 rounded-md">
              Namuna (Demo) statistika — real foydalanuvchi ma’lumotlari emas
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {DEMO_PLATFORM_STATS.map((stat) => (
              <div key={stat.label} className="space-y-1">
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1630] dark:text-white tracking-tight tabular-nums">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{stat.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{stat.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LOCKED CAPABILITIES OVERVIEW */}
      <section id="imkoniyatlar" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              Hisobga kirilgandan so‘ng ochiladigan asosiy bo‘limlar
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0B1630] dark:text-white">
              Ichki ekotizim imkoniyatlari
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Ma’lumotlar maxfiyligi va shaxsiy ish jarayoni uchun barcha ishchi modullar faqat tizimga kirgan foydalanuvchilar uchun ochiladi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Kirish va ochish</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {EXTERIOR_CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <article
                key={cap.id}
                className={`bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between hover:border-blue-400/70 dark:hover:border-blue-500/60 transition-colors ${
                  idx === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                        {cap.code}.
                      </span>
                      <span>{cap.meta}</span>
                    </div>
                    <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cap.summary}
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Hisobga kirganda ochiladi</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Kirish</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="qanday-ishlaydi" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-1.5">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0B1630] dark:text-white">
            Platforma qanday ishlaydi?
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Uch oddiy qadamda shaxsiy hisobingiz bilan barcha bo‘limlarga kiring.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3"
            >
              <div className="font-mono text-xs font-bold text-teal-600 dark:text-teal-400 tabular-nums">
                QADAM {item.step}
              </div>
              <h3 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SAFETY & MINOR PROTECTION */}
      <section id="xavfsizlik" className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Yoshlar xavfsizligi va maxfiylik standarti</span>
            </div>
            <h2 className="font-display font-bold text-2xl text-[#0B1630] dark:text-white">
              18 yoshgacha o‘quvchilar uchun himoyalangan muhit
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Platformamizda har bir foydalanuvchi o‘z hisobi bilan ishlaydi. Voyaga yetmaganlar uchun shaxsiy kontaktlar yashiriladi, to‘g‘ridan-to‘g‘ri investitsiya bitimlari bloklanadi va barcha shubhali e’lonlar moderatsiya nazoratidan o‘tadi.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>Hisob bilan kirish</span>
            </button>
          </div>
        </div>
      </section>

      {/* DEMO PARTNERS */}
      <section id="hamkorlar" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-2xl text-[#0B1630] dark:text-white">
              Hamkor tashkilotlar (Namuna)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Ekotizim ishtirokchilari modeli — haqiqiy rasmiy hamkorlik shartnomalari emas.
            </p>
          </div>
          <span className="text-xs font-medium text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2.5 py-1 rounded-md self-start sm:self-auto">
            Namuna / Hamkorlik modeli
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DEMO_PARTNERS.map((partner) => (
            <div
              key={partner.name}
              className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"
            >
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {partner.category} · Namuna
              </div>
              <div className="flex items-center gap-2 font-display font-bold text-sm text-[#0B1630] dark:text-white">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>{partner.name}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {partner.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CONVERSION CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-br from-[#0B1630] via-[#132954] to-[#0E3A4A] rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-slate-800">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-semibold text-teal-300">
              YoshlarHub · Shaxsiy raqamli ekotizim
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl leading-tight">
              Ichkariga kiring va o‘z imkoniyatlaringizni boshqaring
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Startaplar, vakansiyalar, CV Builder, grantlar va mentorlar tizimga kirganingizdan so‘ng darhol ochiladi.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#0B1630] hover:bg-slate-100 text-sm font-bold rounded-xl transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Google bilan kirish</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
