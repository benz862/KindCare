# KindCare

KindCare is a SkillBinder LLC product for supportive companionship and household care coordination.

> More connection. More kindness. More peace of mind.

KindCare is not medical advice, medical monitoring, or emergency dispatch.

This is a fresh rebuild. Product source of truth: `src/MD files/` (also copied in `docs/kindcare-rebuild/`).

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Do not commit `.env.local`, service-role keys, or real person data.

## Current phase

Live product, Phase 1 revamp complete locally (Dec 26, 2026). Implemented: Supabase authentication (email/password, Google, passkeys, TOTP assurance for sensitive actions), households with role-based membership and RLS, patient setup links, member home, caregiver Today view, moments, voice/text notes with scheduled delivery (pg_cron), calendar, routines and caregiver-entered medication plans, one-tap requests, handoffs, help alerts, the OpenAI-powered voice/text companion, Stripe billing with a 7-day trial (Checkout + customer portal + webhooks), and an owner dashboard.

Public face (Phase 1): a marketing homepage at `/` with public pricing and FAQ (sign-in remains at `/sign-in` and in a homepage section), complete privacy notice and terms pages, `/api/health`, Open Graph/Twitter metadata, and sitemap/robots.

Still open (later phases): external notifications (email/SMS/push) — today all alerts and reminders are in-app only and invitations/setup links are shared by the family; account data export/deletion workflow; MFA recovery policy; and a verified end-to-end live production test. See `docs/RUNBOOK.md` for the launch gate.

## Verification

```bash
npm run lint
npm run typecheck
```
