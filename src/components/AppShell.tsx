import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { FittedHeader } from "../panel/Header";
import { markHeaderSeen } from "../stores";

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const home = pathname === "/";

  useLayoutEffect(() => {
    if (!home) markHeaderSeen();
  }, [home]);

  useEffect(() => {
    if (!home) document.querySelector(".main")?.scrollTo({ top: 0 });
  }, [pathname, home]);

  if (home) return <div className="stage">{children}</div>;

  return (
    <div className="stage sub">
      <FittedHeader />
      <main className="main">{children}</main>
    </div>
  );
}
