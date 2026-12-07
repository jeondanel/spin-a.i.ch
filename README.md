# SPIN-A.I.CH

A React and Vite dashboard for monitoring hydroponic spinach from seedling to harvest.

## Run locally

~~~sh
npm install
npm run dev
~~~

Run `npm run lint` and `npm run build` to check the project. Run `npm run preview` after building to serve the production output and try the PWA install flow. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

Sign in with the demo password `spin-demo` to access all views.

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

The demo remembers sign-in in the browser until you choose **Account → Lock**. Enter the same password to unlock. It also stores the theme, batches, and logs locally. Production authentication, password recovery, and live device data require backend integration.

The monitoring app follows the page layout and PWA startup conventions from [Pech-Eye](https://github.com/jeondanel/pech-eye-smart-nursery-and-irrigation/tree/98ad5712a255f727c37ae248ae4d64accd52805b/software/monitoring).
