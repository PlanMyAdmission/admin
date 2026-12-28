# Admin design contract

The admin uses the density of a working application: Manrope for display, Geist for UI, white surfaces, navy text accents and coral for the main action.

## Overall composition

Retain the inset workspace introduced in the current shell. An 8px outer gutter separates navigation from a bordered work surface with 12px corners. The sidebar is 224px expanded and 48px collapsed. Its total expanded footprint is 240px including the shell inset and workspace gap. Desktop navigation rows are 30px; touch rows are 44px. Mobile removes the inset and opens navigation as an overlay.

Page sections share the workspace background. Dividers separate major tasks. Raised cards are appropriate for independent selectable items or contained summaries, rather than as a wrapper around every form section. Avoid cards inside cards. Put a field’s label, input, and help together; give the section heading more contrast than its labels.

Use a single scrolling page for ordinary settings. A split view may own the available height with independently scrolling panes. Tables and code blocks own horizontal scrolling; the shell never does. Reading and settings widths are named tokens. Full-width sections still use a shared horizontal gutter.

The current `IconButton` and `NoValue` primitives are retained. These consolidate repeated patterns without changing page identity.

## Typography

| Role                       | Font       | Size / line height | Weight  |
| -------------------------- | ---------- | ------------------ | ------- |
| Major page heading         | Manrope    | 32 / 40            | 500     |
| Compact page heading       | Manrope    | 24 / 32            | 500–600 |
| Section or overlay heading | Manrope    | 18 / 26            | 500–600 |
| Subsection heading         | Manrope    | 15 / 22            | 600     |
| Contextual workspace title | Manrope    | 14 / 20            | 500     |
| Body content               | Geist      | 15 / 22            | 400–500 |
| Controls                   | Geist      | 14 / 20            | 400–500 |
| Navigation                 | Geist      | 13 / 20            | 400–500 |
| Labels and supporting copy | Geist      | 13 / 20            | 400–500 |
| Metadata                   | Geist      | 12 / 16            | 400     |
| Code and identifiers       | Geist Mono | 12–13 / 16–20      | 400     |

Longer prose uses the reading line-height token, 1.7. Mono is reserved for code and identifiers; it is not the default for labels or status messages. Use tabular numerals for comparable values. Normal labels use sentence case. Uppercase tracking is reserved for occasional overlines. Avoid shrinking primary content to fit.

## Surfaces and color

The shell is mist, the workspace is white. Text is near black, then two slates. Components name the role (`--color-bg-raised`, `--color-text-muted`) and never the primitive, as described under Theme in `architecture.md`.

Primary actions are coral with white text, one per screen. Navy identifies focus, links and selected emphasis. Status colors retain their semantic meaning.

Structural dividers use the soft border token; control boundaries use the normal border; hovered and strongly selected boundaries use the strong border. Shadows belong to overlays and small raised controls. Avoid a shadow around every section.

## Sizing and rhythm

Use the 4px spacing grid. Label-to-control gaps are 8px; related controls are normally 12–16px apart; groups use 20–24px; major sections use 32px padding. The section gap and padding have explicit layout tokens.

Small controls are 32px, default controls 36px, and large controls 44px. Touch inputs become 44px. A segmented group sets its own height from the default tier rather than sizing its options, so it follows the touch promotion with everything else. Control corners are 8px, small elements 6px, panels 12px, and workspace corners 12px. Round corners are for avatars and capsule launchers.

## Interior UI grammar

The interior is a working surface, not a sequence of marketing sections. Chrome stays quiet and
content carries the hierarchy. A route should use the smallest number of
simultaneous surface levels that makes its tasks clear.

### Page and contextual titles

There are two page-title compositions.

`WorkspaceHeader` is persistent chrome for collections, object routes, and full-height
workspaces. It stays compact and sticky. Its `h1` names the current route or object, its leading
slot contains navigation such as the mobile sidebar trigger, and its actions contain only
route-wide controls. The body does not repeat that title. Every route still needs a unique
document title so Next.js route announcements remain useful.

`SettingsTitle` is an in-page orientation block for bounded settings and account pages. It uses
the major heading size, may include one line of supporting context, and may carry one quiet or
secondary route-wide action. On narrow containers it drops to the compact page-heading size.
Do not put both title compositions on one page.

