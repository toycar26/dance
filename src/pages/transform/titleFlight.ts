import gsap from "gsap";

type Box = { left: number; top: number; width: number; height: number };

let flying = false;
let active: gsap.core.Timeline | null = null;
let restore: Array<() => void> = [];

export function titleFlightActive() {
  return flying;
}

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollTopFor(target: HTMLElement, main: HTMLElement, gap: number) {
  const top = target.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - gap;
  return Math.max(0, top);
}

function boxAfterScroll(el: HTMLElement, main: HTMLElement, destScroll: number): Box {
  const mainBox = main.getBoundingClientRect();
  const elBox = el.getBoundingClientRect();
  const contentTop = elBox.top - mainBox.top + main.scrollTop;
  return {
    left: elBox.left,
    top: mainBox.top + contentTop - destScroll,
    width: elBox.width,
    height: elBox.height,
  };
}

function clearFlight() {
  active?.kill();
  active = null;
  restore.forEach((fn) => fn());
  restore = [];
  document.querySelectorAll(".title-flight").forEach((node) => node.remove());
  flying = false;
}

export function flySharedTitle(options: {
  from: HTMLElement;
  to: HTMLElement;
  scrollAnchor: HTMLElement;
  applyHash: () => void;
  gap?: number;
}) {
  if (reduceMotion()) return false;
  const main = document.querySelector(".main");
  if (!(main instanceof HTMLElement)) return false;

  const { from, to, scrollAnchor, applyHash, gap = 0 } = options;
  const start = from.getBoundingClientRect();
  const destScroll = scrollTopFor(scrollAnchor, main, gap);
  const end = boxAfterScroll(to, main, destScroll);
  if (start.width < 2 || start.height < 2 || end.width < 2 || end.height < 2) return false;

  clearFlight();
  flying = true;

  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.classList.add("title-flight");
  ghost.setAttribute("aria-hidden", "true");
  ghost.removeAttribute("href");
  ghost.style.left = `${start.left}px`;
  ghost.style.top = `${start.top}px`;
  ghost.style.width = `${start.width}px`;
  ghost.style.height = `${start.height}px`;
  document.body.appendChild(ghost);

  const hide = (el: HTMLElement) => {
    const previous = el.style.visibility;
    el.style.visibility = "hidden";
    restore.push(() => {
      el.style.visibility = previous;
    });
  };
  hide(from);
  hide(to);

  const dx = end.left + end.width / 2 - (start.left + start.width / 2);
  const dy = end.top + end.height / 2 - (start.top + start.height / 2);
  const scale = end.height / start.height;

  applyHash();

  active = gsap.timeline({
    onComplete() {
      ghost.remove();
      restore.forEach((fn) => fn());
      restore = [];
      active = null;
      flying = false;
    },
  });
  active.to(main, { scrollTop: destScroll, duration: 0.78, ease: "power3.inOut" }, 0);
  active.fromTo(
    ghost,
    { x: 0, y: 0, scale: 1 },
    { x: dx, y: dy, scale, duration: 0.78, ease: "power3.inOut", transformOrigin: "50% 50%" },
    0,
  );
  return true;
}
