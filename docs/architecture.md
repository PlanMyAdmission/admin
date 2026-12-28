# Plan My Admission Admin: Architecture

The admin is a Next.js App Router app with a backend-for-frontend (BFF) under `app/api/`. It talks to one backend, the PMA server gateway at `PMA_API_URL`.

## Visual hierarchy

The token layer in `app/tokens/` is derived, not picked. Two kinds of reference anchor it:
the Radix 12-step scale, which assigns every step a job (1 to 2 backgrounds, 3 to 5 component
fills, 6 to 8 borders, 11 and 12 text), and the type shipped by products that solve the same
density problem. In September 2026 those were measured from rendered pages instead of taken
from documentation: Linear's app tokens and app UI, GitHub's issues list (Primer), Vercel
Geist's text classes, and Radix Themes.

### Type: sizes, and a line height for every size

A single modular ratio cannot serve a dense console. Small sizes need tight steps so controls
stay compact; headings need wide steps so sections separate. Every reference does the same.

| Scale         | Sizes (px)                     | Small steps  | Heading steps |
| ------------- | ------------------------------ | ------------ | ------------- |
| Linear app    | 11, 12, 13, 15, 18, 20, 24, 36 | 1.08         | 1.2 to 1.5    |
| Vercel Geist  | 12, 13, 14, 16, 20, 24, 32, 40 | 1.08         | 1.2 to 1.33   |
| Radix Themes  | 12, 14, 16, 18, 20, 24, 28, 35 | 1.14 to 1.17 | 1.11 to 1.25  |
| GitHub Primer | 12, 14, 16, 20, 24, 32         | 1.14 to 1.17 | 1.2 to 1.33   |
| The admin     | 12, 13, 14, 15, 18, 24, 32     | 1.08         | 1.2 to 1.33   |

the admin's small sizes sit within a pixel of Geist's. A later page-by-page pass widened the heading band from a flat major third off 16px to the same
1.2 to 1.33 range Geist and GitHub Primer use, landing on 18/24/32. What changed alongside the
sizes is how they pair with line heights and which role gets which size.

| Size token                   | Size | Line height token              | Line |
| ---------------------------- | ---- | ------------------------------ | ---- |
| `--font-size-meta`           | 12px | `--line-height-meta`           | 16px |
| `--font-size-small`          | 13px | `--line-height-small`          | 20px |
| `--font-size-control`        | 14px | `--line-height-control`        | 20px |
| `--font-size-body`           | 15px | `--line-height-body`           | 22px |
| `--font-size-body-large`     | 15px | `--line-height-body-large`     | 24px |
| `--font-size-heading-small`  | 18px | `--line-height-heading-small`  | 26px |
| `--font-size-heading-medium` | 24px | `--line-height-heading-medium` | 32px |
| `--font-size-heading-large`  | 32px | `--line-height-heading-large`  | 40px |

`--font-size-body` and `--font-size-body-large` share the same 15px size and diverge only in
line height, 22px for running body copy against 24px for the section-title role; the odd pixel
values are the ratios and are exact in rem. Line heights sit on a 4px grid, as they do in Linear,
Geist, and Radix. They are written as unitless ratios (`calc(20 / 14)`) so text that inherits one
still scales with its own size, and they land exactly on the grid next to their pair. **Every
rule that sets a size token also sets its paired line height.** The old multipliers (1.5 body,
1.35 snug, 1.15 heading) put 14px body on 21px lines and 13px labels on 16.25px lines, so text
never lined up with 4px-grid controls. Long-form reading surfaces (`Markdown`) keep their own looser leading on purpose. Coarse-pointer devices
promote controls to 16px type on 24px lines.

### Roles: weight and colour before size

Hierarchy in a dense console comes from weight and colour more than size. Linear's sidebar
carries three levels inside one pixel: items at 13px medium, group labels at 12px medium in a
dim colour, meta at 12px regular in the dimmest.

| Role                        | Size / line | Weight   | Colour  |
| --------------------------- | ----------- | -------- | ------- |
| Contextual workspace title  | 14 / 20     | medium   | primary |
| Section heading (`Band`)    | 18 / 26     | medium   | primary |
| Sub-section (`h3`)          | 15 / 22     | semibold | primary |
| Minor heading (`h4`)        | 13 / 20     | semibold | primary |
| Body, list row              | 15 / 22     | regular  | primary |
| Field label                 | 13 / 20     | medium   | muted   |
| Description under a heading | 13 / 20     | regular  | muted   |
| Hint, meta, timestamp       | 12 / 16     | regular  | subtle  |
| Button                      | 14 / 20     | medium   |         |
| Small button, row action    | 13 / 20     | medium   |         |

