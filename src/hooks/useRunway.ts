import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

export interface RunwayItemMetrics {
  id: string;
  /** Physical mass used for cubic-root sizing & spring inertia */
  physicalGrams: number;
  /** Numeric value counted by the scale readout (e.g. 300, 725, 2270, 60) */
  displayValue: number;
  /** Readout suffix ('g' for powder tubs, 'caps' for capsule bottles) */
  displayUnit: 'g' | 'caps';
}

export interface UseRunwayOptions {
  items: RunwayItemMetrics[];
  onActiveIndexChange: (index: number) => void;
  stageRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  plateRef: RefObject<HTMLDivElement | null>;
  rulerRef: RefObject<HTMLDivElement | null>;
  readoutWrapRef: RefObject<HTMLDivElement | null>;
  readoutRef: RefObject<HTMLSpanElement | null>;
  shadowRef: RefObject<HTMLDivElement | null>;
  tubRefs: RefObject<(HTMLDivElement | null)[]>;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  radius: number;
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
const PLATE_SPRING_K = 400;
const PLATE_SPRING_DAMPING = 22;
const COUNT_SPRING_K = 150;
const COUNT_SPRING_DAMPING = 17;
const LAND_THRESHOLD = 0.06;
const REFERENCE_GRAMS = 1400;
const PANORAMIC_BREAKPOINT_PX = 820;

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function sizeForMass(physicalGrams: number): number {
  return clamp(Math.cbrt(Math.max(150, physicalGrams) / REFERENCE_GRAMS), 0.62, 1.06);
}

function getLayoutAnchors(width: number) {
  if (width >= PANORAMIC_BREAKPOINT_PX) {
    return {
      centerRatio: 0.53,
      nextSpanRatio: 0.35, // active 53% -> next 88%
      exitSpanRatio: 0.24, // fades cleanly before touching left editorial headline
    };
  }
  return {
    centerRatio: 0.38,
    nextSpanRatio: 0.48, // active 38% -> next 86%
    exitSpanRatio: 0.38,
  };
}

/**
 * Single-value (`pos`) spring physics engine for the Editorial Monolito Scale Runway.
 * Mutates transforms, opacity, speed-blur, scale plate dip, gram ruler, dust canvas,
 * and counter readout strictly via DOM refs inside requestAnimationFrame (0 setState/frame).
 */
export function useRunway({
  items,
  onActiveIndexChange,
  stageRef,
  canvasRef,
  plateRef,
  rulerRef,
  readoutWrapRef,
  readoutRef,
  shadowRef,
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
    dip: number;
    dipV: number;
    countVal: number;
    countV: number;
    landed: boolean;
    reducedMotion: boolean;
    smoothScale: number[];
    dust: DustParticle[];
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
    dip: 0,
    dipV: 0,
    countVal: 0,
    countV: 0,
    landed: false,
    reducedMotion: false,
    smoothScale: items.map((item) => sizeForMass(item.physicalGrams)),
    dust: [],
    drag: null,
    rafId: 0,
    lastTime: 0,
    running: false,
    initialized: false,
  });

  const spawnDust = useCallback(
    (physicalGrams: number) => {
      const eng = engineRef.current;
      if (eng.reducedMotion || eng.width <= 0 || eng.height <= 0) return;

      const { centerRatio } = getLayoutAnchors(eng.width);
      const plateEl = plateRef.current;
      const baseY = plateEl ? plateEl.offsetTop + 2 : eng.height - 92;
      const scale = sizeForMass(physicalGrams);
      const halfSpread = Math.min(104, 62 * scale + 18);
      const cappedGrams = Math.min(physicalGrams, 1600);
      const particleCount = Math.round(14 + cappedGrams / 28);
      const centerX = eng.width * centerRatio;

      for (let i = 0; i < particleCount; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        eng.dust.push({
          x: centerX + dir * halfSpread * (0.7 + Math.random() * 0.34),
          y: baseY - Math.random() * 4,
          vx: dir * (38 + Math.random() * 135),
          vy: -(18 + Math.random() * 76),
          alpha: 0.9 + Math.random() * 0.1,
          radius: 1.1 + Math.random() * 2.2,
        });
      }
    },
    [plateRef]
  );

