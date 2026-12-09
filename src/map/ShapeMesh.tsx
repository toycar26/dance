import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { Float32BufferAttribute, type Box2, type Mesh, type Shape } from "three";

export default function ShapeMesh({
  shapes,
  bbox,
  children,
  ...meshProps
}: {
  shapes: Shape[];
  bbox: Box2;
  children?: ReactNode;
} & Omit<ThreeElements["mesh"], "args">) {
  const meshRef = useRef<Mesh>(null);

  useLayoutEffect(() => {
    const geometry = meshRef.current?.geometry;
    if (!geometry) return;
    const pos = geometry.attributes.position;
    const width = bbox.max.x - bbox.min.x || 1;
    const height = bbox.max.y - bbox.min.y || 1;
    const uv: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      uv.push((pos.getX(i) - bbox.min.x) / width, (pos.getY(i) - bbox.min.y) / height);
    }
    geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  }, [bbox, shapes]);

  return (
    <mesh ref={meshRef} {...meshProps}>
      <shapeGeometry args={[shapes]} />
      {children}
    </mesh>
  );
}
