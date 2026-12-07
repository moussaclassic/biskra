import { formatPrice } from "./api";

export const STORE_WHATSAPP_NUMBER = "213770542107";

export type ManualOrderLabels = {
  header: string;
  orderNumber: string;
  customer: string;
  phone: string;
  address: string;
  items: string;
  size: string;
  total: string;
  currency: string;
};

export type ManualOrder = {
  orderNumber: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  commune: string;
  wilaya: string;
  items: Array<{ name: string; price: string; size: string; color?: string; qty: number }>;
  total: number;
};

export function buildOrderMessage(order: ManualOrder, labels: ManualOrderLabels): string {
  const lines = order.items.map(item => {
    const color = item.color ? ` · ${item.color}` : "";
    const lineTotal = formatPrice(parseFloat(item.price) * item.qty);
    return `• ${item.name} — ${labels.size} ${item.size}${color} × ${item.qty} = ${lineTotal} ${labels.currency}`;
  });
  return [
    `Moussa Classic — ${labels.header}`,
    `${labels.orderNumber} ${order.orderNumber}`,
    "",
    `${labels.customer}: ${order.firstName} ${order.lastName}`,
    `${labels.phone}: ${order.phone}`,
    `${labels.address}: ${order.address}, ${order.commune}, ${order.wilaya}`,
    "",
    `${labels.items}:`,
    ...lines,
    "",
    `${labels.total}: ${formatPrice(order.total)} ${labels.currency}`,
  ].join("\n");
}

export function whatsappOrderUrl(message: string): string {
  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function telegramOrderUrl(message: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent("https://t.me/+" + STORE_WHATSAPP_NUMBER)}&text=${encodeURIComponent(message)}`;
}
