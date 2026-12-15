# Architecture

## System context

```mermaid
flowchart TD
    C[Citizen · React] -->|REST and Socket.IO| A[Node.js · Express]
    D[Admin · Angular] -->|REST and Socket.IO| A
    W[Worker · Ionic React] -->|REST and Socket.IO| A
    A -->|Mongoose| M[(MongoDB)]
    A -->|HTTP JSON| P[Python · FastAPI]
    P --> T[Naive Bayes and keyword fallback]
    P --> G[Haversine, Jaccard, geographic clusters]
```

The local stack publishes frontend and API ports only on the host loopback interface. MongoDB is not published. Each frontend is built independently. The optional cloud configuration replaces development frontend servers with static bundles behind a single Caddy gateway; it has not been deployed.

## Responsibilities

| Layer | Responsibility |
|---|---|
| Citizen | Registration, report submission, coordinates, evidence, own report history |
| Administrator | Queue, search, filters, worker assignment, analytics, optional map, hotspots |
| Worker | Assigned orders, progress notes and resolution evidence |
| Express | Input validation, authentication, authorization, state transitions, REST, real-time invalidation |
| MongoDB | Users, password hashes, issues, status history, notification read cursor and geographic indexes |
| FastAPI | Text classification, urgency heuristic, duplicate suggestions and hotspot calculations |

## Report lifecycle

```mermaid
stateDiagram-v2
    [*] --> reported: Citizen submits
    reported --> assigned: Admin selects worker
    assigned --> in_progress: Assigned worker starts
    in_progress --> resolved: Assigned worker completes
    resolved --> [*]
```

The API validates the caller's role, report ownership or worker assignment, and allowed transition. Database writes use status predicates to prevent competing updates from skipping states. Issue creation requires a successful intelligence response. Photos are optional bounded data URLs; no external media service is used.

## Intelligence pipeline

1. Extract lowercase English unigrams and bigrams.
2. Train and predict using the bundled synthetic multinomial Naive Bayes model; use keyword fallback for weak/conflicting predictions.
3. Query up to 50 nearby open candidates using the MongoDB 2dsphere index; suggest same-category duplicates within 100 m and token similarity of at least 0.4.
4. Compute rule-based priority (2–5), not emergency severity.
5. Store the report and model metadata; emit an invalidation signal to authorized Socket.IO rooms.

Hotspots use connected components of nearby open reports with 150 m links and a minimum of three reports. The latest 100 open records are considered. Clusters may span a wider area and can include duplicates.

## Real-time design

Socket.IO verifies JWT and retrieves the account role before joining server-controlled rooms. Events contain no private issue content. Clients fetch fresh authorized REST data on change or reconnection. Notification history comes from persisted issue history; a per-account timestamp stores read state. This single-instance design has no distributed event adapter or offline push delivery.

## Trade-offs

The local demo prioritizes simple, reproducible operation over production scale. Issue lists are bounded to 100, notifications to 50, and photo payloads are embedded. Production would need pagination, object storage, privacy controls, observability, load testing, session management, representative ML data and a security review. See [security notes](SECURITY.md) and [model card](MODEL.md).
