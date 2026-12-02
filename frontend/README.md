# BrainAge Connect Angular Frontend

Angular 22 front end for COM661 CW2. It consumes the BrainAge Connect CW1 API and provides an authenticated research workspace for sample review.

## Run locally

```bash
npm install
npm start
```

Start the synthetic CW1 API from the project root with `START_DEMO.cmd` on Windows or `START_DEMO_MAC.sh` on macOS. The development API URL is `http://127.0.0.1:5001/api/v1`. Production builds use the relative path `/api/v1` from `src/environments/environment.prod.ts`. macOS setup details are in `docs/MACOS_SETUP.md`.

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

The coursework archive must include `package.json` and `package-lock.json` and must exclude `node_modules`, `dist` and local logs. The prepared archive is generated from the project root with:

```bash
cd frontend
zip -qr ../submission/BrainAgeConnect_CW2_Frontend.zip . -x 'node_modules/*' 'dist/*' '.angular/*' '*.log'
```
