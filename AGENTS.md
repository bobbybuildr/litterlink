<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# LitterLink — Workspace Instructions

LitterLink is a Next.js 16 app for finding and joining local litter-picking events. UK postcodes are geocoded to lat/lng for map-based discovery.

## Build & Dev Commands

```bash
npm run dev       # dev server (Turbopack enabled)
npm run build     # production build — run this to validate changes
npm run lint      # ESLint
npm run typecheck # next typegen + tsc --noEmit
npm test          # Vitest unit tests (npm run test:watch to watch)
```

Unit tests are Vitest, co-located as `src/**/*.test.ts`, run in a Node environment. Modules that import Supabase clients are tested with `vi.mock("@/lib/supabase/server")` / `vi.mock("@/lib/supabase/admin")` so no env vars or network are needed. CI (`.github/workflows/ci.yml`) runs lint, typecheck and tests on every push to `master` and every PR. There are no end-to-end tests yet.

## Architecture

- **Framework**: Next.js 16.2.1, App Router only — no Pages Router
- **Auth & DB**: Supabase (`@supabase/ssr` v0.9) with Row-Level Security
- **Styling**: Tailwind CSS v4, `cn()` from `@/lib/utils` (clsx + tailwind-merge)
- **Icons**: `lucide-react`
- **Map**: `react-leaflet` + `leaflet` (must be `"use client"`, use dynamic import to avoid SSR)
- **Geocoding**: UK postcodes via `postcodes.io` — server-side only (`@/lib/geocode`, `import "server-only"`). The browser goes through `/api/geocode` and `/api/reverse-geocode`; browser-side wrappers live in `@/lib/geolocation`
- **Email**: `resend` v6.9 — all sending logic in `@/lib/email`
- **Image uploads**: all client-side via `@/lib/image` — `heic-to` decodes HEIC → JPEG, then `browser-image-compression` → WebP. Buckets only ever receive `image/webp`

### Key directories

