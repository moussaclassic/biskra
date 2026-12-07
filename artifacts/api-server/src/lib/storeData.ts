import { randomUUID } from "node:crypto";
import { objectFrom, readBin, recordsFrom, writeBin } from "./jsonbin.js";

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export const SITE_IMAGE_KEYS = [
  "hero1",
  "hero2",
  "hero3",
  "story",
  "collectionSuits",
  "collectionOuterwear",
  "collectionShirts",
  "collectionAccessories",
] as const;

export type CatalogCategory = {
  id: string;
  labelAr: string;
  labelFr: string;
  sizes: string[];
};

export type CatalogColor = {
  id: string;
  labelAr: string;
  labelFr: string;
  hex: string;
};

export type CatalogSettings = {
  categories: CatalogCategory[];
  colors: CatalogColor[];
};

export const DEFAULT_CATALOG_SETTINGS: CatalogSettings = {
  categories: [
    { id: "suits", labelAr: "بدلات", labelFr: "Costumes", sizes: ["44", "46", "48", "50", "52", "54", "56", "58", "60", "62", "64", "66"] },
    { id: "outerwear", labelAr: "ملابس خارجية", labelFr: "Manteaux", sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "44", "46", "48", "50", "52", "54", "56", "58", "60", "62", "64", "66"] },
    { id: "shirts", labelAr: "قمصان", labelFr: "Chemises", sizes: ["XS", "S", "M", "L", "XL", "XXL"] },
    { id: "accessories", labelAr: "إكسسوارات", labelFr: "Accessoires", sizes: ["One size", "Adjustable"] },
  ],
  colors: [
    { id: "black", labelAr: "أسود", labelFr: "Noir", hex: "#1a1a1a" },
    { id: "dark-brown", labelAr: "بني غامق", labelFr: "Marron foncé", hex: "#2C1503" },
    { id: "chocolate", labelAr: "شوكولاتة", labelFr: "Chocolat", hex: "#3C1810" },
    { id: "oxblood", labelAr: "أحمر داكن", labelFr: "Rouge profond", hex: "#4A1C24" },
    { id: "burgundy", labelAr: "عنابي", labelFr: "Bordeaux", hex: "#722F37" },
    { id: "brown", labelAr: "بني", labelFr: "Marron", hex: "#7B4B2A" },
    { id: "chestnut", labelAr: "كستنائي", labelFr: "Châtaigne", hex: "#954535" },
    { id: "cognac", labelAr: "كونياك", labelFr: "Cognac", hex: "#B5651D" },
    { id: "caramel", labelAr: "كراميل", labelFr: "Caramel", hex: "#C49A6C" },
    { id: "tan", labelAr: "قمحي", labelFr: "Fauve", hex: "#D2B48C" },
    { id: "beige", labelAr: "بيج", labelFr: "Beige", hex: "#C4A882" },
    { id: "taupe", labelAr: "رمادي بني", labelFr: "Taupe", hex: "#B09A8C" },
    { id: "cream", labelAr: "كريمي", labelFr: "Crème", hex: "#F5E6C8" },
    { id: "white", labelAr: "أبيض", labelFr: "Blanc", hex: "#F5F5F0" },
    { id: "gray", labelAr: "رمادي", labelFr: "Gris", hex: "#808080" },
    { id: "olive", labelAr: "زيتي", labelFr: "Olive", hex: "#6B7A3C" },
    { id: "forest", labelAr: "أخضر داكن", labelFr: "Vert foncé", hex: "#2C3E35" },
    { id: "navy", labelAr: "كحلي", labelFr: "Bleu marine", hex: "#1E3A5F" },
    { id: "blue", labelAr: "أزرق", labelFr: "Bleu", hex: "#2563EB" },
    { id: "charcoal", labelAr: "فحمي", labelFr: "Anthracite", hex: "#34383B" },
    { id: "slate", labelAr: "أردوازي", labelFr: "Ardoise", hex: "#657481" },
    { id: "stone", labelAr: "حجري", labelFr: "Pierre", hex: "#A8A39A" },
    { id: "silver", labelAr: "فضي", labelFr: "Argent", hex: "#BFC3C5" },
    { id: "camel", labelAr: "جملي", labelFr: "Camel", hex: "#C19A6B" },
    { id: "rust", labelAr: "صدئي", labelFr: "Rouille", hex: "#9E4A31" },
    { id: "sage", labelAr: "أخضر مريمي", labelFr: "Vert sauge", hex: "#9AAB91" },
    { id: "teal", labelAr: "أزرق مخضر", labelFr: "Bleu canard", hex: "#2F6F6B" },
    { id: "emerald", labelAr: "زمردي", labelFr: "Émeraude", hex: "#0D6249" },
    { id: "sky", labelAr: "سماوي", labelFr: "Bleu ciel", hex: "#87B5D3" },
    { id: "denim", labelAr: "دنيم", labelFr: "Denim", hex: "#37628D" },
    { id: "indigo", labelAr: "نيلي داكن", labelFr: "Indigo", hex: "#433A77" },
    { id: "rose", labelAr: "وردي معتق", labelFr: "Vieux rose", hex: "#C9828E" },
    { id: "dusty-pink", labelAr: "وردي غباري", labelFr: "Rose poudré", hex: "#C7A5A9" },
    { id: "purple", labelAr: "أرجواني", labelFr: "Violet", hex: "#6E4676" },
    { id: "gold", labelAr: "ذهبي", labelFr: "Doré", hex: "#B5975A" },
  ],
};

