import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CardSwap } from "../../../leibox-card-swap-react/CardSwap";

const BASE_W = 360;
const BASE_H = 350;

function photoSrc(path: EventTarget[]) {
  for (const node of path) {
    if (node instanceof HTMLImageElement && node.src) return node.currentSrc || node.src;
    if (node instanceof HTMLButtonElement) {
      const image = node.querySelector("img");
      if (image?.src) return image.currentSrc || image.src;
    }
  }
  return null;
}

export function PhotoSwap({
  cards,
  fadeClass = "session-rest",
}: {
  cards: { title: string; src: string }[];
  fadeClass?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [full, setFull] = useState<string | null>(null);
  const options = useMemo(() => ({ cards, auto: false }), [cards]);

  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    const apply = () => {
      const width = node.clientWidth;
      const height = node.clientHeight;
      if (width < 8 || height < 8) return;
      const next = Math.min((width - 12) / BASE_W, (height - 36) / BASE_H);
      setScale(Math.max(0.55, next));
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const onMenu = (event: Event) => {
      const mouse = event as MouseEvent;
      const src = photoSrc(mouse.composedPath());
      if (!src) return;
      mouse.preventDefault();
      setFull(src);
    };
    node.addEventListener("contextmenu", onMenu);
    return () => node.removeEventListener("contextmenu", onMenu);
  }, []);

  useEffect(() => {
    if (!full) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setFull(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [full]);

  return (
    <div className={`photo-swap ${fadeClass}`} ref={box}>
      <div className="photo-swap-fit" style={{ transform: `scale(${scale})` }}>
        <CardSwap options={options} />
      </div>
      {full
        ? createPortal(
            <div
              className="photo-full"
              role="dialog"
              aria-modal="true"
              aria-label="完整照片"
              onClick={() => setFull(null)}
              onContextMenu={(event) => {
                event.preventDefault();
                setFull(null);
              }}
            >
              <img src={full} alt="" />
              <p>点击或按 Esc 关闭</p>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
