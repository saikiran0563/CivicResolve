# Responsive interface validation

The citizen, admin and field worker applications use the same visual tokens, responsive CSS grid layouts, flexible forms, readable status labels, keyboard focus indicators, and reduced-motion support. The CSS is mirrored in each independently built frontend; keep the three copies synchronized.

## Manual checks
Test in Chrome/Edge, Firefox and Safari, using real devices where available:
- 320–390 px: narrow and typical phones, portrait and landscape.
- 768 px: tablet.
- 1024 px: small laptop or landscape tablet.
- 1440 px and wider: desktop.
- Keyboard-only navigation, browser zoom, long report titles, forms, photo evidence, filters, map and status changes.
- Test login and all three role workflows after resizing.
- Enable the external map with synthetic or consented data only.

## Automated browser layout checks
With the local Compose stack running, from the repository root:
```powershell
cd tests/browser
npm install
npx playwright install
npm test
cd ../..
```

Tests exercise the three sign-in and authenticated layouts at five widths in Chromium, Firefox and WebKit, using intercepted API responses containing synthetic data. They do not modify the database or verify the actual backend. Run the existing API smoke test separately. The browser packages are not included in application Docker images. On Linux Playwright may require system dependencies.

## Device access
The development ports intentionally bind to 127.0.0.1. Responsive layout does not make the app accessible on another physical device. Use browser device emulation on the host for now. A production HTTPS deployment with same-origin API routing is required for safe access from other devices, including browser geolocation on phones. Do not expose development servers directly to the public internet.

Browser testing does not prove compatibility with every device, embedded webview, or assistive technology.
