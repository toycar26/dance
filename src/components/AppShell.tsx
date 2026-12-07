import { useEffect, useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { site } from "../lib/catalog";

const links = [
  { to: "/", label: "非遗传承", end: true, testId: "nav-heritage" },
  { to: "/transform", label: "双创转化", end: false, testId: "nav-transform" },
  { to: "/meiyu", label: "赋能美育", end: false, testId: "nav-meiyu" },
];

function formatBeijing(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export function AppShell({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(() => formatBeijing(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => setNow(formatBeijing(new Date())), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span>{site.org}</span>
          <strong>{site.name}</strong>
          <em>{site.campaign}</em>
        </div>
        <nav className="nav" aria-label="栏目">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              data-testid={link.testId}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <time className="clock" dateTime={now}>
          <span>北京时间</span>
          {now}
        </time>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}
