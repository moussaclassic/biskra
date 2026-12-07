import { Router } from "express";
import { getSiteImagesRecord, setSiteImage, SITE_IMAGE_KEYS, StoreInputError } from "../lib/storeData.js";
import { authenticateToken } from "../middleware/adminAuth.js";

const router = Router();

router.get("/site-images", async (req, res) => {
  try {
    return res.json(await getSiteImagesRecord());
  } catch (err) {
    req.log.error(err, "get site images error");
    return res.status(503).json({ error: err instanceof Error ? err.message : "Could not load site images from JSONBin." });
  }
});

router.put("/site-images/:key", authenticateToken, async (req, res) => {
  try {
    const key = String(req.params.key);
    if (!SITE_IMAGE_KEYS.includes(key as typeof SITE_IMAGE_KEYS[number])) {
      return res.status(400).json({ error: "Unknown site image slot." });
    }
    return res.json({ key, url: await setSiteImage(key, req.body?.url) });
  } catch (err) {
    req.log.error(err, "site image update error");
    return res.status(err instanceof StoreInputError ? 400 : 503)
      .json({ error: err instanceof Error ? err.message : "Could not save site image to JSONBin." });
  }
});

export default router;
