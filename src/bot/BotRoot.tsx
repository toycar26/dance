import { createContext, useContext, useState, type ReactNode } from "react";
import { ChatPanel } from "./ChatPanel";
import "./chat.css";

type BotApi = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const BotContext = createContext<BotApi | null>(null);

export function useBot() {
  const ctx = useContext(BotContext);
  if (!ctx) throw new Error("HeaderBotBall 需要放在 BotRoot 内");
  return ctx;
}

export function BotRoot({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <BotContext.Provider value={{ open, setOpen }}>
      {children}
      <ChatPanel open={open} onToggle={setOpen} />
    </BotContext.Provider>
  );
}
