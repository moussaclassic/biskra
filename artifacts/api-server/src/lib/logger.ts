import pino from "pino";

const isCloudflareWorker =
  (globalThis as typeof globalThis & { __CLOUDFLARE_WORKER__?: boolean }).__CLOUDFLARE_WORKER__ === true;
const isProduction = process.env.NODE_ENV === "production" || isCloudflareWorker;

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: [
    "req.headers.authorization",
    "req.headers.cookie",
    "res.headers['set-cookie']",
  ],
  ...(isProduction
    ? {}
    : {
        transport: {
          target: "pino-pretty",
          options: { colorize: true },
        },
      }),
});
