import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AdminRequest extends Request {
  admin?: { uid: string; email?: string };
}

let cachedCerts: Record<string, string> = {};
let certsExpireAt = 0;

async function getFirebaseCert(kid: string): Promise<string | null> {
  if (Date.now() >= certsExpireAt || !cachedCerts[kid]) {
    const response = await fetch("https://www.googleapis.com/service_accounts/v1/metadata/x509/securetoken@system.gserviceaccount.com");
    if (!response.ok) throw new Error("Could not retrieve Firebase token certificates.");
    cachedCerts = await response.json() as Record<string, string>;
    const maxAge = response.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1];
    certsExpireAt = Date.now() + (Number(maxAge || 3600) * 1000);
  }
  return cachedCerts[kid] ?? null;
}

async function verifyFirebaseIdToken(token: string): Promise<{ uid: string; email?: string }> {
  const projectId = (process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID)?.trim();
  if (!projectId) throw new Error("Firebase project ID is not configured for admin authentication.");
  const decoded = jwt.decode(token, { complete: true });
  const kid = decoded?.header.kid;
  if (!kid || decoded?.header.alg !== "RS256") throw new Error("Invalid admin token.");
  const certificate = await getFirebaseCert(kid);
  if (!certificate) throw new Error("Invalid admin token.");
  const claims = jwt.verify(token, certificate, {
    algorithms: ["RS256"],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  }) as jwt.JwtPayload;
  if (typeof claims.sub !== "string" || claims.sub.length === 0) throw new Error("Invalid admin token.");
  return { uid: claims.sub, ...(typeof claims.email === "string" ? { email: claims.email } : {}) };
}

export async function authenticateToken(req: AdminRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }
  try {
    req.admin = await verifyFirebaseIdToken(token);
    return next();
  } catch {
    return res.status(401).json({ error: "Admin session is invalid or expired. Sign in again." });
  }
}
