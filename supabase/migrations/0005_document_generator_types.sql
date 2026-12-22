-- 0005: Extend project_documents.doc_type for the self-serve document generators:
-- event_waiver (FD event attendee waiver) and client_intake (internal adult-content
-- vetting checklist, never sent to clients).
--
-- Idempotent: drops any existing doc_type check constraint and re-adds it with the
-- full allowed list. Service-role grants already cover the table from 0003/0004.

do $$
declare r record;
begin
  for r in
    select conname
    from pg_constraint
    where conrelid = 'public.project_documents'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%doc_type%'
  loop
    execute format('alter table public.project_documents drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.project_documents
  add constraint project_documents_doc_type_check
  check (doc_type in ('contract', 'model_release', 'invoice', 'event_waiver', 'client_intake'));
