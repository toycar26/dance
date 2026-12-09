import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type ToggleKey = "cloud" | "bar" | "rotation" | "heat" | "mode";
export type TypeSize = "sm" | "md" | "lg";

export let headerSeen = false;

export function markHeaderSeen() {
  headerSeen = true;
}

interface ConfigStore {
  mapPlayComplete: boolean;
  assetsReady: boolean;
  cloud: boolean;
  bar: boolean;
  rotation: boolean;
  heat: boolean;
  mode: boolean;
  chatOpacity: number;
  typeSize: TypeSize;
  viewEpoch: number;
  toggle: (key: ToggleKey) => void;
  setChatOpacity: (value: number) => void;
  setTypeSize: (size: TypeSize) => void;
  bumpView: () => void;
  reset: () => void;
}

export const useConfigStore = create<ConfigStore>()(
  subscribeWithSelector((set, _, store) => ({
    mapPlayComplete: false,
    assetsReady: false,
    cloud: false,
    bar: true,
    rotation: true,
    heat: false,
    mode: true,
    chatOpacity: 1,
    typeSize: "md",
    viewEpoch: 0,
    toggle: (key) => set((s) => ({ [key]: !s[key] })),
    setChatOpacity: (value) => set({ chatOpacity: Math.min(1, Math.max(0.4, value)) }),
    setTypeSize: (size) => set({ typeSize: size }),
    bumpView: () => set((s) => ({ viewEpoch: s.viewEpoch + 1 })),
    reset: () => set(store.getInitialState()),
  })),
);
