import React, { useState } from 'react';
import { Search, Share2, BookOpen, Compass, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Logo } from './Logo';
import { LogoModal } from './LogoModal';

interface NavigationProps {
  currentTab: 'catalog' | 'advisor' | 'admin';
  setCurrentTab: (tab: 'catalog' | 'advisor' | 'admin') => void;
  onOpenSearch?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  setCurrentTab,
  onOpenSearch,
}) => {
  const { totalItems, setIsCartOpen } = useCart();
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);

  return (
    <>
      {/* Top Mobile & Desktop Header - Gothic Sanctuary */}
      <header className="sticky top-0 z-40 bg-[#120f17]/95 backdrop-blur-md border-b border-amber-900/30">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 min-h-[60px] sm:min-h-[68px] py-2 flex items-center justify-between gap-2">
          {/* Logo & Store Name */}
          <div className="select-none min-w-0 flex-1">
            <Logo
              variant="horizontal"
              size="md"
              hideSubtitleOnMobile={true}
              onEmblemClick={() => setIsLogoModalOpen(true)}
              onTitleClick={() => setCurrentTab('catalog')}
            />
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onOpenSearch && (
              <button
                onClick={onOpenSearch}
                aria-label="بحث في الكتب"
                title="بحث في الكتب"
                className="w-9 h-9 rounded-xl bg-[#1c1724] border border-amber-900/40 hover:border-amber-500/50 active:scale-95 flex items-center justify-center text-amber-300 transition-all shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {/* Follow Hub Link */}
            <a
              href="/follow/index.html"
              aria-label="صفحة المتابعة وقنوات التواصل"
              title="صفحة المتابعة وقنوات التواصل"
              className="flex items-center justify-center gap-1.5 w-9 h-9 min-[420px]:w-auto min-[420px]:px-2.5 sm:px-3 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40 hover:bg-amber-500/25 active:scale-95 transition-all shrink-0 whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden sm:inline">سوشيال ميديا</span>
              <span className="hidden min-[420px]:inline sm:hidden">تواصل</span>
            </a>

            {/* Smart Advisor Pill for Desktop / Tablet */}
            <button
              onClick={() => setCurrentTab('advisor')}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 whitespace-nowrap ${
                currentTab === 'advisor'
                  ? 'bg-amber-500 text-stone-950 shadow-md font-black'
                  : 'bg-amber-950/40 text-amber-300 border border-amber-500/30 hover:bg-amber-900/50'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>مستشار القراءة</span>
            </button>

            {/* Cart Button (صندوق الكتب) */}
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="صندوق الكتب"
              title="صندوق الكتب"
              className="relative w-9 h-9 rounded-xl bg-[#1c1724] border border-amber-900/40 hover:border-amber-500/50 active:scale-95 flex items-center justify-center text-amber-300 transition-all shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-stone-950 text-[10px] font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow-sm">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fixed Bottom Navigation Bar - Optimized for Mobile Thumb Navigation */}
      <nav
        aria-label="التنقل الرئيسي للهاتف"
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#120f17]/95 backdrop-blur-lg border-t border-amber-900/40 shadow-[0_-8px_30px_rgba(0,0,0,0.6)] px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:hidden"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
          {/* Tab 1: Sanctuary / Catalog */}
          <button
            type="button"
            onClick={() => setCurrentTab('catalog')}
            className={`flex flex-col items-center justify-center min-h-[46px] py-1.5 px-2 rounded-xl transition-all border ${
              currentTab === 'catalog'
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300 font-black'
                : 'border-transparent text-stone-400 hover:text-stone-200 font-medium'
            }`}
          >
            <BookOpen className="w-4 h-4 mb-0.5" />
            <span className="text-[11px] font-readex">المقبرة</span>
          </button>

          {/* Tab 2: Smart Book Advisor */}
          <button
            type="button"
            onClick={() => setCurrentTab('advisor')}
            className={`flex flex-col items-center justify-center min-h-[46px] py-1.5 px-2 rounded-xl relative transition-all border ${
              currentTab === 'advisor'
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300 font-black'
                : 'border-transparent text-stone-400 hover:text-stone-200 font-medium'
            }`}
          >
            <div className="relative">
              <Compass className="w-4 h-4 mb-0.5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            </div>
            <span className="text-[11px] font-readex">المستشار</span>
          </button>

          {/* Tab 3: Cart */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex flex-col items-center justify-center min-h-[46px] py-1.5 px-2 rounded-xl border border-transparent text-stone-400 hover:text-stone-200 active:bg-amber-500/10 font-medium relative transition-all"
          >
            <div className="relative">
              <ShoppingBag className="w-4 h-4 mb-0.5" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-amber-500 text-stone-950 text-[9px] font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </div>
            <span className="text-[11px] font-readex">الصندوق</span>
          </button>
        </div>
      </nav>

      {/* Royal Logo Preview Modal */}
      <LogoModal
        isOpen={isLogoModalOpen}
        onClose={() => setIsLogoModalOpen(false)}
      />
    </>
  );
};
