import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { BotRoot } from "./bot/BotRoot";
import { AppShell } from "./components/AppShell";
import { HeritagePage } from "./pages/HeritagePage";
import { MeiyuPage } from "./pages/MeiyuPage";
import { TransformPage } from "./pages/TransformPage";
import { useConfigStore } from "./stores";

export function App() {
  const typeSize = useConfigStore((s) => s.typeSize);

  useEffect(() => {
    document.documentElement.dataset.typeSize = typeSize;
  }, [typeSize]);

  return (
    <BrowserRouter>
      <BotRoot>
        <AppShell>
          <Routes>
            <Route path="/" element={<HeritagePage />} />
            <Route path="/transform" element={<TransformPage />} />
            <Route path="/meiyu" element={<MeiyuPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BotRoot>
    </BrowserRouter>
  );
}
