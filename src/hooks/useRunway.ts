import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

export interface RunwayItemMetrics {
  id: string;
  /** Physical mass used for cubic-root sizing & refined spring inertia */
  physicalGrams: number;
}

export interface UseRunwayOptions {
  items: RunwayItemMetrics[];
  onActiveIndexChange: (index: number) => void;
  stageRef: RefObject<HTMLDivElement | null>;
  curtainRefs: RefObject<(HTMLDivElement | null)[]>;
  curtainSeamRef: RefObject<HTMLDivElement | null>;
  upcomingSeamRef: RefObject<HTMLDivElement | null>;
  shadowAmbientRef: RefObject<HTMLDivElement | null>;
  shadowContactRef: RefObject<HTMLDivElement | null>;
  tubRefs: RefObject<(HTMLDivElement | null)[]>;
}

interface DragState {
  pointerId: number;
  startX: number;
  startPos: number;
  fromTarget: number;
  lastX: number;
  lastTime: number;
  velocityPxMs: number;
  moved: boolean;
  clickedNext: boolean;
}

const MAX_DT = 0.033;
const DRAG_ACTIVATION_PX = 6;
const SWIPE_DISTANCE_PX = 44;
const SWIPE_VELOCITY_PX_MS = 0.11;
const STALE_VELOCITY_MS = 80;
const REFERENCE_GRAMS = 1400;
const PANORAMIC_BREAKPOINT_PX = 820;

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function sizeForMass(physicalGrams: number): number {
  return clamp(Math.cbrt(Math.max(240, physicalGrams) / REFERENCE_GRAMS) * 1.06, 0.78, 1.04);
}

function getLayoutAnchors(width: number) {
  if (width >= PANORAMIC_BREAKPOINT_PX) {
    return {
      centerRatio: 0.52,
      nextSpanRatio: 0.36, // active 52% -> next 88%
      exitSpanRatio: 0.25, // exits softly before overlapping left headline
      wedgeTopPct: 75.5, // refined 7% editorial slant giving generous room to top-right controls
      wedgeSlantPct: 7.0,
    };
  }
  return {
    centerRatio: 0.40,
    nextSpanRatio: 0.48, // active 40% -> next 88%
    exitSpanRatio: 0.38,
    wedgeTopPct: 74.0,
    wedgeSlantPct: 8.0,
  };
}

/**
 * Single-value (`pos`) coupled physics engine for the Editorial Curtain Runway.
 * Drives both the layered diagonal curtains and the 4 supplement cutouts in lockstep
 * strictly via DOM refs inside requestAnimationFrame (0 React setState per frame).
 */
