-- Besucherzählung: öffentlich „Besuche“, im Admin-Bereich getrennte Zahlen
-- Entwurf 07.12.2026 (Homepage-Agent). Ausführen erst nach Sebastians „Datenbank frei“.
-- Rückweg: docs/besucherzaehlung_besuche_admin_20261207_RUECKWEG.sql
--
-- Was sich ändert:
-- 1. Jeder gezählte Besuch (ein Gerät an einem Tag) bekommt eine Art: mensch, bot oder suchmaschine.
--    Erkannt wird das am Browsertyp (User-Agent). Öffentlich zählt weiter alles, auch Bots.
-- 2. Zusätzlich ein Einwegwert mit einem geheimen Monatswert. Damit zählt der Admin-Bereich
--    echte Personen pro Monat und wie oft sie wiederkommen. Der Monatswert wird nach Monatsende
--    gelöscht, danach ist der gespeicherte Wert niemandem mehr zuzuordnen (wie heute beim Tageswert).
-- 3. Neue Funktion nur für Admins: public.get_zh_admin_visitor_stats().
-- Bestehende Zahlen (heute, Monat, insgesamt) und alte Zeilen bleiben unverändert.

begin;

-- 1. Neue Spalten (alte Zeilen: Art unbekannt, kein Monatswert)
alter table public.homepage_visitor_days
    add column if not exists visitor_kind text,
    add column if not exists month_key text;

alter table public.homepage_visitor_days
    drop constraint if exists homepage_visitor_days_kind_check;
alter table public.homepage_visitor_days
    add constraint homepage_visitor_days_kind_check
    check (visitor_kind is null or visitor_kind in ('mensch', 'bot', 'suchmaschine'));

create index if not exists homepage_visitor_days_month_key_idx
    on public.homepage_visitor_days (month_key)
    where month_key is not null;

-- 2. Geheimer Monatswert, nur für die Zählfunktionen
create table if not exists zh_count_private.month_secret (
    month date primary key,
    secret bytea not null
);
alter table zh_count_private.month_secret enable row level security;
revoke all on zh_count_private.month_secret from public, anon, authenticated;

-- 3. Art des Besuchs am Browsertyp erkennen
create or replace function zh_count_private.visitor_kind(p_ua text)
returns text
language sql
immutable
set search_path to ''
as $$
    select case
        when coalesce(p_ua, '') ~* '(googlebot|google-inspectiontool|bingbot|bingpreview|duckduckbot|yandex|baiduspider|applebot|slurp|petalbot|seznambot|sogou|qwantbot|ecosia|mojeek|exabot)'
            then 'suchmaschine'
        when coalesce(p_ua, '') = ''
          or p_ua ~* '(bot\y|bot/|crawler|spider|crawl|headless|phantomjs|puppeteer|playwright|selenium|python-requests|python-urllib|curl/|wget/|httpclient|okhttp|go-http-client|java/|scrapy|lighthouse|pagespeed|gtmetrix|facebookexternalhit|whatsapp|telegrambot|discordbot|slackbot|twitterbot|linkedinbot|embedly|preview|monitor|uptime)'
            then 'bot'
        else 'mensch'
    end;
$$;
revoke all on function zh_count_private.visitor_kind(text) from public, anon, authenticated;

-- 4. Einwegwert mit geheimem Monatswert (Aufbau wie day_key)
create or replace function zh_count_private.month_key(p_scope text)
returns text
language plpgsql
security definer
set search_path to ''
as $$
declare
    v_month date := date_trunc('month', current_timestamp at time zone 'Europe/Berlin')::date;
    v_headers json := nullif(current_setting('request.headers', true), '')::json;
    v_ip text;
    v_ua text;
    v_secret bytea;
begin
    v_ip := btrim(coalesce(v_headers ->> 'cf-connecting-ip', ''));
    v_ua := left(coalesce(v_headers ->> 'user-agent', ''), 512);
    if v_ip !~ '^[0-9A-Fa-f:.]{2,45}$' then return null; end if;

    -- Geheimnisse früherer Monate löschen: ab dann sind deren Werte niemandem mehr zuzuordnen.
    delete from zh_count_private.month_secret where month < v_month;
    insert into zh_count_private.month_secret (month, secret)
        values (v_month, extensions.gen_random_bytes(32))
        on conflict (month) do nothing;
    select secret into v_secret from zh_count_private.month_secret where month = v_month;

    return encode(extensions.hmac(convert_to(p_scope || '|' || v_ip || '|' || v_ua, 'UTF8'), v_secret, 'sha256'), 'hex');
end;
$$;
revoke all on function zh_count_private.month_key(text) from public, anon, authenticated;