const STANDARD_CATEGORY_SIZES = new Map(
  DEFAULT_CATALOG_SETTINGS.categories.map(category => [category.id, category.sizes]),
);

export type ProductRecord = {
  id: string;
  name: string;
  price: string;
  description: string;
  category: string;
  image_url: string;
  images: string[];
  sizes: string[];
  colors: string[];
  created_at: string;
  updated_at?: string;
};

export type OrderRecord = {
  id: string;
  order_number: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  wilaya: string;
  commune: string;
  items: Array<{ product_id: string; name: string; price: string; size: string; color?: string; qty: number }>;
  total: string;
  status: typeof ORDER_STATUSES[number];
  created_at: string;
};

export class StoreInputError extends Error {}
export class StoreNotFoundError extends Error {}

const writeTails = new Map<string, Promise<void>>();

async function withWriteLock<T>(kind: "products" | "orders" | "site content", operation: () => Promise<T>): Promise<T> {
  const previous = writeTails.get(kind) ?? Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>(resolve => { release = resolve; });
  const tail = previous.then(() => current);
  writeTails.set(kind, tail);
  await previous;
  try {
    return await operation();
  } finally {
    release();
    if (writeTails.get(kind) === tail) writeTails.delete(kind);
  }
}

function rootRecord(value: unknown, field: string) {
  if (value === null || value === undefined) return { [field]: [] as unknown[] };
  objectFrom(value, field);
  return value as Record<string, unknown>;
}

function requiredString(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
    throw new StoreInputError(`${field} is required and must be no longer than ${maxLength} characters.`);
  }
  return value.trim();
}

function stringList(value: unknown, field: string, maxItems: number): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > maxItems || value.some(item => typeof item !== "string" || item.length > 100)) {
    throw new StoreInputError(`${field} must be a list of at most ${maxItems} text values.`);
  }
  return value.map(item => item.trim()).filter(Boolean);
}

function catalogId(value: unknown, field: string): string {
  const id = requiredString(value, field, 40);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    throw new StoreInputError(`${field} must use lowercase letters, numbers, and hyphens.`);
  }
  return id;
}

function uniqueIds(items: Array<{ id: string }>, field: string) {
  const ids = items.map(item => item.id);
  if (new Set(ids).size !== ids.length) throw new StoreInputError(`${field} contains duplicate IDs.`);
}