`h1` to `h4` carry a safe default size and line height in `globals.css`. Composition primitives
apply the more specific role. Modal, `Band`, and settings-group titles use
`heading-small`; the compact page-title default uses `heading-medium`; bounded settings titles
use `heading-large`; and `WorkspaceHeader` uses the control pair for contextual chrome.

Section headings were 12px uppercase at 50% white until August 2026: smaller and dimmer than
the text they labelled, so pages read as one flat block. The first fix raised them to 20px,
which made repeated sections loud. The interior grammar now settles them at 18 / 26, between
15px subsection headings and 24px compact page headings. Contextual workspace titles remain
14 / 20 so persistent chrome recedes from content. The full role and composition rules live in
`docs/design-system.md`.

None of the references uses uppercase in product UI, and all-caps text reads 10 to 20% slower.
Labels, group labels, and table headers are sentence case, and monospace is for code, keys,
and IDs, never labels. The uppercase eyebrows that remain (field labels) predate this rule and are removed page by page.

### Controls: one height per density

| Token                             | Height | Use                                           |
| --------------------------------- | ------ | --------------------------------------------- |
| `--layout-control-height`         | 44px   | auth and creation controls                    |
| `--layout-control-height-compact` | 36px   | workspace inputs, selects, and default button |
| `--layout-control-height-small`   | 32px   | small buttons, icon buttons, row actions      |

32px was GitHub's and Geist's dense control and 28px was Linear's button at the time of this
measurement; both have since moved up one 4px step (36px compact, 32px small) during the
later page-by-page pass, while 44px remains Apple's minimum touch
target and Stripe's sign-in field. Before the original tokenization, workspace inputs were 36px
beside buttons written as 32px and 28px literals, so an input, its add button, and its remove
button never shared a height. Coarse-pointer devices raise compact to 44px and small to 36px.

Split-view pane headers use the route header's height, `--layout-header-height` (44px), so
the app has one header height rather than one per surface. A pane header is therefore one line. Every pane
header takes the height through `head` in `pane.module.css` and draws its rule inside it, so
headers in adjacent panes share one divider whatever they contain.

### Surfaces

The shell is `--color-bg-deep`, the workspace and everything on it is white. Sections separate with
borders and space, not with tints. `--color-bg-sunken` is for wells such as a document viewer.

### Borders, text and states

Four border strengths mix `--color-ink` with transparent: `--color-border-shell`, `--color-border-soft` for
separators, `--color-border` for controls, and `--color-border-strong` for hover and strong selection. Text has
three tiers: primary, muted and subtle. `--color-state-subtle`, `--color-state-hover` and
`--color-state-active` are the fills for rest, hover and selected.

Every status tone has `-wash` for a resting fill, `-wash-strong` for a badge, and `-line` for a border. Nothing
outside `app/tokens/` writes a raw `rgb()` tint.

### Theme

The admin has one theme, light, in Plan My Admission's navy and coral. Coral marks the one main action on
a screen; navy carries links, focus and selection.

**Tokens name a role.** Components read `--color-text-primary`, `--color-bg-raised` or
`--color-accent-text`, never a primitive. The tokens live in `app/tokens/`, and `index.css` is the only
file layouts import:

```
app/tokens/
  primitives.css    navy, coral, slate, mist, amber, danger, success, ink
  foundation.css    type, space, layout, radius, motion, and their media queries
  theme.css         every colour role
```

`npm run check:tokens` (`scripts/check-tokens.mjs`) fails if a role is defined twice, if a stylesheet or
component reads a custom property nothing defines, or if a text or focus pair falls below WCAG AA.
`--report` prints every ratio.

### Relative timestamps

The admin has one wall clock: `useClock` in `shared/lib/use-clock.tsx`. Nothing else reads the time
during render. `i18n/request.ts` sets no `now`.

