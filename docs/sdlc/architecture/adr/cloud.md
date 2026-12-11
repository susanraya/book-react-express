<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Render
- Fly.io

## Decision Outcome

Chosen option: AWS, because Approved stack. S3/CloudFront serve the SPA, App Runner runs the Express API, and RDS runs PostgreSQL 16 — basic hosting plus a managed database on modest, inexpensive resources for a small personal app.

## Consequences

AWS has more moving parts than a single-box PaaS, but keeps the SPA and API cleanly on separate origins with managed TLS and encrypted storage.
<!-- sdlc:auto:end adr -->