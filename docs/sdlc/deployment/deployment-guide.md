# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web SPA Hosting | AWS S3 static hosting fronted by CloudFront | Static React 19 build (Vite output) | CDN-served static assets | dev |
| API Service | AWS App Runner | Node.js 22 running Express 5 | Single small instance, auto-scale 1-2 | dev |
| Database | AWS RDS for PostgreSQL 16 | PostgreSQL 16 | Single small instance (db.t4g.micro) | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://pa393f66c4cd8.dshared.amplifyapp.local

**Backend URL:** https://a393f66c4cd8.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_a393f66c4cd8

**Version:** a92ee7a57766

**Commit:** `a92ee7a`

**Finished:** 2026-12-11
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_Web_SPA_Hosting["Web SPA Hosting<br/>AWS S3 static hosting fronted by CloudFront"]
  n_API_Service["API Service<br/>AWS App Runner"]
  n_Database["Database<br/>AWS RDS for PostgreSQL 16"]
  n_Web_SPA_Hosting -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TLS/PostgreSQL wire protocol"| n_Database
```
<!-- sdlc:auto:end topology -->
