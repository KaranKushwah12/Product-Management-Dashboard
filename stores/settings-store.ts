"use client"

import { create } from "zustand"
import type { AppSettings, TableDensity, ThemeMode } from "@/types"
import { STORAGE_KEYS } from "@/config/constants"

const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  density: "comfortable",
  pageSize: 10,
  sidebarDefaultExpanded: true,
}

function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS)
    if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS
}

function saveSettings(settings: AppSettings) {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
  }
}

interface SettingsState extends AppSettings {
  setTheme: (theme: ThemeMode) => void
  setDensity: (density: TableDensity) => void
  setPageSize: (size: number) => void
  setSidebarDefault: (expanded: boolean) => void
  hydrate: () => void
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  setTheme: (theme) => {
    set({ theme })
    saveSettings({ ...get(), theme })
  },
  setDensity: (density) => {
    set({ density })
    saveSettings({ ...get(), density })
  },
  setPageSize: (pageSize) => {
    set({ pageSize })
    saveSettings({ ...get(), pageSize })
  },
  setSidebarDefault: (sidebarDefaultExpanded) => {
    set({ sidebarDefaultExpanded })
    saveSettings({ ...get(), sidebarDefaultExpanded })
  },
  hydrate: () => {
    const settings = loadSettings()
    set(settings)
  },
}))
