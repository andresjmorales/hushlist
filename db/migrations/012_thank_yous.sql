set local search_path to wishlist;

-- What someone was given, by anyone at all, and whether they've said thank you.
-- Only theirs to see, so it hangs off the member and nothing else points at it.
create table thank_yous (
  id          uuid primary key default gen_random_uuid(),
  member_id   uuid not null references members on delete cascade,
  giver       text not null,
  gift        text not null default '',
  thanked     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index thank_yous_member on thank_yous (member_id);
alter table thank_yous enable row level security;
