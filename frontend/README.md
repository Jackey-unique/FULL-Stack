# BrainAge Connect Angular Frontend

Angular 22 front end for COM661 CW2. It consumes the BrainAge Connect CW1 API and provides an authenticated research workspace for sample review.

## Run locally

```bash
npm ci
npm start
```

Use Node.js 24 and npm 11. From the original project root, start the synthetic CW1 API with `START_DEMO.cmd` on Windows or `START_DEMO_MAC.sh` on macOS. The API uses the separately supplied CW1 Flask and MongoDB project. The development API URL is `http://127.0.0.1:5001/api/v1`. Open `http://127.0.0.1:4200` for Angular. In production, serve the Angular app and proxy `/api/v1` to the API on the same origin. Configure the host to return Angular's `index.html` for client-side routes.

## Features

- Login, account request, JWT interceptor, automatic 401 sign-out and protected routes.
- Dashboard overview, age cohorts and modality summaries.
- Sample search, modality and status filters, stable pagination, create, edit and delete.
- Sample detail view with notes and precomputed analysis CRUD.
- Server-derived analysis age differences, maturity summaries, paired comparison and CSV export.
- Administrator account activation and deactivation with role-aware navigation.
- Loading, empty, validation, error and responsive mobile states.

## Verification

```bash
npm run build
npm test -- --watch=false
npm run docs
```

The test command uses Vitest through the Angular CLI. `npm run docs` generates the Compodoc site in `documentation/`.

The coursework archive contains the Angular source, dependency lockfile and generated Compodoc site. Open `documentation/index.html` for the component and service reference.
