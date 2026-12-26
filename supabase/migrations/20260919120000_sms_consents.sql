-- SMS (text message) opt-in records for A2P 10DLC compliance.
--
-- One append-only row per consent event: a household member opting in or out
-- of KindCare text alerts from Settings. The exact consent wording shown at
-- the moment of opt-in is stored with the row, together with the timestamp,
-- so the household's consent evidence does not depend on the current copy of
-- any page. Rows are never updated or deleted by the app; opting out inserts
-- a new 'opted_out' row, and the newest row for a profile is the current
-- state.

create table public.sms_consents (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  household_id uuid references public.households (id) on delete cascade,
  phone_number text not null
    check (phone_number ~ '^\+1[0-9]{10}$'),
  status text not null
    check (status in ('opted_in', 'opted_out')),
  consent_text text not null
    check (char_length(btrim(consent_text)) between 1 and 1000),
  source text not null default 'settings'
    check (char_length(btrim(source)) between 1 and 40),
  created_at timestamptz not null default now()
);

create index sms_consents_profile_idx
  on public.sms_consents (profile_id, created_at desc);

alter table public.sms_consents enable row level security;
alter table public.sms_consents force row level security;

create policy sms_consents_select on public.sms_consents
  for select to authenticated
  using (profile_id = (select auth.uid()));

create policy sms_consents_insert on public.sms_consents
  for insert to authenticated
  with check (profile_id = (select auth.uid()));

grant select, insert on table public.sms_consents to authenticated;
revoke update, delete on table public.sms_consents from public, anon, authenticated;
