-- Rückweg zu 20261203103652_forum_changelog_body_limit.sql: alte Regel, höchstens 8.000 Zeichen für alle Beiträge.
-- Vorher müssen alle Beiträge wieder höchstens 8.000 Zeichen haben (zum Beispiel Alpha 0.3.0 ausblenden reicht nicht,
-- die Prüfregel gilt auch für ausgeblendete Beiträge). Die Prüfung unten bricht sonst ab.
begin;
do $$begin
 if exists (select 1 from zh_forum_private.posts where char_length(btrim(body)) > 8000) then raise exception 'Beiträge über 8.000 Zeichen vorhanden'; end if;
end $$;
alter table zh_forum_private.posts drop constraint posts_body_check;
alter table zh_forum_private.posts add constraint posts_body_check
 check (char_length(btrim(body)) >= 10 and char_length(btrim(body)) <= 8000);
drop function zh_forum_private.post_body_max(uuid);
commit;
