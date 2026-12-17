# MonsoonCare

Milestone 2 · Full Stack Frontend & AI-Powered Application Development

## Problem

Campus gardeners and volunteers in Mangaluru need a quick way to document leaning saplings, damaged supports, waterlogging and soil erosion after heavy rain. MonsoonCare turns observations into editable maintenance reports so a supervisor can see open issues, name an assignee and record resolution. The starter records illustrate this workflow with sample data.

**Problem selection — Product Hunt.** [Tally](https://www.producthunt.com/products/tally) inspired the low-friction intake form. MonsoonCare adapts that workflow for post-rain inspections by adding standardized issue types, Gemini-assisted drafts, priority, location filters and follow-up status.

## Run locally

Use Node.js 22 or newer.

```text
npm ci
npm run dev
```

Open http://localhost:3000. Copy `.env.example` to `.env.local`, set `GEMINI_API_KEY`, and restart the server to enable live AI drafts. Optionally set `GEMINI_MODEL` to a Gemini model that supports JSON structured output. The key stays server-side. The **Load sample draft** button fills an example and works without a key.

## Demonstration

1. Open **New report** and enter a location and field note.
2. Choose **Generate draft** to request a Gemini draft. Review and edit the title, issue type, priority and follow-up before saving.
3. Search or filter in **Inspections**, reopen the report, add an assignee, and change the status.
4. Refresh to confirm persistence. Delete uses an explicit confirmation.
5. Review the overview totals and recent inspections.

## Implementation

- Next.js App Router serves the overview, inspection list and editor. The interface uses reusable React functional components, destructured props and Tailwind CSS with responsive Grid and Flexbox.
- React Context shares the record collection. Hooks manage synchronization, controlled fields and request state. CRUD persists to browser storage and syncs changes across tabs on the same origin. Separate devices have independent data.
- The browser calls the same-origin `POST /api/draft` REST endpoint with Fetch. The server validates input, requests [Gemini structured output](https://aistudio.google.com/docs/structured-output), validates the result and returns an editable draft. The UI handles loading, missing credentials and provider errors.
- `npm run build` verifies the standard Next.js production build. `npm run start` serves it.
- For a standard Next.js deployment, import the repo into your host and configure `GEMINI_API_KEY` as a server environment variable. The optional `npm run build:sites` produces a Cloudflare Worker bundle for ChatGPT Sites from the same frontend and Gemini handler.

Forest photograph by [Luca Bravo on Unsplash](https://unsplash.com/photos/aerial-photography-of-pine-trees-zAjdgNXsMeg).
