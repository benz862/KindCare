# Architecture

## Trust boundaries

The browser receives only the Supabase project URL and publishable key. Next.js Server Components and Server Actions resolve the signed-in user from secure session cookies. The active household, role, and permissions are loaded from `household_members`; action payloads never establish authority.

Every ordinary data query uses the signed-in user's Supabase session and is checked twice:

1. Server authorization verifies authentication, active membership, role/permission, and resource household ownership.
2. Postgres row-level security independently limits rows using `auth.uid()`.

The service-role client is server-only and limited to audit writes, auth administration, invitation acceptance, ownership transfer, fictional seeding, and future workers. Each call site first verifies a user context or a trusted job identity. The service-role key must never be prefixed with `NEXT_PUBLIC_`.

## Application layout

Routes are flat under `src/app` (there are no route groups); `src/proxy.ts` guards every non-public path and redirects signed-out requests to `/sign-in` (or `/owner/sign-in` for owner paths).

- Public: `/` (marketing homepage), `/sign-in`, `/sign-up`, `/reset-password`, `/update-password`, `/privacy`, `/terms`, `/invite/[token]`, `/setup/[token]` and `/setup/[token]/device` (patient setup), `/auth/callback`, `/api/health`, `/api/stripe/webhook`.
- Supported-member experience: `/home` (large-type home: today's message, next reminder, trusted contacts, help action).
- Caregiver workspace: `/today`, `/messages`, `/moments`, `/conversations`, `/calendar`, `/plan`, `/people`, `/notices`.
- Household administration: `/settings` (household, privacy, help action, billing), `/onboarding` (create a household).
- Owner: `/owner` and `/owner/sign-in` (SkillBinder-only metrics and notices).
- Companion APIs: `/api/companion` (text), `/api/companion/realtime` (voice), `/api/companion/record`.
- Server Actions live beside the pages (`src/app/*-actions.ts`); shared logic is in `src/lib` (`auth`, `billing`, `owner`, `supabase`, plus plan/companion helpers).
- `supabase/migrations`: schema, RLS, private storage policies, constraints, and the scheduled-delivery cron job.

## Data and job model

Postgres is the source of truth. All household-owned rows include `household_id`, with composite foreign keys preventing a child resource from referencing another household. Local timestamps retain an IANA timezone and are converted server-side.

Voice notes are uploaded to private, household-scoped Supabase Storage and played back through the signed-in member's session. Scheduled deliveries are stored in `scheduled_deliveries` and released by a Postgres `pg_cron` job calling `deliver_due_voice_notes()`, so a note does not appear to the member before its delivery time. All notifications are in-app only: there is no external email/SMS/push delivery yet, and adding it must come with the retry, deduplication, and missed-notification operations described in `docs/RUNBOOK.md`.

## Consent and safety

Conversation consent is append-only: summaries, full transcripts, or safety-only. RLS allows caregiver transcript access only for `full_transcripts`; safety-only conversations are not caregiver-readable. The supported member can see and change the current mode and its dated history.

Medication data represents reminders and member check-ins only. `need_help` creates a factual concerning alert and a neutral in-app caregiver notification. The member's page always offers direct trusted-contact and local emergency calling and explicitly says the app does not monitor or dispatch help.
