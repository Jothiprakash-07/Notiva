import cors from "cors";

export function clientCors(env) {
  if (env.NODE_ENV !== "production" && env.RENDER !== "true" && !env.CORS_ALLOWED_ORIGINS) {
    return cors(); // Keep Expo web and LAN development working.
  }
  const allowed = new Set();
  for (const entry of (env.CORS_ALLOWED_ORIGINS || "").split(",")) {
    const origin = entry.trim();
    if (!origin) continue;
    let url;
    try { url = new URL(origin); } catch { /* rejected below */ }
    if (url?.protocol !== "https:" || url.origin !== origin || origin.includes("*")) {
      throw new Error("CORS_ALLOWED_ORIGINS requires exact HTTPS origins without paths");
    }
    allowed.add(origin);
  }
  const browser = cors({ origin: true, allowedHeaders: ["Authorization", "Content-Type"] });
  return (req, res, next) => {
    res.vary("Origin");
    const origin = req.headers.origin;
    // Native clients normally omit Origin. Authentication still runs on protected routes.
    if (origin === undefined) return next();
    if (!allowed.has(origin)) return res.status(403).json({ message: "Origin not allowed" });
    return browser(req, res, next);
  };
}
