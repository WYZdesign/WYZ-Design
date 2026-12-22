-- 0003: Projects (deals) + Documents (contracts / model releases / invoices) for the
-- client-facing + admin billing automation (task #64 part 2, ruleset v1.5 §13b/c/g).
--
-- Modeled on the Vernon Avenue Records pattern (clients → projects → documents/invoices
-- with a Torree-approval step before any money/contract-bearing send).
--
-- Idempotent: safe to re-run. Service-role only (RLS on, no anon/authenticated policies).

-- 1. Projects: one row per deal we're working (a shoot, a retainer term, a web job).
create table if not exists public.projects (
  id text primary key,
  client_name text not null,
  client_email text,
  client_phone text,
  package_type text not null default 'one_off' check (package_type in ('one_off', 'retainer')),
  scope text,
  shoot_date date,
  location text,
  agreed_price_cents bigint,
  deposit_status text not null default 'none' check (deposit_status in ('none', 'requested', 'received')),
  status text not null default 'lead' check (status in ('lead', 'quoted', 'confirmed', 'shot', 'delivered', 'closed', 'lost')),
  source text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.projects enable row level security;
create index if not exists projects_client_email_idx on public.projects (lower(client_email));
create index if not exists projects_status_idx on public.projects (status);
create index if not exists projects_created_idx on public.projects (created_at desc);

-- 2. Documents: contracts, model releases, invoices attached to a project.
--    Every outbound send must first reach status 'approved' (Torree approves, never auto-fire).
create table if not exists public.project_documents (
  id text primary key,
  project_id text references public.projects(id) on delete cascade,
  doc_type text not null check (doc_type in ('contract', 'model_release', 'invoice')),
  title text not null,
  body text not null default '',
  amount_cents bigint,
  due_date date,
  status text not null default 'draft' check (status in ('draft', 'pending_approval', 'approved', 'sent', 'signed', 'paid', 'void')),
  approval_note text,
  approved_at timestamptz,
  sent_at timestamptz,
  signed_at timestamptz,
  signer_name text,
  signer_email text,
  signer_ip text,
  payment_method text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.project_documents enable row level security;
create index if not exists project_documents_project_idx on public.project_documents (project_id);
create index if not exists project_documents_status_idx on public.project_documents (status);
create index if not exists project_documents_type_idx on public.project_documents (doc_type);

-- 3. Service-role-only grants (matches 0001/0002 posture).
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant select, insert, update, delete on public.projects to service_role;
    grant select, insert, update, delete on public.project_documents to service_role;
  end if;
end $$;
