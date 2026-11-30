import React, { useState, useEffect, useRef } from 'react';
import { Book, Category } from './types';
import { Navigation } from './components/Navigation';
import { BookCard } from './components/BookCard';
import { BookDetailModal } from './components/BookDetailModal';
import { SmartAdvisor } from './components/SmartAdvisor';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CandleTorch } from './components/CandleTorch';
import { Candle } from './components/Candle';
import { Search, Truck, ShieldCheck, Flame, Lock, Phone, MessageCircle, Users, MapPin, X, Check } from 'lucide-react';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<'catalog' | 'advisor' | 'admin'>('catalog');
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState<string>('');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [candleAmbience, setCandleAmbience] = useState<boolean>(() => {
    try {
      return localStorage.getItem('maqbara_candle_ambience') === 'true';
    } catch {
      return false;
    }
  });
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchBooks = (query: string, signal?: AbortSignal) => {
    setLoading(true);
    let url = `/api/books?`;
    if (selectedCategory !== 'all') url += `&category=${selectedCategory}`;
    if (selectedLevel !== 'all') url += `&level=${selectedLevel}`;
    if (onlyInStock) url += `&inStock=true`;
    if (query.trim()) url += `&search=${encodeURIComponent(query)}`;

    fetch(url, { signal })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.books) {
          setBooks(data.books);
        }
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          console.error('Fetch books error:', err);
        }
      })
      .finally(() => {
        if (!signal?.aborted) {
          setLoading(false);
        }
      });
  };

  useEffect(() => {
    fetch('/api/books/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.categories) {
          setCategories(data.categories);
        }
      });
  }, []);

  useEffect(() => {
    if (currentTab === 'catalog') {
      const controller = new AbortController();
      fetchBooks(debouncedSearchQuery, controller.signal);
      return () => controller.abort();
    }
  }, [selectedCategory, selectedLevel, onlyInStock, debouncedSearchQuery, currentTab]);

  // Discreet secret URL detection for store owner (#admin or ?admin)
  useEffect(() => {
    const checkAdminRoute = () => {
      const isHashAdmin = window.location.hash.toLowerCase() === '#admin';
      const isQueryAdmin = new URLSearchParams(window.location.search).has('admin');
      const isPathAdmin = window.location.pathname === '/admin' || window.location.pathname === '/admin/';
      if (isHashAdmin || isQueryAdmin || isPathAdmin) {
        setCurrentTab('admin');
      }
    };
    checkAdminRoute();
    window.addEventListener('hashchange', checkAdminRoute);
    return () => window.removeEventListener('hashchange', checkAdminRoute);
  }, []);

  return (
    <div className="min-h-screen pb-24 sm:pb-10 flex flex-col justify-between bg-[#0d0b0f] text-[#ede6d6]">
      {/* Top Header & Mobile Bottom Bar Navigation */}
      <Navigation
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenSearch={() => {
          setCurrentTab('catalog');
          setTimeout(() => {
            searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            searchInputRef.current?.focus({ preventScroll: true });
          }, 80);
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentTab === 'advisor' && (
          <SmartAdvisor onSelectBook={book => setSelectedBook(book)} />
        )}

        {currentTab === 'admin' && (
          <AdminDashboard
            onClose={() => {
              setCurrentTab('catalog');
              if (window.location.hash.toLowerCase() === '#admin') {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
              }
            }}
          />
        )}

        {currentTab === 'catalog' && (
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-3 sm:py-6 space-y-4 sm:space-y-6 text-right">
            {/* Atmospheric Gothic Hero Banner */}
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-b from-[#1c1424] via-[#120f17] to-[#0d0b0f] text-white p-4 sm:p-8 lg:p-10 shadow-2xl border border-amber-900/50 sm:border-2 sm:border-amber-900/40 candle-glow">
              <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 max-w-2xl space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-[11px] font-bold border border-amber-500/30">
                    <span>✦</span>
                    <span>سر برشلونا القديم منذ 1945</span>
                  </div>

                  {/* Mobile Candle Ambience Toggle (avoids floating overlap on mobile) */}
                  <button
                    type="button"
                    onClick={() => setCandleAmbience(prev => !prev)}
                    aria-label="تبديل إضاءة الشمعة المحيطية"
                    aria-pressed={candleAmbience}
                    className={`sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                      candleAmbience
                        ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 shadow-[0_0_12px_rgba(255,190,59,0.25)]'
                        : 'bg-[#17121f]/90 border-amber-900/40 text-stone-300 hover:border-amber-500/40'
                    }`}
                  >
                    <Candle
                      size="xs"
                      state={candleAmbience ? 'lit' : 'unlit'}
                      withPlate={false}
                      withGlow={candleAmbience}
                    />
                    <span>{candleAmbience ? 'الشمعة مشتعلة' : 'أشعل الشمعة'}</span>
                  </button>
                </div>

                <h2 className="text-lg sm:text-3xl font-black font-readex text-amber-100 leading-snug sm:leading-tight max-w-xl">
                  «كل كتاب تراه هنا قد نجا من النسيان.. كل كتاب كان له صديق، وله روح.»
                </h2>

                <p className="text-stone-300 text-xs sm:text-sm leading-relaxed font-readex max-w-xl">
                  اختر كتاباً تتبناه لإنقاذه من النسيان، نسخ ورقية أصلية مجلدة محفوظة بعناية، مع شحن سريع لكافة محافظات مصر والدفع نقداً عند الاستلام COD.
                </p>

                {/* Primary CTA Buttons */}
                <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-2.5">
                  <button
                    onClick={() => setCurrentTab('advisor')}
                    className="w-full sm:w-auto justify-center px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 text-stone-950 text-xs sm:text-sm font-black flex items-center gap-2 shadow-lg shadow-amber-950/50 active:scale-[0.98] transition-all"
                  >
                    <span>🗝️</span>
                    <span>استشر حارس المقبرة لاختيار كتابك</span>
                  </button>

                  <a
                    href="/follow/index.html"
                    className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-amber-950/70 hover:bg-amber-900/80 border border-amber-500/40 text-amber-200 text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md transition-all"
                  >
                    <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>بوابة المتابعة والـ QR (خصم 10%)</span>
                  </a>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-stone-400 text-[11px] pt-1 sm:px-2 font-readex">
                    <span className="flex items-center gap-1.5 text-amber-400/90 whitespace-nowrap">
                      <Truck className="w-3.5 h-3.5 shrink-0" />
                      <span>دفع عند الاستلام COD</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-400/90 whitespace-nowrap">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>نسخ ورقية أصلية 100%</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Search and Filter Controls */}
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="ابحث بالعنوان، اسم المؤلف، أو الموضوع..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pr-10 pl-10 py-2.5 rounded-2xl border border-amber-900/40 bg-[#15121b] text-base sm:text-sm text-amber-100 shadow-inner focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 transition-all placeholder:text-xs sm:placeholder:text-sm placeholder:text-stone-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="مسح البحث"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-stone-900/80 hover:bg-stone-800 text-stone-400 hover:text-amber-300 flex items-center justify-center transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Category Pills (Edge-to-Edge Horizontal Scrolling on Mobile) */}
              <div className="-mx-3 px-3 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`min-h-[38px] px-4 py-2 rounded-xl font-bold whitespace-nowrap shrink-0 transition-all ${
                    selectedCategory === 'all'
                      ? 'bg-amber-500 text-stone-950 shadow-md font-black'
                      : 'bg-[#15121b] text-stone-300 border border-amber-900/40 hover:border-amber-700'
                  }`}
                >
                  جميع الكنوز بالمقبرة
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-h-[38px] px-4 py-2 rounded-xl font-bold whitespace-nowrap shrink-0 transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-amber-500 text-stone-950 shadow-md font-black'
                        : 'bg-[#15121b] text-stone-300 border border-amber-900/40 hover:border-amber-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Sub-Filters: Level & In Stock Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
                {/* Level selector */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-stone-400 font-medium pl-0.5">
                    <span className="sm:hidden">المستوى:</span>
                    <span className="hidden sm:inline">مستوى القارئ:</span>
                  </span>
                  {[
                    { key: 'all', label: 'الكل' },
                    { key: 'beginner', label: 'مبتدئ' },
                    { key: 'intermediate', label: 'متوسط' },
                    { key: 'advanced', label: 'متقدم' },
                  ].map(lvl => (
                    <button
                      key={lvl.key}
                      onClick={() => setSelectedLevel(lvl.key)}
                      className={`min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold transition-all ${
                        selectedLevel === lvl.key
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-500/50'
                          : 'bg-[#181420] text-stone-400 hover:text-stone-200 border border-stone-800'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>

                {/* Custom Gothic Stock Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={onlyInStock}
                  onClick={() => setOnlyInStock(prev => !prev)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl border flex items-center gap-2 font-semibold transition-all select-none ${
                    onlyInStock
                      ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                      : 'bg-[#181420] border-stone-800 text-stone-300 hover:border-amber-900/60'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                      onlyInStock
                        ? 'bg-amber-500 border-amber-400 text-stone-950'
                        : 'bg-[#120f17] border-stone-600'
                    }`}
                  >
                    {onlyInStock && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span>المتوفر بالمقبرة فقط</span>
                </button>
              </div>
            </div>

            {/* Catalog Grid Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400 pt-2.5 border-t border-amber-900/30 font-readex">
              <span>عرض <strong className="text-amber-200">{books.length}</strong> كتاب محفوظ بالمقبرة</span>
              <span className="flex items-center gap-1 text-amber-400 font-semibold whitespace-nowrap">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span>شحن لجميع المحافظات (48–72 ساعة)</span>
              </span>
            </div>

            {/* Books Grid */}
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 py-4 sm:py-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="aspect-[3/5] bg-[#15121b] border border-amber-900/20 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : books.length === 0 ? (
              <div className="text-center py-12 sm:py-16 bg-[#15121b] rounded-3xl border border-amber-900/40 p-6 sm:p-8 space-y-3">
                <div className="flex justify-center mb-1">
                  <Candle size="lg" state="lit" withPlate={true} withGlow={true} />
                </div>
                <h4 className="text-sm font-bold font-readex text-amber-200">لم يُعثر على هذا العنوان في رفوف المقبرة</h4>
                <p className="text-xs text-stone-400 max-w-sm mx-auto font-readex">
                  جرّب تغيير كلمات البحث، أو استشر حارس المقبرة لترشيح كتاب بديل يلائم شغفك.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedLevel('all');
                    setOnlyInStock(false);
                    setSearchQuery('');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 text-stone-950 text-xs font-black"
                >
                  إعادة ضبط البحث
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                {books.map((book, idx) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    priority={idx < 4}
                    onSelect={b => setSelectedBook(b)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Global Modals & Slide-Overs */}
      <BookDetailModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
      />

      <CartDrawer />

      <CheckoutModal />

      {/* Atmospheric Sanctuary Torchlight Cursor Engine */}
      <CandleTorch
        isActive={candleAmbience}
        onToggle={() => setCandleAmbience(prev => !prev)}
      />

      {/* Footer info with contact channels and discreet secret lock trigger */}
      <footer className="mt-12 border-t border-amber-900/30 bg-[#120f17] py-8 text-center text-xs text-stone-400">
        <div className="max-w-4xl mx-auto px-4 mb-5 space-y-3">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 sm:gap-2.5 text-xs font-readex">
            {/* Facebook */}
            <a
              href="https://www.facebook.com/share/1Hv4zSzqdc/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a1523] border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:border-blue-400/50 transition-all font-semibold"
            >
              <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span>فيسبوك</span>
            </a>

            {/* WhatsApp Group */}
            <a
              href="https://chat.whatsapp.com/DrEMvZCSlMV2J1CQgpDjbt?s=sh&p=a&iam=2"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a1523] border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-400/50 transition-all font-semibold"
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>مجموعة واتساب</span>
            </a>

            {/* Direct WhatsApp */}
            <a
              href="https://wa.me/201555779084"
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a1523] border border-green-500/30 text-green-400 hover:bg-green-500/10 hover:border-green-400/50 transition-all font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>واتساب</span>
              <span dir="ltr" className="text-[11px] opacity-90">+20 15 55779084</span>
            </a>

            {/* Phone Call */}
            <a
              href="tel:01025135734"
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a1523] border border-amber-500/30 text-amber-300 hover:bg-amber-500/10 hover:border-amber-400/50 transition-all font-semibold"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>اتصال:</span>
              <span dir="ltr" className="text-[11px]">01025135734</span>
            </a>
          </div>

          {/* Store Location Card */}
          <div
            className="inline-flex items-start sm:items-center justify-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#1a1523] border border-amber-500/25 text-amber-200/90 font-medium text-[11px] sm:text-xs leading-relaxed max-w-xl mx-auto"
            title="موقع الفرع"
          >
            <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>الصعيدي القديم، خلف اسكندراني بجوار بيتزا بارتي بجوار شاتوه أمام كوافير شريف موسى</span>
          </div>
        </div>

        <p className="font-bold font-readex text-amber-200 mb-1 flex items-center justify-center gap-1.5 px-4">
          <span>مقبرة الكتب المنسية للكتب الورقية © 2026</span>
          <button
            onClick={() => {
              setCurrentTab('admin');
              window.location.hash = 'admin';
            }}
            title="بوابة حارس المقبرة"
            className="text-stone-700 hover:text-amber-400/80 transition-colors p-1 rounded inline-flex items-center"
            aria-label="Admin"
          >
            <Lock className="w-3 h-3 opacity-30 hover:opacity-100 transition-opacity" />
          </button>
        </p>
        <p className="text-[11px] text-stone-400 font-readex px-4">
          معمارية سحابية دائمة ومجانية بنسبة 100% للأبد • الدفع نقداً عند الاستلام COD • مستشار حارس المقبرة
        </p>
      </footer>
    </div>
  );
};

export default App;
