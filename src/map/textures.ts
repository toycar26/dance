import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from "three";

function canvas(size: number) {
  const el = document.createElement("canvas");
  el.width = el.height = size;
  const ctx = el.getContext("2d")!;
  return { el, ctx };
}

function tex(el: HTMLCanvasElement, setup?: (texture: Texture) => void) {
  const texture = new CanvasTexture(el);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  setup?.(texture);
  return texture;
}

export function haloTexture() {
  const { el, ctx } = canvas(256);
  const g = ctx.createRadialGradient(128, 128, 28, 128, 128, 110);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.45, "rgba(255,255,255,0.15)");
  g.addColorStop(0.62, "rgba(255,255,255,1)");
  g.addColorStop(0.78, "rgba(255,255,255,0.2)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return tex(el);
}

export function beamTexture() {
  const el = document.createElement("canvas");
  el.width = 64;
  el.height = 256;
  const ctx = el.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.5, "rgba(255,255,255,1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 256);
  const v = ctx.createLinearGradient(0, 0, 0, 256);
  v.addColorStop(0, "rgba(0,0,0,0.15)");
  v.addColorStop(0.2, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.85)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 64, 256);
  return tex(el, (t) => {
    t.wrapS = t.wrapT = RepeatWrapping;
  });
}

export function glowTexture() {
  const { el, ctx } = canvas(512);
  const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 250);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.35, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  return tex(el);
}

export function ringTexture(kind: "outer" | "inner") {
  const { el, ctx } = canvas(512);
  ctx.translate(256, 256);
  ctx.strokeStyle = "#ffffff";
  ctx.lineCap = "round";
  const rings =
    kind === "outer"
      ? [
          { r: 214, w: 6, dash: [] as number[] },
          { r: 188, w: 2, dash: [10, 14] },
          { r: 150, w: 3, dash: [2, 16] },
        ]
      : [
          { r: 230, w: 2, dash: [40, 18] },
          { r: 168, w: 8, dash: [] as number[] },
          { r: 120, w: 2, dash: [4, 10] },
        ];
  rings.forEach(({ r, w, dash }) => {
    ctx.beginPath();
    ctx.lineWidth = w;
    ctx.setLineDash(dash);
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  return tex(el);
}

export function gridTexture() {
  const { el, ctx } = canvas(128);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 126, 126);
  return tex(el, (t) => {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(46, 46);
  });
}

export function cloudTexture() {
  const { el, ctx } = canvas(256);
  const puff = (x: number, y: number, r: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  puff(128, 140, 70);
  puff(90, 150, 48);
  puff(170, 148, 54);
  puff(120, 112, 42);
  return tex(el);
}
