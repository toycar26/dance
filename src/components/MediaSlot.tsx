import { useEffect, useState } from "react";
import type { MediaItem } from "../types";
import { mediaFor } from "../lib/catalog";

type Phase = "probe" | "primary" | "fallback" | "empty";

function shortPath(src: string) {
  return src.split("/").slice(-3).join("/");
}

export function MediaSlot({ item, compact = false }: { item: MediaItem; compact?: boolean }) {
  const [phase, setPhase] = useState<Phase>("probe");

  useEffect(() => {
    let cancelled = false;
    setPhase("probe");
    const useFallback = () => {
      if (!cancelled) setPhase(item.fallbackSrc ? "fallback" : "empty");
    };
    if (item.kind === "image") {
      const image = new Image();
      image.onload = () => {
        if (!cancelled) setPhase("primary");
      };
      image.onerror = useFallback;
      image.src = item.src;
      return () => {
        cancelled = true;
      };
    }
    fetch(item.src, { method: "HEAD" })
      .then((response) => {
        if (cancelled) return;
        const type = response.headers.get("content-type") ?? "";
        // Vite 对找不到的文件会回退成 index.html，状态码仍是 200。
        if (response.ok && type.startsWith("video/")) setPhase("primary");
        else setPhase("empty");
      })
      .catch(() => {
        if (!cancelled) setPhase("empty");
      });
    return () => {
      cancelled = true;
    };
  }, [item.fallbackSrc, item.kind, item.src]);

  if (phase === "probe") {
    return (
      <div className="slot slot-empty">
        <span>正在查看文件</span>
      </div>
    );
  }

  if (phase === "empty" || (phase === "fallback" && !item.fallbackSrc)) {
    return (
      <div className="slot slot-empty">
        <span>{item.kind === "video" ? "视频空位" : "图片空位"}</span>
        <code>{compact ? shortPath(item.src) : item.src}</code>
        {compact ? null : <p>{item.caption}</p>}
      </div>
    );
  }

  const src = phase === "fallback" ? item.fallbackSrc ?? item.src : item.src;
  return (
    <figure className="slot">
      {item.kind === "video" ? (
        <video src={src} controls preload="metadata" />
      ) : (
        <img
          src={src}
          alt={item.caption}
          onError={() => setPhase("empty")}
        />
      )}
      {phase === "fallback" ? <em className="slot-flag">示意图</em> : null}
      {compact ? null : <figcaption>{item.caption}</figcaption>}
    </figure>
  );
}

export function MediaRow({ ids, compact = false }: { ids: string[]; compact?: boolean }) {
  const items = mediaFor(ids);
  if (!items.length) return <p className="empty">还没有媒体空位。</p>;
  return (
    <div className={compact ? "media-row compact" : "media-row"}>
      {items.map((item) => (
        <MediaSlot key={item.id} item={item} compact={compact} />
      ))}
    </div>
  );
}
