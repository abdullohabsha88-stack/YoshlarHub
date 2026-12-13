import React, { useEffect, useState } from 'react';
import { CheckCircle2, GraduationCap, Shield, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MENTOR_DIRECTIONS } from '../data/seedData';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import type { MentorProfile } from '../types';

export function MentorsPage() {
  const { state, selectedId, navigate, requestMentorship } = useApp();
  const [direction, setDirection] = useState('Barchasi');
  const [activeMentor, setActiveMentor] = useState<MentorProfile | null>(
    selectedId ? state.mentors.find((m) => m.id === selectedId) ?? null : null
  );
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (selectedId) {
      const found = state.mentors.find((m) => m.id === selectedId) ?? null;
      if (found) {
        setActiveMentor(found);
        setFeedback(null);
      }
    }
  }, [selectedId, state.mentors]);

  const approvedMentors = state.mentors.filter((m) => m.approved);
  const filtered = approvedMentors.filter(
    (m) => direction === 'Barchasi' || m.direction === direction
  );

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMentor) return;
    if (topic.trim().length < 3 || message.trim().length < 8) {
      setFeedback({ type: 'err', text: 'Mavzu va murojaat matnini to‘liq kiriting.' });
      return;
    }
    const res = requestMentorship(activeMentor.id, topic.trim(), message.trim());
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Xatolik' });
    } else {
      setFeedback({
        type: 'ok',
        text: 'Mentorlik so‘rovingiz yuborildi va boshqaruv panelida qayd etildi.',
      });
      setTopic('');
      setMessage('');
    }
  };

  const inputClass =
    'w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          { label: 'Mentorlar' },
        ]}
      />

      <div className="space-y-2">
        <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
          Mentor Hub · Tasdiqlangan ustozlar (Demo)
        </div>
        <h1 className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white">
          Ustoz va mentorlar
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          Startap, karyera, IT, moliya va xorijda ta’lim bo‘yicha tajribali mutaxassislar bilan xavfsiz tizim orqali bog‘laning.
        </p>
      </div>

      {/* Minor Safety Banner */}
      <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs sm:text-sm text-blue-950 dark:text-blue-100 flex items-start gap-2.5">
        <Shield className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
        <div>
          <strong>Voyaga yetmaganlar uchun xavfsiz aloqa qoidalari:</strong> Yosh foydalanuvchilarning shaxsiy telefon raqami va uy manzili ochiq ko‘rsatilmaydi. Nazoratsiz shaxsiy yozishmalar o‘chirilgan — barcha mentorlik so‘rovlari boshqaruv paneli nazorati ostida amalga oshiriladi.
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setDirection('Barchasi')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            direction === 'Barchasi'
              ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
              : 'bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          Barchasi ({approvedMentors.length})
        </button>
        {MENTOR_DIRECTIONS.map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => setDirection(dir)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              direction === dir
                ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                : 'bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {dir}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <GraduationCap className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Ushbu yo‘nalishda hozircha mentor topilmadi
          </div>
          <button
            type="button"
            onClick={() => setDirection('Barchasi')}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium rounded-lg"
          >
            Barcha mentorlarni ko‘rish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((mentor) => (
            <article
              key={mentor.id}
              className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  {mentor.avatarUrl ? (
                    <img
                      src={mentor.avatarUrl}
                      alt={mentor.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-[#0B1630] dark:bg-blue-900 text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
                      {mentor.name
                        .split(' ')
                        .slice(0, 2)
                        .map((p) => p[0])
                        .join('')}
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                      {mentor.direction} · {mentor.experienceYears} yil tajriba
                    </div>
                    <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                      {mentor.name}
                    </h2>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {mentor.specialty}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {mentor.bio}
                </p>

                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Yordam bera oladigan masalalar:
                  </div>
                  <div className="text-xs text-slate-800 dark:text-slate-200">
                    {mentor.helpTopics.join(' · ')}
                  </div>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Hudud: {mentor.region} · Aloqa: {mentor.publicHandle}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveMentor(mentor);
                  setFeedback(null);
                }}
                className="w-full py-2.5 px-4 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Mentorlik so‘rovi yuborish</span>
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Mentorship Request Modal */}
      {activeMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Mentorlik so‘rovi"
        >
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                  Mentorlik so‘rovi: {activeMentor.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {activeMentor.specialty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMentor(null)}
                aria-label="Yopish"
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {state.currentUser?.isMinor && (
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200">
                Voyaga yetmagan foydalanuvchi xavfsizligi: Sizning shaxsiy aloqa ma’lumotlaringiz yashirilgan va murojaatingiz moderator nazoratida yuboriladi.
              </div>
            )}

            <form onSubmit={handleRequest} className="space-y-3.5">
              <div>
                <label htmlFor="mr-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Maslahat mavzusi
                </label>
                <input
                  id="mr-topic"
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Masalan: Startap g‘oyasini tekshirish"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="mr-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Savol va maqsadingiz
                </label>
                <textarea
                  id="mr-msg"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Qaysi masalada yo‘l-yo‘riq kerakligini yozing..."
                  className={inputClass}
                />
              </div>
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
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveMentor(null)}
                  className="px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Yopish
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
                >
                  So‘rov yuborish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
