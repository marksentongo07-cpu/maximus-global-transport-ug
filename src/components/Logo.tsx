import React, { useState } from 'react';

export interface LogoProps {
  className?: string;
  size?: number;
  variant?: 'mark' | 'full';
  showShimmer?: boolean;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({
  className = 'w-10 h-10',
  size = 40,
  variant = 'mark',
  showShimmer = true,
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Use lightweight 12KB WebP for compact UI badges and full 512px PNG for large hero/showcase views
  const assetSrc = size >= 96 ? '/pwa-512x512.png' : '/assets/maximus-emblem-256.webp';

  const emblemMark = (
    <div
      className={`relative shrink-0 select-none overflow-hidden rounded-2xl bg-[#040913] ring-1 ring-[#D4AC5B]/55 shadow-[0_6px_18px_rgba(0,0,0,0.65),0_0_16px_rgba(201,168,106,0.18)] transition-transform duration-200 ${
        isHovered ? 'scale-105 ring-[#F3D389]/80' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      role="img"
      aria-label="MAXIMUS Global Transport Link - Imperial Gold Emblem"
    >
      <img
        src={assetSrc}
        alt="MAXIMUS Global Transport Link Crest"
        width={size}
        height={size}
        loading="eager"
        decoding="async"
        className="w-full h-full object-cover object-center pointer-events-none"
      />
      {showShimmer && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent transition-transform duration-500 ${
            isHovered ? 'translate-x-full' : '-translate-x-full'
          }`}
        />
      )}
    </div>
  );

  if (variant === 'mark') {
    return emblemMark;
  }

  return (
    <div
      className={`inline-flex items-center gap-3.5 group select-none cursor-pointer ${className}`}
      onClick={onClick}
    >
      {emblemMark}
      <div className="flex flex-col justify-center">
        <span className="text-[20px] font-black tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-r from-[#FFF5D6] via-[#E8C477] to-[#C9A86A] drop-shadow-sm">
          MAXIMUS
        </span>
        <span className="text-[9.5px] font-bold tracking-[0.22em] uppercase text-amber-200/85">
          GLOBAL TRANSPORT LINK
        </span>
      </div>
    </div>
  );
};

export default Logo;
