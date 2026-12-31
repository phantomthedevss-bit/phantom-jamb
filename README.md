# PHANTOM JAMB CBT V2

An independent UTME practice platform by **Oreoluwa (phantomoxo4)**. Built with React, Vite and Supabase.

## Real page URLs
- `/` — Home
- `/login` — Sign in
- `/register` — Create an account
- `/dashboard` — Candidate overview
- `/practice` — Subject selection and practice modes
- `/exam` — Active CBT session (an active session is held in memory)
- `/results` — Practice history
- `/account` — Candidate account
- `/about` — About Phantom CBT
- `/help` — Candidate help

Vercel rewrites unknown page paths to the React entry point, which reads the requested path and renders the matching page. This is the normal single-entry React deployment pattern; the pages still have distinct URLs and can be opened directly.

## Features
- Real route-based pages with browser back/forward support
- Responsive landing page with real Unsplash study photography
+ Email/password authentication
+ Email confirmation redirects directly to the Phantom JAMB dashboard
+ Password reset returns to the Phantom JAMB login route
- Timed CBT practice, question palette, answer flags and keyboard shortcuts
- Quick practice and a guarded 180-question / 120-minute mock mode
- Score review, explanations and saved candidate history
- Supabase Row Level Security for private exam attempts
- Creator signature: **Made by Oreoluwa (phantomoxo4)**

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Run `npm run dev`.

## Supabase setup
See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md). Email confirmation requires the Phantom JAMB dashboard URL to be added to Supabase's Auth redirect allow list. Never place a Supabase service-role key in a Vite/browser environment variable.

## Question bank
The starter bank contains original demonstration questions, not official JAMB past questions. Add only material you are authorised to reproduce and distribute. Full mock mode requires 60 Use of English questions and 40 questions for each selected subject.

## Image credits
The study photography is sourced from Unsplash:
- [People studying at long tables in a modern library](https://unsplash.com/photos/people-studying-at-long-tables-in-a-modern-library-Qzn1_t80vjI)
- [Student working on a laptop in a library](https://unsplash.com/photos/someone-is-typing-on-a-laptop-keyboard-Kkh9CwrFFR8)

## Deployment
Vercel build command: `npm run build`
Output directory: `dist`
Required environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_SITE_URL`

This is an independent preparation tool and is not affiliated with or endorsed by JAMB.

## ALOC historical-question integration
The Practice Hub can search ALOC's JAMB historical question API. The browser calls the same-origin `/api/aloc/questions` Vercel function; the function validates the candidate's Supabase session and keeps the ALOC API key server-side.

Set these **server-side Vercel Environment Variables** for Production (and Preview if needed):
- `ALOC_API_KEY` — use a newly rotated ALOC key; never commit it or expose it with a `VITE_` prefix.
- `ALOC_BASE_URL` — `https://dev.aloc.com.ng/api/v1`

Each explicit search consumes 1 ALOC credit and returns up to 15 questions. The app does not search automatically. Retrieved questions are kept in the current browser session and are not copied into the permanent question bank. Sign-in is required.
