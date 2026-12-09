import { Link } from "react-router-dom";
import { ledger } from "../lib/catalog";
import type { PublishedStat } from "../types";

function ledgerLine(item: PublishedStat) {
  if (!item.ledgerKey) return "公布口径";
  const live = ledger[item.ledgerKey];
  const publishedNumber = /^\d+$/.test(item.value) ? Number(item.value) : null;
  if (publishedNumber !== null && publishedNumber === live) {
    return `台账 ${live} · 与公布口径一致`;
  }
  return `台账已录入 ${live}`;
}

export function StatStrip({ items }: { items: PublishedStat[] }) {
  return (
    <div className="stats">
      {items.map((item) => {
        const body = (
          <>
            <strong>{item.value}</strong>
            <span>{item.unit}</span>
            <small>
              {ledgerLine(item)}
              {item.href ? " · 进入" : ""}
            </small>
          </>
        );
        if (item.href) {
          return (
            <Link key={item.id} className="stat stat-link" to={item.href} data-testid={`stat-${item.id}`}>
              {body}
            </Link>
          );
        }
        return (
          <div key={item.id} className="stat" data-testid={`stat-${item.id}`}>
            {body}
          </div>
        );
      })}
    </div>
  );
}
