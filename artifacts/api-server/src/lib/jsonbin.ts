type JsonRecord = Record<string, unknown>;

// Example placeholders only; real values stay in Replit Secrets:
// JSONBIN_MASTER_KEY=XXX
// JSONBIN_PRODUCTS_BIN_ID=XXX
// JSONBIN_ORDERS_BIN_ID=XXX
// JSONBIN_SITE_CONTENT_BIN_ID=XXX
const JSONBIN_API = "https://api.jsonbin.io/v3/b";

function configuration(kind: "products" | "orders" | "site content") {
  const masterKey = process.env.JSONBIN_MASTER_KEY?.trim();
  const binId = process.env[`JSONBIN_${kind.toUpperCase().replace(" ", "_")}_BIN_ID`]?.trim();
  if (!masterKey || !binId) {
    throw new Error(`JSONBin is not configured. Add JSONBIN_MASTER_KEY and the JSONBin bin ID for ${kind}.`);
  }
  return { masterKey, binId };
}

async function requestJson<T>(response: Response, action: string): Promise<T> {
  if (!response.ok) {
    throw new Error(`JSONBin could not ${action} (HTTP ${response.status}).`);
  }
  return response.json() as Promise<T>;
}

export async function readBin<T>(kind: "products" | "orders" | "site content"): Promise<T> {
  const { masterKey, binId } = configuration(kind);
  const response = await fetch(`${JSONBIN_API}/${encodeURIComponent(binId)}/latest`, {
    headers: { "X-Master-Key": masterKey },
  });
  const result = await requestJson<{ record: T }>(response, "read store data");
  if (!result || typeof result !== "object" || !("record" in result)) {
    throw new Error(`JSONBin returned an invalid ${kind} record.`);
  }
  return result.record;
}

export async function writeBin<T extends JsonRecord>(
  kind: "products" | "orders" | "site content",
  record: T,
): Promise<void> {
  const { masterKey, binId } = configuration(kind);
  const response = await fetch(`${JSONBIN_API}/${encodeURIComponent(binId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": masterKey,
    },
    body: JSON.stringify(record),
  });
  await requestJson<unknown>(response, "save store data");
}

export function recordsFrom<T>(value: unknown, field: string): T[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`JSONBin ${field} data is invalid; expected an object.`);
  }
  const records = (value as JsonRecord)[field];
  if (records === undefined) return [];
  if (!Array.isArray(records)) {
    throw new Error(`JSONBin ${field} data is invalid; expected a list.`);
  }
  return records as T[];
}

export function objectFrom(value: unknown, field: string): JsonRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`JSONBin ${field} data is invalid; expected an object.`);
  }
  return value as JsonRecord;
}
