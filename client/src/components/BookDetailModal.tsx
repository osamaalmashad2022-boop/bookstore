import React, { useState } from 'react';
import { Book } from '../types';
import { X, BookOpen, Clock, FileText, Check, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
  onSelectBook?: (book: Book) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  onClose,
}) => {
  const { addToCart, items } = useCart();
  const [activeTab, setActiveTab] = useState<'overview' | 'excerpt'>('overview');
  const [added, setAdded] = useState(false);

  React.useEffect(() => {
    setActiveTab('overview');
  }, [book?.id]);

  // Close on Escape key press and prevent background scrolling
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (book) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [book, onClose]);

  if (!book) return null;

  const cartItem = items.find(i => i.book.id === book.id);
  const inCartQty = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = () => {
    if (book.stock_quantity <= 0) return;
    addToCart(book, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'beginner': return 'مبتدئ (مدخل مبسط)';
      case 'intermediate': return 'متوسط (تطبيق وفهم)';
      case 'advanced': return 'متقدم (تعمق وأصول)';
      default: return 'عام';
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto flex min-h-full items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      {/* Modal / Bottom Sheet Box - Gothic Sanctuary */}
      <div
        className="relative my-auto bg-[#120f17] text-[#ede6d6] w-full sm:max-w-xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border-2 border-amber-900/60 candle-glow text-right"
        onClick={e => e.stopPropagation()}
      >
        {/* Mobile Bottom-Sheet Drag Indicator */}
        <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0">
          <span className="w-10 h-1 rounded-full bg-stone-700" />
        </div>

        {/* Header / Dismiss */}
        <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-amber-900/30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <span className="text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 whitespace-nowrap shrink-0">
              <span className="sm:hidden">مخطوطة 📜</span>
              <span className="hidden sm:inline">مخطوطة من المقبرة 📜</span>
            </span>
            {book.stock_quantity > 0 ? (
              <span className="text-[11px] sm:text-xs text-amber-400 font-semibold flex items-center gap-1 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block shrink-0"></span>
                <span className="sm:hidden">متوفر للشحن</span>
                <span className="hidden sm:inline">متوفر بالمقبرة للشحن الفوري</span>
              </span>
            ) : (
              <span className="text-[11px] sm:text-xs text-rose-400 font-semibold whitespace-nowrap">مفقود حالياً</span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="إغلاق التفاصيل"
            className="w-9 h-9 rounded-full bg-stone-900 text-stone-400 hover:text-white flex items-center justify-center transition-colors border border-stone-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-4 sm:space-y-5">
          {/* Top Info Banner */}
          <div className="flex gap-4">
            <div className="w-28 sm:w-36 aspect-[3/4] rounded-xl overflow-hidden bg-stone-900 shadow-xl shrink-0 border border-amber-900/40">
              <img
                src={book.cover_image}
                alt={book.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="100%" height="100%" fill="%231c1917"/><rect x="15" y="15" width="270" height="370" rx="8" fill="%23292524" stroke="%23d97706" stroke-width="2" stroke-dasharray="4 4"/><text x="50%" y="45%" text-anchor="middle" fill="%23fbbf24" font-family="sans-serif" font-size="20" font-weight="bold">دار المعرفة</text><text x="50%" y="55%" text-anchor="middle" fill="%23a8a29e" font-family="sans-serif" font-size="14">غلاف الكتاب</text></svg>';
                }}
              />
            </div>
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <h2 className="text-base sm:text-xl font-bold font-readex text-amber-100 leading-snug mb-1">
                  {book.title}
                </h2>
                <p className="text-xs text-amber-400/80 font-medium mb-3">
                  تأليف: {book.author}
                </p>

                {/* Topics / Tags */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {(book.sub_topics || '').split(',').map(t => t.trim()).filter(Boolean).map((tag, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-stone-900 text-stone-300 border border-stone-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2 pt-2 border-t border-amber-950/60">
                <span className="text-xl sm:text-2xl font-black text-amber-400">
                  {book.price} <span className="text-xs font-normal text-stone-400">ج.م</span>
                </span>
                {book.original_price && book.original_price > book.price && (
                  <span className="text-xs text-stone-500 line-through">
                    {book.original_price} ج.م
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Book DNA Badges Card */}
          <div className="bg-[#181420] rounded-2xl p-3 border border-amber-900/40 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-1.5">
              <span className="text-[10px] text-stone-400 block mb-1">مستوى الصعوبة</span>
              <span className="font-bold text-amber-200 block text-[11px]">
                {getLevelLabel(book.reader_level)}
              </span>
            </div>
            <div className="p-1.5 border-x border-amber-900/30">
              <span className="text-[10px] text-stone-400 block mb-1">عدد الصفحات</span>
              <span className="font-bold text-amber-200 flex items-center justify-center gap-1 text-[11px]">
                <BookOpen className="w-3 h-3 text-amber-400" />
                {book.page_count} ص
              </span>
            </div>
            <div className="p-1.5">
              <span className="text-[10px] text-stone-400 block mb-1">وقت القراءة المقدر</span>
              <span className="font-bold text-amber-200 flex items-center justify-center gap-1 text-[11px]">
                <Clock className="w-3 h-3 text-amber-400" />
                ~{book.reading_time_hours} س
              </span>
            </div>
          </div>

          {/* Navigation Tabs (Overview vs Look Inside / Excerpt) */}
          <div className="flex border-b border-amber-900/40">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex-1 sm:flex-initial pb-2.5 px-3 sm:px-4 text-xs font-bold transition-all relative text-center whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'text-amber-400 border-b-2 border-amber-400'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              سر القراءة والأثر
            </button>
            <button
              onClick={() => setActiveTab('excerpt')}
              className={`flex-1 sm:flex-initial pb-2.5 px-3 sm:px-4 text-xs font-bold transition-all flex items-center justify-center gap-1.5 relative whitespace-nowrap ${
                activeTab === 'excerpt'
                  ? 'text-amber-400 border-b-2 border-amber-400'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="sm:hidden">مقتطف من الكتاب</span>
              <span className="hidden sm:inline">تصفح مقتطف من الكتاب (Look Inside)</span>
            </button>
          </div>

          {/* Tab Contents */}
          {activeTab === 'overview' ? (
            <div className="space-y-4 text-xs sm:text-sm text-stone-300 leading-relaxed font-readex">
              {/* Why Read This Book Callout */}
              <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs mb-1.5 font-readex">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  لماذا تتبنى هذا الكتاب بالتحديد؟
                </div>
                <p className="text-amber-100/90 leading-relaxed">
                  {book.why_read}
                </p>
              </div>

              {/* Physical Book Specifications */}
              <div className="text-[11px] text-stone-400 space-y-1 bg-black/40 p-3 rounded-xl border border-stone-800 font-readex">
                <p>📦 <strong>نوع المنتج:</strong> نسخة ورقية أصلية مجلدة فاخرة، محفوظة بعناية.</p>
                <p>🚚 <strong>التوصيل:</strong> شحن سريع لجميع المحافظات مع الدفع نقداً عند الاستلام COD.</p>
              </div>
            </div>
          ) : (
            <div className="bg-[#181420] rounded-2xl p-4 border border-amber-900/40 space-y-3 font-readex">
              <div className="flex items-center justify-between pb-2 border-b border-amber-900/30">
                <span className="text-xs font-bold text-amber-300 font-readex">مقتطف من صفحات المخطوطة الأولى</span>
                <span className="text-[10px] text-stone-400">معاينة أصلية</span>
              </div>
              <p className="text-xs sm:text-sm text-stone-200 whitespace-pre-line leading-relaxed font-readex">
                {book.excerpt_text || '«كل كتاب تراه هنا قد نجا من النسيان.. كل كتاب كان له صديق، وله روح.»'}
              </p>
            </div>
          )}
        </div>

        {/* Footer Fixed Action */}
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-amber-900/30 bg-[#16131d] flex items-center justify-between gap-3 shrink-0">
          <div className="shrink-0">
            <span className="text-[10px] text-stone-400 block">عند الاستلام</span>
            <span className="text-base font-bold text-amber-400 whitespace-nowrap">{book.price} ج.م</span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={book.stock_quantity <= 0}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              book.stock_quantity <= 0
                ? 'bg-stone-900 text-stone-600 border border-stone-800 cursor-not-allowed'
                : added
                ? 'bg-amber-400 text-stone-950 font-black'
                : 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 text-stone-950 font-black shadow-lg shadow-amber-950/40 active:scale-[0.98]'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>تمت الإضافة لصندوقك!</span>
              </>
            ) : inCartQty > 0 ? (
              <span>📜 أضف نسخة إضافية ({inCartQty})</span>
            ) : (
              <>
                <span className="min-[390px]:hidden">📜 تبنّ الكتاب وأضفه للصندوق</span>
                <span className="hidden min-[390px]:inline">📜 تبنّ هذا الكتاب وأضفه لصندوقك</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
