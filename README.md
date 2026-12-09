# Tiebreakers website

Static Vite website for the Tiebreakers social padel community. The presentation is useful without credentials and links players to OpenCourtHub for live registration and authenticated flows.

## Local development

```bash
npm install
npm run dev
```

OpenCourtHub integration is intentionally disabled by default. When the community and API contract are ready, copy `.env.example` to `.env.local`, set `VITE_OCH_USE_LIVE_API=true`, and add a browser-safe `och_pk_...` key. Never use an `och_sk_...` secret in this site.

## Search indexing

The production hostname is `https://tiebreakers.pt/`. Vite copies `public/robots.txt` and `public/sitemap.xml` into `dist/` during builds. The sitemap lists the Portuguese homepage and `/en/`. Both languages have HTML entries with their own search metadata; `vite.config.js` includes both in the build so Workers can serve `/en/` directly.

After deploying:

1. Add the Domain property `tiebreakers.pt` in Google Search Console.
2. Verify ownership through Cloudflare DNS using Google's generated TXT record. Keep the record after verification.
3. Submit `https://tiebreakers.pt/sitemap.xml` under Sitemaps.
4. Inspect the homepage and `/en/` with URL Inspection and request indexing. Check Google's rendered HTML when diagnosing JavaScript rendering or language metadata.

Submission requests discovery; Google determines whether and when to index each page.
