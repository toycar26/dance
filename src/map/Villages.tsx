import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { GeoProjection } from "d3-geo";
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  MeshBasicMaterial,
  type Mesh,
  BoxGeometry,
} from "three";
import styled from "styled-components";
import cityData from "@/data/cityData";
import { beamTexture, haloTexture } from "./textures";

const beam = beamTexture();
const halo = haloTexture();
const gold = new Color(0xfbdf88);
const orange = new Color(0xea580c);

/** 到访村落沿用市州光柱，高度只到所在市州的这一比例。 */
export const VILLAGE_HEIGHT_RATIO = 0.86;

const maxPopulation = Math.max(...Object.values(cityData).map((item) => item.population));

function cityColumnHeight(name: string) {
  const population = cityData[name as keyof typeof cityData]?.population ?? 200;
  return 18 * (population / maxPopulation);
}

const coreMat = new MeshBasicMaterial({
  transparent: true,
  color: "#ffffff",
  depthTest: false,
});
coreMat.onBeforeCompile = (shader) => {
  shader.uniforms.uColor1 = { value: gold };
  shader.uniforms.uColor2 = { value: orange };
  shader.uniforms.uSize = { value: 1 };
  shader.vertexShader = shader.vertexShader.replace(
    "void main() {",
    "varying vec3 vPosition;\nvoid main() {\n  vPosition = position;",
  );
  shader.fragmentShader = shader.fragmentShader.replace(
    "void main() {",
    `varying vec3 vPosition;
     uniform vec3 uColor1;
     uniform vec3 uColor2;
     uniform float uSize;
     void main() {`,
  );
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `float t = clamp(vPosition.z / uSize + 0.5, 0.0, 1.0);
     outgoingLight = mix(uColor1, uColor2, t);
     gl_FragColor = vec4(outgoingLight, diffuseColor.a);`,
  );
};
const coreBox = new BoxGeometry(1, 1, 1);

export type VillageMark = {
  id: string;
  name: string;
  lng: number;
  lat: number;
  prefecture: string;
  countyName: string;
  ethnicName: string;
  visitedAt: string;
};

const PillTag = styled.div`
  pointer-events: none;
  width: max-content;
  background: #ffffff;
  border: 1px solid #fdb961;
  color: #ea580c;
  font-size: calc(12px * var(--type-scale));
  line-height: 1.4;
  padding: 0 6px;
  border-radius: 4px;
  white-space: nowrap;
`;

const TooltipBox = styled.div`
  background: rgba(255, 245, 232, 0.82);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  padding: 12px 16px;
  color: #656565;
  font-size: calc(12px * var(--type-scale));
  pointer-events: none;
  border: 1px solid rgba(255, 255, 255, 0.45);
  box-shadow: 0 8px 24px rgba(90, 40, 10, 0.16);
  min-width: 168px;
`;

const TipTitle = styled.div`
  font-weight: 700;
  margin-bottom: 8px;
  color: #ea580c;
  font-size: calc(14px * var(--type-scale));
`;

const TipRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 4px;
`;

export function VillageColumns({
  projection,
  depth,
  marks,
  onSelect,
  labels,
}: {
  projection: GeoProjection;
  depth: number;
  marks: VillageMark[];
  onSelect: (id: string) => void;
  labels: boolean;
}) {
  const halos = useRef<Array<Mesh | null>>([]);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const placed = useMemo(
    () =>
      marks.map((mark) => {
        const point = projection([mark.lng, mark.lat]);
        return {
          ...mark,
          x: point ? point[0] : 0,
          y: point ? -point[1] : 0,
          height: cityColumnHeight(mark.prefecture) * VILLAGE_HEIGHT_RATIO,
        };
      }),
    [marks, projection],
  );
  const focused = placed.length <= 3;
  const beamWidth = focused ? 3.4 : 2.35;
  const core = focused ? 0.4 : 0.28;
  const haloSize = focused ? 6.2 : 4.2;
  const beamOpacity = focused ? 0.42 : 0.3;

  useEffect(() => {
    halos.current.length = placed.length;
  }, [placed.length]);

  useFrame((_, delta) => {
    for (let i = 0; i < halos.current.length; i++) {
      const mesh = halos.current[i];
      if (mesh) mesh.rotation.z += delta * 0.7;
    }
  });

  return (
    <group>
      {placed.map((mark, index) => {
        const hovered = hoverId === mark.id;
        return (
          <group key={mark.id} position={[mark.x, mark.y, depth + 0.16]}>
            {[0, 60, 120].map((deg) => (
              <mesh
                key={deg}
                position={[0, 0, mark.height / 2]}
                rotation={[Math.PI / 2, (Math.PI / 180) * deg, 0]}
                renderOrder={4}
                raycast={() => null}
              >
                <planeGeometry args={[beamWidth, mark.height]} />
                <meshBasicMaterial
                  transparent
                  map={beam}
                  color={orange}
                  opacity={beamOpacity}
                  depthWrite={false}
                  side={DoubleSide}
                  blending={AdditiveBlending}
                />
              </mesh>
            ))}
            <mesh
              position={[0, 0, mark.height / 2]}
              scale={[core, core, mark.height]}
              geometry={coreBox}
              material={coreMat}
              dispose={null}
              renderOrder={5}
              raycast={() => null}
            />
            <mesh
              ref={(node) => {
                halos.current[index] = node;
              }}
              position-z={0.05}
              renderOrder={4}
              raycast={() => null}
            >
              <planeGeometry args={[haloSize, haloSize]} />
              <meshBasicMaterial
                transparent
                map={halo}
                opacity={focused ? 1 : 0.72}
                depthWrite={false}
                depthTest={false}
                blending={AdditiveBlending}
              />
            </mesh>
            <mesh
              position={[0, 0, mark.height / 2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[1, mark.height, 1]}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(mark.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = "pointer";
                setHoverId(mark.id);
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
                setHoverId((current) => (current === mark.id ? null : current));
              }}
            >
              <cylinderGeometry args={[1.7, 1.7, 1, 12]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
            </mesh>
            {labels ? (
              <Html
                center
                position={[0, 0, mark.height + 1.5]}
                distanceFactor={88}
                zIndexRange={[80, 0]}
                style={{ pointerEvents: "none" }}
              >
                <PillTag>{mark.name}</PillTag>
              </Html>
            ) : null}
            {hovered ? (
              <Html
                center
                position={[0, 0, mark.height + 7]}
                distanceFactor={88}
                zIndexRange={[1400, 1000]}
                style={{ pointerEvents: "none" }}
              >
                <TooltipBox>
                  <TipTitle>{mark.name}</TipTitle>
                  <TipRow>
                    <span>县域</span>
                    <span>{mark.countyName}</span>
                  </TipRow>
                  <TipRow>
                    <span>民族</span>
                    <span>{mark.ethnicName}</span>
                  </TipRow>
                  <TipRow>
                    <span>到访</span>
                    <span>{mark.visitedAt}</span>
                  </TipRow>
                </TooltipBox>
              </Html>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}
