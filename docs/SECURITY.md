# Security and performance notes

## Implemented controls
- JWT HS256 signature and issuer validation, two-hour expiration, database-backed role authorization.
- Password hashing with bcrypt; bootstrap credentials supplied by environment. Do not commit .env.
- Auth endpoint IP rate limiting; authenticated writes limited per account. Rate counters are process-local and reset on restart.
- No-store API responses, Helmet headers and explicit browser origins. CORS is a browser control, not authentication. Optional ALLOWED_ORIGINS accepts comma-separated exact HTTPS origins.
- Socket.IO authentication, server-controlled rooms, expiry disconnects and origin checks.
- Body size limit, validation, restricted photo types, scoped issue queries, no public MongoDB port.
- Non-root application containers; no-new-privileges on Node API and Python intelligence.
- Deterministic compound indexes for issue-list sorting and scoped queries; bounded list and hotspot sizes.
- Frontend Docker builds avoid recursively changing dependency ownership.

## Production requirements
Use HTTPS, a properly configured reverse proxy, secrets manager, a dedicated least-privilege MongoDB account rather than the local bootstrap root, encrypted backups, monitored deployment and dependency scanning. Configure the reverse proxy and trusted client IP handling before exposing authentication routes; do not blindly trust forwarded headers. Rate limiting needs a shared store for multiple API instances. Native app distribution requires signing and testing. Establish photo storage limits, retention, malware scanning, account recovery, revocation, abuse reporting and privacy controls before accepting real user data.

The current server is a local portfolio demonstration, not a production-certified service. The indexes and Dockerfile changes are performance-oriented but have not been benchmarked. Notification delivery and photo payload sizes need load testing. Do not expose development servers to the internet.
