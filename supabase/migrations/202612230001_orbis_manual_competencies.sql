-- Suivi manuel enseignant : une valeur par élève / compétence / champ.
-- Migration additive ; aucune modification des résultats ou comptes existants.
begin;
create table if not exists public.teacher_manual_competencies (
  teacher_id uuid not null references public.teacher_accounts(user_id) on delete cascade,
  entry_key text not null check (char_length(entry_key) between 1 and 512),
  value text not null check (char_length(value) <= 16000),
  created_at timestamptz not null default now(),
  primary key (teacher_id, entry_key)
);
alter table public.teacher_manual_competencies enable row level security;
revoke all on public.teacher_manual_competencies from public, anon, authenticated;
grant select, insert, update on public.teacher_manual_competencies to authenticated;
drop policy if exists manual_competencies_owner on public.teacher_manual_competencies;
-- La clé étrangère impose également l'existence d'un compte enseignant.
create policy manual_competencies_owner on public.teacher_manual_competencies
  for all to authenticated
  using (teacher_id = (select auth.uid()) and exists (
    select 1 from public.teacher_accounts t where t.user_id = (select auth.uid())
  ))
  with check (teacher_id = (select auth.uid()) and exists (
    select 1 from public.teacher_accounts t where t.user_id = (select auth.uid())
  ));
commit;
