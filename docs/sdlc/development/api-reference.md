# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| GET | /auth/me | — | `backend/src/routes/api.ts:153` | — |
| POST | /auth/signin | — | `backend/src/routes/api.ts:87` | — |
| POST | /auth/signout | — | `backend/src/routes/api.ts:124` | — |
| POST | /auth/signup | — | `backend/src/routes/auth.ts:38` | — |
| DELETE | /books/{bookId} | — | `backend/src/routes/api.ts:514` | — |
| PATCH | /books/{bookId} | — | `backend/src/routes/api.ts:471` | — |
| GET | /health | — | `backend/src/app.ts:30` | Liveness probe, and the only handler here that is not a stub. |
| GET | /shelves | — | `backend/src/routes/api.ts:182` | — |
| POST | /shelves | — | `backend/src/routes/api.ts:223` | — |
| DELETE | /shelves/{shelfId} | — | `backend/src/routes/api.ts:324` | — |
| PATCH | /shelves/{shelfId} | — | `backend/src/routes/api.ts:277` | — |
| GET | /shelves/{shelfId}/books | — | `backend/src/routes/api.ts:365` | — |
| POST | /shelves/{shelfId}/books | — | `backend/src/routes/api.ts:412` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /books/:bookId
- DELETE /shelves/:shelfId
- GET /shelves/:shelfId/books
- PATCH /books/:bookId
- PATCH /shelves/:shelfId
- POST /shelves/:shelfId/books

**Code only:**

- DELETE /books/{bookId}
- DELETE /shelves/{shelfId}
- GET /shelves/{shelfId}/books
- PATCH /books/{bookId}
- PATCH /shelves/{shelfId}
- POST /shelves/{shelfId}/books
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `c7251fc`
<!-- sdlc:auto:end source -->
