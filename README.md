# PHANTOM JAMB CBT V2

An independent, responsive UTME practice platform by Oreoluwa (phantomoxo4). Built with React, Vite and Supabase.

## V2 features
- Realistic CBT interface with countdown, answer palette, review flags and keyboard navigation
- Subject combinations with compulsory Use of English
- Quick practice mode and a guarded 180-question / 120-minute full mock mode
- Score breakdown, explanations and saved candidate history
- Email/password and phone/password authentication
- Google OAuth integration with a clear setup message when the provider is disabled
- Responsive candidate dashboard, progress summaries and result history
- Supabase Row Level Security for private exam attempts
- Persistent creator credit: **Made by Oreoluwa (phantomoxo4)**

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Run `npm run dev`.

## Supabase setup
See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md). The starter questions are original demonstration questions, not official JAMB past questions. Add only question material you are authorised to reproduce and distribute.

## Deployment
Vercel build command: `npm run build`
Output directory: `dist`
Required environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

This is an independent practice tool and is not affiliated with, endorsed by, or operated by JAMB.