function validateCatalogSettings(input: unknown): CatalogSettings {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new StoreInputError("Catalog settings must be an object.");
  }
  const body = input as Record<string, unknown>;
  if (!Array.isArray(body.categories) || body.categories.length < DEFAULT_CATALOG_SETTINGS.categories.length || body.categories.length > 100) {
    throw new StoreInputError("Catalog must include the four standard categories and no more than 100 categories.");
  }
  if (!Array.isArray(body.colors) || body.colors.length < DEFAULT_CATALOG_SETTINGS.colors.length || body.colors.length > 150) {
    throw new StoreInputError("Catalog must include the standard colors and no more than 150 colors.");
  }
  const categories = body.categories.map((entry): CatalogCategory => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new StoreInputError("A catalog category is invalid.");
    const value = entry as Record<string, unknown>;
    const id = catalogId(value.id, "Category ID");
    const submittedSizes = stringList(value.sizes, "Category sizes", 80);
    const sizes = STANDARD_CATEGORY_SIZES.get(id) ?? submittedSizes;
    if (sizes.length === 0) throw new StoreInputError("Each category must have at least one size.");
    return {
      id,
      labelAr: requiredString(value.labelAr, "Arabic category name", 60),
      labelFr: requiredString(value.labelFr, "French category name", 60),
      sizes,
    };
  });
  const colors = body.colors.map((entry): CatalogColor => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new StoreInputError("A catalog color is invalid.");
    const value = entry as Record<string, unknown>;
    const hex = requiredString(value.hex, "Color value", 7);
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) throw new StoreInputError("Colors must use a six-digit hexadecimal value.");
    return {
      id: catalogId(value.id, "Color ID"),
      labelAr: requiredString(value.labelAr, "Arabic color name", 60),
      labelFr: requiredString(value.labelFr, "French color name", 60),
      hex: hex.toUpperCase(),
    };
  });
  uniqueIds(categories, "Categories");
  uniqueIds(colors, "Colors");
  for (const category of DEFAULT_CATALOG_SETTINGS.categories) {
    if (!categories.some(item => item.id === category.id)) throw new StoreInputError(`The standard category ${category.id} cannot be removed.`);
  }
  for (const color of DEFAULT_CATALOG_SETTINGS.colors) {
    if (!colors.some(item => item.id === color.id)) throw new StoreInputError(`The standard color ${color.id} cannot be removed.`);
  }
  return { categories, colors };
}

function imageList(value: unknown): string[] {
  const images = stringList(value, "images", 10);
  if (images.some(url => {
    try {
      return new URL(url).protocol !== "https:";
    } catch {
      return true;
    }
  })) {
    throw new StoreInputError("Images must be secure HTTPS URLs.");
  }
  return images;
}

export function validateProduct(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new StoreInputError("Product data must be an object.");
  const body = input as Record<string, unknown>;
  const name = requiredString(body.name, "Product name", 160);
  const priceNumber = Number(body.price);
  if (!Number.isFinite(priceNumber) || priceNumber < 0 || priceNumber > 100_000_000) {
    throw new StoreInputError("Product price must be a valid non-negative number.");
  }
  const category = requiredString(body.category, "Category", 40);
  catalogId(category, "Category");
  const images = imageList(body.images);
  const imageUrl = typeof body.image_url === "string" ? body.image_url.trim() : images[0] ?? "";
  if (imageUrl && imageList([imageUrl]).length !== 1) throw new StoreInputError("Main product image URL is invalid.");
  return {
    name,
    price: String(priceNumber),
    description: typeof body.description === "string" ? body.description.trim().slice(0, 4000) : "",
    category,
    image_url: imageUrl,
    images,
    sizes: stringList(body.sizes, "Sizes", 30),
    colors: stringList(body.colors, "Colors", 30),
  };
}

