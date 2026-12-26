import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: 'fade-up' | 'mask';
}

export function Reveal({
  children,
  className = '',
  delayMs = 0,
  variant = 'fade-up',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rect = node.getBoundingClientRect();
    const alreadyInOrNearView = rect.top < window.innerHeight + 120;

    if (prefersReduced || alreadyInOrNearView) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '120px 0px 120px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const clampedDelay = Math.min(delayMs, 90);

  if (variant === 'mask') {
    return (
      <div ref={ref} className={`overflow-hidden ${className}`}>
        <div
          style={{ transitionDelay: `${clampedDelay}ms` }}
          className={`transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${clampedDelay}ms` }}
      className={`transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * 60 FPS scroll progress (0 -> 1) driven by passive scroll + requestAnimationFrame.
 */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return progress;
}

/**
 * Subtle horizontal scroll-linked parallax for large architectural watermarks.
 * Automatically disabled on touch/small screens and prefers-reduced-motion.
 */
export function useHorizontalParallax(factor = 0.08): number {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (
      window.innerWidth < 1024 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      setOffset(Math.round(window.scrollY * factor * 10) / 10);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [factor]);

  return offset;
}
