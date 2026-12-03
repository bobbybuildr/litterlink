# LitterLink — Routes & Feature Status

---

## Route Map

All routes use the Next.js 16 App Router. There is no Pages Router.

### Public Routes

| Route | Component | Description |
|---|---|---|
| `/` | `src/app/page.tsx` | Landing / home page — hero with postcode search (from `md` up the hero photo runs behind the navbar), "Upcoming litter picks" (the next two published events, via `getUpcomingEvents()`), "Latest Community Impact" (bags, volunteers, events completed and hours volunteered, via `getHomepageStats()`), "Latest completed litter picks" (the two newest completed events with stats logged, via `getLatestCompletedEvents()`, each showing its first photo or a placeholder illustration when none has been uploaded; omitted when no event qualifies), "Featured group" (the same most-active group as the `/groups` showcase, via `getPublishedGroups()` + `getFeaturedGroup()`; the section is omitted when no group has recent activity), how it works, and a sign-up call to action |
| `/events` | `src/app/events/(browse)/page.tsx` | Browse all published events — postcode search, radius filter, date range, map + card list. The unfiltered view also shows a paginated "Coming up later" list (`getLaterEvents`) of events after the default 7-day window |
| `/events/[id]` | `src/app/events/[id]/page.tsx` | Event detail — event icon beside the title, join/leave, share URL, map pin, photo gallery, participants, post-event stats; sidebar suggests the closest upcoming event within 20 km ("Other events nearby") and the organiser's or group's next upcoming event ("More from this organiser"), each hidden when there is none |
| `/groups` | `src/app/groups/(browse)/page.tsx` | Browse all groups — postcode search, radius filter, group type filter, interactive map with popups, "Featured Group" showcase (most active in the trailing 30 days, hidden once a search/filter is applied), and a card grid sorted by member count |
| `/groups/[slug]` | `src/app/groups/[slug]/page.tsx` | Group profile page — logo, description, links, member count, join/leave button, impact stats (events hosted, bags collected, volunteer sessions, hours volunteered), organisers section, members section, upcoming/past events |
| `/impact` | `src/app/impact/page.tsx` | National impact dashboard — collective stats (bags collected, volunteer sessions, events completed, hours), period-filterable recent activity, top areas, top organisers, most active groups, community stats, and a litter-type breakdown |
| `/profile/[id]` | `src/app/profile/[id]/page.tsx` | Member profile page, keyed by username or user ID (canonicalises to the username URL when one is set) — avatar, bio, social link, verified-organiser badge, impact stats, organised/joined events, and group memberships. The proxy redirects unauthenticated visitors to sign-in |
| `/privacy` | `src/app/privacy/page.tsx` | Privacy policy |
| `/terms` | `src/app/terms/page.tsx` | Terms of service |

### Auth Routes

| Route | Component | Description |
|---|---|---|
| `/sign-in` | `src/app/(auth)/sign-in/page.tsx` | Email/password sign-in form + Google OAuth button |
| `/sign-up` | `src/app/(auth)/sign-up/page.tsx` | Email/password registration form (includes email preference opt-ins) |
| `/forgot-password` | `src/app/(auth)/forgot-password/page.tsx` | Request a password-reset email |
| `/reset-password` | `src/app/(auth)/reset-password/page.tsx` | Set a new password (after clicking the emailed link) |
| `/auth/callback` | `src/app/auth/callback/route.ts` | OAuth redirect handler — exchanges code for session then redirects |

### Protected Routes (redirect to `/sign-in` if unauthenticated)

| Route | Component | Description |
|---|---|---|
| `/dashboard` | `src/app/dashboard/page.tsx` | Personal dashboard — upcoming/past joined events, organised events, groups, verified-organiser badge |
| `/profile` | `src/app/profile/page.tsx` | Edit display name, postcode, avatar, username, bio, social link, and email preferences; delete account |
| `/events/create` | `src/app/events/create/page.tsx` | Create a new litter-pick event, including an optional event icon (requires auth; verified organisers can link a group). `?origId=` prefills the form from one of the organiser's own events, icon included |
| `/events/[id]/edit` | `src/app/events/[id]/edit/page.tsx` | Edit a published event — title, description, icon, date/time, location (postcode, current location, or map pin), capacity, contact details (organiser only; redirects to event detail if started/completed/cancelled) |
| `/events/[id]/stats` | `src/app/events/[id]/stats/page.tsx` | Log post-event impact data (organiser only — returns 404 for other users) |
| `/become-a-verified-organiser` | `src/app/become-a-verified-organiser/page.tsx` | Apply for verified-organiser status; shows existing application status |
| `/groups/create` | `src/app/groups/create/page.tsx` | Create a new group (verified organisers only) |
| `/groups/[slug]/edit` | `src/app/groups/[slug]/edit/page.tsx` | Edit a group profile — name, description, type, links, contact email, and logo (group owner only) |

