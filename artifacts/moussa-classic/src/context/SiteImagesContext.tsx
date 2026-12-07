import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { adminUpdateSiteImage, getSiteImages } from '@/lib/api';
import { DEFAULT_SITE_IMAGES, type SiteImageKey, type SiteImages } from '@/lib/siteImages';

type SiteImagesContextValue = {
  images: SiteImages;
  isLoading: boolean;
  error: string | null;
  replaceImage: (key: SiteImageKey, file: File) => Promise<void>;
  refresh: () => Promise<void>;
};

const SiteImagesContext = createContext<SiteImagesContextValue | null>(null);

export function SiteImagesProvider({ children }: { children: ReactNode }) {
  const [images, setImages] = useState<SiteImages>({ ...DEFAULT_SITE_IMAGES });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      setImages(await getSiteImages());
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load site images.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const replaceImage = useCallback(async (key: SiteImageKey, file: File) => {
    const url = await adminUpdateSiteImage(key, file);
    setImages(current => ({ ...current, [key]: url }));
    setError(null);
  }, []);

  return (
    <SiteImagesContext.Provider value={{ images, isLoading, error, replaceImage, refresh }}>
      {children}
    </SiteImagesContext.Provider>
  );
}

export function useSiteImages() {
  const context = useContext(SiteImagesContext);
  if (!context) throw new Error('useSiteImages must be used within SiteImagesProvider');
  return context;
}
