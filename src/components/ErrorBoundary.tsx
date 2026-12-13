import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Kutilmagan texnik xatolik yuz berdi.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('YoshlarHub boundary error:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Ma’lumotlarni yuklashda vaqtinchalik xatolik yuz berdi. Sahifani yangilab qayta urinib ko‘ring.';
      if (this.state.message.includes('Quota exceeded')) {
        friendly = 'Firestore bepul kundalik limiti tugadi. Ertangi kun (Pacific vaqti) yangilangach qayta urinib ko‘ring.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'Ushbu amal uchun ruxsat yetarli emas yoki sessiya muddati tugagan.';
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F8FC] dark:bg-[#080F20] px-4">
          <div className="max-w-md w-full bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-display font-bold text-xl text-[#0B1630] dark:text-white">
              Tizimda xatolik yuz berdi
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Sahifani yangilash</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
