import { useEffect, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";

const links = [
  { to: "/", label: "非遗传承", end: true, testId: "nav-heritage" },
  { to: "/transform", label: "双创转化", end: false, testId: "nav-transform" },
  { to: "/meiyu", label: "赋能美育", end: false, testId: "nav-meiyu" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.querySelector(".main")?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="app">
      <header className="wordnav">
        <nav aria-label="栏目">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              data-testid={link.testId}
              className={({ isActive }) => (isActive ? "word active" : "word")}
            >
              {link.label}
              <i />
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}
