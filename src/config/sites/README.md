# Site configuration (multi-tenant)

The app supports multiple sites from one codebase. The active site is chosen by **`NEXT_PUBLIC_SITE`**.

## Structure

```
src/config/sites/
  index.ts           # entry point, exports siteId, site, SITE_IDS
  README.md
  social-icons.tsx
  types.ts
  bttb/
    bttb.ts          # site config
    favicon.ico
    images/          # logos and other assets (logo_dark.png, logo_light.png, …)
  rs/
    rs.ts
    favicon.ico
    images/
  local/
    local.ts
    favicon.ico
    images/
```

## Switching sites

- **Rallysite (default):** `NEXT_PUBLIC_SITE=rallysite` or unset
- **bttb.ai:** `NEXT_PUBLIC_SITE=bttb`
- **Local dev:** `NEXT_PUBLIC_SITE=local`

Set in your deployment (Vercel, Netlify, etc.) or in `.env.local` for local development.

## Brand palette

Each site defines `brandPalette` in its config (e.g. `bttb/bttb.ts`). The root layout injects the active site’s palette on `<html>`.

## Site images and favicon

**Source of truth:** each site folder has **favicon.ico** and **images/** (logos, etc.).

**scripts/copy-favicon.js** (run before dev/build) copies from the active site:

1. **favicon.ico** → `app/favicon.ico` (Next.js serves `/favicon.ico`)
2. **images/** (entire folder as-is) → `app/images/` (so code can import from `@/app/images/logo_dark.png` etc.)
3. Each file in **images/** → `public/` (flat) for direct URLs in emails/backend (e.g. `bttb.ai/logo_dark.png`)

Logos config in **logos.ts** imports from `@/app/images/…` after the script has run.

## Adding a new site

1. **Types:** Add the new id to `SiteId` in `types.ts`.

2. **Site folder:** Create `src/config/sites/<folder>/` with:
   - `<folder>.ts` (site config, export the SiteConfig object)
   - `favicon.ico`
   - `images/` (logo_dark.png, logo_light.png, etc.)

3. **Register:** In `index.ts`, add the id to `SITE_IDS`, add the folder to `SITE_TO_FOLDER` in the copy script, import the config from `./<folder>/<folder>.ts`, and add it to `siteConfigs`.

4. **Copy script:** In `scripts/copy-favicon.js`, add the new site to `SITE_TO_FOLDER` (siteId → folder name).

5. **Logos:** In `logos.ts`, add the new site to `LOGO_MAP` (same imports from `@/app/images/logo_dark.png`, `logo_light.png`).

6. **Landing (if needed):** In `src/app/(user-pages)/page.tsx`, add the new site to `LANDING_PAGE`.

No scattered `if (siteId === 'x')` checks; use `site` and `siteId` from `@/config/sites` and the active config is applied everywhere.
