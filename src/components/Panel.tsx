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
    <section className={`panel ${className}`.trim()}>
      <i className="corner c1" />
      <i className="corner c2" />
      <i className="corner c3" />
      <i className="corner c4" />
      <header className="panel-hd">
        <h2>{title}</h2>
        {extra ? <div className="panel-extra">{extra}</div> : null}
      </header>
      <div className="panel-bd">{children}</div>
    </section>
  );
}

export function SampleBadge({ on = true }: { on?: boolean }) {
  if (!on) return null;
  return <span className="badge">示例</span>;
}