| Path | Purpose |
|------|---------|
| `src/app/` | App Router pages and layouts |
| `src/app/(auth)/actions.ts` | Sign-in / sign-up / sign-out Server Actions |
| `src/app/events/actions.ts` | `joinEvent`, `leaveEvent`, `cancelEvent`, `uploadEventPhoto`, `deleteEventPhoto` |
| `src/app/events/[id]/edit/actions.ts` | `updateEvent` — edit an existing event |
| `src/app/events/create/actions.ts` | `createEvent` |
| `src/app/events/` | Events listing, detail, create, edit, stats |
| `src/app/events/[id]/edit/` | Event editing page + `updateEvent` action |
| `src/app/groups/` | Groups discovery page (postcode/radius/type search, map, featured group, card grid), group detail, create group |
| `src/app/become-a-verified-organiser/` | Organiser application form + actions |
| `src/app/admin/` | Admin panel — organiser applications |
| `src/components/` | Shared UI components |
| `src/components/home/` | Homepage sections: `HomeHero`, `UpcomingEvents` (the next two published events, from `getUpcomingEvents()`), `CommunityImpact` (totals from `getHomepageStats()`), `LatestCompletedEvents` (the two newest completed events with stats logged, each with its first photo or a placeholder illustration, from `getLatestCompletedEvents()`; omitted when no event qualifies) and `FeaturedGroup` (the same most-active group `/groups` showcases, read as a single row by `getMostActiveGroup()` — the homepage never loads every group; omitted when no group has recent activity). The homepage's secondary CTA always links to `/events` and `/groups`, so `/groups` stays reachable from the body even without a featured group |
| `src/lib/events.ts` | Data-fetching helpers (typed query wrappers) — despite the name, also contains group helpers (`getPublishedGroups`, `getFeaturedGroup`, `getMostActiveGroup`, `getGroupBySlug`, etc.) |
| `src/lib/constants.ts` | Client-safe shared constants (e.g. `GROUP_TYPE_LABELS`, `UK_POSTCODE_PATTERN`) with no server-only imports — safe to import from Client Components |
| `src/lib/geolocation.ts` | Browser-side location helpers — Geolocation API wrapper, shared error copy, and `lookupPostcode`/`lookupNearestPostcode` calls to the `/api` geocoding routes |
| `src/lib/map-pins.ts` | Client-safe slim marker shapes for the maps: `toEventPins()` / `toGroupPins()` (see Component Conventions) |
| `src/lib/event-icons.ts` | Allowlist of event icons (stable lowercase key, label, category, Lucide component) plus `getEventIcon()` (null/unknown keys → default icon), `isEventIconKey()` and `parseEventIconKey()` (server-side validation for `icon_key`). Keys are persisted in `events.icon_key` — never rename or reuse one; the database value is only ever looked up here, never used as a component name |
| `src/lib/image.ts` | Client-side image pipeline — HEIC decoding + WebP compression, shared by event photo, avatar and group logo uploads |
| `src/lib/email.ts` | Resend email helpers |
| `src/lib/ratelimit.ts` | DB-backed rate limiting (event creation, joins, reschedule notifications) |
| `src/lib/input.ts` | `readFormFields()` — the single entry point for free-text form fields (see Input handling below) |
| `src/lib/html.ts` | `escapeHtml()` — for the few raw-HTML sinks (Leaflet popups); `jsonLd()` — the JSON-LD serialiser (see Output below) |
| `src/lib/structured-data.ts` | Pure schema.org JSON-LD builders: `siteOrganizationJsonLd`/`websiteJsonLd` (homepage only), `eventJsonLd` (Google `Event`; null for drafts), `groupOrganizationJsonLd` (its `@id` is also the event `organizer` reference) and `breadcrumbJsonLd` (event and group detail pages). Render them with `<JsonLd nodes={[...]} />` from `@/components/JsonLd`, which emits one `@graph` script per page |
| `src/lib/share-image.ts` / `src/lib/share-image-render.tsx` | Generated share cards: pure content rules (title fitting, London dates, event status badges, `eventShareCard`/`groupShareCard`) and the server-only branded `ImageResponse` template `renderShareImage()` (Geist fonts in `src/assets/fonts/`; background photo under a white-to-transparent `linear-gradient` overlay). Satori needs inline `style` with flexbox, plain `<img>` (PNG/JPEG data URIs — no WebP), and no React fragments or lucide-react components |
| `src/lib/redirect.ts` | `safeRedirectPath()` — validates every post-auth redirect target (`redirectTo`, `next`, `oauth_redirect`) |
| `src/lib/seo.ts` | `SITE_URL`, `absoluteUrl()`, `metaDescription()`, `pageMetadata()` (title + canonical + Open Graph, including the default share image from `OPEN_GRAPH_DEFAULTS`), `TWITTER_DEFAULTS` (root `summary_large_image` card; X inherits the Open Graph image), `NOINDEX`/`NOINDEX_FOLLOW`, `hasListingParams()`. Public pages use `pageMetadata()`; filtered/paginated listing variants pass `indexable: false`; private pages/layouts set `robots: NOINDEX`; pages with their own `opengraph-image.tsx` pass `defaultImage: false`. Never put `alternates` or `openGraph.url` in the root layout — nested metadata fields are inherited |
| `src/lib/sitemap.ts` | Pure `buildSitemap()` rules behind `src/app/sitemap.ts` (data from `getSitemapData()` in `@/lib/events`). A new public indexable route must be added here too. Only set `lastModified` from a real content timestamp, never `new Date()`; events ignore `updated_at` (bumped by system-only writes). `isStaleEvent()` (published events never wrapped up 14+ days after starting) is shared with the event page, which sets `indexable: false` for them |
| `src/lib/legal.ts` | `TERMS_LAST_UPDATED` / `PRIVACY_LAST_UPDATED` — bump these when the legal pages change; they drive both the "Last updated" text and the sitemap |
| `src/lib/supabase/` | Supabase client factories |
| `src/types/database.ts` | Hand-written DB types — update when schema changes |
| `supabase/migrations/` | SQL migration files |
| `src/proxy.ts` | Auth session refresh proxy (replaces `middleware.ts`); the logic lives in `src/lib/supabase/middleware.ts` — it verifies with `getUser()` only on protected and sign-in/sign-up routes and refreshes the session through `getClaims()` everywhere else |

