# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Sign up with email and password | US-001, US-001-T1, US-001-T2, US-001-T3 | 1 | POST /auth/signup, api, database, users, web_spa | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-002 | EPIC-001 | Sign in to an existing account | US-002 | 1 | POST /auth/signin, api, database, sessions, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-003 | EPIC-001 | Sign out and end the session | US-003 | 1 | POST /auth/signout, api, database, sessions | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-004 | EPIC-001 | Signed-out visitors see only the sign-in page | US-004 | 1 | GET /auth/me, api, sessions, users, web_spa | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-005 | EPIC-001 | No password-reset or email flow | US-005 | 1 | — | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-006 | EPIC-002 | See only my own shelves and books | US-006 | 1 | GET /shelves, GET /shelves/:shelfId/books, api, books, database, shelves, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-007 | EPIC-002 | Another person's shelf or book returns not-found | US-007 | 1 | DELETE /books/:bookId, DELETE /shelves/:shelfId, GET /shelves/:shelfId/books, PATCH /books/:bookId, PATCH /shelves/:shelfId, api, books, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-008 | EPIC-003 | Create a shelf | US-008, US-008-T1, US-008-T2, US-008-T3 | 1 | GET /shelves, POST /shelves, api, database, shelves, web_spa | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-009 | EPIC-003 | Shelf names are unique per person | US-009 | 2 | PATCH /shelves/:shelfId, POST /shelves, api, database, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-010 | EPIC-003 | Rename a shelf | US-010 | 2 | PATCH /shelves/:shelfId, api, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-003 | Delete a shelf and its books | US-011 | 2 | DELETE /shelves/:shelfId, api, books, database, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-012 | EPIC-004 | Add a book to a shelf | US-012, US-012-T1, US-012-T2, US-012-T3 | 2 | POST /shelves/:shelfId/books, api, books, database, shelves, web_spa | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-013 | EPIC-004 | Shelf full message at the book limit | US-013 | 2 | POST /shelves/:shelfId/books, api, books, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-014 | EPIC-004 | View books on a shelf newest-first | US-014 | 2 | GET /shelves/:shelfId/books, api, books, web_spa | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-015 | EPIC-004 | Mark a book read or not-read | US-015 | 1 | PATCH /books/:bookId, api, books | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-016 | EPIC-004 | Delete a book | US-016 | 2 | DELETE /books/:bookId, api, books | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
<!-- sdlc:auto:end matrix -->
