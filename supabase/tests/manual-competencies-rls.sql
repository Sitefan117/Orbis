-- À exécuter UNIQUEMENT sur le projet de test, après la migration.
-- Remplacer les trois UUID par deux comptes enseignants et un compte élève fictifs
-- EXISTANTS ; lancer le script complet dans une seule transaction.
-- Les seules écritures sont des valeurs synthétiques, annulées par ROLLBACK.
begin;
select set_config('orbis_test.teacher_a', '00000000-0000-0000-0000-000000000001', true);
select set_config('orbis_test.teacher_b', '00000000-0000-0000-0000-000000000002', true);
select set_config('orbis_test.student', '00000000-0000-0000-0000-000000000003', true);
select set_config('orbis_test.key', 'rls-test-' || gen_random_uuid()::text, true);
do $$
begin
  if current_setting('orbis_test.teacher_a') = current_setting('orbis_test.teacher_b')
    or not exists (select 1 from public.teacher_accounts where user_id = current_setting('orbis_test.teacher_a')::uuid)
    or not exists (select 1 from public.teacher_accounts where user_id = current_setting('orbis_test.teacher_b')::uuid)
    or not exists (select 1 from public.student_profiles where user_id = current_setting('orbis_test.student')::uuid)
    or exists (select 1 from public.teacher_accounts where user_id = current_setting('orbis_test.student')::uuid)
  then raise exception 'Fournir trois comptes fictifs valides et distincts'; end if;
  if has_table_privilege('anon', 'public.teacher_manual_competencies', 'SELECT,INSERT,UPDATE,DELETE')
    or has_table_privilege('authenticated', 'public.teacher_manual_competencies', 'DELETE')
  then raise exception 'Droits inattendus sur la table'; end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub', current_setting('orbis_test.teacher_a'), true);
select set_config('request.jwt.claims', json_build_object('sub', current_setting('orbis_test.teacher_a'), 'role', 'authenticated')::text, true);
insert into public.teacher_manual_competencies(teacher_id,entry_key,value)
values (auth.uid(), current_setting('orbis_test.key'), 'a');
-- Réimport non destructif.
insert into public.teacher_manual_competencies(teacher_id,entry_key,value)
values (auth.uid(), current_setting('orbis_test.key'), 'ancien')
on conflict (teacher_id,entry_key) do nothing;
do $$
begin
  if not exists (select 1 from public.teacher_manual_competencies where entry_key = current_setting('orbis_test.key') and value='a')
  then raise exception 'Import destructif ou lecture propriétaire impossible'; end if;
  begin
    insert into public.teacher_manual_competencies(teacher_id,entry_key,value)
    values (current_setting('orbis_test.teacher_b')::uuid, current_setting('orbis_test.key'), 'intrusion');
    raise exception 'Écriture intercompte autorisée';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub', current_setting('orbis_test.teacher_b'), true);
select set_config('request.jwt.claims', json_build_object('sub', current_setting('orbis_test.teacher_b'), 'role', 'authenticated')::text, true);
do $$
begin
  if exists (select 1 from public.teacher_manual_competencies where entry_key = current_setting('orbis_test.key'))
  then raise exception 'Fuite de données entre enseignants'; end if;
  update public.teacher_manual_competencies set value='intrusion'
  where teacher_id=current_setting('orbis_test.teacher_a')::uuid and entry_key=current_setting('orbis_test.key');
  if found then raise exception 'Modification intercompte autorisée'; end if;
end $$;
insert into public.teacher_manual_competencies(teacher_id,entry_key,value)
values (auth.uid(), current_setting('orbis_test.key'), 'b');
insert into public.teacher_manual_competencies(teacher_id,entry_key,value)
values (auth.uid(), current_setting('orbis_test.key'), 'b2')
on conflict (teacher_id,entry_key) do update set value=excluded.value;
do $$
begin
  if not exists (select 1 from public.teacher_manual_competencies where entry_key=current_setting('orbis_test.key') and value='b2')
  then raise exception 'Mise à jour propriétaire impossible'; end if;
end $$;
select set_config('request.jwt.claim.sub', current_setting('orbis_test.student'), true);
select set_config('request.jwt.claims', json_build_object('sub', current_setting('orbis_test.student'), 'role', 'authenticated')::text, true);
do $$
begin
  if exists (select 1 from public.teacher_manual_competencies where entry_key=current_setting('orbis_test.key'))
  then raise exception 'Lecture par un élève autorisée'; end if;
  begin
    insert into public.teacher_manual_competencies(teacher_id,entry_key,value)
    values (auth.uid(), current_setting('orbis_test.key'), 'intrusion');
    raise exception 'Écriture par un élève autorisée';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
