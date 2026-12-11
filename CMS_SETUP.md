# Ikamba CMS deployment setup

The website's database is PostgreSQL. Pages, sections, products, articles,
testimonials, navigation, settings, team roles, media records, partnership
inquiries and page-view analytics are all stored there. Uploaded image and
homepage-video bytes are stored in Cloudflare R2.

## PostgreSQL

Any PostgreSQL 13 or newer works: Neon, Supabase, Railway, Render, a managed
cloud database or your own server.

1. Create a database and copy its connection string, for example
   `postgres://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require`.
2. Give it to the app as `DATABASE_URL`:
   - **Cloudflare Worker:** add it as a secret:
     `npx wrangler secret put DATABASE_URL`
   - **Local development:** add a line `DATABASE_URL=...` to `.env.local`.
3. Start the app. The tables are created automatically on first connection
   (the same schema is in `migrations/postgres/0001_init.sql` if you prefer to
   run it yourself with `psql -f`). An empty database is filled with the
   default Ikamba content on the first request.

To bring existing content across instead of starting from the defaults:

```powershell
# From the local development store (.local-cms)
$env:DATABASE_URL = "postgres://..."; node scripts/migrate-to-postgres.mjs

# From the live Cloudflare D1 database: export each table, then import the folder
mkdir d1-export
foreach ($t in "cms_records","cms_inquiries","cms_analytics_daily","cms_analytics_devices_daily") {
  npx wrangler d1 execute <YOUR_D1_DATABASE_NAME> --remote --json --command "SELECT * FROM $t" > "d1-export/$t.json"
}
node scripts/migrate-to-postgres.mjs --from-d1 d1-export
```

The import can be run again safely; rows with the same key are updated.

Notes:

