# SEO and GEO deployment checks

The React website remains client-rendered. `client/index.html` contains default homepage metadata; the shared browser SEO component updates title, description, canonical, social metadata, robots and JSON-LD after JavaScript runs and public data loads. Raw HTML for non-homepage SPA routes still contains generic homepage defaults. This limits crawlers and social preview bots that do not execute JavaScript. Do not claim route-specific metadata is present in raw HTML.

The canonical origin is `https://www.agareventstrichy.in`. The site does not change apex/www redirects; verify the canonical hostname separately in the domain settings. Query variants such as `/contact?service=...` and `/gallery?category=...` retain their interaction and use the base path as browser-rendered canonical.

`/robots.txt` is a static Vite asset. `/sitemap.xml` and `/llms.txt` are proxied by Vercel to read-only Render `/seo` endpoints. Both Vercel configs carry the same rewrites. The endpoints query active services and eligible published, non-reference event albums from MongoDB at request time. Their successful responses allow five minutes of CDN freshness and five more minutes of stale revalidation. A database outage returns 503, `Retry-After: 60`, and `Cache-Control: no-store` instead of a partial document. Render Free cold starts may delay an uncached request.

The sitemap includes fixed public paths, active services, and published real albums linked to active services. It uses existing `updatedAt` values where available. The llms file includes the same eligible service and album links, current active FAQs, and factual enquiry guidance. Neither file uses the six design catalogue services as production records. Neither publishes the sample calling number or private data.

## Before deployment

1. Verify the Vercel project Root Directory (`.` or `client`) and that its matching `vercel.json` is used.
2. Confirm Render's live hostname is `agar-events-backend.onrender.com` and the existing `/api` and `/uploads` rewrites work.
3. Confirm the canonical `www` hostname and its apex redirect. Check real active service descriptions and album reference labels in Admin without seeding or migrating data.
4. Run `npm test`, `npm run check`, and `npm run build`. The existing contact-default assertion is a known baseline failure.

## After deployment

Check status, content type and body of `/robots.txt`, `/sitemap.xml`, and `/llms.txt`; none should return `index.html`. Check active and inactive service inclusion, real and reference album exclusion, and an admin edit after the cache window. In browser DevTools, check metadata on each fixed route, a service route, a real album, a reference album, an invalid route, and `/admin`. Check navigation, contact service preselection, gallery filtering and admin login. The SPA fallback may still return HTTP 200 for unknown pages; browser-rendered `noindex` does not solve that soft-404 limitation.

Google Search Console: verify the domain property, submit the sitemap, inspect representative URLs, and monitor indexing results. Set up Bing Webmaster Tools separately. A verified Google Business Profile and factual local business information can be reviewed off site. No index position or AI citation is guaranteed.

Rollback by deploying the previous Vercel and Render revisions together. This removes the SEO rewrites and discovery endpoints while keeping the existing `/api` and `/uploads` contracts and MongoDB records unchanged.
