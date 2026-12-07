-- Rückweg zu docs/besucherzaehlung_besuche_admin_20261207.sql
-- Stellt die Zählfunktion von vor dem 07.12.2026 wieder her und entfernt die neuen Teile.
-- Ausführen nur nach Sebastians Freigabe.

begin;

-- 1. Zählfunktion wie bis 07.12.2026
create or replace function public.register_visitor_today()
returns void
language plpgsql
security definer
set search_path to ''
as $$
declare
    v_day date := (current_timestamp at time zone 'Europe/Berlin')::date;
    v_key text := zh_count_private.day_key('visitor');
    v_new integer;
begin
    if v_key is null then return; end if;
    -- visitor_key hat in der bestehenden Tabelle genau 32 Zeichen.
    insert into public.homepage_visitor_days (visitor_day, visitor_key)
        values (v_day, left(v_key, 32))
        on conflict (visitor_day, visitor_key) do nothing;
    get diagnostics v_new = row_count;
    if v_new = 1 then
        perform public.register_visitor();
    end if;
end;
$$;
revoke all on function public.register_visitor_today() from public;
grant execute on function public.register_visitor_today() to anon, authenticated;

-- 2. Neue Funktionen entfernen
drop function if exists public.get_zh_admin_visitor_stats(integer);
drop function if exists zh_count_private.month_key(text);
drop function if exists zh_count_private.visitor_kind(text);

-- 3. Monatsgeheimnis löschen (danach sind die Monatswerte niemandem mehr zuzuordnen)
drop table if exists zh_count_private.month_secret;

-- 4. Neue Spalten entfernen. Die Zählung (visitor_day, visitor_key) bleibt vollständig erhalten.
drop index if exists public.homepage_visitor_days_month_key_idx;
alter table public.homepage_visitor_days drop constraint if exists homepage_visitor_days_kind_check;
alter table public.homepage_visitor_days drop column if exists month_key;
alter table public.homepage_visitor_days drop column if exists visitor_kind;

commit;