  const triggerLanding = useCallback(
    (item: RunwayItemMetrics) => {
      const eng = engineRef.current;
      eng.landed = true;
      if (eng.reducedMotion) {
        eng.dip = 0;
        eng.dipV = 0;
        eng.countVal = item.displayValue;
        eng.countV = 0;
        return;
      }
      const cappedMass = Math.min(item.physicalGrams, 1800);
      eng.dipV += 90 + cappedMass * 0.14;
      spawnDust(item.physicalGrams);
    },
    [spawnDust]
  );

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
      const { centerRatio, nextSpanRatio, exitSpanRatio } = getLayoutAnchors(W);
      const centerX = W * centerRatio;

      // 1. Update runway spring (`pos`) when not dragging
      if (!eng.drag) {
        if (still) {
          eng.pos = eng.target;
          eng.vel = 0;
        } else {
          const k = Math.max(85, 190 - Math.min(mass, 1500) * 0.07);
          eng.vel += ((eng.target - eng.pos) * k - eng.vel * 1.7 * Math.sqrt(k)) * dt;
          eng.pos += eng.vel * dt;
        }

        if (!eng.landed && Math.abs(eng.target - eng.pos) < LAND_THRESHOLD) {
          triggerLanding(activeItem);
        }
      }

      // 2. Update scale plate spring (`dip`)
      if (still) {
        eng.dip = 0;
        eng.dipV = 0;
      } else {
        eng.dipV += (-PLATE_SPRING_K * eng.dip - PLATE_SPRING_DAMPING * eng.dipV) * dt;
        eng.dip += eng.dipV * dt;
      }

      // 3. Update digital weight/count readout spring
      const wantVal = eng.landed && !(eng.drag && eng.drag.moved) ? activeItem.displayValue : 0;
      if (still) {
        eng.countVal = wantVal;
        eng.countV = 0;
      } else {
        eng.countV +=
          ((wantVal - eng.countVal) * COUNT_SPRING_K - eng.countV * COUNT_SPRING_DAMPING) * dt;
        eng.countVal += eng.countV * dt;
      }

      // 4. Position every tub directly via DOM ref
      const tubs = tubRefs.current;
      let activeScaleForShadow = sizeForMass(mass);
      let activeLiftFactor = 1;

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
        const y = still ? 0 : -Math.sin(f * Math.PI) * 44 + eng.dip * (1 - f);
        const scale = nextScale * (1 - f * 0.34);
        // Outgoing fades cleanly before reaching left editorial copy
        const opacity = clamp(
          d < 0 ? 1 + d * 1.75 : d < 1 ? 1 - d * 0.14 : 0.86 * (2 - d),
          0,
          1
        );
        const blur = still ? 0 : Math.min(3, Math.abs(eng.vel) * 0.6) * f;