### Admin Routes (redirect to `/dashboard` if not `is_admin`)

| Route | Component | Description |
|---|---|---|
| `/admin` | `src/app/admin/page.tsx` | Redirects to `/admin/applications` |
| `/admin/applications` | `src/app/admin/applications/page.tsx` | Review, approve, and reject verified-organiser applications |

### Server Actions

| File | Exported Actions | Used By |
|---|---|---|
| `src/app/(auth)/actions.ts` | `signInWithEmail`, `signUpWithEmail`, `signInWithGoogle`, `signOut` | Sign-in / sign-up pages, `SignOutButton` |
| `src/app/events/actions.ts` | `joinEvent`, `leaveEvent`, `cancelEvent`, `uploadEventPhoto`, `deleteEventPhoto` | `JoinButton` component, event detail page, `PhotoUpload`, `EventPhotosGallery` |
| `src/app/events/[id]/edit/actions.ts` | `updateEvent` | Edit event page (validates `icon_key` with `parseEventIconKey()` after the ownership/status checks) |
| `src/app/events/create/actions.ts` | `createEvent` | Create event page (validates `icon_key` with `parseEventIconKey()`) |
| `src/app/events/[id]/stats/actions.ts` | `submitStats` | Stats page |
| `src/app/profile/actions.ts` | `updateProfile`, `deleteAccount` | `ProfileForm`, `DeleteAccountSection` |
| `src/app/become-a-verified-organiser/actions.ts` | `submitOrganiserApplication` | `ApplicationForm` |
| `src/app/admin/applications/actions.ts` | `approveApplication`, `rejectApplication` | `ApproveButton`, `RejectButton` |
| `src/app/groups/create/actions.ts` | `createGroup` | Create group page |
| `src/app/groups/[slug]/edit/actions.ts` | `updateGroup` | Edit group page |
| `src/app/groups/actions.ts` | `joinGroup`, `leaveGroup`, `deleteGroup` | `JoinGroupButton`, `DeleteGroupButton` components |

### API Route Handlers

| Route | File | Description |
|---|---|---|
| `GET /api/geocode?postcode=` | `src/app/api/geocode/route.ts` | UK postcode → `{ postcode, latitude, longitude, outcode, adminDistrict }`. 400 on a malformed postcode, 404 if `postcodes.io` doesn't recognise it |
| `GET /api/reverse-geocode?lat=&lng=` | `src/app/api/reverse-geocode/route.ts` | Coordinates → nearest UK postcode, same response shape. 400 on invalid coordinates, 404 when no UK postcode is nearby |

Both are thin server-side proxies over `src/lib/geocode.ts` so `postcodes.io` is never called from the browser. The coordinates they return are the **postcode centroid**, not the caller's own point.

### Route Protection Logic

`src/proxy.ts` redirects the `www` host to the canonical site host, then delegates session handling to `updateSession()` in `src/lib/supabase/middleware.ts`:

- Unauthenticated users visiting any path starting with `/dashboard`, `/events/create`, or `/profile` → redirect to `/sign-in?redirectTo=…`. For `/profile/[id]` a `message` param is added ("Sign in to view member profiles on LitterLink.")
- Authenticated users visiting `/sign-in` or `/sign-up` → redirect to `/dashboard`

The session helper verifies the user with `getUser()` on protected and sign-in/sign-up routes; on other routes it refreshes the session with `getClaims()`, which checks the token locally. Every protected page does its own `getUser()` check and redirects to `/sign-in?redirectTo=…`, and that check is authoritative. It is the only check for `/events/[id]/edit`, `/events/[id]/stats`, `/become-a-verified-organiser`, `/groups/create`, and `/groups/[slug]/edit`. New protected pages must include the page-level check; adding them to the proxy is optional.

