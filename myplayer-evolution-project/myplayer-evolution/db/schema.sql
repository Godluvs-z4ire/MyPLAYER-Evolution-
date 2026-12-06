PRAGMA foreign_keys = ON;

-- Core Player Profile & Career State
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  height TEXT NOT NULL,
  weight_lbs INTEGER NOT NULL,
  archetype TEXT NOT NULL,
  playstyle TEXT,
  jersey_number INTEGER NOT NULL,
  dominant_hand TEXT DEFAULT 'Right',
  starting_overall INTEGER NOT NULL CHECK (starting_overall BETWEEN 25 AND 99),
  current_overall INTEGER NOT NULL CHECK (current_overall BETWEEN 25 AND 99),
  potential_rating INTEGER NOT NULL CHECK (potential_rating BETWEEN 60 AND 99),
  potential_tier TEXT NOT NULL,
  overall_ceiling INTEGER NOT NULL,
  career_stage TEXT NOT NULL DEFAULT 'High School',
  starting_point TEXT,
  graduating_class INTEGER,
  high_school_name TEXT,
  school_city_state TEXT,
  dream_college TEXT,
  star_rating INTEGER DEFAULT 0 CHECK (star_rating BETWEEN 0 AND 5),
  recruiting_status TEXT DEFAULT 'Unranked',
  national_rank INTEGER,
  state_rank INTEGER,
  position_rank INTEGER,
  post_hs_path TEXT,
  post_hs_details_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Individual Attribute Ratings & Potential Caps (19 Attributes)
CREATE TABLE IF NOT EXISTS attributes (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  attribute_key TEXT NOT NULL,
  label TEXT NOT NULL,
  current_value INTEGER NOT NULL CHECK (current_value BETWEEN 25 AND 99),
  starting_value INTEGER NOT NULL CHECK (starting_value BETWEEN 25 AND 99),
  potential_cap INTEGER NOT NULL CHECK (potential_cap BETWEEN 25 AND 99),
  tier_weight TEXT NOT NULL,
  UNIQUE(player_id, attribute_key)
);

-- Seasons & Schedules
CREATE TABLE IF NOT EXISTS seasons (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  season_type TEXT NOT NULL DEFAULT 'High School',
  team_name TEXT NOT NULL,
  conference_league TEXT,
  start_date TEXT,
  end_date TEXT,
  scheduled_games_count INTEGER NOT NULL DEFAULT 0,
  playoff_result_json TEXT,
  is_completed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS scheduled_games (
  id TEXT PRIMARY KEY,
  season_id TEXT NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  game_date TEXT NOT NULL,
  opponent_name TEXT NOT NULL,
  home_away TEXT NOT NULL CHECK (home_away IN ('Home', 'Away', 'Neutral')),
  location TEXT,
  status TEXT NOT NULL DEFAULT 'Upcoming' CHECK (status IN ('Upcoming', 'Completed', 'Postponed', 'Cancelled')),
  scouting_json TEXT,
  linked_game_id TEXT
);

-- Logged Games & Performance Scores
CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  season_id TEXT REFERENCES seasons(id) ON DELETE SET NULL,
  game_date TEXT NOT NULL,
  opponent TEXT NOT NULL,
  team TEXT NOT NULL,
  context_type TEXT NOT NULL DEFAULT 'Regular Season',
  won INTEGER NOT NULL CHECK (won IN (0, 1)),
  quarter_minutes INTEGER NOT NULL DEFAULT 12,
  minutes_played REAL NOT NULL CHECK (minutes_played >= 0),
  points INTEGER NOT NULL DEFAULT 0,
  fgm INTEGER NOT NULL DEFAULT 0,
  fga INTEGER NOT NULL DEFAULT 0,
  tpm INTEGER NOT NULL DEFAULT 0,
  tpa INTEGER NOT NULL DEFAULT 0,
  ftm INTEGER NOT NULL DEFAULT 0,
  fta INTEGER NOT NULL DEFAULT 0,
  oreb INTEGER NOT NULL DEFAULT 0,
  dreb INTEGER NOT NULL DEFAULT 0,
  reb INTEGER NOT NULL DEFAULT 0,
  ast INTEGER NOT NULL DEFAULT 0,
  stl INTEGER NOT NULL DEFAULT 0,
  blk INTEGER NOT NULL DEFAULT 0,
  tov INTEGER NOT NULL DEFAULT 0,
  pf INTEGER NOT NULL DEFAULT 0,
  fg_pct REAL NOT NULL DEFAULT 0,
  tp_pct REAL NOT NULL DEFAULT 0,
  ft_pct REAL NOT NULL DEFAULT 0,
  ast_to_ratio REAL NOT NULL DEFAULT 0,
  gpr REAL NOT NULL DEFAULT 0,
  category_scores_json TEXT NOT NULL,
  awarded_ap INTEGER NOT NULL DEFAULT 0,
  awarded_bp INTEGER NOT NULL DEFAULT 0,
  awarded_anp INTEGER NOT NULL DEFAULT 0,
  reward_explanation_json TEXT,
  created_at TEXT NOT NULL
);

