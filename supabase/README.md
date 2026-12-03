# Supabase edge functions

`functions/generate-answers` writes model answers for a past paper and `functions/generate-quiz` writes quiz questions
from a note. Both use ChatPDF. Shared checks live in `functions/_shared/guard.ts`.

## Secrets (never put keys in the code)

```bash
supabase secrets set CHATPDF_API_KEY=<your key>
# optional: more browser origins allowed to call the functions, comma separated
supabase secrets set EXTRA_ORIGINS=https://your-admin-domain.example
```

The previous ChatPDF key was written in the function source, so **rotate it in the ChatPDF dashboard** and set the new
one as the secret above.

## Prices (whole shillings, from secrets, never from the browser)

```bash
# one semester: access, and the AI add-on on top (100 + 150 = KSh 250 with AI)
supabase secrets set PRICE_ACCESS=100 PRICE_AI=150
# full year (semesters 1 to 3, twelve months): access, and the AI add-on on top (250 + 400 = KSh 650 with AI)
supabase secrets set PRICE_YEAR_ACCESS=250 PRICE_YEAR_AI=400
```

The year pass needs `Documentation/database/year_pass.sql` run first. Until both year secrets are set, the app does not offer it.

## Deploy

```bash
supabase functions deploy generate-answers
supabase functions deploy generate-quiz
supabase functions deploy pricing mpesa-initiate-payment mpesa-payment-callback
```

## What the guard enforces

- The caller must be signed in.
- The file must be one of our own `resources` (an arbitrary URL is refused).
- Students need a current pass for that resource's department, year and semester. Admins (anyone with a role in
  `app_metadata`) may use any file.
- Every response, errors included, carries the CORS headers so the browser can read the message.
