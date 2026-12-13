import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, ShieldAlert, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COLLABORATION_TYPES,
  STARTUP_CATEGORIES,
  STARTUP_STAGES,
  UZBEKISTAN_REGIONS,
} from '../data/seedData';
import { createDefaultStartupDraft } from '../services/storage';
import type { CollaborationType, StartupCategory, StartupDraft, StartupStage } from '../types';

const STEP_TITLES = [
  'Asosiy ma’lumotlar',
  'Muammo va yechim',
  'Loyiha tavsifi va imkoniyatlar',
  'Yo‘nalish (Kategoriya)',
  'Jamoa va muallif',
  'Bosqich va rivojlanish rejasi',
  'Hamkorlik va mablag‘ ehtiyoji',
  'Taqdimot va media havola',
  'Tekshirish va e’lon qilish',
];

interface StartupWizardModalProps {
  open: boolean;
  onClose: () => void;
}

export function StartupWizardModal({ open, onClose }: StartupWizardModalProps) {
  const { state, addStartup, saveStartupDraft, showToast } = useApp();

  const buildInitialDraft = (): StartupDraft => {
    if (state.startupDraft) return state.startupDraft;
    return createDefaultStartupDraft(
      state.currentUser?.name ?? '',
      state.settings.activeRegion
    );
  };

  const [draft, setDraft] = useState<StartupDraft>(buildInitialDraft);
  const [stepError, setStepError] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(buildInitialDraft());
      setStepError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const updateField = <K extends keyof StartupDraft>(key: K, value: StartupDraft[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      saveStartupDraft(next);
      return next;
    });
    if (stepError) setStepError('');
  };

  const validateStep = (step: number): string | null => {
    switch (step) {
      case 1:
        if (draft.name.trim().length < 3) {
          return 'Loyiha nomi kamida 3 ta belgidan iborat bo‘lishi kerak.';
        }
        return null;
      case 2:
        if (draft.problem.trim().length < 8 || draft.solution.trim().length < 8) {
          return 'Muammo va yechim maydonlarini kamida 8 ta belgi bilan aniq yozing.';
        }
        return null;
      case 3:
        if (draft.description.trim().length < 10) {
          return 'Loyiha tavsifi kamida 10 ta belgidan iborat bo‘lsin.';
        }
        return null;
      case 5:
        if (draft.authorName.trim().length < 2) {
          return 'Muallif ismini kiriting.';
        }
        return null;
      case 8:
        if (draft.mediaUrl.trim() && !/^https?:\/\/.+/i.test(draft.mediaUrl.trim())) {
          return 'Taqdimot havolasi https:// yoki http:// bilan boshlanishi kerak.';
        }
        return null;
      default:
        return null;
    }
  };

  const handleNext = () => {
    const err = validateStep(draft.step);
    if (err) {
      setStepError(err);
      return;
    }
    const nextStep = Math.min(9, draft.step + 1);
    updateField('step', nextStep);
  };

  const handleBack = () => {
    setStepError('');
    updateField('step', Math.max(1, draft.step - 1));
  };

  const handleResetDraft = () => {
    const fresh = createDefaultStartupDraft(
      state.currentUser?.name ?? '',
      state.settings.activeRegion
    );
    setDraft(fresh);
    saveStartupDraft(null);
    setStepError('');
    showToast('Startap qoralamasi tozalandi.');
  };

  const parseFeatures = (raw: string): string[] =>
    raw
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);

  const handlePublish = () => {
    for (let s = 1; s <= 8; s += 1) {
      const err = validateStep(s);
      if (err) {
        updateField('step', s);
        setStepError(err);
        return;
      }
    }

    const featuresList = parseFeatures(draft.featuresText);

    addStartup({
      name: draft.name.trim(),
      tagline: draft.tagline.trim() || draft.solution.trim().slice(0, 95),
      description: draft.description.trim(),
      problem: draft.problem.trim(),
      solution: draft.solution.trim(),
      features: featuresList.length > 0 ? featuresList : undefined,
      roadmap:
        draft.roadmap.trim() ||
        '1-bosqich: Prototip sinovi. 2-bosqich: Andijon va hududlarda joriy etish.',
      category: draft.category,
      stage: draft.stage,
      collaborationType: draft.collaborationType,
      fundingNeeded: draft.fundingNeeded.trim() || undefined,
      fundingUsage: draft.fundingUsage.trim() || undefined,
      team: draft.team.trim() || '1–2 kishilik tashabbus guruhi',
      mediaUrl: draft.mediaUrl.trim() || undefined,
      authorName: draft.authorName.trim() || state.currentUser?.name || 'Yosh Muallif',
      authorRole: draft.authorRole.trim() || 'Loyiha asoschisi',
      region: draft.region,
    });
    onClose();
  };

  const progressPct = Math.round((draft.step / 9) * 100);
  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="9 bosqichli startap joylashtirish ustasi"
    >
      <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header & Progress */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                Bosqich {draft.step} / 9 · {STEP_TITLES[draft.step - 1]}
              </div>
              <h2 className="font-display font-bold text-xl text-[#0B1630] dark:text-white mt-0.5">
                Startap joylashtirish ustasi
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetDraft}
                title="Qoralamani tozalash"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Qoralamani tozalash</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Ustani yopish"
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-teal-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Avtomatik qoralama localStorage ga saqlanmoqda</span>
              {state.startupDraft?.updatedAt && (
                <span>Oxirgi saqlash: {state.startupDraft.updatedAt}</span>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {stepError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-sm text-rose-800 dark:text-rose-200">
              {stepError}
            </div>
          )}

          {draft.step === 1 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wiz-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Loyiha nomi *
                </label>
                <input
                  id="wiz-name"
                  type="text"
                  value={draft.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Masalan: Andijon Smart Logistika"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="wiz-tagline" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Qisqacha shior (1 jumlada)
                </label>
                <input
                  id="wiz-tagline"
                  type="text"
                  value={draft.tagline}
                  onChange={(e) => updateField('tagline', e.target.value)}
                  placeholder="Fermerlar va omborlarni bog‘lovchi logistika tizimi"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="wiz-region" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Hudud
                </label>
                <select
                  id="wiz-region"
                  value={draft.region}
                  onChange={(e) => updateField('region', e.target.value)}
                  className={inputClass}
                >
                  {UZBEKISTAN_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {draft.step === 2 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wiz-problem" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Qaysi muammoni hal qilmoqdasiz? *
                </label>
                <textarea
                  id="wiz-problem"
                  rows={3}
                  value={draft.problem}
                  onChange={(e) => updateField('problem', e.target.value)}
                  placeholder="Mavjud og‘riqli nuqtani va uning auditoriyaga ta’sirini yozing..."
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="wiz-solution" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Taklif etilayotgan yechim *
                </label>
                <textarea
                  id="wiz-solution"
                  rows={3}
                  value={draft.solution}
                  onChange={(e) => updateField('solution', e.target.value)}
                  placeholder="Mahsulotingiz yoki xizmatingiz muammoni qanday yengillashtiradi?"
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {draft.step === 3 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wiz-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Loyiha haqida batafsil tavsif *
                </label>
                <textarea
                  id="wiz-desc"
                  rows={4}
                  value={draft.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Maqsadli auditoriya, afzalliklar va kutilayotgan natija..."
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="wiz-features" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Asosiy mahsulot imkoniyatlari (har bir qatorga yoki vergul bilan)
                </label>
                <textarea
                  id="wiz-features"
                  rows={3}
                  value={draft.featuresText}
                  onChange={(e) => updateField('featuresText', e.target.value)}
                  placeholder="Oflayn rejimda ishlash&#10;O‘zbekcha interfeys&#10;Telegramsiz toza veb-panel"
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {draft.step === 4 && (
            <div className="space-y-3">
              <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Loyiha yo‘nalishini tanlang
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STARTUP_CATEGORIES.map((cat) => {
                  const selected = draft.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => updateField('category', cat as StartupCategory)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                        selected
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {draft.step === 5 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wiz-team" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Jamoa tarkibi
                </label>
                <input
                  id="wiz-team"
                  type="text"
                  value={draft.team}
                  onChange={(e) => updateField('team', e.target.value)}
                  placeholder="Masalan: 2 dasturchi, 1 dizayner, 1 marketolog"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="wiz-author" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Muallif ismi *
                  </label>
                  <input
                    id="wiz-author"
                    type="text"
                    value={draft.authorName}
                    onChange={(e) => updateField('authorName', e.target.value)}
                    placeholder="Ism familiya"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="wiz-role" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Muallif roli
                  </label>
                  <input
                    id="wiz-role"
                    type="text"
                    value={draft.authorRole}
                    onChange={(e) => updateField('authorRole', e.target.value)}
                    placeholder="Asoschi / Product Manager"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {draft.step === 6 && (
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                  Loyiha bosqichi
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STARTUP_STAGES.map((st) => {
                    const selected = draft.stage === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateField('stage', st as StartupStage)}
                        className={`text-left px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                          selected
                            ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-800 dark:text-teal-200'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label htmlFor="wiz-roadmap" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Keyingi 6 oylik rivojlanish rejasi (Roadmap)
                </label>
                <textarea
                  id="wiz-roadmap"
                  rows={3}
                  value={draft.roadmap}
                  onChange={(e) => updateField('roadmap', e.target.value)}
                  placeholder="1-bosqich: Andijon viloyatida pilot sinov..."
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {draft.step === 7 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wiz-collab" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Kerakli hamkorlik turi
                </label>
                <select
                  id="wiz-collab"
                  value={draft.collaborationType}
                  onChange={(e) => updateField('collaborationType', e.target.value as CollaborationType)}
                  className={inputClass}
                >
                  {COLLABORATION_TYPES.map((ct) => (
                    <option key={ct} value={ct}>
                      {ct}
                    </option>
                  ))}
                </select>
              </div>
              {state.currentUser?.isMinor && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Voyaga yetmaganlar (18 yoshdan kichik) uchun to‘g‘ridan-to‘g‘ri moliyaviy bitimlar yopiq; mentor yoki jamoa hamkorligini tanlash tavsiya etiladi.
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="wiz-fund" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Taxminiy mablag‘ smetasi (ixtiyoriy)
                  </label>
                  <input
                    id="wiz-fund"
                    type="text"
                    value={draft.fundingNeeded}
                    onChange={(e) => updateField('fundingNeeded', e.target.value)}
                    placeholder="Masalan: $10 000 (namuna smeta)"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="wiz-usage" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Mablag‘ nimaga sarflanadi
                  </label>
                  <input
                    id="wiz-usage"
                    type="text"
                    value={draft.fundingUsage}
                    onChange={(e) => updateField('fundingUsage', e.target.value)}
                    placeholder="Prototip, server, marketing..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {draft.step === 8 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wiz-media" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Video / Taqdimot yoki GitHub havolasi (ixtiyoriy)
                </label>
                <input
                  id="wiz-media"
                  type="url"
                  value={draft.mediaUrl}
                  onChange={(e) => updateField('mediaUrl', e.target.value)}
                  placeholder="https://example.uz/pitch-deck"
                  className={inputClass}
                />
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Demo rejimda fayl yuklash talab qilinmaydi; tashqi taqdimot havolasini kiritishingiz yoki bo‘sh qoldirishingiz mumkin.
              </div>
            </div>
          )}

          {draft.step === 9 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Barcha ma’lumotlarni tekshiring</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-sm">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Loyiha va hudud</div>
                  <div className="font-display font-bold text-base text-[#0B1630] dark:text-white">
                    {draft.name} · {draft.region}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 text-xs mt-0.5">
                    {draft.category} · {draft.stage} · {draft.collaborationType}
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Muammo va yechim</div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                    <strong>Muammo:</strong> {draft.problem}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                    <strong>Yechim:</strong> {draft.solution}
                  </p>
                </div>
                {parseFeatures(draft.featuresText).length > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Imkoniyatlar</div>
                    <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                      {parseFeatures(draft.featuresText).map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  Muallif: <span className="font-medium text-slate-900 dark:text-white">{draft.authorName}</span> ({draft.authorRole})
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer navigation */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#080F20]">
          <button
            type="button"
            onClick={draft.step === 1 ? onClose : handleBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            {draft.step > 1 && <ArrowLeft className="w-4 h-4" />}
            <span>{draft.step === 1 ? 'Bekor qilish' : 'Orqaga'}</span>
          </button>

          {draft.step < 9 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <span>Keyingi bosqich</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Startapni e’lon qilish</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
