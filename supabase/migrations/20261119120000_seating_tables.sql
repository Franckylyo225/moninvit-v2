-- Plan de table: seating_tables + guests.table_id

create table if not exists seating_tables (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null default '',
  number integer not null,
  capacity integer not null default 10,
  shape text not null default 'ronde'
    check (shape in ('ronde', 'rectangle')),
  is_locked boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (event_id, number)
);

create index seating_tables_event_idx on seating_tables using btree (event_id);

alter table guests add column if not exists table_id uuid
  references seating_tables(id) on delete set null;

create index if not exists guests_table_id_idx on guests using btree (table_id);

-- RLS
alter table seating_tables enable row level security;

create policy "Owner can manage seating tables"
  on seating_tables for all
  using (
    event_id in (select id from events where owner_id = auth.uid())
  )
  with check (
    event_id in (select id from events where owner_id = auth.uid())
  );

create policy "Public can read seating tables for published events"
  on seating_tables for select
  using (
    event_id in (select id from events where is_published = true)
  );
