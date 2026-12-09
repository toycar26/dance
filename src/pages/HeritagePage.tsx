import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { headerSeen, markHeaderSeen, useConfigStore } from "../stores";
import AutoFit from "../components/AutoFit";
import { VillageDrawer } from "../components/VillageDrawer";
import useMoveTo from "../hooks/useMoveTo";
import MapView from "../map/MapView";
import type { VillageMark } from "../map/Villages";
import Header from "../panel/Header";
import { AnimatedCapsule, Dock, DockIcon, Rail, RailButton, SelectionMark, icons } from "../panel/dock";
import {
  counties,
  countyById,
  danceTypes,
  ethnicById,
  ethnicGroups,
  inheritors,
  selectionBasis,
  publishedStats,
  villageById,
  villages,
} from "../lib/catalog";

function RollingNumber({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const matched = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!matched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = value;
      return;
    }
    const target = Number(matched[1]);
    const tail = matched[2];
    const proxy = { n: 0 };
    el.textContent = `0${tail}`;
    const tween = gsap.to(proxy, {
      n: target,
      duration: 1.15,
      ease: "power2.out",
      paused: true,
      onUpdate: () => {
        el.textContent = `${Math.round(proxy.n)}${tail}`;
      },
    });
    const start = () => tween.restart();
    if (useConfigStore.getState().mapPlayComplete) start();
    const un = useConfigStore.subscribe(
      (s) => s.mapPlayComplete,
      (done) => {
        if (done) start();
      },
    );
    return () => {
      un();
      tween.kill();
    };
  }, [value]);

  return <strong ref={ref}>0</strong>;
}

type CapsuleId = "intro" | "villages" | "dances" | "people";

const railItems: { id: CapsuleId; label: string; icon: string }[] = [
  { id: "intro", label: "工作坊简介", icon: icons.intro },
  { id: "villages", label: "古村落", icon: icons.village },
  { id: "dances", label: "核心舞种", icon: icons.dance },
  { id: "people", label: "老艺人传承人", icon: icons.people },
];

