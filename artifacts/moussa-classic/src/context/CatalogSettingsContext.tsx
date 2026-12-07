import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { adminSaveCatalogSettings, getCatalogSettings, type CatalogSettings } from "@/lib/api";

type CatalogSettingsContextValue = {
  settings: CatalogSettings | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<CatalogSettings>;
  save: (settings: CatalogSettings) => Promise<CatalogSettings>;
};

const CatalogSettingsContext = createContext<CatalogSettingsContextValue | null>(null);

export function CatalogSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<CatalogSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const value = await getCatalogSettings();
      setSettings(value);
      return value;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not load catalog settings.";
      setError(message);
      throw cause;
    } finally {
      setLoading(false);
    }
  }, []);

  const save = useCallback(async (value: CatalogSettings) => {
    setError("");
    try {
      const stored = await adminSaveCatalogSettings(value);
      setSettings(stored);
      return stored;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not save catalog settings.";
      setError(message);
      throw cause;
    }
  }, []);

  useEffect(() => {
    void refresh().catch(() => undefined);
  }, [refresh]);

  return (
    <CatalogSettingsContext.Provider value={{ settings, loading, error, refresh, save }}>
      {children}
    </CatalogSettingsContext.Provider>
  );
}

export function useCatalogSettings() {
  const context = useContext(CatalogSettingsContext);
  if (!context) throw new Error("useCatalogSettings must be used within CatalogSettingsProvider");
  return context;
}
