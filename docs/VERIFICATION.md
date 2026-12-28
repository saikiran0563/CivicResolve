# Local release verification

## Final automated verification — 2026-12-15

User-supplied PowerShell output for commit `c990baf` records five application image builds and six running/started containers; 11 Python and 6 Node unit tests passed, REST smoke test passed, real-time smoke test passed, and all nine Playwright layout tests passed across Chromium, Firefox and WebKit (35.7 s). The browser suite uses mocked API data. Synthetic holdout evaluation: raw accuracy 11/12 (91.67%), hybrid accuracy 7/12 (58.33%), 3/12 raw scores above the threshold. The hybrid fallback underperforms the raw model on this small set; neither result establishes real-world accuracy. At that point, manual workflow, persistence checks and actual screenshots remained pending.

## Live Docker Compose integration verification — 2026-12-28

[CI run 52260963148](https://github.com/saikiran0563/CivicResolve/actions/runs/52260963148) passed all six jobs, including the real backend and portfolio screenshots job. An isolated stack used random CI credentials and a disposable MongoDB volume. The browser suite ran Chromium against actual services, not API mocks.

- REST and real-time smoke tests passed; unauthorized role access was rejected.
- Citizen, admin and worker authenticated dashboard views were checked at 1440 px desktop and 390 px mobile widths; horizontal overflow checks passed.
- The issue lifecycle was tested against the API (assignment, start, resolution) and persisted issue and history were rechecked after MongoDB/API restart.
- Six screenshot PNGs were captured from the running stack and preserved in the [gallery](screenshots/README.md), all using synthetic data.

This verifies automated scenarios only. A human walkthrough (including maps, language switching, reconnect and notification read state), native APK, real-world performance, security audit and live cloud deployment remain unverified.

## Earlier evidence

- v0.6 local run: all five application images built, 11 Python tests passed, four Node tests passed, and the REST workflow smoke test passed (reported terminal output).
- CI run [49486926537](https://github.com/saikiran0563/CivicResolve/actions/runs/49486926537) passed for the AWS-configuration commit b959bdb. CI checks Python and Node unit tests and frontend builds, not full Docker integration.
- The later automated integration run supplements the local verification evidence. No APK or AWS deployment is claimed.

## Final local run

From the project root, keep the existing .env and volume:
```powershell
git pull origin main
docker compose --parallel 1 build intelligence backend citizen admin worker
docker compose up -d
docker compose ps
Invoke-RestMethod http://localhost:3000/health
Invoke-RestMethod http://localhost:8000/health
docker compose exec intelligence python -m unittest -v
docker compose exec intelligence python evaluate.py
docker compose exec backend npm test
node --env-file=.env scripts/smoke.mjs
```

The smoke test creates synthetic test accounts and complaints. Use a disposable development database or accept that test records remain in your local database.

## Browser and real-time checks

```powershell
cd tests/browser
npm install
npm run test:realtime
npx playwright install
npm test
cd ../..
```

The real-time smoke test creates synthetic accounts and reports. The layout and language suite uses mocked API data; the separate live CI job tests the actual backend. Complete the manual three-tab workflow from [portfolio guide](PORTFOLIO.md), including map with synthetic data, language switching, reconnect and notification read state.

## Release checklist

- [ ] All local services healthy and latest source built
- [x] Python and Node tests pass
- [x] REST and real-time smoke tests pass
- [x] Browser layout tests pass
- [x] Automated role and persistence verification in CI
- [x] Actual screenshots captured with synthetic data
- [ ] Human/manual workflow walkthrough completed
- [x] README and portfolio claims match automated evidence

AWS, native APK and production validation are deferred. Do not use the application for real emergency reporting.
