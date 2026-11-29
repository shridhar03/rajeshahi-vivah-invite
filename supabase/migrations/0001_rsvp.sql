-- ─────────────────────────────────────────────────────────────────────────────
-- Rajeshahi Vivah · RSVP schema + row-level security
-- The site is static (GitHub Pages) and talks to Supabase with the PUBLIC anon key.
-- Security model:
--   • anon can INSERT an RSVP (validated by CHECK constraints) and nothing else.
--   • anon can look up ONE guest by slug via get_guest(); it cannot list guests.
--   • Only authenticated hosts (Supabase Auth users listed in public.hosts) can read.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

-- Hosts who may read RSVPs in the dashboard / an admin page
create table if not exists public.hosts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Personalised invitations: https://<site>/mr/?g=<slug>
create table if not exists public.guests (
  slug             text primary key check (slug ~ '^[a-z0-9-]{1,64}$'),
  display_name     text not null check (char_length(display_name) between 1 and 120),
  display_name_en  text check (display_name_en is null or char_length(display_name_en) <= 120),
  max_guests       int  not null default 4 check (max_guests between 1 and 20),
  phone            text,
  created_at       timestamptz not null default now()
);

create table if not exists public.rsvps (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(btrim(name)) between 1 and 120),
  phone        text not null check (phone ~ '^[0-9+\- ]{7,20}$'),
  email        text check (email is null or (char_length(email) <= 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  attending    boolean not null,
  guest_count  int not null check (guest_count between 0 and 20),
  events       text[] not null default '{}'
               check (events <@ array['sakharpuda','kelvan','halad','mehendi','seemant','lagna','reception']::text[]
                      and cardinality(events) <= 7),
  message      text check (message is null or char_length(message) <= 1000),
  guest_slug   text references public.guests (slug) on delete set null,
  locale       text not null default 'mr' check (locale in ('mr','en','hi')),
  constraint attending_count check ((attending and guest_count >= 1) or (not attending and guest_count = 0))
);

create index if not exists rsvps_created_at_idx on public.rsvps (created_at desc);
create index if not exists rsvps_guest_slug_idx on public.rsvps (guest_slug);

-- If a personalised guest replies, cap their party size at the invited number.
create or replace function public.enforce_guest_cap() returns trigger
language plpgsql security definer set search_path = public as $$
declare cap int;
begin
  if new.guest_slug is not null then
    select max_guests into cap from public.guests where slug = new.guest_slug;
    if cap is not null and new.guest_count > cap then
      new.guest_count := cap;
    end if;
  end if;
  new.created_at := now();             -- never trust client timestamps
  return new;
end $$;

drop trigger if exists rsvps_guest_cap on public.rsvps;
create trigger rsvps_guest_cap before insert on public.rsvps
for each row execute function public.enforce_guest_cap();

-- Simple abuse guard: at most 5 RSVPs per phone number.
create or replace function public.limit_per_phone() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.rsvps where phone = new.phone) >= 5 then
    raise exception 'too many submissions for this phone';
  end if;
  return new;
end $$;

drop trigger if exists rsvps_limit_phone on public.rsvps;
create trigger rsvps_limit_phone before insert on public.rsvps
for each row execute function public.limit_per_phone();

-- ───────── Row-level security ─────────
alter table public.hosts  enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps  enable row level security;

create or replace function public.is_host() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.hosts where user_id = auth.uid());
$$;

-- RSVPs: anyone may insert; only hosts may read/update/delete
drop policy if exists "rsvp insert anon" on public.rsvps;
create policy "rsvp insert anon" on public.rsvps
  for insert to anon, authenticated with check (true);

drop policy if exists "rsvp hosts read" on public.rsvps;
create policy "rsvp hosts read" on public.rsvps
  for select to authenticated using (public.is_host());

drop policy if exists "rsvp hosts write" on public.rsvps;
create policy "rsvp hosts write" on public.rsvps
  for update to authenticated using (public.is_host()) with check (public.is_host());

drop policy if exists "rsvp hosts delete" on public.rsvps;
create policy "rsvp hosts delete" on public.rsvps
  for delete to authenticated using (public.is_host());

-- Guests: hosts manage; anon has NO direct access (use get_guest)
drop policy if exists "guests hosts all" on public.guests;
create policy "guests hosts all" on public.guests
  for all to authenticated using (public.is_host()) with check (public.is_host());

drop policy if exists "hosts self read" on public.hosts;
create policy "hosts self read" on public.hosts
  for select to authenticated using (user_id = auth.uid());

-- Column-level hardening: anon can only insert the expected columns
revoke all on public.rsvps  from anon;
revoke all on public.guests from anon;
revoke all on public.hosts  from anon;
grant insert (name, phone, email, attending, guest_count, events, message, guest_slug, locale) on public.rsvps to anon;

-- Look up exactly one guest by slug (no listing)
create or replace function public.get_guest(p_slug text)
returns table (display_name text, display_name_en text, max_guests int)
language sql stable security definer set search_path = public as $$
  select g.display_name, g.display_name_en, g.max_guests
  from public.guests g where g.slug = p_slug limit 1;
$$;
revoke all on function public.get_guest(text) from public;
grant execute on function public.get_guest(text) to anon, authenticated;

-- Handy view for hosts: totals per ceremony
create or replace view public.rsvp_summary with (security_invoker = true) as
select e as event, count(*) as replies, sum(guest_count) as people
from public.rsvps, unnest(events) as e
where attending
group by e;

-- Example guests (delete in production)
insert into public.guests (slug, display_name, display_name_en, max_guests)
values ('patil-kaka', 'पाटील काका', 'Patil Kaka', 4)
on conflict (slug) do nothing;
