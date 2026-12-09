import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import "./glass-folder.css";

const SHEETS = [
  { name: "简介", slot: "-1", depth: "1", jx: "-3px", jr: "-1.2deg", lines: [86, 92, 64, 88, 42] },
  { name: "正文", slot: "1", depth: "0", jx: "4px", jr: "1.4deg", lines: [78, 90, 70, 84, 36] },
];

export function GlassFolderCard({
  title,
  meta,
  wash = 0,
  active,
  onOpen,
}: {
  title: string;
  meta: string;
  wash?: number;
  active: boolean;
  onOpen: (source: HTMLElement) => void;
}) {
  const rimId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const pending = useRef(0);
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const apply = () => {
      const scale = slot.clientWidth / 340;
      slot.style.setProperty("--gf-k", String(scale));
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active) setOpen(false);
  }, [active]);

  useEffect(() => () => window.clearTimeout(pending.current), []);

  function openFolder() {
    if (open || pending.current) return;
    setOpen(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pending.current = window.setTimeout(() => {
      pending.current = 0;
      const source = sheetRef.current ?? rootRef.current;
      if (source) onOpen(source);
    }, reduce ? 0 : 880);
  }

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const py = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
    event.currentTarget.style.setProperty("--gf-px", px.toFixed(3));
    event.currentTarget.style.setProperty("--gf-py", py.toFixed(3));
  }

  function resetTilt(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty("--gf-px", "0");
    event.currentTarget.style.setProperty("--gf-py", "0");
  }

  return (
    <div className="gf-slot" ref={slotRef}>
      <div
        className="gf-root"
        ref={rootRef}
        data-place="bottom-left"
        data-wash={String(wash % 4)}
        data-entered={entered ? "" : undefined}
        data-open={open ? "" : undefined}
        onPointerMove={tilt}
        onPointerLeave={resetTilt}
      >
        <div className="gf-stage">
          <div className="gf-tilt">
            <div className="gf-shadow" aria-hidden="true" />
            <div className="gf-back" aria-hidden="true">
              <div className="gf-back-sheen" />
            </div>
            <svg className="gf-rim gf-back-rim" viewBox="0 0 340 272" aria-hidden="true">
              <path d="M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z" />
            </svg>
            <div className="gf-files" aria-hidden="true">
              {SHEETS.map((sheet) => (
                <div
                  key={sheet.name}
                  className="gf-sheet"
                  ref={sheet.depth === "0" ? sheetRef : undefined}
                  style={{
                    ["--gf-slot" as string]: sheet.slot,
                    ["--gf-depth" as string]: sheet.depth,
                    ["--gf-jx" as string]: sheet.jx,
                    ["--gf-jr" as string]: sheet.jr,
                    zIndex: sheet.depth === "0" ? 2 : 1,
                  }}
                >
                  <span className="gf-sheet-head">
                    <span className="gf-sheet-name">{sheet.name}</span>
                    <span className="gf-sheet-meta">{sheet.name === "简介" ? meta : ""}</span>
                  </span>
                  <span className="gf-lines">
                    {sheet.lines.map((width) => (
                      <i key={width} style={{ width: `${width}%` }} />
                    ))}
                  </span>
                </div>
              ))}
            </div>
            <div className="gf-front">
              <div className="gf-tint" aria-hidden="true" />
              <div className="gf-spec" aria-hidden="true" />
              <svg className="gf-rim gf-front-rim" viewBox="0 0 340 198" aria-hidden="true">
                <defs>
                  <linearGradient id={rimId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity=".95" />
                    <stop offset=".35" stopColor="#fff" stopOpacity=".35" />
                    <stop offset="1" stopColor="#fff" stopOpacity=".12" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z"
                  stroke={`url(#${rimId})`}
                />
              </svg>
              <div className="gf-label">
                <span className="gf-title">{title}</span>
                <span className="gf-meta">{meta}</span>
              </div>
            </div>
            <button type="button" className="gf-open" aria-expanded={open} aria-label={`打开${title}`} onClick={openFolder} />
          </div>
        </div>
      </div>
    </div>
  );
}
