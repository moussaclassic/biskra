import { auth } from "./firebase";
import { DEFAULT_SITE_IMAGES, mergeSiteImages, type SiteImageKey, type SiteImages } from "./siteImages";

export interface Product {
  id: string;
  name: string;
  price: string;
  description?: string;
  category: string;
  image_url?: string;
  images?: string[];
  sizes?: string[];
  colors?: string[];
  created_at?: string;
}

export interface Order {
  id: string;
  order_number?: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  wilaya: string;
  commune: string;
  items: unknown;
  total: string;
  status: string;
  created_at: string;
}

export interface AdminOverview {
  productCount: number;
  orderCount: number;
  statusCounts: Record<"pending" | "confirmed" | "shipped" | "delivered" | "cancelled", number>;
  deliveredSales: number;
  activeOrderValue: number;
  recentOrders: Order[];
}

export interface CatalogCategory {
  id: string;
  labelAr: string;
  labelFr: string;
  sizes: string[];
}

export interface CatalogColor {
  id: string;
  labelAr: string;
  labelFr: string;
  hex: string;
}

export interface CatalogSettings {
  categories: CatalogCategory[];
  colors: CatalogColor[];
}

/** GitHub Pages build: catalog comes from bundled JSON files and orders are sent manually. */
export const IS_STATIC_STORE = import.meta.env.VITE_STATIC_STORE === "true";

async function staticData<T>(file: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${file}`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Could not load store data (${response.status}).`);
  return response.json() as Promise<T>;
}

const configuredApiBase = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");
const API_PREFIX = configuredApiBase ? `${configuredApiBase}/api` : "/api";

export function getImageUrl(imageUrl?: string | null): string | null {
  return imageUrl || null;
}

export function formatPrice(price: string | number): string {
  return Math.round(parseFloat(String(price))).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null) as { error?: unknown } | T | null;
  if (!response.ok) {
    const message = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
      ? payload.error
      : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return payload as T;
}

async function publicRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  return readResponse<T>(await fetch(`${API_PREFIX}${endpoint}`, options));
}

export async function adminFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const user = auth?.currentUser;
  if (!user) throw new Error("Sign in to the admin dashboard before saving changes.");
  const token = await user.getIdToken();
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${API_PREFIX}${endpoint}`, { ...options, headers });
}

async function adminRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  return readResponse<T>(await adminFetch(endpoint, options));
}

// Unsigned presets are public; restrict formats, size, and destination in Cloudinary.
const CLOUDINARY_CLOUD_NAME = "i98etked";
const CLOUDINARY_UNSIGNED_UPLOAD_PRESET = "mousssa";

async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
    throw new Error("Choose an image file smaller than 10 MB.");
  }
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UNSIGNED_UPLOAD_PRESET);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/image/upload`, {
    method: "POST",
    body: formData,
  });
  const result = await response.json().catch(() => null) as { secure_url?: string; error?: { message?: string } } | null;
  if (!response.ok || !result?.secure_url) {
    throw new Error(result?.error?.message || "Image upload failed.");
  }
  return result.secure_url;
}

export async function getProducts(category = "all"): Promise<Product[]> {
  if (IS_STATIC_STORE) {
    const products = await staticData<Product[]>("products.json");
    return category === "all" ? products : products.filter(product => product.category === category);
  }
  const query = category === "all" ? "" : `?category=${encodeURIComponent(category)}`;
  return publicRequest<Product[]>(`/products${query}`);
}

export async function getProduct(id: string): Promise<Product> {
  if (IS_STATIC_STORE) {
    const product = (await staticData<Product[]>("products.json")).find(item => item.id === id);
    if (!product) throw new Error("Product not found.");
    return product;
  }
  return publicRequest<Product>(`/products/${encodeURIComponent(id)}`);
}

export async function getCatalogSettings(): Promise<CatalogSettings> {
  if (IS_STATIC_STORE) return staticData<CatalogSettings>("catalog-settings.json");
  return publicRequest<CatalogSettings>("/catalog-settings");
}

export async function adminSaveCatalogSettings(settings: CatalogSettings): Promise<CatalogSettings> {
  return adminRequest<CatalogSettings>("/catalog-settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

export async function getSiteImages(): Promise<SiteImages> {
  const stored = IS_STATIC_STORE
    ? await staticData<Partial<SiteImages>>("site-images.json")
    : await publicRequest<Partial<SiteImages>>("/site-images");
  return mergeSiteImages(stored ?? DEFAULT_SITE_IMAGES);
}

export async function adminUpdateSiteImage(key: SiteImageKey, file: File): Promise<string> {
  const url = await uploadImage(file);
  const result = await adminRequest<{ url: string }>(`/site-images/${encodeURIComponent(key)}`, {
    method: "PUT",
    body: JSON.stringify({ url }),
  });
  return result.url;
}

type ProductInput = {
  name: string;
  price: string;
  description: string;
  category: string;
  sizes: string[];
  colors: string[];
};

export async function adminCreateProduct(data: ProductInput, imageFiles: File[]): Promise<Product> {
  const images = await Promise.all(imageFiles.map(file => uploadImage(file)));
  return adminRequest<Product>("/products", {
    method: "POST",
    body: JSON.stringify({ ...data, image_url: images[0] ?? "", images }),
  });
}

export async function adminUpdateProduct(
  id: string,
  data: ProductInput,
  newImageFiles: File[],
  keepUrls: string[],
): Promise<Product> {
  const newUrls = await Promise.all(newImageFiles.map(file => uploadImage(file)));
  const images = [...keepUrls, ...newUrls];
  return adminRequest<Product>(`/products/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ ...data, image_url: images[0] ?? "", images }),
  });
}

export async function adminDeleteProduct(id: string): Promise<void> {
  await adminRequest<{ success: boolean }>(`/products/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function getOrders(): Promise<Order[]> {
  return adminRequest<Order[]>("/orders");
}

export async function getAdminOverview(): Promise<AdminOverview> {
  return adminRequest<AdminOverview>("/admin/overview");
}

export async function adminUpdateOrderStatus(id: string, status: string): Promise<Order> {
  return adminRequest<Order>(`/orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function placeOrder(orderData: {
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  wilaya: string;
  commune: string;
  items: Array<{ product_id: string; name: string; price: string; size: string; color?: string; qty: number }>;
  total: number;
}): Promise<{ orderNumber: string; notificationSent?: boolean }> {
  if (IS_STATIC_STORE) {
    const stamp = Date.now().toString(36).toUpperCase();
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    return { orderNumber: `MC-${stamp}-${suffix}` };
  }
  const result = await publicRequest<{ orderNumber: string; notificationSent?: boolean }>("/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(orderData),
  });
  return result;
}