An object route, such as a lead, uses the object's name in `WorkspaceHeader`.
The selected tab names the section. A section may repeat its own name only when that label introduces a distinct task or
editor inside the route, not merely to restate navigation.

### Section headings and descriptions

A major section uses an 18px heading and optional 13px description. The description explains
scope, consequence, or a non-obvious constraint. It does not paraphrase the heading. A
subsection inside an editor uses a 15px semibold heading. Field labels remain 13px and cannot
stand in for a section heading.

Use `BandHead` for full-width workspace sections and `SettingsGroup` for bounded settings
groups. Section actions sit on the heading row, align to its end, and remain secondary to the
heading. When the action cannot fit, it wraps below without separating the description from its
heading.

### Flat sections and bordered panels

Use a flat section when content is part of the page's main sequence, when adjacent sections can
be separated by a divider, or when the content already contains controls with visible edges.
This is the default for configuration forms and analytics sections.

Use a bordered panel when the contents form an independently selectable object, a bounded
summary, a scroll region, or a group whose boundary is necessary to understand an action. A
panel may use the raised background. Do not use a panel only to make an area look finished.

Never place a raised card inside another raised card. If a nested boundary is required, keep the
outer section flat and make the inner object the single panel. At most two background planes
should be visible inside the workspace at once, excluding an overlay.

### List rows

A list row has four possible zones: identity, supporting metadata, status, and action. Identity
comes first and receives the remaining width. Status and action stay at the trailing edge. A
row is at least 48px on desktop and 44px on touch devices. Rows use separators or one shared
container rather than individual cards.

Make the whole row a link only when it has one primary destination. If the row has multiple
actions, use a non-interactive row with explicit controls. Do not nest buttons or links inside a
row link. Hover may reveal a quiet action, but focus and touch must expose the same action.

At narrow widths, preserve identity and status first. Supporting metadata may move below the
identity. A timestamp may disappear only when it is not needed to distinguish records. Never
hide a failure, pending state, or primary action to make a row fit.

### Timestamps

Every timestamp renders through `DateTime` in `shared/ui/data`, in the viewer's time zone.
Tables of records and history show either the
full date and time (`DateTime withTime`) or, for leads, the day alone. A next step reads as `Today 16:00`,
`Tomorrow, 10:00` or `Thu, 31 Dec, 10:00` (`whenLabel`). Live lists, such as the account's sessions, use
`DateTime recent`: `5 minutes ago` within today, then `Yesterday, 18:40`, then `28 Nov, 14:32`,
and `28 Nov 2025` in an earlier year. Plain relative labels stay only for future dates.

### Form rows

A short setting uses a horizontal row: label and consequence on the left, control on the right.
Boolean choices, compact selects, and single-value inputs fit this pattern. Long text,
credentials, repeatable values, and related field groups use a vertical composition with the
label, control, hint, and error kept together.

Default compact controls are no wider than 16rem unless the value benefits from the available
measure. Long-form fields may use the full section width. A field error sits directly beneath
its control. Section-level errors sit above the action footer. On narrow containers, horizontal
rows stack and their controls become full width.

One form section has one submit action. Do not place a second primary action in the same action
scope.

### Save and dirty states

Editing starts quiet. Do not show an idle `Saved` message and do not reserve a visually empty
footer merely to hold one. Once values differ from the server state, enable the save action and
show discard only when reverting several edits is meaningfully useful.

While saving, keep the submitted values visible, disable repeat submission, retain the action
label, and expose `aria-busy`. On success, update the local baseline and announce a brief
`Saved` message through the existing live status region. On failure, preserve the draft and
show a persistent error nearest the action that failed. A destructive mutation never shares a
save footer and requires its own confirmation.

### Actions

Use one primary action per visible scope. Primary actions complete or advance the main task.
Secondary actions have an outline and support the main task without competing with it. Quiet
actions are unboxed until hover or focus. Text actions live inside prose or metadata and are not
used as the main submit control. Destructive actions use the danger treatment and specific copy
that names what will happen.

