import { useEffect } from "react";
import { createPortal } from "react-dom";
import { MediaRow } from "./MediaSlot";
import { SampleBadge } from "./Panel";
import {
  countyById,
  danceById,
  ethnicById,
  inheritorById,
  mediaFor,
  villageById,
} from "../lib/catalog";

export function VillageDrawer({
  villageId,
  onClose,
}: {
  villageId: string | null;
  onClose: () => void;
}) {
  const village = villageId ? villageById.get(villageId) : undefined;

  useEffect(() => {
    if (!village) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, village]);

  if (!village) return null;
  const county = countyById.get(village.countyId);
  const ethnic = ethnicById.get(village.ethnicGroupId);
  const dances = village.fieldwork.danceTypeIds.flatMap((id) => {
    const dance = danceById.get(id);
    return dance ? [dance] : [];
  });
  const people = village.fieldwork.inheritorIds.flatMap((id) => {
    const person = inheritorById.get(id);
    return person ? [person] : [];
  });

  return createPortal(
    <aside className="drawer" role="dialog" aria-labelledby="drawer-title" data-testid="village-drawer">
      <header className="drawer-hd">
        <div>
          <p className="drawer-kicker">
            <SampleBadge on={village.sample} />
            <span>{county?.prefecture}</span>
          </p>
          <h2 id="drawer-title">{village.name}</h2>
          <p className="meta">
            {county?.name} · <span style={{ color: ethnic?.color }}>{ethnic?.name}</span>
            {village.featured ? " · 县域重点条目" : ""}
          </p>
        </div>
        <button type="button" className="text-btn" onClick={onClose}>
          关闭
        </button>
      </header>
      <div className="drawer-body">
        <MediaRow ids={village.fieldwork.mediaIds} />
        <div className="drawer-copy">
          <h3>田野笔记</h3>
          <p className="meta">示例日期 {village.fieldwork.visitedAt} · {village.fieldwork.basis}</p>
          <p>{village.fieldwork.notes}</p>
          <p className="meta">
            {village.lng.toFixed(5)}，{village.lat.toFixed(5)}。{village.coordinateNote}
          </p>
          <h3>舞种</h3>
          <ul className="plain-list">
            {dances.map((dance) => (
              <li key={dance.id}>
                <strong>{dance.name}</strong>
                <span>{dance.parentGenre} · {dance.instrument}</span>
              </li>
            ))}
          </ul>
          <h3>传承人</h3>
          {people.length === 0 ? <p className="empty">这条村落还没有挂传承人。</p> : null}
          <ul className="plain-list">
            {people.map((person) => (
              <li key={person.id}>
                <strong>
                  {person.name} <SampleBadge on={person.sample} />
                </strong>
                <span>{person.title}</span>
                <p>{person.bio}</p>
                <MediaRow ids={person.mediaIds} compact />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <span className="sr-only">媒体条目 {mediaFor(village.fieldwork.mediaIds).length}</span>
    </aside>,
    document.body,
  );
}
