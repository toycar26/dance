import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router-dom";
import { gsap } from "gsap";
import styled from "styled-components";
import { HeaderBotBall } from "@/bot/HeaderBotBall";
import { fitScale } from "@/components/AutoFit";
import { useConfigStore, type ToggleKey, type TypeSize } from "@/stores";

const HEADER_HEIGHT = 96;

const TitleWrapper = styled.header`
  position: relative;
  width: 100%;
  height: ${HEADER_HEIGHT}px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: stretch;
  padding: 0 28px;
  z-index: 12;
  pointer-events: none;
  flex: none;
`;

const Brand = styled.div`
  grid-column: 1;
  grid-row: 1;
  justify-self: start;
  align-self: start;
  padding-top: 8px;
  z-index: 1;
  min-width: 0;

  strong {
    display: block;
    font-size: calc(32px * var(--type-scale));
    line-height: 1.05;
    letter-spacing: 6px;
    font-weight: 700;
    background: linear-gradient(to bottom, #ea580c, #ff9100);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 6px 8px rgba(255, 145, 0, 0.28));
  }

  small {
    display: block;
    margin-top: 14px;
    font-size: calc(13px * var(--type-scale));
    line-height: 1.2;
    letter-spacing: 0.04em;
    color: rgba(194, 65, 12, 0.82);
    white-space: nowrap;
  }
`;

const Nav = styled.nav`
  grid-column: 2;
  grid-row: 1;
  z-index: 1;
  position: relative;
  align-self: end;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 36px;
  margin-bottom: 32px;
  padding-bottom: 6px;
  pointer-events: auto;

  a {
    position: relative;
    text-decoration: none;
    color: #c2410c;
    letter-spacing: 0.18em;
    font-size: calc(16px * var(--type-scale));
    opacity: 0.55;
  }

  a.active {
    opacity: 1;
    color: #ea580c;
    font-weight: 700;
  }
`;

const PageLine = styled.i`
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  width: 0;
  border-radius: 2px;
  background: #ff6715;
  box-shadow: 0 0 8px rgba(255, 103, 21, 0.7);
  pointer-events: none;
`;

const Right = styled.div`
  grid-column: 3;
  grid-row: 1;
  justify-self: end;
  align-self: start;
  padding-top: 8px;
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 20px;
  pointer-events: none;
`;

const Tools = styled.div`
  position: relative;
  display: flex;
  gap: 14px;
  pointer-events: auto;
`;

