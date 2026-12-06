-- dabba: initial schema. Run in Supabase → SQL Editor (or `supabase db push`).

-- ───────────── Profiles ─────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select using ((select auth.uid()) = id);
create policy "profiles: update own" on public.profiles
  for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Create a profile row for every new user.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────── Designs ─────────────
create table public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'Untitled box',
  params jsonb not null,
  logo_path text,
  paid boolean not null default false,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index designs_user_id_idx on public.designs (user_id, updated_at desc);

alter table public.designs enable row level security;

create policy "designs: read own" on public.designs
  for select using ((select auth.uid()) = user_id);
create policy "designs: insert own, unpaid" on public.designs
  for insert with check ((select auth.uid()) = user_id and paid = false);
create policy "designs: update own" on public.designs
  for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "designs: delete own" on public.designs
  for delete using ((select auth.uid()) = user_id);

-- Users can never mark a design paid themselves, and a paid design's size can't change
-- (otherwise one payment could unlock unlimited boxes). Only the server (service role) can.
create function public.protect_design() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if (select auth.role()) <> 'service_role' then
    new.paid := old.paid;
    new.paid_at := old.paid_at;
    if old.paid and (
      new.params ->> 'width' is distinct from old.params ->> 'width' or
      new.params ->> 'depth' is distinct from old.params ->> 'depth' or
      new.params ->> 'height' is distinct from old.params ->> 'height'
    ) then
      raise exception 'Paid designs cannot change size. Duplicate it instead.';
    end if;
  end if;
  return new;
end;
$$;

create trigger designs_protect
  before update on public.designs
  for each row execute function public.protect_design();

-- ───────────── Payments ─────────────
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  design_id uuid not null references public.designs (id) on delete cascade,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount integer not null, -- paise
  currency text not null default 'INR',
  status text not null default 'created' check (status in ('created', 'paid', 'failed')),
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;

create policy "payments: read own" on public.payments
  for select using ((select auth.uid()) = user_id);
-- No insert/update policies: only the server writes payments.

-- ───────────── Logo storage ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', false, 2097152, array['image/png', 'image/jpeg'])
on conflict (id) do nothing;

-- Files live at logos/<user id>/<file>.
create policy "logos: read own" on storage.objects
  for select using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "logos: upload own" on storage.objects
  for insert with check (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "logos: update own" on storage.objects
  for update using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "logos: delete own" on storage.objects
  for delete using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);
