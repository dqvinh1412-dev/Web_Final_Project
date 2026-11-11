---
title: 'Render Docker Deployment'
type: 'feature'
created: '2026-11-11'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The project lacks a `Dockerfile`, `.dockerignore`, and Nginx SPA routing configuration needed to deploy the React + TypeScript + Vite application as a Docker Web Service on Render Dashboard.

**Approach:** Add a multi-stage `Dockerfile` (Node 22.16-alpine builder with Vite build-time env arguments and Nginx 1.27-alpine runtime supporting Render's dynamic `PORT`), an Nginx configuration template with SPA `try_files` fallback (`nginx.conf.template`), and a `.dockerignore` file to keep the build context clean and fast.

</frozen-after-approval>

## Implementation Notes

- Created multi-stage `Dockerfile` using `node:22.16.0-alpine` (matching `.node-version` and `package.json` engines) for building the Vite bundle and `nginx:1.27-alpine` for serving static assets.
- Configured `ARG`/`ENV` for `VITE_USE_MOCK_AUTH` and `VITE_API_BASE_URL` so Render Dashboard environment variables are automatically injected at Docker build time.
- Added `nginx.conf.template` copied to `/etc/nginx/templates/default.conf.template` with `ENV PORT=10000` and `ENV NGINX_ENVSUBST_FILTER=^PORT$` so Nginx dynamically binds to Render's `$PORT` without corrupting Nginx internal variables (`$uri`). Included SPA fallback (`try_files $uri $uri/ /index.html`), `/healthz` endpoint, and `/assets/` immutable caching.
- Added `.dockerignore` excluding `node_modules`, `dist`, `.git`, `.env`, deployment/docs metadata, and BMAD workspace directories to optimize Docker build context.
- Updated `render.yaml` from `runtime: static` to `runtime: docker` with `dockerfilePath: ./Dockerfile` and `healthCheckPath: /healthz`.

## Review Triage Log

- `render.yaml` out of sync with Docker Web Service (`medium` -> patched): Updated `render.yaml` to `runtime: docker`, `dockerfilePath: ./Dockerfile`, and `healthCheckPath: /healthz` with `VITE_*` envVars.
- Missing security headers in `nginx.conf.template` (`low` -> patched): Added `server_tokens off;` and `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy` headers directly in the `location` blocks.
- `.dockerignore` missing non-source root files (`low` -> patched): Excluded `Dockerfile`, `nginx.conf.template`, `render.yaml`, `README.md`, and `skills-lock.json` so non-code edits do not invalidate the `COPY . .` layer; kept `src/test/` because `tsconfig.app.json` includes all of `src` during `tsc -b`.
- Missing `HEALTHCHECK` instruction in `Dockerfile` (`low` -> patched): Added `HEALTHCHECK` probing `http://127.0.0.1:${PORT}/healthz`; rejected switching away from official `nginx:1.27-alpine` entrypoint as unnecessary complexity for a static SPA container.
- Sub-path static files in `public/` fallback (`low` -> rejected): Only `favicon.svg` and `icons.svg` exist in `public/` and both resolve directly via `try_files $uri $uri/ /index.html`; extra regex location blocks could interfere with SPA routes containing dots.
- CI Docker build check and `README.md` docs (`low` -> deferred): Out of scope for adding the Render Dockerfile; recorded in `deferred-work.md`.


