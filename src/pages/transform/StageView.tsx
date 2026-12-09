import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { SampleBadge } from "../../components/Panel";
import { prettyDate, shows, type Show, type ShowWork } from "./sessions";
import { flySharedTitle } from "./titleFlight";
import { PhotoSwap } from "./PhotoSwap";
import { WorkStack } from "./WorkStack";
import "./stage.css";

type Box = { left: number; top: number; width: number; height: number };

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function toBox(rect: DOMRect): Box {
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
}

function loopWidth(root: HTMLElement) {
  const slots = root.querySelectorAll<HTMLElement>(".show-slot");
  if (slots.length < shows.length + 1) return 0;
  return slots[shows.length].offsetLeft;
}

function wrapScroll(left: number, period: number) {
  if (period <= 0) return Math.max(0, left);
  return ((left % period) + period) % period;
}

function playFlight(el: HTMLElement, from: Box, scrim: HTMLElement | null, onDone: () => void) {
  const next = el.getBoundingClientRect();
  if (from.width < 2 || next.width < 2) {
    onDone();
    return;
  }
  if (scrim) {
    gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.42, ease: "power1.out" });
  }
  gsap.fromTo(
    el,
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
        gsap.set(el, { clearProps: "transform,zIndex" });
        onDone();
      },
    },
  );
}

function useSharedFlight(
  activeId: string | null,
  fromRef: RefObject<Box | null>,
  backRef: RefObject<Box | null>,
  closingRef: RefObject<string | null>,
  destRef: RefObject<HTMLElement | null>,
  sources: RefObject<Map<string, HTMLElement>>,
  scrimRef: RefObject<HTMLElement | null> | null,
  onSettle: (settled: boolean) => void,
) {
  useLayoutEffect(() => {
    if (activeId) {
      const from = fromRef.current;
      const dest = destRef.current;
      if (!from || !dest || reduceMotion()) {
        onSettle(true);
        return;
      }
      const ctx = gsap.context(() => {
        playFlight(dest, from, scrimRef?.current ?? null, () => onSettle(true));
      });
      const token = requestAnimationFrame(() => {
        fromRef.current = null;
      });
      const fallback = window.setTimeout(() => onSettle(true), 900);
      return () => {
        cancelAnimationFrame(token);
        window.clearTimeout(fallback);
        ctx.revert();
      };
    }

    const from = backRef.current;
    const id = closingRef.current;
    if (!from || !id || reduceMotion()) return;
    const source = sources.current.get(id);
    if (!source) return;
    const ctx = gsap.context(() => {
      playFlight(source, from, null, () => {
        gsap.set(source, { clearProps: "transform,zIndex" });
      });
    });
    const token = requestAnimationFrame(() => {
      backRef.current = null;
      closingRef.current = null;
    });
    return () => {
      cancelAnimationFrame(token);
      ctx.revert();
    };
  }, [activeId, backRef, closingRef, destRef, fromRef, onSettle, scrimRef, sources]);
}

function cardEssence(text: string) {
  const sentences = text.split(/(?<=。)/).map((part) => part.trim()).filter(Boolean);
  const useful = sentences.filter((part) => !part.includes("空位"));
  return (useful.length ? useful : sentences).slice(0, 2).join("");
}

function PaperFace({ show, index, compact = false }: { show: Show; index: number; compact?: boolean }) {
  return (
    <div className="paper-poster" style={{ background: show.wash }}>
      <span className="paper-index">{String(index + 1).padStart(2, "0")}</span>
      <strong>{show.title}</strong>
      {compact ? null : <em>{show.place}</em>}
    </div>
  );
}

function WorkFace({ work, index }: { work: ShowWork; index: number }) {
  return (
    <div className="paper-poster" style={{ background: "linear-gradient(165deg, #f8efe4, #e7cbb0)" }}>
      <span className="paper-index">{String(index + 1).padStart(2, "0")}</span>
      <strong>{work.title}</strong>
      <em>{work.sample ? "海报待补" : work.chapter ?? ""}</em>
    </div>
  );
}

function sessionPhotos(show: Show | null) {
  if (!show) return [];
  const photos: { title: string; src: string }[] = [];
  if (show.poster) photos.push({ title: "海报", src: show.poster });
  show.stills.forEach((src, index) => {
    photos.push({ title: `剧照 ${String(index + 1).padStart(2, "0")}`, src });
  });
  return photos;
}

