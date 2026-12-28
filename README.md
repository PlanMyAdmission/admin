# Plan My Admission Admin

The internal admin for the Plan My Admission team at `admin.planmyadmission.com`. Staff sign in
here to call and follow up leads, read reports, and review AI tool runs. Ask PMA, the chat in the
corner, is a Duvi agent that answers questions from the same data. It talks to one backend, the PMA server gateway, through
its own BFF under `app/api/`; the browser never holds a backend token.

## Docs

- [`docs/structure.md`](./docs/structure.md): how code is organized and where new code goes
- [`docs/architecture.md`](./docs/architecture.md): visual hierarchy, response contract and the BFF
- [`docs/design-system.md`](./docs/design-system.md): the design contract

## Getting started

1. Bring up the PMA server (`server/`) with its own README; the gateway listens on port 48000.
2. Copy `.env.example` to `.env` and set `PMA_API_URL` and `SESSION_SECRET`
   (`openssl rand -base64 32`).
3. Export `GITLAB_NPM_TOKEN`, a DigiIQ GitLab token with `read_package_registry`. `.npmrc` uses it to
   install the `@duvi` chat packages.
4. Run `npm install` and `npm run dev`, or `docker compose up` on the external `pma-dev-shared`
   network.

## Ask PMA

The chat stays hidden until `CERONICA_AGENT_ID` names its Duvi agent. `DUVI_IDENTITY_SECRET` signs the
short token that tells Duvi who is asking, and the same value goes in the agent's signing keys. The
server's `docs/operations/runbooks/admin-assistant.md` sets up the agent.

## Checks

`npm run lint`, `npm run typecheck`, `npm run check:tokens`, `npm run format:check`,
`npm run spellcheck` and `npm run build`.
