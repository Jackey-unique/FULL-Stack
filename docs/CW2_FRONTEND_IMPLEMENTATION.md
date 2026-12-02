# CW2 Front-end implementation record

## Application purpose

BrainAge Connect is an authenticated Angular research workspace for reviewing neonatal brain-imaging sample metadata, maintaining research notes, and inspecting supplied precomputed brain-age analyses.

## Front-end modules

- `frontend/src/app/core` contains the API client, authentication state, JWT interceptor, route guards, sample, analytics and administrator services.
- `frontend/src/app/models` contains typed API response and domain models.
- `frontend/src/app/features/auth` contains login and registration.
- `frontend/src/app/features/layout` contains the responsive application shell and role-aware navigation.
- `frontend/src/app/features/dashboard` provides overview metrics and cohort summaries.
- `frontend/src/app/features/samples` provides search, filters, pagination, sample CRUD, note CRUD and analysis CRUD.
- `frontend/src/app/features/analytics` provides cohort, maturity and paired modality summaries plus CSV export.
- `frontend/src/app/features/admin` provides account activation and deactivation for administrators.

## API operations used

`POST /auth/login`, `POST /auth/register`, `GET /auth/me`, `POST /auth/logout`, `GET /samples`, `POST /samples`, `GET /samples/{id}`, `PATCH /samples/{id}`, `DELETE /samples/{id}`, nested note and analysis CRUD routes, `GET /statistics/overview`, `GET /statistics/cohorts`, `GET /statistics/maturity`, `GET /statistics/comparison`, `GET /exports/cohorts`, `GET /users`, and `PATCH /users/{id}`.

No CW1 API change was required for the front-end. The production API base path is configured through `src/environments/environment.prod.ts`.

## Authentication and data flow

`AuthService` stores the short-lived access token and current user profile. `authInterceptor` adds the bearer header to every API request and clears the session after a 401 response. `authGuard` protects the application shell and `adminGuard` protects the administration route. Components use typed services and render loading, empty and error states.

The sample form builds a write whitelist before PATCH or POST, so read-only identifiers, version fields and embedded arrays never get sent back to the API. Imported dHCP identity and modality fields are disabled in the edit view. Notes and analyses expose create, edit and delete actions in the detail view.

## Verification performed

From `frontend/`, `npm run build` completes successfully and `npm test -- --watch=false` passes the Angular test suite. The development server was also started successfully on port 4200.

The repository includes `SETUP_MACOS.sh`, `START_DEMO_MAC.sh`, `START_PROJECT_MAC.sh` and `STOP_PROJECT_MAC.sh`. On the current Apple Silicon machine, Homebrew MongoDB 8.0.34 starts on port 27018, the synthetic API starts on port 5001, and the real-data API uses port 5050 to avoid the macOS AirPlay Receiver reservation on port 5000.

The final coursework archive should include `package.json` and `package-lock.json` and exclude `node_modules` and `dist`.
