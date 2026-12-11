# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Account signup/signin/signout with hashed passwords and sessions, signed-out route guard, no-email/no-payment confirmation, and shelf creation

Capacity: 30 points · Committed: 27

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Sign up with email and password | 5 | backend-agent | — |
| ↳ US-001-T1 | Task | Add users table migration with hashed-password column | — | backend-agent | — |
| ↳ US-001-T2 | Task | Implement POST /auth/signup endpoint | — | backend-agent | — |
| ↳ US-001-T3 | Task | Build sign-up form UI | — | frontend-agent | — |
| US-002 | Story | Sign in to an existing account | 3 | backend-agent | US-001 |
| US-003 | Story | Sign out and end the session | 2 | backend-agent | US-002 |
| US-004 | Story | Signed-out visitors see only the sign-in page | 3 | frontend-agent | US-002, US-003 |
| US-005 | Story | No password-reset or email flow | 1 | qa-agent | US-001 |
| US-006 | Story | See only my own shelves and books | 3 | backend-agent | US-008 |
| US-007 | Story | Another person's shelf or book returns not-found | 3 | backend-agent | US-006, US-008, US-012 |
| US-008 | Story | Create a shelf | 5 | backend-agent | US-001 |
| ↳ US-008-T1 | Task | Add shelves table migration | — | backend-agent | — |
| ↳ US-008-T2 | Task | Implement POST and GET /shelves endpoints | — | backend-agent | — |
| ↳ US-008-T3 | Task | Build shelves list and create-shelf UI | — | frontend-agent | — |
| US-015 | Story | Mark a book read or not-read | 2 | backend-agent | US-012 |

## Sprint 2: Sprint 2

Full shelf management (uniqueness, rename, delete-with-cascade), per-person data isolation with not-found on others' items, and adding books to a shelf

Capacity: 30 points · Committed: 21

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-009 | Story | Shelf names are unique per person | 3 | backend-agent | US-008 |
| US-010 | Story | Rename a shelf | 3 | backend-agent | US-008, US-009 |
| US-011 | Story | Delete a shelf and its books | 3 | backend-agent | US-008 |
| US-012 | Story | Add a book to a shelf | 5 | backend-agent | US-008 |
| ↳ US-012-T1 | Task | Add books table migration | — | backend-agent | — |
| ↳ US-012-T2 | Task | Implement POST /shelves/:shelfId/books endpoint | — | backend-agent | — |
| ↳ US-012-T3 | Task | Build add-book form UI | — | frontend-agent | — |
| US-013 | Story | Shelf full message at the book limit | 2 | backend-agent | US-012 |
| US-014 | Story | View books on a shelf newest-first | 3 | frontend-agent | US-012 |
| US-016 | Story | Delete a book | 2 | backend-agent | US-012 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
