import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ArrowLeft, Sparkles, Truck, Tag, Check, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Candle } from './Candle';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    discountAmount,
    totalPrice,
    freeShippingThreshold,
    couponCode,
    couponError,
    applyCoupon,
    removeCoupon,
    discountLabel,
    setIsCheckoutOpen,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [isCouponOpen, setIsCouponOpen] = useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    if (isCartOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!couponInput.trim()) return;
    applyCoupon(couponInput);
    setCouponInput('');
  };

  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - totalPrice);
  const freeShippingProgress = Math.min(100, Math.round((totalPrice / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity animate-fade-in"
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex pr-0 sm:pr-10">
        {/* Drawer Panel - Gothic Sanctuary */}
        <div className="w-screen max-w-md bg-[#120f17] text-[#ede6d6] shadow-2xl flex flex-col border-r border-amber-900/40 animate-slide-left text-right">
          {/* Header */}
          <div className="p-4 border-b border-amber-900/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-lg shrink-0">📜</span>
              <h2 className="text-sm sm:text-base font-bold font-readex text-amber-100 truncate">
                صندوق الكتب المتبناة
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30 whitespace-nowrap shrink-0">
                {items.length === 1 ? 'كتاب واحد' : items.length === 2 ? 'كتابان' : `${items.length} كتب`}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              aria-label="إغلاق صندوق الكتب"
              className="w-9 h-9 rounded-full bg-stone-900 text-stone-400 hover:text-white flex items-center justify-center transition-colors border border-stone-800 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Dynamic Free Shipping Progress Bar */}
          <div className="bg-[#181420] p-3.5 border-b border-amber-900/30">
            <div className="flex items-center justify-between gap-2 text-xs font-bold mb-2.5 font-readex">
              <span className="flex items-center gap-1.5 text-stone-300 min-w-0">
                <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                {amountNeededForFreeShipping === 0 ? (
                  <span className="text-amber-300">مبارك! نلت شحناً مجانياً لكافة المحافظات 🎉</span>
                ) : (
                  <span>
                    أضف <strong className="text-amber-400 font-readex">{amountNeededForFreeShipping} ج.م</strong> لتنال الشحن المجاني
                  </span>
                )}
              </span>
              <span className="text-[10px] text-amber-400/80 font-readex shrink-0">
                {freeShippingProgress}%
              </span>
            </div>
            <div className="relative w-full h-2 bg-stone-900 rounded-full border border-stone-800">
              <div
                className="h-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-300 rounded-full transition-all duration-300 relative shadow-[0_0_10px_#f59e0b]"
                style={{ width: `${freeShippingProgress}%` }}
              >
                {/* Handcrafted vector flame on the leading edge */}
                {freeShippingProgress > 0 && (
                  <div className="absolute top-1/2 -translate-y-1/2 left-0 -translate-x-1/2 pointer-events-none filter drop-shadow-[0_0_6px_#f59e0b]">
                    <svg viewBox="0 0 20 28" width="13" height="19" className="candle-flame-anim">
                      <path d="M10 2 C13 7 16 11 15 15 C14 19 11 20 10 20 C9 20 6 19 5 15 C4 11 7 7 10 2 Z" fill="#FFAE00" />
                      <path d="M10 7 C12 11 13 14 12 16 C11 18 10 18 10 18 C10 18 9 18 8 16 C7 14 8 11 10 7 Z" fill="#FFFBE6" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-500">
                {/* Artisanal Unlit Candle on Brass Plate */}
                <div className="mb-4">
                  <Candle size="lg" state="unlit" withPlate={true} withGlow={false} />
                </div>
                <p className="text-sm font-bold text-amber-200/80 mb-1 font-readex">شمعة صندوقك لم تُشعل بعد...</p>
                <p className="text-xs text-stone-400 mb-4 font-readex max-w-xs">أضف كتابك الأول لتشعل نور المقبرة وتنال خصم الباقة والشحن المجاني</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 text-stone-950 text-xs font-black shadow-md hover:bg-amber-400 transition-colors"
                >
                  استكشف المقبرة
                </button>
              </div>
            ) : (
              items.map(item => (
                <div
                  key={item.book.id}
                  className="p-3 bg-[#15121b] rounded-2xl border border-amber-900/30 flex gap-3 items-center"
                >
                  {/* Cover */}
                  <div className="w-14 aspect-[3/4] rounded-lg overflow-hidden bg-stone-900 shrink-0 border border-amber-900/40">
                    <img
                      src={item.book.cover_image}
                      alt={item.book.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="140" viewBox="0 0 100 140"><rect width="100%" height="100%" fill="%231c1917"/><text x="50%" y="50%" text-anchor="middle" fill="%23d97706" font-size="14">📖</text></svg>';
                      }}
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold font-readex text-amber-100 truncate leading-snug mb-0.5">
                      {item.book.title}
                    </h4>
                    <p className="text-[10px] text-stone-400 truncate mb-1 leading-normal">
                      {item.book.author}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-bold text-amber-400">
                        {item.book.price} ج.م
                      </span>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-1 bg-[#1e1927] rounded-xl p-1 border border-stone-800">
                        <button
                          onClick={() => updateQuantity(item.book.id, item.quantity - 1)}
                          aria-label={`إنقاص كمية ${item.book.title}`}
                          className="w-8 h-8 rounded-lg bg-stone-900 hover:bg-stone-800 active:scale-95 flex items-center justify-center text-stone-300 transition-all"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-amber-200 px-2 font-readex min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.book.id, item.quantity + 1)}
                          disabled={item.quantity >= item.book.stock_quantity}
                          aria-label={`زيادة كمية ${item.book.title}`}
                          className="w-8 h-8 rounded-lg bg-stone-900 hover:bg-stone-800 active:scale-95 disabled:opacity-40 flex items-center justify-center text-stone-300 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Delete Item */}
                  <button
                    onClick={() => removeFromCart(item.book.id)}
                    aria-label={`حذف ${item.book.title} من الصندوق`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Totals & Checkout Button */}
          {items.length > 0 && (
            <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-[#16131d] border-t border-amber-900/30 space-y-3">
              {/* Promo Coupon Area */}
              <div className="bg-[#1a1622] rounded-xl p-2.5 border border-amber-900/30">
                {couponCode ? (
                  <div className="flex items-center justify-between text-xs font-readex text-emerald-300">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>كود مفعّل: <span className="text-amber-200 tracking-wider font-black">{couponCode}</span> (خصم 10%)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCoupon()}
                      className="text-[10px] text-rose-400 hover:text-rose-300 font-semibold"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : !isCouponOpen ? (
                  <button
                    type="button"
                    onClick={() => setIsCouponOpen(true)}
                    className="w-full text-right text-[11px] font-readex text-amber-400/90 hover:text-amber-300 font-semibold flex items-center justify-between"
                  >
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      هل لديك كود خصم؟
                    </span>
                    <span className="text-[10px] text-stone-500 underline">إدخال الكود</span>
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="مثال: MAQBARA10"
                        value={couponInput}
                        onChange={e => setCouponInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleApplyCoupon();
                          }
                        }}
                        className="min-w-0 flex-1 px-3 py-2 rounded-lg border border-amber-900/40 bg-[#120f17] text-amber-100 text-base sm:text-xs uppercase placeholder:normal-case placeholder:text-xs placeholder:text-stone-500 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 hover:bg-amber-500/30 text-amber-200 text-xs font-bold transition-all"
                      >
                        تطبيق
                      </button>
                    </div>
                    {couponError && (
                      <p className="text-[10px] text-rose-400 font-readex flex items-center gap-1">
                        <AlertCircle className="w-2.5 h-2.5" />
                        <span>{couponError}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-1 text-xs text-stone-400 font-readex">
                <div className="flex justify-between">
                  <span>مجموع الكتب:</span>
                  <span className="font-semibold text-amber-200 font-readex">{subtotal} ج.م</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-amber-400 font-bold">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      {discountLabel || 'خصم (10%):'}
                    </span>
                    <span className="font-readex">-{discountAmount} ج.م</span>
                  </div>
                )}

                <div className="flex justify-between text-sm font-black text-amber-100 pt-2 border-t border-amber-900/30">
                  <span>الإجمالي المطلوب:</span>
                  <span className="text-amber-400 text-base font-readex">{totalPrice} ج.م</span>
                </div>
                <p className="text-[10px] text-stone-500 text-right">
                  * يتم احتساب مصاريف الشحن للمحافظة في خطوة الدفع عند الاستلام التالية
                </p>
              </div>

              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 text-stone-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg candle-glow active:scale-[0.98] transition-all"
              >
                <span>متابعة الطلب والدفع عند الاستلام (COD)</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
