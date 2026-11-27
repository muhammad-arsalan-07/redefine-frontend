<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Repository scope

This repository contains **only the frontend**. The backend is a separate
repository exposing an HTTP API under `/api/v1`; this app never imports or runs
backend source. Requests are proxied through the Next.js rewrite, and the backend
owns the httpOnly session cookies. See `docs/BACKEND_API.md` for the current
contract and `docs/IMPORT_PROVENANCE.md` for historical monorepo paths.
