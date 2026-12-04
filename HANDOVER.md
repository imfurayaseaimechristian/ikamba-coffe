# Ikamba Coffee Handover

## Preview

- Local preview: `http://127.0.0.1:8080`
- Start with `npm.cmd run dev`.

## Current implementation

- Sticky square-corner navigation; the “Partner with us” action opens `/partner-with-us`.
- `/partnerships` contains the showcase and inquiry form. `/partner-with-us` contains the contact form without the partner showcase.
- `/partner-with-us` is the contact and inquiry page; `/partnerships` contains the partner showcase and inquiry form.
- Partnership inquiries can include country and estimated order volume. Apply `migrations/0005_inquiry_business_details.sql` to the production D1 database before deploying this inquiry update.
- Admin content editors show effective bundled page/product image fallbacks, and the media upload control opens the local file picker.
- The Articles and Testimonials editors list records from the configured CMS store; partner records are also available in Testimonials. An empty local preview cannot show records stored only in production D1.
- Admin analytics supports 7-, 30- and 90-day views, including previous-period comparison, daily average, visited pages, top pages and device estimates. Counts are page views, not unique visitors.
- Admin overview cards surface article and testimonial totals and link directly to their editors; phone/tablet controls use larger touch targets.
- Admin username/password sign-in uses server-only settings. In local Vite development, `.env.local` is loaded for the allow-listed CMS and Gemini server settings; it is ignored by Git and must never be committed.
- The assistant is compact, uses the olive-vine artwork, and changes its accent colors between light and dark page sections while scrolling.
- Without a Gemini key, the public assistant can answer from published site content; Gemini-powered generation requires a server-side `GEMINI_API_KEY`.

## Secret handling

- Local Admin settings are in the ignored `.env.local`; secret values are intentionally not recorded here.
- The login requires `CMS_LOGIN_USERNAME`, `CMS_LOGIN_PASSWORD` (at least 12 characters), and `CMS_SESSION_SECRET` (at least 32 bytes).
- Set production values as Cloudflare Worker secrets. Never use `VITE_` variables for credentials or commit secret files.
- The Gemini key shared in chat was not saved. Rotate it before configuring a replacement server-side key.
- The current Admin password was also shared in chat; replace it privately after handover.

## Validation

- `npm.cmd run build` succeeds.
- `npx.cmd tsc --noEmit` succeeds.
- `npm.cmd run lint` succeeds with six existing Fast Refresh warnings and no errors.

## Key files

- `src/components/IkambaAssistant.tsx` and `src/styles.css`: assistant behavior and styling.
- `src/components/PartnershipInquiry.tsx`, `src/routes/partnerships.tsx`, and `src/routes/partner-with-us.tsx`: partnership and inquiry pages.
- `src/routes/admin.tsx`, `src/lib/cms-server.ts`, and `src/cms.css`: Admin CMS, analytics, responsive layout, image handling, and authentication.
- `vite.config.ts`: development-only loading of allow-listed server secrets.
