import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Briefcase,
  CheckCircle2,
  FileText,
  Flag,
  LayoutTemplate,
  Plus,
  Printer,
  Save,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { filterJobs } from '../utils/logic';
import { ReportModal } from '../components/ReportModal';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import type { CVData, CVTemplateId, ExperienceLevel, JobSection, JobVacancy } from '../types';

const JOB_SECTIONS: (JobSection | 'Barchasi')[] = [
  'Barchasi',
  'O‘zbekistondagi vakansiyalar',
  'Xorijdagi vakansiyalar',
  'Remote ishlar',
  'Internship va amaliyot',
  'Part-time ishlar',
  'Boshlang‘ich lavozimlar',
];

const CV_TEMPLATES: { id: CVTemplateId; label: string; desc: string }[] = [
  { id: 'classic', label: 'Klassik', desc: 'An’anaviy va rasmiy' },
  { id: 'modern', label: 'Zamonaviy', desc: 'Ikki ustunli rangli urg‘u' },
  { id: 'technical', label: 'Texnik', desc: 'IT va muhandislar uchun' },
];

export function JobsPage() {
  const {
    state,
    selectedId,
    isAdminUser,
    navigate,
    addJobVacancy,
    applyToJob,
    updateJobApplicationStatus,
    toggleSaveJob,
    updateCV,
  } = useApp();

  const canManageVacancies = state.currentUser?.role === 'employer' || isAdminUser;

  const [mode, setMode] = useState<'vacancies' | 'cv' | 'applicants'>(
    selectedId === 'cv' ? 'cv' : selectedId === 'applicants' && canManageVacancies ? 'applicants' : 'vacancies'
  );
  const [postOpen, setPostOpen] = useState(selectedId === 'post' && canManageVacancies);
  const [postTitle, setPostTitle] = useState('');
  const [postCompany, setPostCompany] = useState(state.currentUser?.name ? `${state.currentUser.name} Jamoasi` : '');
  const [postAbout, setPostAbout] = useState('');
  const [postCity, setPostCity] = useState('Andijon');
  const [postSection, setPostSection] = useState<JobSection>('O‘zbekistondagi vakansiyalar');
  const [postProfession, setPostProfession] = useState('IT / Dasturlash');
  const [postWorkType, setPostWorkType] = useState<JobVacancy['workType']>('To‘liq kun');
  const [postSalary, setPostSalary] = useState('');
  const [postExp, setPostExp] = useState<ExperienceLevel>('Tajribasiz');
  const [postLang, setPostLang] = useState('O‘zbek');
  const [postReq, setPostReq] = useState('');
  const [postResp, setPostResp] = useState('');
  const [postContact, setPostContact] = useState('');
  const [postDeadline, setPostDeadline] = useState('2026-08-30');
  const [postBusy, setPostBusy] = useState(false);
  const [postError, setPostError] = useState('');

  const [section, setSection] = useState<JobSection | 'Barchasi'>('Barchasi');
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('Barchasi');
  const [city, setCity] = useState('Barchasi');
  const [company, setCompany] = useState('Barchasi');
  const [profession, setProfession] = useState('Barchasi');
  const [workType, setWorkType] = useState('Barchasi');
  const [experienceLevel, setExperienceLevel] = useState('Barchasi');
  const [languageReq, setLanguageReq] = useState('Barchasi');
  const [salaryQuery, setSalaryQuery] = useState('');

  const [coverNote, setCoverNote] = useState('');
  const [applyFeedback, setApplyFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [reportTarget, setReportTarget] = useState<{
    targetType: 'job';
    targetId: string;
    targetTitle: string;
  } | null>(null);

  // CV Builder local state
  const [cvDraft, setCvDraft] = useState<CVData>(() => ({
    ...state.cv,
    templateId: state.cv.templateId ?? 'classic',
  }));
  const [skillsInput, setSkillsInput] = useState(state.cv.skills.join(', '));
  const [langsInput, setLangsInput] = useState(state.cv.languages.join(', '));
  const [autoSaveStatus, setAutoSaveStatus] = useState<string>('');
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (selectedId === 'cv') {
      setMode('cv');
      setPostOpen(false);
    } else if (selectedId === 'applicants' && canManageVacancies) {
      setMode('applicants');
      setPostOpen(false);
    } else if (selectedId === 'post' && canManageVacancies) {
      setMode('vacancies');
      setPostOpen(true);
    } else if (!selectedId) {
      setMode((prev) => (prev === 'cv' ? 'cv' : 'vacancies'));
    }
  }, [selectedId, canManageVacancies]);

  const buildCleanedCV = (): CVData => ({
    ...cvDraft,
    templateId: cvDraft.templateId ?? 'classic',
    skills: skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    languages: langsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  });

  // Real-time debounced CV auto-save
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    const timer = setTimeout(() => {
      const cleaned = buildCleanedCV();
      updateCV(cleaned, true);
      const timeLabel = new Date().toLocaleTimeString('uz-UZ', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setAutoSaveStatus(`Avtomatik saqlandi · ${timeLabel}`);
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvDraft, skillsInput, langsInput]);

  const countries = useMemo(
    () => ['Barchasi', ...Array.from(new Set(state.jobs.map((j) => j.country)))],
    [state.jobs]
  );
  const cities = useMemo(
    () => ['Barchasi', ...Array.from(new Set(state.jobs.map((j) => j.city)))],
    [state.jobs]
  );
  const companies = useMemo(
    () => ['Barchasi', ...Array.from(new Set(state.jobs.map((j) => j.company)))],
    [state.jobs]
  );
  const professions = useMemo(
    () => ['Barchasi', ...Array.from(new Set(state.jobs.map((j) => j.profession)))],
    [state.jobs]
  );

  const filtered = filterJobs(state.jobs, {
    query,
    section,
    country,
    city,
    company,
    profession,
    workType,
    experienceLevel,
    languageReq,
    salaryQuery,
  });

  const activeJob =
    selectedId && selectedId !== 'cv' && selectedId !== 'post' && selectedId !== 'applicants'
      ? state.jobs.find((j) => j.id === selectedId)
      : null;

  const employerApplicants = state.jobApplications.filter(
    (a) => a.employerUid === state.currentUser?.id || isAdminUser
  );

  const handleCreateVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError('');
    if (postTitle.trim().length < 3 || postCompany.trim().length < 2) {
      setPostError('Lavozim nomi va kompaniya nomini kiriting.');
      return;
    }
    setPostBusy(true);
    const res = await addJobVacancy({
      title: postTitle.trim(),
      company: postCompany.trim(),
      companyAbout: postAbout.trim() || `${postCompany.trim()} jamoasi faol mutaxassislarni izlamoqda.`,
      country: 'O‘zbekiston',
      city: postCity.trim() || 'Andijon',
      section: postSection,
      profession: postProfession.trim() || 'Umumiy',
      workType: postWorkType,
      salaryRange: postSalary.trim() || 'Kelishiladi',
      experienceLevel: postExp,
      languageReq: postLang.trim() || 'O‘zbek',
      requirements: postReq
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      responsibilities: postResp
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      conditions: ['Rasmiy rasmiylashtirish', 'Yosh mutaxassislarni qo‘llab-quvvatlash'],
      employerContactInfo: postContact.trim() || 'Platforma orqali murojaat',
      deadline: postDeadline || '2026-08-30',
    });
    setPostBusy(false);
    if (!res.ok) {
      setPostError(res.error ?? 'Xatolik yuz berdi');
      return;
    }
    setPostTitle('');
    setPostAbout('');
    setPostSalary('');
    setPostReq('');
    setPostResp('');
    setPostContact('');
    setPostOpen(false);
    if (selectedId === 'post') navigate('jobs');
  };

  const handleSaveCV = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = buildCleanedCV();
    setCvDraft(cleaned);
    updateCV(cleaned, false);
  };

  const handlePrintCV = () => {
    const cleaned = buildCleanedCV();
    updateCV(cleaned, true);
    window.print();
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;
    const res = applyToJob(
      activeJob.id,
      coverNote.trim() || 'CV ilova qilinib ariza yuborildi.'
    );
    if (!res.ok) {
      setApplyFeedback({ type: 'err', text: res.error ?? 'Xatolik' });
    } else {
      setApplyFeedback({
        type: 'ok',
        text: 'Arizangiz tayyorlangan CV bilan birga yuborildi! Shaxsiy kabinetdan kuzatishingiz mumkin.',
      });
      setCoverNote('');
    }
  };

  const resetFilters = () => {
    setSection('Barchasi');
    setQuery('');
    setCountry('Barchasi');
    setCity('Barchasi');
    setCompany('Barchasi');
    setProfession('Barchasi');
    setWorkType('Barchasi');
    setExperienceLevel('Barchasi');
    setLanguageReq('Barchasi');
    setSalaryQuery('');
  };

  const inputClass =
    'w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
  const selectClass =
    'px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm';

  // DETAIL VIEW FOR JOB
  if (activeJob) {
    const saved = state.savedJobIds.includes(activeJob.id);
    const alreadyApplied = state.jobApplications.some(
      (a) => a.jobId === activeJob.id && a.applicantId === state.currentUser?.id
    );

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
            { label: 'Ish va karyera', onClick: () => navigate('jobs') },
            { label: activeJob.title },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('jobs')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1630] dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Vakansiyalarga qaytish</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSaveJob(activeJob.id)}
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
                  targetType: 'job',
                  targetId: activeJob.id,
                  targetTitle: activeJob.title,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400"
            >
              <Flag className="w-4 h-4" />
              <span>Shubhali e’lon</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
            {!activeJob.verified && (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Tekshirilmagan e’lon (Demo ogohlantirish)</div>
                  <p className="text-xs mt-1">
                    Xorijiy vakansiyalar uchun kompaniya, ish shartlari va ishga joylashishning qonuniyligi tekshirilishi shart. Rasmiy hujjatsiz oldindan to‘lov talab qilinadigan takliflarga ishonmang.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-blue-700 dark:text-blue-400">{activeJob.section}</span>
                <span aria-hidden="true">·</span>
                <span>{activeJob.workType}</span>
                <span aria-hidden="true">·</span>
                <span>Holat: {activeJob.status}</span>
                <span aria-hidden="true">·</span>
                <span className={activeJob.isDemo ? 'text-amber-800 dark:text-amber-300 font-medium' : 'text-emerald-700 dark:text-emerald-400 font-semibold'}>
                  {activeJob.isDemo ? 'Demo namuna' : 'Haqiqiy e’lon'}
                </span>
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B1630] dark:text-white">
                {activeJob.title}
              </h1>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {activeJob.company} · {activeJob.city}, {activeJob.country}
              </div>
              <div className="font-mono font-semibold text-base text-blue-700 dark:text-blue-400 tabular-nums pt-1">
                {activeJob.salaryRange}
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                Kompaniya haqida
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300">{activeJob.companyAbout}</p>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                Lavozim vazifalari
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {activeJob.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                Talablar
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {activeJob.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                Ish sharoitlari va ish beruvchi ma’lumoti
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {activeJob.conditions.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <div className="text-xs text-slate-500 dark:text-slate-400 pt-2">
                Aloqa tartibi: {activeJob.employerContactInfo} · Oxirgi ariza sanasi: {activeJob.deadline}
              </div>
            </div>
          </div>

          {/* Application box */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Ariza yuborish
              </h2>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <div className="font-semibold text-[#0B1630] dark:text-white">Ilova qilinadigan CV:</div>
                <div>
                  {state.cv.fullName || 'CV to‘ldirilmagan'} — {state.cv.headline}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigate('jobs', 'cv');
                    setMode('cv');
                  }}
                  className="text-blue-700 dark:text-blue-400 font-medium hover:underline pt-1"
                >
                  Ariza oldidan CV ni tahrirlash
                </button>
              </div>

              <div className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                Eslatma: Bu namuna (demo) vakansiya. Haqiqiy ishga joylashish shartnomasi emas.
              </div>

              {alreadyApplied ? (
                <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-sm text-teal-900 dark:text-teal-200 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
                  <span>Siz bu vakansiyaga CV bilan ariza yuborgansiz.</span>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-3">
                  <div>
                    <label htmlFor="job-cover" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Qisqa qo‘shimcha xat
                    </label>
                    <textarea
                      id="job-cover"
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Nima uchun bu lavozimga mos ekaningizni yozing..."
                      className={inputClass}
                    />
                  </div>
                  {applyFeedback && (
                    <div
                      className={`p-3 rounded-lg text-xs ${
                        applyFeedback.type === 'ok'
                          ? 'bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200'
                          : 'bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                      }`}
                    >
                      {applyFeedback.text}
                    </div>
                  )}
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
                  >
                    CV bilan ariza yuborish
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <ReportModal target={reportTarget} onClose={() => setReportTarget(null)} />
      </div>
    );
  }

  const activeTemplate: CVTemplateId = cvDraft.templateId ?? 'classic';
  const skillsList = skillsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const langsList = langsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          ...(mode === 'cv'
            ? [
                { label: 'Ish va karyera', onClick: () => setMode('vacancies') },
                { label: 'CV Builder' },
              ]
            : [{ label: 'Ish va karyera' }]),
        ]}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">
            Career Hub · Namuna (Demo) vakansiyalar
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white">
            Ish, amaliyot va CV Builder
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Mahalliy va xorijiy namuna vakansiyalar hamda 3 shablonli jonli CV konstruktori. Tasdiqlanmagan xorijiy e’lonlar alohida belgilanadi.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canManageVacancies && (
            <button
              type="button"
              onClick={() => setPostOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Vakansiya joylash</span>
            </button>
          )}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => {
                setMode('vacancies');
                if (selectedId === 'cv' || selectedId === 'applicants') navigate('jobs');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'vacancies'
                  ? 'bg-white dark:bg-[#0B1630] text-[#0B1630] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1630] dark:hover:text-white'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Vakansiyalar ({state.jobs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('cv')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'cv'
                  ? 'bg-white dark:bg-[#0B1630] text-[#0B1630] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1630] dark:hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>CV Builder</span>
            </button>
            {canManageVacancies && (
              <button
                type="button"
                onClick={() => setMode('applicants')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'applicants'
                    ? 'bg-white dark:bg-[#0B1630] text-[#0B1630] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1630] dark:hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Nomzodlar ({employerApplicants.length})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {mode === 'applicants' && canManageVacancies ? (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-2">
            <h2 className="font-display font-bold text-xl text-[#0B1630] dark:text-white">
              Nomzodlar va kelib tushgan arizalar (HR panel)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Siz joylagan vakansiyalarga yuborilgan nomzod CVlarini ko‘ring va suhbat holatini belgilang.
            </p>
          </div>

          {employerApplicants.length === 0 ? (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
              <Users className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Hozircha nomzod arizalari kelib tushmagan
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Yangi vakansiya joylang va mutaxassislardan CV arizalarini qabul qiling.
              </p>
              <button
                type="button"
                onClick={() => setPostOpen(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Vakansiya joylash
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {employerApplicants.map((app) => (
                <div
                  key={app.id}
                  className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {app.jobTitle} · {app.company}
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#0B1630] dark:text-white mt-0.5">
                        {app.applicantName}
                      </h3>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {app.cvSnapshot?.headline} · {app.createdAt}
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                      {app.status}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300">{app.coverNote}</p>

                  {app.cvSnapshot?.skills?.length > 0 && (
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      <strong>Ko‘nikmalar:</strong> {app.cvSnapshot.skills.join(', ')}
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateJobApplicationStatus(app.id, 'Ko‘rib chiqilmoqda')}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Ko‘rib chiqilmoqda
                    </button>
                    <button
                      type="button"
                      onClick={() => updateJobApplicationStatus(app.id, 'Suhbatga chaqirildi')}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                    >
                      Suhbatga chaqirish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : mode === 'cv' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* CV Editor */}
          <form
            onSubmit={handleSaveCV}
            className="lg:col-span-6 bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0B1630] dark:text-white">
                  CV ma’lumotlarini tahrirlash
                </h2>
                <div className="text-[11px] text-teal-700 dark:text-teal-400 h-4">
                  {autoSaveStatus || 'O‘zgarishlar avtomatik saqlanadi'}
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Saqlash</span>
              </button>
            </div>

            {/* Template Switcher */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                <LayoutTemplate className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>CV shablonini tanlang</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CV_TEMPLATES.map((tpl) => {
                  const selected = activeTemplate === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setCvDraft({ ...cvDraft, templateId: tpl.id })}
                      className={`p-2.5 rounded-xl border text-left transition-colors ${
                        selected
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-900 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="text-xs font-bold">{tpl.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                        {tpl.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="cv-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Ism va familiya
                </label>
                <input
                  id="cv-name"
                  type="text"
                  value={cvDraft.fullName}
                  onChange={(e) => setCvDraft({ ...cvDraft, fullName: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label htmlFor="cv-head" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Mutaxassislik sarlavhasi
                </label>
                <input
                  id="cv-head"
                  type="text"
                  value={cvDraft.headline}
                  onChange={(e) => setCvDraft({ ...cvDraft, headline: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="cv-region" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Hudud
                </label>
                <input
                  id="cv-region"
                  type="text"
                  value={cvDraft.region}
                  onChange={(e) => setCvDraft({ ...cvDraft, region: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="cv-photo" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Profil rasmi URL (ixtiyoriy)
                </label>
                <input
                  id="cv-photo"
                  type="url"
                  value={cvDraft.avatarUrl ?? ''}
                  onChange={(e) => setCvDraft({ ...cvDraft, avatarUrl: e.target.value })}
                  placeholder="Ixtiyoriy rasm havolasi"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="cv-obj" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Kasbiy maqsad
              </label>
              <textarea
                id="cv-obj"
                rows={2}
                value={cvDraft.objective}
                onChange={(e) => setCvDraft({ ...cvDraft, objective: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="cv-edu" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Ta’lim
              </label>
              <textarea
                id="cv-edu"
                rows={2}
                value={cvDraft.education}
                onChange={(e) => setCvDraft({ ...cvDraft, education: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="cv-skills" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Ko‘nikmalar (vergul bilan)
                </label>
                <input
                  id="cv-skills"
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="cv-langs" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Tillar (vergul bilan)
                </label>
                <input
                  id="cv-langs"
                  type="text"
                  value={langsInput}
                  onChange={(e) => setLangsInput(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="cv-exp" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tajriba
              </label>
              <textarea
                id="cv-exp"
                rows={2}
                value={cvDraft.experience}
                onChange={(e) => setCvDraft({ ...cvDraft, experience: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="cv-proj" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Loyihalar
              </label>
              <textarea
                id="cv-proj"
                rows={2}
                value={cvDraft.projects}
                onChange={(e) => setCvDraft({ ...cvDraft, projects: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="cv-cert" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Sertifikatlar
                </label>
                <input
                  id="cv-cert"
                  type="text"
                  value={cvDraft.certificates}
                  onChange={(e) => setCvDraft({ ...cvDraft, certificates: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="cv-port" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Portfolio havolasi
                </label>
                <input
                  id="cv-port"
                  type="url"
                  value={cvDraft.portfolioUrl}
                  onChange={(e) => setCvDraft({ ...cvDraft, portfolioUrl: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </form>

          {/* Live Printable CV Preview (Always crisp print-safe white paper) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Jonli CV ko‘rinishi · {CV_TEMPLATES.find((t) => t.id === activeTemplate)?.label}
              </div>
              <button
                type="button"
                onClick={handlePrintCV}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>PDF qilib chiqarish</span>
              </button>
            </div>

            <div
              id="cv-printable-area"
              className="bg-white text-slate-900 rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
            >
              {activeTemplate === 'classic' && (
                <div className="p-8 space-y-6">
                  <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
                    <div>
                      <h2 className="font-display font-extrabold text-2xl text-[#0B1630]">
                        {cvDraft.fullName || 'Ism Familiya'}
                      </h2>
                      <div className="text-sm font-semibold text-blue-700 mt-0.5">{cvDraft.headline}</div>
                      <div className="text-xs text-slate-500 mt-1">
                        {cvDraft.region} {cvDraft.portfolioUrl ? `· ${cvDraft.portfolioUrl}` : ''}
                      </div>
                    </div>
                    {cvDraft.avatarUrl && (
                      <img
                        src={cvDraft.avatarUrl}
                        alt={cvDraft.fullName}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                      />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Kasbiy maqsad</h3>
                    <p className="text-sm text-slate-800 leading-relaxed">{cvDraft.objective}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ta’lim</h3>
                    <p className="text-sm text-slate-800">{cvDraft.education}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ko‘nikmalar</h3>
                      <p className="text-sm text-slate-800">{skillsInput}</p>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tillar</h3>
                      <p className="text-sm text-slate-800">{langsInput}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ish tajribasi</h3>
                    <p className="text-sm text-slate-800">{cvDraft.experience}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Loyihalar</h3>
                    <p className="text-sm text-slate-800">{cvDraft.projects}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sertifikatlar</h3>
                    <p className="text-sm text-slate-800">{cvDraft.certificates}</p>
                  </div>
                </div>
              )}

              {activeTemplate === 'modern' && (
                <div>
                  <div className="bg-[#0B1630] text-white p-7 flex items-center justify-between gap-4 border-b-4 border-teal-500">
                    <div>
                      <h2 className="font-display font-extrabold text-2xl">
                        {cvDraft.fullName || 'Ism Familiya'}
                      </h2>
                      <div className="text-sm font-medium text-teal-300 mt-0.5">{cvDraft.headline}</div>
                      <div className="text-xs text-slate-300 mt-1.5">
                        {cvDraft.region} {cvDraft.portfolioUrl ? `· ${cvDraft.portfolioUrl}` : ''}
                      </div>
                    </div>
                    {cvDraft.avatarUrl && (
                      <img
                        src={cvDraft.avatarUrl}
                        alt={cvDraft.fullName}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-400/60 shrink-0"
                      />
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    <div className="sm:col-span-4 bg-slate-50 p-6 space-y-5 border-r border-slate-200">
                      <div className="space-y-1.5">
                        <h3 className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">
                          Ko‘nikmalar
                        </h3>
                        <ul className="space-y-1 text-xs text-slate-800 font-medium">
                          {skillsList.map((sk) => (
                            <li key={sk}>· {sk}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Tillar</h3>
                        <ul className="space-y-1 text-xs text-slate-800">
                          {langsList.map((lg) => (
                            <li key={lg}>· {lg}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">
                          Sertifikatlar
                        </h3>
                        <p className="text-xs text-slate-700 leading-relaxed">{cvDraft.certificates}</p>
                      </div>
                    </div>
                    <div className="sm:col-span-8 p-6 space-y-5">
                      <div className="space-y-1">
                        <h3 className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                          Kasbiy maqsad
                        </h3>
                        <p className="text-sm text-slate-800 leading-relaxed">{cvDraft.objective}</p>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                          Ish tajribasi
                        </h3>
                        <p className="text-sm text-slate-800 leading-relaxed">{cvDraft.experience}</p>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                          Loyihalar
                        </h3>
                        <p className="text-sm text-slate-800 leading-relaxed">{cvDraft.projects}</p>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                          Ta’lim
                        </h3>
                        <p className="text-sm text-slate-800">{cvDraft.education}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTemplate === 'technical' && (
                <div className="p-8 space-y-5">
                  <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#0B1630]">
                    <div>
                      <div className="font-mono text-[11px] text-blue-700 font-semibold uppercase tracking-wider">
                        TEXNIK REZYUME · {cvDraft.region}
                      </div>
                      <h2 className="font-display font-extrabold text-2xl text-[#0B1630] mt-1">
                        {cvDraft.fullName || 'Ism Familiya'}
                      </h2>
                      <div className="font-mono text-xs text-slate-700 mt-1">{cvDraft.headline}</div>
                      {cvDraft.portfolioUrl && (
                        <div className="font-mono text-xs text-blue-700 mt-1">{cvDraft.portfolioUrl}</div>
                      )}
                    </div>
                    {cvDraft.avatarUrl && (
                      <img
                        src={cvDraft.avatarUrl}
                        alt={cvDraft.fullName}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover border border-slate-300"
                      />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-mono text-xs font-bold text-[#0B1630] uppercase">
                      01. Texnik profil va maqsad
                    </h3>
                    <p className="text-sm text-slate-800 leading-relaxed">{cvDraft.objective}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-mono text-xs font-bold text-[#0B1630] uppercase">
                      02. Asosiy texnologiyalar va ko‘nikmalar
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {skillsList.map((sk) => (
                        <div
                          key={sk}
                          className="font-mono text-xs px-2.5 py-1.5 bg-slate-100 border border-slate-200 rounded text-slate-900"
                        >
                          {sk}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-mono text-xs font-bold text-[#0B1630] uppercase">
                      03. Loyihalar va amaliy ishlar
                    </h3>
                    <p className="text-sm text-slate-800 leading-relaxed">{cvDraft.projects}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-mono text-xs font-bold text-[#0B1630] uppercase">
                      04. Ish tajribasi
                    </h3>
                    <p className="text-sm text-slate-800 leading-relaxed">{cvDraft.experience}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                    <div className="space-y-1">
                      <h3 className="font-mono text-xs font-bold text-[#0B1630] uppercase">05. Ta’lim</h3>
                      <p className="text-xs text-slate-800">{cvDraft.education}</p>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-mono text-xs font-bold text-[#0B1630] uppercase">
                        06. Tillar va sertifikatlar
                      </h3>
                      <p className="text-xs text-slate-800">
                        {langsInput} · {cvDraft.certificates}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Section tabs */}
          <div className="flex flex-wrap gap-2">
            {JOB_SECTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSection(sec)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  section === sec
                    ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                    : 'bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          {/* Detailed Filters */}
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                aria-label="Vakansiya qidirish"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Lavozim yoki ko‘nikma..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm"
              />
            </div>
            <select aria-label="Kompaniya" value={company} onChange={(e) => setCompany(e.target.value)} className={selectClass}>
              {companies.map((c) => (
                <option key={c} value={c}>
                  {c === 'Barchasi' ? 'Barcha kompaniyalar' : c}
                </option>
              ))}
            </select>
            <select aria-label="Davlat" value={country} onChange={(e) => setCountry(e.target.value)} className={selectClass}>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c === 'Barchasi' ? 'Barcha davlatlar' : c}
                </option>
              ))}
            </select>
            <select aria-label="Shahar" value={city} onChange={(e) => setCity(e.target.value)} className={selectClass}>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === 'Barchasi' ? 'Barcha shaharlar' : c}
                </option>
              ))}
            </select>
            <select aria-label="Kasb" value={profession} onChange={(e) => setProfession(e.target.value)} className={selectClass}>
              {professions.map((p) => (
                <option key={p} value={p}>
                  {p === 'Barchasi' ? 'Barcha kasblar' : p}
                </option>
              ))}
            </select>
            <select aria-label="Ish turi" value={workType} onChange={(e) => setWorkType(e.target.value)} className={selectClass}>
              <option value="Barchasi">Ish turi (barchasi)</option>
              <option value="To‘liq kun">To‘liq kun</option>
              <option value="Qisman">Qisman</option>
              <option value="Masofaviy">Masofaviy</option>
              <option value="Amaliyot">Amaliyot</option>
            </select>
            <select aria-label="Tajriba" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} className={selectClass}>
              <option value="Barchasi">Tajriba darajasi</option>
              <option value="Tajribasiz">Tajribasiz</option>
              <option value="1-2 yil">1-2 yil</option>
              <option value="3+ yil">3+ yil</option>
            </select>
            <select aria-label="Til bilish" value={languageReq} onChange={(e) => setLanguageReq(e.target.value)} className={selectClass}>
              <option value="Barchasi">Til bilish darajasi</option>
              <option value="O‘zbek">O‘zbek</option>
              <option value="Ingliz">Ingliz tili</option>
              <option value="Rus">Rus tili</option>
            </select>
            <input
              type="text"
              aria-label="Maosh bo‘yicha qidiruv"
              value={salaryQuery}
              onChange={(e) => setSalaryQuery(e.target.value)}
              placeholder="Maosh (masalan: 5 000 000)"
              className={inputClass}
            />
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
            >
              Filtrlarni tozalash
            </button>
          </div>

          <div className="text-sm text-slate-600 dark:text-slate-300">
            Topilgan vakansiyalar:{' '}
            <span className="font-semibold text-[#0B1630] dark:text-white tabular-nums">
              {filtered.length}
            </span>{' '}
            ta (Demo namuna)
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
              <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Mos vakansiya topilmadi
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Qidiruv so‘zini o‘zgartiring yoki barcha filtrlarni tozalang.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium rounded-lg"
              >
                Barcha vakansiyalarni ko‘rish
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((job) => {
                const saved = state.savedJobIds.includes(job.id);
                return (
                  <article
                    key={job.id}
                    className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500 dark:text-slate-400">{job.section}</span>
                        <span
                          className={
                            job.verified
                              ? 'text-teal-700 dark:text-teal-400 font-medium'
                              : 'text-amber-700 dark:text-amber-400 font-semibold'
                          }
                        >
                          {!job.isDemo ? 'Haqiqiy · Tasdiqlangan' : job.verified ? 'Demo · Tasdiqlangan' : 'Tekshirilmagan'}
                        </span>
                      </div>
                      <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white leading-snug">
                        {job.title}
                      </h2>
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {job.company} · {job.city}, {job.country}
                      </div>
                      <div className="font-mono font-semibold text-sm text-blue-700 dark:text-blue-400 tabular-nums">
                        {job.salaryRange}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        Talablar: {job.requirements.slice(0, 2).join(', ')}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Tajriba: {job.experienceLevel} · Muddat: {job.deadline} · Holat: {job.status}
                      </div>
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSaveJob(job.id)}
                        aria-label={`${job.title} saqlash`}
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
                        onClick={() => navigate('jobs', job.id)}
                        className="flex-1 py-2 px-4 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors"
                      >
                        Batafsil va ariza
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Employer Vacancy Posting Modal */}
      {postOpen && canManageVacancies && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Yangi vakansiya joylash"
        >
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-[#0B1630] dark:text-white">
                Yangi vakansiya joylash
              </h2>
              <button
                type="button"
                onClick={() => {
                  setPostOpen(false);
                  if (selectedId === 'post') navigate('jobs');
                }}
                aria-label="Oynani yopish"
                className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {postError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200">
                {postError}
              </div>
            )}

            <form onSubmit={handleCreateVacancy} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Lavozim nomi
                  </label>
                  <input
                    type="text"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="Masalan: Frontend dasturchi"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Kompaniya / Tashkilot
                  </label>
                  <input
                    type="text"
                    value={postCompany}
                    onChange={(e) => setPostCompany(e.target.value)}
                    placeholder="Masalan: Andijon Tech"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Shahar / Hudud
                  </label>
                  <input
                    type="text"
                    value={postCity}
                    onChange={(e) => setPostCity(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Bo‘lim
                  </label>
                  <select
                    value={postSection}
                    onChange={(e) => setPostSection(e.target.value as JobSection)}
                    className={inputClass}
                  >
                    {JOB_SECTIONS.filter((s) => s !== 'Barchasi').map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Ish turi
                  </label>
                  <select
                    value={postWorkType}
                    onChange={(e) => setPostWorkType(e.target.value as JobVacancy['workType'])}
                    className={inputClass}
                  >
                    <option value="To‘liq kun">To‘liq kun</option>
                    <option value="Qisman">Qisman</option>
                    <option value="Masofaviy">Masofaviy</option>
                    <option value="Amaliyot">Amaliyot</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Maosh diapazoni
                  </label>
                  <input
                    type="text"
                    value={postSalary}
                    onChange={(e) => setPostSalary(e.target.value)}
                    placeholder="5 000 000 - 8 000 000 so‘m"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Tajriba darajasi
                  </label>
                  <select
                    value={postExp}
                    onChange={(e) => setPostExp(e.target.value as ExperienceLevel)}
                    className={inputClass}
                  >
                    <option value="Tajribasiz">Tajribasiz</option>
                    <option value="1-2 yil">1-2 yil</option>
                    <option value="3+ yil">3+ yil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Oxirgi sana
                  </label>
                  <input
                    type="date"
                    value={postDeadline}
                    onChange={(e) => setPostDeadline(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Kompaniya haqida
                </label>
                <textarea
                  rows={2}
                  value={postAbout}
                  onChange={(e) => setPostAbout(e.target.value)}
                  placeholder="Kompaniya faoliyati va jamoasi haqida..."
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Talablar (har bir qator alohida)
                  </label>
                  <textarea
                    rows={3}
                    value={postReq}
                    onChange={(e) => setPostReq(e.target.value)}
                    placeholder={'React va TypeScript bilimi\nJamoa bilan ishlash'}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Vazifalar (har bir qator alohida)
                  </label>
                  <textarea
                    rows={3}
                    value={postResp}
                    onChange={(e) => setPostResp(e.target.value)}
                    placeholder={'Veb interfeyslarni ishlab chiqish\nKod sifatini ta’minlash'}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Kasb yo‘nalishi
                  </label>
                  <input
                    type="text"
                    value={postProfession}
                    onChange={(e) => setPostProfession(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Aloqa / HR ma’lumoti
                  </label>
                  <input
                    type="text"
                    value={postContact}
                    onChange={(e) => setPostContact(e.target.value)}
                    placeholder="hr@kompaniya.uz"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPostOpen(false);
                    if (selectedId === 'post') navigate('jobs');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={postBusy}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {postBusy ? 'Saqlanmoqda...' : 'Vakansiyani e’lon qilish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
