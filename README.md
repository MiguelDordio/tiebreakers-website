# Tiebreakers website

Static Vite website for the Tiebreakers social padel community. The presentation is useful without credentials and links players to OpenCourtHub for live registration and authenticated flows.

## Content and assets

- Portuguese format name: **sobe e desce quebra de duplas**. Keep the English format name only in English content. This applies to visible copy, search metadata, rules and displayed competition labels.
- Partner logos are curated local assets, independent of the community API. Await the approved logo for each club: Masters Premium Padel, Grand Indoor Padel, One Padel Club and Dream Padel Center. Prefer original SVG or transparent high-resolution PNG, with any supplied brand-use requirements.
- A tournament photo gallery has not yet been enabled. Use selected photos approved for public website use, with captions and alt text. The API supports published gallery images through `/gallery`; avoid treating every API image or existing social post as automatic publication approval.

The updated public competitions contract includes eligible public-group MIXs by default; no additional key or query parameter is required. Cards display `groupName`, `location` and `competitionFormat` alongside the API registration link. See the backend's `docs/features/api-keys.md` and partner API reference for optional `group`, `hosted` and other filters. An empty response stays an empty state; it is not replaced with sample competitions when live API access is enabled.

## Local development

```bash
npm install
npm run dev
```

OpenCourtHub integration is intentionally disabled by default. When the community and API contract are ready, copy `.env.example` to `.env.local`, set `VITE_OCH_USE_LIVE_API=true`, and add a browser-safe `och_pk_...` key. Never use an `och_sk_...` secret in this site.

## Community and group rankings

The header, footer, favicon and touch icon use `logoUrl` from `GET /community` after the remote image loads. The uploaded `public/community-logo.png` is the fallback and the static social-preview image. Static icons are declared in both language HTML entries so they are available before JavaScript or the API runs.

The same community request populates the contact section and footer using `contacts.instagramUrl`, `email`, `phone`, `whatsapp`, `whatsappCommunityUrl`, and `facebookUrl`. Only supplied, valid destinations are displayed; email and telephone open the device handlers, while social links open in a new tab. WhatsApp actions can provide fallback URLs. Join buttons use `JOIN_CLUB` or `appUrl` from the community response. No third-party social embeds or tracking scripts are needed.

The ranking selector discovers public groups through `GET /leaderboard/scopes`. The community uses `GET /leaderboard?limit=10`; selecting a group adds the URL-encoded `group` query parameter. Season labels and the full-ranking link come from the selected response. Empty groups and failed requests display explicit states, and stale responses cannot overwrite a more recent selection. When scope discovery fails, the community ranking still loads with a message explaining group rankings are unavailable.

Without live API configuration, the selector stays hidden and the ranking is labelled as a preview. Run the focused interaction checks with `node --test tests/ranking.test.js`.

## Search indexing

The production hostname is `https://tiebreakers.pt/`. Vite copies `public/robots.txt` and `public/sitemap.xml` into `dist/` during builds. The sitemap lists the Portuguese homepage and `/en/`. Both languages have HTML entries with their own search metadata; `vite.config.js` includes both in the build so Workers can serve `/en/` directly.

After deploying:

1. Add the Domain property `tiebreakers.pt` in Google Search Console.
2. Verify ownership through Cloudflare DNS using Google's generated TXT record. Keep the record after verification.
3. Submit `https://tiebreakers.pt/sitemap.xml` under Sitemaps.
4. Inspect the homepage and `/en/` with URL Inspection and request indexing. Check Google's rendered HTML when diagnosing JavaScript rendering or language metadata.

Submission requests discovery; Google determines whether and when to index each page.