export async function listProducts(category = "all"): Promise<ProductRecord[]> {
  if (category !== "all") catalogId(category, "Category filter");
  const root = rootRecord(await readBin<unknown>("products"), "products");
  const products = recordsFrom<ProductRecord>(root, "products");
  return products
    .filter(product => category === "all" || product.category === category)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function findProduct(id: string): Promise<ProductRecord | undefined> {
  return (await listProducts()).find(product => product.id === id);
}

export async function saveProduct(input: unknown, id?: string): Promise<ProductRecord> {
  return withWriteLock("products", async () => {
    const root = rootRecord(await readBin<unknown>("products"), "products");
    const products = recordsFrom<ProductRecord>(root, "products");
    const data = validateProduct(input);
    const catalog = await getCatalogSettings();
    const category = catalog.categories.find(item => item.id === data.category);
    if (!category) {
      throw new StoreInputError("Choose a category saved in catalog settings.");
    }
    const invalidSizes = data.sizes.filter(size => !category.sizes.includes(size));
    if (invalidSizes.length > 0) {
      throw new StoreInputError(
        `Invalid size${invalidSizes.length === 1 ? "" : "s"} for ${category.labelFr}: ${invalidSizes.join(", ")}. Remove them or choose valid sizes.`,
      );
    }
    const existingIndex = id ? products.findIndex(product => product.id === id) : -1;
    if (id && existingIndex < 0) throw new StoreNotFoundError("Product not found.");
    const now = new Date().toISOString();
    const saved: ProductRecord = {
      ...data,
      id: id ?? randomUUID(),
      created_at: existingIndex >= 0 ? products[existingIndex].created_at : now,
      ...(existingIndex >= 0 ? { updated_at: now } : {}),
    };
    if (existingIndex >= 0) products[existingIndex] = saved;
    else products.push(saved);
    await writeBin("products", { ...root, products });
    return saved;
  });
}

export async function removeProduct(id: string): Promise<boolean> {
  return withWriteLock("products", async () => {
    const root = rootRecord(await readBin<unknown>("products"), "products");
    const products = recordsFrom<ProductRecord>(root, "products");
    const remaining = products.filter(product => product.id !== id);
    if (remaining.length === products.length) return false;
    await writeBin("products", { ...root, products: remaining });
    return true;
  });
}

export async function listOrders(): Promise<OrderRecord[]> {
  const root = rootRecord(await readBin<unknown>("orders"), "orders");
  return recordsFrom<OrderRecord>(root, "orders").sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createOrder(input: unknown): Promise<OrderRecord> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new StoreInputError("Order data must be an object.");
  const body = input as Record<string, unknown>;
  const requiredFields = ["first_name", "last_name", "phone", "address", "wilaya", "commune"] as const;
  const customer = Object.fromEntries(requiredFields.map(key => [
    key,
    requiredString(body[key], key.replaceAll("_", " "), key === "address" ? 400 : 120),
  ])) as Record<typeof requiredFields[number], string>;
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50) {
    throw new StoreInputError("An order must contain between 1 and 50 items.");
  }
  const items = body.items.map((item: unknown) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new StoreInputError("Order item is invalid.");
    const value = item as Record<string, unknown>;
    const productId = requiredString(value.product_id, "Product ID", 100);
    const qty = Number(value.qty ?? value.quantity);
    const price = Number(value.price);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99 || !Number.isFinite(price) || price < 0) {
      throw new StoreInputError("Order item quantity or price is invalid.");
    }
    return {
      product_id: productId,
      name: requiredString(value.name, "Item name", 160),
      price: String(price),
      size: requiredString(value.size, "Item size", 40),
      ...(typeof value.color === "string" && value.color.trim() ? { color: requiredString(value.color, "Item color", 80) } : {}),
      qty,
    };
  });
  const [products, catalog] = await Promise.all([listProducts(), getCatalogSettings()]);
  for (const item of items) {
    const product = products.find(record => record.id === item.product_id);
    if (!product || product.name !== item.name || Number(product.price) !== Number(item.price)) {
      throw new StoreInputError("A product in your cart has changed. Refresh the page and try again.");
    }
    const category = catalog.categories.find(record => record.id === product.category);
    if (!category || !category.sizes.includes(item.size)) {
      throw new StoreInputError("A selected size is not valid for this product category. Refresh the page and try again.");
    }
    if (product.sizes?.length && !product.sizes.includes(item.size)) {
      throw new StoreInputError("A selected size is no longer available. Refresh the page and try again.");
    }
    if (item.color && product.colors?.length && !product.colors.includes(item.color)) {
      throw new StoreInputError("A selected color is no longer available. Refresh the page and try again.");
    }
  }
  const total = Number(body.total);
  const expectedTotal = items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  if (!Number.isFinite(total) || total < 0 || Math.abs(total - expectedTotal) > 1) {
    throw new StoreInputError("Order total does not match its items.");
  }
  return withWriteLock("orders", async () => {
    const root = rootRecord(await readBin<unknown>("orders"), "orders");
    const orders = recordsFrom<OrderRecord>(root, "orders");
    const date = new Date();
    const order: OrderRecord = {
      id: randomUUID(),
      order_number: `MC-${date.getTime().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`,
      ...customer,
      items,
      total: String(total),
      status: "pending",
      created_at: date.toISOString(),
    };
    await writeBin("orders", { ...root, orders: [order, ...orders] });
    return order;
  });
}

