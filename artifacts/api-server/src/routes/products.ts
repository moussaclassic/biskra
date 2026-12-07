import { Router } from "express";
import { authenticateToken } from "../middleware/adminAuth.js";
import {
  findProduct,
  listProducts,
  removeProduct,
  saveProduct,
  StoreInputError,
  StoreNotFoundError,
} from "../lib/storeData.js";

const router = Router();

router.get("/products", async (req, res) => {
  try {
    const category = typeof req.query.category === "string" ? req.query.category : "all";
    return res.json(await listProducts(category));
  } catch (err) {
    req.log.error(err, "get products error");
    const status = err instanceof StoreInputError ? 400 : 503;
    return res.status(status).json({ error: err instanceof Error ? err.message : "Could not load products from JSONBin." });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const product = await findProduct(String(req.params.id));
    if (!product) return res.status(404).json({ error: "Product not found" });
    return res.json(product);
  } catch (err) {
    req.log.error(err, "get product error");
    return res.status(503).json({ error: err instanceof Error ? err.message : "Could not load product from JSONBin." });
  }
});

router.post("/products", authenticateToken, async (req, res) => {
  try {
    return res.status(201).json(await saveProduct(req.body));
  } catch (err) {
    req.log.error(err, "create product error");
    const status = err instanceof StoreInputError ? 400 : 503;
    return res.status(status).json({ error: err instanceof Error ? err.message : "Could not save product to JSONBin." });
  }
});

router.put("/products/:id", authenticateToken, async (req, res) => {
  try {
    return res.json(await saveProduct(req.body, String(req.params.id)));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not update product.";
    req.log.warn(err, "update product rejected");
    const status = err instanceof StoreNotFoundError ? 404 : err instanceof StoreInputError ? 400 : 503;
    return res.status(status).json({ error: message });
  }
});

router.delete("/products/:id", authenticateToken, async (req, res) => {
  try {
    if (!await removeProduct(String(req.params.id))) return res.status(404).json({ error: "Product not found." });
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err, "delete product error");
    return res.status(503).json({ error: err instanceof Error ? err.message : "Could not delete product from JSONBin." });
  }
});

export default router;
