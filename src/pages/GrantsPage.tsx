import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GRANT_CATEGORIES } from '../data/seedData';
import { getGrantDeadlineUrgency } from '../utils/logic';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';

export function GrantsPage() {
  const { state, selectedId, navigate, applyToGrant } = useApp();
  const [category, setCategory] = useState('Barchasi');

  // Application form state
  const [fullName, setFullName] = useState(state.currentUser?.name ?? '');
  const [institution, setInstitution] = useState('');
  const [contactInfo, setContactInfo] = useState(state.currentUser?.email ?? '');
  const [projectDescription, setProjectDescription] = useState('');
  const [docsConfirmed, setDocsConfirmed] = useState(false);
  const [attachmentNote, setAttachmentNote] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const activeGrant = selectedId ? state.grants.find((g) => g.id === selectedId) : null;

  const filtered = state.grants.filter(
    (g) => category === 'Barchasi' || g.category === category
  );

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGrant) return;
    if (
      fullName.trim().length < 3 ||
      institution.trim().length < 2 ||
      projectDescription.trim().length < 10
    ) {
      setFeedback({ type: 'err', text: 'Barcha majburiy maydonlarni to‘liq to‘ldiring.' });
      return;
    }
    const res = applyToGrant({
      grantId: activeGrant.id,
      grantTitle: activeGrant.title,
      organization: activeGrant.organization,
      fullName: fullName.trim(),
      institution: institution.trim(),
      contactInfo: contactInfo.trim(),
      projectDescription: projectDescription.trim(),
      docsConfirmed,
      attachmentNote: attachmentNote.trim() || 'Namuna fayl biriktirilgan (Demo)',
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Xatolik' });
    } else {
      setFeedback({
        type: 'ok',
        text: 'Demo arizangiz muvaffaqiyatli yuborildi! Holatini Shaxsiy kabinetdan kuzatishingiz mumkin.',
      });
      setProjectDescription('');
      setAttachmentNote('');
    }
  };

  const inputClass =
    'w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500';

  if (activeGrant) {
    const urgency = getGrantDeadlineUrgency(activeGrant.deadline);
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
            { label: 'Grantlar va tanlovlar', onClick: () => navigate('grants') },
            { label: activeGrant.title },
          ]}
        />

        <button
          type="button"
          onClick={() => navigate('grants')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1630] dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Barcha grant va tanlovlarga qaytish</span>
        </button>

        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <Info className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>Namuna ma’lumoti (Demo):</strong> MVP prototipida arizalar faqat demo rejimda saqlanadi. Sayt davlat tashkiloti nomidan rasmiy ariza qabul qilayotgan portal emas.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                {activeGrant.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeGrant.region}</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-800 dark:text-amber-300 font-medium">Demo namuna</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B1630] dark:text-white">
              {activeGrant.title}
            </h1>
            <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {activeGrant.organization}
            </div>
            <div className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">
              {activeGrant.amountOrBenefit}
            </div>

            {urgency.isUrgent && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-xs font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                <span>{urgency.label}</span>
              </div>
            )}

            <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                Batafsil ma’lumot
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeGrant.fullDesc}
              </p>
            </div>

            <div className="space-y-1.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                Kimlar qatnasha oladi
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300">{activeGrant.eligibility}</p>
            </div>

            <div className="space-y-1.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                Kerakli hujjatlar
              </h2>
              <ul className="list-disc pl-5 text-sm text-slate-700 dark:text-slate-300 space-y-1">
                {activeGrant.requiredDocs.map((doc) => (
                  <li key={doc}>{doc}</li>
                ))}
              </ul>
            </div>

            {activeGrant.officialSourceUrl && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Namuna rasmiy manba havolasi — haqiqiy davlat portali emas
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-mono text-blue-700 dark:text-blue-400 break-all">
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>{activeGrant.officialSourceUrl}</span>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>
                Ariza topshirish muddati:{' '}
                <strong className="text-slate-900 dark:text-white">{activeGrant.deadline}</strong>
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
              Ariza topshirish formasi (Demo)
            </h2>
            <form onSubmit={handleApply} className="space-y-3.5">
              <div>
                <label htmlFor="gr-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Ism-familiya *
                </label>
                <input
                  id="gr-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="gr-inst" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Ta’lim muassasasi yoki tashkilot *
                </label>
                <input
                  id="gr-inst"
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Masalan: Andijon davlat universiteti"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="gr-contact" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Aloqa ma’lumoti (email / platforma) *
                </label>
                <input
                  id="gr-contact"
                  type="text"
                  required
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="ism@example.uz"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="gr-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Loyiha yoki ariza tavsifi *
                </label>
                <textarea
                  id="gr-desc"
                  rows={3}
                  required
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Loyiha maqsadi va kutilayotgan natija..."
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="gr-file" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Qo‘shimcha fayl nomi / havola
                </label>
                <input
                  id="gr-file"
                  type="text"
                  value={attachmentNote}
                  onChange={(e) => setAttachmentNote(e.target.value)}
                  placeholder="Masalan: taqdimot.pdf"
                  className={inputClass}
                />
              </div>
              <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={docsConfirmed}
                  onChange={(e) => setDocsConfirmed(e.target.checked)}
                  className="mt-0.5 rounded"
                />
                <span>Kerakli hujjatlar ro‘yxati bilan tanishdim (Demo tasdiq)</span>
              </label>

              {feedback && (
                <div
                  className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                    feedback.type === 'ok'
                      ? 'bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200'
                      : 'bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Demo ariza yuborish
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          { label: 'Grantlar va tanlovlar' },
        ]}
      />

      <div className="space-y-2">
        <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
          Hokimlik va Grantlar Portali · Namuna (Demo)
        </div>
        <h1 className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white">
          Grantlar, stipendiyalar va tanlovlar
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          Davlat grantlari, xalqaro dasturlar, bepul kurslar va subsidiyalar. Barcha e’lonlar MVP prototipi uchun namuna sifatida keltirilgan.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
        <Info className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <span>
          Hamkor tashkilotlar va rasmiy integratsiyalar tasdiqlanmaguncha barcha grant e’lonlari{' '}
          <strong>“Namuna ma’lumoti / Demo”</strong> maqomida ko‘rsatiladi.
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory('Barchasi')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            category === 'Barchasi'
              ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
              : 'bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          Barchasi ({state.grants.length})
        </button>
        {GRANT_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              category === c
                ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                : 'bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <Award className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Ushbu yo‘nalishda hozircha grant topilmadi
          </div>
          <button
            type="button"
            onClick={() => setCategory('Barchasi')}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium rounded-lg"
          >
            Barcha grantlarni ko‘rish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((grant) => {
            const urgency = getGrantDeadlineUrgency(grant.deadline);
            return (
              <article
                key={grant.id}
                className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-4 hover:border-teal-400 dark:hover:border-teal-600 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                      {grant.category}
                    </span>
                    <span className="text-amber-800 dark:text-amber-300 font-medium">Namuna / Demo</span>
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white leading-snug">
                    {grant.title}
                  </h2>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {grant.organization}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                    {grant.shortDesc}
                  </p>
                  <div className="text-xs text-slate-700 dark:text-slate-300 pt-1">
                    <span className="text-slate-500 dark:text-slate-400">Kimlar uchun:</span>{' '}
                    {grant.eligibility}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    <span className="text-slate-500 dark:text-slate-400">Hujjatlar:</span>{' '}
                    {grant.requiredDocs.join(', ')}
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-xs tabular-nums">
                    <div className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      <span>Muddat: {grant.deadline}</span>
                    </div>
                    {urgency.isUrgent && (
                      <div className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold mt-0.5">
                        <CalendarClock className="w-3.5 h-3.5" />
                        <span>{urgency.label}</span>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('grants', grant.id)}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg whitespace-nowrap"
                  >
                    Batafsil va ariza
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
