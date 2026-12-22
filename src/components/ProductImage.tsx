import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  title,
  className = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#f3edf1] to-[#e9e4ea] p-4 text-center ${className}`}
      >
        <Package className="h-7 w-7 text-[#9f2089]/70" aria-hidden="true" />
        <span className="max-w-[180px] text-xs font-medium text-[#5d565f]">
          {title}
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
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