### Key tables

| Table | Notes |
|-------|-------|
| `profiles` | `is_verified_organiser` BOOLEAN, `is_admin` BOOLEAN |
| `events` | `group_id` (nullable FK), `organiser_contact_details` (nullable text), `icon_key` (nullable text — key from `@/lib/event-icons`, NULL = default icon), `updated_at` (auto-maintained by trigger), `reschedule_notified_at` (nullable), `stats_reminder_sent_at` (nullable); `organiser_id` is nullable (SET NULL on account deletion). `location_postcode` is **NOT NULL** — map/device-selected meeting points are reverse-geocoded server-side to fill it, along with `location_outcode` and `location_admin_district`. `latitude`/`longitude` hold the organiser's exact meeting point for map/device selections, or the postcode centroid for typed postcodes |
| `groups` | `group_type` enum-like text, `created_by` nullable (SET NULL on account deletion); `location_postcode`/`latitude`/`longitude`/`location_name` for map discovery |
| `organiser_applications` | status: `pending \| approved \| rejected` |
| `email_preferences` | per-user opt-in/out, auto-created on profile creation |
| `events_with_counts` | view — adds `organiser_is_verified`, `group_name`, `group_slug`, `confirmed_count` |

## Next.js 16 Breaking Changes

These differ from any prior Next.js version in your training data:

- **`middleware.ts` is gone** — renamed to `proxy.ts`. Export `proxy()` (not `middleware()`). See `src/proxy.ts`.
- **`params` and `searchParams` are Promises** — always `await params` in pages/layouts:
  ```ts
  // ✅ correct
  export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
  }
  ```
- **`cookies()` and `headers()` are async** — `const cookieStore = await cookies();`
- **Turbopack** is the default dev bundler (`next dev` uses Turbopack automatically via `next.config.ts`)

## Supabase Conventions

**Client factories** — always import the right one:
```ts
import { createClient } from "@/lib/supabase/server";  // Server Components, Actions, Route Handlers
import { createClient } from "@/lib/supabase/client";  // Client Components only
```

**Auth checks** — use `getUser()`, never `getSession()` on the server (getUser validates the JWT):
```ts
const { data: { user } } = await supabase.auth.getUser();
if (!user) redirect("/sign-in");
```
The one exception is display-only UI such as `Navbar`: `getClaims()` reads the access-token claims, verified locally against the project's cached signing keys, so it costs no Auth round trip. Never use claims to decide access — pages, Server Actions and the proxy's protected routes still call `getUser()`. A session revoked elsewhere can therefore keep showing as signed in in the navbar until its token expires.

**Environment variables**:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` ← NOT `ANON_KEY`
- `SUPABASE_SECRET_KEY` ← service-role key, server-side only
- `RESEND_API_KEY`, `RESEND_FROM`, `ADMIN_EMAIL`, `NEXT_PUBLIC_SITE_URL`

**Types** — derive from the `Database` type in `@/types/database.ts`:
```ts
import type { Database } from "@/types/database";
type EventRow = Database["public"]["Tables"]["events"]["Row"];
```

## Server Actions

Co-located in `actions.ts` beside the page that uses them. Every action file starts with `"use server"`. Pattern:

```ts
"use server";
import { createClient } from "@/lib/supabase/server";

