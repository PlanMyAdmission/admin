# Plan My Admission Admin: Code Structure

How code is organized and where new code goes. For the system it plugs into (backends,
auth, deployment) see [`architecture.md`](./architecture.md).

## The shape

The admin follows Feature-Sliced Design, adapted for the Next.js App Router, so it can grow
domain by domain without a flat layout turning into a tangle.

Two deliberate adaptations:

- **There is no FSD `app` layer.** Next's root layout is the composition root, so the
  layer that would collide with `app/` simply does not exist.
- **FSD's `pages` layer is called `views`.** `pages` is a reserved Next.js directory name
  and the collision is the single most common FSD-on-Next mistake.

**There is no `src/` directory.** Next.js treats `src/` as optional and `create-next-app`
defaults to no; this repo keeps application folders at the root. Only `app/`, `pages/`,
`public/`, and `src/` are special to Next. `views/`, `widgets/`, `features/`, `entities/`,
and `shared/` are ordinary folders and collide with nothing.

```
app/                    Next routing and the BFF. No business logic.
proxy.ts                Optimistic session redirects only.
views/                  Route composition. One slice per route.
widgets/                Large composed blocks reused across routes.
features/               User scenarios. A thing a person does.
entities/               Domain models and their queries.
shared/                 Business-agnostic primitives.
public/                 Static assets. Stays at the root.
scripts/                Repository checks run in CI, such as `check-tokens.mjs`.
docs/
```

## The layers

