// Keeps the Instagram token alive. Long-lived tokens expire after 60 days unless refreshed;
// Vercel calls this once a week (see "crons" in vercel.json).
// Needs IG_ACCESS_TOKEN, and CRON_SECRET so only Vercel's cron can call it.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false });
  }
  const token = process.env.IG_ACCESS_TOKEN;
  if (!token) return res.status(200).json({ ok: false, reason: "IG_ACCESS_TOKEN not set" });
  // Facebook Login tokens ("EAA...") can't be refreshed this way; only Instagram Login tokens can.
  if (token.startsWith("EAA")) {
    console.warn("IG_ACCESS_TOKEN is a Facebook token; it is not auto-refreshed.");
    return res.status(200).json({ ok: false, reason: "Facebook token, not refreshable here" });
  }

  const params = new URLSearchParams({ grant_type: "ig_refresh_token", access_token: token });
  try {
    const response = await fetch(`https://graph.instagram.com/refresh_access_token?${params}`);
    const body = await response.json();
    if (!response.ok) {
      // Never log the URL or the token.
      console.error("Instagram token refresh failed", response.status, body?.error?.message);
      return res.status(502).json({ ok: false });
    }
    const days = Math.round((body.expires_in ?? 0) / 86400);
    if (body.access_token && body.access_token !== token) {
      console.warn("Instagram returned a new token string. Replace IG_ACCESS_TOKEN in Vercel with a fresh token.");
    }
    return res.status(200).json({ ok: true, expiresInDays: days });
  } catch {
    console.error("Instagram token refresh request failed");
    return res.status(502).json({ ok: false });
  }
}
