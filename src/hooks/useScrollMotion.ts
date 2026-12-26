import { useEffect, type RefObject } from 'react';

/**
 * Drives a CSS custom property (`--p`, 0 -> 1) directly on the target element
 * based on its scroll traversal through the viewport.
 * Zero React state updates during scroll = locked 60-120 FPS.
 */
export function useScrollVar(
  ref: RefObject<HTMLElement | null>,
  options?: {
    /** Start ratio of viewport height (default 1 = bottom of viewport) */
    start?: number;
    /** End ratio of viewport height (default 0 = top of viewport) */
    end?: number;
    /** CSS custom property name (default '--p') */
    varName?: string;
    /** Initial value for reduced motion */
    reducedValue?: number;
  }
) {
  const start = options?.start ?? 1;
  const end = options?.end ?? 0;
  const varName = options?.varName ?? '--p';
  const reducedValue = options?.reducedValue ?? 1;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      el.style.setProperty(varName, String(reducedValue));
      return;
    }

    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const startPx = vh * start;
      const endPx = vh * end;
      const denom = startPx - endPx;
      const raw = denom !== 0 ? (startPx - rect.top) / denom : 0;
      const clamped = Math.min(1, Math.max(0, raw));
      el.style.setProperty(varName, clamped.toFixed(4));
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ref, start, end, varName, reducedValue]);
}

/**
 * Drives global page scroll progress (`--scroll-progress`, 0 -> 1)
 * and pixel scroll (`--scroll-y`) directly on the target element.
 */
export function useGlobalScrollVar(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      el.style.setProperty('--scroll-progress', progress.toFixed(4));
      if (!reduced) {
        el.style.setProperty('--scroll-y', String(Math.round(window.scrollY)));
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ref]);
}
