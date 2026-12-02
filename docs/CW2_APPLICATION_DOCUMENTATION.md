# BrainAge Connect Angular Application Documentation

BrainAge Connect is an Angular research workspace for authenticated review of neonatal brain-imaging sample metadata and supplied precomputed brain-age analyses.

## Main workflow

Users request access, sign in after administrator approval, inspect the dashboard, search and filter samples, open a detailed record, maintain notes and analysis history, inspect descriptive analytics, and export cohort summaries. Administrators additionally manage account activation and deactivation.

## Angular structure

The application uses standalone Angular components and lazy route loading. `core/services` owns API communication, `models` defines the domain contracts, `authInterceptor` adds bearer tokens and handles 401 responses, and route guards protect the authenticated and administrator areas. Feature components keep the template and feature-specific interaction together.

## Data and permission handling

The API remains the authority for sample visibility, ownership, author checks and administrator permissions. The front end reflects these permissions by protecting routes and hiding administrator navigation for researchers. The server calculates analysis age differences, which are displayed directly in the detail and analytics views.

## Accessibility and interface behaviour

Forms use labels, required validation and focus outlines. Tables have explicit headings. Empty, loading and error states are present. The shell collapses navigation for narrow screens and all actions remain keyboard reachable.

The generated Compodoc site in `frontend/documentation` contains the source-level component and service index. This document supplies the user-facing application overview required for the coursework documentation evidence.
