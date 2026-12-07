import { useEffect, useRef, useState } from "react";
import * as echarts from "echarts";
import "echarts-gl";

export type MapVillage = {
  id: string;
  name: string;
  lng: number;
  lat: number;
  color: string;
  countyName: string;
  ethnicName: string;
  featured: boolean;
  active: boolean;
};

type Point = {
  villageId: string;
  villageName: string;
  countyName: string;
  ethnicName: string;
  value: [number, number, number];
  itemStyle: { color: string; opacity?: number };
};

type Snapshot = {
  villages: MapVillage[];
  keyCountyNames: string[];
  litCountyNames: string[];
  selectedId: string | null;
};

const PLATE = 8;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    if (char === '"') return "&quot;";
    return "&#39;";
  });
}

function regionsFor(keyCountyNames: string[], litCountyNames: string[]) {
  const lit = new Set(litCountyNames);
  return keyCountyNames.map((name) => {
    const on = lit.has(name);
    return {
      name,
      itemStyle: {
        color: on ? "#1d7398" : "#14384f",
        borderColor: on ? "#e7f7ff" : "#6e9aaf",
        borderWidth: on ? 1.15 : 0.45,
      },
      emphasis: {
        itemStyle: { color: on ? "#2586b0" : "#1a4660" },
        label: { show: false },
      },
    };
  });
}

function pointsOf(villages: MapVillage[], selectedId: string | null) {
  const dimmed: Point[] = [];
  const active: Point[] = [];
  for (const village of villages) {
    const selected = village.id === selectedId && village.active;
    const height = !village.active ? 0.4 : selected ? 4 : village.featured ? 2.6 : 1.35;
    const point: Point = {
      villageId: village.id,
      villageName: village.name,
      countyName: village.countyName,
      ethnicName: village.ethnicName,
      value: [village.lng, village.lat, height],
      itemStyle: village.active
        ? { color: village.color, opacity: 1 }
        : { color: "#8aa0ae", opacity: 0.28 },
    };
    if (village.active) active.push(point);
    else dimmed.push(point);
  }
  return { dimmed, active };
}

function geo3D(snapshot: Snapshot, withView: boolean) {
  const geo: Record<string, unknown> = {
    map: "hunan",
    regionHeight: PLATE,
    boxHeight: 16,
    boxWidth: 100,
    shading: "lambert",
    silent: false,
    label: { show: false },
    itemStyle: {
      color: "#102c42",
      borderColor: "#7eb4c8",
      borderWidth: 0.6,
      opacity: 1,
    },
    emphasis: {
      label: { show: false },
      itemStyle: { color: "#184862" },
    },
    light: {
      main: {
        color: "#fff4e4",
        intensity: 1.35,
        shadow: true,
        shadowQuality: "high",
        alpha: 32,
        beta: 28,
      },
      ambient: {
        color: "#7eb0c8",
        intensity: 0.42,
      },
    },
    groundPlane: { show: false },
    postEffect: {
      enable: true,
      bloom: { enable: true, bloomIntensity: 0.18 },
      SSAO: { enable: true, quality: "medium", radius: 3, intensity: 1.25 },
    },
    temporalSuperSampling: { enable: false },
    regions: regionsFor(snapshot.keyCountyNames, snapshot.litCountyNames),
  };
  if (withView) {
    geo.viewControl = {
      projection: "perspective",
      autoRotate: false,
      damping: 0.82,
      rotateSensitivity: 0.7,
      zoomSensitivity: 0.8,
      panSensitivity: 0.6,
      panMouseButton: "right",
      rotateMouseButton: "left",
      distance: 148,
      minDistance: 70,
      maxDistance: 260,
      alpha: 42,
      beta: 8,
      minAlpha: 18,
      maxAlpha: 72,
    };
  }
  return geo;
}

