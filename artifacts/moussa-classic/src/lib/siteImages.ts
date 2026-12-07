const base = import.meta.env.BASE_URL ?? '/';
const brandAsset = (filename: string) => `${base}brand/${filename}`;
const collectionAsset = (filename: string) => `${base}collections/${filename}`;

export const DEFAULT_SITE_IMAGES = {
  hero1: brandAsset('moussa-hero-suit.jpg'),
  hero2: brandAsset('moussa-heritage.jpg'),
  hero3: brandAsset('moussa-hero.webp'),
  story: brandAsset('moussa-heritage.jpg'),
  collectionSuits: collectionAsset('moussa-suits.jpg'),
  collectionOuterwear: collectionAsset('moussa-outerwear.jpg'),
  collectionShirts: collectionAsset('moussa-shirts.jpg'),
  collectionAccessories: collectionAsset('moussa-accessories.jpg'),
} as const;

export type SiteImageKey = keyof typeof DEFAULT_SITE_IMAGES;
export type SiteImages = Record<SiteImageKey, string>;

export function mergeSiteImages(value: unknown): SiteImages {
  const stored = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  return Object.fromEntries(
    Object.entries(DEFAULT_SITE_IMAGES).map(([key, fallback]) => [
      key,
      typeof stored[key] === 'string' && stored[key].trim() ? stored[key] : fallback,
    ]),
  ) as SiteImages;
}
