# API Endpoints Summary

BrainAge Connect · COM661 CW2 · Boyu Yuan · B01089181

Development base URL: `http://127.0.0.1:5001/api/v1`. The production build uses the same-origin prefix `/api/v1`. All paths below are relative to this prefix.

## Changes since CW1

The Angular front end reuses the CW1 Flask API. CW2 added or modified no backend endpoints. The Administration screen uses the existing `PUT /users/{user_id}` route for account activation.

## Authentication and sample registry

| Method | Path | Purpose and front-end use | Access |
|---|---|---|---|
| POST | `/auth/register` | Request a researcher account pending administrator approval. | Public |
| POST | `/auth/login` | Sign in and receive a JWT and the user profile. | Public |
| POST | `/auth/logout` | Revoke the current token when the user signs out. | Signed in |
| GET | `/samples` | Search by sample code, filter by modality and status, and retrieve one page. | Signed in |
| POST | `/samples` | Create a manual metadata record from the sample form. | Signed in |
| GET | `/samples/{sample_id}` | Load a visible record in the detail or edit view. | Visible sample |
| PATCH | `/samples/{sample_id}` | Save edits from the sample form. | Owner or admin |
| DELETE | `/samples/{sample_id}` | Remove the sample and its embedded notes and analyses. | Owner or admin |
| GET | `/samples/{sample_id}/notes` | Load the sample's notes in the detail view. | Visible sample |
| POST | `/samples/{sample_id}/notes` | Add a research note to the sample. | Visible sample |
| PATCH | `/samples/{sample_id}/notes/{note_id}` | Edit a note on the sample. | Note author or admin |
| DELETE | `/samples/{sample_id}/notes/{note_id}` | Delete a note from the sample. | Note author or admin |
| GET | `/samples/{sample_id}/analyses` | Load the sample's analysis history. | Visible sample |
| POST | `/samples/{sample_id}/analyses` | Add a supplied brain-age estimate and its provenance. | Visible sample |
| PATCH | `/samples/{sample_id}/analyses/{analysis_id}` | Update a supplied analysis. | Analysis author or admin |
| DELETE | `/samples/{sample_id}/analyses/{analysis_id}` | Remove an analysis from the history. | Analysis author or admin |

## Analytics and administration

| Method | Path | Purpose and front-end use | Access |
|---|---|---|---|
| GET | `/statistics/overview` | Populate dashboard totals and counts by status, source and modality. | Signed in |
| GET | `/statistics/cohorts` | Populate the age-cohort table. | Signed in |
| GET | `/statistics/maturity` | Summarise supplied estimates by age group, with optional method and model filters. | Signed in |
| GET | `/statistics/comparison` | Compare paired dMRI and fMRI estimates. | Signed in |
| GET | `/exports/cohorts` | Download the cohort table when `format=csv`. | Signed in |
| GET | `/users` | List accounts on the Administration page. | Admin |
| PUT | `/users/{user_id}` | Activate or deactivate a selected account. | Admin |

## Request and response examples

For protected requests, the Angular interceptor sends `Authorization: Bearer <token>`. A researcher can access shared samples and their own samples. Administrators can access all samples. The server checks access before applying writes.

| Operation | Example request | Expected response |
|---|---|---|
| Filter the registry | `GET /samples?q=DEMO-&modality=dmri&status=completed&page=1&page_size=10` | 200. The `data` array contains rows and `pagination` contains `page`, `page_size`, `total` and `pages`. |
| Create a sample | `POST /samples` with JSON `{"sample_code":"CW2-VIDEO-001","age_at_scan_weeks":40,"has_dmri":true}` | 201. Angular uses the returned `data._id` to open the detail view. |
| Edit the sample | `PATCH /samples/{sample_id}` with JSON `{"description":"Synthetic demonstration record."}` | 200. The response contains the updated record in `data`. |
| Approve an account | `PUT /users/{user_id}` with JSON `{"active":true}` | 200. The row reads `data.active` from the updated account. |
| Download a CSV | `GET /exports/cohorts?format=csv` | 200. Angular reads the CSV as a Blob and saves it as `brainage-cohorts.csv`. |

A successful deletion or sign-out returns 204. JSON errors use an `error` object with `status` and `message`. The interceptor clears the session and redirects to login for protected requests that return 401.

## External services

| Service | Provider | Purpose |
|---|---|---|
| `fonts.googleapis.com` and `fonts.gstatic.com` | Google Fonts | Supply the DM Sans stylesheet and font files. |