Ordered high to low. **A layer may import from layers below it, never from above, and
never sideways from another slice on its own layer.** Widgets are the one exception, described
under [A widget may contain another widget](#a-widget-may-contain-another-widget).

| Layer       | Holds                                               | Example                                                 |
| ----------- | --------------------------------------------------- | ------------------------------------------------------- |
| `app/`      | routing, layouts, BFF handlers                      | `app/(workspace)/(dashboard)/account/security/page.tsx` |
| `views/`    | one slice per route, composing widgets and features | `views/account/`, `views/leads/` (planned)              |
| `widgets/`  | composed blocks used by more than one view          | `widgets/app-shell/`, `widgets/lead-table/` (planned)   |
| `features/` | a user scenario: form, mutation, its local state    | `features/password-change/`                             |
| `entities/` | domain model, types, queries                        | `entities/user/`, `entities/lead/` (planned)            |
| `shared/`   | UI kit, clients, session, utilities, config         | `shared/ui/action/Button.tsx`                           |

Today the only entity is `user`. `entities/lead` and `entities/tool-run`, and the Leads, Tool
runs, Team and Overview views, are planned and not built yet; the examples below that name them
describe where they will go.

The distinction that matters most: **`entities/lead` (planned) owns the lead type and the
queries that read leads. `features/lead-status-change` (planned) owns the control and the call
that moves a lead to a new status.**
Features import entities. Entities never import features. Almost every "where does this go"
question resolves against that one rule.

### Slice anatomy

Every slice in `views/`, `widgets/`, `features/`, and `entities/` is a folder with an
`index.ts` that is its **only** public surface:

```
features/lead-status-change/
  api/          calls through a shared client
  model/        hooks, state, validation. No JSX.
  ui/           components + co-located .module.css
  index.ts      the public API
```

Import `@/features/password-change`. Never `@/features/password-change/ui/PasswordChangeForm`.
Reaching past the barrel is the thing that turns a layered codebase back into a flat one.

`shared/` is the exception: it has segments (`api`, `ui`, `lib`, `config`, `session`)
rather than slices, and its files are imported directly. `shared/session/index.ts` is the one
barrel there, because a caller wants the session surface as a unit; every `shared/ui/` component
is imported by its full path.

Entities also expose `server.ts` and `client.ts` next to `index.ts`, so server-only queries and
client hooks never ride in the same bundle as the other side. Those three files are the whole
public surface of an entity.

A widget or feature may carry the same split for the same reason. `widgets/app-shell` exposes
`ShellFrame` from `server.ts` because it reads cookies and the session, while its navigation
components stay on `index.ts`; without the split, any Client Component importing `PageBody`
would pull `server-only` into the browser bundle. The lint rule permits `server` and `client`
beside `index` on every layer that has slices.

### Entities that know about each other: `@x`

Some domain types genuinely belong to more than one entity: a tool run (planned) is run for a
lead and carries it. The rule against sideways imports still holds, and the
exception is explicit rather than silent. An entity that another entity may read publishes a
file per reader under `@x/`, named after the reader and exporting only what that reader
needs:

```
entities/lead/@x/tool-run.ts   export { type Lead }
entities/tool-run/model/…      import … from '@/entities/lead/@x/tool-run'
```

No entity uses `@x` yet; the example is the planned `lead` and `tool-run` pair.

The file is the contract. Grepping `@x/` lists every cross-entity dependency in the codebase,
and a new one is a new file a reviewer sees, not an import that slips into a model. Only
entities use `@x`; a feature or view that needs two entities imports both barrels.

### A widget may contain another widget

A widget is a large block, and a large block is often made of smaller ones: the planned
Overview could combine `widgets/series-chart` with the planned `widgets/lead-table`. So a widget may import another widget, always through that widget's `index.ts` (or its
`server.ts` and `client.ts`), and never in a circle. This is the explicit public API strategy the
Feature-Sliced Design guide gives for cross-imports on the widgets layer
([Cross-imports](https://feature-sliced.design/docs/guides/issues/cross-imports)). Composing the
pieces in the page instead, by passing the inner widget in as a slot, does not work for these
blocks: the inner piece renders per item, so it would have to be a function, and a server
page cannot pass a function to a client component. Every other layer keeps the rule against
sideways imports, and an entity still reaches a sibling only through `@x`.

### The rules are enforced

`eslint.config.mjs` encodes the layer order with `no-restricted-imports`, one block per
layer: no layer imports from a layer above it, no slice imports a sibling slice except a widget
importing another widget, nothing reaches past an `index.ts` (or a slice's `server.ts` and
`client.ts`), and an entity reaches a sibling only through that sibling's `@x` file.
`import/no-cycle` fails any widget that imports, directly or through others, a widget that
imports it. `npm run lint` fails on a violation, so the structure above is checked on every
change rather than remembered.

### Route files are re-exports

`app/**/page.tsx` composes nothing. It re-exports from a view, and `layout.tsx` and
`loading.tsx` do the same:

```tsx
export { AccountSecurityPage as default } from '@/views/account';
```

With the number of routes the admin will carry, this keeps `app/` readable as a map of the
entire URL surface instead of forty files of mixed JSX and data fetching.

### A slice may serve a route subtree

The rule above is one slice per route, and the exception is a set of segments that share a
layout and a stylesheet. `views/account/` is the case: one `AccountLayout` with its
`SegmentTabs`, three section pages (Profile, Security, Appearance), their loading states, and one
`account.module.css` they all draw from. The planned lead detail route follows the same shape:
one layout naming the lead, with tabs for its runs and its notes.
Splitting it into a slice per segment would either duplicate that stylesheet or push it into
`shared/`, where a single route's styling does not belong.

The test is the layout. If the segments share one, they are one slice. If they only share a
prefix, they are not.

## Where new code goes

| You are adding…                     | It goes in                                                |
| ----------------------------------- | --------------------------------------------------------- |
| A new URL                           | `app/…/page.tsx` re-exporting a new `views/<route>/`      |
| A tab of a tabbed route             | a segment folder and a tab in the slice's `SegmentTabs`   |
| A top-level workspace page          | its route, a `NAV_GROUPS` entry, and `PROTECTED_PREFIXES` |
| A page's layout and composition     | `views/<route>/`                                          |
| A block two or more views share     | `widgets/<name>/`                                         |
| A form, a mutation, a user action   | `features/<scenario>/`                                    |
| A type or query for a domain object | `entities/<domain>/`                                      |
| A button, input, formatter, client  | `shared/`                                                 |
| A call to a backend                 | the slice's own `api/`, using a client from `shared/api/` |

If something is used by exactly one view, it belongs to that view. Promote it to `widgets/`
or `features/` on the second consumer, not in anticipation of one.

`NAV_GROUPS` lives in `widgets/app-shell/nav.ts` and today holds one entry, Account.
`PROTECTED_PREFIXES` in `proxy.ts` lists the prefixes the proxy sends signed-out visitors away
from.

## Naming

- Folders are kebab-case: `password-change`, `app-shell`, `auth-shell`.
- Components are PascalCase files with co-located CSS Modules: `ThemePicker.tsx` +
  `theme-pick.module.css`, or `LeadTable.tsx` + `LeadTable.module.css`.
- Segment folders are always `api`, `model`, `ui`.
- No file is named `utils.ts`. Name it for what it does.

## Styling

CSS Modules only, per the portfolio frontend rules. No utility-class framework, no inline
style objects for anything reusable. Color, spacing, radius, and motion come from
`app/tokens/`, one file per concern behind `index.css`; theme files hold roles and never a
component's colour. The semantic, type, and
layout layers are the admin's own. A console needs a denser type scale and state colours that a
marketing site never did. No hard-coded hex values in slice CSS.

Icons are not drawn here. Interface glyphs come from `lucide-react`. One rule in
`app/globals.css` binds `.lucide` to `--icon-stroke-width`, so weight is a token rather than a
per-call-site attribute; a component that needs a heavier mark at a small size overrides
`stroke-width` in its own module against `--icon-stroke-width-dense`. Hand-written SVG is
reserved for graphics that no icon set carries, such as the four-colour Google mark on the
sign-in button, which Google's branding requires.

The app shell owns the vertical axis and refuses the horizontal one. `.inset` and `.nav` are
declared `overflow: clip auto`, not `overflow-y: auto`, because a lone `overflow-y` makes the
other axis compute to `auto` and the pane becomes silently scrollable sideways. A genuinely wide
child (a data table, a code block) gets its own `overflow-x: auto` wrapper. `html` carries
`overscroll-behavior-x: none` so a horizontal trackpad gesture that no scroller consumed cannot
drag the whole shell or trigger swipe-back. The vertical axis is deliberately left alone.

## Server and client

Server Components are the default and own data reads. Client Components own interactivity
and stay leaf-like. Push `'use client'` as far down the tree as it will go. A view is
normally a Server Component that composes client leaves from `features/`.

Authorization is never decided in a Client Component. It comes from `verifySession()` in
`shared/session/`, server-side.

## Enforcement

The layer and import rules are checked by `npm run lint`, as described under
[The rules are enforced](#the-rules-are-enforced). The rest hold by review. The slice public API
and the no-duplication rule are the parts most likely to erode first.
