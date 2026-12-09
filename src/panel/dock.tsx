import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import styled from "styled-components";

export function DockIcon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export const icons = {
  intro: "M12 6.2C10 4.8 7.4 4 4 4v13.2c3.4.2 6 .8 8 2.2 2-1.4 4.6-2 8-2.2V4c-3.4 0-6 .8-8 2.2zM12 6.2v13.2",
  village: "M3 20.5V11.2L8.2 7l4.3 3.2v10.3M13.5 20.5v-6.2l4.2-3.1 4.3 3.1v6.2M2.5 20.5h19",
  dance: "M9 18.5V6.2L19 4.2v12.2M9 18.5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0zM19 16.4a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0z",
  people:
    "M9.2 11.2a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0zM2.2 19.8v-1.1a3.4 3.4 0 0 1 3.4-3.4h2.4a3.4 3.4 0 0 1 3.4 3.4v1.1M16.8 11a2.1 2.1 0 1 1-4.2 0 2.1 2.1 0 0 1 4.2 0zM13.2 19.8v-.8a3 3 0 0 1 2.4-2.9",
};

const spring = "cubic-bezier(0.18, 1.35, 0.36, 1)";

export const Rail = styled.nav`
  position: relative;
  width: 48px;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px;
  border-radius: 10px;
  background: rgba(255, 248, 240, 0.92);
  border: 1px solid rgba(234, 88, 12, 0.28);
  box-shadow: 0 10px 28px rgba(90, 40, 10, 0.12);
  transition: width 0.5s ${spring};

  &:hover {
    width: 164px;
  }
`;

export const RailButton = styled.button<{ $active?: boolean }>`
  position: relative;
  z-index: 1;
  height: 36px;
  width: 100%;
  min-width: 0;
  border: 0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0;
  padding: 0 6px;
  cursor: pointer;
  color: ${(props) => (props.$active ? "#fff" : "#c2410c")};
  background: transparent;
  transition: color 0.35s ease;

  svg {
    width: 22px;
    height: 22px;
    min-width: 22px;
    min-height: 22px;
    flex: none;
    display: block;
  }

  span {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    min-width: 0;
    max-width: 0;
    margin-left: 0;
    opacity: 0;
    flex: none;
    font-size: calc(14px * var(--type-scale));
    letter-spacing: 0.04em;
    transition:
      max-width 0.5s ${spring},
      margin-left 0.5s ${spring},
      opacity 0.22s ease;
  }

  ${Rail}:hover & span {
    max-width: 104px;
    margin-left: 8px;
    opacity: 1;
  }
`;

const Indicator = styled.div`
  position: absolute;
  left: 6px;
  right: 6px;
  top: 0;
  height: 36px;
  border-radius: 8px;
  background: linear-gradient(135deg, #ff6715 0%, #ff8c00 100%);
  box-shadow: 0 6px 14px rgba(234, 88, 12, 0.28);
  z-index: 0;
  pointer-events: none;
  opacity: 0;
`;

export function SelectionMark({ active }: { active: string | null }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const marker = ref.current;
    const rail = marker?.parentElement;
    if (!marker || !rail) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const btn = active ? rail.querySelector<HTMLElement>(`[data-rail="${active}"]`) : null;
    const tween = gsap.to(marker, {
      y: btn ? btn.offsetTop : 0,
      autoAlpha: btn ? 1 : 0,
      duration: reduce ? 0.01 : 0.48,
      ease: reduce ? "none" : "back.out(1.45)",
      overwrite: "auto",
    });
    return () => {
      tween.kill();
    };
  }, [active]);

  return <Indicator ref={ref} aria-hidden="true" />;
}

export const Dock = styled.div`
  position: absolute;
  left: 18px;
  top: 108px;
  z-index: 20;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  pointer-events: none;
  max-width: calc(100% - 36px);

  ${Rail} {
    pointer-events: auto;
  }
`;

export const Capsule = styled.section`
  position: relative;
  width: 420px;
  max-height: 760px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 16px 16px 12px;
  border-radius: 14px;
  background: rgba(255, 248, 240, 0.94);
  border: 1px solid rgba(255, 145, 0, 0.28);
  box-shadow: 0 16px 40px rgba(90, 40, 10, 0.16);
  pointer-events: auto;
  overflow: visible;

  &::before {
    content: "";
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    padding: 1.5px;
    background: conic-gradient(
      from var(--edge-angle),
      rgba(234, 88, 12, 0.18) 0deg,
      rgba(234, 88, 12, 0.18) 248deg,
      #ffb067 304deg,
      #fff 326deg,
      #ff6715 342deg,
      rgba(234, 88, 12, 0.18) 360deg
    );
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    animation: edge-flow 3.2s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`;

export const CapsuleHead = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid #fdb961;
  color: #5a4a42;

  h2 {
    position: relative;
    z-index: 2;
    margin: 0;
    font-size: calc(18px * var(--type-scale));
    letter-spacing: 0.08em;
    font-weight: 650;
  }

  div {
    display: flex;
    align-items: center;
    gap: 8px;
    color: rgba(90, 40, 10, 0.55);
    font-size: calc(12px * var(--type-scale));
  }
`;

export const CapsuleBody = styled.div<{ $lock?: boolean }>`
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  overflow: ${(props) => (props.$lock ? "hidden" : "auto")};
  display: ${(props) => (props.$lock ? "flex" : "block")};
  flex-direction: column;
`;

function screenScale(el: HTMLElement) {
  const width = el.offsetWidth;
  if (!width) return 1;
  return el.getBoundingClientRect().width / width || 1;
}

export function AnimatedCapsule({
  id,
  title,
  extra,
  lock,
  children,
}: {
  id: string;
  title: string;
  extra?: ReactNode;
  lock?: boolean;
  children: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const titleEl = titleRef.current;
    const rootEl = root.current;
    if (!titleEl || !rootEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const source = document.querySelector<HTMLElement>(`[data-rail="${id}"]`);
      const label = source?.querySelector("span");
      const labelBox = label?.getBoundingClientRect();
      const from = labelBox && labelBox.width > 8 ? labelBox : source?.getBoundingClientRect();
      if (from && from.width > 0) {
        const to = titleEl.getBoundingClientRect();
        const scale = screenScale(titleEl);
        gsap.fromTo(
          titleEl,
          {
            x: (from.left - to.left) / scale,
            y: (from.top + from.height / 2 - (to.top + to.height / 2)) / scale,
          },
          { x: 0, y: 0, duration: 0.52, ease: "back.out(1.15)" },
        );
      }
      const rows = rootEl.querySelectorAll(".rise");
      if (rows.length) {
        gsap.from(rows, {
          autoAlpha: 0,
          y: 12,
          duration: 0.34,
          stagger: { each: 0.03, amount: Math.min(0.42, rows.length * 0.03) },
          ease: "power2.out",
          delay: 0.08,
        });
      }
    }, rootEl);

    return () => ctx.revert();
  }, [id]);

  return (
    <Capsule ref={root} aria-label={title}>
      <CapsuleHead>
        <h2 ref={titleRef}>{title}</h2>
        {extra ? <div>{extra}</div> : null}
      </CapsuleHead>
      <CapsuleBody $lock={lock}>{children}</CapsuleBody>
    </Capsule>
  );
}
