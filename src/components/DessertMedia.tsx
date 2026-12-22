import { useState } from 'react';

interface DessertMediaProps {
  src?: string;
  alt: string;
  title?: string;
  subtitle?: string;
  tone?: 'rose' | 'cream' | 'burgundy' | 'pistachio' | 'citrus';
  className?: string;
  imgClassName?: string;
}

const TONE_STYLES = {
  rose: 'from-[#F6DFE7] via-[#ECC8D4] to-[#D99BB0] text-[#54162B]',
  cream: 'from-[#FBF5F1] via-[#F2E5DC] to-[#E5D0C3] text-[#54162B]',
  burgundy: 'from-[#5A1830] via-[#461124] to-[#2B0815] text-[#FBF2F5]',
  pistachio: 'from-[#EAF0E3] via-[#D8E2CA] to-[#C2CEB0] text-[#2F3F21]',
  citrus: 'from-[#FCE8E6] via-[#F7CFD0] to-[#E9A5AA] text-[#54162B]',
};

export function DessertMedia({
  src,
  alt,
  title,
  subtitle,
  tone = 'rose',
  className = '',
  imgClassName = '',
}: DessertMediaProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#F4E3E8] ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${TONE_STYLES[tone]} flex flex-col items-center justify-center p-8 text-center ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-20 h-20 opacity-30 mb-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <circle cx="60" cy="48" r="24" />
        <path d="M38 56c4 18 14 36 22 44 8-8 18-26 22-44" />
        <path d="M42 46c8-6 28-6 36 0" />
        <circle cx="60" cy="22" r="4" />
      </svg>
      {title && (
        <p className="font-serif text-xl md:text-2xl font-medium leading-snug max-w-[14ch]">
          {title}
        </p>
      )}
      {subtitle && <p className="mt-2 text-xs tracking-wide opacity-75">{subtitle}</p>}
    </div>
  );
}
