import './instrument';
import React from 'react';
import ReactDOM from 'react-dom/client';
import * as Sentry from '@sentry/react';
import App from './App';
import { CartProvider } from './context/CartContext';
import './index.css';

const rootElement = document.getElementById('root')!;

ReactDOM.createRoot(rootElement, {
  onUncaughtError: Sentry.reactErrorHandler((error, errorInfo) => {
    console.error('Uncaught React error:', error, errorInfo.componentStack);
  }),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <React.StrictMode>
    <Sentry.ErrorBoundary
      fallback={({ resetError }) => (
        <div
          dir="rtl"
          className="min-h-screen bg-[#0d0b0f] text-[#ede6d6] flex items-center justify-center p-4 font-readex"
        >
          <div className="max-w-md w-full rounded-2xl bg-[#15121b] border border-amber-900/40 p-6 text-center space-y-4 shadow-2xl">
            <h1 className="text-lg font-black text-amber-200">
              عذراً، حدث خطأ غير متوقع
            </h1>
            <p className="text-xs text-stone-300 leading-relaxed">
              تم إرسال تقرير الخطأ تلقائياً لفريق المتجر. يمكنك إعادة تحميل الصفحة للمتابعة.
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black transition-colors"
              >
                إعادة تحميل الصفحة
              </button>
              <button
                type="button"
                onClick={resetError}
                className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-200 border border-amber-900/40 text-xs font-bold transition-colors"
              >
                حاول مجدداً
              </button>
            </div>
          </div>
        </div>
      )}
    >
      <CartProvider>
        <App />
      </CartProvider>
    </Sentry.ErrorBoundary>
  </React.StrictMode>
);
