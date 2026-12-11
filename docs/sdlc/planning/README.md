# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Covers account creation, sign-in, sign-out, and route protection for signed-out visitors. Passwords are hashed and sessions end on sign-out or expiry; no email or billing flows exist since the app sends no email and is free.

Epic goal: individuals create an account with email and password, sign in, and sign out; signed-out visitors can reach only the sign-in page. No password-reset or email-verification flow because the app sends no email; no payments, plans, or billing since the app is free.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Ensures every person's shelves and books are private: a person sees and changes only their own data, and another person's shelf or book returns not-found.

Epic goal: covers small-scale personal usage only -- explicitly excludes sharing, an admin dashboard, bulk import/export, and search.

**Related:** US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Covers creating, renaming, and deleting shelves. Shelf names are capped at 100 characters and must be unique per person; deleting a shelf cascades to delete its books.

Epic goal: a person can create, rename, and delete shelves; a duplicate name (within that person's own shelves) is rejected with a 'name is taken' message; deleting a shelf also removes the books on it.

**Related:** US-008, US-009, US-010, US-011

### EPIC-004 · approved · source: planning:EPIC-004

Covers adding a book (required title and author) to a shelf, viewing a shelf's books newest-first with read status, marking read/not-read, and deleting a book, bounded by a per-shelf book limit.

Epic goal: a shelf holds at most MAX_BOOKS_PER_SHELF books (app-wide setting, default 50); the app says so when full. Books stay on one shelf and are not edited after adding; no cover or file uploads.

**Related:** US-012, US-013, US-014, US-015, US-016

### SPRINT-1 · approved · source: planning:Sprint 1

First sprint delivers account signup/signin/signout with hashed passwords and sessions, a signed-out route guard, confirmation of the no-email/no-payment behavior, and shelf creation.

Plan version 2, approved. Sprint 1 goal: 'Account signup/signin/signout with hashed passwords and sessions, signed-out route guard, no-email/no-payment confirmation, and shelf creation'. Capacity: 30 points.

**Related:** US-001, US-002, US-003, US-004, US-005, US-008

### SPRINT-2 · approved · source: planning:Sprint 2

Second sprint delivers full shelf management (uniqueness, rename, delete-with-cascade), per-person data isolation returning not-found on others' items, and adding books to a shelf.

Plan version 2, approved. Sprint 2 goal: 'Full shelf management (uniqueness, rename, delete-with-cascade), per-person data isolation with not-found on others' items, and adding books to a shelf'. Capacity: 30 points.

**Related:** US-006, US-007, US-009, US-010, US-011, US-012
<!-- sdlc:auto:end narrative -->