-- Three-Currency Wallets & Progression Debt
CREATE TABLE IF NOT EXISTS wallets (
  player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  ap_balance INTEGER NOT NULL DEFAULT 0 CHECK (ap_balance >= 0),
  bp_balance INTEGER NOT NULL DEFAULT 0 CHECK (bp_balance >= 0),
  anp_balance INTEGER NOT NULL DEFAULT 0 CHECK (anp_balance >= 0),
  ap_debt INTEGER NOT NULL DEFAULT 0 CHECK (ap_debt >= 0),
  bp_debt INTEGER NOT NULL DEFAULT 0 CHECK (bp_debt >= 0),
  anp_debt INTEGER NOT NULL DEFAULT 0 CHECK (anp_debt >= 0)
);

-- Auditable Currency & Progression Ledger
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  currency TEXT NOT NULL CHECK (currency IN ('AP', 'BP', 'ANP')),
  delta INTEGER NOT NULL,
  debt_delta INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL,
  reference_id TEXT,
  created_at TEXT NOT NULL
);

-- Configurable Progression & Career Rules
CREATE TABLE IF NOT EXISTS progression_rules (
  player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  rules_json TEXT NOT NULL
);

-- Badges & Player Progress
CREATE TABLE IF NOT EXISTS badges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  attribute_key TEXT NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS player_badges (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  tier TEXT NOT NULL DEFAULT 'None' CHECK (tier IN ('None', 'Bronze', 'Silver', 'Gold', 'Hall of Fame')),
  milestone_progress REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  UNIQUE(player_id, badge_id)
);

-- Animations & Player Ownership
CREATE TABLE IF NOT EXISTS animations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  anp_price INTEGER NOT NULL CHECK (anp_price >= 0),
  requirements_json TEXT
);

CREATE TABLE IF NOT EXISTS player_animations (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  animation_id TEXT NOT NULL REFERENCES animations(id) ON DELETE CASCADE,
  owned INTEGER NOT NULL DEFAULT 1,
  equipped INTEGER NOT NULL DEFAULT 0,
  purchased_at TEXT NOT NULL,
  UNIQUE(player_id, animation_id)
);

-- Recruiting Offers, Summer Plans, News & Career Timeline
CREATE TABLE IF NOT EXISTS recruiting_offers (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  college_name TEXT NOT NULL,
  date_received TEXT NOT NULL,
  scholarship_type TEXT NOT NULL,
  interest_level TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Interested', 'Offered', 'Committed', 'Declined', 'Withdrawn')),
  is_fictional_event INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS summer_plans (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  school_year TEXT NOT NULL,
  activities_json TEXT NOT NULL,
  custom_notes TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS news_items (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  source_outlet TEXT NOT NULL,
  source_tier TEXT NOT NULL,
  headline TEXT NOT NULL,
  body TEXT NOT NULL,
  is_fictional INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS career_timeline (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  event_date TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT NOT NULL
);
