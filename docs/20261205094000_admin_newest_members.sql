-- Adminbereich: Kachel "Neueste Mitglieder" mit den letzten 5 registrierten Konten (Name und Registrierungsdatum).
-- Auftrag Sebastian 5.12.2026. Einspielen nur nach seiner Freigabe. Rückweg: 20261205094000_admin_newest_members_rollback.sql
-- Gebaut wie get_zh_admin_server_stats: Rollenprüfung in der Datenbank über zh_identity_private.current_is_admin(),
-- ohne Adminrolle Fehler 42501. Ausführen dürfen nur angemeldete Konten, anon hat kein Recht.
-- Gezählt werden echte Konten wie beim bisherigen neuesten Mitglied: nicht anonym, nicht gelöscht,
-- nicht in zh_ranking_private.excluded_accounts (Testkonten). Konten mit noch offener Anmeldung zählen mit,
-- ihr Name bleibt dann leer (name_pending). Es werden nur Name und Datum geliefert, keine E-Mail und keine Kennung.
begin;
create function public.get_zh_admin_newest_members()
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to ''
as $$
begin
  if not coalesce(zh_identity_private.current_is_admin(), false) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return coalesce((
    select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
             'name', x.name,
             'name_pending', x.pending,
             'registered_at', x.created_at) order by x.created_at desc, x.id desc)
    from (
      select u.id, u.created_at,
             zh_legal_private.consent_pending(u.id) as pending,
             case when zh_legal_private.consent_pending(u.id) then null
                  else zh_identity_private.valid_display_name(p.display_name) end as name
      from auth.users u left join public.profiles p on p.id = u.id
      where not coalesce(u.is_anonymous, false) and u.deleted_at is null
        and not exists (select 1 from zh_ranking_private.excluded_accounts e where e.player_id = u.id)
      order by u.created_at desc, u.id desc
      limit 5) x), '[]'::jsonb);
end;
$$;
revoke all on function public.get_zh_admin_newest_members() from public, anon, authenticated;
grant execute on function public.get_zh_admin_newest_members() to authenticated;
commit;
