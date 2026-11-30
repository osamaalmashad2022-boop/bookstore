import React from 'react';
import { Book } from '../types';
import { Clock, BookText, Plus, Check, BookOpen } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Candle } from './Candle';

interface BookCardProps {
  book: Book;
  priority?: boolean;
  onSelect: (book: Book) => void;
}

export const BookCard: React.FC<BookCardProps> = ({ book, priority = false, onSelect }) => {
  const { addToCart, items } = useCart();
  const [added, setAdded] = React.useState(false);

  const cartItem = items.find(i => i.book.id === book.id);
  const inCartQty = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (book.stock_quantity <= 0) return;
    addToCart(book, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'beginner': return 'مبتدئ';
      case 'intermediate': return 'متوسط';
      case 'advanced': return 'متقدم';
      default: return 'عام';
    }
  };

  return (
    <article className="group relative bg-[#15121b] rounded-2xl border border-amber-900/40 hover:border-amber-500/60 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col text-right">
      {/* Stretched overlay button keeps the whole card clickable without nesting interactive elements */}
      <button
        type="button"
        onClick={() => onSelect(book)}
        aria-label={`عرض تفاصيل كتاب ${book.title}`}
        className="absolute inset-0 z-20 cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
      />

      {/* Top Cover Image Area */}
      <div className="relative aspect-[3/4] bg-gradient-to-b from-[#1e1828] to-[#120e18] overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
          <BookOpen className="w-8 h-8 text-amber-500" />
        </div>
        <img
          src={book.cover_image}
          alt={book.title}
          loading={priority ? 'eager' : 'lazy'}
          className="relative z-[1] w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-95 group-hover:opacity-100"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="100%" height="100%" fill="%231c1917"/><rect x="15" y="15" width="270" height="370" rx="8" fill="%23292524" stroke="%23d97706" stroke-width="2" stroke-dasharray="4 4"/><text x="50%" y="45%" text-anchor="middle" fill="%23fbbf24" font-family="sans-serif" font-size="20" font-weight="bold">دار المعرفة</text><text x="50%" y="55%" text-anchor="middle" fill="%23a8a29e" font-family="sans-serif" font-size="14">غلاف الكتاب</text></svg>';
          }}
        />

        {/* Stock Status Badge */}
        <div className="absolute top-2 right-2 z-10">
          {book.stock_quantity <= 0 ? (
            <span className="px-2 py-0.5 rounded-lg text-[9px] font-bold bg-black/85 text-stone-400 border border-stone-800 backdrop-blur-sm whitespace-nowrap">
              <span className="sm:hidden">مفقود</span>
              <span className="hidden sm:inline">مفقود حالياً</span>
            </span>
          ) : book.stock_quantity <= 3 ? (
            <span className="px-2 py-0.5 rounded-lg text-[9px] font-bold bg-amber-950/90 text-amber-300 border border-amber-500/50 backdrop-blur-sm animate-pulse whitespace-nowrap">
              <span className="sm:hidden">متبقي {book.stock_quantity}</span>
              <span className="hidden sm:inline">متبقي {book.stock_quantity} فقط بالمقبرة</span>
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-lg text-[9px] font-bold bg-black/80 text-amber-300 border border-amber-500/40 backdrop-blur-sm whitespace-nowrap">
              <span className="sm:hidden">متوفر</span>
              <span className="hidden sm:inline">متوفر بالمقبرة</span>
            </span>
          )}
        </div>

        {/* Bestseller Badge */}
        {book.is_bestseller === 1 && (
          <div className="absolute top-2 left-2 z-10">
            <span className="px-2 py-0.5 rounded-lg text-[9px] font-bold bg-amber-500/95 text-stone-950 shadow-sm whitespace-nowrap">
              <span className="sm:hidden">الأكثر قراءة</span>
              <span className="hidden sm:inline">الأكثر قراءة ✦</span>
            </span>
          </div>
        )}

        {/* Artisanal Candle Flame on Hover */}
        <div className="absolute bottom-2.5 left-2.5 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-10 transform scale-90 group-hover:scale-100">
          <div className="w-7 h-7 rounded-full bg-[#140f1a]/95 border border-amber-400/60 flex items-center justify-center shadow-[0_0_14px_rgba(255,174,25,0.4)]">
            <Candle size="xs" state="lit" withPlate={false} withGlow={false} />
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 justify-between bg-gradient-to-b from-[#15121b] to-[#120f17]">
        <div>
          {/* Category & Level Badges */}
          <div className="flex items-center gap-1.5 mb-1.5 min-w-0 text-[10px]">
            <span className="px-1.5 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-800/40 font-readex shrink-0 whitespace-nowrap">
              {getLevelLabel(book.reader_level)}
            </span>
            {book.category_name && (
              <span className="text-stone-400 font-medium truncate">
                {book.category_name}
              </span>
            )}
          </div>

          {/* Book Title */}
          <h3 className="text-[13px] sm:text-sm font-bold font-readex text-amber-100 line-clamp-2 leading-snug mb-1 group-hover:text-amber-400 transition-colors">
            {book.title}
          </h3>

          {/* Author */}
          <p className="text-[11px] text-stone-400 truncate leading-normal mb-2 font-medium">
            {book.author}
          </p>

          {/* DNA Stats: Pages & Reading Time */}
          <div className="flex items-center gap-2.5 sm:gap-3 text-[10px] text-stone-400 mb-2 whitespace-nowrap">
            <div className="flex items-center gap-1">
              <BookText className="w-3 h-3 text-amber-500/70 shrink-0" />
              <span>{book.page_count} ص</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-amber-500/70 shrink-0" />
              <span>~{book.reading_time_hours} س</span>
            </div>
          </div>

          {/* Why Read This Book (Concise Gothic Callout) */}
          <div className="bg-black/40 rounded-lg p-2 sm:p-2.5 border border-amber-900/30 mb-2.5 overflow-hidden">
            <p className="text-[10px] text-amber-200/90 line-clamp-2 font-readex leading-relaxed">
              💡 {book.why_read}
            </p>
          </div>
        </div>

        {/* Price & Action Area */}
        <div className="pt-2 border-t border-amber-950/60 flex items-center justify-between gap-1.5">
          <div className="flex flex-col min-w-0">
            <span className="text-sm sm:text-base font-bold text-amber-400 whitespace-nowrap leading-tight">
              {book.price} <span className="text-[10px] font-normal text-stone-400">ج.م</span>
            </span>
            {book.original_price && book.original_price > book.price && (
              <span className="text-[10px] text-stone-500 line-through whitespace-nowrap leading-tight">
                {book.original_price} ج.م
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={book.stock_quantity <= 0}
            className={`relative z-30 shrink-0 min-h-[34px] flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              book.stock_quantity <= 0
                ? 'bg-stone-900 text-stone-600 border border-stone-800 cursor-not-allowed'
                : added
                ? 'bg-amber-400 text-stone-950 font-black scale-95 shadow-md'
                : 'bg-amber-500/20 hover:bg-amber-500 hover:text-stone-950 text-amber-300 border border-amber-500/40 active:scale-95'
            }`}
          >
            {added ? (
              <>
                <Check className="w-3 h-3" />
                <span>أُضيف</span>
              </>
            ) : inCartQty > 0 ? (
              <>
                <Check className="w-3 h-3 text-amber-400" />
                <span>({inCartQty}) أضف</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3" />
                <span>أضف</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
