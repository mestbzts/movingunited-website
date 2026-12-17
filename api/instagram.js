// Server function: the Instagram token stays on the server and is never sent to visitors.
// Needs the environment variable IG_ACCESS_TOKEN in Vercel.
// Works with both kinds of Meta token:
//  - Instagram Login tokens (start with "IG"): read from graph.instagram.com.
//  - Facebook Login tokens (start with "EAA"): read from graph.facebook.com through the
//    Facebook Page linked to the Instagram account. Set IG_USER_ID to skip the lookup.
const HANDLE = "movingunited.ca";
const FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";

const getJson = async (url) => {
  const response = await fetch(url);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Log Instagram's message only, never the request URL (it contains the token).
    const err = new Error(body?.error?.message || `HTTP ${response.status}`);
    err.status = response.status;
    throw err;
  }
  return body;
};

const findInstagramUserId = async (token) => {
  if (process.env.IG_USER_ID) return process.env.IG_USER_ID;
  const params = new URLSearchParams({
    fields: "instagram_business_account{id,username}",
    limit: "100",
    access_token: token,
  });
  const body = await getJson(`https://graph.facebook.com/me/accounts?${params}`);
  const accounts = (body.data ?? []).map((p) => p.instagram_business_account).filter(Boolean);
  const match = accounts.find((a) => a.username?.toLowerCase() === HANDLE) ?? accounts[0];
  if (!match) throw new Error("No Instagram account is linked to the token's Facebook Pages");
  return match.id;
};

export default async function handler(req, res) {
  const token = process.env.IG_ACCESS_TOKEN;
  res.setHeader("Cache-Control", "no-store");
  if (!token) return res.status(200).json({ posts: [] });

  try {
    const params = new URLSearchParams({ fields: FIELDS, limit: "12", access_token: token });
    const url = token.startsWith("EAA")
      ? `https://graph.facebook.com/${await findInstagramUserId(token)}/media?${params}`
      : `https://graph.instagram.com/me/media?${params}`;
    const body = await getJson(url);
    const posts = (body.data ?? [])
      .map((p) => ({
        id: p.id,
        caption: p.caption ?? "",
        image: p.media_type === "VIDEO" ? p.thumbnail_url : p.media_url,
        permalink: p.permalink,
        type: p.media_type,
        timestamp: p.timestamp,
      }))
      .filter((p) => p.image && p.permalink);
    // Let Vercel reuse the answer for 15 minutes.
    res.setHeader("Cache-Control", "public, s-maxage=900, stale-while-revalidate=3600");
    return res.status(200).json({ posts });
  } catch (err) {
    console.error("Instagram API error", err?.status ?? "", err?.message ?? "request failed");
    return res.status(502).json({ posts: [] });
  }
}
