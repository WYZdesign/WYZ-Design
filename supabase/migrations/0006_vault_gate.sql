-- 0006: Adult-content delivery vault scaffolding (double-gated, off-domain storage).
--
-- vault_drops: admin-created collections with a title, description, price,
--   optional payment instructions, and an off-domain delivery URL. Nothing
--   explicit is hosted on wyzdesign.com; the delivery URL points to separate
--   standalone storage.
-- vault_requests: manual payment/access requests. Admin confirms payment in
--   /admin (Vault tab); confirmation creates/keeps an access token that unlocks
--   /vault/access/<token>, which reveals the delivery link after age verification.
--
-- Idempotent; service-role only (RLS on, no anon policies). Idempotent grants.

create table if not exists public.vault_drops (
  id text primary key,
  title text not null,
  description text not null default '',
  price_cents bigint,
  payment_note text,
  delivery_url text,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.vault_drops enable row level security;

create table if not exists public.vault_requests (
  id text primary key,
  drop_id text not null references public.vault_drops(id) on delete cascade,
  client_name text not null,
  client_email text not null,
  payment_method text not null,
  note text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined', 'fulfilled')),
  access_token text,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.vault_requests enable row level security;

create unique index if not exists vault_requests_access_token_idx on public.vault_requests (access_token);
create index if not exists vault_requests_drop_idx on public.vault_requests (drop_id);
create index if not exists vault_requests_status_idx on public.vault_requests (status);
create index if not exists vault_requests_created_idx on public.vault_requests (created_at desc);
create index if not exists vault_drops_status_idx on public.vault_drops (status);

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant select, insert, update, delete on public.vault_drops to service_role;
    grant select, insert, update, delete on public.vault_requests to service_role;
  end if;
end $$;
