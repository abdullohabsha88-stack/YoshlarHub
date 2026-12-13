import React from 'react';
import { Lock, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';

export function AboutPage() {
  const { navigate } = useApp();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          { label: 'Xavfsizlik va biz haqimizda' },
        ]}
      />

      <section className="space-y-4">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
          Biz haqimizda · Platforma arxitekturasi va xavfsizlik
        </div>
        <h1
          className="font-display font-extrabold text-3xl sm:text-4xl text-[#0B1630] dark:text-white"
          style={{ textWrap: 'balance' }}
        >
          YoshlarHub — yoshlar uchun emas, yoshlar bilan birga quriladigan kelajak
        </h1>
        <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          YoshlarHub — Andijon viloyatidan boshlanib, O‘zbekistonning barcha hududlaridagi yoshlar uchun startap ekotizimi, karyera imkoniyatlari, davlat va xalqaro grantlar, ustoz-shogird tizimi hamda foydali bilim hamjamiyatini birlashtiruvchi raqamli maydon prototipidir.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <MapPin className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Andijondan butun O‘zbekistonga
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Dastlabki maqsadli hudud sifatida Andijon viloyati tanlangan bo‘lsa-da, hududiy filtrlar, ma’lumotlar modeli va boshqaruv markazi respublikaning barcha 14 hududida ishlashga tayyor qilib loyihalangan.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <ShieldCheck className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Xavfsizlik va ishonch tamoyillari
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Ochiq profillarda telefon va uy manzili ko‘rsatilmaydi. Voyaga yetmaganlar (18 yoshdan kichiklar) uchun nazoratsiz chatlar va moliyaviy bitimlar cheklangan. Shubhali e’lonlar ustidan shikoyatlar to‘g‘ridan-to‘g‘ri moderatsiyaga yuboriladi.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <Lock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Demo MVP shaffofligi
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Ushbu MVP bosqichida real pul o‘tkazmalari, rasmiy davlat integratsiyasi yoki xavfsiz server autentifikatsiyasi mavjud emas. Barcha statistikalar, vakansiyalar va grantlar namunaviy (Demo) ma’lumot sifatida taqdim etiladi.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <Users className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Sog‘lom raqamli hamjamiyat
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Yoshlar klubi cheksiz chalg‘ituvchi video lentalar o‘rniga amaliy maqolalar, qisqa bilim kartalari, muhandislik va biznes keyslariga asoslangan.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate('startups')}
          className="px-5 py-2.5 bg-[#0B1630] dark:bg-blue-600 text-white text-sm font-semibold rounded-xl"
        >
          Startaplarni ko‘rish
        </button>
        <button
          type="button"
          onClick={() => navigate('admin')}
          className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold rounded-xl"
        >
          Admin boshqaruv markazini sinash
        </button>
      </div>
    </div>
  );
}
