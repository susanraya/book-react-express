<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because Approved stack. Delivered as a responsive Vite-built SPA covering sign-in, shelf list, and per-shelf book views with read/not-read toggles on both phone and desktop, reading the API base URL from VITE_API_BASE_URL and sending the session token as a Bearer header.

## Consequences

A separate SPA origin means auth is token-based rather than cookie-based, which is the correct fit for this split-origin deployment.
<!-- sdlc:auto:end adr -->