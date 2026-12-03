-- Grenze für Beitragstexte: Changelog höchstens 20.000 Zeichen, alle anderen Kategorien weiter höchstens 8.000.
-- Freigabe Sebastian 3.12.2026. Rückweg: 20261203103652_forum_changelog_body_limit_rollback.sql
-- Ein Beitrag hängt nur über posts.topic_id an topics.id, die Kategorie steht in topics.category.
-- Eine Prüfregel kann topics nicht direkt lesen, darum liefert eine kleine Lesefunktion die Grenze zur Kategorie.
-- guard_changelog verbietet, Themen oder Beiträge in den Changelog oder heraus zu verschieben,
-- deshalb kann ein langer Changelog-Beitrag nicht nachträglich in einer anderen Kategorie landen.
-- Fehlt das Thema (nur beim Einspielen einer Sicherung, bevor topics geladen ist), gilt die weite Grenze;
-- im Betrieb weist der Fremdschlüssel posts_topic_id_fkey solche Beiträge ohnehin ab.
begin;
do $$begin
 if (select pg_get_constraintdef(oid) from pg_constraint where conrelid='zh_forum_private.posts'::regclass and conname='posts_body_check')
    <> 'CHECK (((char_length(btrim(body)) >= 10) AND (char_length(btrim(body)) <= 8000)))' then raise exception 'posts_body_check weicht ab'; end if;
end $$;
create function zh_forum_private.post_body_max(p_topic_id uuid) returns integer language sql stable set search_path='' as $$
 select case when coalesce((select t.category from zh_forum_private.topics t where t.id=p_topic_id),'changelog')='changelog' then 20000 else 8000 end;
$$;
revoke all on function zh_forum_private.post_body_max(uuid) from public, anon, authenticated;
alter table zh_forum_private.posts drop constraint posts_body_check;
alter table zh_forum_private.posts add constraint posts_body_check
 check (char_length(btrim(body)) >= 10 and char_length(btrim(body)) <= zh_forum_private.post_body_max(topic_id));
commit;
