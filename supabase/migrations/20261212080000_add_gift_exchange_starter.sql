-- One row: the family drawn to spin first. Every next family follows from the gift that was drawn.
create table gift_exchange_starter (
  id smallint primary key default 1 check (id = 1),
  family_number integer not null references families (number),
  drawn_at timestamptz not null
);

alter table gift_exchange_starter enable row level security;