        if (i === activeIndex) {
          activeScaleForShadow = nextScale;
          activeLiftFactor = 1 - f;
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

      // 5. Sync plate, contact shadow, ruler & readout pill to dynamic center anchor
      if (plateRef.current) {
        plateRef.current.style.left = `${centerX.toFixed(1)}px`;
        plateRef.current.style.transform = `translate3d(-50%, ${eng.dip.toFixed(2)}px, 0)`;
      }

      if (shadowRef.current) {
        const shadowScaleX = clamp(
          activeScaleForShadow * (0.72 + activeLiftFactor * 0.28),
          0.35,
          1.08
        );
        const shadowOpacity = clamp(activeLiftFactor * 0.92, 0, 0.92);
        shadowRef.current.style.left = `${centerX.toFixed(1)}px`;
        shadowRef.current.style.transform = `translate3d(-50%, ${eng.dip.toFixed(2)}px, 0) scaleX(${shadowScaleX.toFixed(3)})`;
        shadowRef.current.style.opacity = shadowOpacity.toFixed(3);
      }

      if (readoutWrapRef.current) {
        readoutWrapRef.current.style.left = `${centerX.toFixed(1)}px`;
      }

      if (rulerRef.current) {
        const rulerOffset = still ? 0 : -mod(eng.pos * W * nextSpanRatio, 54);
        rulerRef.current.style.transform = `translate3d(${rulerOffset.toFixed(2)}px, 0, 0)`;
      }

      if (readoutRef.current) {
        const rounded = Math.round(Math.max(0, eng.countVal));
        readoutRef.current.textContent = `${rounded.toLocaleString('en-US')} ${activeItem.displayUnit}`;
      }

      // 6. Dust canvas behind tubs
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, W, H);
          if (!still && eng.dust.length > 0) {
            const floorY = (plateRef.current ? plateRef.current.offsetTop : H - 92) + 22;
            const survivors: DustParticle[] = [];
            for (const p of eng.dust) {
              p.alpha -= dt * 1.65;
              if (p.alpha <= 0) continue;
              p.vy += 240 * dt;
              p.vx *= Math.max(0, 1 - 3 * dt);
              p.x += p.vx * dt;
              p.y = Math.min(p.y + p.vy * dt, floorY);
              ctx.fillStyle = `rgba(114, 105, 94, ${(p.alpha * 0.56).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
              ctx.fill();
              survivors.push(p);
            }
            eng.dust = survivors;
          } else if (still && eng.dust.length > 0) {
            eng.dust = [];
          }
        }
      }

      // 7. Stop rAF cleanly once all springs & dust have settled
      const scaleStillMoving = list.some(
        (item, idx) => Math.abs(sizeForMass(item.physicalGrams) - (eng.smoothScale[idx] ?? 0)) > 0.002
      );
      const keepGoing =
        !still &&
        (Boolean(eng.drag) ||
          !eng.landed ||
          eng.dust.length > 0 ||
          Math.abs(eng.target - eng.pos) > 0.001 ||
          Math.abs(eng.vel) > 0.001 ||
          Math.abs(eng.dip) > 0.04 ||
          Math.abs(eng.dipV) > 0.4 ||
          Math.abs(wantVal - eng.countVal) > 0.4 ||
          Math.abs(eng.countV) > 0.8 ||
          scaleStillMoving);

      if (keepGoing) {
        eng.rafId = window.requestAnimationFrame(renderFrame);
      } else {
        eng.running = false;
        eng.rafId = 0;
        if (readoutRef.current && eng.landed) {
          readoutRef.current.textContent = `${activeItem.displayValue.toLocaleString('en-US')} ${activeItem.displayUnit}`;
        }
      }
    },
    [canvasRef, plateRef, readoutRef, readoutWrapRef, rulerRef, shadowRef, triggerLanding, tubRefs]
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
      eng.landed = false;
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
        eng.landed = false;
        wake();
        return;
      }
      setTarget(eng.target + delta);
    },
    [setTarget, wake]
  );

  const reweighActive = useCallback(
    (updated?: Partial<RunwayItemMetrics>) => {
      const eng = engineRef.current;
      const count = itemsRef.current.length;
      if (count === 0) return;
      const activeIdx = mod(eng.target, count);
      const current = itemsRef.current[activeIdx]!;
      const merged: RunwayItemMetrics = { ...current, ...updated };
      itemsRef.current[activeIdx] = merged;

      eng.landed = false;
      if (eng.reducedMotion) {
        eng.countVal = merged.displayValue;
        eng.countV = 0;
        eng.landed = true;
      } else {
        eng.countVal = 0;
        eng.countV = 0;
      }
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

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }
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
      eng.landed = false;
      if (eng.reducedMotion && itemsRef.current[0]) {
        eng.countVal = itemsRef.current[0].displayValue;
      }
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
  }, [canvasRef, stageRef, wake]);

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
      const clickedNextLane = Boolean(targetEl?.closest('[data-runway-next-lane="true"]'));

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
        clickedNext: clickedIdx === nextIdx || clickedNextLane,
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
      eng.landed = false;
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
    reweighActive,
    stageHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
      onKeyDown: onStageKeyDown,
    },
  };
}