**Why no request-time `now`.** `NextIntlClientProvider` sits in the root layout, and layouts do
not rerender on navigation (`node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md`).
A `now` set in request config is therefore the time of the last hard load, for the life of the
tab. next-intl's `useNow` seeds every newly mounted component with that value
(`useState(globalNow || getNow())` in `use-intl`) and only corrects it after the first
`updateInterval`. Adding an interval shortened the symptom but kept it: rows mounted by a tab
switch, a filter change, or infinite scroll measured from page load, so a record created twelve
minutes into the session read `in 12 minutes` until the first tick.

**How the clock works.** `useClock(intervalMs)` is a `useSyncExternalStore` over one shared ticker
per interval, the store React documents for values that change outside it. Its two snapshots
are the whole design:

- The server snapshot is the request time. `WorkspaceLayout` reads it through `requestClock()`
  (`connection()` first, as Next documents for per-request `Date.now()`) and hands it to
  `ClockProvider`. React uses the server snapshot for the server render and again for the
  hydration pass, so both produce the same `25 minutes ago` from the same instant: no mismatch,
  no `suppressHydrationWarning`, and no absolute-to-relative swap. After hydration React moves to
  the client snapshot, and the text only changes if a minute boundary passed in between, which is
  a real update rather than a format flicker. The provider sits in a layout that does not
  rerender, but that is safe here: React reads the server snapshot only while hydrating, never
  for components mounted by a later navigation.
- The client snapshot is never older than one interval: reading a ticker that has gone past its
  interval refreshes it, so a component mounting on a navigation starts from the real time.
- One timer serves every subscriber of an interval and stops when the last one unmounts. It also
  ticks on `visibilitychange` and `focus`, because browsers throttle timers in background tabs.

Outside the workspace there is no provider, the server snapshot is `null`, and `DateTime` renders
the exact date. That is the progressive-enhancement fallback GitHub's `relative-time` element
uses, and it is correct, only less friendly.

**Time zone.** Relative labels do not depend on a zone, but dates and clock times do, and the
server cannot know the viewer's. `ClockProvider` writes the browser's IANA zone to the `tz` cookie
whenever it differs from what the server saw, and `requestClock()` reads it back, validated through
`Intl.DateTimeFormat` because a cookie is untrusted input. `useTimeZone()` follows the same
two-snapshot pattern, so a date renders on the server from the cookie zone and hydrates
without a change. Only the very first workspace load in a browser has no cookie.

`useDisplayTimeZone()` returns the viewer's zone, or `Asia/Kolkata` for
that first cookieless render, and `shared/lib/calendar.ts` turns an instant into the parts of a
date in that zone through one cached `Intl.DateTimeFormat` per zone. `DateTime` and the
follow-up labels read those parts through `calendarDay()`, so they agree on which day an instant
belongs to.

`DateTime` has four formats, all in the viewer's zone. `recent` is a
relative label within the viewer's today, then `Yesterday, 18:40`, then the date and time, so a
live list shows freshness without losing the day; `withTime` puts how long ago in its title.

`RELATIVE_TICK_MS` is 30s and is used by `DateTime`. Relative labels have minute resolution, so
30s bounds staleness to half a step.

**Resolution is one minute.** Anything within a minute of now reads `now`, in either direction.
A seconds label could not stay truthful on a 30s tick, and the minute floor also absorbs ordinary
drift between the browser clock and the server's. Beyond a minute, the label says `ago` or `in`
as the data does.

### Overlays

Every overlay is a native `<dialog>` opened with `useDialog`: `Modal`, the command menu, and the
chat on a phone.

## Response contract

The backend speaks one envelope, produced by the server's `packages/shared`. The admin adopts it verbatim
rather than inventing a second shape, so the client has exactly one thing to parse no matter
which service answered.

```
success   { "data": <T>, "rid": "<request id>", "meta": <optional> }
error     { "error": { "code": "SOME_CODE", "message": "…", "rid": "…" } }
```

`rid` is the correlation id. The gateway takes it from the `x-request-id` header and generates
one when absent, so **the admin mints a request id per BFF call and forwards it**; the same id
then appears in the admin's response, the gateway's logs, and Sentry. Verified against the live
gateway: sending `x-request-id: admin-verify-001` came back as `"rid":"admin-verify-001"`.

Three things about this contract that are easy to get wrong:

- **Login nests the user one level deeper.** The controller calls
  `res.success({ access_token, refresh_token, device_id, data: user })`, so the user lands at
  `body.data.data`, not `body.data`.
