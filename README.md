# CivicResolve

**Report. Track. Resolve.** A local full-stack community maintenance platform for campuses and residential communities.

[![CI](https://github.com/saikiran0563/CivicResolve/actions/workflows/ci.yml/badge.svg)](https://github.com/saikiran0563/CivicResolve/actions/workflows/ci.yml)

**Release:** v1.0 local portfolio release candidate · AWS deployment deferred · Android build configuration included, APK not built.

## What it does

| Citizen | Administrator | Field worker |
|---|---|---|
| Register and report issues | Review and prioritize incidents | Review assigned work orders |
| Attach photo and coordinates | Search, filter and assign workers | Record progress and evidence |
| Track resolution and notifications | Dashboard, map and hotspots | Start and resolve assignments |

All three portals use responsive controls and English, Telugu and Hindi interface options. The Python classifier suggests categories; rule-based priority and duplicate suggestions support human review. Socket.IO delivers role-scoped update signals.

## Technology stack

| Layer | Technologies |
|---|---|
| Intelligence | Python, FastAPI, supervised Naive Bayes |
| Backend | Node.js, Express, JWT, Socket.IO |
| Database | MongoDB, Mongoose, geographic indexes |
| Frontend | React, Angular, Ionic React, Leaflet |
| Tooling | Docker Compose, Git, GitHub Actions, Playwright |
| Optional | Capacitor Android configuration, Caddy/AWS deployment configuration |

## Architecture

```mermaid
flowchart LR
    C[React citizen] --> B[Express API + Socket.IO]
    A[Angular admin] --> B
    W[Ionic worker] --> B
    B --> M[(MongoDB)]
    B --> P[Python FastAPI]
```

Status lifecycle: **Reported → Assigned → In progress → Resolved**.

See [architecture](docs/ARCHITECTURE.md), [API reference](docs/API.md) and [model card](docs/MODEL.md).

## Quick start

Requirements: Git, Docker Desktop with Compose, a browser, and Node.js 22+ for smoke testing.

```powershell
git clone https://github.com/saikiran0563/CivicResolve.git
cd CivicResolve
Copy-Item .env.example .env
```

On macOS/Linux use `cp .env.example .env`. Edit .env with distinct strong passwords and a random JWT secret at least 32 characters long. Mongo credentials are passed separately from the URI. Use single quotes around literal special characters in Compose .env values. Keep initialized database credentials when upgrading.

```powershell
docker compose --parallel 1 build intelligence backend citizen admin worker
docker compose up -d
docker compose ps
```

| Service | Local URL |
|---|---|
| Citizen | http://localhost:5173 |
| Administrator | http://localhost:4200 |
| Worker | http://localhost:5174 |
| REST API health | http://localhost:3000/health |
| Python API documentation | http://localhost:8000/docs |

Register a citizen account; sign into admin and worker using the bootstrap credentials in .env. Use synthetic data only. Existing users' passwords do not change when .env changes.

To update an existing clone, run `git pull origin main` and the build/start commands above. Do not overwrite your .env. `docker compose down` preserves the database; avoid `down -v` unless you intend to erase it.

## Verification

```powershell
docker compose exec intelligence python -m unittest -v
docker compose exec intelligence python evaluate.py
docker compose exec backend npm test
node --env-file=.env scripts/smoke.mjs
```

CI runs Python/Node unit tests, frontend builds, and a separate live Docker Compose integration job. Final local automated verification (commit `c990baf`): 11 Python unit tests, 6 Node unit tests, REST and real-time smoke tests, and 9 Playwright layout tests passed; those browser layout tests used mocked API data.

On 28 December 2026, the [real-backend CI run](https://github.com/saikiran0563/CivicResolve/actions/runs/52260963148) passed all six jobs, including authenticated Chromium dashboard checks at desktop (1440 px) and mobile (390 px) widths, role access, REST and real-time smoke tests, issue assignment and resolution, and persistence of the issue and history after restarting MongoDB and the API. This is automated evidence using a disposable database and synthetic accounts, not a manual usability or production audit. See the [verification checklist](docs/VERIFICATION.md) for remaining checks.

## Dashboard screenshots

Captured by Chromium from the actual running stack, with synthetic data only. See the [full gallery](docs/screenshots/README.md) for six desktop and mobile views.

| Citizen | Administrator | Worker |
|---|---|---|
| [Desktop](docs/screenshots/citizen-dashboard.png) · [Mobile](docs/screenshots/citizen-mobile.png) | [Desktop](docs/screenshots/admin-dashboard.png) · [Mobile](docs/screenshots/admin-mobile.png) | [Desktop](docs/screenshots/worker-dashboard.png) · [Mobile](docs/screenshots/worker-mobile.png) |

![Citizen dashboard with synthetic report](docs/screenshots/citizen-dashboard.png)

## Repository structure

```text
CivicResolve/
├── citizen-portal/       React citizen application
├── admin-portal/         Angular administration
├── mobile-app/           Ionic React worker application
├── backend/              Express REST API and real-time events
├── intelligence-service/ Python classification and geographic algorithms
├── tests/browser/        Playwright and real-time integration tests
├── scripts/              REST smoke test
├── deploy/               Optional static gateway configuration
├── docs/                 Architecture, API, model and verification notes
├── compose.yaml           Local development
└── compose.deploy.yaml    Optional cloud configuration
```

## Documentation

- [Architecture and lifecycle](docs/ARCHITECTURE.md)
- [REST and real-time API](docs/API.md)
- [Model card and limitations](docs/MODEL.md)
- [Security and performance](docs/SECURITY.md)
- [Responsive testing](docs/RESPONSIVE.md)
- [Verification checklist](docs/VERIFICATION.md)
- [Portfolio and interview walkthrough](docs/PORTFOLIO.md)
- [Android preparation](docs/ANDROID.md) · [Optional AWS guide](docs/AWS.md)
- [Development history](CHANGELOG.md)

## Scope and limitations

This is a portfolio demonstration, not an official municipal or emergency reporting system. The English classifier is trained on 72 synthetic examples and evaluated on a separate 12-example synthetic set; scores are uncalibrated and real-world accuracy is unknown. Interface translation is partial; report contents remain in their original language. Duplicate and priority suggestions require human review. Issue lists and hotspot samples are bounded to 100 records, notifications to 50. Map tiles come from an external provider and should only be enabled with synthetic or appropriately consented data.

The project has not been production-audited, load-benchmarked, deployed to AWS or distributed as a native Android APK. Dependencies use version ranges; lockfiles and dependency review are recommended before a production release. Keep credentials and personal data out of Git.

## Troubleshooting

Check `docker compose ps` and `docker compose logs --tail=50 backend`. If Mongo authentication fails, verify the initialized password and backend configuration; do not delete the volume. Rebuild only changed services when possible.