export async function updateOrderStatus(id: string, status: unknown): Promise<OrderRecord | undefined> {
  if (typeof status !== "string" || !ORDER_STATUSES.includes(status as typeof ORDER_STATUSES[number])) {
    throw new StoreInputError("Choose a valid order status.");
  }
  return withWriteLock("orders", async () => {
    const root = rootRecord(await readBin<unknown>("orders"), "orders");
    const orders = recordsFrom<OrderRecord>(root, "orders");
    const order = orders.find(item => item.id === id);
    if (!order) return undefined;
    order.status = status as OrderRecord["status"];
    await writeBin("orders", { ...root, orders });
    return order;
  });
}

export async function getSiteImagesRecord(): Promise<Record<string, unknown>> {
  const root = rootRecord(await readBin<unknown>("site content"), "siteImages");
  return objectFrom(root.siteImages ?? {}, "site images");
}

export async function setSiteImage(key: string, url: unknown): Promise<string> {
  if (!SITE_IMAGE_KEYS.includes(key as typeof SITE_IMAGE_KEYS[number])) throw new StoreInputError("Unknown site image slot.");
  const imageUrl = requiredString(url, "Image URL", 2048);
  try {
    if (new URL(imageUrl).protocol !== "https:") throw new StoreInputError("Image URL must be a secure HTTPS URL.");
  } catch {
    throw new StoreInputError("Image URL must be a secure HTTPS URL.");
  }
  return withWriteLock("site content", async () => {
    const root = rootRecord(await readBin<unknown>("site content"), "site content");
    const siteImages = objectFrom(root.siteImages ?? {}, "site images");
    await writeBin("site content", {
      ...root,
      siteImages: { ...siteImages, [key]: imageUrl },
      updated_at: new Date().toISOString(),
    });
    return imageUrl;
  });
}

export async function getCatalogSettings(): Promise<CatalogSettings> {
  const root = rootRecord(await readBin<unknown>("site content"), "site content");
  if (root.catalog === undefined) return structuredClone(DEFAULT_CATALOG_SETTINGS);
  return validateCatalogSettings(root.catalog);
}

export async function saveCatalogSettings(input: unknown): Promise<CatalogSettings> {
  const settings = validateCatalogSettings(input);
  return withWriteLock("site content", async () => {
    const root = rootRecord(await readBin<unknown>("site content"), "site content");
    await writeBin("site content", {
      ...root,
      catalog: settings,
      updated_at: new Date().toISOString(),
    });
    return settings;
  });
}

export async function getAdminOverview() {
  const [products, orders] = await Promise.all([listProducts(), listOrders()]);
  const statusCounts = Object.fromEntries(ORDER_STATUSES.map(status => [
    status,
    orders.filter(order => order.status === status).length,
  ])) as Record<typeof ORDER_STATUSES[number], number>;
  const deliveredSales = orders
    .filter(order => order.status === "delivered")
    .reduce((total, order) => total + Number(order.total || 0), 0);
  const orderValue = orders
    .filter(order => ["pending", "confirmed", "shipped"].includes(order.status))
    .reduce((total, order) => total + Number(order.total || 0), 0);
  return {
    productCount: products.length,
    orderCount: orders.length,
    statusCounts,
    deliveredSales,
    activeOrderValue: orderValue,
    recentOrders: orders.slice(0, 6),
  };
}
