#!/usr/bin/env bash
# Copie toute la base applicative (schéma public : tables, types, données)
# de Neon vers la base Postgres du nouveau projet Supabase.
#
# Usage :
#   SOURCE_URL=<Neon, connexion directe> TARGET_URL=<Supabase, session pooler> \
#     scripts/neon-to-supabase.sh [--replace]
#
# - Neon n'est que lu.
# - Tout est appliqué en une seule transaction : en cas d'erreur, la base
#   Supabase reste telle qu'elle était.
# - Si la cible contient déjà des tables, le script s'arrête ; --replace les
#   supprime d'abord (pour recopier un état frais le jour de la bascule).
# - Supabase expose le schéma public via son API avec la clé publique : chaque
#   table reçoit la sécurité par ligne (RLS) sans règle, et les rôles anon et
#   authenticated perdent tout droit. Seul le serveur (rôle postgres) y accède.
set -euo pipefail

: "${SOURCE_URL:?SOURCE_URL (Neon) manquant}"
: "${TARGET_URL:?TARGET_URL (Supabase) manquant}"
[[ "$TARGET_URL" == *neon.tech* ]] && { echo "TARGET_URL désigne Neon : arrêt."; exit 1; }

BIN=/opt/homebrew/opt/libpq/bin
PG_DUMP=$BIN/pg_dump; PG_RESTORE=$BIN/pg_restore; PSQL=$BIN/psql
WORK=$(mktemp -d); chmod 700 "$WORK"; trap 'rm -rf "$WORK"' EXIT

existing=$($PSQL "$TARGET_URL" -Atc "select count(*) from pg_tables where schemaname='public'")
if [[ "$existing" != "0" && "${1:-}" != "--replace" ]]; then
  echo "La cible contient déjà $existing table(s) dans public. Relancez avec --replace pour les remplacer."
  exit 1
fi

echo "1/4 Lecture de Neon…"
$PG_DUMP "$SOURCE_URL" --schema=public --no-owner --no-privileges -Fc -f "$WORK/db.dump"

echo "2/4 Préparation…"
# Le schéma public existe déjà chez Supabase, et pgcrypto y vit dans le schéma
# extensions, pas dans public.
$PG_RESTORE -l "$WORK/db.dump" | grep -vE " SCHEMA - public | COMMENT - SCHEMA public " > "$WORK/list"
$PG_RESTORE --no-owner --no-privileges -L "$WORK/list" -f - "$WORK/db.dump" \
  | grep -vE '^\\(un)?restrict ' \
  | sed 's/public\.gen_random_bytes(/extensions.gen_random_bytes(/g' > "$WORK/db.sql"

{
  if [[ "${1:-}" == "--replace" ]]; then
    cat <<'SQL'
do $$ declare r record; begin
  for r in select tablename from pg_tables where schemaname = 'public' loop
    execute format('drop table if exists public.%I cascade', r.tablename);
  end loop;
  for r in select t.typname from pg_type t join pg_namespace n on n.oid = t.typnamespace
           where n.nspname = 'public' and t.typtype = 'e' loop
    execute format('drop type if exists public.%I cascade', r.typname);
  end loop;
end $$;
SQL
  fi
  cat "$WORK/db.sql"
  cat <<'SQL'
set search_path = public, extensions;
do $$ declare r record; begin
  for r in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', r.tablename);
  end loop;
end $$;
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
SQL
} > "$WORK/apply.sql"

echo "3/4 Écriture dans Supabase (une seule transaction)…"
$PSQL "$TARGET_URL" -q -v ON_ERROR_STOP=1 --single-transaction -f "$WORK/apply.sql" > "$WORK/apply.log"

echo "4/4 Vérification des lignes, table par table…"
count_sql="select string_agg(format('select %L, count(*) from public.%I', tablename, tablename), ' union all ' order by tablename) from pg_tables where schemaname='public'"
q=$($PSQL "$SOURCE_URL" -Atc "$count_sql")
$PSQL "$SOURCE_URL" -At -F' ' -c "$q" > "$WORK/src.txt"
$PSQL "$TARGET_URL" -At -F' ' -c "$q" > "$WORK/dst.txt"
if diff -u "$WORK/src.txt" "$WORK/dst.txt"; then
  echo "Identique : $(wc -l < "$WORK/src.txt" | tr -d ' ') tables, $(awk '{s+=$2} END {print s}' "$WORK/src.txt") lignes."
else
  echo "Écart entre Neon et Supabase (ci-dessus)."; exit 1
fi