Icon-only actions use `IconButton`, an accessible label, and a familiar glyph. Do not use an
icon-only control when the action is uncommon or consequential. Disabled controls explain their
constraint nearby when the reason is not obvious. The variant names are `primary`, `positive`, `secondary`,
`quiet`, `text`, and `danger`, and the size names are `default`, `small`, and `large`. The
`ghost` variant alias and the `compact` size alias are gone: one tier, one name. `positive`
has no caller today; a confirming action stays `primary`.

### Tabs and segmented controls

Route navigation uses text links in a labelled `nav`, with `aria-current="page"` on the active
destination. Keep route tabs in one row and allow horizontal scrolling at narrow widths instead
of wrapping labels into an ambiguous grid.

Route tabs are the shared `Tabs` primitive, and their loading geometry is `TabsSkeleton`. The
`page` placement sits in a page's flow under its title. The `pane` placement is the header of a
split-view pane: it takes the pane header height, so its rule lines up
with the header of the pane beside it. The `bar` placement runs edge to
edge under the route header. All three draw the active underline over the rule rather than
above it. Every tab row in the workspace is a set of route segments, never a search parameter, so a
click shows the tab's own `loading.tsx` at once. A section's layout renders `SegmentTabs`, which
reads the open tab with `useSelectedLayoutSegment()`: the first tab is the section's own path and
the others are segments under it, and `keep` carries search parameters that outlive a tab, such
as a date range. `views/account`, `views/leads` and
`views/reports` are the working examples.

### Empty, loading, error, and success states

An empty state names what is absent, explains the next useful step only when needed, and offers
one action when the user can resolve it. Use the compact form inside a bounded panel and the
regular form when the state owns the page. Do not add decorative illustration to routine empty
states.

A loading state preserves the final page's geometry, including its title, rows, and action
positions. Every skeleton reveals after `--motion-delay-skeleton`, so a fast response never
flashes one; that delay is built into `Skeleton` rather than opted into per surface. Skeletons
do not invent more content than the final state can contain.

**A loading state reuses the real component's classes and its real static copy.** Section
headings, descriptions, table headers, field labels, tab links, and footer hints are known
before the data is, so they render as themselves rather than as grey bars, and only the
unknown values are skeletons. A skeleton never gets a class of its own: if the geometry cannot
be expressed with the classes the finished view uses, the finished view's markup is what needs
changing. Control-shaped placeholders use `SkeletonControl` so they sit on the same 32/36/44px
tiers as the controls they stand in for, and text-shaped placeholders use `SkeletonText` so
they occupy the same line box as the text they stand in for.

An error stays inside the scope that failed. A failed row remains in the list, a failed panel
does not replace the whole page, and a failed save keeps the draft. Danger callouts use an alert
role; warnings and informational callouts use a status role. Recovery copy names the action the
user can take.

Success is normally visible in the changed interface. Use a temporary live message only when
the result would otherwise be ambiguous. Every change
to a lead shows a toast (`showToast`) that says what was saved and offers Undo. States such as a stage or
Invited are plain words in the text colour, never a badge, pill or coloured dot. A number of waiting items on a tab
is a `Count`: the plain number, shown only above zero. Only show a count someone will act on. Late work uses the
warning text colour on the time itself.

### Tables and filters

Use a table when people need to compare the same fields across records. Use a list when records
have one dominant identity and heterogeneous supporting information. Table headers use sentence
case, align with their column values, and remain visible when the table owns a tall scroll area.
Numbers align to the end and use tabular numerals. Names and descriptions align to the start.

Every data table renders through `DataTable` in `shared/ui/data`, from a list of columns. A column may set a
`width`, a `narrowWidth` for phones, `numeric`, and `drop`, which hides it on a medium or a narrow container; give
its cells the same class. The first column names the record and takes the remaining space. The table is
fixed-layout, so loading more rows never moves a column. Names wrap; other long values end in an ellipsis.
A missing value says so in words where that helps ("No one yet") and is a faint dash (`NoValue`) elsewhere. A
loading skeleton renders the same columns as its table.

Tables fill the page from edge to edge without a box. Rows use separators and a shared hover state. When a row has
one main destination the name's link covers the whole row (`linked` and `name`), and a second link sits above it
(`above`).

