<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Approved stack. Holds users, sessions, shelves and books, enforcing per-person unique shelf names with a composite unique constraint and cascading book deletion via a foreign key, so privacy and consistency hold at the data level.

## Consequences

A managed relational database is slightly more than a personal app strictly needs, but it enforces the business rules reliably and stays inexpensive on a small RDS instance.
<!-- sdlc:auto:end adr -->