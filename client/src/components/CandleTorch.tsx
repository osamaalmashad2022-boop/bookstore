import React, { useState, useEffect } from 'react';
import { Candle } from './Candle';

interface MobileCandleToggleProps {
  isActive: boolean;
  onToggle: () => void;
}

export const MobileCandleToggle: React.FC<MobileCandleToggleProps> = ({
  isActive,
  onToggle,
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label="تبديل إضاءة الشمعة المحيطية"
    aria-pressed={isActive}
    className={`sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all shrink-0 whitespace-nowrap ${
      isActive
        ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 shadow-[0_0_12px_rgba(255,190,59,0.25)]'
        : 'bg-[#17121f]/90 border-amber-900/40 text-stone-300 hover:border-amber-500/40'
    }`}
  >
    <Candle
      size="xs"
      state={isActive ? 'lit' : 'unlit'}
      withPlate={false}
      withGlow={isActive}
    />
    <span>{isActive ? 'الشمعة مشتعلة' : 'أشعل الشمعة'}</span>
  </button>
);

interface CandleTorchProps {
  isActive?: boolean;
  onToggle?: () => void;
}

export const CandleTorch: React.FC<CandleTorchProps> = ({
  isActive: controlledActive,
  onToggle,
}) => {
  const [internalActive, setInternalActive] = useState<boolean>(() => {
    return localStorage.getItem('maqbara_candle_ambience') === 'true';
  });

  const isActive = controlledActive !== undefined ? controlledActive : internalActive;

  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    localStorage.setItem('maqbara_candle_ambience', isActive ? 'true' : 'false');
  }, [isActive]);

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalActive(prev => !prev);
    }
  };

  useEffect(() => {
    if (!isActive) return;

    let animationFrameId: number | null = null;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      let clientX = 0;
      let clientY = 0;
      if ('touches' in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ('clientX' in e) {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      animationFrameId = requestAnimationFrame(() => {
        setMousePos({ x: clientX, y: clientY });
      });
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
    };
  }, [isActive]);

  return (
    <>
      {/* Dynamic Ambient Candlelight Aura */}
      {isActive && (
        <div
          className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-700"
          style={{
            background: `radial-gradient(420px circle at ${mousePos.x}px ${mousePos.y}px, rgba(255, 174, 25, 0.12) 0%, rgba(212, 175, 55, 0.05) 45%, transparent 75%)`,
          }}
        />
      )}

      {/* Floating Toggle Button (Desktop/Tablet only so mobile content is never obstructed) */}
      <div className="hidden sm:flex fixed bottom-5 left-5 z-40 items-center gap-2 select-none">
        <button
          onClick={handleToggle}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          aria-label="تبديل إضاءة الشمعة المحيطية"
          aria-pressed={isActive}
          className={`group flex items-center justify-center gap-2 p-2.5 2xl:px-3.5 2xl:py-2 rounded-full 2xl:rounded-2xl border transition-all duration-300 shadow-xl backdrop-blur-md ${
            isActive
              ? 'bg-amber-950/85 border-amber-400/80 text-amber-200 shadow-[0_0_20px_rgba(255,190,59,0.4)] scale-105'
              : 'bg-[#15111d]/90 border-amber-900/40 text-stone-400 hover:text-amber-300 hover:border-amber-500/50'
          }`}
        >
          {/* Artisanal Vector Candle */}
          <Candle
            size="sm"
            state={isActive ? 'lit' : 'unlit'}
            withPlate={false}
            withGlow={isActive}
            className="flex-shrink-0"
          />

          <span className="text-xs font-bold font-readex hidden 2xl:inline">
            {isActive ? 'شمعة المقبرة مشتعلة' : 'أشعل شمعة المقبرة'}
          </span>
        </button>

        {/* Hover Explanatory Tooltip */}
        {showTooltip && (
          <div className="hidden sm:block absolute bottom-full left-0 mb-2 w-48 p-2.5 bg-[#1b1524] border border-amber-500/40 rounded-xl text-[11px] text-amber-100 font-readex shadow-2xl animate-fade-in pointer-events-none">
            {isActive
              ? 'تتجول الآن ونور الشمعة يضيء الممرات ورفوف الكتب بين يديك ✨'
              : 'انقر لتفعيل وضع التجول على ضوء الشموع، ليتبع نور الشمعة حركتك بين الرفوف.'}
          </div>
        )}
      </div>
    </>
  );
};
