# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-001 · approved · source: requirements:technology-stack

Approved technology stack for the application layers: Express 5 backend, React 19 frontend, PostgreSQL 16 database.

Product owner approved designing against exactly: Backend Express 5; Frontend React 19; Database PostgreSQL 16. All application data (accounts, shelves, books) is stored in PostgreSQL. No substitutions permitted.

### REQ-002 · approved · source: requirements:cloud-service

AWS is the approved cloud hosting platform, sized for a small personal app with a managed PostgreSQL database.

Cloud: AWS -- platform default, runs the small personal web app plus its PostgreSQL database on modest, inexpensive resources. With no email, payments, file uploads or AI in scope, only basic hosting and a managed database are needed, keeping footprint and monthly cost small.

### REQ-003 · approved · source: requirements:scope

Defines what the lightweight-delivery app covers and explicitly excludes.

In scope: email/password sign-up, sign-in, sign-out; sign-in page as the only view for signed-out visitors; per-person private shelves and books (others' items not-found); create/rename/delete shelves; unique shelf names per person with 'name is taken' message; shelf name limit of 100 characters; add a book with required title and author; view a shelf's books newest-first with title, author, read status; mark a book read/not-read; delete a book; deleting a shelf removes its books; per-shelf book limit with 'shelf is full' message; app-wide MAX_BOOKS_PER_SHELF setting (default 50, not per-user editable); books stay on one shelf and are not edited after adding. Out of scope -- do not design or build: email/notifications, payments, file/cover-image uploads, password-reset or email-verification flows, plans/billing.

### REQ-004 · approved · source: requirements:sign-in-accounts

Covers account creation, sign-in, sign-out, and the sign-in-only experience for signed-out visitors, with no email or payment steps.

- Create an account: a new visitor creates an account with email and password; account is created and person signed in only when the email is not already registered and both fields are filled; otherwise told email is already in use or both fields are required.
- Sign in: registered person signs in with email and password and is taken to their shelves; mismatched details fail sign-in with a message that does not reveal which field was wrong.
- Sign out: ends the session and returns to the sign-in page.
- Only the sign-in page when signed out: any request for shelf/book pages redirects to sign-in with no content shown.
- No email or payment steps: no password-reset or email-verification option anywhere; never asks for payment, plan, or billing details.

### REQ-005 · approved · source: requirements:private-data

Each person sees only their own shelves and books; other people's items are treated as not found.

- See only my own shelves and books: a signed-in person's lists contain only shelves/books they created.
- Other people's items return not-found: any attempt to view or change a shelf or book belonging to another person returns not-found, with the item neither shown nor changed.

### REQ-006 · approved · source: requirements:shelves

Covers creating, naming, renaming, and deleting shelves, including per-person name uniqueness and cascading delete of books.

- Create a shelf: non-empty name up to 100 characters; empty or too-long name rejected with a clear message, no shelf created.
- Unique shelf names per person: duplicate name rejected with 'name is taken'; the same name may be reused by different people.
- Rename a shelf: new non-empty name up to 100 characters not already in use by that person; otherwise rejected with 'name is taken'.
- Delete a shelf and its books: deleting a shelf removes the shelf and all its books; both then return not-found.

### REQ-007 · approved · source: requirements:books-on-shelf

Covers adding, viewing, marking read status, and deleting books, plus the per-shelf book limit.

- Add a book: requires title and author; starts as not-read; blank title/author rejected; books cannot move shelves and title/author cannot be changed after adding; no cover/file uploads.
- Shelf full message: shelf holds at most the app-wide limit (default 50, not editable per user); adding beyond the limit is refused with 'shelf is full'; below the limit, no message.
- View books newest-first: each book shows title, author, and read status; empty shelf shows an empty list with no error.
- Mark a book read or not-read: status updates accordingly.
- Delete a book: it no longer appears on the shelf, shelf's book count drops by one, and it then returns not-found.

### REQ-008 · approved · source: requirements:NFR-001

Privacy: shelves and books are visible and changeable only by their owner.

NFR-001 [privacy] Each signed-in person can see and change only the shelves and books they created. Any attempt to reach another person's shelf or book returns not-found, so no other person's items are ever shown or altered.

### REQ-009 · approved · source: requirements:NFR-002

Security: passwords must be stored only in hashed form.

NFR-002 [security] Account passwords are stored only in hashed form and never kept as plain text.

### REQ-010 · approved · source: requirements:NFR-003

Security: sessions end on sign-out or expiry, blocking further signed-in actions.

NFR-003 [security] A signed-in session ends when the person signs out or when it expires. After that, any action requiring a signed-in user is rejected and the person is returned to the sign-in page with no shelf or book data shown.

### REQ-011 · approved · source: requirements:NFR-004

Security: sign-in failures never reveal which field (email or password) was wrong.

NFR-004 [security] When sign-in fails, the message tells the person that sign-in failed without revealing whether the email or the password was incorrect.

### REQ-012 · approved · source: requirements:NFR-005

Compatibility: the app must work responsively on both phone and desktop screens.

NFR-005 [compatibility] The app is delivered as a single responsive web application that works on both phone and desktop screen sizes.

### REQ-013 · approved · source: requirements:NFR-006

Scalability: the app is sized for small personal libraries, not large or shared multi-user workloads.

NFR-006 [scalability] The app targets small-scale personal usage, with each person managing their own small set of shelves and books, rather than large or shared multi-user workloads.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-11

**Capabilities in scope:** Email and password sign-up, sign-in, and sign-out, Sign-in page as the only view for signed-out visitors, Per-person private shelves and books (another person's items return not-found), Create, rename, and delete shelves, Unique shelf names per person with a "name is taken" message, Shelf name limit of 100 characters, Add a book with required title and author to a shelf, View a shelf's books newest-first with title, author and read status, Mark a book read or not-read, Delete a book, Deleting a shelf removes the books on it, Per-shelf book limit with a "shelf is full" message, No password-reset or email-verification flow (the app sends no email), Free app with no payments, plans, or billing, App-wide book-per-shelf limit (default 50), not editable per user, No book cover or other file uploads, Books stay on one shelf and their title/author are not edited after adding

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | Express | — |
| cloud | AWS | AWS is the platform default and comfortably runs a small personal web app plus its PostgreSQL database on modest, inexpensive resources. With no email, payments, file uploads or AI in scope, you need only basic hosting and a managed database, which keeps the footprint and the monthly bill small. |
| database | PostgreSQL | You confirmed all data lives in PostgreSQL, and it is the right home for it: shelves and books are simple related records, and Postgres enforces your rules at the data level — a per-person unique shelf name and deleting a shelf removing its books — so privacy and consistency hold even as the app grows. |
| frontend | React | Your app is a handful of plain screens — a sign-in page, a list of shelves, and the books on a shelf with read/not-read toggles. React is the platform default and handles this kind of interactive list-and-form UI directly, and because you asked for a responsive web app rather than a native mobile app, a single React site covers phones and desktops at once. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account access and session security

Individuals create an account with email and password, sign in, and sign out. Signed-out visitors can only reach the sign-in page. Passwords are stored hashed and sessions end on sign-out or expiry. The app sends no email, so there is no password-reset or email-verification flow, and the app is free with no payments, plans, or billing.

### US-001: Sign up with email and password

**Priority:** critical

> As a new visitor, I want to create an account with my email address and a password, so that I can start organizing my own books into shelves.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am a signed-out visitor on the sign-up form | I submit a valid email address not already registered together with a password of <chosen-password> | my account is created, my password is stored only in hashed form, and I am signed in |
| AC-002 | I am on the sign-up form | I submit an email address that is already registered | no new account is created and I am told the email is already in use |
| AC-003 | I am on the sign-up form | I submit with the email or the password left blank | the account is not created and I am told both email and password are required |

### US-002: Sign in to an existing account

**Priority:** critical

> As a registered person, I want to sign in with my email and password, so that I can access my private shelves and books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I submit my correct email and password | I am signed in and taken to my shelves |
| AC-005 | I am on the sign-in page | I submit an email or password that does not match a registered account | I am not signed in and I am shown a sign-in failed message that does not reveal which field was wrong |

### US-003: Sign out and end the session

**Priority:** high

> As a signed-in person, I want to sign out, so that my session ends and no one using the browser afterwards can reach my data.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I am signed in | I sign out | my session is ended and I am returned to the sign-in page |
| AC-007 | I have signed out | I try to open a shelf or book page directly | I am not shown any data and I am sent to the sign-in page |

### US-004: Signed-out visitors see only the sign-in page

**Priority:** high

> As a signed-out visitor, I want to be limited to the sign-in (and sign-up) view, so that no shelves or books are exposed to anyone who is not signed in.

| ID | Given | When | Then |
|---|---|---|---|
| AC-008 | I am not signed in | I request any shelves or books view | I am redirected to the sign-in page and no shelf or book content is shown |
| AC-009 | my session has expired | I perform an action that requires being signed in | the action is rejected and I am returned to the sign-in page to sign in again |

### US-005: No password-reset or email flow

**Priority:** medium

> As a person using this free app, I want the account experience to work without any email being sent, so that my expectations match an app that has no email, payments, or billing.

| ID | Given | When | Then |
|---|---|---|---|
| AC-010 | the app sends no email (assumption: passwords are stored hashed with standard server session auth; there is no password-reset or email-verification flow because the app has no email) | I look for a way to reset a forgotten password or verify my email | no such option is offered anywhere in the app |
| AC-011 | the app is free (assumption: no payments, plans, or billing) | I use any account or shelf feature | I am never asked for payment, a plan, or billing details |

## EPIC-002: Private shelves and books per person

Every person's shelves and books are private. A person sees and changes only their own data; another person's shelf or book returns not-found. This covers small-scale personal usage with no sharing, admin dashboard, bulk import/export, or search.

### US-006: See only my own shelves and books

**Priority:** critical

> As a signed-in person, I want my view to contain only the shelves and books I created, so that my reading list stays private to me.

| ID | Given | When | Then |
|---|---|---|---|
| AC-012 | I am signed in and other people also have shelves and books | I view my shelves | only shelves I created are listed and no other person's shelves or books appear |
| AC-013 | I am signed in | I view the books on one of my shelves | only books I added to that shelf are shown |

### US-007: Another person's shelf or book returns not-found

**Priority:** critical

> As a signed-in person, I want any attempt to reach a shelf or book that is not mine to return not-found, so that I cannot see or change data belonging to other people.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | a shelf exists that belongs to another person | I try to view, rename, delete, or add a book to that shelf | the app returns not-found and the shelf is neither shown nor changed |
| AC-015 | a book exists that belongs to another person | I try to view, mark read/not-read, or delete that book | the app returns not-found and the book is neither shown nor changed |

## EPIC-003: Manage shelves

A person can create, rename, and delete shelves. A shelf name is at most 100 characters and must be unique for that person; a duplicate is rejected with a "name is taken" message. Deleting a shelf also removes the books on it.

### US-008: Create a shelf

**Priority:** critical

> As a signed-in person, I want to create a shelf with a name, so that I have a place to organize a group of books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-016 | I am signed in | I create a shelf with a non-empty name of at most 100 characters that I am not already using | the shelf is created and appears in my list of shelves |
| AC-017 | I am creating a shelf | I submit a name longer than 100 characters | the shelf is not created and I am told the name may be at most 100 characters |
| AC-018 | I am creating a shelf | I submit an empty name | the shelf is not created and I am told a name is required |

### US-009: Shelf names are unique per person

**Priority:** high

> As a signed-in person, I want to be prevented from creating two shelves with the same name, so that my shelves stay distinct and easy to tell apart.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | I already have a shelf named <existing-shelf-name> | I try to create or rename a shelf to <existing-shelf-name> | the shelf is not created or renamed and I am shown the message that the name is taken |
| AC-020 | another person has a shelf named <existing-shelf-name> | I create a shelf with that same name | the shelf is created because uniqueness applies only within my own shelves |

### US-010: Rename a shelf

**Priority:** medium

> As a signed-in person, I want to rename one of my shelves, so that I can correct or update how a shelf is labeled.

| ID | Given | When | Then |
|---|---|---|---|
| AC-021 | I own a shelf | I rename it to a new non-empty name of at most 100 characters that I am not already using | the shelf shows the new name |
| AC-022 | I own a shelf | I rename it to a name I already use for another shelf | the shelf is not renamed and I am shown the message that the name is taken |

### US-011: Delete a shelf and its books

**Priority:** high

> As a signed-in person, I want to delete one of my shelves, so that I can remove a group of books I no longer want.

| ID | Given | When | Then |
|---|---|---|---|
| AC-023 | I own a shelf that holds books | I delete the shelf | the shelf no longer appears in my list and all books on it are removed |
| AC-024 | I have deleted a shelf | I try to view it or its former books | the app returns not-found |

## EPIC-004: Manage books on a shelf

A person adds a book with a required title and author to one of their shelves, views the books on a shelf newest-first with title, author, and read status, marks a book read or not-read, and deletes a book. A shelf holds at most MAX_BOOKS_PER_SHELF books (app-wide setting, default 50); when full the app says so. Books stay on one shelf and their title/author are not edited after adding; there are no cover or file uploads.

### US-012: Add a book to a shelf

**Priority:** critical

> As a signed-in person, I want to add a book with a title and author to one of my shelves, so that I can record a book I own or want to track.

| ID | Given | When | Then |
|---|---|---|---|
| AC-025 | I own a shelf that is below its book limit | I add a book with a non-empty title and a non-empty author | the book is added to that shelf with a status of not-read |
| AC-026 | I am adding a book | I submit with the title or the author left blank | the book is not added and I am told both title and author are required |
| AC-027 | a book has been added (assumption: a book belongs to exactly one shelf, is not moved between shelves, and its title/author are not edited after adding; there are no cover or file uploads) | I look for options to move it to another shelf, edit its title/author, or upload a cover image | no such options are offered |

### US-013: Shelf full message at the book limit

**Priority:** high

> As a signed-in person, I want to be told when a shelf is full, so that I understand why I cannot add another book.

| ID | Given | When | Then |
|---|---|---|---|
| AC-028 | a shelf already holds MAX_BOOKS_PER_SHELF books (assumption: an app-wide server setting, default 50, not editable per user in the UI) | I try to add another book to that shelf | the book is not added and I am shown a shelf-is-full message |
| AC-029 | a shelf is below MAX_BOOKS_PER_SHELF books | I add a book | the book is added without any full message |

### US-014: View books on a shelf newest-first

**Priority:** high

> As a signed-in person, I want to see the books on a shelf listed newest-first with title, author, and read status, so that I can review what is on the shelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-030 | I own a shelf that holds several books added at different times | I view that shelf | its books are listed newest-first, each showing title, author, and whether it is read or not-read |
| AC-031 | I own a shelf that holds no books | I view that shelf | an empty list is shown with no error |

### US-015: Mark a book read or not-read

**Priority:** high

> As a signed-in person, I want to mark a book as read or back to not-read, so that I can track my reading progress.

| ID | Given | When | Then |
|---|---|---|---|
| AC-032 | I own a book that is marked not-read | I mark it as read | the book shows a read status |
| AC-033 | I own a book that is marked read | I mark it as not-read | the book shows a not-read status |

### US-016: Delete a book

**Priority:** medium

> As a signed-in person, I want to delete one of my books, so that I can remove a book I no longer want on the shelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-034 | I own a book on one of my shelves | I delete it | the book no longer appears on that shelf and the shelf's book count decreases by one |
| AC-035 | I have deleted a book | I try to view or change it | the app returns not-found |
<!-- sdlc:auto:end epics -->
