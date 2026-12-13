import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UZBEKISTAN_REGIONS } from '../data/seedData';
import type { UserRole } from '../types';

export function OnboardingModal() {
  const { firebaseUser, needsOnboarding, completeOnboarding, logout, authBusy, pendingRole } = useApp();

  const [name, setName] = useState(firebaseUser?.displayName ?? '');
  const [age, setAge] = useState(pendingRole === 'minor' ? '16' : '20');
  const [region, setRegion] = useState('Andijon viloyati');
  const [district, setDistrict] = useState('Andijon shahri');
  const [role, setRole] = useState<UserRole>(pendingRole === 'admin' ? 'youth' : pendingRole);
  const [error, setError] = useState('');

  useEffect(() => {
    if (firebaseUser?.displayName && !name) {
      setName(firebaseUser.displayName);
    }
  }, [firebaseUser?.displayName]);

  useEffect(() => {
    if (pendingRole === 'minor') {
      setAge('16');
      setRole('minor');
    } else if (pendingRole !== 'admin') {
      setRole(pendingRole);
      setAge((prev) => (Number(prev) < 18 ? '20' : prev));
    }
  }, [pendingRole]);

  if (!firebaseUser || !needsOnboarding) return null;

  const numericAge = Number(age);
  const isMinorAge = !Number.isNaN(numericAge) && numericAge > 0 && numericAge < 18;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await completeOnboarding({
      name: name.trim(),
      age: Number.isNaN(numericAge) ? 20 : numericAge,
      region,
      district: district.trim(),
      role: isMinorAge ? 'minor' : role,
    });
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Profilni birlamchi sozlash"
    >
      <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            Birinchi kirish · Yakuniy qadam
          </div>
          <h2 className="font-display font-bold text-xl text-[#0B1630] dark:text-white">
            Shaxsiy profilingizni moslang
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Hududingiz, rolingiz va yoshingizga mos imkoniyatlar hamda xavfsizlik qoidalarini yoqish uchun quyidagi ma’lumotlarni tasdiqlang.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="onb-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Ism va familiya
            </label>
            <input
              id="onb-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masalan: Azizbek Rahimov"
              className={inputClass}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="onb-age" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Yoshingiz
              </label>
              <input
                id="onb-age"
                type="number"
                min={12}
                max={80}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="onb-role" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Platformadagi rolingiz
              </label>
              <select
                id="onb-role"
                value={isMinorAge ? 'minor' : role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                disabled={isMinorAge}
                className={inputClass}
              >
                {isMinorAge ? (
                  <option value="minor">O‘quvchi (18 yoshgacha himoyalangan)</option>
                ) : (
                  <>
                    <option value="youth">Yosh / Talaba</option>
                    <option value="mentor">Ustoz / Mentor</option>
                    <option value="employer">Ish beruvchi / Kompaniya</option>
                    <option value="investor">Hamkor / Investor</option>
                  </>
                )}
              </select>
            </div>
          </div>

          {isMinorAge && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                18 yoshdan kichik bo‘lganingiz uchun shaxsiy kontaktlarni yashirish va moliyaviy bitimlarni cheklash rejimi avtomatik yoqiladi.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="onb-region" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Viloyat / Hudud
              </label>
              <select
                id="onb-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className={inputClass}
              >
                {UZBEKISTAN_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="onb-district" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Tuman / Shahar
              </label>
              <input
                id="onb-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Andijon shahri"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              Chiqish
            </button>
            <button
              type="submit"
              disabled={authBusy}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{authBusy ? 'Saqlanmoqda...' : 'Ichki ekotizimga kirish'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
