# REST API

Base URL: http://localhost:3000/api. Use Authorization: Bearer TOKEN for protected routes.

| Method | Path | Role | Body |
|---|---|---|---|
| POST | /auth/register | Public | email, password |
| POST | /auth/login | Public | email, password |
| GET | /issues | Signed in | None; latest 100 authorized records |
| POST | /issues | Citizen | title, description, latitude, longitude, optional photo data URL |
| GET | /workers | Admin | None |
| PATCH | /issues/:id/assign | Admin | workerId |
| PATCH | /issues/:id/status | Assigned worker | status, note, optional photo |

State machine: reported -> assigned -> in_progress -> resolved. Atomic updates prevent conflicting transitions. Citizens see only their own reports. Workers see only assigned reports. Administrators can see all reports.

Python POST /analyze accepts a title, description, coordinates, and up to 50 nearby candidates. MongoDB's 2dsphere index prefilters unresolved incidents within 150 m. Python computes Haversine distance and Jaccard token similarity; same-category candidates within 100 m with similarity >= 0.4 are suggested. This is a heuristic, with false positives and false negatives. Priority is a 2–5 score based on keywords and potential duplicates, not a safety assessment.

## Manual smoke test
1. Register a synthetic citizen account.
2. Submit title "Water pipe burst", description "Water leaking near gate", coordinates 17.4, 78.4.
3. Submit an identical report. Expect a duplicate suggestion.
4. Sign in as the bootstrap administrator and assign a report.
5. Sign in as the bootstrap worker. Start work, then mark resolved with a note.
6. Refresh the citizen portal and verify the history.
7. Verify another citizen cannot list the original reports. Verify a citizen cannot call assignment endpoints.
8. Restart containers without deleting volumes and verify persistence.

## Before production
Use managed secrets, TLS, least-privilege database accounts, secure image processing with metadata removal, pagination, audit logs, backup/restore, accessible UI, monitoring, abuse protection and independent security testing. Add privacy consent, retention and deletion policies. Do not treat this local MVP as a production-ready government platform.

## Realtime and notification API (v0.3)

- `GET /api/notifications`: returns `{items, unread, readThrough}` for the latest 50 authorized activity entries. Each item contains `_id`, `issueId`, `title`, `status`, `at`, and `read`.
- `PATCH /api/notifications/read`: body `{through: ISO timestamp}` from the list response. Advances the signed-in account's read cursor monotonically.
- Socket.IO at the backend origin: connect with `auth: {token}`. Server verifies JWT, account and role; disconnects on token expiry. Rooms are server-assigned. `issues:changed` signals clients to reload authorized REST data; `notifications:changed` signals read-state updates. No private payload or client mutation events. Reconnect triggers a fresh REST read. No multi-instance adapter or OS push notification support.

## Classification metadata (v0.4)

Python `GET /model` provides the algorithm, version, class list, threshold and training data description. `POST /analyze` additionally returns `classification_source`, `model_category`, `model_score`, and `model_version`. Node stores and returns these as `classificationSource`, `modelCategory`, `modelScore`, and `modelVersion` for new reports. Fields are optional for legacy reports. The model score is uncalibrated; the selected category can differ from the model suggestion because of rule fallback.

## Geographic hotspots (v0.5)

`GET /api/hotspots` is administrator-only. Returns `{clusters,sample_count,link_radius_m,minimum_reports}` from the latest 100 open reports. Each cluster contains latitude/longitude centroid, count, high_priority, categories, radius_m and issue_ids. Python `POST /hotspots` accepts up to 100 validated points. Connected components use links up to 150 m, minimum 3 reports; radius may exceed 150 m. Resolved reports excluded by Node query. No deduplication or street-boundary inference.
