<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Read the docs first

[`docs/structure.md`](docs/structure.md) is the authority on where code goes: the layers
(`views` · `widgets` · `features` · `entities` · `shared`), the import rules, and the slice
public-API convention. [`docs/architecture.md`](docs/architecture.md) covers the visual
hierarchy, the response contract and the BFF. There is no `src/` directory; application folders are at
the repo root.

# No comments

Do not write comments or JSDoc in any file, including source, config, Dockerfile, CI YAML, and env example. Rationale belongs in `docs/architecture.md` or the commit body. Functional directives that resemble comments (`# syntax=docker/dockerfile:1.7`, `eslint-disable`, the managed block above) are not comments and stay.

# No em dashes

Never use the em dash character in any file or in copy. Rewrite the sentence: a full stop, a comma, a colon, or parentheses depending on what the clause does. Two short sentences beat one em dash. The `next dev` managed block above is the one exception, since it is rewritten automatically.

# No mocks

Do not add mock, demo, fake, or placeholder data, auth, or flows. Wire against the real backend (the PMA gateway) or leave the surface unbuilt and say so. No demo bypasses, seeded fixtures, or hardcoded stand-in content shipped in the app.

# The browser holds no backend token

The admin talks to the PMA gateway only through its own BFF under `app/api/`. The access token is sealed into an httpOnly cookie server-side and unsealed in the BFF. A `NEXT_PUBLIC_` variable naming the gateway means the BFF has been bypassed. That is a defect, not a shortcut.
