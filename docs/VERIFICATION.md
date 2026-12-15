# Local release verification

## Known evidence

- v0.6 local run: all five application images built, 11 Python tests passed, four Node tests passed, and the REST workflow smoke test passed (reported terminal output).
- CI run [49486926537](https://github.com/saikiran0563/CivicResolve/actions/runs/49486926537) passed for the AWS-configuration commit b959bdb. CI checks Python and Node unit tests and frontend builds, not full Docker integration.
- Final local stack after v0.8/v0.9 changes, real Socket.IO integration, and cross-browser tests must be verified separately. No APK or AWS deployment is claimed.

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

The real-time smoke test creates synthetic accounts and reports. The browser suite uses mocked API data for layout and language tests, not the real backend. Complete the manual three-tab workflow from [portfolio guide](PORTFOLIO.md), including map with synthetic data, language switching, reconnect and notification read state.

## Release checklist

- [ ] All local services healthy and latest source built
- [ ] Python and Node tests pass
- [ ] REST and real-time smoke tests pass
- [ ] Browser layout tests pass
- [ ] Manual role workflows and persistence verified
- [ ] Actual screenshots captured with synthetic data
- [ ] README and portfolio claims match evidence

AWS, native APK and production validation are deferred. Do not use the application for real emergency reporting.