Filters belong beside the collection title or directly above the results. Route-level filters
live in the URL so refresh, back, and shared links preserve them. Apply changes immediately only
for small, reversible filters. On narrow screens, preserve horizontal scrolling when comparison
is essential. Convert to list rows only when each record remains understandable without column
alignment.

### Modals

A modal holds a short task that interrupts the page: a reason, an invite, a role change. Its actions end
the body in the shared form footer. Anything long enough to scroll belongs on its own page.

### Responsive stacking

Respond to the available component container rather than assuming the browser width equals the
workspace width. At 40rem and below, settings rows, overlay footers, and paired actions may
stack. At 48rem and below, the sidebar becomes an overlay and workspace gutters reduce to 16px.
These are defaults, not permission to wait for overflow before adapting a component.

Preserve reading order when visual columns stack. Controls that become full width keep their
labels above them. Important actions remain visible without horizontal scrolling. Data regions
may scroll horizontally inside their own boundary. Touch controls use the tokenized 44px default
tier, and no new component introduces an unrelated touch height.

### Primitive map

| Need                         | Shared primitive                              |
| ---------------------------- | --------------------------------------------- |
| Contextual route header      | `WorkspaceHeader` through `SiteHeader`        |
| Bounded page title           | `SettingsTitle`                               |
| Full-width section           | `Band`, `BandHead`                            |
| Bounded settings group       | `SettingsGroup`, `SettingsCard`, `SettingRow` |
| Primary and secondary action | `Button` or the compatible `PanelButton`      |
| Icon-only action             | `IconButton`                                  |
| Empty collection or panel    | `EmptyState`                                  |
| Route tabs                   | `Tabs`, `TabsSkeleton`                        |
| Split-view pane header       | `head` in `pane.module.css`                   |
| Dashboard block              | `Panel`, `PanelEmpty`                         |
| Ranked amounts               | `Bars`, `BarsSkeleton`                        |
| Saved, with undo             | `showToast`                                   |
| Number of waiting items      | `Count`                                       |
| Timestamp                    | `DateTime`                                    |
| Scoped message               | `Callout`                                     |
| Loading geometry             | `Skeleton`, `SkeletonText`, `SkeletonControl` |
| Short contained task         | `Modal`                                       |

List rows stay semantic and local to their owning slice until a second consumer proves that
the same behavior and anatomy are reusable. Data tables share `DataTable`; each slice owns only
its column list and cells. Shared tokens and the rules above still govern their local CSS.

## Page-specific work

Finalization of the foundation does not imply that every existing page has completed visual review. Review each page at desktop and narrow widths before declaring its layout finished.

There is no component reference route. `app/tokens/` and this document are the foundation; review changes against the real pages rather than a showcase that has to be kept in step with them.

## Structural consistency

`WorkspaceHeader` owns title alignment, sticky positioning, action placement, and mobile wrapping for every workspace page. Actions follow the title. On an object route, such as a lead, the header carries a back link, the object's name, its state in words, and the page's actions.

Sidebar groups are separated with space. Only the active destination has a raised state.

This composition follows the emphasis on predictable headers and quieter navigation described in Linear’s March 2026 refresh: https://linear.app/now/behind-the-latest-design-refresh.

The neutral carbon ramp removes the previous green-blue cast while preserving signal blue and warm bone text. Vercel’s semantic color roles informed the separation of background, control, border, and text tokens: https://vercel.com/geist/colors. Raycast’s current redesign was also reviewed: https://www.raycast.com/blog/the-new-raycast.

## Page width ownership

The Account pages (Profile, Security) use the settings page width. The whole section owns the width constraint, not individual forms. Headers, fields, status, and actions consequently share an alignment boundary. Lists and reports use the available workspace width. Overview stops at `--layout-dashboard-max`, because a chart stretched wider is harder to read. Long prose keeps its reading measure. Every page starts from the shared gutter. Modals use the overlay gutter and an overlay size container so their internal layouts respond to the panel, not the browser.

## Applied reference findings

The measured reference review led to a smaller total navigation footprint, a lighter dedicated shell border, explicit 24px desktop and 16px mobile gutters, and a 44px header. Body content is 15px with a 22px line height; navigation and supporting copy remain 13px. A navigation entry stays selected on every route under it. Secondary buttons use outlined transparent surfaces to avoid competing with primary actions.
