import { Router } from "express";
import { authenticateToken } from "../middleware/adminAuth.js";
import { getCatalogSettings, saveCatalogSettings, StoreInputError } from "../lib/storeData.js";

const router = Router();

router.get("/catalog-settings", async (req, res) => {
  try {
    return res.json(await getCatalogSettings());
  } catch (err) {
    req.log.error(err, "get catalog settings error");
    return res.status(503).json({ error: err instanceof Error ? err.message : "Could not load catalog settings from JSONBin." });
  }
});

router.put("/catalog-settings", authenticateToken, async (req, res) => {
  try {
    return res.json(await saveCatalogSettings(req.body));
  } catch (err) {
    req.log.warn(err, "catalog settings update rejected");
    const status = err instanceof StoreInputError ? 400 : 503;
    return res.status(status).json({ error: err instanceof Error ? err.message : "Could not save catalog settings to JSONBin." });
  }
});

export default router;