- **Refresh names the same thing differently**: `body.data.user`. `sessionUserOf()` accepts
  either.
- **Validation errors arrive as `VALIDATION_ERROR` with the field inlined into the message**
  (`"email: Invalid email address"`), not as a field map. Surface the message as-is.

Every call to a backend, from a server render or the BFF, goes through `fetchUpstream()`, which
gives the backend 30 seconds to answer before failing with `UPSTREAM_TIMEOUT` (504). Without
it a stuck backend held a page for as long as undici waits, which is 300 seconds. The deadline
covers the response headers only, so a slow body still streams. The slowest backend call seen
in production over three days took about 6 seconds.

On the the admin side: `shared/api/upstream.ts` unwraps the envelope and throws a typed `ApiError`
carrying `code`, `status`, and `rid`; `shared/api/respond.ts` re-emits the same envelope from
the BFF; `shared/api/browser.ts` is the client counterpart. the admin's own failures use the same
shape with admin-specific codes (`NOT_AUTHENTICATED`, `UPSTREAM_UNREACHABLE`,
`UPSTREAM_TIMEOUT`, `MALFORMED_RESPONSE`).

## Auth: the BFF

The gateway already allows `https://admin.planmyadmission.com` in its CORS list, so the browser _could_
call the backends directly. It must not. The portfolio rule is that the browser never holds
a backend access token, so every call goes through the admin's own `app/api/` and the token
stays server-side.

The identity service decides the shape:

- `POST /auth/password/login` returns `access_token` in the response body. Without an
  `x-device-id` header it also sets `refresh_token` + `device_id` as cookies scoped to
  `COOKIE_DOMAIN=.planmyadmission.com`, which the admin deliberately avoids. See below.
- The BFF's job is narrow: capture `access_token`, seal it into the admin's own httpOnly
  cookie, and unseal it into an `Authorization` header when proxying.

**The admin identifies as an `app` audience, not `web`.** The identity service sets
`audience: device_id ? 'app' : 'web'`, and that single line decides everything downstream. By
minting a device id and sending `x-device-id`, the admin receives the refresh token **in the
response body** instead of as a `.planmyadmission.com` cookie. The admin then seals access token, refresh
token, device id, and user id into one `pma_admin_session` JWE scoped to its own origin.

The browser therefore holds exactly one opaque cookie, verified as a 5-part compact JWE with
no access token, refresh token, user id, or email recoverable from it. Nothing is scoped to
`.planmyadmission.com`, so no credential is forwardable to another host.

Rotation is silent. Every BFF call runs `freshSession()`, which rotates when the access token
is within 60 seconds of expiry, then proxies. Two consequences of the upstream design matter:

- **The 30-second grace window is load-bearing.** After rotation the old refresh token stays
  valid briefly and returns an access token with **no new refresh token**. The admin must retain
  the token it already holds rather than overwrite it with `undefined`. `sessionFrom()` falls
  back for exactly this.
- **Concurrent requests share one rotation.** The grace window alone does not make a race safe:
  a request served from it keeps the old refresh token, and if its cookie reaches the browser
  after the winner's, the browser holds a token that dies 30 seconds later and the next
  rotation signs the user out. Proxy runs on every request, prefetches included, so a page
  near expiry used to send dozens of refreshes at once (98 in 3 seconds was seen in
  production, with 24 sign-outs in two days). `rotate()` now keeps the rotation for each
  refresh token for the length of the grace window and hands every request the same result.
  The map lives on `globalThis` because `proxy.ts` and the route handlers are bundled
  separately and would otherwise each hold their own.
- **A refresh that genuinely fails clears the cookie** rather than looping, so a revoked or
  expired session degrades to a clean signed-out state.

There is one upstream, so there is one proxy handler: `app/api/main/[...path]/route.ts`, built
by `createProxy('main')` in `shared/api/proxy.ts`. A second upstream would get its own handler,
because explicit handlers beat one dispatcher with a routing table.