The admin gate for `/admin/*` is enforced in `src/app/admin/layout.tsx` (checks `profiles.is_admin`).

### Search Parameters — `/events`

| Param | Type | Default | Description |
|---|---|---|---|
| `postcode` | string | — | UK postcode to centre the search |
| `radius` | number (km) | 16 | Search radius |
| `from` | ISO date string | today | Events starting from |
| `to` | ISO date string | today + 7 days | Events starting before |
| `page` | number | 1 | Pagination for upcoming events |
| `pastPage` | number | 1 | Pagination for past events |
| `laterPage` | number | 1 | Pagination for the unfiltered "Coming up later" list |

### Search Parameters — `/groups`

| Param | Type | Default | Description |
|---|---|---|---|
| `postcode` | string | — | UK postcode to centre the search |
| `radius` | number (km) | 16 | Search radius |
| `type` | string | — | Filter by `group_type` (`community` \| `school` \| `corporate` \| `council` \| `charity` \| `other`) |
| `page` | number | 1 | Pagination for the card list |

When `postcode` or `type` is set, the "Featured Group" card is hidden (only shown on the unfiltered default view).

### Search Parameters — `/impact`

| Param | Type | Default | Description |
|---|---|---|---|
| `orgPeriod` | `month` \| `lastMonth` \| `90d` \| `all` | `month` | Period filter for the "Top organisers" section |
| `areaPeriod` | same as above | `month` | Period filter for the "Top areas" section |
| `statsPeriod` | same as above | `month` | Period filter for the "Recent activity" section |
| `groupPeriod` | same as above | `month` | Period filter for the "Most active groups" section |

Each section's period pills link to a URL with a `#`-anchor back to that section (scroll position preserved via `scroll={false}`). The valid period values are `month`, `lastMonth`, `90d`, and `all`.

### Navigation Structure

```
Navbar
├── Logo → /
├── Events → /events
├── Groups → /groups
├── + Create event (authenticated only) → /events/create
└── Avatar dropdown (authenticated) / Sign in + Sign up buttons (unauthenticated)
    ├── Dashboard → /dashboard
    ├── Edit profile → /profile
    └── Sign out

Footer
├── Browse events → /events
├── Discover Groups → /groups
├── Impact stats → /impact
├── Privacy Policy → /privacy
└── Terms & Conditions → /terms
```

---

## Feature Status

### Built & Shipped

#### Authentication
- Email/password sign-up with email confirmation; email preferences captured at sign-up (stored in `raw_user_meta_data`, applied on callback)
- Google OAuth sign-in
- Password reset flow (forgot-password → email link → reset-password)
- Auto profile creation on sign-up (via Supabase DB trigger)
- Auto email-preferences row creation on profile creation (via DB trigger)
- Session refresh on every request via `src/proxy.ts`
- Route protection (unauthenticated redirect to `/sign-in`)

#### Events
- Create a new litter-pick event with title, description, optional icon, location, start/end times, max attendees, optional organiser contact details, and optional group affiliation
- **Event icons** (optional) — organisers can pick a small icon to represent their event, in the create and edit forms (`EventIconPicker`, `src/components/events/EventIconPicker.tsx`)
  - Icons come from a fixed allowlist of Lucide icons (currently 22, in 6 categories: Parks and nature, Coastal and waterways, Community, Schools and organisations, Environment, Other) defined in `src/lib/event-icons.ts`. There are no uploads, Storage buckets or other icon infrastructure
  - Only the icon's stable lowercase key (e.g. `tree-pine`) is stored, in `events.icon_key`. The key is only ever looked up in the allowlist (`getEventIcon()`); it is never used as a component name, so keys must never be renamed or reused — add a new entry instead. Adding an icon needs no migration
  - Selection is optional. "Clear" (or never choosing one) saves `null`, which renders the default `Trash2` icon, as do existing events and any stored key no longer in the allowlist
  - The picker is a native radio group inside a collapsible panel (keyboard-navigable, grouped by category), emitting a hidden `icon_key` field. Its saved value is preselected on edit and on a failed submit
  - `createEvent` and `updateEvent` both validate the submitted key server-side with `parseEventIconKey()` and reject anything outside the allowlist ("Please choose an icon from the list.") without saving; `updateEvent` still checks authentication, ownership and event status first. The `events_icon_key_format` DB constraint backstops direct API writes
  - Shown by the shared `EventCard` — `/events`, the dashboard, group pages and profile pages — as a 64px rounded-square tile (`EventIconTile`) with a pastel colour per category, and on the event detail page (`/events/[id]`) to the left of the title, organiser and group lines. The tile is desaturated on cancelled, completed and past events. Not shown on `SidebarEventCard`, `LatestEventHighlight`, map popups or generated share images
  - Changing an event's icon does not email participants — only date/time and location changes do
