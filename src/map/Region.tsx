import { useMemo, useRef, useState } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { GeoProjection } from "d3-geo";
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  Shape,
  ShapeGeometry,
  Vector2,
  Vector3,
  type Box2,
  type Group,
  type Texture,
} from "three";
import styled from "styled-components";
import cityData, { type CityName } from "@/data/cityData";
import ShapeMesh from "./ShapeMesh";
import { beamTexture, haloTexture } from "./textures";
import { VillageColumns, type VillageMark } from "./Villages";

const beam = beamTexture();
const halo = haloTexture();
const gold = new Color(0xfbdf88);
const orange = new Color(0xea580c);

const NameTag = styled.div`
  pointer-events: none;
  width: max-content;
  background: #ffffff;
  border: 1px solid #fdb961;
  color: #ea580c;
  font-size: calc(13px * var(--type-scale));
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
  min-width: 176px;
`;

const CityTitle = styled.div`
  font-weight: 700;
  margin-bottom: 8px;
  color: #ea580c;
  font-size: calc(14px * var(--type-scale));
`;

const DataItem = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 4px;
`;

function ringArea(pts: Vector2[]) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    area += p.x * q.y - q.x * p.y;
  }
  return area;
}

export interface RegionData {
  city: string;
  cityId: [number, number, number];
  shapes: Shape[];
}

export function buildRegion(
  name: string,
  rings: number[][][][],
  project: (coord: number[]) => Vector2,
  depth: number,
  centroid: [number, number]
): RegionData {
  const shapes = rings.map((polygon) => {
    const pts = polygon[0].map(project);
    if (ringArea(pts) < 0) pts.reverse();
    return new Shape(pts);
  });
  const center = project(centroid);
  return {
    city: name,
    cityId: [center.x, center.y, depth + 0.12],
    shapes,
  };
}

function Column({
  position,
  height,
}: {
  position: [number, number, number];
  height: number;
}) {
  const quanRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (quanRef.current) quanRef.current.rotation.z += delta * 0.7;
  });

  return (
    <group position={position}>
      {[0, 60, 120].map((deg) => (
        <mesh
          key={deg}
          position={[0, 0, height / 2]}
          rotation={[Math.PI / 2, (Math.PI / 180) * deg, 0]}
          raycast={() => null}
        >
          <planeGeometry args={[3.4, height]} />
          <meshBasicMaterial
            transparent
            map={beam}
            color={orange}
            opacity={0.42}
            depthWrite={false}
            side={DoubleSide}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}
      <mesh position={[0, 0, height / 2]} raycast={() => null}>
        <boxGeometry args={[0.4, 0.4, height]} />
        <meshBasicMaterial
          transparent
          color="#ffffff"
          depthTest={false}
          onBeforeCompile={(shader) => {
            shader.uniforms.uColor1 = { value: gold };
            shader.uniforms.uColor2 = { value: orange };
            shader.uniforms.uSize = { value: height };
            shader.vertexShader = shader.vertexShader.replace(
              "void main() {",
              "varying vec3 vPosition;\nvoid main() {\n  vPosition = position;"
            );
            shader.fragmentShader = shader.fragmentShader.replace(
              "void main() {",
              `varying vec3 vPosition;
               uniform vec3 uColor1;
               uniform vec3 uColor2;
               uniform float uSize;
               void main() {`
            );
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <opaque_fragment>",
              `float t = clamp(vPosition.z / uSize + 0.5, 0.0, 1.0);
               outgoingLight = mix(uColor1, uColor2, t);
               gl_FragColor = vec4(outgoingLight, diffuseColor.a);`
            );
          }}
        />
      </mesh>
      <group ref={quanRef} position-z={0.05}>
        <mesh raycast={() => null}>
          <planeGeometry args={[6.2, 6.2]} />
          <meshBasicMaterial
            transparent
            map={halo}
            depthWrite={false}
            depthTest={false}
            blending={AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function Region({
  data,
  bbox,
  depth,
  map,
  max,
  bars,
  marks,
  projection,
  onSelect,
  labels,
}: {
  data: RegionData;
  bbox: Box2;
  depth: number;
  map: Texture;
  max: number;
  bars: boolean;
  marks: VillageMark[];
  projection: GeoProjection;
  onSelect: (id: string) => void;
  labels: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const target = useRef(new Vector3(1, 1, 1));
  const [open, setOpen] = useState(false);
  const stat = cityData[data.city as CityName];
  const value = stat?.population ?? 200;
  const barHeight = 18 * (value / max);
  const edgeGeo = useMemo(() => new ShapeGeometry(data.shapes), [data.shapes]);

  useFrame(() => {
    groupRef.current?.scale.lerp(target.current, 0.12);
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={(event) => {
        event.stopPropagation();
        target.current.setZ(1.45);
        document.body.style.cursor = "pointer";
        setOpen(true);
      }}
      onPointerOut={() => {
        target.current.setZ(1);
        document.body.style.cursor = "auto";
        setOpen(false);
      }}
    >
      <ShapeMesh position-z={depth + 0.08} bbox={bbox} shapes={data.shapes}>
        <meshStandardMaterial map={map} roughness={0.86} metalness={0.04} />
      </ShapeMesh>
      <mesh userData={{ intro: true }} castShadow receiveShadow>
        <extrudeGeometry args={[data.shapes, { depth, bevelEnabled: false }]} />
        <meshStandardMaterial
          transparent
          opacity={0}
          color="#f9f3e7"
          roughness={0.55}
          metalness={0.18}
          side={DoubleSide}
        />
      </mesh>
      <lineSegments userData={{ intro: true }} position-z={depth + 0.22} raycast={() => null}>
        <edgesGeometry args={[edgeGeo]} />
        <lineBasicMaterial transparent opacity={0} color="#ffffff" />
      </lineSegments>

      {bars && <Column position={data.cityId} height={barHeight} />}
      <VillageColumns projection={projection} depth={depth} marks={marks} onSelect={onSelect} labels={labels} />

      <Html
        center
        position={[data.cityId[0], data.cityId[1], data.cityId[2] + (bars ? barHeight + 1.4 : 1.2)]}
        distanceFactor={88}
        zIndexRange={[80, 0]}
        style={{ pointerEvents: "none" }}
      >
        <NameTag>{data.city}</NameTag>
      </Html>

      {open && (
        <Html
          center
          position={[data.cityId[0], data.cityId[1], data.cityId[2] + (bars ? barHeight + 8 : 6)]}
          distanceFactor={88}
          zIndexRange={[1400, 1000]}
          style={{ pointerEvents: "none" }}
        >
          <TooltipBox>
            <CityTitle>{data.city}</CityTitle>
            <DataItem>
              <span>人口</span>
              <span>{stat?.population ?? "-"}万</span>
            </DataItem>
            <DataItem>
              <span>GDP</span>
              <span>{stat?.gdp ?? "-"}</span>
            </DataItem>
            <DataItem>
              <span>面积</span>
              <span>{stat?.area ?? "-"}</span>
            </DataItem>
          </TooltipBox>
        </Html>
      )}
    </group>
  );
}

export type MeshProps = ThreeElements["mesh"];
