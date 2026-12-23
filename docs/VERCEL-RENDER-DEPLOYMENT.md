# Vercel frontend and Render API

## Vercel: React frontend

Connect this repository to Vercel. With the repository root as **Root Directory**, use build command `npm run build` and output directory `client/dist`. Alternatively, with **Root Directory** set to `client`, use build command `npm run build` and output directory `dist`.

Set `VITE_DEMO_MODE=false` and `VITE_API_URL=/api` for production. The matching `vercel.json` proxies `/api/*` and legacy `/uploads/*` to `https://agar-events-api.onrender.com`; verify that this is the actual Render service URL before deployment. The SPA fallback serves direct frontend routes such as `/admin` and `/gallery`. Vercel hosts the compiled React files; it does not run Express.

Attach `agareventstrichy.in` to this Vercel project and choose a canonical hostname. If `www.agareventstrichy.in` or `agar-events.vercel.app` stays accessible, include those exact HTTPS origins in Render's `CLIENT_ORIGIN`. Verify DNS and HTTPS in Vercel before testing writes. Keep `/api` as the browser API root so the existing cookie and CSRF flow uses the website origin.

## Render: Docker API

Keep the existing Render **Docker** service, using the repository root Dockerfile. The image installs production dependencies and runs `npm start` on Render's `PORT`; it does not build or serve React. Render serves `/api/*` and existing `/uploads/*` files only. `/api/health` returns 200 when MongoDB is connected and 503 otherwise.

Set these Render environment variables:

| Variable | Production value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGO_URI` | Existing MongoDB connection string; keep the same database |
| `JWT_SECRET` | Existing secret, at least 48 characters; changing it signs out current sessions |
| `CLIENT_ORIGIN` | Exact HTTPS website origins separated by commas, including `https://agareventstrichy.in` |
| `TRUST_PROXY` | `1` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Current, valid Cloudinary credentials for persistent new uploads |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Existing values if used for initial seed; do not reseed the live database |

Render supplies `PORT`. Do not replace the existing `MONGO_URI`, seed the production database, or change `JWT_SECRET` as part of this deployment. The API starts listening after MongoDB connects. Check Render startup and MongoDB logs if health checks fail or requests are intermittent. The client timeout remains 25 seconds until a failed request trace establishes a cause.

## Images and credential rotation

Static reference images under `client/public` are served by Vercel. New admin uploads are stored in Cloudinary and their HTTPS URLs are stored in MongoDB. Legacy `/uploads/...` references are still proxied by Vercel to Render; preserve the corresponding files on Render storage. A Docker image rebuild does not preserve files written only to its container filesystem. Inventory legacy URLs and files before redeployment. If a source upload folder exists, use `npm run migrate:media -- --dry-run` from `server`, review the output, then run `npm run migrate:media -- --apply` only after taking a database backup. Missing files remain unchanged and need replacement through Admin.

The previous tracked `server/.env.example` contained populated Cloudinary credentials. In Cloudinary, create a replacement API key/secret, update Render's three Cloudinary variables, verify an admin upload, then revoke the old key. The old values remain in Git history and must be treated as exposed; removing them from the current example file does not revoke them. Keep secrets out of Vercel and Git.

## Acceptance checks

Check `https://agareventstrichy.in/api/health` and `/api/site`; refresh `/admin` and another direct React route; sign in, refresh, perform a CSRF-protected admin write, and sign out. Submit an enquiry and review. Upload and display a new image and open a legacy `/uploads/...` URL. Confirm database records and images persist after a Render restart. For an intermittent failure, compare browser request timing and status with the same request in Render logs before changing timeouts or hosting settings.
