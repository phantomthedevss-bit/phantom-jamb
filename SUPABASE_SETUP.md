# Supabase setup — Phantom JAMB CBT V2

The project uses Supabase Auth and two public-schema tables:
- `question_bank`: published exam questions.
- `exam_attempts`: each authenticated candidate can read and insert only their own results.

The question and attempt tables have already been created in the connected project by the initial setup migration. Re-running the schema below is safe.

## 1. API credentials
In Supabase Dashboard → Project Settings → API, copy the Project URL and a publishable key. Set the Vercel environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Never put the service-role key in a Vite/browser environment variable.

## 2. Enable email/password
Go to Authentication → Sign In / Providers → Email and enable password sign-in. Configure email confirmation to your preference. Set the Site URL to the production website and add your local and Vercel URLs to the redirect allow list.

## 3. Fix Google sign-in
The visible error “Unsupported provider: provider is not enabled” means Google is currently disabled in Supabase Auth. To enable it:
1. Open Authentication → Sign In / Providers → Google.
2. Enable Google.
3. Add your Google OAuth Client ID and Client Secret.
4. In Google Cloud Console, add this as an authorised redirect URI:
   `https://bmtvkpugazahzujxnrzc.supabase.co/auth/v1/callback`
5. In Supabase Authentication → URL Configuration, allow the production Vercel URL and your local development URL.

The app cannot supply Google's client credentials automatically: they belong to the Google Cloud OAuth project owner.

## 4. Enable phone/password
Enable Phone under Authentication → Sign In / Providers, configure an SMS provider, and use E.164 phone numbers such as `+2348012345678`. Phone sign-up sends an SMS OTP; users verify their number before using it to sign in.

## 5. Import authorised past questions
Import CSV/JSON rows into `public.question_bank` with:
`id, subject, topic, year, question, options, correct_option, explanation, source_label, is_published`.
The `options` value must be JSON with A, B, C and D keys, e.g. `{"A":"Option A","B":"Option B","C":"Option C","D":"Option D"}`.
Use truthful source labels and confirm distribution rights before publishing past-paper material.

## 6. Full mock requirements
Full mode becomes available only when the selected subjects have 60 published Use of English questions and 40 published questions for each of the three chosen subjects. This prevents a short demo bank from being presented as a full exam.