/**
 * From Uiverse.io by Sourcesketch - https://uiverse.io/Sourcesketch/giant-owl-78
 * MIT License, Copyright (c) Sourcesketch
 */
import type { ShowWork } from "./sessions";

export function WorkStack({
  works,
  activeId,
  onOpen,
  bindFrame,
}: {
  works: ShowWork[];
  activeId: string | null;
  onOpen: (id: string) => void;
  bindFrame: (id: string, node: HTMLElement | null) => void;
}) {
  return (
    <div className="owl-stack">
      {works.map((work) => (
        <div
          key={work.id}
          className={`owl-card ${activeId === work.id ? "is-source" : ""}`}
          ref={(node) => bindFrame(work.id, node)}
        >
          <div className="owl-title">{work.title}</div>
          <div className="owl-photo">
            {work.cover ? <img src={work.cover} alt="" /> : null}
          </div>
          <button type="button" className="owl-btn" onClick={() => onOpen(work.id)}>
            了解更多
          </button>
          <div className="owl-bar">
            <div className="owl-emptybar" />
            <div className="owl-filledbar" />
          </div>
        </div>
      ))}
    </div>
  );
}