- Use a pooled connection string if your provider offers one (Neon's
  `-pooler` host, Supabase's port 6543). On Cloudflare you can also put
  [Hyperdrive](https://developers.cloudflare.com/hyperdrive/) in front of the
  database and bind it as `IKAMBA_PG`; the app uses that binding's connection
  string when present.
- Add `?max=N` to the connection string to cap the number of connections the
  app opens (default 5 in Node, 1 per request on Cloudflare).
- When no `DATABASE_URL` is set, the app still reads a D1 binding named
  `IKAMBA_DB` if one exists, and in local development it falls back to the
  `.local-cms` JSON files. This keeps the site running while you switch over.

## Cloudflare resources

In the Worker that serves this app, add this binding using the exact name:

| Binding        | Cloudflare resource |
| -------------- | ------------------- |
| `IKAMBA_MEDIA` | Your R2 bucket      |

In local development without R2, uploads are saved to `.local-cms/media`.

### Legacy: Cloudflare D1

Before PostgreSQL, content lived in a D1 database bound as `IKAMBA_DB`. Its
SQLite migrations are kept in `migrations/` for reference and for exporting
the old data. To apply them to a D1 database:

```powershell
npx wrangler d1 migrations apply <YOUR_D1_DATABASE_NAME> --remote --directory migrations
```

The first request seeds the existing Ikamba public-page and product content into
an empty `cms_records` table. Existing stores add the Services and Media pages
and their navigation links without replacing saved content. Do not delete the
migration after applying it.
Run the same migrations command after adding a migration. `0002_analytics.sql`
creates the daily page-view table, `0003_inquiries.sql` creates the partnership
inquiry inbox, and `0004_device_analytics.sql` adds the aggregated device
breakdown. `0005_inquiry_business_details.sql` adds country and estimated
order-volume fields to partnership inquiries.

The admin's **Pages → Home** editor controls the homepage hero. It supports up to
six editable image slides or one uploaded MP4/WebM video (up to 15 MB), plus a
poster image. Image slides advance every 4.5 seconds and pause for hover,
keyboard focus, or reduced-motion preferences. The supplied Rwanda coffee
photographs are available as built-in image choices and are also used in the
editorial sections throughout the site. Production uploads require both D1 and
the `IKAMBA_MEDIA` R2 binding. Image slides use the existing 4 MB image limit.

The About page is available from the main navigation and can be edited in
**Pages** and **Sections**. Existing local and D1 content stores add the About
page and its navigation link without replacing other saved page content.
The page includes the profile-based story, core values, a founder overview and
a click-through company-profile summary. The original profile PDF is linked
from the About hero. Add team portraits and biographies only when verified.

The Services page describes the sourcing, roasting, packaging, marketing,
wholesale and export services listed in the company profile. The Media page
has a Blog view driven by published Articles and a Gallery view of coffee
photography. Sample profiles on the Partnerships page are explicitly marked
illustrative; replace them with confirmed partner records before presenting
real partners.

Article and standard page-section body fields use a block editor for paragraphs,
subheadings, pull quotes and inline images. Images can be selected from the
website/media library or uploaded, with alt text and optional captions. Sections
can be filtered by page and edited for page placement, display order, layout,
publication status and images. Existing plain-text bodies remain supported and
are converted to paragraph blocks when edited; body content is rendered as text
and images rather than executable HTML.

## Secure the CMS

The admin supports a server-configured username and password. Configure all
three values to enable it; the password and session-signing key must remain
server-side secrets:

| Worker setting       | Type     | Purpose                                      |
| -------------------- | -------- | -------------------------------------------- |
| `CMS_LOGIN_USERNAME` | Variable | Admin username                               |
| `CMS_LOGIN_PASSWORD` | Secret   | Admin password                               |
| `CMS_SESSION_SECRET` | Secret   | Signs the eight-hour, HttpOnly admin session |

Set the username as a Worker variable in the Cloudflare dashboard. Add the
password and a randomly generated session key as Worker secrets:

```powershell
npx wrangler secret put CMS_LOGIN_PASSWORD
npx wrangler secret put CMS_SESSION_SECRET
```

Generate a session key locally with
`node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`,
then paste it only into the secret prompt. Use a password with at least 12
characters and a session key with at least 32 bytes. Never commit credentials,
place them in browser code, or send them in chat. Login attempts are
rate-limited; sessions use a signed, Secure-on-HTTPS, SameSite=Lax, HttpOnly
cookie.

In local development, set `CMS_LOGIN_USERNAME`, `CMS_LOGIN_PASSWORD` and
`CMS_SESSION_SECRET` in the environment before starting `npm run dev`. These
values are read only by the server. Without all three values, existing local
development access and Cloudflare Access authentication continue to work.

Cloudflare Access remains supported when app-managed login is not configured.
For Access, create a self-hosted application for `/admin` (include `/admin/*` if
your policy uses path patterns) and set these non-secret Worker variables:

- `CF_ACCESS_TEAM_DOMAIN`: your Access team domain, without `https://`.
- `CF_ACCESS_AUD`: the application audience tag shown in Access.
- `CMS_BOOTSTRAP_ADMIN`: the exact email address of the first administrator.

The server validates the Cloudflare Access JWT signature, issuer, audience and
expiration before looking up the account role. CMS mutations also enforce roles
on the server; hiding a dashboard control is not used as authorization.

## Gemini assistants

Create a Gemini API key in Google AI Studio, then add it to the Worker as the
secret `GEMINI_API_KEY` using the Cloudflare dashboard or:

```powershell
npx wrangler secret put GEMINI_API_KEY
```

Never put this key in browser code, `.env` files committed to source control, or
chat messages. The admin writing assistant and public Ikamba assistant call
Gemini only from the server. The public assistant is grounded in published site content, declines unrelated
questions, and limits repeated requests. Without this secret, it searches
published content for relevant passages and provides contact details when it
cannot find an answer; it does not generate freeform responses.

Optionally set `GEMINI_MODEL` as a Worker variable to override the default
`gemini-2.5-flash` model.

For local development, set `GEMINI_API_KEY` in the server process environment
before starting `npm run dev`, then restart the preview. The key is read only by
the server; do not use a `VITE_`-prefixed variable or put it in browser code.
The admin AI writing page shows whether the key is configured. If it is missing,
the public assistant will explain that it cannot connect instead of pretending
to answer.

## Local development

When running `npm run dev` without an `IKAMBA_DB` binding, the admin uses a
local, file-backed content store at `.local-cms/records.json`. It is initialized
with the existing Ikamba content, persists edits across reloads, and drives the
local website preview. This is for local development only; it does not publish
to Cloudflare or sync with the production website.

Local image and homepage-video uploads are saved under `.local-cms/media` and
are available only in the local preview. In production, uploads require the
Cloudflare D1 and R2 bindings. The admin writing assistant requires the
server-side `GEMINI_API_KEY`. Without it, admin generation is unavailable and
the public assistant searches published content instead of generating
freeform responses. In production, configure D1/R2 and secure `/admin` with app
credentials or Cloudflare Access as described above.

## Visit analytics

The public site records one aggregated page-view increment per page navigation.
The admin reports page views by day, top pages, and phone/tablet/desktop
breakdowns for the latest 30 days, and can filter to a selected calendar date.
Device category is estimated from the
viewport width at the time of the page view; the raw width, user agent, IP
address, cookies and visitor profiles are not stored. These are page views, not
deduplicated unique people. Older page views cannot be assigned a device.

Apply migrations `0002_analytics.sql` and `0004_device_analytics.sql` to the
production D1 database before enabling device analytics. Local development
writes aggregates to `.local-cms/analytics.json` and upgrades existing version
1 analytics files without discarding their page-view totals.

## Partnership inquiries

The public partnerships and contact forms store messages in the admin inquiry
inbox. Partnership inquiries include country and optional estimated order
volume. Local preview inquiries are saved to `.local-cms/inquiries.json`;
production requires migrations `0003_inquiries.sql` and
`0005_inquiry_business_details.sql`. The inbox is admin-only and includes
search, status filters, status tracking, and a mail link for replying from your
email client.
