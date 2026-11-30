import React from 'react';
import { Maximize2 } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'icon' | 'horizontal' | 'badge';
  source?: 'image' | 'vector';
  className?: string;
  showSubtitle?: boolean;
  hideSubtitleOnMobile?: boolean;
  onEmblemClick?: () => void;
  onTitleClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  variant = 'horizontal',
  className = '',
  showSubtitle = true,
  hideSubtitleOnMobile = false,
  onEmblemClick,
  onTitleClick,
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-8 h-8 min-[360px]:w-9 min-[360px]:h-9 sm:w-11 sm:h-11',
    lg: 'w-14 h-14 sm:w-16 sm:h-16',
    xl: 'w-20 h-20 sm:w-24 sm:h-24',
  };

  const titleSizeMap = {
    sm: 'text-sm',
    md: 'text-[12.5px] min-[360px]:text-[15px] min-[400px]:text-base sm:text-lg',
    lg: 'text-xl sm:text-2xl',
    xl: 'text-2xl sm:text-3xl',
  };

  const emblemClassName = `relative group rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center border-2 border-amber-500/50 bg-[#120e17] shadow-xl transition-all duration-300 ${
    onEmblemClick
      ? 'cursor-pointer hover:scale-105 hover:border-amber-400 active:scale-95 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
      : ''
  } ${sizeMap[size]}`;

  const emblemStyle = {
    boxShadow: '0 0 16px rgba(212, 175, 55, 0.3), inset 0 0 10px rgba(0, 0, 0, 0.8)',
  };

  const emblemInner = (
    <>
      {/* Background ambient candle glow */}
      <span className="absolute inset-0 bg-gradient-to-t from-amber-950/70 via-transparent to-transparent pointer-events-none z-10" />

      {/* Emblem Artwork */}
      <img
        src="/logo.jpg"
        alt="شعار مقبرة الكتب المنسية"
        className="w-full h-full object-cover transform scale-105 transition-transform duration-500 group-hover:scale-110"
      />

      {/* Hover Zoom Indicator Overlay */}
      {onEmblemClick && (
        <span className="absolute inset-0 bg-amber-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity z-20">
          <Maximize2 className="w-3.5 h-3.5 text-amber-200 drop-shadow" />
        </span>
      )}

      {/* Subtle Golden Ring Highlight */}
      <span className="absolute inset-0 rounded-full border border-amber-300/30 pointer-events-none z-30" />
    </>
  );

  const Emblem = onEmblemClick ? (
    <button
      type="button"
      onClick={onEmblemClick}
      aria-label="انقر لتكبير الشعار الملكي واستعراض تفاصيله"
      title="انقر لتكبير الشعار الملكي واستعراض تفاصيله"
      className={emblemClassName}
      style={emblemStyle}
    >
      {emblemInner}
    </button>
  ) : (
    <div className={emblemClassName} style={emblemStyle}>
      {emblemInner}
    </div>
  );

  if (variant === 'icon') {
    return <div className={`inline-flex items-center ${className}`}>{Emblem}</div>;
  }

  if (variant === 'badge') {
    return (
      <div
        className={`flex flex-col items-center text-center p-5 rounded-2xl bg-gradient-to-b from-[#1b1524] to-[#0d0912] border border-amber-500/35 shadow-2xl relative overflow-hidden ${className}`}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
        <div className="mb-3.5">{Emblem}</div>
        <h1 className={`font-black font-readex text-amber-100 tracking-wide leading-tight ${titleSizeMap[size]}`}>
          مقبرة الكتب المنسية
        </h1>
        {showSubtitle && (
          <p className="text-xs text-amber-400/80 font-readex mt-1.5 max-w-xs leading-relaxed">
            ملاذ الأرواح والكتب الناجية من النسيان
          </p>
        )}
      </div>
    );
  }

  const titleInner = (
    <>
      <span className="truncate whitespace-nowrap">مقبرة الكتب المنسية</span>
      <span className="hidden min-[360px]:inline-block shrink-0 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-pulse" />
    </>
  );

  // Variant === 'horizontal'
  return (
    <div className={`flex items-center gap-2 sm:gap-3 min-w-0 select-none ${className}`}>
      {Emblem}
      <div className="flex flex-col justify-center min-w-0">
        <h1 className={`font-black font-readex text-amber-100 leading-tight tracking-wide flex items-center gap-1.5 sm:gap-2 min-w-0 ${titleSizeMap[size]}`}>
          {onTitleClick ? (
            <button
              type="button"
              onClick={onTitleClick}
              title="العودة إلى قائمة الكتب"
              className="inline-flex items-center gap-1.5 sm:gap-2 min-w-0 max-w-full text-right cursor-pointer hover:text-amber-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md"
            >
              {titleInner}
            </button>
          ) : (
            titleInner
          )}
        </h1>
        {showSubtitle && (
          <p
            className={`${
              hideSubtitleOnMobile ? 'hidden sm:block' : ''
            } text-[10px] sm:text-xs text-amber-500/85 font-readex font-medium truncate`}
          >
            ملاذ الأرواح والكتب الناجية من النسيان
          </p>
        )}
      </div>
    </div>
  );
};
