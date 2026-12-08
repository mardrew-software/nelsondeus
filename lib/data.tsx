import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchSiteData } from "./hygraph";
import type { SiteData } from "./types";

interface DataContextValue {
  data: SiteData;
  loading: boolean;
  error: Error | null;
}

const DataContext = createContext<DataContextValue>({
  data: { items: [], abouts: [] },
  loading: true,
  error: null,
});

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>({ items: [], abouts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchSiteData()
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DataContext.Provider value={{ data, loading, error }}>
      {children}
    </DataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(DataContext);
}