- **Event location selection** (`EventLocationPicker`, shared by the create and edit forms) — the organiser never needs to know the postcode of a beach, park or woodland. Three interchangeable approaches:
  1. **Type a UK postcode** — geocoded to its centroid, as before
  2. **"Use my current location"** — browser Geolocation API, then reverse-geocoded to the nearest postcode
  3. **Click/tap the map** — `LocationPickerMap` drops a draggable marker; the point is reverse-geocoded to the nearest postcode
  The most recent selection always wins (older in-flight lookups are discarded), and the form cannot be submitted while a lookup is unresolved. Geolocation permission-denied, unavailable, timeout and "no UK postcode nearby" cases all show an inline message and fall back to manual postcode entry.
- `events.location_postcode` is **never nullable** — map and device selections resolve the postcode, outcode and admin district server-side via `postcodes.io`, so postcode-radius search and `/impact` area aggregation keep working. For map/device selections the organiser's **exact coordinates** are stored as the event's `latitude`/`longitude`; only typed postcodes store the postcode centroid
- `address_label` remains a free-text, human-facing meeting point description (e.g. "Meet by the lifeguard station")
- Rate-limited event creation (5 per user per 24 hours — `src/lib/ratelimit.ts`)
- Free-text form fields are normalised and validated with `readFormFields()` from `src/lib/input.ts`; input is kept as plain text and is not HTML-stripped. Output is escaped by React or `escapeHtml()` at raw-HTML sinks
- Events default to `published` status on creation
- Organiser can cancel an event (status → `cancelled`). Cancelled event pages stay publicly viewable (with a "Cancelled" badge and registrations closed) so participants following the cancellation email still land on a real page; they are left out of listings and the sitemap. Only drafts are hidden from everyone but the organiser (RLS policy `events: public read non-draft`)
- Event detail page with full info, participant count, map pin, share URL, photo gallery (completed events), and participant list
- Verified organiser badge shown on event cards and detail pages
- Open Graph meta tags on event detail pages

