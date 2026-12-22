-- 0004: Client-facing e-signing for project documents (contracts, model releases, invoices).
--
-- Adds an unguessable per-document signing token used by the public /sign/<token>
-- page (and /release/<token> redirect). The client opens the link, reviews the
-- document, types their legal name to sign, and the row records signer name,
-- email, DOB (model releases), IP, user agent, and timestamp. Nothing is ever
-- sent to a client until an admin has approved the document first (0003).
--
-- Idempotent: safe to re-run. Service-role only (RLS already on from 0003).

alter table public.project_documents add column if not exists sign_token text;
alter table public.project_documents add column if not exists signer_dob date;
alter table public.project_documents add column if not exists signer_user_agent text;
alter table public.project_documents add column if not exists emailed_at timestamptz;

-- Backfill any documents created before this migration so every row gets a token.
update public.project_documents
set sign_token = md5(random()::text || clock_timestamp()::text || id)
where sign_token is null;

create unique index if not exists project_documents_sign_token_idx
  on public.project_documents (sign_token);

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant select, insert, update, delete on public.project_documents to service_role;
  end if;
end $$;
