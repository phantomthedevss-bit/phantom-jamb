# Supabase setup — Phantom JAMB CBT V2

The project uses Supabase Auth and two public-schema tables:
- `question_bank`: published exam questions.
- `exam_attempts`: candidates can read and insert only their own results.

## 1. Vercel environment variables
Set these values in Vercel → Project → Settings → Environment Variables:

- `VITE_SUPABASE_URL`: your Supabase project URL.
- `VITE_SUPABASE_ANON_KEY`: your Supabase publishable key.
- `VITE_SITE_URL`: `https://phantom-jamb.vercel.app`

Never put the Supabase service-role key in a Vite/browser environment variable.

## 2. Email/password authentication
In Supabase Dashboard → Authentication → Sign In / Providers → Email, leave Email enabled. Email confirmation can remain enabled.

## 3. Important: route confirmation emails to Phantom JAMB
The Phantom JAMB signup code now explicitly passes this Supabase Auth redirect:
`https://phantom-jamb.vercel.app/dashboard`

In Supabase Dashboard → Authentication → URL Configuration → Redirect URLs, add:

`https://phantom-jamb.vercel.app/dashboard`

Also add this password-reset destination:

`https://phantom-jamb.vercel.app/login`

You can instead add the wildcard:

`https://phantom-jamb.vercel.app/**`

Save the changes. The redirect must be on the allow list for Supabase to use it.

### Why the old link opened the FUTA project
The previous signup code did not pass an `emailRedirectTo` value. Supabase therefore used the project's configured Site URL as the fallback. That Site URL appears to have been set for the FUTA app.

**Important:** if FUTA also uses this same Supabase project, do not change the global Site URL just to fix Phantom JAMB; doing that could change FUTA's default auth destination. Keep the Site URL for the app that owns the Supabase project's default, and use the explicit Phantom JAMB redirect above for this app.

The default Supabase confirmation email template should use `{{ .ConfirmationURL }}`. Do not hardcode a FUTA URL into the confirmation email template. The Supabase email template variables `{{ .RedirectTo }}` and `{{ .SiteURL }}` are different: `RedirectTo` is the per-request redirect, while `SiteURL` is the project-wide default.

## 4. Providers
This version exposes email/password sign-in only. Google and phone/SMS sign-in controls have been removed from the website so candidates are not sent into provider setup screens. Phone/SMS can be added later when a suitable SMS provider is configured.

## 5. Import authorised past questions
Import CSV/JSON rows into `public.question_bank` with:
`id, subject, topic, year, question, options, correct_option, explanation, source_label, is_published`.

The `options` value must be JSON with A, B, C and D keys, e.g. `{"A":"Option A","B":"Option B","C":"Option C","D":"Option D"}`.

Use truthful source labels and confirm distribution rights before publishing past-paper material.

## 6. Full mock requirements
Full mode becomes available only when the selected subjects have 60 published Use of English questions and 40 published questions for each of the three chosen subjects.