export function HeritagePage() {
  const [ethnicId, setEthnicId] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [capsule, setCapsule] = useState<CapsuleId | null>("intro");
  const [villageReady, setVillageReady] = useState(false);
  const needle = query.trim();
  const top = useMoveTo("toBottom", 0.6, 0, !headerSeen);
  const side = useMoveTo("toRight", 0.8, 0.4);

  useEffect(() => {
    document.title = "非遗传承 · 鼓舞潇湘";
  }, []);

  useEffect(() => {
    if (capsule !== "villages") {
      setVillageReady(false);
      return;
    }
    const frame = requestAnimationFrame(() => setVillageReady(true));
    return () => cancelAnimationFrame(frame);
  }, [capsule]);

  const filtered = useMemo(
    () =>
      villages.filter((village) => {
        if (ethnicId !== "all" && village.ethnicGroupId !== ethnicId) return false;
        if (!needle) return true;
        const county = countyById.get(village.countyId);
        return (
          village.name.includes(needle) ||
          (county?.name.includes(needle) ?? false) ||
          (county?.prefecture.includes(needle) ?? false)
        );
      }),
    [ethnicId, needle],
  );

  const grouped = useMemo(() => {
    const byCounty = new Map<string, typeof filtered>();
    for (const village of filtered) {
      const list = byCounty.get(village.countyId);
      if (list) list.push(village);
      else byCounty.set(village.countyId, [village]);
    }
    return counties.flatMap((county) => {
      const rows = byCounty.get(county.id);
      return rows?.length ? [{ county, rows }] : [];
    });
  }, [filtered]);

  useEffect(() => {
    if (!selectedId) return;
    if (!filtered.some((village) => village.id === selectedId)) setSelectedId(null);
  }, [filtered, selectedId]);

  const pillarMarks = useMemo<VillageMark[]>(() => {
    const source = selectedId ? villages.filter((village) => village.id === selectedId) : filtered;
    return source.flatMap((village) => {
      if (!village.fieldwork.visitedAt) return [];
      const county = countyById.get(village.countyId);
      const ethnic = ethnicById.get(village.ethnicGroupId);
      return [
        {
          id: village.id,
          name: village.name,
          lng: village.lng,
          lat: village.lat,
          prefecture: county?.prefecture ?? "",
          countyName: county?.name ?? "",
          ethnicName: ethnic?.name ?? "",
          visitedAt: village.fieldwork.visitedAt,
        },
      ];
    });
  }, [filtered, selectedId]);

  const visibleDances = danceTypes.filter((dance) => ethnicId === "all" || dance.ethnicGroupId === ethnicId);
  const visiblePeople = inheritors.filter((person) => ethnicId === "all" || person.ethnicGroupId === ethnicId);
  const status = selectedId
    ? `已选${villageById.get(selectedId)?.name ?? "村落"}，其余村落光柱已隐藏`
    : ethnicId !== "all" || needle
      ? `筛选保留 ${pillarMarks.length} 座村落光柱，其余已隐藏`
      : `到访村落 ${pillarMarks.length} 座，光柱略低于所在市州`;

  useEffect(() => {
    if (!selectedId || capsule !== "villages") return;
    document.getElementById(`village-${selectedId}`)?.scrollIntoView({ block: "nearest" });
  }, [capsule, selectedId]);

  useEffect(() => {
    const play = () => {
      if (!headerSeen) {
        top.restart();
        markHeaderSeen();
      }
      side.restart();
    };
    if (useConfigStore.getState().mapPlayComplete) play();
    const fallback = window.setTimeout(() => {
      const header = document.querySelector("header");
      if (!header || getComputedStyle(header).visibility === "hidden") play();
    }, 3200);
    const unPlay = useConfigStore.subscribe(
      (s) => s.mapPlayComplete,
      (done) => {
        if (done) play();
      },
    );
    const unMode = useConfigStore.subscribe(
      (s) => s.mode,
      (open) => {
        if (open) side.restart();
        else side.reverse();
      },
    );
    return () => {
      window.clearTimeout(fallback);
      unPlay();
      unMode();
    };
  }, [side, top]);

  return (
    <>
      <MapView marks={pillarMarks} onSelect={setSelectedId} />
      <AutoFit>
        <Header ref={top.ref} tools />
        <Dock ref={side.ref}>
          <Rail aria-label="侧栏">
            <SelectionMark active={capsule} />
            {railItems.map((item) => (
              <RailButton
                key={item.id}
                type="button"
                data-rail={item.id}
                $active={capsule === item.id}
                title={item.label}
                aria-pressed={capsule === item.id}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setCapsule((current) => (current === item.id ? null : item.id))}
              >
                <DockIcon d={item.icon} />
                <span>{item.label}</span>
              </RailButton>
            ))}
          </Rail>
          {capsule ? (
            <AnimatedCapsule
              id={capsule}
              title={railItems.find((item) => item.id === capsule)?.label ?? ""}
              lock={capsule === "villages"}
            >
              {capsule === "intro" ? (
                <div className="narrow-copy">
                <p className="copy rise">{selectionBasis.paragraphs[0]}</p>
                <div className="criteria">
                  {selectionBasis.criteria.map((item) => (
                    <article key={item.title} className="rise">
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </article>
                  ))}
                </div>
                <div className="figures">
                  {publishedStats.heritage.map((item) => {
                    const body = (
                      <>
                        <RollingNumber value={item.value} />
                        <span>{item.unit}</span>
                      </>
                    );
                    if (item.href) {
                      return (
                        <Link key={item.id} className="figure rise" to={item.href} data-testid={`stat-${item.id}`}>
                          {body}
                        </Link>
                      );
                    }
                    return (
                      <div key={item.id} className="figure rise" data-testid={`stat-${item.id}`}>
                        {body}
                      </div>
                    );
                  })}
                </div>
                </div>
              ) : null}
              {capsule === "villages" ? (
                <>
                <div className="filters rise">
                  <div className="chips" role="group" aria-label="族群筛选">
                    <button
                      type="button"
                      className="chip"
                      aria-pressed={ethnicId === "all"}
                      data-testid="ethnic-all"
                      onClick={() => {
                        setEthnicId("all");
                        setSelectedId(null);
                      }}
                    >
                      全部
                    </button>
                    {ethnicGroups.map((group) => (
                      <button
                        key={group.id}
                        type="button"
                        className="chip"
                        aria-pressed={ethnicId === group.id}
                        data-testid={`ethnic-${group.id}`}
                        onClick={() => {
                          setEthnicId(group.id);
                          setSelectedId(null);
                        }}
                      >
                        <i className="dot" style={{ background: group.color }} />
                        {group.name}
                      </button>
                    ))}
                  </div>
                  <input
                    className="search"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setSelectedId(null);
                    }}
                    placeholder="搜索村落、县域"
                    aria-label="搜索村落"
                  />
                </div>
                <p className="map-status rise" data-testid="map-status">
                  {status}
                </p>
                <div className="village-list" data-testid="village-list">
                  {villageReady
                    ? grouped.map(({ county, rows }) => (
                      <div key={county.id}>
                        <div className="county-label" title={county.reason}>
                          {county.name}
                          <span>{county.prefecture}</span>
                        </div>
                        {rows.map((village) => {
                          const ethnic = ethnicById.get(village.ethnicGroupId);
                          return (
                            <button
                              key={village.id}
                              id={`village-${village.id}`}
                              type="button"
                              className={village.id === selectedId ? "vrow active" : "vrow"}
                              data-testid={`village-${village.id}`}
                              onClick={() => setSelectedId(village.id)}
                            >
                              <span className="vname">
                                {village.name}
                                {village.featured ? <i>重点</i> : null}
                                {village.sample ? <i className="mini">示例</i> : null}
                              </span>
                              <em style={{ color: ethnic?.color }}>{ethnic?.name}</em>
                            </button>
                          );
                        })}
                      </div>
                  ))
                    : null}
                  {filtered.length === 0 ? <p className="empty rise">没有符合条件的村落。</p> : null}
                </div>
                </>
              ) : null}
              {capsule === "dances" ? (
                <ul className="side-list">
                  {visibleDances.map((dance) => {
                    const ethnic = ethnicById.get(dance.ethnicGroupId);
                    const countyNames = dance.countyIds.map((id) => countyById.get(id)?.name ?? id).join("、");
                    return (
                      <li key={dance.id} className="rise">
                        <strong>{dance.name}</strong>
                        <span>
                          <i className="dot" style={{ background: ethnic?.color }} />
                          {ethnic?.name} · {dance.parentGenre} · {countyNames}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              {capsule === "people" ? (
                <>
                <p className="panel-note rise">公布口径 200+。下面是已录入的示例人物，不是在册名录。</p>
                <ul className="side-list">
                  {visiblePeople.map((person) => {
                    const ethnic = ethnicById.get(person.ethnicGroupId);
                    const village = villages.find((item) => item.id === person.villageId);
                    return (
                      <li key={person.id} className="rise">
                        <button type="button" className="person-btn" onClick={() => setSelectedId(person.villageId)}>
                          <strong>
                            {person.name}
                            <i className="mini">示例</i>
                          </strong>
                          <span>
                            <i className="dot" style={{ background: ethnic?.color }} />
                            {person.title} · {village?.name}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                </>
              ) : null}
            </AnimatedCapsule>
          ) : null}
        </Dock>
        <VillageDrawer villageId={selectedId} onClose={() => setSelectedId(null)} />
      </AutoFit>
    </>
  );
}