const IconButton = styled.button<{ $active?: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid rgba(234, 88, 12, 0.28);
  background: rgba(255, 255, 255, 0.92);
  color: #c2410c;
  display: grid;
  place-items: center;
  cursor: pointer;

  ${(props) =>
    props.$active &&
    `
      background: linear-gradient(135deg, #ff6715 0%, #ff8c00 100%);
      color: #fff;
      border-color: transparent;
    `}
`;

const Menu = styled.div`
  position: fixed;
  z-index: 280;
  width: 208px;
  padding: 6px;
  border-radius: 14px;
  background: rgba(255, 248, 240, 0.96);
  border: 1px solid rgba(234, 88, 12, 0.28);
  box-shadow: 0 12px 32px rgba(90, 40, 10, 0.16);
  pointer-events: auto;
  font-size: calc(12px * var(--type-scale));
`;

const MenuItem = styled.button<{ $on?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 10px;
  background: ${(props) => (props.$on ? "rgba(234, 88, 12, 0.12)" : "transparent")};
  color: #9a3412;
  padding: 8px 10px;
  cursor: pointer;
  text-align: left;
  font: inherit;

  span {
    flex: 1;
  }

  em {
    font-style: normal;
    font-size: calc(12px * var(--type-scale));
    color: ${(props) => (props.$on ? "#ea580c" : "#b08978")};
  }
`;

const OpacityRow = styled.label`
  display: block;
  margin-top: 4px;
  padding: 8px 10px 6px;
  border-top: 1px solid rgba(234, 88, 12, 0.18);
  color: #9a3412;
  cursor: default;

  span {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  strong {
    flex: 1;
    font-weight: 400;
  }

  em {
    font-style: normal;
    font-size: calc(12px * var(--type-scale));
    color: #ea580c;
  }

  input {
    width: 100%;
    margin-top: 8px;
    accent-color: #ea580c;
    cursor: pointer;
  }
`;

const typeOptions: { id: TypeSize; label: string }[] = [
  { id: "sm", label: "小" },
  { id: "md", label: "中" },
  { id: "lg", label: "大" },
];

const TypeRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-top: 1px solid rgba(234, 88, 12, 0.18);
  color: #9a3412;

  strong {
    flex: 1;
    font-weight: 400;
  }
`;

const TypeChoices = styled.div`
  display: flex;
  padding: 2px;
  border-radius: 999px;
  background: rgba(234, 88, 12, 0.1);
`;

const TypeChoice = styled.button<{ $on: boolean }>`
  border: 0;
  border-radius: 999px;
  padding: 3px 10px;
  background: ${(props) => (props.$on ? "#ea580c" : "transparent")};
  color: ${(props) => (props.$on ? "#fff8f0" : "#9a3412")};
  font: inherit;
  cursor: pointer;
`;

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d={d} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

const settingItems: { key: ToggleKey; label: string; d: string }[] = [
  { key: "cloud", label: "云层", d: "M7 18h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.5A3.5 3.5 0 0 0 7 18z" },
  { key: "rotation", label: "底盘", d: "M12 3l7 4v6c0 4.2-2.8 6.8-7 8-4.2-1.2-7-3.8-7-8V7l7-4z" },
  { key: "heat", label: "热力", d: "M12 3s5 5 5 9a5 5 0 0 1-10 0c0-2 1.2-3.8 2-5 0 1.5 1.2 2.2 2 2.2C10 7 12 3 12 3z" },
  { key: "bar", label: "立柱", d: "M5 19V10M12 19V5M19 19v-7M4 19h16" },
];

function MapTools() {
  const store = useConfigStore();
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 52, right: 28 });
  const box = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const settingsBtn = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const button = settingsBtn.current;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 8, right: Math.max(12, window.innerWidth - rect.right) });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (box.current?.contains(target) || menu.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  const percent = Math.round(store.chatOpacity * 100);

  return (
    <Tools ref={box}>
      <IconButton type="button" aria-label="复位" title="复位" onClick={() => store.bumpView()}>
        <Glyph d="M4.5 12a7.5 7.5 0 0 1 12.7-5.3L19 8.5M19 4.5V8h-3.5M19.5 12a7.5 7.5 0 0 1-12.7 5.3L5 15.5M5 19.5V16h3.5" />
      </IconButton>
      <IconButton type="button" $active={store.mode} aria-label="面板" onClick={() => store.toggle("mode")}>
        <Glyph d="M4 5h16v14H4zM9 5v14" />
      </IconButton>
      <IconButton
        ref={settingsBtn}
        type="button"
        $active={open}
        aria-label="设置"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Glyph d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
      </IconButton>
      {open
        ? createPortal(
            <Menu ref={menu} style={{ top: menuPos.top, right: menuPos.right }}>
              {settingItems.map((item) => (
                <MenuItem key={item.key} type="button" $on={store[item.key]} onClick={() => store.toggle(item.key)}>
                  <Glyph d={item.d} />
                  <span>{item.label}</span>
                  <em>{store[item.key] ? "开" : "关"}</em>
                </MenuItem>
              ))}
              <OpacityRow>
                <span>
                  <Glyph d="M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0zM12 5v14" />
                  <strong>对话栏</strong>
                  <em>{percent}%</em>
                </span>
                <input
                  type="range"
                  min={40}
                  max={100}
                  step={5}
                  value={percent}
                  aria-label="对话栏透明度"
                  onChange={(event) => store.setChatOpacity(Number(event.target.value) / 100)}
                />
              </OpacityRow>
              <TypeRow>
                <strong>字号</strong>
                <TypeChoices role="group" aria-label="字号">
                  {typeOptions.map((item) => (
                    <TypeChoice
                      key={item.id}
                      type="button"
                      $on={store.typeSize === item.id}
                      aria-pressed={store.typeSize === item.id}
                      onClick={() => store.setTypeSize(item.id)}
                    >
                      {item.label}
                    </TypeChoice>
                  ))}
                </TypeChoices>
              </TypeRow>
            </Menu>,
            document.body,
          )
        : null}
    </Tools>
  );
}

function Crest() {
  return (
    <svg viewBox="0 0 1920 96" width="100%" height="100%" preserveAspectRatio="none" overflow="visible" style={{ display: "block" }}>
      <defs>
        <radialGradient id="gx-sweep" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="gx-line-left">
          <circle r="80" fill="url(#gx-sweep)">
            <animateMotion
              dur="3.2s"
              path="M0,78 L620,78 L670,90 L960,90"
              rotate="auto"
              repeatCount="indefinite"
            />
          </circle>
        </mask>
        <mask id="gx-line-right">
          <circle r="80" fill="url(#gx-sweep)">
            <animateMotion
              dur="3.2s"
              path="M1920,78 L1300,78 L1250,90 L960,90"
              rotate="auto"
              repeatCount="indefinite"
            />
          </circle>
        </mask>
      </defs>
      <path d="M0,0 L1920,0 L1920,78 L1300,78 L1250,90 L670,90 L620,78 L0,78 Z" fill="#fff5e8" />
      <path
        d="M0,78 L620,78 L670,90 L1250,90 L1300,78 L1920,78"
        fill="none"
        stroke="#ea580c"
        strokeWidth="1"
      />
      <path
        d="M0,78 L620,78 L670,90 L960,90"
        fill="none"
        stroke="#ff6715"
        strokeWidth="4"
        mask="url(#gx-line-left)"
      />
      <path
        d="M1920,78 L1300,78 L1250,90 L960,90"
        fill="none"
        stroke="#ff6715"
        strokeWidth="4"
        mask="url(#gx-line-right)"
      />
    </svg>
  );
}

const Bg = styled.div`
  grid-column: 1 / -1;
  grid-row: 1;
  position: relative;
  height: 100%;
  z-index: 0;
`;

const links = [
  { to: "/", label: "非遗传承", end: true, testId: "nav-heritage" },
  { to: "/transform", label: "双创转化", end: false, testId: "nav-transform" },
  { to: "/meiyu", label: "赋能美育", end: false, testId: "nav-meiyu" },
];

let lastUnderline: { x: number; width: number } | null = null;

function NavBar() {
  const location = useLocation();
  const nav = useRef<HTMLElement>(null);
  const line = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = nav.current;
    const mark = line.current;
    if (!root || !mark) return;
    const active = root.querySelector<HTMLElement>("a.active");
    if (!active) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = { x: active.offsetLeft + 8, width: Math.max(18, active.offsetWidth - 16) };
    const from = lastUnderline;
    queueMicrotask(() => {
      lastUnderline = next;
    });
    if (!from || reduce) gsap.set(mark, { ...next, autoAlpha: 1 });
    else {
      gsap.fromTo(
        mark,
        { x: from.x, width: from.width, autoAlpha: 1 },
        { ...next, duration: 0.48, ease: "back.out(1.7)", overwrite: "auto" },
      );
    }
  }, [location.pathname]);

  return (
    <Nav ref={nav} aria-label="栏目">
      {links.map((link) => (
        <NavLink key={link.to} to={link.to} end={link.end} data-testid={link.testId}>
          {link.label}
        </NavLink>
      ))}
      <PageLine ref={line} aria-hidden="true" />
    </Nav>
  );
}

export default function Header({
  tools,
  ...props
}: { tools?: boolean } & ComponentProps<typeof TitleWrapper>) {
  return (
    <TitleWrapper {...props}>
      <Bg>
        <Crest />
      </Bg>
      <Brand>
        <strong>鼓舞潇湘</strong>
        <small>湖南非遗传统舞蹈“两创赋美”校园实践工作坊</small>
      </Brand>
      <NavBar />
      <Right>
        <HeaderBotBall />
        {tools ? <MapTools /> : null}
      </Right>
    </TitleWrapper>
  );
}

const FitFrame = styled.div`
  position: relative;
  width: 100%;
  flex: none;
  min-width: 0;
  pointer-events: none;
`;

function useFitScale() {
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const apply = () => setScale(fitScale());
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  return scale;
}

export function FittedHeader() {
  const scale = useFitScale();
  return (
    <FitFrame style={{ height: HEADER_HEIGHT * scale }}>
      <Header
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: scale === 1 ? "100%" : `calc(100% / ${scale})`,
          transform: scale === 1 ? undefined : `scale(${scale})`,
          transformOrigin: "0 0",
        }}
      />
    </FitFrame>
  );
}
