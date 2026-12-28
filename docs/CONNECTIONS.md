# Connecting Instagram and reviews

Add secrets in Vercel: Project > Settings > Environment Variables (Production and Preview),
then redeploy. Never commit them to this repository.

## Instagram
The "Follow Us on Instagram" carousel reads posts through `api/instagram.js`. With no token it shows
a "follow us" card instead, so the page never breaks.
1. The account must be a professional (Business or Creator) account.
2. In the Meta developer dashboard (Instagram API with Instagram Login), generate a token for
   the account. Tokens made there are long-lived (60 days).
3. Add it as `IG_ACCESS_TOKEN`.
4. Add `CRON_SECRET` (any long random text). A weekly Vercel cron calls `api/instagram-refresh.js`
   to extend the token so it does not expire. If the refresh ever fails, generate a new token.

## Google reviews
1. In Google Cloud, enable billing and "Places API (New)" and create an API key.
   Restrict the key to that API and set a daily quota and budget alert.
2. Add `GOOGLE_PLACES_API_KEY`. The Place ID is set in `api/google-reviews.js`;
   if Google rejects it, find the right one and add it as `GOOGLE_PLACE_ID`.
3. Google requires public Terms of Use and a Privacy Policy that cover its terms.

## Reviews widget
The Elfsight widget is in `src/components/ElfsightReviews.tsx`. Choose its review sources in the
Elfsight dashboard. If it shows Google reviews, the Google API setup above is not needed.

## HomeStars
The profile address is set in `src/reviewLinks.ts`.
