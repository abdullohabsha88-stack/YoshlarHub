import React from 'react';
import { Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function NotFoundPage() {
  const { navigate } = useApp();

  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
      <Compass className="w-12 h-12 text-blue-600 dark:text-blue-400 mx-auto" />
      <div className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">404</div>
      <h1 className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white">
        Sahifa topilmadi
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko‘chirilgan bo‘lishi mumkin.
      </p>
      <button
        type="button"
        onClick={() => navigate('workspace')}
        className="px-6 py-3 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl"
      >
        Ekotizim markaziga qaytish
      </button>
    </div>
  );
}
