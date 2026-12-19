# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`core-api` is the Express 5 + MongoDB (Mongoose) backend of a food delivery system. It is a subfolder of the git repo rooted at `food-delivery-system/` (the Husky hook does `cd core-api`, and `prepare` installs Husky from the parent). CommonJS throughout.

## Commands

```bash
npm run dev        # nodemon server.js (NODE_ENV defaults to dev)
npm start          # node server.js
NODE_ENV=prod npm start   # loads .env.prod instead of .env.dev
npm run lint       # eslint .
npm run lint:fix
```

- There is no test suite yet (`npm test` is a placeholder that exits 1).
- Pre-commit hook runs `lint-staged` → `eslint --fix` on staged `*.js`. ESLint forbids `console.log` (only `console.warn`/`console.error`); use the pino `logger` from `src/utils/logger.js`. Unused args must be prefixed with `_`.
- Requires a local MongoDB; connection is built from `DB_HOST`, `DB_PORT`, `DB_NAME`. Other env vars: `PORT`, `JWT_SECRET`, `JWT_TOKEN_TTL` (default `15m`), `REFRESH_TOKEN_TTL` (days, default 30), `LOG_LEVEL`.

## Environment loading

`src/config/env.js` normalises `NODE_ENV` to `prod` or `dev` (anything else becomes `dev`) and loads `.env.<NODE_ENV>`. It must be the first `require` in `server.js` and `app.js`, because some modules (e.g. `logger`, which reads `LOG_LEVEL`) read `process.env` at load time.

## Logging

pino via `src/utils/logger.js` (pretty in dev, JSON in prod). `src/middlewares/httpLogger.js` (pino-http) is registered first in `app.js` and logs every request with an `x-request-id` (taken from the incoming header or generated); auth headers and cookies are redacted. Inside a request, prefer `req.log` over `logger` so lines share the request id.

## Architecture

Request flow: `routes/` → `middlewares/` (validation, auth) → `controllers/` (HTTP shape, cookies) → `services/` (business logic, DB) → `database/models/`.

- **Errors**: Express 5 forwards rejected promises, so controllers/middleware just `throw` — no try/catch or `next(err)` wrappers needed. Throw `ApiError` (`src/utils/ApiError.js`) via its static factories; each carries a machine-readable `code` from `src/constants/errorCodes.js`. `middlewares/errorHandler.js` also maps Mongo duplicate-key (11000 → 409), Mongoose validation errors, and malformed JSON. Unknown errors become a generic 500 and are logged.
- **Response shape**: success `{ success: true, data }`; error `{ success: false, error: { code, message, details? } }`.
- **Validation**: `middlewares/validate.js` runs a zod schema (from `src/validations/`) and **replaces** `req.body` with the parsed result, so unknown fields (e.g. `role`) are stripped. Mongoose validators are only a safety net.
- **Roles**: `CUSTOMER`, `RIDER`, `ADMIN`. A user's role is decided by the registration endpoint (`/auth/register/customer`, `/auth/register/rider`), never by request body, and is `immutable` on the model. Rider-specific data lives in a separate `RiderProfile` (1:1 with User); rider registration manually rolls back the User if profile creation fails (no transactions).
- **Models**: `User.password` is `select: false` and hashed in a `pre('save')` hook — password changes must go through `.save()`, not `findOneAndUpdate`. `toJSON` transforms strip `_id`, `__v`, `password`. GeoJSON points use `[longitude, latitude]` order (`2dsphere` index on `RiderProfile.currentLocation`).

### Auth / session model

- Access token: short-lived JWT (`sub`, `role`). `verifyUser` reads it from the `accessToken` cookie or `Authorization: Bearer` header and sets `req.user = { id, role }`.
- Refresh token: random opaque string; only its SHA-256 hash is stored in `RefreshToken`. Read from the `refreshToken` cookie (web) or `req.body.refreshToken` (mobile). The refresh cookie is scoped to `path: /api/v1/auth`. All cookie options live in `src/utils/authCookies.js` — set and clear must use the same options.
- Rotation with reuse detection (`AuthService.refreshSession`): each refresh atomically revokes the current token (`revokedReason: ROTATED`) and issues a new one in the same `family`. Replaying a rotated token within `REUSE_GRACE_MS` (10s) returns `REFRESH_CONFLICT` (409, client should retry, cookies kept); after that it revokes the entire family (`REUSE_DETECTED`). Revoked tokens are kept until the Mongo TTL index deletes them at `expiresAt` — they are needed for reuse detection, and expiry must still be checked in code because the TTL monitor lags.
- Sign-out revokes the token family; sign-out-all revokes every token of the user. Both also set the rider's `isOnline` to false.
- Client contract for `/auth/refresh` failures: `SESSION_EXPIRED` / `SESSION_REVOKED` → go to login; `REFRESH_CONFLICT` → retry.
