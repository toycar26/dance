import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { geoMercator } from "d3-geo";
import { gsap } from "gsap";
import { Box2, LineSegments, Mesh, SRGBColorSpace, TextureLoader, Vector2, type Group } from "three";
import hunanMapData from "@/assets/hunan.json";
import type { CityGeoJSON } from "@/types/map";
import cityData from "@/data/cityData";
import { useConfigStore } from "@/stores";
import Region, { buildRegion, type RegionData } from "./Region";
import { Clouds, Ground, Heatmap } from "./Decor";
import type { VillageMark } from "./Villages";

const data = hunanMapData as CityGeoJSON;
const DEPTH = 6.5;
const noMarks: VillageMark[] = [];

function reveal(root: Group) {
  root.traverse((obj) => {
    if ((obj instanceof Mesh || obj instanceof LineSegments) && obj.userData.intro) {
      const material = obj.material;
      if (!Array.isArray(material) && "opacity" in material) material.opacity = 1;
    }
  });
}

export default function Base({
  marks,
  onSelect,
}: {
  marks: VillageMark[];
  onSelect: (id: string) => void;
}) {
  const groupRef = useRef<Group>(null);
  const camera = useThree((state) => state.camera);
  const bars = useConfigStore((s) => s.bar);
  const texture = useLoader(TextureLoader, "/hunan-sat.jpg?v=3");

  const projection = useMemo(() => {
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    const walk = (coords: unknown): void => {
      if (Array.isArray(coords) && typeof coords[0] === "number") {
        const [lon, lat] = coords as number[];
        minLon = Math.min(minLon, lon);
        maxLon = Math.max(maxLon, lon);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
        return;
      }
      if (Array.isArray(coords)) coords.forEach(walk);
    };
    data.features.forEach((feature) => walk(feature.geometry.coordinates));
    const center: [number, number] = [(minLon + maxLon) / 2, (minLat + maxLat) / 2];
    const probe = geoMercator().center(center).translate([0, 0]).scale(1);
    const west = probe([minLon, center[1]])!;
    const east = probe([maxLon, center[1]])!;
    const width = Math.abs(east[0] - west[0]) || 1;
    return geoMercator().center(center).translate([0, 0]).scale(158 / width);
  }, []);

  const built = useMemo(() => {
    const bbox = new Box2();
    const project = (coord: number[]) => {
      const point = projection(coord as [number, number]) ?? [0, 0];
      const projected = new Vector2(point[0], -point[1]);
      bbox.expandByPoint(projected);
      return projected;
    };

    const regions: RegionData[] = data.features.map((feature) =>
      buildRegion(
        feature.properties.name,
        feature.geometry.coordinates,
        project,
        DEPTH,
        feature.properties.centroid ?? feature.properties.center,
      ),
    );

    const center = new Vector2();
    bbox.getCenter(center);
    const size = new Vector2();
    bbox.getSize(size);

    const spots = regions.map((region) => {
      const population = cityData[region.city as keyof typeof cityData]?.population ?? 0;
      return {
        u: (region.cityId[0] - bbox.min.x) / size.x,
        v: (region.cityId[1] - bbox.min.y) / size.y,
        t: population / 1042,
      };
    });

    return { regions, bbox, center, size, spots };
  }, [projection]);

  const maxPopulation = useMemo(
    () => Math.max(...Object.values(cityData).map((item) => item.population)),
    [],
  );

  const marksByCity = useMemo(() => {
    const grouped = new Map<string, VillageMark[]>();
    for (const mark of marks) {
      const list = grouped.get(mark.prefecture);
      if (list) list.push(mark);
      else grouped.set(mark.prefecture, [mark]);
    }
    return grouped;
  }, [marks]);

  useLayoutEffect(() => {
    useConfigStore.setState({ assetsReady: true });
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  }, [texture]);

  useLayoutEffect(() => {
    const root = groupRef.current;
    if (!root) return;
    camera.lookAt(0, 0, 0);
    const finish = () => useConfigStore.setState({ mapPlayComplete: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      camera.position.set(42, 112, 138);
      camera.lookAt(0, 0, 0);
      root.scale.set(1, 1, 1);
      reveal(root);
      finish();
      return () => useConfigStore.setState({ mapPlayComplete: false });
    }
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(camera.position, {
      x: 42,
      y: 112,
      z: 138,
      duration: 2.1,
      ease: "circ.out",
      onUpdate: () => camera.lookAt(0, 0, 0),
    });
    tl.to(root.scale, { x: 1, y: 1, z: 1, duration: 1.05, ease: "circ.out" }, 1.7);
    root.traverse((obj) => {
      if ((obj instanceof Mesh || obj instanceof LineSegments) && obj.userData.intro) {
        const material = obj.material;
        if (!Array.isArray(material) && "opacity" in material) {
          tl.to(material, { opacity: 1, duration: 1.05, ease: "circ.out" }, 1.7);
        }
      }
    });
    return () => {
      tl.kill();
      useConfigStore.setState({ mapPlayComplete: false });
    };
  }, [camera]);

  useEffect(() => {
    return useConfigStore.subscribe(
      (s) => s.viewEpoch,
      () => {
        gsap.to(camera.position, {
          x: 42,
          y: 112,
          z: 138,
          duration: 0.9,
          ease: "power2.out",
          onUpdate: () => camera.lookAt(0, 0, 0),
        });
      },
    );
  }, [camera]);

  return (
    <>
      <Clouds />
      <group ref={groupRef} rotation={[-Math.PI / 2, 0, 0]} scale-z={0.01}>
        <group position={[-built.center.x, -built.center.y, 0]}>
          {built.regions.map((region) => (
            <Region
              key={region.city}
              data={region}
              bbox={built.bbox}
              depth={DEPTH}
              map={texture}
              max={maxPopulation}
              bars={bars}
              marks={marksByCity.get(region.city) ?? noMarks}
              projection={projection}
              onSelect={onSelect}
              labels={marks.length <= 12}
            />
          ))}
          <Heatmap
            spots={built.spots}
            width={built.size.x}
            height={built.size.y}
            depth={DEPTH}
            center={[built.center.x, built.center.y]}
          />
        </group>
      </group>
      <Ground />
    </>
  );
}