-- 5. Zählfunktion: wie bisher, dazu Art und Monatswert
create or replace function public.register_visitor_today()
returns void
language plpgsql
security definer
set search_path to ''
as $$
declare
    v_day date := (current_timestamp at time zone 'Europe/Berlin')::date;
    v_key text := zh_count_private.day_key('visitor');
    v_headers json := nullif(current_setting('request.headers', true), '')::json;
    v_kind text := zh_count_private.visitor_kind(left(coalesce(v_headers ->> 'user-agent', ''), 512));
    v_month_key text := zh_count_private.month_key('visitor');
    v_new integer;
begin
    if v_key is null then return; end if;
    -- visitor_key hat in der bestehenden Tabelle genau 32 Zeichen.
    insert into public.homepage_visitor_days (visitor_day, visitor_key, visitor_kind, month_key)
        values (v_day, left(v_key, 32), v_kind, left(v_month_key, 32))
        on conflict (visitor_day, visitor_key) do nothing;
    get diagnostics v_new = row_count;
    if v_new = 1 then
        perform public.register_visitor();
    end if;
end;
$$;
revoke all on function public.register_visitor_today() from public;
grant execute on function public.register_visitor_today() to anon, authenticated;

-- 6. Zahlen nur für Admins (letzte p_months Monate, höchstens 24)
create or replace function public.get_zh_admin_visitor_stats(p_months integer default 3)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $$
declare
    v_today date := (current_timestamp at time zone 'Europe/Berlin')::date;
    v_from date := (date_trunc('month', v_today::timestamp) - make_interval(months => least(greatest(coalesce(p_months, 3), 1), 24) - 1))::date;
begin
    if not coalesce(zh_identity_private.current_is_admin(), false) then
        raise exception 'not allowed' using errcode = '42501';
    end if;
    return jsonb_build_object(
        'stand', current_timestamp,
        'monate', coalesce((
            select jsonb_agg(m order by m ->> 'monat' desc)
            from (
                select jsonb_build_object(
                    'monat', to_char(date_trunc('month', v.visitor_day::timestamp), 'YYYY-MM'),
                    'besuche', count(*),
                    'besuche_menschen', count(*) filter (where v.visitor_kind = 'mensch'),
                    'besuche_bots', count(*) filter (where v.visitor_kind = 'bot'),
                    'besuche_suchmaschinen', count(*) filter (where v.visitor_kind = 'suchmaschine'),
                    'besuche_ohne_art', count(*) filter (where v.visitor_kind is null),
                    'personen', count(distinct v.month_key) filter (where v.visitor_kind = 'mensch' and v.month_key is not null),
                    'personen_seit', min(v.visitor_day) filter (where v.month_key is not null)
                ) as m
                from public.homepage_visitor_days v
                where v.visitor_day >= v_from
                group by date_trunc('month', v.visitor_day::timestamp)
            ) s
        ), '[]'::jsonb),
        'wiederkehr', coalesce((
            -- Wie oft kommen echte Personen im laufenden Monat wieder (Anzahl Tage je Person)?
            select jsonb_object_agg(stufe, personen)
            from (
                select case when tage = 1 then '1 Tag'
                            when tage <= 3 then '2 bis 3 Tage'
                            when tage <= 9 then '4 bis 9 Tage'
                            else '10 Tage und mehr' end as stufe,
                       count(*) as personen
                from (
                    select v.month_key, count(distinct v.visitor_day) as tage
                    from public.homepage_visitor_days v
                    where v.visitor_kind = 'mensch' and v.month_key is not null
                      and v.visitor_day >= date_trunc('month', v_today::timestamp)::date
                    group by v.month_key
                ) p
                group by 1
            ) w
        ), '{}'::jsonb),
        'tage', coalesce((
            -- Tageswerte im laufenden Monat
            select jsonb_agg(jsonb_build_object(
                'tag', d.visitor_day,
                'besuche', d.alle,
                'menschen', d.menschen,
                'bots', d.bots,
                'suchmaschinen', d.suche) order by d.visitor_day)
            from (
                select v.visitor_day,
                       count(*) as alle,
                       count(*) filter (where v.visitor_kind = 'mensch') as menschen,
                       count(*) filter (where v.visitor_kind = 'bot') as bots,
                       count(*) filter (where v.visitor_kind = 'suchmaschine') as suche
                from public.homepage_visitor_days v
                where v.visitor_day >= date_trunc('month', v_today::timestamp)::date
                group by v.visitor_day
            ) d
        ), '[]'::jsonb)
    );
end;
$$;
revoke all on function public.get_zh_admin_visitor_stats(integer) from public, anon;
grant execute on function public.get_zh_admin_visitor_stats(integer) to authenticated;

commit;
