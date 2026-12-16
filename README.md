# Freelancer Toolkit

Free, browser-based tools and practical resources for independent professionals.

## Current tools

- Project pricing calculator with configurable contingency.
- Hourly rate planner based on income goal, expenses and billable hours.
- Invoice generator with live preview and browser print / Save as PDF.
- Project quote builder with printable quote output.
- Project profit estimator.
- Session task tracker (temporary; not persisted).
- Retainer income and capacity planner.
- Payment processing fee estimator using fees entered by the visitor.
- Project scope checklist builder with optional clipboard copy.
- Manual backlink opportunity and editorial-safety tracker with local CSV export.
- Client discovery brief builder.
- Project delivery timeline estimator.
- Personalized editorial outreach email draft builder (manual sending only).\n- Local text downloads for the discovery brief, timeline and outreach draft.
- Four original practical guides covering pricing, scope, onboarding and project handover.
- Frequently asked questions covering privacy, account requirements and tool limitations.

## Project files

- `index.html` — homepage and tool interfaces.
- `styles.css` — responsive layout and print styling.
- `app.js` — client-side tool logic.
- `about.html`, `privacy.html`, `terms.html`, `contact.html` — project information pages.
- `robots.txt` — crawler rules and sitemap discovery.
- `sitemap.xml` — public page sitemap.

## Run locally

Open `index.html` in a modern browser, or serve the repository root with a static file server. No package installation, build command, API key, database or login is required.

## Privacy notes

Calculators, generators, Growth Desk and Client Workbench tools run in the browser. Task lists, backlink opportunities and generated drafts exist only in page memory and disappear when the page is refreshed or closed. CSV export is generated locally only when requested. Outreach is never sent automatically. Do not enter confidential or sensitive information.

## Deployment

The repository's `main` branch is connected to the Cloudflare Worker at:
https://freelancer-toolkit.fitbeautyglobal.workers.dev/

Check the Cloudflare deployment status after source updates. Full browser, mobile, accessibility and cross-browser testing still require manual verification.

## Cost policy

The project is designed for a free-first static deployment. Do not enable paid hosting, paid CI, Codespaces, billing, or external APIs without explicit review and approval.
