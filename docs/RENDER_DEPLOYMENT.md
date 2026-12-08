# Render deployment

This repository's Render blueprint builds the application into `dist/` and
runs the standalone provider middleware through Vite's preview server. It
does **not** run `npm run dev`, expose Vite HMR, or serve transformed source
modules to visitors.

## Public-mode boundaries

- `GEV_PUBLIC_DEPLOYMENT=1` is required by the container entry point.
- Public mode omits the local MCP HTTP endpoint.
- Layer-count requests read cached counts only; they do not trigger provider
  warm-up fetches.
- Provider Settings key-write routes are not installed by Vite preview.
- The host allowlist is restricted to the Render service hostname.
- Embed framing is restricted to the Urban Alchemy GitHub Pages origin.
- No API keys are configured by this blueprint. The map starts with keyless
  sources; any future client-side token must be public by design and restricted
  to the deployed origin. Server credentials must be added only as Render
  secret environment variables after reviewing the provider's cost and access
  controls.

## Important limitation

Vite's preview server is intended for previewing production builds, not as a
general-purpose hardened production application server. This deployment mode
removes the development server's HMR/source-serving surface and disables local
administrative endpoints, but it is a controlled public preview while the
project's provider middleware is still coupled to Vite. Do not add private
credentials or treat this as a fully production-audited multi-tenant service.
A dedicated production API host is a separate hardening phase.

## Render

Create the service from this repository using the included `render.yaml`.
The public hostname is `ua-gods-eye-view.onrender.com`; change both
`GEV_ALLOWED_HOSTS` and the Render service name together if the hostname
changes. The allowed iframe parent is only
`https://serendipitous-adv.github.io`, not every website.

The free Render instance may sleep when idle, so the first map load after
inactivity can be delayed. No persistent disk is required by this initial
configuration.
