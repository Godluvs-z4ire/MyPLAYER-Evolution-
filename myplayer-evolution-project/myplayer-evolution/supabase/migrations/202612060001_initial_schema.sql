-- MyPLAYER Evolution: Supabase/PostgreSQL foundation
-- Apply with: supabase db push (or paste into the Supabase SQL editor).
-- This migration preserves the existing domain model and adds per-account ownership.

create extension if not exists pgcrypto;

create table if not exists public.players (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  position text not null,
  height text not null,
  weight_lbs integer not null,
  archetype text not null,
  playstyle text,
  jersey_number integer not null,
  dominant_hand text default 'Right',
  starting_overall integer not null check (starting_overall between 25 and 99),
  current_overall integer not null check (current_overall between 25 and 99),
  potential_rating integer not null check (potential_rating between 60 and 99),
  potential_tier text not null,
  overall_ceiling integer not null,
  career_stage text not null default 'High School',
  starting_point text,
  graduating_class integer,
  high_school_name text,
  school_city_state text,
  dream_college text,
  star_rating integer default 0 check (star_rating between 0 and 5),
  recruiting_status text default 'Unranked',
  national_rank integer,
  state_rank integer,
  position_rank integer,
  post_hs_path text,
  post_hs_details_json jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attributes (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  category text not null,
  attribute_key text not null,
  label text not null,
  current_value integer not null check (current_value between 25 and 99),
  starting_value integer not null check (starting_value between 25 and 99),
  potential_cap integer not null check (potential_cap between 25 and 99),
  tier_weight text not null,
  unique(player_id, attribute_key)
);

create table if not exists public.seasons (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  label text not null,
  season_type text not null default 'High School',
  team_name text not null,
  conference_league text,
  start_date date,
  end_date date,
  scheduled_games_count integer not null default 0,
  playoff_result_json jsonb,
  is_completed boolean not null default false
);

create table if not exists public.scheduled_games (
  id text primary key,
  season_id text not null references public.seasons(id) on delete cascade,
  player_id text not null references public.players(id) on delete cascade,
  game_date date not null,
  opponent_name text not null,
  home_away text not null check (home_away in ('Home', 'Away', 'Neutral')),
  location text,
  status text not null default 'Upcoming' check (status in ('Upcoming', 'Completed', 'Postponed', 'Cancelled')),
  scouting_json jsonb,
  linked_game_id text
);

create table if not exists public.games (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  season_id text references public.seasons(id) on delete set null,
  game_date date not null,
  opponent text not null,
  team text not null,
  context_type text not null default 'Regular Season',
  won boolean not null,
  quarter_minutes integer not null default 12,
  minutes_played numeric not null check (minutes_played >= 0),
  points integer not null default 0,
  fgm integer not null default 0,
  fga integer not null default 0,
  tpm integer not null default 0,
  tpa integer not null default 0,
  ftm integer not null default 0,
  fta integer not null default 0,
  oreb integer not null default 0,
  dreb integer not null default 0,
  reb integer not null default 0,
  ast integer not null default 0,
  stl integer not null default 0,
  blk integer not null default 0,
  tov integer not null default 0,
  pf integer not null default 0,
  fg_pct numeric not null default 0,
  tp_pct numeric not null default 0,
  ft_pct numeric not null default 0,
  ast_to_ratio numeric not null default 0,
  gpr numeric not null default 0,
  category_scores_json jsonb not null default '{}'::jsonb,
  awarded_ap integer not null default 0,
  awarded_bp integer not null default 0,
  awarded_anp integer not null default 0,
  reward_explanation_json jsonb,
  created_at timestamptz not null default now(),
  check (fgm between 0 and fga),
  check (tpm between 0 and tpa),
  check (ftm between 0 and fta)
);

create table if not exists public.wallets (
  player_id text primary key references public.players(id) on delete cascade,
  ap_balance integer not null default 0 check (ap_balance >= 0),
  bp_balance integer not null default 0 check (bp_balance >= 0),
  anp_balance integer not null default 0 check (anp_balance >= 0),
  ap_debt integer not null default 0 check (ap_debt >= 0),
  bp_debt integer not null default 0 check (bp_debt >= 0),
  anp_debt integer not null default 0 check (anp_debt >= 0)
);

create table if not exists public.transactions (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  currency text not null check (currency in ('AP', 'BP', 'ANP')),
  delta integer not null,
  debt_delta integer not null default 0,
  reason text not null,
  reference_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.progression_rules (
  player_id text primary key references public.players(id) on delete cascade,
  rules_json jsonb not null
);

create table if not exists public.badges (
  id text primary key,
  name text not null,
  category text not null,
  attribute_key text not null,
  description text
);

create table if not exists public.player_badges (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  badge_id text not null references public.badges(id) on delete cascade,
  tier text not null default 'None' check (tier in ('None', 'Bronze', 'Silver', 'Gold', 'Hall of Fame')),
  milestone_progress numeric not null default 0,
  updated_at timestamptz not null default now(),
  unique(player_id, badge_id)
);

create table if not exists public.animations (
  id text primary key,
  name text not null,
  category text not null,
  anp_price integer not null check (anp_price >= 0),
  requirements_json jsonb
);

create table if not exists public.player_animations (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  animation_id text not null references public.animations(id) on delete cascade,
  owned boolean not null default true,
  equipped boolean not null default false,
  purchased_at timestamptz not null default now(),
  unique(player_id, animation_id)
);

create table if not exists public.recruiting_offers (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  college_name text not null,
  date_received date not null,
  scholarship_type text not null,
  interest_level text not null,
  status text not null check (status in ('Interested', 'Offered', 'Committed', 'Declined', 'Withdrawn')),
  is_fictional_event boolean not null default false
);

create table if not exists public.summer_plans (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  school_year text not null,
  activities_json jsonb not null,
  custom_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.news_items (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  source_outlet text not null,
  source_tier text not null,
  headline text not null,
  body text not null,
  is_fictional boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.career_timeline (
  id text primary key,
  player_id text not null references public.players(id) on delete cascade,
  event_date date not null,
  category text not null,
  title text not null,
  detail text not null
);

create index if not exists players_user_id_idx on public.players(user_id);
create index if not exists seasons_player_id_idx on public.seasons(player_id);
create index if not exists games_player_date_idx on public.games(player_id, game_date desc);
create index if not exists scheduled_games_player_date_idx on public.scheduled_games(player_id, game_date);
create index if not exists transactions_player_created_idx on public.transactions(player_id, created_at desc);
create index if not exists recruiting_offers_player_date_idx on public.recruiting_offers(player_id, date_received desc);
create index if not exists career_timeline_player_date_idx on public.career_timeline(player_id, event_date desc);

-- Account ownership: users can only access rows attached to their own player profiles.
alter table public.players enable row level security;
create policy "Users manage their own players" on public.players
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'attributes', 'seasons', 'scheduled_games', 'games', 'wallets',
    'transactions', 'progression_rules', 'player_badges',
    'player_animations', 'recruiting_offers', 'summer_plans',
    'news_items', 'career_timeline'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format(
      'create policy %I on public.%I for all to authenticated using (exists (select 1 from public.players p where p.id = %I.player_id and p.user_id = (select auth.uid()))) with check (exists (select 1 from public.players p where p.id = %I.player_id and p.user_id = (select auth.uid())))',
      'Users manage own ' || table_name, table_name, table_name, table_name
    );
  end loop;
end $$;

alter table public.badges enable row level security;
create policy "Authenticated users can read badge catalog" on public.badges
  for select to authenticated using (true);
alter table public.animations enable row level security;
create policy "Authenticated users can read animation catalog" on public.animations
  for select to authenticated using (true);

-- Keep global catalog writes restricted to trusted server-side credentials.
