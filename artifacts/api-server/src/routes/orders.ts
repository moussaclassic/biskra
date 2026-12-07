import { Router } from "express";
import { sendTelegramMessage } from "../lib/telegram.js";
import { authenticateToken } from "../middleware/adminAuth.js";
import {
  createOrder,
  getAdminOverview,
  listOrders,
  StoreInputError,
  updateOrderStatus,
} from "../lib/storeData.js";

const router = Router();
const escapeHtml = (value: string | number) =>
  String(value).replace(/[&<>"]/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
  })[character]!);

router.post("/orders", async (req, res) => {
  try {
    const order = await createOrder(req.body);

    const itemLines = order.items
      .map((item) => `  • ${escapeHtml(item.name)} (${escapeHtml(item.size)}) × ${item.qty} — ${escapeHtml(item.price)} دج`).join("\n");
    const message =
      `🛍️ <b>طلب جديد!</b>\n` +
      `━━━━━━━━━━━━━━━\n` +
      `🔖 <b>رقم الطلب:</b> ${escapeHtml(order.order_number)}\n` +
      `👤 <b>الاسم:</b> ${escapeHtml(order.first_name)} ${escapeHtml(order.last_name)}\n` +
      `📞 <b>الهاتف:</b> ${escapeHtml(order.phone)}\n` +
      `📍 <b>الولاية:</b> ${escapeHtml(order.wilaya)} / ${escapeHtml(order.commune)}\n` +
      `🏠 <b>العنوان:</b> ${escapeHtml(order.address)}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `🛒 <b>المنتجات:</b>\n${itemLines}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `💰 <b>المجموع:</b> ${escapeHtml(order.total)} دج`;

    let notificationSent = true;
    try {
      await sendTelegramMessage(message);
    } catch (err) {
      notificationSent = false;
      req.log.error(err, "telegram order notification failed");
    }
    return res.status(201).json({
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
      notificationSent,
    });
  } catch (err) {
    req.log.error(err, "create order error");
    const status = err instanceof StoreInputError ? 400 : 503;
    return res.status(status).json({ error: err instanceof Error ? err.message : "Could not save order to JSONBin." });
  }
});

router.get("/orders", authenticateToken, async (req, res) => {
  try {
    return res.json(await listOrders());
  } catch (err) {
    req.log.error(err, "get orders error");
    return res.status(503).json({ error: err instanceof Error ? err.message : "Could not load orders from JSONBin." });
  }
});

router.patch("/orders/:id", authenticateToken, async (req, res) => {
  try {
    const order = await updateOrderStatus(String(req.params.id), req.body?.status);
    if (!order) return res.status(404).json({ error: "Order not found." });
    return res.json(order);
  } catch (err) {
    req.log.error(err, "order status error");
    const status = err instanceof StoreInputError ? 400 : 503;
    return res.status(status).json({ error: err instanceof Error ? err.message : "Could not save order status to JSONBin." });
  }
});

router.get("/admin/overview", authenticateToken, async (req, res) => {
  try {
    return res.json(await getAdminOverview());
  } catch (err) {
    req.log.error(err, "get admin overview error");
    return res.status(503).json({ error: err instanceof Error ? err.message : "Could not load dashboard data from JSONBin." });
  }
});

export default router;
