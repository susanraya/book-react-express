# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### PLAN-EPIC-001 · approved · source: planning:EPIC-001

Account creation, sign-in, sign-out, and session security, with no email-based flows and no payments.

Individuals create an account with email and password, sign in, and sign out. Signed-out visitors can only reach the sign-in page. Passwords are stored hashed and sessions end on sign-out or expiry. The app sends no email, so there is no password-reset or email-verification flow, and the app is free with no payments, plans, or billing.

**Related:** US-001, US-002, US-003, US-004, US-005

### PLAN-EPIC-002 · approved · source: planning:EPIC-002

Per-person privacy for shelves and books, with other people's items returning not-found.

Every person's shelves and books are private. A person sees and changes only their own data; another person's shelf or book returns not-found. This covers small-scale personal usage with no sharing, admin dashboard, bulk import/export, or search.

**Related:** US-006, US-007

### PLAN-EPIC-003 · approved · source: planning:EPIC-003

Shelf creation, renaming, and deletion, including per-person uniqueness of shelf names.

A person can create, rename, and delete shelves. A shelf name is at most 100 characters and must be unique for that person; a duplicate is rejected with a 'name is taken' message. Deleting a shelf also removes the books on it.

**Related:** US-008, US-009, US-010, US-011

### PLAN-EPIC-004 · approved · source: planning:EPIC-004

Adding, viewing, marking, and deleting books on a shelf, with a per-shelf book limit.

A person adds a book with a required title and author to one of their shelves, views the books on a shelf newest-first with title, author, and read status, marks a book read or not-read, and deletes a book. A shelf holds at most MAX_BOOKS_PER_SHELF books (app-wide setting, default 50); when full the app says so. Books stay on one shelf and their title/author are not edited after adding; there are no cover or file uploads.

**Related:** US-012, US-013, US-014, US-015, US-016
<!-- sdlc:auto:end narrative -->
