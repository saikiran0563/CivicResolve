# Development history

Feature milestones documented in development order. Commands in historical sections are for reference; use the current README for setup.

## v0.2 — Administration improvements

The administrator portal now includes search, category/status/priority filters, sorting, duplicate candidate labels, and dashboard analytics (resolution rate, average resolution time, open high-priority reports and category counts). All analytics are scoped to the latest 100 loaded reports, not historical database-wide totals.

An optional Leaflet map shows report locations with status/priority colors. Enable it only for synthetic or appropriately consented data: the OpenStreetMap tile server receives map-view requests. Internet access is needed for the basemap. Review https://operations.osmfoundation.org/policies/tiles/ before any production deployment. The report list still works without the map.

To update an existing setup, run `git pull origin main` and `docker compose up -d --build --no-deps admin`. Preserve your existing .env and database volume.

## v0.2.1 — Responsive frontend

All three portals share a responsive, mobile-first design system, with redesigned sign-in pages, adaptive dashboard cards, flexible incident lists, larger touch controls, accessible labels and keyboard focus states. Citizen and worker portals now include search; worker orders can be filtered by status. The administrator map resizes with its container.

Update an existing setup without touching the API or database:

```sh
git pull origin main
docker compose --parallel 1 build citizen admin worker
docker compose up -d --no-deps citizen admin worker
```

See [responsive verification](docs/RESPONSIVE.md) for optional automated Chromium, Firefox and WebKit layout tests. Local services remain bound to localhost; actual phone access requires a suitable secure deployment.

## v0.3 — Live updates and notifications

The Node API hosts authenticated Socket.IO connections. Citizens receive updates for their own reports, administrators for all reports, and workers for assigned reports. Clients fetch authorized REST data on connection/reconnection and issue changes; socket messages contain no private report payload. Each portal includes connection status, recent notification history and a persistent per-account read timestamp.

Update the four changed services (keep .env and MongoDB volume):

```sh
git pull origin main
docker compose --parallel 1 build backend citizen admin worker
docker compose up -d --no-deps backend citizen admin worker
```

Open the three portals in separate tabs and sign in. Submit a synthetic issue, assign it, and start/resolve it. Verify the other tabs update without manual refresh. Run backend unit tests and the existing API smoke test. For a real Socket.IO integration test, use `cd tests/browser`, `npm install`, then `npm run test:realtime`; it creates synthetic accounts and complaints. Use a disposable local database.

Notifications show the most recent 50 authorized issue-history entries (including existing history). The unread count covers that window. Mark all read advances a per-user timestamp; events with the same timestamp share read status. No external email, operating-system push alerts or offline delivery are implemented. Single backend instance only; production scaling needs a shared adapter and appropriate deployment configuration.

## v0.4 — Unified portals and hybrid machine learning

The citizen and admin pages now use the worker portal's compact title bar, paired Refresh/Sign out actions, full-width form buttons and responsive navigation. Role-specific features remain intact.

The intelligence service trains a small supervised multinomial Naive Bayes text classifier at startup, using 72 bundled synthetic English examples across six categories. Unigram and bigram features, Laplace smoothing and log probabilities are implemented in Python using the standard library. No external AI service, model downloads or new Python dependencies are required. A score threshold of 0.65 and keyword agreement guard control when the trained model is used; weak or conflicting predictions fall back to the existing rules. Urgency and duplicate detection remain rule-based.

New complaints store the category source, model prediction, uncalibrated model score and model version. Older complaints do not require migration. The administrator can inspect the classification metadata. The score is not a validated probability of correctness.

To update from any earlier version (keep .env and MongoDB volume):

```sh
git pull origin main
docker compose --parallel 1 build intelligence backend citizen admin worker
docker compose up -d --no-deps intelligence backend citizen admin worker
```

Verify the service and evaluate the classifier on a separate 12-example synthetic holdout:

```sh
docker compose exec intelligence python -m unittest -v
docker compose exec intelligence python evaluate.py
docker compose exec backend npm test
node --env-file=.env scripts/smoke.mjs
```

See [model notes](docs/MODEL.md). No real-world accuracy, calibration, multilingual reliability or production readiness is established.

## v0.5–0.6 — Geographic hotspots and multilingual controls

Administrators can see clusters of at least three open reports with geographic links of up to 150 metres. The Python service uses Haversine distance and connected components, and returns cluster extent, category breakdown and high-priority counts. Analysis is limited to the latest 100 open reports. Nearby reports can chain together; a cluster can extend beyond 150 metres and may include duplicate submissions. These are report concentrations, not confirmed unique incidents. Purple map circles show approximate cluster extent, not municipal boundaries.

All three portals include an English/Telugu/Hindi language selector with locally saved preference. Core navigation, authentication, forms, status labels, categories, actions and notification labels are translated. Some explanatory text, API errors, report content and history remain in their original language. The classifier is English-only; interface language does not translate submitted reports.

Update all five application services together, preserving the database:

```sh
git pull origin main
docker compose --parallel 1 build intelligence backend citizen admin worker
docker compose up -d --no-deps intelligence backend citizen admin worker
docker compose exec intelligence python -m unittest -v
docker compose exec backend npm test
node --env-file=.env scripts/smoke.mjs
```

## v0.7–0.8 — Android preparation, security and performance

The worker app includes Capacitor 8 configuration and an Android preparation script. See [Android setup](docs/ANDROID.md). The native project and APK must be generated with the Android SDK; a deployed HTTPS API is required for a working physical-device app. No APK is shipped yet.

Backend hardening adds exact HTTPS origin configuration for deployed clients, no-store API responses, per-account write throttling (30/minute), bounded bearer token length and less detailed unexpected-error logging. Compound indexes support newest-first issue listings by owner/worker, with deterministic ordering. Backend and intelligence containers disallow privilege escalation. The citizen and worker Dockerfiles install dependencies as the non-root user rather than recursively changing ownership on each source rebuild.

Update the affected services while preserving .env and the MongoDB volume:

```sh
git pull origin main
docker compose --parallel 1 build backend citizen worker
docker compose up -d --no-deps backend intelligence citizen worker
docker compose exec backend npm test
node --env-file=.env scripts/smoke.mjs
```

See [security notes](docs/SECURITY.md). This is local-development hardening, not a production security audit or measured performance benchmark.

## v0.9 — AWS deployment preparation

A separate deployment Compose configuration builds static React, Angular and Ionic bundles served by Caddy, with same-origin REST and Socket.IO routing. MongoDB and Python are isolated on an internal network; MongoDB uses a dedicated application account. Start with private SSH-tunnel mode (no public application ports), then enable HTTPS with a hostname you control if public access is needed.

See [AWS deployment guide](docs/AWS.md). The deployment stack uses a separate database volume and .env.deploy; the existing development .env and database are unchanged. Cloud resources have not been provisioned or verified. AWS Free account plan credits and availability are account-dependent; check eligibility before launching.

## v1.0 — Local portfolio release candidate

Documentation, architecture, interview guide and final verification checklist. AWS provisioning and native APK release are deferred. Final end-to-end verification remains separate from CI.
