import { useEffect, useRef, useState } from 'react';
import onCreatineImg from '../assets/images/real/on-creatine.png';
import muscletechCreatineImg from '../assets/images/real/muscletech-creatine.webp';
import dymatizeCreatineImg from '../assets/images/real/dymatize-creatine.jpg';
import onGoldWheyImg from '../assets/images/real/on-gold-whey.png';
import dymatizeIso100Img from '../assets/images/real/dymatize-iso100.png';
import isopureZeroCarbImg from '../assets/images/real/isopure-zero-carb.png';
import c4OriginalImg from '../assets/images/real/c4-original.png';
import ghostLegendImg from '../assets/images/real/ghost-legend.webp';
import onGoldPreImg from '../assets/images/real/on-gold-preworkout.png';
import electrolitBottleImg from '../assets/images/real/electrolit-bottle.png';
import nowMagnesiumImg from '../assets/images/real/now-magnesium-glycinate.png';
import nordicOmegaImg from '../assets/images/real/nordic-omega3.jpg';
import onZmaImg from '../assets/images/real/on-zma.png';
import comboWheyCreatineImg from '../assets/images/real/combo-whey-creatine.png';

export const STUDIO_IMAGE_MAP: Record<string, string> = {
  '/images/real/on-creatine.png': onCreatineImg,
  '/images/real/muscletech-creatine.webp': muscletechCreatineImg,
  '/images/real/dymatize-creatine.jpg': dymatizeCreatineImg,
  '/images/real/on-gold-whey.png': onGoldWheyImg,
  '/images/real/dymatize-iso100.png': dymatizeIso100Img,
  '/images/real/isopure-zero-carb.png': isopureZeroCarbImg,
  '/images/real/c4-original.png': c4OriginalImg,
  '/images/real/ghost-legend.webp': ghostLegendImg,
  '/images/real/on-gold-preworkout.jpg': onGoldPreImg,
  '/images/real/on-gold-preworkout.png': onGoldPreImg,
  '/images/real/electrolit-bottle.png': electrolitBottleImg,
  '/images/real/now-magnesium-glycinate.jpg': nowMagnesiumImg,
  '/images/real/now-magnesium-glycinate.png': nowMagnesiumImg,
  '/images/real/nordic-omega3.jpg': nordicOmegaImg,
  '/images/real/on-zma.png': onZmaImg,
  '/images/real/combo-whey-creatine.png': comboWheyCreatineImg,
};

const WHITE_BG_JPGS = new Set([
  '/images/real/dymatize-creatine.jpg',
  '/images/real/nordic-omega3.jpg',
]);

interface ProductVisualProps {
  src: string;
  alt: string;
  label: string;
  sizeLabel?: string;
  className?: string;
  priority?: boolean;
  imageClassName?: string;
}

export function ProductVisual({
  src,
  alt,
  label,
  sizeLabel = '',
  className = '',
  priority = false,
  imageClassName = '',
}: ProductVisualProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(priority);
  const resolvedSrc = STUDIO_IMAGE_MAP[src] ?? src;
  const needsMultiply = WHITE_BG_JPGS.has(src);

  useEffect(() => {
    setHasError(false);
    if (priority || imgRef.current?.complete) {
      setLoaded(true);
    }
  }, [resolvedSrc, priority]);

  if (hasError || !resolvedSrc) {
    return (
      <div
        className={`relative flex items-center justify-center bg-[#EFECE5] text-xs text-[#5B564F] select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-mono uppercase">
          {label}
          {sizeLabel ? ` · ${sizeLabel}` : ''}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onLoad={() => setLoaded(true)}
        onError={() => setHasError(true)}
        className={`h-full w-full object-contain object-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          needsMultiply ? 'mix-blend-multiply' : ''
        } ${loaded ? 'opacity-100' : 'opacity-0'} ${imageClassName}`}
      />
    </div>
  );
}
