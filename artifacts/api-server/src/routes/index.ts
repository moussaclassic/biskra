import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import productsRouter from "./products.js";
import ordersRouter from "./orders.js";
import siteImagesRouter from "./siteImages.js";
import catalogRouter from "./catalog.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(siteImagesRouter);
router.use(catalogRouter);

export default router;