#### Discovery & Map
- Browse all published/completed events at `/events`
- Postcode-based geo search with configurable radius
- "Use my location" geolocation button on the homepage postcode search, `/events` filter, and `/groups` filter — uses the browser Geolocation API and reverse-geocodes the coordinates to a UK postcode via `src/app/api/reverse-geocode/route.ts` (proxies `postcodes.io`'s nearest-postcode lookup, falling back to a 20 km wide search); the resolved postcode populates the search field rather than sorting by raw distance. Handles permission-denied, unavailable, and timeout errors with inline messaging; falls back gracefully to manual postcode entry. Shared implementation lives in `src/lib/geolocation.ts`
- Date range filtering
- Interactive Leaflet map showing all matching events with popups
- Card list alongside the map

#### Joining
- Authenticated users can join and leave events
- Real-time participant count updates via Supabase Realtime (postgres_changes subscription)
- Race-condition-safe capacity enforcement via a DB trigger (`enforce_event_capacity`) that raises `P0001/event_full`
- Rate-limited join attempts (20 per user per hour)
- Unauthenticated users redirected to sign-in when attempting to join
- Email confirmation sent to user on join; notification to organiser; email on leave or cancellation

#### Post-Event Impact Logging
Organiser-only form at `/events/[id]/stats`:
- Bags collected
- Actual attendees
- Duration (hours)
- Litter types (checkbox selection)
- Hotspot severity (1–5 scale)
- Notable brands found
- General notes
- Submitting sets event status to `completed`

#### Dashboard
- Upcoming confirmed events (joined)
- Past attended events
- All organised events
- Groups created by the user
- Verified-organiser badge and prompt to apply if not yet verified
- Quick links to profile and create event

#### Profile
- Edit display name, home postcode, username, bio, and social link
- Upload avatar (JPEG/PNG/WebP/HEIC in, normalised to WebP client-side, ≤ 5 MB server-side) stored in Supabase Storage as `{user_id}/avatar.webp`
- Avatar shown in navbar
- Email preference management (transactional and marketing opt-ins)
- Member profile page at `/profile/[id]` (accepts a username or a user UUID; redirects to the canonical username URL when one is set) — displays avatar, bio, social link, verified-organiser badge, member-since date, activity stats (events joined/organised with impact logged, bags collected, hours volunteered), upcoming organised events, a latest-impact highlight when available, recently attended events from the last 90 days, and group memberships. The proxy redirects unauthenticated visitors to sign-in; the page also has a sign-in/sign-up fallback
- Organiser names on events, groups, and the impact page link to the organiser's public profile
- Account deletion — removes personal data, sets FK to null on events/groups, deletes auth user

#### Photos
- Completed events show a photo gallery (`EventPhotosGallery`) — lazy-loaded thumbnails linking to the full-size image; the organiser sees a delete control on each
- **Organisers only** can upload photos, and only once the event status is `completed` (`PhotoUpload` component, stored in the `event-photos` bucket under `{event_id}/{user_id}/{uuid}.webp`)
- Hard cap of **10 photos per event**, enforced at three layers: the client disables the picker at the remaining-slot count, the `uploadEventPhoto` action re-checks the live count, and a DB trigger (`check_event_photo_limit`) raises if exceeded
- Selection accumulates across multiple picks — choosing files in several passes appends rather than replacing, with de-duplication on `name:size:lastModified`
- Thumbnail previews before upload, with per-photo removal and "Clear all"
- `uploadEventPhoto` returns per-file results (`{ error, uploaded, failed }`) keyed to each selection, so a partial batch failure clears the photos that succeeded and leaves only the failures selected for retry
- Storage objects are rolled back if the `event_photos` row insert fails

#### Image Uploads (shared pipeline)

All three upload surfaces — event photos, profile avatars, and group logos — share `src/lib/image.ts`.

| Export | Purpose |
|---|---|
| `IMAGE_UPLOAD_ACCEPT` | `accept` attribute value covering JPEG, PNG, WebP and HEIC/HEIF |
| `MAX_IMAGE_SOURCE_BYTES` | 25 MB ceiling on the *source* file, checked before decoding |
| `isSupportedImage(file)` | Type/extension guard used at selection time |
| `looksHeic(file)` | HEIC detection — checks the `.heic`/`.heif` extension as well as MIME, because HEIC frequently arrives with an empty `file.type` |
| `decodeHeic(file)` | Decodes HEIC → JPEG via `heic-to`; anything not actually HEIC passes through untouched |
| `toCompressedWebp(file, opts, name)` | Decodes HEIC if needed, then compresses to WebP |

Pipeline: `HEIC → heic-to (libheif) → JPEG → browser-image-compression → WebP → upload`.

Key consequences:

- **Everything is normalised to WebP in the browser**, so the `event-photos`, `avatars` and `group-logos` buckets only ever receive `image/webp`. Adding new input formats requires no bucket, MIME or RLS change. The server-side `allowedTypes` checks stay narrow (jpeg/png/webp) deliberately, as backstops against a direct POST
- `heic-to` and `browser-image-compression` are both **dynamically imported**, so neither ships in the initial bundle — libheif only downloads when a HEIC is actually picked
- HEIC cannot be rendered by most browsers, so previews wait for the converted version; non-HEIC files preview immediately
- Compression failures are caught per file, the file input is cleared so an unprocessed original can never be submitted, and the user gets an inline message
- Compression targets: 1 MB / 1600 px for event photos, 0.25 MB / 400 px for avatars and logos
- Server actions cap uploads at 5 MB per file; `next.config.ts` raises the Server Action `bodySizeLimit` to `11mb` to accommodate a full 10-photo batch
- If a CSP without `unsafe-eval` is ever introduced, the `heic-to` import must switch to `heic-to/csp`

#### Verified Organiser System
- Any user can apply at `/become-a-verified-organiser`
- Application collects motivation, experience, organisation name, and social links
- Admin is notified by email on submission; applicant receives a confirmation email
- Admins can approve or reject at `/admin/applications`
- Approval email sent to applicant; `profiles.is_verified_organiser` set to `true`
- Verified badge displayed on events and group pages

#### Groups
- Verified organisers can create groups at `/groups/create` (name, description, type, logo, postcode/display location, website, social, contact email) — creator receives a confirmation email with a shareable group link (`sendGroupCreatedEmail`)
- `/groups` discovery page — mirrors the `/events` layout:
  - Postcode + radius search and group-type filter (`GroupsFilter`)
  - Interactive Leaflet map of all matching groups with popups showing name, type, location, member count, and upcoming event count (`GroupsMap`)
  - "Featured Group" showcase card (`FeaturedGroupCard`) — the group with the highest recent-activity score (new members, events held, and participants joined in the trailing 30 days, weighted and computed in `getPublishedGroups`/`getFeaturedGroup` in `src/lib/events.ts`); only shown when no postcode/type filter is applied
  - Card grid (`GroupCard`) — logo, name, verified badge, type, location, member count, upcoming event count, description, and a "View" button; sorted by member count descending; paginated
- Group profile page at `/groups/[slug]` — shows logo, type, description, links, member count, join/leave button, impact stats (events hosted, bags collected, volunteer sessions, hours volunteered — aggregated from `event_stats` for the group's completed events), organisers section, members section (with avatar chips linking to profiles), and upcoming/past events
- Group owners can edit groups at `/groups/[slug]/edit` — updates name, slug, description, type, website/social/contact details, and logo changes are published immediately (`LogoUploadInput` is shared between the create and edit forms; logos are stored in the `group-logos` bucket as `{group_id}/logo.webp`)
- Group owners or admins can permanently delete a group (`deleteGroup` action, `DeleteGroupButton`) — removes the logo from Storage, cascades to `group_members`, and sets `events.group_id` to `NULL` on affiliated events (event history is preserved)
- Groups can be affiliated with events at creation time
- Group name and slug appear on `EventCard` and event detail
- Groups are joinable — `group_members` table with `role` (`'member'` \| `'organiser'`)
- `JoinGroupButton` (`src/components/groups/JoinGroupButton.tsx`) — optimistic join/leave toggle; unauthenticated users redirected to sign-in
- Creator is automatically enrolled as `'organiser'` on group creation
- Creators cannot leave their own group — enforced at application layer and by a DB trigger (`enforce_creator_cannot_leave`)
- Self-insert RLS policy restricts `role` to `'member'` only — prevents API-level self-promotion to organiser
- Rate-limited group joins (10 per user per hour — `isGroupJoinRateLimited` in `src/lib/ratelimit.ts`)
- Shared `GROUP_TYPE_LABELS` constant lives in `src/lib/constants.ts` (client-safe — no server-only imports) so both Server and Client Components can use it without pulling in the Supabase server client

#### National Impact Page
- `/impact` — public dashboard visualising aggregate community impact (no auth required)
- Hero + core stats band: total bags collected, volunteer sessions, events completed, and hours of cleanup (all-time, across all completed events)
- "Recent activity" section — bags collected and events completed within a selectable period (this month, last month, last 90 days, all time), plus a count of new volunteers
- "Top areas" — ranks local authority districts (falls back to postcode outcode) by bags collected, with event counts, for the selected period
- "Top organisers" — ranks users by completed event count (tie-broken by bags/attendees) for the selected period; shows avatar, verified badge, and links to each organiser's public profile
- "Most active groups" — ranks groups by completed event count and bags collected for the selected period; links to each group's profile
- "A growing community" — total active groups and verified-organiser counts
- "What we're finding" — horizontal bar breakdown of litter types recorded across all completed events' stats
- Each section (recent activity, top areas, top organisers, top groups) has its own independent period filter, driven by `orgPeriod`/`areaPeriod`/`statsPeriod`/`groupPeriod` search params, with anchor-linked pills that preserve scroll position
- Linked from the site footer

#### Geolocation-Assisted Postcode Search
- "Use my location" button available on the homepage postcode search (`PostcodeSearch`), the `/events` filter (`EventsFilter`), and the `/groups` filter (`GroupsFilter`)
- Uses the browser Geolocation API (`navigator.geolocation.getCurrentPosition`) to obtain coordinates, then calls the server-side `/api/reverse-geocode` route, which proxies `postcodes.io`'s nearest-postcode lookup to resolve the coordinates to a UK postcode
- Resolved postcode is filled into the postcode field (existing manual entry and geocoding-to-lat/lng flow is unchanged)
- Inline error handling for unsupported browsers, denied permission, unavailable position, and timeouts, with a manual-entry fallback always available

#### Email Notifications (via Resend, `src/lib/email.ts`)
- Organiser application submitted → admin notification + applicant confirmation
- Application approved/rejected → outcome email to applicant
- Event created → confirmation email to organiser (`sendEventCreatedEmail`)
- Event joined → confirmation email to participant
- Event left → notification email
- Event cancelled → notification to all confirmed participants
- Event date/time or location changed → notification to all confirmed participants (`sendEventUpdatedEmails`); rate-limited to once per 15 minutes per event (tracked via `events.reschedule_notified_at`)
- Group created → confirmation email to creator with a shareable group link, encouraging them to invite others to join (`sendGroupCreatedEmail`)
- In-process rate limiting (60-second cooldown per key) to prevent burst sends

#### Admin Panel
- `/admin/applications` — list all organiser applications (pending + reviewed)
- Approve/reject with one click; triggers email and profile update
- Access gated by `profiles.is_admin = true` (set manually in DB)

#### Infrastructure
- Optional dismissible beta banner (`SHOW_BETA_BANNER` in `src/lib/constants.ts`; currently disabled)
- Vercel Analytics and Speed Insights integrated
- Row-Level Security on all tables
- PWA manifest (`src/app/manifest.ts`)
- Open Graph meta in root layout and event detail pages
- `sitemap.ts` and `robots.ts` present
- JSON-LD structured data (`src/lib/structured-data.ts`): `Organization` + `WebSite` on the homepage, `Event` + `BreadcrumbList` on event pages, `Organization` + `BreadcrumbList` on group pages
- Supabase Edge Function `send-event-reminders` (`supabase/functions/send-event-reminders/`) — Deno function scheduled every 4 hours via pg_cron + pg_net. Finds published events that ended > 12 hours ago with no stats and emails the organiser a reminder to log impact. Sets `events.stats_reminder_sent_at` after sending so the reminder is never repeated.
- Rate limiting for event creation, event joins, and group joins

---

### Not Yet Built

The following features are absent from the codebase. Do not assume these exist when suggesting code.

#### Communication
- Email reminders for upcoming events
- Push notifications / browser notifications
- In-app messaging or comments on events

#### Social / Community
- Comment or discussion threads on event pages
- Following organisers or areas
- Volunteer reputation / badges

#### Discovery
- True "events near me" sorted by distance using live browser geolocation (geolocation currently resolves to a postcode, which is then used for the existing radius search — not distance-based sorting)
- Saved/bookmarked events
- Search by event title or keyword
- Category/tag filtering (beach, park, street, etc.) — event icons are display-only and are not a filterable category

#### Organiser Tools
- Waitlist management
- Attendee list visible to organiser
- Co-organiser / team support
- Recurring event scheduling

#### Impact & Stats
- Downloadable impact reports

#### Groups
- No group invitation system — membership is purely self-service (join/leave)
- No group-level event creation flow — events are linked to groups at event creation time (no "create event under this group" shortcut from the group page)

#### Admin / Moderation
- No event flagging or reporting mechanism
- No bulk admin actions

#### SEO & Sharing
- No page-specific X/Twitter Card metadata; the root defines `summary_large_image` defaults, while public pages set page-specific Open Graph metadata

#### Other
- Vitest unit tests are co-located in 18 `*.test.ts` files; there is no integration or end-to-end test suite
- No paid/premium tier or monetisation
- PWA service worker not implemented (manifest exists, offline support does not)
