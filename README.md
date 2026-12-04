# Tiebreakers website

Static Vite website for the Tiebreakers social padel community. The presentation is useful without credentials and links players to OpenCourtHub for live registration and authenticated flows.

## Local development

```bash
npm install
npm run dev
```

OpenCourtHub integration is intentionally disabled by default. When the community and API contract are ready, copy `.env.example` to `.env.local`, set `VITE_OCH_USE_LIVE_API=true`, and add a browser-safe `och_pk_...` key. Never use an `och_sk_...` secret in this site.
