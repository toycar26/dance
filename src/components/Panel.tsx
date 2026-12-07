import type { ReactNode } from "react";

export function Panel({
  title,
  extra,
  children,
  className = "",
}: {
  title: string;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`region ${className}`.trim()}>
      <header className="region-hd">
        <h2>{title}</h2>
        {extra ? <div className="region-extra">{extra}</div> : null}
      </header>
      <div className="region-bd">{children}</div>
    </section>
  );
}

export function SampleBadge({ on = true }: { on?: boolean }) {
  if (!on) return null;
  return <span className="badge">示例</span>;
}
