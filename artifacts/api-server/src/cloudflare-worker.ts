import { handleAsNodeRequest } from "cloudflare:node";

const PORT = 8787;
const RUNTIME_VARIABLES = [
  "FIREBASE_PROJECT_ID",
  "JSONBIN_MASTER_KEY",
  "JSONBIN_PRODUCTS_BIN_ID",
  "JSONBIN_ORDERS_BIN_ID",
  "JSONBIN_SITE_CONTENT_BIN_ID",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
  "NODE_ENV",
] as const;

type WorkerBindings = Record<string, unknown>;

let serverReady: Promise<void> | undefined;

function applyBindings(bindings: WorkerBindings) {
  (globalThis as typeof globalThis & { __CLOUDFLARE_WORKER__?: boolean }).__CLOUDFLARE_WORKER__ = true;
  for (const name of RUNTIME_VARIABLES) {
    const value = bindings[name];
    if (typeof value === "string") process.env[name] = value;
  }
}

async function startExpressServer() {
  if (!serverReady) {
    serverReady = (async () => {
      const { default: app } = await import("./app.js");
      app.listen(PORT);
    })();
  }
  await serverReady;
}

export default {
  async fetch(request: Request, bindings: WorkerBindings): Promise<Response> {
    applyBindings(bindings);
    await startExpressServer();
    return handleAsNodeRequest(PORT, request);
  },
};
