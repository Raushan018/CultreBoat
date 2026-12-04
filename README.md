# CultreBoat

An editable creative studio portfolio built with React, TypeScript, Vite, React Router, Motion, Lucide and CSS Modules.

## Run locally

Use Node 22.12+ and npm. From this directory, run `npm ci` and `npm run dev`. Run `npm run check` for strict application type checking, `npm run build` for the production bundle and `npm run preview` to serve the build.

## Edit the studio

- Edit the name, email, social links, team, process, projects and services in `src/data.ts`. Empty contact and team fields stay hidden. Add approved testimonials or logos only when real material becomes available.
- The homepage has three continuously scrolling photo columns. A vertical swipe moves the column where it starts. That column resumes automatic scrolling when you lift your finger. With reduced motion enabled, each column scrolls manually. Photos and alt text are in `src/Home.tsx`. Gallery originals live in `public/images/home-gallery`, with matching portrait WebPs in the `320` and `640` subfolders. Image source credits are in IMAGE-CREDITS.md.
- Replace concept studies with approved work. Revise each brief, challenge, approach, gallery and deliverables together. All four demonstration projects are fictional.
- Image descriptions and paths live in `src/images.ts`. Each full-size WebP has a 640px version. Match the existing dimensions or update the responsive descriptors in `Photo`. See IMAGE-CREDITS.md for original generated imagery.
- Shared tokens and typography live in `src/global.css`; layout rules live in `src/site.module.css`. Fonts are bundled locally.

## Enquiries

Without an endpoint, validation works locally and no enquiry leaves the browser. To accept enquiries, add `VITE_ENQUIRY_ENDPOINT=https://your-domain.example/api/enquiries` to a local .env.local file or your build environment and rebuild.

The adapter in `src/contactAdapter.ts` sends a JSON POST containing name, email, company, service and description. Service holds the service ID or an empty string. Configure the receiving server to validate inputs, handle delivery/storage, limit abuse and permit the site origin when using CORS. Return a 2xx response after accepting the enquiry. Other responses and network errors preserve the form for retry. Keep delivery credentials on the server. Vite-prefixed settings are public.

## Deploy

Publish the contents of dist after building. Configure your host to serve existing assets directly and rewrite other navigation requests to /index.html so direct links such as /work/aftershift resolve. React Router renders the in-app 404 for unknown routes. Set VITE_SITE_ORIGIN to your final absolute origin and update the initial metadata in index.html when changing domains. The Sites manifest records the private project identity and static build directory.

## Browser smoke check

With the production preview running on port 4173, run `node scripts/smoke.mjs`. It uses Playwright and local Chrome. Set CHROME_PATH if Chrome is installed elsewhere.
