import { useEffect, useRef, useState } from "react";
import * as echarts from "echarts";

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
  itemStyle: { color: string; opacity?: number; shadowBlur?: number; shadowColor?: string };
};

type Snapshot = {
  villages: MapVillage[];
  keyCountyNames: string[];
  litCountyNames: string[];
  selectedId: string | null;
};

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
      itemStyle: on
        ? { areaColor: "rgba(28, 96, 138, 0.78)", borderColor: "#d7f6ff", borderWidth: 1.25 }
        : { areaColor: "rgba(10, 28, 42, 0.45)", borderColor: "rgba(120, 160, 180, 0.25)", borderWidth: 0.6 },
    };
  });
}

function pointsOf(villages: MapVillage[], selectedId: string | null) {
  const dimmed: Point[] = [];
  const normal: Point[] = [];
  const ripple: Point[] = [];
  const selected: Point[] = [];
  for (const village of villages) {
    const point: Point = {
      villageId: village.id,
      villageName: village.name,
      countyName: village.countyName,
      ethnicName: village.ethnicName,
      value: [village.lng, village.lat, 1],
      itemStyle: {
        color: village.color,
        shadowBlur: 10,
        shadowColor: village.color,
      },
    };
    if (village.id === selectedId && village.active) selected.push(point);
    else if (!village.active) {
      dimmed.push({
        ...point,
        itemStyle: { color: "#7f93a4", opacity: 0.22 },
      });
    } else if (village.featured) ripple.push(point);
    else normal.push(point);
  }
  return { dimmed, normal, ripple, selected };
}

function buildOption(snapshot: Snapshot, withView: boolean): echarts.EChartsOption {
  const { dimmed, normal, ripple, selected } = pointsOf(snapshot.villages, snapshot.selectedId);
  const label = {
    show: true,
    color: "#f5fbff",
    fontSize: 12,
    position: "top" as const,
    textBorderColor: "#071018",
    textBorderWidth: 3,
    formatter: (params: unknown) => {
      const data = (params as { data?: Point }).data;
      return data?.villageName ?? "";
    },
  };
  const geo: echarts.GeoComponentOption = {
    map: "hunan",
    roam: true,
    silent: true,
    layoutCenter: ["50%", "52%"],
    layoutSize: "92%",
    scaleLimit: { min: 0.8, max: 12 },
    itemStyle: {
      areaColor: "#071522",
      borderColor: "rgba(126, 186, 214, 0.38)",
      borderWidth: 0.6,
    },
    emphasis: { disabled: true },
    label: { show: false },
    regions: regionsFor(snapshot.keyCountyNames, snapshot.litCountyNames),
  };
  if (withView) geo.zoom = 1.18;
  return {
    backgroundColor: "transparent",
    animationDurationUpdate: 280,
    tooltip: {
      trigger: "item",
      backgroundColor: "rgba(6, 16, 28, 0.94)",
      borderColor: "rgba(122, 215, 255, 0.45)",
      textStyle: { color: "#e7f2fb", fontSize: 13 },
      formatter: (params: unknown) => {
        const data = (params as { data?: Point }).data;
        if (!data?.villageName) return "";
        return `${escapeHtml(data.villageName)}<br/>${escapeHtml(data.countyName)} · ${escapeHtml(data.ethnicName)}`;
      },
    },
    geo,
    series: [
      {
        type: "scatter",
        name: "dimmed",
        coordinateSystem: "geo",
        data: dimmed,
        silent: true,
        symbolSize: 4,
        z: 2,
      },
      {
        type: "scatter",
        name: "villages",
        coordinateSystem: "geo",
        data: normal,
        symbolSize: 7,
        z: 3,
      },
      {
        type: "effectScatter",
        name: "featured",
        coordinateSystem: "geo",
        data: ripple,
        symbolSize: 9,
        rippleEffect: { scale: 3.1, brushType: "stroke", period: 4.5 },
        z: 4,
      },
      {
        type: "effectScatter",
        name: "selected",
        coordinateSystem: "geo",
        data: selected,
        symbolSize: 16,
        label,
        rippleEffect: { scale: 3.6, brushType: "stroke", period: 3 },
        z: 5,
      },
    ],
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
        chart.setOption(buildOption(snapshotRef.current, true), { notMerge: true });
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
    const geo = option.geo as { regions?: unknown };
    chart.setOption({ series: option.series, geo: { regions: geo.regions } }, { replaceMerge: ["series"] });
  }, [villages, keyCountyNames, litCountyNames, selectedId]);

  return (
    <div className="map-wrap">
      <div ref={hostRef} className="map-canvas" data-testid="hunan-map" role="img" aria-label="湖南省田野点位地图" />
      {error ? <p className="map-error">{error}</p> : null}
    </div>
  );
}
