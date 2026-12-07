import express, { type Express, type RequestHandler } from "express";
import cors from "cors";
import router from "./routes/index.js";
import { logger } from "./lib/logger.js";

const app: Express = express();
const isCloudflareWorker =
  (globalThis as typeof globalThis & { __CLOUDFLARE_WORKER__?: boolean }).__CLOUDFLARE_WORKER__ === true;

if (isCloudflareWorker) {
  const workerLogger: RequestHandler = (req, _res, next) => {
    req.log = logger.child({ method: req.method, path: req.url?.split("?")[0] });
    next();
  };
  app.use(workerLogger);
} else {
  const { default: pinoHttp } = await import("pino-http");
  app.use(pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split("?")[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  }));
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export default app;
