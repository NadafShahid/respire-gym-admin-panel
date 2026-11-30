import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export default function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Respire Fitness',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F2F8F4] via-[#E8F3EC] to-[#DCECE2] p-6 text-center text-[#354E40] ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#16A34A]"
        >
          <rect x="3" y="3" width="30" height="30" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9 24L15 17L20 22L24 18L27 24" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="13" cy="12" r="2" fill="currentColor" />
        </svg>
        <span className="font-display text-lg font-semibold tracking-wide text-[#0B1F14]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
