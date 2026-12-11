# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

_No entries for this phase yet._
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web_spa | Bookshelf Web SPA | React 19 | Responsive single-page UI for sign-up/sign-in/sign-out, listing shelves, creating/renaming/deleting shelves, adding/listing/toggling/deleting books, and showing validation messages (name taken, shelf full, required fields). Stores the opaque session token and sends it as Authorization: Bearer on every API call. Signed-out visitors see only sign-in/sign-up. | api |
| api | Bookshelf API | Express 5 | Express REST API: authentication (hash passwords, issue/validate/revoke opaque session tokens), per-person authorization (other people's items return not-found), shelf CRUD with per-person unique name enforcement and 100-char limit, book create/list/toggle/delete with MAX_BOOKS_PER_SHELF enforcement, and cascade delete of books with their shelf. | database |
| database | PostgreSQL Database | PostgreSQL 16 | Stores users (with hashed passwords), server-side sessions, shelves and books. Enforces per-person unique shelf names via a unique constraint and cascades book deletion when a shelf is removed. | — |

```mermaid
graph TD
  c_web_spa["Bookshelf Web SPA"]
  c_api["Bookshelf API"]
  c_database["PostgreSQL Database"]
  c_web_spa --> c_api
  c_api --> c_database
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Sign up and start a session

A new visitor submits email and password. The API rejects blank fields and already-registered emails, otherwise hashes the password, creates the user, creates a session, and returns an opaque token in the response body. The SPA stores the token and sends it on later calls.

- **Components:** web_spa, api, database
- **Modules:** authRoutes, authService, passwordHasher, sessionStore, userRepository
- **Key functions:** signUp(email, password), hashPassword(password), createUser(email, passwordHash), createSession(userId), issueToken(sessionId)

```mermaid
sequenceDiagram
  participant U as Web SPA
  participant A as Express API
  participant D as PostgreSQL
  U->>A: POST /auth/signup email, password
  A->>A: validate both fields present
  A->>D: select user by email
  D-->>A: none
  A->>A: hash password
  A->>D: insert user with password hash
  A->>D: insert session row
  A-->>U: 201 token, user
  U->>U: store token in memory-local storage
```

### Authorize a request and enforce ownership

Every protected call carries Authorization: Bearer. The API resolves the token to a live session and user; a missing, revoked or expired token returns 401. Resource access is always scoped by owner so another person's shelf or book returns 404.

- **Components:** web_spa, api, database
- **Modules:** authMiddleware, sessionStore, shelfRepository, bookRepository
- **Key functions:** requireAuth(req, res, next), resolveSession(token), getOwnedShelf(userId, shelfId), getOwnedBook(userId, bookId)

```mermaid
sequenceDiagram
  participant U as Web SPA
  participant A as Express API
  participant D as PostgreSQL
  U->>A: GET /shelves/:id/books with Bearer token
  A->>D: select session by token
  D-->>A: session or none
  A->>A: if missing or expired return 401
  A->>D: select shelf where id and owner_id match user
  D-->>A: shelf or none
  A->>A: if none return 404 not-found
  A->>D: select books for shelf newest first
  A-->>U: 200 books
```

### Add a book with limit and validation

Adding a book requires a non-empty title and author on a shelf the caller owns. The API counts existing books and refuses with a shelf-is-full message at MAX_BOOKS_PER_SHELF, otherwise inserts the book as not-read.

- **Components:** web_spa, api, database
- **Modules:** bookRoutes, bookService, shelfRepository, bookRepository, config
- **Key functions:** addBook(userId, shelfId, title, author), getOwnedShelf(userId, shelfId), countBooks(shelfId), insertBook(shelfId, title, author)

```mermaid
sequenceDiagram
  participant U as Web SPA
  participant A as Express API
  participant D as PostgreSQL
  U->>A: POST /shelves/:id/books title, author
  A->>A: validate title and author present
  A->>D: select shelf where id and owner_id match user
  D-->>A: shelf or none
  A->>A: if none return 404 not-found
  A->>D: count books on shelf
  D-->>A: count
  A->>A: if count at MAX_BOOKS_PER_SHELF return 409 shelf is full
  A->>D: insert book read false
  A-->>U: 201 book
```

### Create or rename a shelf with unique name

Creating or renaming a shelf validates a non-empty name of at most 100 characters and relies on a per-person unique constraint; a duplicate returns a name-is-taken message.

- **Components:** web_spa, api, database
- **Modules:** shelfRoutes, shelfService, shelfRepository
- **Key functions:** createShelf(userId, name), renameShelf(userId, shelfId, name), validateName(name)

```mermaid
sequenceDiagram
  participant U as Web SPA
  participant A as Express API
  participant D as PostgreSQL
  U->>A: POST /shelves name
  A->>A: validate name non-empty and max 100 chars
  A->>D: insert shelf owner_id and name
  D-->>A: unique violation or success
  A->>A: on violation return 409 name is taken
  A-->>U: 201 shelf
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web SPA Hosting | AWS S3 static hosting fronted by CloudFront | Static React 19 build (Vite output) | CDN-served static assets | dev |
| API Service | AWS App Runner | Node.js 22 running Express 5 | Single small instance, auto-scale 1-2 | dev |
| Database | AWS RDS for PostgreSQL 16 | PostgreSQL 16 | Single small instance (db.t4g.micro) | dev |

| Source | Target | Protocol |
|---|---|---|
| Web SPA Hosting | API Service | HTTPS |
| API Service | Database | TLS/PostgreSQL wire protocol |

```mermaid
graph LR
  n_Web_SPA_Hosting["Web SPA Hosting<br/>AWS S3 static hosting fronted by CloudFront"]
  n_API_Service["API Service<br/>AWS App Runner"]
  n_Database["Database<br/>AWS RDS for PostgreSQL 16"]
  n_Web_SPA_Hosting -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TLS/PostgreSQL wire protocol"| n_Database
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | Express 5 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
