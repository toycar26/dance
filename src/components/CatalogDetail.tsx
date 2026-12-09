import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { mediaFor } from "../lib/catalog";
import { MediaRow, MediaSlot } from "./MediaSlot";
import { SampleBadge } from "./Panel";

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CatalogDetail({
  title,
  meta,
  body,
  mediaIds,
  sample = false,
  source,
  onClose,
}: {
  title: string;
  meta: string;
  body: string;
  mediaIds: string[];
  sample?: boolean;
  source: HTMLElement | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef(source);
  const onCloseRef = useRef(onClose);
  const settledRef = useRef(false);
  const closingRef = useRef(false);
  const [settled, setSettled] = useState(false);
  const media = mediaFor(mediaIds);
  const [cover, ...more] = media;
  sourceRef.current = source;
  onCloseRef.current = onClose;

  function markSettled(value: boolean) {
    settledRef.current = value;
    setSettled(value);
  }

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const scrim = scrimRef.current;
    const sheet = sourceRef.current;
    closingRef.current = false;
    if (!hero || reduceMotion()) {
      if (scrim) gsap.set(scrim, { opacity: 1 });
      markSettled(true);
      return;
    }
    const from = sheet?.getBoundingClientRect();
    const next = hero.getBoundingClientRect();
    if (!sheet || !from || from.width < 2 || next.width < 2) {
      if (scrim) gsap.set(scrim, { opacity: 1 });
      markSettled(true);
      return;
    }
    sheet.style.visibility = "hidden";
    let alive = true;
    const ctx = gsap.context(() => {
      if (scrim) gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.42, ease: "power1.out" });
      gsap.fromTo(
        hero,
        {
          x: from.left - next.left,
          y: from.top - next.top,
          scale: from.width / next.width,
          transformOrigin: "0 0",
          zIndex: 8,
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          zIndex: 1,
          duration: 0.74,
          ease: "power3.inOut",
          onComplete() {
            if (!alive || closingRef.current) return;
            gsap.set(hero, { clearProps: "transform,zIndex" });
            markSettled(true);
          },
        },
      );
    });
    const fallback = window.setTimeout(() => {
      if (alive && !closingRef.current) markSettled(true);
    }, 900);
    return () => {
      alive = false;
      window.clearTimeout(fallback);
      ctx.revert();
      sheet.style.visibility = "";
    };
  }, [source]);

  function close() {
    if (closingRef.current) return;
    closingRef.current = true;
    const hero = heroRef.current;
    const scrim = scrimRef.current;
    const sheet = sourceRef.current;
    const finish = () => {
      if (sheet) sheet.style.visibility = "";
      onCloseRef.current();
    };
    if (!hero || !sheet || reduceMotion() || !settledRef.current) {
      if (hero) gsap.killTweensOf(hero);
      if (scrim) gsap.killTweensOf(scrim);
      finish();
      return;
    }
    const next = sheet.getBoundingClientRect();
    const from = hero.getBoundingClientRect();
    if (next.width < 2 || from.width < 2) {
      finish();
      return;
    }
    markSettled(false);
    if (scrim) gsap.to(scrim, { opacity: 0, duration: 0.42, ease: "power1.in" });
    gsap.to(hero, {
      x: next.left - from.left,
      y: next.top - from.top,
      scale: next.width / from.width,
      transformOrigin: "0 0",
      zIndex: 8,
      duration: 0.74,
      ease: "power3.inOut",
      onComplete: finish,
    });
  }

  useEffect(() => {
    if (settled) closeRef.current?.focus();
  }, [settled]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const layer = (
    <div className={`catalog-layer${settled ? " is-settled" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="catalog-scrim" ref={scrimRef} />
      <div className="catalog-window">
        <div className="catalog-top catalog-rest">
          <button ref={closeRef} type="button" className="back" onClick={close}>
            返回
          </button>
          {sample ? <SampleBadge /> : null}
        </div>
        <div className="catalog-visual" ref={heroRef}>
          {cover ? <MediaSlot item={cover} /> : <div className="catalog-paper"><strong>{title}</strong></div>}
        </div>
        {more.length ? (
          <div className="catalog-more catalog-rest">
            <MediaRow ids={more.map((item) => item.id)} />
          </div>
        ) : null}
        <div className="catalog-copy catalog-rest">
          <h2>{title}</h2>
          <p className="catalog-meta">{meta}</p>
          <h3>详细内容</h3>
          <p>{body}</p>
        </div>
      </div>
    </div>
  );

  const host = document.querySelector(".stage");
  return host ? createPortal(layer, host) : layer;
}
