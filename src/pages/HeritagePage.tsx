import { useEffect, useMemo, useState } from "react";
import { HunanMap, type MapVillage } from "../components/HunanMap";
import { Panel, SampleBadge } from "../components/Panel";
import { StatStrip } from "../components/StatStrip";
import { VillageDrawer } from "../components/VillageDrawer";
import {
  counties,
  countyById,
  danceTypes,
  ethnicById,
  ethnicGroups,
  inheritors,
  keyCountyNames,
  publishedStats,
  selectionBasis,
  site,
  villages,
} from "../lib/catalog";

export function HeritagePage() {
  const [ethnicId, setEthnicId] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const needle = query.trim();

  useEffect(() => {
    document.title = "非遗传承 · 鼓舞潇湘";
  }, []);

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

  const activeIds = useMemo(() => new Set(filtered.map((village) => village.id)), [filtered]);

  const mapVillages = useMemo<MapVillage[]>(
    () =>
      villages.map((village) => ({
        id: village.id,
        name: village.name,
        lng: village.lng,
        lat: village.lat,
        color: ethnicById.get(village.ethnicGroupId)?.color ?? "#7ad7ff",
        countyName: countyById.get(village.countyId)?.name ?? "",
        ethnicName: ethnicById.get(village.ethnicGroupId)?.name ?? "",
        featured: village.featured,
        active: activeIds.has(village.id),
      })),
    [activeIds],
  );

  const litCountyNames = useMemo(
    () => counties.filter((county) => filtered.some((village) => village.countyId === county.id)).map((county) => county.mapName),
    [filtered],
  );

  const visibleDances = danceTypes.filter((dance) => ethnicId === "all" || dance.ethnicGroupId === ethnicId);
  const visiblePeople = inheritors.filter((person) => ethnicId === "all" || person.ethnicGroupId === ethnicId);

  useEffect(() => {
    if (!selectedId) return;
    document.getElementById(`village-${selectedId}`)?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <div className="heritage">
      <h1 className="sr-only">非遗传承</h1>
      <div className="heritage-left">
        <Panel title={selectionBasis.title} extra={<SampleBadge on={selectionBasis.sample} />}>
          <div className="criteria">
            {selectionBasis.criteria.map((item) => (
              <article key={item.title}>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          {selectionBasis.paragraphs.map((paragraph) => (
            <p key={paragraph} className="copy">
              {paragraph}
            </p>
          ))}
        </Panel>
        <Panel
          title="古村落名录"
          extra={
            <span>
              {filtered.length} / {villages.length}
            </span>
          }
        >
          <div className="filters">
            <div className="chips" role="group" aria-label="族群筛选">
              <button
                type="button"
                className="chip"
                aria-pressed={ethnicId === "all"}
                data-testid="ethnic-all"
                onClick={() => setEthnicId("all")}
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
                  onClick={() => setEthnicId(group.id)}
                >
                  <i className="dot" style={{ background: group.color }} />
                  {group.name}
                </button>
              ))}
            </div>
            <input
              className="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索村落、县域"
              aria-label="搜索村落"
            />
          </div>
          <div className="village-list" data-testid="village-list">
            {counties.map((county) => {
              const rows = filtered.filter((village) => village.countyId === county.id);
              if (!rows.length) return null;
              return (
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
              );
            })}
            {filtered.length === 0 ? <p className="empty">没有符合条件的村落。</p> : null}
          </div>
        </Panel>
      </div>
      <div className="heritage-stats">
        <div className="mark">
          <strong>{site.name}</strong>
          <em>{site.campaign}</em>
        </div>
        <StatStrip items={publishedStats.heritage} />
      </div>
      <Panel
        className="heritage-map map-panel"
        title="湖南田野点位"
        extra={
          <button type="button" className="text-btn" onClick={() => setResetToken((value) => value + 1)}>
            复位
          </button>
        }
      >
        <div className="map-legend" aria-hidden="true">
          {ethnicGroups.map((group) => (
            <span key={group.id}>
              <i className="dot" style={{ background: group.color }} />
              {group.name}
            </span>
          ))}
          <span className="legend-note">县界立起，光从侧面来。亮的是当前筛选里的重点县域。</span>
        </div>
        <HunanMap
          villages={mapVillages}
          keyCountyNames={keyCountyNames}
          litCountyNames={litCountyNames}
          selectedId={selectedId}
          onSelect={setSelectedId}
          resetToken={resetToken}
        />
        <p className="map-status" data-testid="map-status">
          地图点亮 {filtered.length} 座{ethnicId === "all" && !needle ? "" : "，其余变暗"} · 名录 {filtered.length} 座
        </p>
        <p className="map-credit">底图为湖南省县级区划，来源 DataV GeoAtlas，已做简化。点位是县域内示例坐标。</p>
      </Panel>
      <div className="heritage-right">
        <Panel
          title="核心舞种"
          extra={
            <span>
              {visibleDances.length} / {danceTypes.length}
            </span>
          }
        >
          <ul className="side-list">
            {visibleDances.map((dance) => {
              const ethnic = ethnicById.get(dance.ethnicGroupId);
              const countyNames = dance.countyIds.map((id) => countyById.get(id)?.name ?? id).join("、");
              return (
                <li key={dance.id}>
                  <strong>{dance.name}</strong>
                  <span>
                    <i className="dot" style={{ background: ethnic?.color }} />
                    {ethnic?.name} · {dance.parentGenre} · {countyNames}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="传承人" extra={<span>台账 {visiblePeople.length}</span>}>
          <p className="panel-note">公布口径 200+。下面是已录入的示例人物，不是在册名录。</p>
          <ul className="side-list">
            {visiblePeople.map((person) => {
              const ethnic = ethnicById.get(person.ethnicGroupId);
              const village = villages.find((item) => item.id === person.villageId);
              return (
                <li key={person.id}>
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
        </Panel>
      </div>
      <VillageDrawer villageId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
