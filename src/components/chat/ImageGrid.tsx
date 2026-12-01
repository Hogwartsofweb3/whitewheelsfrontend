'use client';

/* eslint-disable @next/next/no-img-element -- signed Cloudinary URLs, already resized server-side */
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import type { ChatAttachment } from '@/lib/chat/types';
import { cn } from '@/lib/utils';

/**
 * Message images. Sizes are reserved from width/height before they load, so
 * the thread never jumps; while uploading, the local preview shows with a
 * progress ring.
 */
export function ImageGrid({ images, onOpen }: { images: ChatAttachment[]; onOpen: (index: number) => void }) {
  if (images.length === 0) return null;
  if (images.length === 1) {
    const img = images[0];
    const ratio = Math.min(Math.max(img.width / Math.max(img.height, 1), 0.6), 1.8);
    return (
      <Tile image={img} onClick={() => onOpen(0)} className="w-[min(280px,60vw)]" style={{ aspectRatio: String(ratio) }} />
    );
  }
  return (
    <div className="grid w-[min(280px,60vw)] grid-cols-2 gap-1">
      {images.map((img, i) => (
        <Tile
          key={img.id}
          image={img}
          onClick={() => onOpen(i)}
          className={cn('aspect-square', images.length === 3 && i === 0 && 'col-span-2 aspect-[2/1]')}
        />
      ))}
    </div>
  );
}

function Tile({
  image,
  onClick,
  className,
  style,
}: {
  image: ChatAttachment;
  onClick: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [loaded, setLoaded] = useState(false);
  const [localBroken, setLocalBroken] = useState(false);
  const uploading = image.progress !== undefined && image.progress < 1;
  // Local preview while it exists; the signed thumbnail otherwise (e.g. after a reload).
  const src = image.localUrl && !localBroken ? image.localUrl : image.thumbUrl;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={uploading}
      aria-label="Open image"
      className={cn('relative block overflow-hidden rounded-md bg-black/20', className)}
      style={style}
    >
      <img
        src={src}
        alt=""
        width={image.width || undefined}
        height={image.height || undefined}
        loading="lazy"
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => image.localUrl && !localBroken && image.thumbUrl && setLocalBroken(true)}
        className={cn('h-full w-full object-cover transition-opacity duration-200', loaded ? 'opacity-100' : 'opacity-0')}
      />
      {uploading && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/35">
          <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90" aria-label="Uploading">
            <circle cx="18" cy="18" r="15" fill="none" stroke="rgb(255 255 255 / 0.3)" strokeWidth="3" />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${Math.max(0.04, image.progress ?? 0) * 94.2} 94.2`}
              style={{ transition: 'stroke-dasharray 150ms linear' }}
            />
          </svg>
        </span>
      )}
    </button>
  );
}

/** Full-screen viewer: arrows / swipe between images, Esc to close. */
export function Lightbox({ images, index, onClose }: { images: ChatAttachment[]; index: number; onClose: () => void }) {
  const [current, setCurrent] = useState(index);
  const [touchX, setTouchX] = useState<number | null>(null);
  const go = useCallback(
    (step: number) => setCurrent((i) => (i + step + images.length) % images.length),
    [images.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [go, onClose]);

  const image = images[current];
  if (!image || typeof document === 'undefined') return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="chat-fade-in fixed inset-0 z-[100] flex flex-col bg-black/95"
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        setTouchX(null);
      }}
    >
      <div className="flex shrink-0 items-center justify-between p-3 text-white">
        <span className="text-sm opacity-80">{images.length > 1 ? `${current + 1} / ${images.length}` : ''}</span>
        <div className="flex items-center gap-1">
          <a
            href={image.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open original in a new tab"
            className="rounded-full p-2 hover:bg-white/10"
          >
            <ExternalLink size={20} />
          </a>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-white/10">
            <X size={22} />
          </button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-6" onClick={onClose}>
        <img
          key={image.id}
          src={image.localUrl ?? image.url}
          alt=""
          className="chat-zoom-in max-h-full max-w-full select-none object-contain"
          onClick={(e) => e.stopPropagation()}
          draggable={false}
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); go(-1); }}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:block"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); go(1); }}
              aria-label="Next image"
              className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:block"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
