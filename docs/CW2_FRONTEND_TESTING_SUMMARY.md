# CW2 Front-end Testing Summary

## Vitest automated tests

The project uses the Angular CLI test runner backed by Vitest. Run the tests from `frontend/` with:

```bash
npm test -- --watch=false
```

The suite contains four focused test files.

| Test file | Test | Result |
|---|---|---|
| `src/app/app.spec.ts` | Root application creates successfully | Passed |
| `src/app/core/services/auth.service.spec.ts` | Login stores token and current user | Passed |
| `src/app/core/services/sample.service.spec.ts` | Search filters and pagination become query parameters | Passed |
| `src/app/core/services/sample.service.spec.ts` | Partial edit uses PATCH with the supplied body | Passed |
| `src/app/core/services/sample.service.spec.ts` | Note and analysis edits use nested PATCH routes | Passed |
| `src/app/core/guards/auth.guard.spec.ts` | Unauthenticated user receives the login redirect | Passed |

The latest run completed with 4 test files, 6 tests passed, and 0 failures.

The macOS integration check also passed. `GET /health` returned `ok`, `POST /auth/login` returned the administrator token and profile, and an authenticated `GET /samples` returned the seeded demo total of 150 records.

An end-to-end API smoke test also created, edited and deleted a temporary sample, edited and deleted a Note, and edited and deleted an Analysis. All operations passed and the temporary sample was removed.

## Manual test code and results

Manual testing uses the running Angular application at `http://127.0.0.1:4200` and the CW1 synthetic API started with `START_DEMO_MAC.sh` on macOS or `START_DEMO.cmd` on Windows. The macOS launcher now starts the Homebrew MongoDB Community server on port 27018, seeds the isolated demo database when empty, and starts the API on port 5001. The test cases and expected results are prepared below for the browser evidence session. Replace the final status with screenshot filenames after the live browser run.

| ID | Test code | Expected result | Result |
|---|---|---|---|
| M01 | `demo.admin / DemoAdmin!2026` at `/login` | Dashboard opens and the Administration link is visible | Capture after live run |
| M02 | Submit an empty login form | Required validation prevents submission | Capture after live run |
| M03 | Open Samples and search `SYNTH` | The table refreshes with matching records and pagination | Capture after live run |
| M04 | Set modality to `dMRI` and status to `ready` | Both query filters are applied together | Capture after live run |
| M05 | Open a sample and add a research note | New note appears in the detail view | Capture after live run |
| M06 | Add an analysis with modality, estimate, method, version and provenance | Result appears with server-derived age difference | Capture after live run |
| M07 | Edit a sample description and save | Updated value is returned and displayed | Capture after live run |
| M08 | Delete a manually created sample | Confirmation is requested and the list is shown afterwards | Capture after live run |
| M09 | Open Analytics and apply method/model filters | Cohorts, maturity and paired comparison refresh | Capture after live run |
| M10 | Click Export CSV | Browser downloads `brainage-cohorts.csv` | Capture after live run |
| M11 | Sign in as a researcher and open `/admin` | Route redirects to Dashboard | Capture after live run |
| M12 | Administrator deactivates a test account | The account changes to inactive and cannot sign in | Capture after live run |
| M13 | Sign out and revisit `/dashboard` | Route guard redirects to Login | Capture after live run |
| M14 | Resize browser to mobile width | Navigation and panels remain usable without horizontal page overflow | Capture after live run |

The manual cases describe the application workflow and are separate from the automated Vitest evidence. Screenshots and final statuses should be added during the video preparation session.
