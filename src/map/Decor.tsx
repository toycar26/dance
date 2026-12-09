import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  NormalBlending,
  type Group,
  type Mesh,
} from "three";
import { useConfigStore } from "@/stores";
import { cloudTexture, glowTexture, gridTexture, ringTexture } from "./textures";

const glowMap = glowTexture();
const gridMap = gridTexture();
const ringOuter = ringTexture("outer");
const ringInner = ringTexture("inner");
const cloudMap = cloudTexture();

const ripple = {
  uTime: { value: 0 },
  uSpeed: { value: 8 },
  uWidth: { value: 18 },
  uColor: { value: new Color(0xea580c) },
};

export function Ground() {
  const ringA = useRef<Mesh>(null);
  const ringB = useRef<Mesh>(null);
  const visible = useConfigStore((s) => s.rotation);

  useFrame((_, delta) => {
    ripple.uTime.value = (ripple.uTime.value + delta * 8) % 120;
    if (ringA.current) ringA.current.rotation.z += delta * 0.12;
    if (ringB.current) ringB.current.rotation.z -= delta * 0.28;
  });

  return (
    <group visible={visible} rotation-x={-Math.PI / 2} position-y={-0.15}>
      <mesh>
        <planeGeometry args={[280, 280]} />
        <meshBasicMaterial transparent map={glowMap} color="#fbdf88" depthWrite={false} />
      </mesh>
      <mesh ref={ringA} position-z={0.06}>
        <planeGeometry args={[230, 230]} />
        <meshBasicMaterial
          transparent
          map={ringOuter}
          color="#fbdf88"
          opacity={0.28}
          depthWrite={false}
          blending={NormalBlending}
        />
      </mesh>
      <mesh ref={ringB} position-z={0.08}>
        <planeGeometry args={[210, 210]} />
        <meshBasicMaterial
          transparent
          map={ringInner}
          color="#fbdf88"
          opacity={0.45}
          depthWrite={false}
          blending={NormalBlending}
        />
      </mesh>
      <mesh position-z={0.04}>
        <planeGeometry args={[520, 520]} />
        <meshBasicMaterial
          transparent
          map={gridMap}
          color="#ea580c"
          opacity={0.35}
          depthWrite={false}
          onBeforeCompile={(shader) => {
            Object.assign(shader.uniforms, ripple);
            shader.vertexShader = shader.vertexShader.replace(
              "void main() {",
              "varying vec3 vPos;\nvoid main() {\n  vPos = position;"
            );
            shader.fragmentShader = shader.fragmentShader.replace(
              "void main() {",
              `uniform float uTime;
               uniform float uSpeed;
               uniform float uWidth;
               uniform vec3 uColor;
               varying vec3 vPos;
               void main() {`
            );
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <opaque_fragment>",
              `float radius = uTime * uSpeed;
               float width = min(uWidth, max(uTime * 4.0, 1.0));
               float dist = length(vPos.xy);
               if (dist > radius && dist < radius + width * 2.0) {
                 float per = dist < radius + width
                   ? (dist - radius) / width
                   : 1.0 - (dist - radius - width) / width;
                 vec3 col = mix(outgoingLight, uColor, clamp(per, 0.0, 1.0));
                 gl_FragColor = vec4(col, diffuseColor.a * clamp(per, 0.0, 1.0));
               } else {
                 gl_FragColor = vec4(outgoingLight, diffuseColor.a * 0.22);
               }`
            );
          }}
        />
      </mesh>
    </group>
  );
}

const puffs = [
  { position: [36, 62, 18], scale: [46, 26, 1] },
  { position: [-48, 54, 8], scale: [54, 30, 1] },
  { position: [8, 74, -36], scale: [40, 22, 1] },
  { position: [-16, 46, 42], scale: [34, 18, 1] },
] as const;

export function Clouds() {
  const ref = useRef<Group>(null);
  const visible = useConfigStore((s) => s.cloud);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.x = Math.sin(t * 0.15) * 6;
    ref.current.position.z = Math.cos(t * 0.12) * 4;
  });

  return (
    <group ref={ref} visible={visible}>
      {puffs.map((puff, index) => (
        <sprite key={index} position={puff.position} scale={puff.scale}>
          <spriteMaterial map={cloudMap} transparent opacity={0.55} depthWrite={false} color="#fffaf3" />
        </sprite>
      ))}
    </group>
  );
}

export function Heatmap({
  spots,
  width,
  height,
  depth,
  center,
}: {
  spots: { u: number; v: number; t: number }[];
  width: number;
  height: number;
  depth: number;
  center: [number, number];
}) {
  const visible = useConfigStore((s) => s.heat);
  const texture = useMemo(() => {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    spots.forEach((spot) => {
      const x = spot.u * size;
      const y = (1 - spot.v) * size;
      const radius = 28 + spot.t * 46;
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, `rgba(255, 48, 0, ${0.35 + spot.t * 0.55})`);
      g.addColorStop(0.45, "rgba(255, 166, 0, 0.35)");
      g.addColorStop(1, "rgba(255, 214, 120, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
    const map = new CanvasTexture(canvas);
    map.needsUpdate = true;
    return map;
  }, [spots]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh visible={visible} position={[center[0], center[1], depth + 0.35]} renderOrder={2}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        transparent
        map={texture}
        opacity={0.72}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}