function recorded(value?: string) {
  const text = value?.trim();
  return text || "暂无记载";
}

function ThumbFace({ show }: { show: Show }) {
  if (show.poster) return <img src={show.poster} alt="" />;
  return <span>{show.title.slice(0, 1)}</span>;
}

export function StageView() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [showId, setShowId] = useState<string | null>(null);
  const [workId, setWorkId] = useState<string | null>(null);
  const [settledShow, setSettledShow] = useState(false);
  const [settledWork, setSettledWork] = useState(false);
  const [heroSrc, setHeroSrc] = useState<string | null>(null);
  const [sourceKey, setSourceKey] = useState<string | null>(null);

  const deckRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const frames = useRef(new Map<string, HTMLElement>());
  const workFrames = useRef(new Map<string, HTMLElement>());
  const showHero = useRef<HTMLDivElement>(null);
  const workHero = useRef<HTMLDivElement>(null);
  const showScrim = useRef<HTMLDivElement>(null);
  const workScrim = useRef<HTMLDivElement>(null);
  const showFrom = useRef<Box | null>(null);
  const showBack = useRef<Box | null>(null);
  const closingShow = useRef<string | null>(null);
  const workFrom = useRef<Box | null>(null);
  const workBack = useRef<Box | null>(null);
  const closingWork = useRef<string | null>(null);
  const indexRef = useRef(0);
  const showIdRef = useRef<string | null>(null);
  const menuOpenRef = useRef(false);
  const pauseUntil = useRef(0);
  const pinnedFrame = useRef<HTMLElement | null>(null);
  const pinTimer = useRef(0);
  indexRef.current = index;
  showIdRef.current = showId;

  const menuOpen = hover || pinned;
  menuOpenRef.current = menuOpen;
  const show = shows.find((item) => item.id === showId) ?? null;
  const work = show?.works.find((item) => item.id === workId) ?? null;
  const photos = useMemo(() => sessionPhotos(show), [show]);
  const workCards = useMemo(() => {
    if (!work) return [];
    return work.images.map((src, index) => ({
      title: work.images.length === 1 ? work.title : `剧照 ${String(index + 1).padStart(2, "0")}`,
      src,
    }));
  }, [work]);
  const safeIndex = ((index % shows.length) + shows.length) % shows.length;
  const current = shows[safeIndex] ?? shows[0];
  const prev = shows[(safeIndex - 1 + shows.length) % shows.length];
  const next = shows[(safeIndex + 1) % shows.length];

  useSharedFlight(showId, showFrom, showBack, closingShow, showHero, frames, showScrim, setSettledShow);
  useSharedFlight(workId, workFrom, workBack, closingWork, workHero, workFrames, workScrim, setSettledWork);

  function scrollToIndex(nextIndex: number, smooth: boolean) {
    const root = deckRef.current;
    const slots = root?.querySelectorAll<HTMLElement>(".show-slot");
    const slot = slots?.[nextIndex];
    if (!root || !slot) return;
    const period = loopWidth(root);
    if (!period) return;
    const desired = slot.offsetLeft - (root.clientWidth - slot.offsetWidth) / 2;
    const currentLeft = root.scrollLeft;
    let best = desired;
    let bestAbs = Number.POSITIVE_INFINITY;
    for (const option of [desired - period, desired, desired + period]) {
      const delta = Math.abs(option - currentLeft);
      if (delta < bestAbs) {
        bestAbs = delta;
        best = option;
      }
    }
    const seam = best < 0 || best >= period;
    const left = wrapScroll(best, period);
    const near = bestAbs < slot.offsetWidth * 1.6;
    const behavior = smooth && !reduceMotion() && !seam && near ? "smooth" : "auto";
    pauseUntil.current = performance.now() + (behavior === "smooth" ? 900 : 480);
    root.scrollTo({ left, behavior });
  }

  function go(nextIndex: number, smooth = true) {
    const wrapped = ((nextIndex % shows.length) + shows.length) % shows.length;
    setIndex(wrapped);
    scrollToIndex(wrapped, smooth);
  }

  function openShow(id: string, node?: HTMLElement | null) {
    const nextIndex = shows.findIndex((item) => item.id === id);
    if (nextIndex < 0) return;
    const frame = node ?? frames.current.get(id) ?? null;
    if (frame) {
      window.clearTimeout(pinTimer.current);
      pinnedFrame.current = frame;
      frames.current.set(id, frame);
      showFrom.current = toBox(frame.getBoundingClientRect());
    } else {
      showFrom.current = null;
    }
    showBack.current = null;
    closingShow.current = null;
    showIdRef.current = id;
    setIndex(nextIndex);
    setSourceKey(frame?.dataset.copy != null ? `${id}:${frame.dataset.copy}` : null);
    setHeroSrc(shows[nextIndex]?.poster ?? null);
    setSettledShow(false);
    setWorkId(null);
    setShowId(id);
  }

  function closeShow() {
    if (workId) {
      closeWork();
      return;
    }
    const hero = showHero.current;
    closingShow.current = showId;
    showBack.current = hero ? toBox(hero.getBoundingClientRect()) : null;
    showFrom.current = null;
    showIdRef.current = null;
    pauseUntil.current = performance.now() + 900;
    setSettledShow(false);
    setSourceKey(null);
    setShowId(null);
    window.clearTimeout(pinTimer.current);
    pinTimer.current = window.setTimeout(() => {
      pinnedFrame.current = null;
    }, 900);
  }

  function openWork(id: string) {
    const frame = workFrames.current.get(id);
    workFrom.current = frame ? toBox(frame.getBoundingClientRect()) : null;
    workBack.current = null;
    closingWork.current = null;
    setSettledWork(false);
    setWorkId(id);
  }

  function closeWork() {
    const hero = workHero.current;
    closingWork.current = workId;
    workBack.current = hero ? toBox(hero.getBoundingClientRect()) : null;
    workFrom.current = null;
    setSettledWork(false);
    setWorkId(null);
  }

  useEffect(() => {
    const root = deckRef.current;
    if (!root) return;
    let frame = 0;
    const apply = () => {
      const slots = [...root.querySelectorAll<HTMLElement>(".show-slot")];
      const box = root.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      const half = Math.max(box.width / 2, 1);
      let best = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      slots.forEach((slot, slotIndex) => {
        const item = slot.getBoundingClientRect();
        const dist = Math.abs(item.left + item.width / 2 - mid) / half;
        const logical = slotIndex % shows.length;
        if (dist < bestDist) {
          bestDist = dist;
          best = logical;
        }
      });
      setIndex((value) => (value === best ? value : best));
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    };
    apply();
    root.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(onScroll);
    observer.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const root = deckRef.current;
    if (!root || reduceMotion()) return;
    let raf = 0;
    let last = performance.now();
    let pos = root.scrollLeft;
    let pointerHold = false;
    let phase = 0;
    let phaseFrom = 0;
    let phaseTo = 0;
    let phaseStart = last;
    const cruise = 46;
    const easeMs = 900;

    const onCard = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest(".show-slot"));
    const onOver = (event: PointerEvent) => {
      pointerHold = onCard(event.target);
    };
    const onOut = (event: PointerEvent) => {
      pointerHold = onCard(event.relatedTarget);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      const hovered = pointerHold || Boolean(root.querySelector(".show-slot:hover"));
      const held = Boolean(showIdRef.current) || now < pauseUntil.current;
      const target = hovered || held ? 0 : 1;
      if (target !== phaseTo) {
        phaseFrom = phase;
        phaseTo = target;
        phaseStart = now;
      }
      const u = Math.min(1, (now - phaseStart) / easeMs);
      const eased = u < 1 ? (1 - Math.cos(Math.PI * u)) / 2 : 1;
      phase = phaseFrom + (phaseTo - phaseFrom) * eased;
      const velocity = cruise * phase;
      if (!held) {
        if (Math.abs(root.scrollLeft - pos) > 1.5) pos = root.scrollLeft;
        pos += velocity * dt;
        const period = loopWidth(root);
        if (period > 0) pos = wrapScroll(pos, period);
        root.scrollLeft = pos;
      } else {
        pos = root.scrollLeft;
      }
      raf = requestAnimationFrame(tick);
    };

    root.addEventListener("pointerover", onOver);
    root.addEventListener("pointerout", onOut);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerout", onOut);
    };
  }, []);

  useEffect(() => {
    const root = menuRef.current;
    if (!root) return;
    let frame = 0;
    const apply = () => {
      const items = [...root.querySelectorAll<HTMLElement>(".menu-item")];
      if (!items.length) return;
      const box = root.getBoundingClientRect();
      const sample = items[0].getBoundingClientRect().height || 48;
      const fade = sample * 2;
      const canScroll = root.scrollHeight > root.clientHeight + 8;
      for (const item of items) {
        if (!canScroll) {
          item.style.opacity = "1";
          continue;
        }
        const itemBox = item.getBoundingClientRect();
        const fromTop = itemBox.top - box.top;
        const fromBot = box.bottom - itemBox.bottom;
        let opacity = 1;
        if (fromTop < fade) opacity = Math.min(opacity, Math.max(0.12, fromTop / fade));
        if (fromBot < fade) opacity = Math.min(opacity, Math.max(0.12, fromBot / fade));
        item.style.opacity = String(opacity);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    };
    apply();
    root.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(onScroll);
    observer.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const scroller = menuRef.current;
    const item = scroller?.querySelector<HTMLElement>(`[data-show="${current.id}"]`);
    if (!scroller || !item) return;
    const top = item.offsetTop - (scroller.clientHeight - item.offsetHeight) / 2;
    scroller.scrollTo({ top, behavior: reduceMotion() ? "auto" : "smooth" });
  }, [current.id, menuOpen]);

  useEffect(() => {
    const rail = document.querySelector(".rail");
    if (!(rail instanceof HTMLElement)) return;
    const onWheel = (event: WheelEvent) => {
      if (showId) return;
      const menu = menuRef.current;
      if (menuOpen && menu) {
        event.preventDefault();
        const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * menu.clientHeight : event.deltaY;
        menu.scrollTop += delta;
        return;
      }
      const root = deckRef.current;
      if (!root) return;
      event.preventDefault();
      pauseUntil.current = performance.now() + 720;
      root.scrollLeft = wrapScroll(root.scrollLeft + event.deltaY, loopWidth(root));
    };
    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => rail.removeEventListener("wheel", onWheel);
  }, [menuOpen, showId]);

  useEffect(() => {
    const root = deckRef.current;
    if (!root) return;
    const onWheel = (event: WheelEvent) => {
      if (showId || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      pauseUntil.current = performance.now() + 720;
      root.scrollLeft = wrapScroll(root.scrollLeft + event.deltaY, loopWidth(root));
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [showId]);

  useEffect(() => {
    const row = document.querySelector(".session-works");
    if (!(row instanceof HTMLElement)) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      row.scrollLeft += event.deltaY;
    };
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => row.removeEventListener("wheel", onWheel);
  }, [showId, settledShow]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "VIDEO" || target.isContentEditable) return;
      }
      if (event.key === "Escape") {
        if (workId) closeWork();
        else if (showId) closeShow();
        return;
      }
      if (showId) return;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        go(indexRef.current + 1);
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        go(indexRef.current - 1);
      } else if (event.key === "Enter" && document.activeElement === document.body) {
        const root = deckRef.current;
        const cards = [...(root?.querySelectorAll<HTMLElement>(".show-flip") ?? [])];
        const mid = root ? root.getBoundingClientRect().left + root.clientWidth / 2 : 0;
        let best: HTMLElement | null = null;
        let bestDist = Number.POSITIVE_INFINITY;
        for (const card of cards) {
          const rect = card.getBoundingClientRect();
          const dist = Math.abs(rect.left + rect.width / 2 - mid);
          if (dist < bestDist) {
            bestDist = dist;
            best = card;
          }
        }
        const id = best?.dataset.show ?? shows[indexRef.current]?.id;
        if (id) openShow(id, best);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showId, workId]);

  useEffect(() => {
    const intro = introRef.current;
    const main = document.querySelector(".main");
    if (!intro || !(main instanceof HTMLElement)) return;
    let frame = 0;
    const apply = () => {
      const box = intro.getBoundingClientRect();
      const host = main.getBoundingClientRect();
      const gone = host.top - box.top;
      if (gone <= 0) {
        intro.style.webkitMaskImage = "";
        intro.style.maskImage = "";
        return;
      }
      const edge = Math.min(gone, box.height);
      const mask = `linear-gradient(to bottom, transparent ${edge}px, #000 ${edge + 56}px)`;
      intro.style.webkitMaskImage = mask;
      intro.style.maskImage = mask;
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    };
    apply();
    main.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      main.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className={`showstage ${showId ? "is-open" : ""}`} id="stage">
      <header className="stage-intro" ref={introRef}>
        <h1 id="stage-title">
          专场演出<span>|</span>原创作品
        </h1>
        <p>十八个专场演出，收进 60 余部原创作品。翻开卡片可见专场简介，点进专场可看节目、剧照与影像。</p>
      </header>
      <aside
        className={`rail ${menuOpen ? "open" : ""}`}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <div className="rail-collapsed">
          <button type="button" className="rail-thumb" aria-label={`上一专场 ${prev.title}`} onClick={() => go(safeIndex - 1)}>
            <ThumbFace show={prev} />
          </button>
          <button
            type="button"
            className="rail-name"
            aria-expanded={menuOpen}
            onClick={() => setPinned((value) => !value)}
          >
            {current.title}
          </button>
          <button type="button" className="rail-thumb" aria-label={`下一专场 ${next.title}`} onClick={() => go(safeIndex + 1)}>
            <ThumbFace show={next} />
          </button>
        </div>

        <div className="rail-expanded" inert={menuOpen ? undefined : true} aria-hidden={!menuOpen}>
          <div className="rail-head">
            <strong>全部专场</strong>
            <span>{shows.length}</span>
          </div>
          <div className="rail-scroll" ref={menuRef}>
            <div className="menu-pad" />
            {shows.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                className={`menu-item ${item.id === current.id ? "is-current" : ""}`}
                data-show={item.id}
                aria-current={item.id === current.id ? "true" : undefined}
                onClick={() => go(itemIndex)}
              >
                <span className="menu-thumb">
                  <ThumbFace show={item} />
                </span>
                <span>
                  <strong>{item.title}</strong>
                </span>
              </button>
            ))}
            <div className="menu-pad" />
          </div>
        </div>
      </aside>

      <div className="deck" ref={deckRef} id="works">
        {[0, 1].map((copy) =>
          shows.map((item) => {
            const key = `${item.id}:${copy}`;
            return (
              <article key={key} className="show-slot" aria-hidden={copy === 1 || undefined}>
                {/* From Uiverse.io by joe-watson-sbf - https://uiverse.io/joe-watson-sbf/little-goat-24
                    MIT License, Copyright (c) joe-watson-sbf (Joseph Watzson) */}
                <div
                  className={`show-flip ${sourceKey === key ? "is-source" : ""}`}
                  data-show={item.id}
                  data-copy={copy}
                  ref={(node) => {
                    const pinned = pinnedFrame.current;
                    if (pinned?.dataset.show === item.id) {
                      frames.current.set(item.id, pinned);
                      return;
                    }
                    if (copy !== 0) return;
                    if (node) frames.current.set(item.id, node);
                    else frames.current.delete(item.id);
                  }}
                >
                  <div
                    className="show-flip-inner"
                    onClick={(event) => {
                      const card = event.currentTarget.parentElement;
                      if (card instanceof HTMLElement) openShow(item.id, card);
                    }}
                  >
                    <button
                      type="button"
                      className="show-flip-face show-flip-front"
                      tabIndex={copy === 1 ? -1 : 0}
                      aria-label={`进入专场 ${item.title}`}
                    >
                      {item.poster ? (
                        <img src={item.poster} alt="" />
                      ) : (
                        <>
                          <p className="show-flip-title">{item.place}</p>
                          <p className="show-flip-meta">{prettyDate(item.date)}</p>
                        </>
                      )}
                    </button>
                    <div className="show-flip-face show-flip-back">
                      <p className="show-flip-title">简介</p>
                      <p className="show-flip-copy">{cardEssence(item.synopsis)}</p>
                    </div>
                  </div>
                </div>
                <p className="show-slot-name">
                  {item.title}
                  {item.sample ? <SampleBadge /> : null}
                </p>
              </article>
            );
          }),
        )}
      </div>

      <a
        className="stage-edu"
        href="#edu"
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          const to = document.getElementById("edu-title");
          const anchor = document.getElementById("edu");
          if (!(to instanceof HTMLElement) || !(anchor instanceof HTMLElement)) return;
          const started = flySharedTitle({
            from: event.currentTarget,
            to,
            scrollAnchor: anchor,
            applyHash: () => navigate("#edu"),
          });
          if (started) event.preventDefault();
        }}
      >
        教育资源转换
      </a>

      {show ? (
        <div className={`session-layer ${settledShow ? "is-settled" : ""}`} role="dialog" aria-modal="true" aria-label={show.title}>
          <div className="session-scrim" ref={showScrim} />
          <div className="session-window">
            <div className="session-top session-rest">
              <button type="button" className="back" onClick={closeShow}>
                返回
              </button>
              {show.sample ? <SampleBadge /> : null}
            </div>
            <div className="session-photos">
              <div className={`poster-frame session-hero ${settledShow && photos.length ? "is-covered" : ""}`} ref={showHero}>
                {heroSrc ? <img src={heroSrc} alt="" /> : <PaperFace show={show} index={shows.indexOf(show)} />}
              </div>
              {photos.length ? <PhotoSwap cards={photos} /> : null}
              {photos.length ? <p className="photo-hint session-rest">拖动翻看，右键查看完整照片</p> : null}
            </div>
            <div className="session-detail session-rest">
              <h2>{show.title}</h2>
              <dl className="session-facts">
                <div>
                  <dt>时间</dt>
                  <dd>{prettyDate(show.date)}</dd>
                </div>
                <div>
                  <dt>地点</dt>
                  <dd>{show.place}</dd>
                </div>
                <div>
                  <dt>获奖</dt>
                  <dd className={show.awards?.trim() ? undefined : "is-empty"}>{recorded(show.awards)}</dd>
                </div>
                <div>
                  <dt>编导</dt>
                  <dd className={show.director?.trim() ? undefined : "is-empty"}>{recorded(show.director)}</dd>
                </div>
              </dl>
              <h3>详细内容</h3>
              <p>{show.story}</p>
            </div>
            <div className="session-works session-rest">
              <h3>本场原创</h3>
              <WorkStack
                works={show.works}
                activeId={workId}
                onOpen={openWork}
                bindFrame={(id, node) => {
                  if (node) workFrames.current.set(id, node);
                  else workFrames.current.delete(id);
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {show && work ? (
        <div className={`work-layer ${settledWork ? "is-settled" : ""}`} role="dialog" aria-modal="true" aria-label={work.title}>
          <div className="work-scrim" ref={workScrim} />
          <div className="work-window">
            <div className="work-top work-rest">
              <button type="button" className="back" onClick={closeWork}>
                返回专场
              </button>
              <p className="work-kicker">
                {work.chapter ?? show.title}
                {work.sample ? <SampleBadge /> : null}
              </p>
            </div>
            <div className={`work-body ${work.video && work.images.length ? "is-both" : ""}`}>
              {work.video && work.images.length ? (
                <div className="work-video work-rest">
                  <video src={work.video} poster={work.images[0]} controls playsInline preload="metadata" />
                </div>
              ) : null}
              <div className="work-visual">
                <div
                  className={`poster-frame work-hero ${work.images.length || work.video ? "" : "tall"} ${work.fit === "contain" ? "contain" : ""} ${settledWork && work.images.length ? "is-covered" : ""}`}
                  ref={workHero}
                >
                  {settledWork && work.video && !work.images.length ? (
                    <video src={work.video} controls playsInline preload="metadata" />
                  ) : work.images[0] ? (
                    <img src={work.images[0]} alt="" />
                  ) : (
                    <WorkFace work={work} index={show.works.indexOf(work)} />
                  )}
                </div>
                {workCards.length ? <PhotoSwap cards={workCards} fadeClass="work-rest" /> : null}
                {workCards.length ? <p className="photo-hint work-rest">拖动翻看，右键查看完整照片</p> : null}
              </div>
              <div className="work-copy work-rest">
                <h2>{work.title}</h2>
                <p>{work.synopsis}</p>
                {work.credit ? <p className="credit">{work.credit}</p> : null}
                {work.video ? <p className="credit">成片按段加载，开始播放后即可观看。</p> : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
