-- Mode accueil: track guest arrivals
alter table guests add column if not exists arrived_at timestamptz;
