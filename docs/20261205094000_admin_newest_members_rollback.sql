-- Rückweg zu 20261205094000_admin_newest_members.sql: Lesefunktion der Admin-Kachel "Neueste Mitglieder" entfernen.
-- Danach zeigt die Kachel im Adminbereich "Nicht verfügbar". Andere Funktionen und Daten bleiben unverändert.
begin;
drop function if exists public.get_zh_admin_newest_members();
commit;
