<!-- sdlc:auto:start adr -->
# ADR-0002: Use Express 5 for Backend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- Express 5
- NestJS
- Fastify

## Decision Outcome

Chosen option: Express 5, because Approved stack. Hosts the REST endpoints, auth middleware that validates opaque Bearer tokens, per-person ownership scoping, and the shelf/book rules (unique name, 100-char limit, MAX_BOOKS_PER_SHELF).

## Consequences

Express is minimal, so validation and session handling are assembled from small libraries rather than a built-in framework stack; acceptable for this small app.
<!-- sdlc:auto:end adr -->