export async function myAction(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  // ... mutate data
  revalidatePath("/some-path");
  return { error: null };
}
```

Actions return `{ error: string | null }` on mutation or call `redirect()` on success.

**Success feedback**: when an action redirects on success, use `redirect(withFlash(path, key))` from `@/lib/flash` (add the message to `FLASH_MESSAGES`) and make sure the target page renders `<FlashBanner />` from `@/components/FlashBanner`. Actions that stay on the page and return state should render `<SuccessBanner>` for the same look.

### Input handling

LitterLink never accepts HTML. User text is stored as plain text, exactly as typed after normalisation, and escaped when it is output. Input is **not** HTML-stripped.

- **Free-text fields** must be read with `readFormFields(formData, schema)` from `@/lib/input`, never with `formData.get()` directly. Each field declares a type:
  | Type | Use for | Behaviour |
  |------|---------|-----------|
  | `text` | single-line inputs (titles, names, labels) | NFC, strips control/bidi chars, collapses whitespace, trims; `max` required |
  | `multiline` | `<textarea>` fields | as `text` but keeps line breaks (max one blank line); `max` required |
  | `email` | contact emails | `text` normalisation + WHATWG email pattern, max 254 |
  | `url` | website/social links | must be `http://` or `https://` and parse as a URL, max 500 |
  | `postcode` | UK postcodes | `text` normalisation + upper-case, max 10; existence is checked by geocoding |
  Match `max` to the input's `maxLength`. Empty optional fields return `null`; `required: true` fields are typed `string`.
- **Enums, numbers, dates, checkboxes and identifiers** (e.g. `username`) are validated in the action against an explicit set, range or pattern.
- **Passwords and auth emails** go to Supabase Auth unmodified.
- **Output**: JSX escapes automatically. Any HTML built as a string (e.g. Leaflet `bindPopup`) must wrap user values in `escapeHtml()` from `@/lib/html`. Never use `dangerouslySetInnerHTML` with user data — the one exception is JSON-LD, which must go through `<JsonLd>` (`@/components/JsonLd`); it serialises with `jsonLd()` from `@/lib/html`, which unicode-escapes `<`, `>` and `&` so user text can't close the `<script>`. Don't hand-roll another `application/ld+json` script. Emails are sent as plain `text`.

## Component Conventions

- Server Components by default; add `"use client"` only for interactivity or browser APIs
- Props typed inline with interfaces; `className?: string` accepted on most components
- Props passed to a Client Component are serialised into the page HTML, so pass only what it renders. The maps take slim pins (`toEventPins()` / `toGroupPins()` from `@/lib/map-pins`), never full event or group rows
- Use `cn()` for conditional class merging, not string concatenation
- `EventCard`, `JoinButton`, `ShareUrl`, `EventsMap` are exemplar components for style reference; `GroupCard`, `GroupsMap`, `FeaturedGroupCard` mirror the same patterns for groups
- `EventLocationPicker` (`src/components/events/`) is the shared event-location section for the create and edit forms: postcode input, "Use my current location", and a click-to-pick `LocationPickerMap`. It emits hidden `latitude`, `longitude` and `location_mode` (`postcode` | `pin`) fields; the server action re-resolves the postcode metadata via `resolveEventLocation()` and never trusts those hidden values for postcode/outcode/admin-district
- `EventIconPicker` (`src/components/events/`) is the optional icon chooser in the create and edit forms; it emits a hidden `icon_key` (empty = default icon) and both actions validate it with `parseEventIconKey()`. `EventIconTile` renders the rounded-square icon tile and is shared by `EventCard`, the event detail page header and the picker — render icons through it (or `getEventIcon()`), never from a raw database value
- The homepage hero photo runs behind the right-hand side of the navbar. `HomeHero` is pulled up by `--navbar-height` (`globals.css`, also the navbar's height), and `NavbarShell` — the sticky `<header>` — has no background on `/` from `md` up until the page scrolls. Keep the navbar's height on that variable, and give anything new on the navbar's right-hand side its own opaque background so it stays legible over the photo. The photos' soft left edges are the `photo-wave` / `photo-arc` mask utilities in `globals.css`
