-- One row: the last number given out and what the draws have closed.
create table attendance_register (
  id smallint primary key default 1 check (id = 1),
  last_number integer not null default 0 check (last_number >= 0),
  gifts_closed_at timestamptz,
  removals_closed_at timestamptz
);
insert into attendance_register default values;

create table families (
  number integer primary key check (number >= 1),
  name text not null check (name <> ''),
  block text not null check (block <> ''),
  lot text not null check (lot <> ''),
  checked_in_at timestamptz not null,
  gift text not null default 'not-recorded' check (gift in ('not-recorded', 'brought', 'none')),
  photo_decision text check (photo_decision in ('agreed', 'declined')),
  photo_decided_at timestamptz,
  photo_taken_at timestamptz,
  check_in_pass text,
  check ((photo_decision is null) = (photo_decided_at is null)),
  check (photo_taken_at is null or photo_decision = 'agreed')
);

create table family_photos (
  family_number integer primary key references families (number) on delete cascade,
  jpeg bytea not null
);

-- A gift is named by the number of the family that brought it. Each family receives once and each gift leaves once.
create table gift_handouts (
  receiver_number integer primary key references families (number),
  gift_number integer not null unique references families (number),
  drawn_at timestamptz not null,
  check (receiver_number <> gift_number)
);

create table raffle_prizes (
  id uuid primary key,
  name text not null check (name <> ''),
  quantity integer not null check (quantity >= 1),
  added_at timestamptz not null
);

-- prize_name is copied so the record still reads well if a prize without a winner is removed later.
create table raffle_draws (
  id uuid primary key,
  prize_id uuid references raffle_prizes (id) on delete set null,
  prize_name text not null,
  family_number integer not null references families (number),
  drawn_at timestamptz not null,
  set_aside_at timestamptz
);
create unique index raffle_draws_one_win_per_family on raffle_draws (family_number) where set_aside_at is null;

create table staff_pin (
  id smallint primary key default 1 check (id = 1),
  pin_hash text not null,
  failed_attempts integer not null default 0,
  locked_until timestamptz
);

create table staff_sessions (
  token_hash text primary key,
  expires_at timestamptz not null
);

-- Deny by default if Supabase's web API is ever switched on. The app connects as the owner, which is not affected.
alter table attendance_register enable row level security;
alter table families enable row level security;
alter table family_photos enable row level security;
alter table gift_handouts enable row level security;
alter table raffle_prizes enable row level security;
alter table raffle_draws enable row level security;
alter table staff_pin enable row level security;
alter table staff_sessions enable row level security;