function seriesOf(snapshot: Snapshot) {
  const { dimmed, active } = pointsOf(snapshot.villages, snapshot.selectedId);
  const selected = active.filter((point) => point.villageId === snapshot.selectedId);
  const resting = active.filter((point) => point.villageId !== snapshot.selectedId);
  const common = {
    type: "bar3D" as const,
    coordinateSystem: "geo3D",
    shading: "lambert",
    barSize: 0.55,
    minHeight: 0.35,
    bevelSize: 0.12,
    bevelSmoothness: 2,
    label: { show: false },
  };
  return [
    {
      ...common,
      name: "dimmed",
      data: dimmed,
      silent: true,
      itemStyle: { opacity: 0.28 },
    },
    {
      ...common,
      name: "villages",
      data: resting,
      itemStyle: { opacity: 1 },
    },
    {
      ...common,
      name: "selected",
      data: selected,
      barSize: 0.85,
      minHeight: 0.8,
      label: {
        show: true,
        distance: 2,
        formatter: (params: unknown) => (params as { data?: Point }).data?.villageName ?? "",
        textStyle: {
          color: "#f7fbff",
          fontSize: 13,
          backgroundColor: "transparent",
          borderWidth: 0,
        },
      },
    },
  ];
}

function buildOption(snapshot: Snapshot, withView: boolean) {
  return {
    backgroundColor: "transparent",
    tooltip: {
      show: true,
      backgroundColor: "rgba(6, 16, 28, 0.92)",
      borderColor: "rgba(186, 220, 236, 0.35)",
      textStyle: { color: "#e7f2fb", fontSize: 13 },
      formatter: (params: unknown) => {
        const data = (params as { data?: Point }).data;
        if (!data?.villageName) return "";
        return `${escapeHtml(data.villageName)}<br/>${escapeHtml(data.countyName)} · ${escapeHtml(data.ethnicName)}`;
      },
    },
    geo3D: geo3D(snapshot, withView),
    series: seriesOf(snapshot),
  };
}

export function HunanMap({
  villages,
  keyCountyNames,
  litCountyNames,
  selectedId,
  onSelect,
  resetToken,
}: {
  villages: MapVillage[];
  keyCountyNames: string[];
  litCountyNames: string[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  resetToken: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const readyRef = useRef(false);
  const onSelectRef = useRef(onSelect);
  const snapshotRef = useRef<Snapshot>({ villages, keyCountyNames, litCountyNames, selectedId });
  const [error, setError] = useState("");
  onSelectRef.current = onSelect;
  snapshotRef.current = { villages, keyCountyNames, litCountyNames, selectedId };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const chart = echarts.init(host, undefined, { renderer: "canvas" });
    chartRef.current = chart;
    readyRef.current = false;
    let cancelled = false;
    const onClick = (params: unknown) => {
      const villageId = (params as { data?: Point }).data?.villageId;
      if (villageId) onSelectRef.current(villageId);
    };
    chart.on("click", onClick);
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(host);
    fetch("/geo/hunan-counties.json")
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then((geoJson) => {
        if (cancelled) return;
        echarts.registerMap("hunan", geoJson as never);
        readyRef.current = true;
        chart.setOption(buildOption(snapshotRef.current, true) as never, { notMerge: true });
      })
      .catch(() => {
        if (!cancelled) setError("地图没有加载");
      });
    return () => {
      cancelled = true;
      readyRef.current = false;
      observer.disconnect();
      chart.off("click", onClick);
      chart.dispose();
      chartRef.current = null;
    };
  }, [resetToken]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !readyRef.current) return;
    const option = buildOption(snapshotRef.current, false);
    chart.setOption(
      { geo3D: { regions: option.geo3D.regions }, series: option.series } as never,
      { replaceMerge: ["series"] },
    );
  }, [villages, keyCountyNames, litCountyNames, selectedId]);

  return (
    <div className="map-wrap">
      <div ref={hostRef} className="map-canvas" data-testid="hunan-map" role="img" aria-label="湖南省立体田野地图" />
      {error ? <p className="map-error">{error}</p> : null}
    </div>
  );
}