**Every upstream call carries the user's IP.** Because the BFF calls the gateway from the
server, nginx in front of the gateway sees the VM's own address, and without help every session,
rate limit and log line upstream would carry that one address. `buildHeaders()` sets
`x-forwarded-for` to the last entry of the `x-forwarded-for` the admin received, which is the address
the admin's own nginx saw, so a value the browser wrote itself never travels upstream. The gateway
only reads it because they list the VM's address in `TRUSTED_PROXY_IPS`; anyone else sending the
header is ignored. `clientIp()` reads it through `headers()`, which works in route handlers, Server
Components and `proxy.ts` alike. `admin.planmyadmission.com` is proxied by Cloudflare, so the address
the admin's nginx sees is a Cloudflare edge until nginx's `realip` module swaps in the visitor's own
from `CF-Connecting-IP`. Without that every
user would share one edge address and one rate limit upstream.

Authorization is not read from the token. The JWT carries identity, and the signed-in user comes
from `GET /user/get-info`. The server's roles for staff are `admin` and `counsellor`; there are no
organizations, capabilities or tenants. A 403 from the gateway is the truth and must be surfaced,
never swallowed.

Guarding follows the Next 16 split. `middleware.ts` is deprecated in favour of `proxy.ts`,
and the docs are explicit that proxy runs on every request including prefetches, so it does
optimistic cookie checks and redirects only. Real authorization lives in a cached Data Access
Layer (`verifySession()` in `shared/session/`) called from the segments that need it.

### Ask PMA

The chat talks to Duvi from the browser, so it needs to prove who is asking without holding a backend
token. `GET /api/duvi-identity` checks the session, then signs a short token with
`DUVI_IDENTITY_SECRET`. Duvi verifies it and swaps it for a PMA token at the server's
`POST /auth/exchange` before each tool call, so the assistant can never do more than the person asking.
The footer holds the button that opens the chat, so it's hidden while the chat is open. With
`CERONICA_AGENT_ID` unset the footer, the panel and the shortcut are all absent.

Like Duvi Studio, the panel also answers Duvi's page tools through `use-page-control`: the assistant can
read the open page and scroll it. Unlike Studio, `use-page-control` refuses to click, type or choose,
because the assistant reads text that visitors wrote and could be tricked into changing a lead.

### Strategies

The identity service runs three strategies, and the admin uses all three:

| Strategy     | Endpoint                                                 | The admin                                        |
| ------------ | -------------------------------------------------------- | ------------------------------------------------ |
| password     | `/auth/password/{login,forgot,reset}`                    | Sign in, forgot password, reset password         |
| verification | `GET /auth/verification/verify?token=`, `.../resend`     | Verify email, and resend it                      |
| oauth        | `POST /auth/oauth/google`, takes an authorization `code` | Google sign-in, for existing staff accounts only |

There is no registration endpoint and no OTP, so the admin has no sign-up form and no phone
sign-in. Google sign-in only works for an email that already has a staff account; any
other email gets a 403 with `NOT_STAFF`, which the callback page shows as it arrives.

The password form must mirror the backend's zod schema exactly: 8 to 64 characters, at least one
lowercase, one uppercase, one digit, one special character, no spaces. `shared/lib/password.ts`
holds those rules.

Google sign-in redirects to `/auth/google/callback` on the admin's own origin
(`GOOGLE_REDIRECT_URI` in `shared/config/site.ts`), which posts the code to
`/api/auth/google`. The browser needs `NEXT_PUBLIC_GOOGLE_CLIENT_ID` to build the consent URL.

## Routing and redirect safety

Redirect loops are the failure mode this area is most prone to, and the admin hit two real ones.
Both had the same root cause: **two different authorities disagreeing about whether you are
signed in.** The rule that prevents it is that exactly one authority decides.

`verifySession()` is that authority. `proxy.ts` is only a cheap negative guard. It can send
you _out_ of the app, never _into_ it.

| Actor             | May decide                                    | Never decides          |
| ----------------- | --------------------------------------------- | ---------------------- |
| `proxy.ts`        | there is no usable cookie → leave `/overview` | that you are signed in |
| `verifySession()` | signed in / not, via `GET /user/get-info`     |                        |
| views + layouts   | where to go, using `verifySession()` only     |                        |

Concretely, `proxy.ts` unseals the cookie and does three things: clears an unusable cookie,
redirects off protected routes when there is no session, and rotates inline when the access
token is inside the 60s skew window, sealing the result onto both the request and the response.
It never redirects anyone _to_ `/overview` (`HOME_PATH`). That bounce lives in the login view,
which uses `verifySession()`, the same authority the workspace layout uses, so the two ends
cannot disagree.

The two loops that existed:

