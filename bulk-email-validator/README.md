# Bulk Email Validator

A professional dark-themed web app to validate thousands of emails at once. Checks syntax and MX records — no paid APIs.

## Features

- Paste thousands of emails (comma or newline separated)
- Syntax validation with regex
- MX record lookup via DNS (checks if the domain has a mail server)
- Automatic deduplication
- Dark themed dashboard
- Valid / Invalid two-column results
- Download CSV or Copy to Clipboard
- Mobile friendly

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Vercel Serverless Functions (Node.js)

## Local Development

```bash
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.
For the API to work locally you need to either run `vercel dev` (requires Vercel CLI) or configure a local Express server.

### Run with Vercel CLI (recommended)

```bash
npm install -g vercel
vercel dev
```

This starts everything at `http://localhost:3000`.

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Leave all settings as default — Vercel auto-detects Vite
4. Click **Deploy**

Done. Your app will be live at `https://your-project.vercel.app`.

## Notes

- No paid APIs or external services required
- Stats reset on server cold start (serverless limitation). Add Vercel KV for persistent stats.
- MX lookups may timeout on very large lists (>2000 emails) on Vercel's free tier (10s limit). Upgrade to Pro for 60s timeout.
