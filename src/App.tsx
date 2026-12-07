import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { HeritagePage } from "./pages/HeritagePage";
import { MeiyuPage } from "./pages/MeiyuPage";
import { TransformPage } from "./pages/TransformPage";

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<HeritagePage />} />
          <Route path="/transform" element={<TransformPage />} />
          <Route path="/meiyu" element={<MeiyuPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
