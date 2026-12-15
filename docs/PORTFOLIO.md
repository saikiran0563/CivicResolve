# Portfolio and interview guide

## Project summary

CivicResolve is a local full-stack community maintenance platform with citizen, administrator and field-worker workflows. A Python/FastAPI intelligence service suggests categories, priority, duplicate reports and geographic hotspots. Node.js/Express handles authentication, authorization and persistence; React, Angular and Ionic React provide role-specific interfaces. MongoDB stores issues and their history, and Socket.IO triggers live refreshes.

## Resume description (adapt to your actual contribution)

CivicResolve — Community maintenance platform | Python, FastAPI, Node.js, Express, MongoDB, React, Angular, Ionic, Docker, Git

- Developed and tested a multi-role complaint workflow with JWT authentication, role-scoped REST endpoints, status transitions and real-time update notifications.
- Implemented and evaluated a Python text classifier with rule fallback, geographic proximity clustering and duplicate suggestions using Haversine distance and Jaccard similarity.
- Configured containerized local development, responsive multilingual controls and automated tests; prepared optional cloud and Android build configurations.

Use only statements that reflect work you understand and can demonstrate. AI assistance was used during development; explain your own learning, testing, decisions and changes accurately. Do not claim independent authorship of generated code, production usage, measured speed improvements, real-world model accuracy, a deployed AWS site or a published Android app.

## Demo walkthrough (3–5 minutes)

1. Sign in to the three portals in separate tabs using synthetic accounts.
2. Submit an English water leakage report with synthetic coordinates, then an identical report.
3. Explain the predicted category, advisory priority and duplicate count.
4. Show the admin queue and assign an issue to a worker.
5. Start and resolve the issue in the worker portal; verify the citizen history and live updates.
6. Show analytics, optional map, language switch and the model evaluation output. Use at least three nearby open reports to demonstrate a hotspot.

## Interview questions to practice

- Why split the Python intelligence service from Express? Explain responsibilities and the HTTP contract.
- What is the difference between authentication and authorization? Trace a JWT request and role check.
- How do concurrent updates avoid invalid status transitions? Explain the database update predicate.
- How does multinomial Naive Bayes work? Explain token counts, smoothing, log scores, fallback and the small synthetic data limitation.
- Why use Haversine distance and Jaccard similarity? Explain geographic versus text similarity and false positives.
- What is a connected component? Explain the 150 m link threshold and transitive clustering.
- Why use Socket.IO if REST already exists? Explain invalidation, scoped rooms and reconnect refresh.
- Why index owner/worker and timestamps? Explain query filtering and sorting, not an unmeasured speedup.
- What does Docker Compose provide? Explain service networking, environment variables, volumes and local ports.
- What would you change before production? Discuss privacy, media storage, monitoring, tests, deployment, scaling and security.

## Screenshots

Capture actual running screens with synthetic data, not generated UI mockups. Recommended files: citizen-dashboard.png, admin-dashboard.png, worker-dashboard.png, and hotspot-map.png. Hide credentials, emails, real coordinates and personal information. Save under docs/screenshots/ and add Markdown image links to README only after the images exist. The screenshots directory is not populated in this release candidate.
