import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";

const offset = {
  toBottom: { y: -48 },
  toRight: { x: -72 },
  toLeft: { x: 72 },
  toTop: { y: 48 },
} as const;

export type MoveDir = keyof typeof offset;

export default function useMoveTo(dir: MoveDir, duration = 0.8, delay = 0, enabled = true) {
  const ref = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.set(el, { autoAlpha: 0, ...offset[dir] });
    tween.current = gsap.to(el, {
      x: 0,
      y: 0,
      autoAlpha: 1,
      duration: reduce ? 0.01 : duration,
      delay: reduce ? 0 : delay,
      ease: "power3.out",
      paused: true,
    });
    return () => {
      tween.current?.kill();
    };
  }, [dir, duration, delay, enabled]);

  const restart = useCallback(() => tween.current?.restart(), []);
  const reverse = useCallback(() => tween.current?.reverse(), []);

  return useMemo(() => ({ ref, restart, reverse }), [restart, reverse]);
}
