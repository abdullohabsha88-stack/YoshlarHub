import React, { useState } from 'react';
import { Flag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SafetyReport } from '../types';

interface ReportModalProps {
  target: {
    targetType: SafetyReport['targetType'];
    targetId: string;
    targetTitle: string;
  } | null;
  onClose: () => void;
}

export function ReportModal({ target, onClose }: ReportModalProps) {
  const { submitReport } = useApp();
  const [reason, setReason] = useState('');

  if (!target) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) return;
    submitReport({
      targetType: target.targetType,
      targetId: target.targetId,
      targetTitle: target.targetTitle,
      reason: reason.trim(),
    });
    setReason('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4" role="dialog" aria-modal="true" aria-label="Shubhali e’lonni xabar qilish">
      <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <Flag className="w-5 h-5" />
            <h3 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">Shikoyat yuborish</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Yopish" className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Obyekt: <span className="font-semibold text-slate-900 dark:text-white">{target.targetTitle}</span>
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="report-reason" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Sababni yozing
            </label>
            <textarea
              id="report-reason"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Masalan: noqonuniy talab, shubhali shartlar yoki shaxsiy ma’lumot so‘ralmoqda..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
              Bekor qilish
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg">
              Moderatsiyaga yuborish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