export function useRunway({
  items,
  onActiveIndexChange,
  stageRef,
  curtainRefs,
  curtainSeamRef,
  upcomingSeamRef,
  shadowAmbientRef,
  shadowContactRef,
  tubRefs,
}: UseRunwayOptions) {
  const itemsRef = useRef<RunwayItemMetrics[]>(items);
  itemsRef.current = items;

  const onActiveChangeRef = useRef(onActiveIndexChange);
  onActiveChangeRef.current = onActiveIndexChange;

  const engineRef = useRef<{
    width: number;
    height: number;
    pos: number;
    vel: number;
    target: number;
    reducedMotion: boolean;
    smoothScale: number[];
    drag: DragState | null;
    rafId: number;
    lastTime: number;
    running: boolean;
    initialized: boolean;
  }>({
    width: 0,
    height: 0,
    pos: 0,
    vel: 0,
    target: 0,
    reducedMotion: false,
    smoothScale: items.map((item) => sizeForMass(item.physicalGrams)),
    drag: null,
    rafId: 0,
    lastTime: 0,
    running: false,
    initialized: false,
  });

  const renderFrame = useCallback(
    (now: number) => {
      const eng = engineRef.current;
      const list = itemsRef.current;
      const count = list.length;
      if (count === 0) {
        eng.running = false;
        eng.rafId = 0;
        return;
      }

      const dt = eng.lastTime > 0 ? clamp((now - eng.lastTime) / 1000, 0, MAX_DT) : 0.016;
      eng.lastTime = now;

      const activeIndex = mod(eng.target, count);
      const activeItem = list[activeIndex]!;
      const mass = activeItem.physicalGrams;
      const W = eng.width;
      const H = eng.height;
      const still = eng.reducedMotion;
      const { centerRatio, nextSpanRatio, exitSpanRatio, wedgeTopPct, wedgeSlantPct } =
        getLayoutAnchors(W);
      const centerX = W * centerRatio;

      // 1. Critically-damped editorial spring (`pos`) when not dragging
      if (!eng.drag) {
        if (still) {
          eng.pos = eng.target;
          eng.vel = 0;
        } else {
          // Smooth, silk-like inertia tuned per product mass (never bouncy or mechanical)
          const k = Math.max(108, 178 - Math.min(mass, 1600) * 0.04);
          const damping = 1.92 * Math.sqrt(k);
          eng.vel += ((eng.target - eng.pos) * k - eng.vel * damping) * dt;
          eng.pos += eng.vel * dt;
        }
      }

      // 2. Coupled Physical Diagonal Curtains (100% continuous across modulo-N boundaries)
      const curtains = curtainRefs.current;
      const floorPos = Math.floor(eng.pos);
      const progress = eng.pos - floorPos; // [0, 1)
      const baseIdx = mod(floorPos, count);
      const nextIdx = mod(baseIdx + 1, count);
      const upcomingIdx = mod(baseIdx + 2, count);

      // Dynamic velocity shear: curtain edge leans slightly (up to +3.2%) while sweeping fast
      const dynamicSlant = still ? wedgeSlantPct : wedgeSlantPct + clamp(Math.abs(eng.vel) * 1.1, 0, 3.2);

      // Leading curtain (`nextIdx`) sweeps from resting right wedge -> full stage coverage
      const leadTop = lerp(wedgeTopPct, 0, progress);
      const leadBot = leadTop - dynamicSlant;

      // Upcoming curtain (`upcomingIdx`) glides smoothly from off-right -> resting right wedge
      const upTop = lerp(100 + dynamicSlant, wedgeTopPct, progress);
      const upBot = upTop - dynamicSlant;

      for (let i = 0; i < count; i++) {
        const el = curtains[i];
        if (!el) continue;

        if (still) {
          if (i === activeIndex) {
            el.style.zIndex = '2';
            el.style.opacity = '1';
            el.style.clipPath = 'none';
          } else if (i === mod(activeIndex + 1, count)) {
            el.style.zIndex = '3';
            el.style.opacity = '1';
            el.style.clipPath = `polygon(${wedgeTopPct.toFixed(2)}% 0%, 100% 0%, 100% 100%, ${(wedgeTopPct - wedgeSlantPct).toFixed(2)}% 100%)`;
          } else {
            el.style.zIndex = '1';
            el.style.opacity = '0';
            el.style.clipPath = 'none';
          }
          continue;
        }

        if (i === baseIdx) {
          el.style.zIndex = '1';
          el.style.opacity = '1';
          el.style.clipPath = 'none';
        } else if (i === nextIdx) {
          el.style.zIndex = '2';
          el.style.opacity = '1';
          el.style.clipPath = `polygon(${leadTop.toFixed(2)}% 0%, 100% 0%, 100% 100%, ${leadBot.toFixed(2)}% 100%)`;
        } else if (i === upcomingIdx) {
          el.style.zIndex = '3';
          el.style.opacity = progress > 0.002 ? '1' : '0';
          el.style.clipPath = `polygon(${upTop.toFixed(2)}% 0%, 100% 0%, 100% 100%, ${upBot.toFixed(2)}% 100%)`;
        } else {
          el.style.zIndex = '0';
          el.style.opacity = '0';
          el.style.clipPath = 'none';
        }
      }

      // Position razor-fine specular edge & cast shadow seams directly along the diagonal curtain edges
      const positionSeam = (
        seamEl: HTMLDivElement | null,
        topPct: number,
        botPct: number,
        visible: boolean
      ) => {
        if (!seamEl || W <= 0 || H <= 0) return;
        if (!visible || topPct <= -2 || botPct >= 102) {
          seamEl.style.opacity = '0';
          return;
        }
        const xTop = (topPct / 100) * W;
        const xBot = (botPct / 100) * W;
        const midX = (xTop + xBot) * 0.5;
        const angleRad = Math.atan2(xTop - xBot, H);
        const angleDeg = (angleRad * 180) / Math.PI;
        const edgeFade = clamp(Math.min((topPct + 4) / 14, (104 - botPct) / 14), 0, 1);

        seamEl.style.opacity = (edgeFade * 0.95).toFixed(3);
        seamEl.style.transform = `translate3d(${midX.toFixed(2)}px, -10%, 0) rotate(${angleDeg.toFixed(3)}deg)`;
      };

      if (still) {
        positionSeam(curtainSeamRef.current, wedgeTopPct, wedgeTopPct - wedgeSlantPct, true);
        positionSeam(upcomingSeamRef.current, 110, 110, false);
      } else {
        positionSeam(curtainSeamRef.current, leadTop, leadBot, true);
        positionSeam(upcomingSeamRef.current, upTop, upBot, progress > 0.01);
      }

      // 3. Position every supplement cutout smoothly in lockstep with `pos`
      const tubs = tubRefs.current;
      let activeScaleForShadow = sizeForMass(mass);
      let activePresence = 1;

      for (let i = 0; i < count; i++) {
        const item = list[i]!;
        const targetScale = sizeForMass(item.physicalGrams);
        const prevScale = eng.smoothScale[i] ?? targetScale;
        const nextScale = still
          ? targetScale
          : prevScale + (targetScale - prevScale) * Math.min(1, dt * 11);
        eng.smoothScale[i] = nextScale;

        let d = mod(i - eng.pos, count);
        if (d > 2.5) d -= count; // 0 active, 1 next, -1 exiting

        const f = Math.min(Math.abs(d), 1);
        const x = W * (centerRatio + d * (d < 0 ? exitSpanRatio : nextSpanRatio));
        // Subtle 10px editorial glide lift while transitioning (no cartoon scale-plate jump)
        const y = still ? 0 : -Math.sin(f * Math.PI) * 10;
        const scale = nextScale * (1 - f * 0.30);
        // Outgoing fades cleanly before reaching left editorial typography
        const opacity = clamp(
          d < 0 ? 1 + d * 1.85 : d < 1 ? 1 - d * 0.14 : 0.86 * (2 - d),
          0,
          1
        );
        const blur = still ? 0 : Math.min(2.2, Math.abs(eng.vel) * 0.42) * f;

        if (i === activeIndex) {
          activeScaleForShadow = nextScale;
          activePresence = 1 - f;
        }

        const el = tubs[i];
        if (el) {
          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.pointerEvents = opacity > 0.08 ? 'auto' : 'none';
          el.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none';
          el.style.zIndex = Math.abs(d) < 0.5 ? '22' : '18';
        }
      }

      // 4. Sync double contact shadows (tight ambient occlusion rim + soft floor bloom)
      const shadowScaleX = clamp(activeScaleForShadow * (0.76 + activePresence * 0.24), 0.42, 1.08);
      if (shadowAmbientRef.current) {
        shadowAmbientRef.current.style.left = `${centerX.toFixed(1)}px`;
        shadowAmbientRef.current.style.transform = `translate3d(-50%, 0, 0) scaleX(${(shadowScaleX * 1.08).toFixed(3)})`;
        shadowAmbientRef.current.style.opacity = clamp(activePresence * 0.82, 0.18, 0.82).toFixed(3);
      }
      if (shadowContactRef.current) {
        shadowContactRef.current.style.left = `${centerX.toFixed(1)}px`;
        shadowContactRef.current.style.transform = `translate3d(-50%, 0, 0) scaleX(${shadowScaleX.toFixed(3)})`;
        shadowContactRef.current.style.opacity = clamp(activePresence * 0.94, 0, 0.94).toFixed(3);
      }

      // 5. Stop rAF cleanly once all motion & variant scaling have settled
      const scaleStillMoving = list.some(
        (item, idx) => Math.abs(sizeForMass(item.physicalGrams) - (eng.smoothScale[idx] ?? 0)) > 0.002
      );
      const keepGoing =
        !still &&
        (Boolean(eng.drag) ||
          Math.abs(eng.target - eng.pos) > 0.0008 ||
          Math.abs(eng.vel) > 0.0008 ||
          scaleStillMoving);

      if (keepGoing) {
        eng.rafId = window.requestAnimationFrame(renderFrame);
      } else {
        eng.pos = eng.target;
        eng.vel = 0;
        eng.running = false;
        eng.rafId = 0;
      }
    },
    [curtainRefs, curtainSeamRef, shadowAmbientRef, shadowContactRef, tubRefs, upcomingSeamRef]
  );

  const wake = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.running) {
      eng.running = true;
      eng.lastTime = performance.now();
      eng.rafId = window.requestAnimationFrame(renderFrame);
    }
  }, [renderFrame]);

  const setTarget = useCallback(
    (nextTarget: number) => {
      const eng = engineRef.current;
      const count = itemsRef.current.length;
      if (count === 0) return;

      eng.target = nextTarget;
      onActiveChangeRef.current(mod(nextTarget, count));
      wake();
    },
    [wake]
  );

  const stepBy = useCallback(
    (delta: number) => {
      setTarget(engineRef.current.target + delta);
    },
    [setTarget]
  );

  const jumpToIndex = useCallback(
    (index: number) => {
      const count = itemsRef.current.length;
      if (count === 0) return;
      const eng = engineRef.current;
      const currentIdx = mod(eng.target, count);
      let delta = mod(index, count) - currentIdx;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      if (delta === 0) {
        wake();
        return;
      }
      setTarget(eng.target + delta);
    },
    [setTarget, wake]
  );

  const updateActiveMass = useCallback(
    (updated: Partial<RunwayItemMetrics>) => {
      const eng = engineRef.current;
      const count = itemsRef.current.length;
      if (count === 0) return;
      const activeIdx = mod(eng.target, count);
      const current = itemsRef.current[activeIdx]!;
      itemsRef.current[activeIdx] = { ...current, ...updated };
      wake();
    },
    [wake]
  );

  useEffect(() => {
    const eng = engineRef.current;
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    eng.reducedMotion = mq.matches;

    const syncSize = () => {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      if (w <= 0 || h <= 0) return;
      eng.width = w;
      eng.height = h;
      wake();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      eng.reducedMotion = event.matches;
      wake();
    };

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(stageEl);
    mq.addEventListener('change', handleMotionChange);

    syncSize();

    if (!eng.initialized) {
      eng.initialized = true;
      wake();
    }

    return () => {
      resizeObserver.disconnect();
      mq.removeEventListener('change', handleMotionChange);
      if (eng.rafId) {
        window.cancelAnimationFrame(eng.rafId);
        eng.rafId = 0;
      }
      eng.running = false;
    };
  }, [stageRef, wake]);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!event.isPrimary) return;
      if (event.button !== 0 && event.pointerType === 'mouse') return;

      const targetEl = event.target as HTMLElement | null;
      if (targetEl?.closest('button, a, input, select, textarea')) return;

      const stageEl = stageRef.current;
      if (!stageEl) return;

      const eng = engineRef.current;
      if (eng.drag) return;

      const clickedTub = targetEl?.closest<HTMLElement>('[data-runway-index]');
      const clickedIdx = clickedTub ? Number(clickedTub.dataset.runwayIndex) : -1;
      const nextIdx = mod(eng.target + 1, itemsRef.current.length);

      // Check if click landed inside the right diagonal curtain wedge zone
      const rect = stageEl.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / Math.max(1, rect.width);
      const { wedgeTopPct, wedgeSlantPct } = getLayoutAnchors(rect.width);
      const clickedNextWedge = relX * 100 >= wedgeTopPct - wedgeSlantPct * 0.5;

      stageEl.setPointerCapture(event.pointerId);
      eng.drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startPos: eng.pos,
        fromTarget: Math.round(eng.pos),
        lastX: event.clientX,
        lastTime: event.timeStamp,
        velocityPxMs: 0,
        moved: false,
        clickedNext: clickedIdx === nextIdx || clickedNextWedge,
      };
      wake();
    },
    [stageRef, wake]
  );

  const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const eng = engineRef.current;
    const drag = eng.drag;
    if (!drag || !event.isPrimary || event.pointerId !== drag.pointerId) return;

    const dx = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > DRAG_ACTIVATION_PX) {
      drag.moved = true;
    }
    if (!drag.moved) return;

    const { nextSpanRatio } = getLayoutAnchors(eng.width);
    const span = Math.max(1, eng.width * nextSpanRatio);
    eng.pos = drag.startPos - dx / span;

    const dtMs = Math.max(1, event.timeStamp - drag.lastTime);
    drag.velocityPxMs = (event.clientX - drag.lastX) / dtMs;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    eng.vel = (-drag.velocityPxMs * 1000) / span;
  }, []);

  const finishDrag = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const eng = engineRef.current;
      const drag = eng.drag;
      if (!drag || !event.isPrimary || event.pointerId !== drag.pointerId) return;

      eng.drag = null;
      const stageEl = stageRef.current;
      if (stageEl?.hasPointerCapture(event.pointerId)) {
        stageEl.releasePointerCapture(event.pointerId);
      }

      if (!drag.moved) {
        if (drag.clickedNext) {
          setTarget(eng.target + 1);
        } else {
          wake();
        }
        return;
      }

      const dx = event.clientX - drag.startX;
      const recentVelocity =
        event.timeStamp - drag.lastTime > STALE_VELOCITY_MS ? 0 : drag.velocityPxMs;
      const { nextSpanRatio } = getLayoutAnchors(eng.width);
      const span = Math.max(1, eng.width * nextSpanRatio);
      eng.vel = (-recentVelocity * 1000) / span;

      let nextTarget = drag.fromTarget;
      if (Math.abs(recentVelocity) > SWIPE_VELOCITY_PX_MS) {
        nextTarget = drag.fromTarget - Math.sign(recentVelocity);
      } else if (Math.abs(dx) > SWIPE_DISTANCE_PX) {
        nextTarget = drag.fromTarget - Math.sign(dx);
      }

      const clampedTarget = clamp(nextTarget, drag.fromTarget - 1, drag.fromTarget + 1);
      setTarget(clampedTarget);
    },
    [setTarget, stageRef, wake]
  );

  const onStageKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepBy(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepBy(-1);
      }
    },
    [stepBy]
  );

  return {
    stepBy,
    jumpToIndex,
    updateActiveMass,
    stageHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
      onKeyDown: onStageKeyDown,
    },
  };
}