- **Unusable cookie.** Proxy checked only that a cookie _existed_; the layout checked that it
  _decrypted_. A cookie sealed with a rotated `SESSION_SECRET` satisfied one and failed the
  other, ping-ponging forever. A Server Component's `redirect()` cannot clear a cookie, so
  nothing broke the cycle. Now proxy unseals and clears.
- **Expired access token.** Fifteen minutes after signing in, the cookie still decrypted fine
  but `GET /user/get-info` returned 401, so the layout redirected out while proxy kept
  redirecting back. **This would have hit every user, every session.** Proxy now rotates the
  session itself before the render, so the cookie the layout reads is already fresh.

An earlier fix routed this through a redirect to a `GET /api/auth/refresh?next=…` handler,
on the reasoning that proxy runs on every request including prefetches and the Next docs are
explicit it is not for data fetching. That cost a full extra round trip that painted nothing,
and it is gone: `proxy.ts` calls `rotate()` inline and writes the sealed cookie to both
`request.cookies` (so the render sees it) and `response.cookies` (so the browser replaces it).
One click stays one request.

`POST /api/auth/refresh` remains, as the explicit way for a client to force a rotation. It
takes no `next` parameter and returns the standard envelope; a rotation that genuinely fails
clears the cookie rather than looping, which converts a would-be infinite loop into a clean
signed-out state.

## SEO

The admin is a product behind a login, so most of the work is keeping the app _out_ of the index
rather than getting it in.

- `robots.ts` is an allowlist: `/` is crawlable; `/account`, `/api/`, `/auth/`,
  `/forgot-password` and `/reset-password` are disallowed by name, for standard and AI crawlers
  alike.
- `robots.txt` stops fetching, not indexing. A URL linked from elsewhere can still be
  indexed. So every authenticated segment also spreads `NOINDEX` from `shared/lib/seo.ts`
  into its `metadata`. Both, always.
- `sitemap.ts` has exactly one entry and should stay that way.
- JSON-LD declares `WebSite` and `WebApplication` for the admin but references the Organization
  by `@id` at `https://planmyadmission.com/#organization` rather than declaring a second copy. One
  brand, one entity, otherwise the two hosts compete.
- No Google Search Console token here; the marketing site's belongs to that property.

## Shared interface foundation

The shared control system lives in `shared/ui/action/Button.tsx` and
`Button.module.css`. Primary actions are coral with white text. Secondary
controls use a raised surface and a visible boundary. Quiet actions have no
resting boundary; destructive actions retain a semantic red treatment. The
existing `PanelButton`, `ActionButton`, `LinkButton`, and auth submit control use
this same foundation. Disabled links have no destination and pending
buttons expose `aria-busy`.

Structural dividers, control borders, and strong boundaries use distinct token
levels. Controls use the shared control surface, radius, focus ring, and size
scale. Auth fields reuse the field control CSS with a taller input size.
`Field` connects direct child controls with matching IDs to their hint and error
text; composite controls must supply their own accessible descriptions.

Dialogs use `useDialog`, using the native modal top layer for focus
containment, background inertness, and nested overlays. Escape dismisses only the
top modal. Closing or unmounting restores the previously focused control where
it still exists. Mobile navigation hides closed links from keyboard navigation,
contains focus when open, and supports Escape. Shell shortcuts yield to editing
fields and modal overlays.

`PageBody` accepts `settings`, `reading`, and `workspace` layouts. `Band` accepts
`section`, `panel`, and `plain` surfaces. Existing pages retain their default
composition; page-specific layout migrations are a separate pass. `DataTable`
provides a labeled scroll region, headers, row treatment, and visible caption.
`EmptyState` provides a title, explanation, optional icon, and a single action.
Neither primitive generates business data or infers success from an empty result.

Saving semantics belong to the feature that owns the mutation. Immediate changes
must identify themselves as immediately applied. A Save/Discard surface can only
promise to discard staged changes. The shared controls expose pending states.

There is no in-app component reference route. A development-only `/design-system` page existed
for one review cycle and was removed: it was a second place to keep in step with the tokens, and
the tokens themselves plus `design-system.md` are the contract. Review the foundation against
`app/tokens/` and the real pages.

The admin design contract is documented in [design-system.md](design-system.md), and `app/tokens/` is the single source for the font scale and surface tokens it describes.
