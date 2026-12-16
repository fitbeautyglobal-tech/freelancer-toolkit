# Freelancer Toolkit

Free, browser-based tools and practical resources for independent professionals.

## Current working features

- Project pricing calculator with a configurable buffer.
- Hourly rate planner based on an income goal, expenses and billable hours.
- Invoice generator with live preview and browser print / Save as PDF.
- Project quote builder with printable quote output.
- Project profit estimator.
- Temporary session task tracker (not persisted or uploaded).\n- Retainer income and capacity planner.\n- Payment processing fee estimator (uses fees entered by the visitor).\n- Project scope checklist builder with optional clipboard copy.\n- Manual backlink opportunity and editorial-safety tracker with local CSV export; no scraping, automated link creation or outreach.

## Project files

- `index.html` — homepage and tool interfaces.
- `styles.css` — responsive layout and print styling.
- `app.js` — client-side tool logic.
- `about.html`, `privacy.html`, `terms.html`, `contact.html` — project information pages.
- `robots.txt` — basic crawler rules.

## Run locally

This is a static website. Open `index.html` in a modern browser, or serve the repository root with any simple static file server. No package installation, build command, API key, database or login is required.

## Privacy notes

Calculators, document generators and Growth Desk utilities run in the browser. Task and backlink research entries exist only in page memory for the current session. CSV export is generated locally only when requested. Do not enter confidential or sensitive information. Review the Privacy page whenever new services are introduced.

## Deployment status

The source is in the `main` branch. A Worker deployment was previously created at `freelancer-toolkit.fitbeautyglobal.workers.dev`. Recheck the current deployment after source updates. Full browser, mobile, accessibility and cross-browser testing remain pending.

## Cost policy

The project is designed for a free-first static deployment. Do not enable paid hosting, paid CI, Codespaces, billing, or external APIs without explicit review and approval.
