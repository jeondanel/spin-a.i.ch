# SPIN-A.I.CH

A React and Vite dashboard for monitoring hydroponic spinach from seedling to harvest.

## Run locally

~~~sh
npm install
npm run dev
~~~

Run `npm run lint` and `npm run build` to check the project. Run `npm run preview` after building to serve the production output and try the PWA install flow. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

For local development, sign in with `spin-demo` or set `DASHBOARD_PASSWORD` in `.env.local`.

## Production sign-in and rate limits

1. Run [supabase/login-rate-limit.sql](supabase/login-rate-limit.sql) in the project's Supabase SQL Editor.
2. In Vercel's server environment, set `DASHBOARD_PASSWORD` to a private password, `DASHBOARD_SESSION_SECRET` to a random secret of at least 32 characters, and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEY` for a newer secret key). Keep these settings server-side and redeploy.
3. To rate-limit requests at the edge as well, configure project Firewall rate limits for `POST /api/auth` and `/api/weather` as appropriate for the traffic.

Three incorrect password attempts from the same client IP within five minutes start a five-minute cooldown. Supabase enforces the limit across production instances and concurrent requests. Local development uses an in-memory limiter unless the Supabase server settings are supplied. The application does not replace Vercel's network-level DDoS mitigation.

If sign-in reports a setup error, open `/api/auth` on the deployed site to see which settings need attention. The response lists setting names and validation messages without returning their values.

## Test phone notifications

Open the deployed HTTPS app on the phone. On iPhone or iPad, add the app to the Home Screen and launch it from its icon. Open the bell menu, tap **Send test notification**, and allow notifications if prompted. The test uses the phone's notification center. Automatic alerts while the app is closed require a server-side Web Push integration.

## Outdoor weather

Set `OPENWEATHER_API_KEY` in `.env.local` and configure the farm location using `OPENWEATHER_CITY` (for example, `"Manila,PH"`). For a more precise location, set both `OPENWEATHER_LAT` and `OPENWEATHER_LON`. Coordinates take precedence over city lookup, and the city can serve as the display label. After saving the file, select **Retry weather** or reload the dashboard.

The dashboard reads current conditions through `/api/weather`. The 24-hour peak precipitation chance is the highest probability among the available three-hour forecast periods. Weather history stays empty until actual readings are available. On Vercel, set the same weather variables in the project's server environment for the weather function.

The dashboard shows labeled sample sensor readings until an active batch has readings. Logs include labeled example events. These previews are separate from saved batch records and never generate alerts. To clear active and archived batches in the current browser, use **Batches → Delete all batches** and confirm.

Crop Growth Analysis displays the spinach model's `health`, `stage`, and `summary` from the batch's `analysis` result. It also supports older captures with a text `analysis` and associated `health` and `stage` fields. The dashboard displays photos separately under Recent Picture.

## Repository layout

| Path | Responsibility |
| --- | --- |
| `src/main.jsx` | React entry point |
| `src/app/` | App shell, navigation, and view coordination |
| `src/pages/` | Sign-in, dashboard, photos, batches, batch detail, and logs |
| `src/features/` | Page-specific components and logic for monitoring, batches, and photos |
| `src/data/` | Demo fixtures, batch lifecycle, and browser-local farm state |
| `src/components/` | Shared UI, icons, and dialogs |
| `src/hooks/` | Browser storage and PWA installation |
| `src/pwa.js` | Production service worker registration |
| `src/lib/` | Date formatting and the available Supabase client |
| `src/styles/` | Global CSS, theme tokens, and responsive styles |
| `public/` | PWA manifest, service worker, and directly served imagery |

Sign-in uses a seven-day HTTP-only session cookie. **Account → Lock** clears the browser session. The theme, batches, and logs are stored locally. The service worker caches the app shell and versioned assets, while authentication responses stay out of the cache. Opening the dashboard after a full reload requires an online session check. Password recovery and live device telemetry remain pending.

The monitoring app follows the page layout and PWA startup conventions from [Pech-Eye](https://github.com/jeondanel/pech-eye-smart-nursery-and-irrigation/tree/98ad5712a255f727c37ae248ae4d64accd52805b/software/monitoring).
