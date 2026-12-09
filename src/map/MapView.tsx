import { Suspense } from "react";
import styled from "styled-components";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useConfigStore } from "@/stores";
import Base from "./Base";
import type { VillageMark } from "./Villages";

const CanvasWrapper = styled.div`
  position: absolute;
  inset: 0;
`;

const Loading = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  color: #ea580c;
  letter-spacing: 6px;
  font-size: calc(18px * var(--type-scale));
  pointer-events: none;
`;

export default function MapView({
  marks,
  onSelect,
}: {
  marks: VillageMark[];
  onSelect: (id: string) => void;
}) {
  const ready = useConfigStore((s) => s.assetsReady);
  const played = useConfigStore((s) => s.mapPlayComplete);

  return (
    <CanvasWrapper data-testid="hunan-map" role="img" aria-label="湖南省立体田野地图">
      <Canvas
        flat
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [-36, 150, 250], fov: 42, near: 0.1, far: 2000 }}
      >
        <color attach="background" args={["#fff5e8"]} />
        <ambientLight intensity={1.6} color="#fff5e8" />
        <directionalLight position={[20, 180, 40]} intensity={8} color="#fff8ef" />
        <directionalLight position={[-80, 60, -30]} intensity={1.4} color="#ffd7a8" />
        <Suspense fallback={null}>
          <Base marks={marks} onSelect={onSelect} />
        </Suspense>
        <ContactShadows opacity={0.28} scale={280} blur={2.4} far={40} color="#8a5a32" />
        {played && (
          <OrbitControls
            enablePan
            enableZoom
            enableRotate
            zoomSpeed={0.35}
            minDistance={70}
            maxDistance={340}
            maxPolarAngle={1.35}
            target={[0, 0, 0]}
          />
        )}
      </Canvas>
      {!ready && <Loading>湖南省地图加载中</Loading>}
    </CanvasWrapper>
  );
}
