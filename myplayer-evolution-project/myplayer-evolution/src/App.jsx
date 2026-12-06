import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Compass,
  Cpu,
  Download,
  Edit3,
  Eye,
  Flame,
  GraduationCap,
  Layers,
  Newspaper,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';

const STORAGE_KEY = 'myplayer_evolution_save_state_v1_1';

const POTENTIAL_TIERS = [
  { name: 'Limited', min: 60, max: 74, ceiling: 85 },
  { name: 'Average', min: 75, max: 79, ceiling: 89 },
  { name: 'Good', min: 80, max: 84, ceiling: 93 },
  { name: 'Excellent', min: 85, max: 89, ceiling: 96 },
  { name: 'Elite', min: 90, max: 94, ceiling: 98 },
  { name: 'Generational', min: 95, max: 99, ceiling: 99 },
];

const ATTRIBUTE_GROUPS = [
  {
    category: 'Finishing',
    items: [
      { key: 'close_shot', label: 'Close Shot' },
      { key: 'layup', label: 'Layup' },
      { key: 'driving_dunk', label: 'Driving Dunk' },
      { key: 'standing_dunk', label: 'Standing Dunk' },
    ],
  },
  {
    category: 'Shooting',
    items: [
      { key: 'mid_range', label: 'Mid-Range' },
      { key: 'three_point', label: 'Three-Point' },
      { key: 'free_throw', label: 'Free Throw' },
    ],
  },
  {
    category: 'Playmaking',
    items: [
      { key: 'pass_accuracy', label: 'Pass Accuracy' },
      { key: 'ball_handle', label: 'Ball Handle' },
      { key: 'speed_with_ball', label: 'Speed With Ball' },
    ],
  },
  {
    category: 'Defense',
    items: [
      { key: 'interior_defense', label: 'Interior Defense' },
      { key: 'perimeter_defense', label: 'Perimeter Defense' },
      { key: 'steal', label: 'Steal' },
      { key: 'block', label: 'Block' },
    ],
  },
  {
    category: 'Physicals',
    items: [
      { key: 'speed', label: 'Speed' },
      { key: 'agility', label: 'Agility' },
      { key: 'strength', label: 'Strength' },
      { key: 'vertical', label: 'Vertical' },
      { key: 'stamina', label: 'Stamina' },
    ],
  },
];

const ARCHETYPES = {
  '3-Level Shot Creator': {
    primary: ['mid_range', 'three_point', 'ball_handle', 'speed_with_ball', 'layup'],
    secondary: ['close_shot', 'free_throw', 'pass_accuracy', 'perimeter_defense', 'agility'],
    playstyle: 'Pull-up creator & off-dribble scorer',
  },
  '2-Way Perimeter Lockdown': {
    primary: ['perimeter_defense', 'steal', 'agility', 'speed', 'three_point'],
    secondary: ['layup', 'pass_accuracy', 'ball_handle', 'stamina', 'block'],
    playstyle: 'Point-of-attack stopper & corner floor-spacer',
  },
  'Slashing Playmaker': {
    primary: ['driving_dunk', 'layup', 'ball_handle', 'speed_with_ball', 'pass_accuracy'],
    secondary: ['speed', 'vertical', 'close_shot', 'free_throw', 'perimeter_defense'],
    playstyle: 'Rim-pressure initiator & drive-and-kick orchestrator',
  },
  'Paint Beast / Rim Protector': {
    primary: ['standing_dunk', 'close_shot', 'interior_defense', 'block', 'strength'],
    secondary: ['driving_dunk', 'rebounding_proxy', 'stamina', 'vertical', 'pass_accuracy'],
    playstyle: 'Interior anchor, glass cleaner & lob threat',
  },
  'Stretch Floor General': {
    primary: ['pass_accuracy', 'ball_handle', 'three_point', 'free_throw', 'agility'],
    secondary: ['mid_range', 'speed_with_ball', 'perimeter_defense', 'stamina', 'layup'],
    playstyle: 'High-IQ tempo setter & pick-and-pop spacing hub',
  },
};

const STARTING_POINTS = [
  { id: 'pre_freshman_summer', label: 'Summer before freshman year', grade: 'Incoming Freshman', monthsUntilGrad: 48 },
  { id: 'freshman_year', label: 'Freshman year', grade: 'Freshman (9th)', monthsUntilGrad: 44 },
  { id: 'pre_sophomore_summer', label: 'Summer before sophomore year', grade: 'Rising Sophomore', monthsUntilGrad: 36 },
  { id: 'sophomore_year', label: 'Sophomore year', grade: 'Sophomore (10th)', monthsUntilGrad: 32 },
  { id: 'pre_junior_summer', label: 'Summer before junior year', grade: 'Rising Junior', monthsUntilGrad: 24 },
  { id: 'junior_year', label: 'Junior year', grade: 'Junior (11th)', monthsUntilGrad: 20 },
  { id: 'pre_senior_summer', label: 'Summer before senior year', grade: 'Rising Senior', monthsUntilGrad: 12 },
  { id: 'senior_year', label: 'Senior year', grade: 'Senior (12th)', monthsUntilGrad: 8 },
];

const RECRUITING_STATUSES = ['Unranked', '3-star prospect', '4-star prospect', '5-star prospect'];

const OFFER_STATUSES = ['Interested', 'Offered', 'Committed', 'Declined', 'Withdrawn'];

const SUMMER_ACTIVITIES = [
  'EYBL',
  'Adidas 3SSB',
  'Nike or other summer basketball circuits',
  'Invitational games',
  'Basketball camps',
  'Open gyms',
  'Individual training',
  'Team practices',
  'Strength and conditioning',
  'Recovery and rest',
  'No basketball activities',
];

const CIRCUIT_ACTIVITIES = new Set([
  'EYBL',
  'Adidas 3SSB',
  'Nike or other summer basketball circuits',
]);

const BADGE_CATALOG = [
  { id: 'b_slithery', name: 'Slithery Finisher', category: 'Finishing', attrKey: 'layup', targetStat: 'points', threshold: 22 },
  { id: 'b_posterizer', name: 'Posterizer', category: 'Finishing', attrKey: 'driving_dunk', targetStat: 'points', threshold: 25 },
  { id: 'b_limitless', name: 'Limitless Range', category: 'Shooting', attrKey: 'three_point', targetStat: 'tpm', threshold: 4 },
  { id: 'b_deadeye', name: 'Deadeye', category: 'Shooting', attrKey: 'mid_range', targetStat: 'fg_pct', threshold: 55 },
  { id: 'b_dime_dropper', name: 'Dime Dropper', category: 'Playmaking', attrKey: 'pass_accuracy', targetStat: 'ast', threshold: 7 },
  { id: 'b_ankle_breaker', name: 'Ankle Breaker', category: 'Playmaking', attrKey: 'ball_handle', targetStat: 'ast', threshold: 6 },
  { id: 'b_glove', name: 'Glove', category: 'Defense', attrKey: 'perimeter_defense', targetStat: 'stl', threshold: 2.5 },
  { id: 'b_anchor', name: 'Paint Anchor', category: 'Defense', attrKey: 'block', targetStat: 'blk', threshold: 2.5 },
  { id: 'b_rebound_chaser', name: 'Rebound Chaser', category: 'Rebounding', attrKey: 'strength', targetStat: 'reb', threshold: 9 },
  { id: 'b_boxout_beast', name: 'Boxout Beast', category: 'Rebounding', attrKey: 'vertical', targetStat: 'reb', threshold: 8 },
];

const ANIMATION_CATALOG = [
  { id: 'anim_js_1', name: 'Quick Release Elite Jumper', category: 'Jump Shots', price: 25, reqAttr: 'three_point', reqMin: 75 },
  { id: 'anim_js_2', name: 'High-Arc Rhythm Pull-Up', category: 'Jump Shots', price: 45, reqAttr: 'mid_range', reqMin: 80 },
  { id: 'anim_ds_1', name: 'Shift-Step Combo Dribble', category: 'Dribble Styles', price: 30, reqAttr: 'ball_handle', reqMin: 76 },
  { id: 'anim_su_1', name: 'Snatch-Back Size-Up Escape', category: 'Size-Ups', price: 35, reqAttr: 'speed_with_ball', reqMin: 75 },
  { id: 'anim_dk_1', name: 'Tomahawk One-Hand Slam', category: 'Dunks', price: 40, reqAttr: 'driving_dunk', reqMin: 78 },
  { id: 'anim_dk_2', name: 'Baseline Reverse Throwdown', category: 'Dunks', price: 55, reqAttr: 'driving_dunk', reqMin: 84 },
  { id: 'anim_ly_1', name: 'Euro-Step Cradle Finish', category: 'Layups', price: 20, reqAttr: 'layup', reqMin: 72 },
  { id: 'anim_ps_1', name: 'Flashy One-Hand Skip Pass', category: 'Passing Styles', price: 25, reqAttr: 'pass_accuracy', reqMin: 74 },
  { id: 'anim_ms_1', name: 'Glide Lateral Shuffle', category: 'Movement Styles', price: 30, reqAttr: 'agility', reqMin: 75 },
];

const BADGE_TIERS = ['None', 'Bronze', 'Silver', 'Gold', 'Hall of Fame'];
const BADGE_TIER_COSTS = { Bronze: 100, Silver: 200, Gold: 350, 'Hall of Fame': 550 };

function getTierFromPotential(pot) {
  const n = Math.max(60, Math.min(99, Number(pot) || 75));
  return POTENTIAL_TIERS.find((t) => n >= t.min && n <= t.max) || POTENTIAL_TIERS[1];
}

function getUpgradeCost(rating) {
  if (rating >= 25 && rating <= 59) return 10;
  if (rating >= 60 && rating <= 69) return 20;
  if (rating >= 70 && rating <= 79) return 35;
  if (rating >= 80 && rating <= 84) return 50;
  if (rating >= 85 && rating <= 89) return 75;
  if (rating >= 90 && rating <= 94) return 110;
  if (rating >= 95 && rating <= 98) return 160;
  return null;
}

function buildAttributesForPlayer(archetypeName, startingOverall, potentialRating, customStarts = null) {
  const tierInfo = getTierFromPotential(potentialRating);
  const arch = ARCHETYPES[archetypeName] || ARCHETYPES['3-Level Shot Creator'];
  const base = Math.max(45, Math.min(92, Number(startingOverall) || 68));
  const attrs = {};

  for (const grp of ATTRIBUTE_GROUPS) {
    for (const item of grp.items) {
      const isPrimary = arch.primary.includes(item.key);
      const isSecondary = arch.secondary.includes(item.key);
      const offset = isPrimary ? 6 : isSecondary ? 1 : -5;
      const startVal = customStarts?.[item.key]
        ? Math.max(25, Math.min(99, Number(customStarts[item.key])))
        : Math.max(40, Math.min(95, base + offset));

      const capOffset = isPrimary ? 18 : isSecondary ? 12 : 6;
      const cap = Math.max(startVal, Math.min(tierInfo.ceiling, base + capOffset));

      attrs[item.key] = {
        key: item.key,
        label: item.label,
        category: grp.category,
        current: startVal,
        starting: startVal,
        cap,
        role: isPrimary ? 'Primary' : isSecondary ? 'Secondary' : 'Weakness',
      };
    }
  }
  return attrs;
}

function computeOverall(attrsObj) {
  const vals = Object.values(attrsObj || {});
  if (!vals.length) return 68;
  const avg = vals.reduce((acc, a) => acc + (Number(a.current) || 60), 0) / vals.length;
  return Math.max(25, Math.min(99, Math.round(avg)));
}

function evaluateGame(game, rules) {
  const weights = rules.weights;
  const availMins = Math.max(1, (Number(game.quarter_minutes) || 12) * 4);
  const mins = Math.max(0, Number(game.minutes_played) || 0);
  const participation = Math.max(0, Math.min(100, Math.round((mins / availMins) * 100)));
  const sampleFactor = Math.min(1, mins / Math.max(1, availMins * 0.45));

  const fga = Math.max(0, Number(game.fga) || 0);
  const fgm = Math.max(0, Math.min(fga, Number(game.fgm) || 0));
  const tpa = Math.max(0, Number(game.tpa) || 0);
  const tpm = Math.max(0, Math.min(tpa, Number(game.tpm) || 0));
  const fta = Math.max(0, Number(game.fta) || 0);
  const ftm = Math.max(0, Math.min(fta, Number(game.ftm) || 0));
  const oreb = Math.max(0, Number(game.oreb) || 0);
  const dreb = Math.max(0, Number(game.dreb) || 0);
  const reb = oreb + dreb;
  const ast = Math.max(0, Number(game.ast) || 0);
  const stl = Math.max(0, Number(game.stl) || 0);
  const blk = Math.max(0, Number(game.blk) || 0);
  const tov = Math.max(0, Number(game.tov) || 0);
  const pf = Math.max(0, Number(game.pf) || 0);
  const points = Number(game.points) || fgm * 2 + tpm * 3 + ftm;

  const fgPct = fga > 0 ? (fgm / fga) * 100 : 0;
  const tpPct = tpa > 0 ? (tpm / tpa) * 100 : 0;
  const ftPct = fta > 0 ? (ftm / fta) * 100 : 0;
  const astTo = tov > 0 ? ast / tov : ast;

  const scoring = Math.max(0, Math.min(100, Math.round((points / 30) * 100 * sampleFactor)));
  const efficiency = Math.max(
    0,
    Math.min(100, Math.round(((fgPct / 100) * 0.5 + (tpPct / 100) * 0.25 + (ftPct / 100) * 0.25) * 145 * sampleFactor))
  );
  const playmaking = Math.max(
    0,
    Math.min(100, Math.round((ast * 11 + Math.min(4, astTo) * 4 - tov * 6) * sampleFactor))
  );
  const defense = Math.max(
    0,
    Math.min(100, Math.round((35 + (stl + blk) * 18 - pf * 4) * sampleFactor))
  );
  const rebounding = Math.max(0, Math.min(100, Math.round((reb / 12) * 100 * sampleFactor)));
  const winning = game.result === 'W' ? 100 : 25;

  const categoryScores = { scoring, efficiency, playmaking, defense, rebounding, winning };
  const gpr = Number(
    (
      scoring * weights.scoring +
      efficiency * weights.efficiency +
      playmaking * weights.playmaking +
      defense * weights.defense +
      rebounding * weights.rebounding +
      winning * weights.winning
    ).toFixed(1)
  );

  const avgCat = Object.values(categoryScores).reduce((a, b) => a + b, 0) / 6;
  const bestRelevant = Math.max(scoring, efficiency, playmaking);

  const rawAp = Math.round(15 + 0.5 * gpr + 0.5 * avgCat);
  const rawBp = Math.round(5 + 0.2 * gpr + 0.3 * bestRelevant);
  const rawAnp = Math.round(5 + 0.15 * gpr + 0.2 * participation);

  const ap = Math.min(rules.caps.ap, Math.max(0, rawAp));
  const bp = Math.min(rules.caps.bp, Math.max(0, rawBp));
  const anp = Math.min(rules.caps.anp, Math.max(0, rawAnp));

  return {
    points,
    reb,
    fgPct: Number(fgPct.toFixed(1)),
    tpPct: Number(tpPct.toFixed(1)),
    ftPct: Number(ftPct.toFixed(1)),
    astTo: Number(astTo.toFixed(2)),
    participation,
    sampleFactor: Number(sampleFactor.toFixed(2)),
    categoryScores,
    gpr,
    rewards: { ap, bp, anp },
    rawRewards: { ap: rawAp, bp: rawBp, anp: rawAnp },
  };
}

function createInitialPlayer({
  name,
  position,
  height,
  weight,
  archetype,
  playstyle,
  jersey,
  dominantHand,
  startingOverall,
  potentialRating,
  startingPointId,
  highSchoolName,
  schoolCityState,
  graduatingClass,
  dreamCollege,
  recruitingStatus,
  starRating,
  nationalRank,
  stateRank,
  positionRank,
  seasonLabel,
  teamName,
  conferenceLeague,
  seasonStartDate,
  seasonEndDate,
  scheduledGamesCount,
}) {
  const id = `plr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const startPoint = STARTING_POINTS.find((s) => s.id === startingPointId) || STARTING_POINTS[1];
  const attrs = buildAttributesForPlayer(archetype, startingOverall, potentialRating);
  const ovr = computeOverall(attrs);
  const seasonId = `ssn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const nowIso = new Date().toISOString().slice(0, 10);

  const isPreSummer = startPoint.id.includes('summer');
  const currentPhase = isPreSummer ? 'Summer Offseason' : 'Regular Season';

  return {
    id,
    name: name.trim() || 'Jalen Vance',
    position: position || 'PG',
    height: height || "6'3"",
    weight: Number(weight) || 185,
    archetype: archetype || '3-Level Shot Creator',
    playstyle: playstyle || ARCHETYPES[archetype || '3-Level Shot Creator'].playstyle,
    jersey: Number(jersey) || 3,
    dominantHand: dominantHand || 'Right',
    startingOverall: Number(startingOverall) || ovr,
    currentOverall: ovr,
    potentialRating: Number(potentialRating) || 86,
    careerStage: 'High School',
    startingPointId: startPoint.id,
    startingPointLabel: startPoint.label,
    currentClassLabel: startPoint.grade,
    currentPhase,
    graduatingClass: Number(graduatingClass) || 2029,
    highSchoolName: highSchoolName || 'Oak Ridge Preparatory',
    schoolCityState: schoolCityState || 'Charlotte, NC',
    dreamCollege: dreamCollege || 'Duke',
    recruitingStatus: recruitingStatus || '3-star prospect',
    starRating: Number(starRating) || 3,
    nationalRank: nationalRank ? Number(nationalRank) : 145,
    stateRank: stateRank ? Number(stateRank) : 18,
    positionRank: positionRank ? Number(positionRank) : 29,
    recruitingHistory: [
      {
        id: `rh_${Date.now()}`,
        date: nowIso,
        change: `Initial profile set: ${recruitingStatus || '3-star prospect'} (${starRating || 3}★)`,
        reason: `Configured at career start (${startPoint.label}).`,
      },
    ],
    offers: [],
    postHsDecision: null,
    attributes: attrs,
    wallet: { ap: 60, bp: 150, anp: 50, apDebt: 0, bpDebt: 0, anpDebt: 0 },
    transactions: [
      {
        id: `tx_${Date.now()}`,
        date: nowIso,
        currency: 'AP',
        delta: 60,
        debtDelta: 0,
        reason: 'Initial career setup stipend',
        refId: id,
      },
      {
        id: `tx_${Date.now() + 1}`,
        date: nowIso,
        currency: 'BP',
        delta: 150,
        debtDelta: 0,
        reason: 'Initial badge development stipend',
        refId: id,
      },
      {
        id: `tx_${Date.now() + 2}`,
        date: nowIso,
        currency: 'ANP',
        delta: 50,
        debtDelta: 0,
        reason: 'Initial animation package stipend',
        refId: id,
      },
    ],
    badges: Object.fromEntries(BADGE_CATALOG.map((b) => [b.id, { tier: 'None', progress: 0 }])),
    ownedAnimations: ['anim_ly_1'],
    equippedAnimations: { Layups: 'anim_ly_1' },
    seasons: [
      {
        id: seasonId,
        label: seasonLabel || `${startPoint.grade} Season`,
        seasonType: 'High School',
        teamName: teamName || `${highSchoolName || 'Oak Ridge'} Varsity`,
        conferenceLeague: conferenceLeague || 'Metro Conference 4A',
        startDate: seasonStartDate || nowIso,
        endDate: seasonEndDate || '',
        scheduledCount: Number(scheduledGamesCount) || 0,
        completed: false,
        playoffSummary: null,
      },
    ],
    activeSeasonId: seasonId,
    scheduledGames: [],
    games: [],
    summerPlans: [],
    news: [
      {
        id: `nw_${Date.now()}`,
        date: nowIso,
        outlet: 'Regional Prep Wire',
        tier: 'Regional Recruiting Outlet',
        fictional: true,
        headline: `${name.trim() || 'Jalen Vance'} Begins ${startPoint.label} Journey at ${highSchoolName || 'Oak Ridge Preparatory'}`,
        body: `Prospect profile logged out of ${schoolCityState || 'Charlotte, NC'} as a ${archetype || '3-Level Shot Creator'}. Evaluators are tracking early development and season readiness.`,
      },
    ],
    timeline: [
      {
        id: `tl_${Date.now()}`,
        date: nowIso,
        category: 'Career Start',
        title: `Career Started: ${startPoint.label}`,
        detail: `${name.trim() || 'Jalen Vance'} (${position || 'PG'}, ${archetype || '3-Level Shot Creator'}) began at ${highSchoolName || 'Oak Ridge Preparatory'}.`,
      },
    ],
    rules: {
      weights: {
        scoring: 0.25,
        efficiency: 0.2,
        playmaking: 0.15,
        defense: 0.15,
        rebounding: 0.1,
        winning: 0.15,
      },
      caps: { ap: 150, bp: 60, anp: 40 },
      summerCircuitEligibleClasses: ['Freshman', 'Sophomore', 'Junior'],
      inactivityPenalty: { apLoss: 15, rankSlip: 12 },
    },
  };
}

function buildDefaultState() {
  const starter = createInitialPlayer({
    name: 'Devin Mercer',
    position: 'SG',
    height: "6'5"",
    weight: 192,
    archetype: '3-Level Shot Creator',
    playstyle: 'Three-level scorer with secondary playmaking',
    jersey: 12,
    dominantHand: 'Right',
    startingOverall: 72,
    potentialRating: 88,
    startingPointId: 'sophomore_year',
    highSchoolName: 'Westlake Academy',
    schoolCityState: 'Atlanta, GA',
    graduatingClass: 2028,
    dreamCollege: 'Kansas',
    recruitingStatus: '3-star prospect',
    starRating: 3,
    nationalRank: 118,
    stateRank: 14,
    positionRank: 22,
    seasonLabel: 'Sophomore Varsity Season',
    teamName: 'Westlake Lions',
    conferenceLeague: 'Region 4-AAAAA',
    seasonStartDate: '2026-11-15',
    seasonEndDate: '2027-02-20',
    scheduledGamesCount: 2,
  });

  starter.scheduledGames = [
    {
      id: 'sg_1',
      seasonId: starter.activeSeasonId,
      date: '2026-12-08',
      opponent: 'Northside Prep',
      homeAway: 'Home',
      location: 'Westlake Gym',
      status: 'Upcoming',
      scouting: {
        starName: 'Malik Thorne',
        position: 'PG',
        overall: 76,
        ppg: '19.4',
        rpg: '4.1',
        apg: '6.8',
        spg: '1.9',
        bpg: '0.3',
        fgPct: '47%',
        tpPct: '37%',
        ftPct: '81%',
        rankedProspect: true,
        recruitingStatus: '4-star prospect',
        report: 'Shifty lead guard who pushes pace off made baskets; struggles when forced left.',
      },
      linkedGameId: null,
    },
    {
      id: 'sg_2',
      seasonId: starter.activeSeasonId,
      date: '2026-12-12',
      opponent: 'Crestview High',
      homeAway: 'Away',
      location: 'Crestview Arena',
      status: 'Upcoming',
      scouting: null,
      linkedGameId: null,
    },
  ];

  return {
    activePlayerId: starter.id,
    players: [starter],
  };
}

function classifyDraftProjection(player, avgs) {
  const ovr = player.currentOverall || 70;
  const pot = player.potentialRating || 80;
  const star = player.starRating || 0;
  const ppg = avgs.ppg || 0;
  const apg = avgs.apg || 0;
  const rpg = avgs.rpg || 0;
  const fg = avgs.fgPct || 0;

  let score = ovr * 0.45 + pot * 0.35 + star * 4;
  if (player.careerStage === 'High School') score -= 12;
  if (ppg >= 20) score += 5;
  if (fg >= 50) score += 3;
  if (apg + rpg >= 10) score += 3;

  let label = 'Not currently projected';
  if (score >= 92) label = 'Potential number-one pick';
  else if (score >= 86) label = 'Top-five potential';
  else if (score >= 80) label = 'Lottery potential';
  else if (score >= 74) label = 'First-round potential';
  else if (score >= 64) label = 'Future prospect';

  const attrEntries = Object.values(player.attributes || {});
  const sorted = [...attrEntries].sort((a, b) => b.current - a.current);
  const strengths = sorted.slice(0, 3).map((x) => `${x.label} (${x.current})`);
  const weaknesses = [...attrEntries]
    .sort((a, b) => a.current - b.current)
    .slice(0, 2)
    .map((x) => `${x.label} (${x.current})`);

  const reasons = [
    `Career stage: ${player.careerStage} (${player.currentClassLabel}) with ${player.currentOverall} OVR and ${player.potentialRating} potential.`,
    `Recruiting standing: ${star > 0 ? `${star}-star (${player.recruitingStatus})` : player.recruitingStatus} (Nat #${player.nationalRank || 'N/A'}).`,
    `Recorded production: ${ppg.toFixed(1)} PPG, ${rpg.toFixed(1)} RPG, ${apg.toFixed(1)} APG on ${fg.toFixed(1)}% FG.`,
  ];

  return { label, strengths, weaknesses, reasons };
}

export default function App() {
  const [store, setStore] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.players?.length) return parsed;
      }
    } catch {
      // Fallback to default state
    }
    return buildDefaultState();
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [statusBanner, setStatusBanner] = useState('');

  // Onboarding wizard form state
  const [obForm, setObForm] = useState({
    name: '',
    position: 'PG',
    height: "6'3"",
    weight: 185,
    archetype: '3-Level Shot Creator',
    playstyle: '',
    jersey: 1,
    dominantHand: 'Right',
    startingOverall: 68,
    potentialRating: 85,
    startingPointId: 'freshman_year',
    highSchoolName: '',
    schoolCityState: '',
    graduatingClass: 2029,
    dreamCollege: '',
    recruitingStatus: 'Unranked',
    starRating: 0,
    nationalRank: '',
    stateRank: '',
    positionRank: '',
    seasonLabel: 'Varsity Season',
    teamName: '',
    conferenceLeague: '',
    seasonStartDate: new Date().toISOString().slice(0, 10),
    seasonEndDate: '',
    scheduledGamesCount: 0,
  });

  // Schedule form state
  const [schedForm, setSchedForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    opponent: '',
    homeAway: 'Home',
    location: '',
    status: 'Upcoming',
  });

  // Scouting modal/drawer state
  const [scoutingTargetId, setScoutingTargetId] = useState(null);
  const [scoutForm, setScoutForm] = useState({
    starName: '',
    position: 'PG',
    overall: '',
    ppg: '',
    rpg: '',
    apg: '',
    spg: '',
    bpg: '',
    fgPct: '',
    tpPct: '',
    ftPct: '',
    rankedProspect: false,
    recruitingStatus: 'Unranked',
    report: '',
  });

  // Game Tracker form state
  const [editingGameId, setEditingGameId] = useState(null);
  const [linkedScheduledGameId, setLinkedScheduledGameId] = useState(null);
  const [gameForm, setGameForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    opponent: '',
    team: '',
    contextType: 'Regular Season',
    result: 'W',
    quarter_minutes: 8,
    minutes_played: 28,
    points: 20,
    fgm: 8,
    fga: 15,
    tpm: 2,
    tpa: 6,
    ftm: 2,
    fta: 3,
    oreb: 1,
    dreb: 4,
    ast: 5,
    stl: 2,
    blk: 0,
    tov: 2,
    pf: 2,
  });

  // End-of-season form state
  const [eosForm, setEosForm] = useState({
    madePlayoffs: 'Yes',
    playoffFormat: 'Single-Elimination Regional Bracket',
    roundsAdvanced: 2,
    wonChampionship: 'No',
    finalRecord: '',
    finalTeamRank: '',
    individualAwards: '',
    allTeamSelection: 'All-Conference 2nd Team',
  });

  // Recruiting offer form state
  const [offerForm, setOfferForm] = useState({
    collegeName: '',
    dateReceived: new Date().toISOString().slice(0, 10),
    scholarshipType: 'Full Athletic Scholarship',
    interestLevel: 'High',
    status: 'Offered',
  });

  // Summer planning state
  const [selectedSummerActivities, setSelectedSummerActivities] = useState(['Individual training', 'Strength and conditioning']);
  const [summerNotes, setSummerNotes] = useState('');
  const [summerEventForm, setSummerEventForm] = useState({
    eventName: 'Summer Showcase Game',
    opponent: 'Elite Prep Select',
    result: 'W',
    minutes_played: 24,
    points: 21,
    fgm: 8,
    fga: 14,
    tpm: 3,
    tpa: 7,
    ftm: 2,
    fta: 2,
    oreb: 1,
    dreb: 3,
    ast: 4,
    stl: 2,
    blk: 0,
    tov: 2,
    pf: 2,
  });

  // Post-HS career decision state
  const [postHsPath, setPostHsPath] = useState('College Basketball');
  const [postHsDetails, setPostHsDetails] = useState({
    institutionOrTeam: '',
    conferenceOrCountry: '',
    league: '',
    role: 'Rotational Contributor',
    enteringClass: 'Freshman',
    expectations: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }
  }, [store]);

  const activePlayer = useMemo(
    () => store.players.find((p) => p.id === store.activePlayerId) || store.players[0],
    [store]
  );

  function notify(msg) {
    setStatusBanner(msg);
    setTimeout(() => {
      setStatusBanner((prev) => (prev === msg ? '' : prev));
    }, 4500);
  }

  function updatePlayer(playerId, updater) {
    setStore((prev) => ({
      ...prev,
      players: prev.players.map((pl) => {
        if (pl.id !== playerId) return pl;
        const next = typeof updater === 'function' ? updater(pl) : { ...pl, ...updater };
        next.currentOverall = computeOverall(next.attributes);
        return next;
      }),
    }));
  }

  function addTimelineEvent(player, category, title, detail, dateStr = null) {
    return [
      {
        id: `tl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: dateStr || new Date().toISOString().slice(0, 10),
        category,
        title,
        detail,
      },
      ...(player.timeline || []),
    ];
  }

  function addNewsItem(player, outlet, tier, headline, body, fictional = true) {
    return [
      {
        id: `nw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: new Date().toISOString().slice(0, 10),
        outlet,
        tier,
        fictional,
        headline,
        body,
      },
      ...(player.news || []),
    ];
  }

  const seasonGames = useMemo(() => {
    if (!activePlayer) return [];
    return activePlayer.games.filter((g) => g.seasonId === activePlayer.activeSeasonId);
  }, [activePlayer]);

  const careerAverages = useMemo(() => {
    const gs = activePlayer?.games || [];
    if (!gs.length) return { ppg: 0, rpg: 0, apg: 0, spg: 0, bpg: 0, fgPct: 0, tpPct: 0, ftPct: 0, gpr: 0 };
    const n = gs.length;
    const sum = (fn) => gs.reduce((acc, g) => acc + fn(g), 0);
    return {
      ppg: sum((g) => g.points) / n,
      rpg: sum((g) => g.reb) / n,
      apg: sum((g) => g.ast) / n,
      spg: sum((g) => g.stl) / n,
      bpg: sum((g) => g.blk) / n,
      fgPct: sum((g) => g.fgPct) / n,
      tpPct: sum((g) => g.tpPct) / n,
      ftPct: sum((g) => g.ftPct) / n,
      gpr: sum((g) => g.gpr) / n,
    };
  }, [activePlayer]);

  const seasonAverages = useMemo(() => {
    if (!seasonGames.length) return { ppg: 0, rpg: 0, apg: 0, spg: 0, bpg: 0, fgPct: 0, tpPct: 0, ftPct: 0, gpr: 0 };
    const n = seasonGames.length;
    const sum = (fn) => seasonGames.reduce((acc, g) => acc + fn(g), 0);
    return {
      ppg: sum((g) => g.points) / n,
      rpg: sum((g) => g.reb) / n,
      apg: sum((g) => g.ast) / n,
      spg: sum((g) => g.stl) / n,
      bpg: sum((g) => g.blk) / n,
      fgPct: sum((g) => g.fgPct) / n,
      tpPct: sum((g) => g.tpPct) / n,
      ftPct: sum((g) => g.ftPct) / n,
      gpr: sum((g) => g.gpr) / n,
    };
  }, [seasonGames]);

  const activeSeason = useMemo(() => {
    if (!activePlayer) return null;
    return activePlayer.seasons.find((s) => s.id === activePlayer.activeSeasonId) || activePlayer.seasons[0];
  }, [activePlayer]);

  const scheduleStats = useMemo(() => {
    const list = activePlayer?.scheduledGames || [];
    const total = Math.max(list.length, Number(activeSeason?.scheduledCount) || 0);
    const completed = list.filter((g) => g.status === 'Completed').length;
    const upcoming = list.filter((g) => g.status === 'Upcoming').length;
    const postponed = list.filter((g) => g.status === 'Postponed').length;
    const cancelled = list.filter((g) => g.status === 'Cancelled').length;
    const remaining = Math.max(0, total - completed - cancelled);
    return { total, completed, upcoming, postponed, cancelled, remaining };
  }, [activePlayer, activeSeason]);

  const draftProjection = useMemo(() => {
    if (!activePlayer) return null;
    return classifyDraftProjection(activePlayer, careerAverages);
  }, [activePlayer, careerAverages]);

  function handleCreateCareer(e) {
    e.preventDefault();
    const newPlr = createInitialPlayer(obForm);
    setStore((prev) => ({
      activePlayerId: newPlr.id,
      players: [newPlr, ...prev.players],
    }));
    setShowOnboarding(false);
    setOnboardingStep(1);
    setActiveTab('schedule');
    notify(`Created ${newPlr.name} (${newPlr.startingPointLabel}) and opened Season & Schedule.`);
  }

  function handleAddScheduledGame(e) {
    e.preventDefault();
    if (!activePlayer || !schedForm.opponent.trim()) return;
    const item = {
      id: `sg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      seasonId: activePlayer.activeSeasonId,
      date: schedForm.date,
      opponent: schedForm.opponent.trim(),
      homeAway: schedForm.homeAway,
      location: schedForm.location.trim(),
      status: schedForm.status,
      scouting: null,
      linkedGameId: null,
    };
    updatePlayer(activePlayer.id, (pl) => {
      const updatedSched = [...pl.scheduledGames, item];
      const updatedSeasons = pl.seasons.map((s) =>
        s.id === pl.activeSeasonId
          ? { ...s, scheduledCount: Math.max(Number(s.scheduledCount) || 0, updatedSched.length) }
          : s
      );
      return { ...pl, scheduledGames: updatedSched, seasons: updatedSeasons };
    });
    setSchedForm((prev) => ({ ...prev, opponent: '', location: '' }));
    notify(`Added ${item.opponent} (${item.homeAway}) to schedule.`);
  }

  function handleUpdateScheduledStatus(sgId, nextStatus) {
    if (!activePlayer) return;
    updatePlayer(activePlayer.id, (pl) => ({
      ...pl,
      scheduledGames: pl.scheduledGames.map((g) => (g.id === sgId ? { ...g, status: nextStatus } : g)),
    }));
  }

  function openScoutingFor(sg) {
    setScoutingTargetId(sg.id);
    if (sg.scouting) {
      setScoutForm({ ...sg.scouting });
    } else {
      setScoutForm({
        starName: '',
        position: 'PG',
        overall: '',
        ppg: '',
        rpg: '',
        apg: '',
        spg: '',
        bpg: '',
        fgPct: '',
        tpPct: '',
        ftPct: '',
        rankedProspect: false,
        recruitingStatus: 'Unranked',
        report: '',
      });
    }
  }

  function saveScouting(e) {
    e.preventDefault();
    if (!activePlayer || !scoutingTargetId) return;
    updatePlayer(activePlayer.id, (pl) => ({
      ...pl,
      scheduledGames: pl.scheduledGames.map((g) =>
        g.id === scoutingTargetId ? { ...g, scouting: { ...scoutForm } } : g
      ),
    }));
    setScoutingTargetId(null);
    notify('Saved pre-game opponent scouting report.');
  }

  function startGameFromSchedule(sg) {
    setEditingGameId(null);
    setLinkedScheduledGameId(sg.id);
    setGameForm((prev) => ({
      ...prev,
      date: sg.date,
      opponent: sg.opponent,
      team: activeSeason?.teamName || `${activePlayer.highSchoolName} Varsity`,
      contextType: 'Regular Season',
    }));
    setActiveTab('tracker');
    notify(
      sg.scouting?.starName
        ? `Loaded ${sg.opponent} (Scouting: ${sg.scouting.starName}, ${sg.scouting.ppg || '?'} PPG).`
        : `Loaded ${sg.opponent} into Game Tracker.`
    );
  }

  function applyCurrencyDelta(wallet, txs, currency, rawDelta, reason, refId) {
    const keyMap = { AP: 'ap', BP: 'bp', ANP: 'anp' };
    const debtKeyMap = { AP: 'apDebt', BP: 'bpDebt', ANP: 'anpDebt' };
    const balKey = keyMap[currency];
    const debtKey = debtKeyMap[currency];

    let bal = wallet[balKey] || 0;
    let debt = wallet[debtKey] || 0;
    let debtDelta = 0;

    if (rawDelta >= 0) {
      let gain = rawDelta;
      if (debt > 0) {
        const paidOff = Math.min(debt, gain);
        debt -= paidOff;
        debtDelta -= paidOff;
        gain -= paidOff;
      }
      bal += gain;
    } else {
      const loss = Math.abs(rawDelta);
      if (bal >= loss) {
        bal -= loss;
      } else {
        const shortfall = loss - bal;
        bal = 0;
        debt += shortfall;
        debtDelta += shortfall;
      }
    }

    const nextWallet = { ...wallet, [balKey]: bal, [debtKey]: debt };
    const nextTx = {
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toISOString().slice(0, 10),
      currency,
      delta: rawDelta,
      debtDelta,
      reason,
      refId,
    };
    return { nextWallet, nextTxs: [nextTx, ...txs] };
  }

  function handleSaveGame(e) {
    e.preventDefault();
    if (!activePlayer) return;

    const duplicate = activePlayer.games.find(
      (g) =>
        g.id !== editingGameId &&
        g.date === gameForm.date &&
        g.opponent.trim().toLowerCase() === gameForm.opponent.trim().toLowerCase() &&
        Number(g.points) === Number(gameForm.points) &&
        Number(g.ast) === Number(gameForm.ast)
    );
    if (duplicate) {
      notify('Duplicate game entry blocked: matching date, opponent, points, and assists already recorded.');
      return;
    }

    const evalRes = evaluateGame(gameForm, activePlayer.rules);
    const gameRecord = {
      id: editingGameId || `gm_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      seasonId: activePlayer.activeSeasonId,
      date: gameForm.date,
      opponent: gameForm.opponent.trim() || 'Opponent',
      team: gameForm.team.trim() || activeSeason?.teamName || 'Varsity',
      contextType: gameForm.contextType || 'Regular Season',
      result: gameForm.result,
      quarter_minutes: Number(gameForm.quarter_minutes) || 8,
      minutes_played: Number(gameForm.minutes_played) || 0,
      points: evalRes.points,
      fgm: Number(gameForm.fgm) || 0,
      fga: Number(gameForm.fga) || 0,
      tpm: Number(gameForm.tpm) || 0,
      tpa: Number(gameForm.tpa) || 0,
      ftm: Number(gameForm.ftm) || 0,
      fta: Number(gameForm.fta) || 0,
      oreb: Number(gameForm.oreb) || 0,
      dreb: Number(gameForm.dreb) || 0,
      reb: evalRes.reb,
      ast: Number(gameForm.ast) || 0,
      stl: Number(gameForm.stl) || 0,
      blk: Number(gameForm.blk) || 0,
      tov: Number(gameForm.tov) || 0,
      pf: Number(gameForm.pf) || 0,
      fgPct: evalRes.fgPct,
      tpPct: evalRes.tpPct,
      ftPct: evalRes.ftPct,
      astTo: evalRes.astTo,
      gpr: evalRes.gpr,
      categoryScores: evalRes.categoryScores,
      rewards: evalRes.rewards,
      participation: evalRes.participation,
    };

    updatePlayer(activePlayer.id, (pl) => {
      let nextWallet = { ...pl.wallet };
      let nextTxs = [...pl.transactions];
      let nextGames = [...pl.games];
      let nextNews = [...pl.news];
      let nextTimeline = [...pl.timeline];
      let nextRecruitingHistory = [...pl.recruitingHistory];
      let nextNatRank = pl.nationalRank;
      let nextStateRank = pl.stateRank;
      let nextStar = pl.starRating;
      let nextRecStatus = pl.recruitingStatus;

      if (editingGameId) {
        const oldGame = pl.games.find((g) => g.id === editingGameId);
        if (oldGame) {
          const dAp = gameRecord.rewards.ap - oldGame.rewards.ap;
          const dBp = gameRecord.rewards.bp - oldGame.rewards.bp;
          const dAnp = gameRecord.rewards.anp - oldGame.rewards.anp;

          if (dAp !== 0) {
            const res = applyCurrencyDelta(nextWallet, nextTxs, 'AP', dAp, `Game edit adjustment vs ${gameRecord.opponent}`, gameRecord.id);
            nextWallet = res.nextWallet;
            nextTxs = res.nextTxs;
          }
          if (dBp !== 0) {
            const res = applyCurrencyDelta(nextWallet, nextTxs, 'BP', dBp, `Game edit adjustment vs ${gameRecord.opponent}`, gameRecord.id);
            nextWallet = res.nextWallet;
            nextTxs = res.nextTxs;
          }
          if (dAnp !== 0) {
            const res = applyCurrencyDelta(nextWallet, nextTxs, 'ANP', dAnp, `Game edit adjustment vs ${gameRecord.opponent}`, gameRecord.id);
            nextWallet = res.nextWallet;
            nextTxs = res.nextTxs;
          }
        }
        nextGames = nextGames.map((g) => (g.id === editingGameId ? gameRecord : g));
      } else {
        nextGames = [gameRecord, ...nextGames];
        const rAp = applyCurrencyDelta(nextWallet, nextTxs, 'AP', gameRecord.rewards.ap, `Game reward vs ${gameRecord.opponent} (GPR ${gameRecord.gpr})`, gameRecord.id);
        nextWallet = rAp.nextWallet;
        nextTxs = rAp.nextTxs;

        const rBp = applyCurrencyDelta(nextWallet, nextTxs, 'BP', gameRecord.rewards.bp, `Badge reward vs ${gameRecord.opponent}`, gameRecord.id);
        nextWallet = rBp.nextWallet;
        nextTxs = rBp.nextTxs;

        const rAnp = applyCurrencyDelta(nextWallet, nextTxs, 'ANP', gameRecord.rewards.anp, `Animation reward vs ${gameRecord.opponent}`, gameRecord.id);
        nextWallet = rAnp.nextWallet;
        nextTxs = rAnp.nextTxs;

        // Meaningful performance evaluation for rankings & fictional news (not every routine game)
        if (gameRecord.gpr >= 78 || gameRecord.points >= 28) {
          const rankGain = gameRecord.points >= 32 || gameRecord.gpr >= 84 ? 10 : 5;
          if (typeof nextNatRank === 'number') {
            nextNatRank = Math.max(1, nextNatRank - rankGain);
          }
          if (typeof nextStateRank === 'number') {
            nextStateRank = Math.max(1, nextStateRank - Math.max(1, Math.floor(rankGain / 2)));
          }
          if (gameRecord.gpr >= 85 && nextStar < 5) {
            nextStar = Math.min(5, nextStar + 1);
            nextRecStatus = `${nextStar}-star prospect`;
          }
          nextRecruitingHistory = [
            {
              id: `rh_${Date.now()}`,
              date: gameRecord.date,
              change: `National Rank #${nextNatRank || 'N/A'} | Status: ${nextRecStatus}`,
              reason: `Standout ${gameRecord.points}-point outing (${gameRecord.gpr} GPR) vs ${gameRecord.opponent}.`,
            },
            ...nextRecruitingHistory,
          ];
          nextNews = addNewsItem(
            { news: nextNews },
            'National Prep Scouting Desk',
            'National Recruiting Publication',
            `${pl.name} Drops ${gameRecord.points} in ${gameRecord.result === 'W' ? 'Win' : 'Tough Loss'} Against ${gameRecord.opponent}`,
            `Simulated scouting note: Following a ${gameRecord.points}-point, ${gameRecord.reb}-rebound, ${gameRecord.ast}-assist effort (${gameRecord.gpr} GPR), evaluators updated ${pl.name}'s prospect outlook (National #${nextNatRank || 'N/A'}).`,
            true
          );
          nextTimeline = addTimelineEvent(
            { timeline: nextTimeline },
            'Breakout Performance',
            `${gameRecord.points} PTS / ${gameRecord.reb} REB / ${gameRecord.ast} AST vs ${gameRecord.opponent}`,
            `Recorded ${gameRecord.gpr} GPR; earned +${gameRecord.rewards.ap} AP, +${gameRecord.rewards.bp} BP, +${gameRecord.rewards.anp} ANP.`,
            gameRecord.date
          );
        } else if (gameRecord.gpr < 42 && pl.games.length >= 2) {
          if (typeof nextNatRank === 'number') nextNatRank += 4;
          nextRecruitingHistory = [
            {
              id: `rh_${Date.now()}`,
              date: gameRecord.date,
              change: `National Rank #${nextNatRank || 'N/A'}`,
              reason: `Sub-par performance (${gameRecord.gpr} GPR, ${gameRecord.points} PTS on ${gameRecord.fgPct}% FG) vs ${gameRecord.opponent}.`,
            },
            ...nextRecruitingHistory,
          ];
        }
      }

      const nextScheduled = pl.scheduledGames.map((sg) => {
        if (sg.id === linkedScheduledGameId) {
          return { ...sg, status: 'Completed', linkedGameId: gameRecord.id };
        }
        if (
          !linkedScheduledGameId &&
          sg.status === 'Upcoming' &&
          sg.opponent.trim().toLowerCase() === gameRecord.opponent.trim().toLowerCase() &&
          sg.date === gameRecord.date
        ) {
          return { ...sg, status: 'Completed', linkedGameId: gameRecord.id };
        }
        return sg;
      });

      return {
        ...pl,
        games: nextGames,
        scheduledGames: nextScheduled,
        wallet: nextWallet,
        transactions: nextTxs,
        nationalRank: nextNatRank,
        stateRank: nextStateRank,
        starRating: nextStar,
        recruitingStatus: nextRecStatus,
        recruitingHistory: nextRecruitingHistory,
        news: nextNews,
        timeline: nextTimeline,
      };
    });

    setEditingGameId(null);
    setLinkedScheduledGameId(null);
    notify(
      `Saved game vs ${gameRecord.opponent} (GPR ${gameRecord.gpr}): +${gameRecord.rewards.ap} AP, +${gameRecord.rewards.bp} BP, +${gameRecord.rewards.anp} ANP.`
    );
  }

  function handleEditGame(gm) {
    setEditingGameId(gm.id);
    setLinkedScheduledGameId(null);
    setGameForm({
      date: gm.date,
      opponent: gm.opponent,
      team: gm.team,
      contextType: gm.contextType || 'Regular Season',
      result: gm.result,
      quarter_minutes: gm.quarter_minutes,
      minutes_played: gm.minutes_played,
      points: gm.points,
      fgm: gm.fgm,
      fga: gm.fga,
      tpm: gm.tpm,
      tpa: gm.tpa,
      ftm: gm.ftm,
      fta: gm.fta,
      oreb: gm.oreb,
      dreb: gm.dreb,
      ast: gm.ast,
      stl: gm.stl,
      blk: gm.blk,
      tov: gm.tov,
      pf: gm.pf,
    });
    setActiveTab('tracker');
  }

  function handleDeleteGame(gm) {
    if (!activePlayer) return;
    updatePlayer(activePlayer.id, (pl) => {
      let nextWallet = { ...pl.wallet };
      let nextTxs = [...pl.transactions];

      const r1 = applyCurrencyDelta(nextWallet, nextTxs, 'AP', -(gm.rewards?.ap || 0), `Reversed game vs ${gm.opponent}`, gm.id);
      nextWallet = r1.nextWallet;
      nextTxs = r1.nextTxs;

      const r2 = applyCurrencyDelta(nextWallet, nextTxs, 'BP', -(gm.rewards?.bp || 0), `Reversed badge reward vs ${gm.opponent}`, gm.id);
      nextWallet = r2.nextWallet;
      nextTxs = r2.nextTxs;

      const r3 = applyCurrencyDelta(nextWallet, nextTxs, 'ANP', -(gm.rewards?.anp || 0), `Reversed animation reward vs ${gm.opponent}`, gm.id);
      nextWallet = r3.nextWallet;
      nextTxs = r3.nextTxs;

      return {
        ...pl,
        games: pl.games.filter((x) => x.id !== gm.id),
        scheduledGames: pl.scheduledGames.map((sg) =>
          sg.linkedGameId === gm.id ? { ...sg, status: 'Upcoming', linkedGameId: null } : sg
        ),
        wallet: nextWallet,
        transactions: nextTxs,
      };
    });
    notify(`Deleted game vs ${gm.opponent} and reversed associated progression (debt created if already spent).`);
  }

  function handleUpgradeAttribute(attrKey) {
    if (!activePlayer) return;
    const attr = activePlayer.attributes[attrKey];
    if (!attr) return;
    if (attr.current >= attr.cap) {
      notify(`${attr.label} is already at its potential cap (${attr.cap}).`);
      return;
    }
    const cost = getUpgradeCost(attr.current);
    if (!cost) return;
    if (activePlayer.wallet.ap < cost) {
      notify(`Insufficient AP: need ${cost} AP, have ${activePlayer.wallet.ap} AP.`);
      return;
    }

    updatePlayer(activePlayer.id, (pl) => {
      const currentAttr = pl.attributes[attrKey];
      const nextVal = currentAttr.current + 1;
      const nextAttrs = {
        ...pl.attributes,
        [attrKey]: { ...currentAttr, current: nextVal },
      };
      const res = applyCurrencyDelta(
        pl.wallet,
        pl.transactions,
        'AP',
        -cost,
        `Upgraded ${currentAttr.label} (${currentAttr.current} -> ${nextVal})`,
        attrKey
      );
      return {
        ...pl,
        attributes: nextAttrs,
        wallet: res.nextWallet,
        transactions: res.nextTxs,
      };
    });
    notify(`Upgraded ${attr.label} to ${attr.current + 1} (-${cost} AP).`);
  }

  function handleUpgradeBadge(badge) {
    if (!activePlayer) return;
    const curState = activePlayer.badges[badge.id] || { tier: 'None', progress: 0 };
    const idx = BADGE_TIERS.indexOf(curState.tier);
    if (idx >= BADGE_TIERS.length - 1) return;
    const nextTier = BADGE_TIERS[idx + 1];
    const cost = BADGE_TIER_COSTS[nextTier];
    const attrVal = activePlayer.attributes[badge.attrKey]?.current || 0;
    const minAttrRequired = { Bronze: 65, Silver: 75, Gold: 84, 'Hall of Fame': 90 }[nextTier];

    if (attrVal < minAttrRequired) {
      notify(`Requires ${badge.attrKey.replace('_', ' ')} rating of ${minAttrRequired}+ (currently ${attrVal}).`);
      return;
    }
    if (activePlayer.wallet.bp < cost) {
      notify(`Insufficient BP: need ${cost} BP, have ${activePlayer.wallet.bp} BP.`);
      return;
    }

    updatePlayer(activePlayer.id, (pl) => {
      const res = applyCurrencyDelta(
        pl.wallet,
        pl.transactions,
        'BP',
        -cost,
        `Unlocked/upgraded ${badge.name} to ${nextTier}`,
        badge.id
      );
      return {
        ...pl,
        badges: {
          ...pl.badges,
          [badge.id]: { tier: nextTier, progress: 100 },
        },
        wallet: res.nextWallet,
        transactions: res.nextTxs,
        timeline: addTimelineEvent(
          pl,
          'Badge Milestone',
          `${badge.name} — ${nextTier}`,
          `Reached ${nextTier} tier in ${badge.category} (${cost} BP).`
        ),
      };
    });
    notify(`${badge.name} upgraded to ${nextTier}!`);
  }

  function handleBuyOrEquipAnimation(anim) {
    if (!activePlayer) return;
    const owned = activePlayer.ownedAnimations.includes(anim.id);
    if (owned) {
      updatePlayer(activePlayer.id, (pl) => ({
        ...pl,
        equippedAnimations: {
          ...pl.equippedAnimations,
          [anim.category]: anim.id,
        },
      }));
      notify(`Equipped ${anim.name} (${anim.category}) for free.`);
      return;
    }

    const reqVal = activePlayer.attributes[anim.reqAttr]?.current || 0;
    if (reqVal < anim.reqMin) {
      notify(`Requires ${anim.reqAttr.replace('_', ' ')} ${anim.reqMin}+ (current: ${reqVal}).`);
      return;
    }
    if (activePlayer.wallet.anp < anim.price) {
      notify(`Insufficient ANP: need ${anim.price} ANP, have ${activePlayer.wallet.anp} ANP.`);
      return;
    }

    updatePlayer(activePlayer.id, (pl) => {
      const res = applyCurrencyDelta(
        pl.wallet,
        pl.transactions,
        'ANP',
        -anim.price,
        `Purchased animation: ${anim.name}`,
        anim.id
      );
      return {
        ...pl,
        ownedAnimations: [...pl.ownedAnimations, anim.id],
        equippedAnimations: {
          ...pl.equippedAnimations,
          [anim.category]: anim.id,
        },
        wallet: res.nextWallet,
        transactions: res.nextTxs,
      };
    });
    notify(`Purchased and equipped ${anim.name} (-${anim.price} ANP).`);
  }

  function handleCompleteSeason(e) {
    e.preventDefault();
    if (!activePlayer || !activeSeason) return;
    const summary = {
      madePlayoffs: eosForm.madePlayoffs === 'Yes',
      playoffFormat: eosForm.playoffFormat,
      roundsAdvanced: eosForm.madePlayoffs === 'Yes' ? Number(eosForm.roundsAdvanced) || 0 : 0,
      wonChampionship: eosForm.madePlayoffs === 'Yes' && eosForm.wonChampionship === 'Yes',
      finalRecord: eosForm.finalRecord || `${activePlayer.games.filter((g) => g.result === 'W').length}-${activePlayer.games.filter((g) => g.result === 'L').length}`,
      finalTeamRank: eosForm.finalTeamRank,
      individualAwards: eosForm.individualAwards,
      allTeamSelection: eosForm.allTeamSelection,
    };

    updatePlayer(activePlayer.id, (pl) => {
      const nextSeasons = pl.seasons.map((s) =>
        s.id === activeSeason.id ? { ...s, completed: true, playoffSummary: summary } : s
      );
      let nextStar = pl.starRating;
      let nextRecStatus = pl.recruitingStatus;
      let nextNatRank = pl.nationalRank;
      let nextHistory = [...pl.recruitingHistory];
      let nextNews = [...pl.news];

      if (summary.wonChampionship || (summary.allTeamSelection && summary.allTeamSelection !== 'None')) {
        if (typeof nextNatRank === 'number') nextNatRank = Math.max(1, nextNatRank - 15);
        if (summary.wonChampionship && nextStar < 5) {
          nextStar = Math.min(5, nextStar + 1);
          nextRecStatus = `${nextStar}-star prospect`;
        }
        nextHistory = [
          {
            id: `rh_${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            change: `Post-season update: ${nextRecStatus} (Nat #${nextNatRank || 'N/A'})`,
            reason: `${summary.wonChampionship ? 'Won Championship' : 'Season honors'}: ${summary.allTeamSelection || summary.individualAwards || 'Strong finish'}.`,
          },
          ...nextHistory,
        ];
        nextNews = addNewsItem(
          { news: nextNews },
          'State & Regional Hoop Report',
          'Regional Recruiting Outlet',
          `${activeSeason.label} Wraps for ${pl.name}${summary.wonChampionship ? ' — Championship Claimed!' : ''}`,
          `Simulated season wrap: ${pl.name} finished ${activeSeason.label} (Record: ${summary.finalRecord})${summary.allTeamSelection ? ` with ${summary.allTeamSelection} recognition` : ''}.`,
          true
        );
      }

      const isSenior = (pl.currentClassLabel || '').toLowerCase().includes('senior');

      return {
        ...pl,
        seasons: nextSeasons,
        starRating: nextStar,
        recruitingStatus: nextRecStatus,
        nationalRank: nextNatRank,
        currentPhase: isSenior ? 'High School Completed' : 'Summer Offseason',
        recruitingHistory: nextHistory,
        news: nextNews,
        timeline: addTimelineEvent(
          pl,
          'Season Complete',
          `Completed ${activeSeason.label}`,
          `Record: ${summary.finalRecord}${summary.wonChampionship ? ' • Championship Winner' : summary.madePlayoffs ? ` • ${summary.roundsAdvanced} Playoff Rounds` : ' • Missed Playoffs'}.`
        ),
      };
    });

    const isSeniorNow = (activePlayer.currentClassLabel || '').toLowerCase().includes('senior');
    setActiveTab(isSeniorNow ? 'posths' : 'summer');
    notify(
      isSeniorNow
        ? 'Senior season completed! Choose your Post-High-School Career Path.'
        : 'Season completed! Moved to Summer Development & Offseason Planning.'
    );
  }

  function handleAddOffer(e) {
    e.preventDefault();
    if (!activePlayer || !offerForm.collegeName.trim()) return;
    const newOffer = {
      id: `off_${Date.now()}`,
      collegeName: offerForm.collegeName.trim(),
      dateReceived: offerForm.dateReceived,
      scholarshipType: offerForm.scholarshipType,
      interestLevel: offerForm.interestLevel,
      status: offerForm.status,
      isFictionalEvent: false,
    };
    updatePlayer(activePlayer.id, (pl) => {
      const nextStar =
        newOffer.status === 'Offered' || newOffer.status === 'Committed'
          ? Math.max(pl.starRating, 3)
          : pl.starRating;
      return {
        ...pl,
        starRating: nextStar,
        recruitingStatus: nextStar > 0 ? `${nextStar}-star prospect` : pl.recruitingStatus,
        offers: [newOffer, ...pl.offers],
        recruitingHistory: [
          {
            id: `rh_${Date.now()}`,
            date: newOffer.dateReceived,
            change: `${newOffer.collegeName} — ${newOffer.status} (${newOffer.scholarshipType})`,
            reason: `Recruiting interest: ${newOffer.interestLevel}.`,
          },
          ...pl.recruitingHistory,
        ],
        timeline: addTimelineEvent(
          pl,
          'Recruiting',
          `${newOffer.collegeName}: ${newOffer.status}`,
          `${newOffer.scholarshipType} • Interest: ${newOffer.interestLevel}`,
          newOffer.dateReceived
        ),
      };
    });
    setOfferForm((prev) => ({ ...prev, collegeName: '' }));
    notify(`Recorded recruiting update for ${newOffer.collegeName}.`);
  }

  function handleSaveSummerPlan(e) {
    e.preventDefault();
    if (!activePlayer) return;
    const onlyNone =
      selectedSummerActivities.length === 1 && selectedSummerActivities[0] === 'No basketball activities';

    updatePlayer(activePlayer.id, (pl) => {
      let nextWallet = { ...pl.wallet };
      let nextTxs = [...pl.transactions];
      let nextNatRank = pl.nationalRank;
      let nextHistory = [...pl.recruitingHistory];
      let nextNews = [...pl.news];

      if (onlyNone) {
        const penAp = pl.rules.inactivityPenalty?.apLoss || 15;
        const slip = pl.rules.inactivityPenalty?.rankSlip || 12;
        const r = applyCurrencyDelta(nextWallet, nextTxs, 'AP', -penAp, 'Offseason inactivity penalty (no basketball activities)', 'summer_idle');
        nextWallet = r.nextWallet;
        nextTxs = r.nextTxs;
        if (typeof nextNatRank === 'number') nextNatRank += slip;
        nextHistory = [
          {
            id: `rh_${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            change: `National Rank #${nextNatRank || 'N/A'} (-${penAp} AP penalty)`,
            reason: 'Selected "No basketball activities" for the entire summer.',
          },
          ...nextHistory,
        ];
        nextNews = addNewsItem(
          { news: nextNews },
          'Prospect Watch',
          'Basketball Analyst',
          `Questions Surround ${pl.name}'s Quiet Summer Offseason`,
          `Simulated commentary: While peers logged summer workouts and circuit games, ${pl.name} took zero basketball activity, costing some recruiting momentum.`,
          true
        );
      } else {
        const bonusAp = selectedSummerActivities.includes('Recovery and rest') && selectedSummerActivities.length === 1 ? 10 : 25;
        const r = applyCurrencyDelta(nextWallet, nextTxs, 'AP', bonusAp, `Summer training plan (${selectedSummerActivities.join(', ')})`, 'summer_plan');
        nextWallet = r.nextWallet;
        nextTxs = r.nextTxs;
      }

      const planRecord = {
        id: `sp_${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        classYear: pl.currentClassLabel,
        activities: [...selectedSummerActivities],
        notes: summerNotes,
      };

      return {
        ...pl,
        wallet: nextWallet,
        transactions: nextTxs,
        nationalRank: nextNatRank,
        recruitingHistory: nextHistory,
        news: nextNews,
        summerPlans: [planRecord, ...pl.summerPlans],
        timeline: addTimelineEvent(
          pl,
          'Summer Offseason',
          `Summer Plan: ${selectedSummerActivities.join(', ')}`,
          summerNotes || (onlyNone ? 'No basketball activities logged.' : 'Completed offseason preparation.')
        ),
      };
    });
    notify(
      onlyNone
        ? 'Logged summer with no basketball activities (modest AP & ranking momentum adjustment applied).'
        : 'Saved summer development plan and awarded offseason AP.'
    );
  }

  function handleLogSummerShowcaseGame(e) {
    e.preventDefault();
    if (!activePlayer) return;
    const evalRes = evaluateGame(
      {
        ...summerEventForm,
        date: new Date().toISOString().slice(0, 10),
        quarter_minutes: 10,
      },
      activePlayer.rules
    );
    const gm = {
      id: `sgm_${Date.now()}`,
      seasonId: activePlayer.activeSeasonId,
      date: new Date().toISOString().slice(0, 10),
      opponent: `${summerEventForm.opponent} (${summerEventForm.eventName})`,
      team: `${activePlayer.highSchoolName} / Summer Select`,
      contextType: 'Summer Event',
      result: summerEventForm.result,
      quarter_minutes: 10,
      minutes_played: Number(summerEventForm.minutes_played) || 20,
      points: evalRes.points,
      fgm: Number(summerEventForm.fgm) || 0,
      fga: Number(summerEventForm.fga) || 0,
      tpm: Number(summerEventForm.tpm) || 0,
      tpa: Number(summerEventForm.tpa) || 0,
      ftm: Number(summerEventForm.ftm) || 0,
      fta: Number(summerEventForm.fta) || 0,
      oreb: Number(summerEventForm.oreb) || 0,
      dreb: Number(summerEventForm.dreb) || 0,
      reb: evalRes.reb,
      ast: Number(summerEventForm.ast) || 0,
      stl: Number(summerEventForm.stl) || 0,
      blk: Number(summerEventForm.blk) || 0,
      tov: Number(summerEventForm.tov) || 0,
      pf: Number(summerEventForm.pf) || 0,
      fgPct: evalRes.fgPct,
      tpPct: evalRes.tpPct,
      ftPct: evalRes.ftPct,
      astTo: evalRes.astTo,
      gpr: evalRes.gpr,
      categoryScores: evalRes.categoryScores,
      rewards: evalRes.rewards,
      participation: evalRes.participation,
    };

    updatePlayer(activePlayer.id, (pl) => {
      const rAp = applyCurrencyDelta(pl.wallet, pl.transactions, 'AP', gm.rewards.ap, `Summer event vs ${gm.opponent}`, gm.id);
      const rBp = applyCurrencyDelta(rAp.nextWallet, rAp.nextTxs, 'BP', gm.rewards.bp, `Summer badge points vs ${gm.opponent}`, gm.id);
      const rAnp = applyCurrencyDelta(rBp.nextWallet, rBp.nextTxs, 'ANP', gm.rewards.anp, `Summer animation points vs ${gm.opponent}`, gm.id);
      const nextNatRank = typeof pl.nationalRank === 'number' && gm.gpr >= 75 ? Math.max(1, pl.nationalRank - 6) : pl.nationalRank;

      return {
        ...pl,
        games: [gm, ...pl.games],
        nationalRank: nextNatRank,
        wallet: rAnp.nextWallet,
        transactions: rAnp.nextTxs,
        news: addNewsItem(
          pl,
          'National Circuit Insider',
          'Basketball Analyst',
          `Summer Buzz: ${pl.name} Posts ${gm.points} PTS at ${summerEventForm.eventName}`,
          `Simulated summer circuit recap: ${pl.name} put up ${gm.points} PTS, ${gm.reb} REB, and ${gm.ast} AST (${gm.gpr} GPR) against ${summerEventForm.opponent}.`,
          true
        ),
        timeline: addTimelineEvent(
          pl,
          'Summer Event',
          `${summerEventForm.eventName}: ${gm.points} PTS vs ${summerEventForm.opponent}`,
          `Earned +${gm.rewards.ap} AP, +${gm.rewards.bp} BP, +${gm.rewards.anp} ANP.`
        ),
      };
    });
    notify(`Logged summer event (${gm.points} PTS, GPR ${gm.gpr}) and awarded progression points.`);
  }

  function handleSavePostHsDecision(e) {
    e.preventDefault();
    if (!activePlayer || !postHsDetails.institutionOrTeam.trim()) return;
    const stageMap = {
      'College Basketball': 'College Basketball',
      'G League': 'NBA G League',
      'Overseas Basketball': 'Overseas Pro',
    };
    const nextStage = stageMap[postHsPath] || postHsPath;
    const nextSeasonId = `ssn_${Date.now()}`;

    updatePlayer(activePlayer.id, (pl) => ({
      ...pl,
      careerStage: nextStage,
      currentPhase: 'Regular Season',
      postHsDecision: {
        path: postHsPath,
        ...postHsDetails,
        decidedAt: new Date().toISOString().slice(0, 10),
      },
      seasons: [
        {
          id: nextSeasonId,
          label: `${postHsPath} — Year 1`,
          seasonType: nextStage,
          teamName: postHsDetails.institutionOrTeam.trim(),
          conferenceLeague: postHsDetails.league || postHsDetails.conferenceOrCountry || nextStage,
          startDate: new Date().toISOString().slice(0, 10),
          endDate: '',
          scheduledCount: 0,
          completed: false,
          playoffSummary: null,
        },
        ...pl.seasons,
      ],
      activeSeasonId: nextSeasonId,
      news: addNewsItem(
        pl,
        'Hoops Transition Desk',
        'National Sports Debate Show (Simulated)',
        `${pl.name} Chooses ${postHsPath}: Signs/Commits with ${postHsDetails.institutionOrTeam.trim()}`,
        `Simulated analyst segment: Following high school graduation, ${pl.name} has officially committed to the ${postHsPath} route with ${postHsDetails.institutionOrTeam.trim()} (${postHsDetails.role}).`,
        true
      ),
      timeline: addTimelineEvent(
        pl,
        'Career Path',
        `Next Chapter: ${postHsPath} (${postHsDetails.institutionOrTeam.trim()})`,
        `Role: ${postHsDetails.role}. ${postHsDetails.expectations || ''}`
      ),
    }));
    notify(`Career stage updated to ${nextStage} (${postHsDetails.institutionOrTeam.trim()}).`);
    setActiveTab('dashboard');
  }

  function handleExportBackup() {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myplayer-evolution-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported full save backup JSON.');
  }

  function handleImportBackup(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (Array.isArray(parsed?.players) && parsed.players.length > 0) {
          setStore(parsed);
          notify('Restored save backup successfully.');
        } else {
          notify('Invalid save backup file format.');
        }
      } catch {
        notify('Could not parse backup JSON file.');
      }
    };
    reader.readAsText(file);
  }

  if (!activePlayer) return null;

  const tierInfo = getTierFromPotential(activePlayer.potentialRating);
  const canDoSummerCircuits = activePlayer.rules.summerCircuitEligibleClasses.some((cls) =>
    activePlayer.currentClassLabel.toLowerCase().includes(cls.toLowerCase())
  );
  const isSeniorClass = activePlayer.currentClassLabel.toLowerCase().includes('senior');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'schedule', label: 'Season & Schedule', icon: Calendar },
    { id: 'tracker', label: 'Game Tracker', icon: ClipboardList },
    { id: 'development', label: 'Player Development', icon: TrendingUp },
    { id: 'badges', label: 'Badge Collection', icon: Award },
    { id: 'animations', label: 'Animation Store', icon: Sparkles },
    { id: 'recruiting', label: 'Recruiting & Ranks', icon: Compass },
    { id: 'summer', label: 'Summer Offseason', icon: Sun },
    { id: 'news', label: 'Media & News', icon: Newspaper },
    { id: 'draft', label: 'Draft Projection', icon: Trophy },
    ...(isSeniorClass || activePlayer.careerStage !== 'High School'
      ? [{ id: 'posths', label: 'Post-HS Career', icon: GraduationCap }]
      : []),
    { id: 'stats', label: 'Career Stats & Ledger', icon: BarChart3 },
    { id: 'players', label: 'Save Slots', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-neutral-800 bg-neutral-900/95 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold">
              MP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">MyPLAYER Evolution</h1>
                <span className="text-[11px] px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                  {activePlayer.careerStage} • {activePlayer.currentClassLabel}
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                {activePlayer.name} #{activePlayer.jersey} • {activePlayer.position} • {activePlayer.archetype} •{' '}
                <span className="text-blue-400 font-semibold">{activePlayer.currentOverall} OVR</span> (Pot {activePlayer.potentialRating} / {tierInfo.name})
              </p>
            </div>
          </div>

          {/* Wallets + Save Switcher + New Career */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs">
              <span className="text-blue-400 font-semibold">AP: {activePlayer.wallet.ap}</span>
              {activePlayer.wallet.apDebt > 0 && (
                <span className="text-rose-400">(Debt -{activePlayer.wallet.apDebt})</span>
              )}
              <span className="text-neutral-600">|</span>
              <span className="text-amber-400 font-semibold">BP: {activePlayer.wallet.bp}</span>
              {activePlayer.wallet.bpDebt > 0 && (
                <span className="text-rose-400">(Debt -{activePlayer.wallet.bpDebt})</span>
              )}
              <span className="text-neutral-600">|</span>
              <span className="text-emerald-400 font-semibold">ANP: {activePlayer.wallet.anp}</span>
              {activePlayer.wallet.anpDebt > 0 && (
                <span className="text-rose-400">(Debt -{activePlayer.wallet.anpDebt})</span>
              )}
            </div>

            <select
              aria-label="Active Player Save Slot"
              value={activePlayer.id}
              onChange={(e) => setStore((prev) => ({ ...prev, activePlayerId: e.target.value }))}
              className="bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-xs text-neutral-200"
            >
              {store.players.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.name} ({pl.currentOverall} OVR • {pl.currentClassLabel})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setOnboardingStep(1);
                setShowOnboarding(true);
              }}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              New Career
            </button>
          </div>
        </div>

        {/* Navigation Strip */}
        <nav className="max-w-[1440px] mx-auto px-4 pb-2 flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Status Toast */}
      {statusBanner && (
        <div className="bg-blue-950/70 border-b border-blue-500/40 text-blue-200 text-xs px-4 py-2 text-center">
          {statusBanner}
        </div>
      )}

      {/* Multi-Step Career Onboarding Modal */}
      {showOnboarding && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-700 rounded-xl max-w-2xl w-full p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div>
                <h2 className="text-lg font-bold text-white">New Player & High School Career Setup</h2>
                <p className="text-xs text-neutral-400">Step {onboardingStep} of 4 — Configure identity, starting point, high school & season</p>
              </div>
              <button
                type="button"
                onClick={() => setShowOnboarding(false)}
                className="text-xs text-neutral-400 hover:text-white px-2 py-1 rounded bg-neutral-800"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateCareer} className="space-y-4">
              {onboardingStep === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">Full Name</label>
                    <input
                      required
                      value={obForm.name}
                      onChange={(e) => setObForm({ ...obForm, name: e.target.value })}
                      placeholder="e.g., Jordan Vance"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Position</label>
                    <select
                      value={obForm.position}
                      onChange={(e) => setObForm({ ...obForm, position: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    >
                      {['PG', 'SG', 'SF', 'PF', 'C'].map((pos) => (
                        <option key={pos} value={pos}>{pos}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Height</label>
                    <input
                      value={obForm.height}
                      onChange={(e) => setObForm({ ...obForm, height: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Weight (lbs)</label>
                    <input
                      type="number"
                      value={obForm.weight}
                      onChange={(e) => setObForm({ ...obForm, weight: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Archetype</label>
                    <select
                      value={obForm.archetype}
                      onChange={(e) => setObForm({ ...obForm, archetype: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    >
                      {Object.keys(ARCHETYPES).map((arch) => (
                        <option key={arch} value={arch}>{arch}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Dominant Hand</label>
                    <select
                      value={obForm.dominantHand}
                      onChange={(e) => setObForm({ ...obForm, dominantHand: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    >
                      <option value="Right">Right</option>
                      <option value="Left">Left</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Jersey Number</label>
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={obForm.jersey}
                      onChange={(e) => setObForm({ ...obForm, jersey: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Playstyle Notes</label>
                    <input
                      value={obForm.playstyle}
                      onChange={(e) => setObForm({ ...obForm, playstyle: e.target.value })}
                      placeholder={ARCHETYPES[obForm.archetype]?.playstyle}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Starting Overall (55–90)</label>
                    <input
                      type="number"
                      min={55}
                      max={90}
                      value={obForm.startingOverall}
                      onChange={(e) => setObForm({ ...obForm, startingOverall: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Potential Rating (60–99)</label>
                    <input
                      type="number"
                      min={60}
                      max={99}
                      value={obForm.potentialRating}
                      onChange={(e) => setObForm({ ...obForm, potentialRating: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>
              )}

              {onboardingStep === 2 && (
                <div className="space-y-3 text-xs">
                  <p className="text-neutral-300">Select when your player&apos;s basketball story begins:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {STARTING_POINTS.map((sp) => {
                      const selected = obForm.startingPointId === sp.id;
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => setObForm({ ...obForm, startingPointId: sp.id, seasonLabel: `${sp.grade} Season` })}
                          className={`text-left p-3 rounded-lg border transition ${
                            selected
                              ? 'bg-blue-600/20 border-blue-500 text-white'
                              : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                          }`}
                        >
                          <div className="font-semibold">{sp.label}</div>
                          <div className="text-[11px] text-neutral-400 mt-0.5">{sp.grade}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {onboardingStep === 3 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">High School Name</label>
                    <input
                      required
                      value={obForm.highSchoolName}
                      onChange={(e) => setObForm({ ...obForm, highSchoolName: e.target.value })}
                      placeholder="e.g., Oak Ridge Prep"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">City & State</label>
                    <input
                      required
                      value={obForm.schoolCityState}
                      onChange={(e) => setObForm({ ...obForm, schoolCityState: e.target.value })}
                      placeholder="e.g., Detroit, MI"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Graduating Class Year</label>
                    <input
                      type="number"
                      value={obForm.graduatingClass}
                      onChange={(e) => setObForm({ ...obForm, graduatingClass: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Dream College (Optional)</label>
                    <input
                      value={obForm.dreamCollege}
                      onChange={(e) => setObForm({ ...obForm, dreamCollege: e.target.value })}
                      placeholder="e.g., Michigan State, Duke"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Initial Recruiting Status</label>
                    <select
                      value={obForm.recruitingStatus}
                      onChange={(e) => {
                        const val = e.target.value;
                        const starMap = { Unranked: 0, '3-star prospect': 3, '4-star prospect': 4, '5-star prospect': 5 };
                        setObForm({ ...obForm, recruitingStatus: val, starRating: starMap[val] ?? 0 });
                      }}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    >
                      {RECRUITING_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">National / State Rank (Optional)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Nat #"
                        value={obForm.nationalRank}
                        onChange={(e) => setObForm({ ...obForm, nationalRank: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-2 text-white"
                      />
                      <input
                        type="number"
                        placeholder="State #"
                        value={obForm.stateRank}
                        onChange={(e) => setObForm({ ...obForm, stateRank: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-2 text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {onboardingStep === 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">Season Label</label>
                    <input
                      value={obForm.seasonLabel}
                      onChange={(e) => setObForm({ ...obForm, seasonLabel: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Team Name</label>
                    <input
                      value={obForm.teamName}
                      onChange={(e) => setObForm({ ...obForm, teamName: e.target.value })}
                      placeholder={obForm.highSchoolName ? `${obForm.highSchoolName} Varsity` : 'Varsity Team'}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">League / Conference / Division</label>
                    <input
                      value={obForm.conferenceLeague}
                      onChange={(e) => setObForm({ ...obForm, conferenceLeague: e.target.value })}
                      placeholder="e.g., Metro League Division 1"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Scheduled Games Count</label>
                    <input
                      type="number"
                      min={0}
                      value={obForm.scheduledGamesCount}
                      onChange={(e) => setObForm({ ...obForm, scheduledGamesCount: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Season Start Date</label>
                    <input
                      type="date"
                      value={obForm.seasonStartDate}
                      onChange={(e) => setObForm({ ...obForm, seasonStartDate: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Season End Date (Optional)</label>
                    <input
                      type="date"
                      value={obForm.seasonEndDate}
                      onChange={(e) => setObForm({ ...obForm, seasonEndDate: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  disabled={onboardingStep === 1}
                  onClick={() => setOnboardingStep((s) => Math.max(1, s - 1))}
                  className="px-4 py-2 rounded-lg bg-neutral-800 text-xs text-neutral-200 disabled:opacity-40"
                >
                  Previous
                </button>
                {onboardingStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => setOnboardingStep((s) => Math.min(4, s + 1))}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
                  >
                    Next Step <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Launch Career
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-[1440px] w-full mx-auto px-4 py-6 flex-1 space-y-6">
        {/* 1. DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Identity & Career Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                <div className="text-xs text-neutral-400">Player Identity</div>
                <div className="text-lg font-bold text-white mt-1">{activePlayer.name}</div>
                <div className="text-xs text-neutral-300 mt-1">
                  {activePlayer.position} • {activePlayer.height}, {activePlayer.weight} lbs • {activePlayer.dominantHand}-Handed
                </div>
                <div className="text-xs text-blue-400 mt-1">
                  {activePlayer.highSchoolName} ({activePlayer.schoolCityState})
                </div>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                <div className="text-xs text-neutral-400">Career & Season Status</div>
                <div className="text-lg font-bold text-white mt-1">{activePlayer.careerStage}</div>
                <div className="text-xs text-neutral-300 mt-1">
                  {activeSeason?.teamName} • {activeSeason?.label}
                </div>
                <div className="text-xs text-neutral-400 mt-1">
                  Class of {activePlayer.graduatingClass} • Phase: {activePlayer.currentPhase}
                </div>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                <div className="text-xs text-neutral-400">Recruiting Standing</div>
                <div className="text-lg font-bold text-amber-400 mt-1">
                  {activePlayer.starRating > 0 ? `${activePlayer.starRating}★ ` : ''}
                  {activePlayer.recruitingStatus}
                </div>
                <div className="text-xs text-neutral-300 mt-1">
                  Nat #{activePlayer.nationalRank || '—'} • State #{activePlayer.stateRank || '—'} • Pos #{activePlayer.positionRank || '—'}
                </div>
                <div className="text-xs text-neutral-400 mt-1">
                  Offers: {activePlayer.offers.filter((o) => o.status === 'Offered').length} • Dream: {activePlayer.dreamCollege || 'Open'}
                </div>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                <div className="text-xs text-neutral-400">Draft Projection & Averages</div>
                <div className="text-lg font-bold text-emerald-400 mt-1">{draftProjection?.label}</div>
                <div className="text-xs text-neutral-300 mt-1">
                  Career: {careerAverages.ppg.toFixed(1)} PPG / {careerAverages.rpg.toFixed(1)} RPG / {careerAverages.apg.toFixed(1)} APG
                </div>
                <div className="text-xs text-neutral-400 mt-1">
                  Season GPR Avg: {seasonAverages.gpr.toFixed(1)} ({activePlayer.games.length} GP)
                </div>
              </div>
            </div>

            {/* Schedule Progress & Quick Actions */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-white">
                  Current Season Schedule Progress ({activeSeason?.label})
                </div>
                <div className="text-xs text-neutral-400">
                  Completed: <span className="text-emerald-400 font-semibold">{scheduleStats.completed}</span> • Remaining:{' '}
                  <span className="text-blue-400 font-semibold">{scheduleStats.remaining}</span> • Planned Total:{' '}
                  <span className="text-neutral-200">{scheduleStats.total}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('schedule')}
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs text-white"
                >
                  Manage Schedule
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('tracker')}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
                >
                  Log Box Score
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('development')}
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs text-white"
                >
                  Upgrade Attributes
                </button>
              </div>
            </div>

            {/* Recent Performances & Chronological Career Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-blue-400" /> Recent Game Performances
                </h3>
                {activePlayer.games.length === 0 ? (
                  <p className="text-xs text-neutral-400">No games logged yet. Head to Game Tracker or Season Schedule to log your first box score.</p>
                ) : (
                  <div className="space-y-2">
                    {activePlayer.games.slice(0, 6).map((g) => (
                      <div
                        key={g.id}
                        className="bg-neutral-950 border border-neutral-800/90 rounded-lg p-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-white">
                            {g.result} vs {g.opponent}{' '}
                            <span className="text-neutral-500 font-normal">({g.date} • {g.contextType})</span>
                          </div>
                          <div className="text-neutral-300 mt-0.5">
                            {g.points} PTS • {g.reb} REB • {g.ast} AST • {g.stl} STL • {g.blk} BLK ({g.fgPct}% FG)
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-blue-400 font-bold">GPR {g.gpr}</div>
                          <div className="text-[11px] text-neutral-400">
                            +{g.rewards.ap} AP / +{g.rewards.bp} BP / +{g.rewards.anp} ANP
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" /> Career Timeline
                </h3>
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                  {activePlayer.timeline.map((ev) => (
                    <div key={ev.id} className="border-l-2 border-blue-500 pl-3 py-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">{ev.title}</span>
                        <span className="text-[11px] text-neutral-400">{ev.date} • {ev.category}</span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5">{ev.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. SEASON & SCHEDULE MANAGEMENT + END OF SEASON */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-white">Add Scheduled Game</h3>
                <form onSubmit={handleAddScheduledGame} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">Opponent Name</label>
                    <input
                      required
                      value={schedForm.opponent}
                      onChange={(e) => setSchedForm({ ...schedForm, opponent: e.target.value })}
                      placeholder="e.g., Central Catholic"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-neutral-400 mb-1">Game Date</label>
                      <input
                        type="date"
                        value={schedForm.date}
                        onChange={(e) => setSchedForm({ ...schedForm, date: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">Home / Away</label>
                      <select
                        value={schedForm.homeAway}
                        onChange={(e) => setSchedForm({ ...schedForm, homeAway: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                      >
                        <option value="Home">Home</option>
                        <option value="Away">Away</option>
                        <option value="Neutral">Neutral</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-neutral-400 mb-1">Location (Optional)</label>
                      <input
                        value={schedForm.location}
                        onChange={(e) => setSchedForm({ ...schedForm, location: e.target.value })}
                        placeholder="Arena / Gym"
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">Game Status</label>
                      <select
                        value={schedForm.status}
                        onChange={(e) => setSchedForm({ ...schedForm, status: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                      >
                        {['Upcoming', 'Completed', 'Postponed', 'Cancelled'].map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-lg"
                  >
                    <Plus className="w-4 h-4" /> Add to Schedule
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {activeSeason?.label} — {activeSeason?.teamName}
                    </h3>
                    <p className="text-xs text-neutral-400">
                      {activeSeason?.conferenceLeague} • Completed: {scheduleStats.completed} • Remaining: {scheduleStats.remaining} • Target Games: {scheduleStats.total}
                    </p>
                  </div>
                </div>

                {activePlayer.scheduledGames.length === 0 ? (
                  <p className="text-xs text-neutral-400 py-6 text-center">No scheduled games entered yet.</p>
                ) : (
                  <div className="space-y-2">
                    {activePlayer.scheduledGames.map((sg) => (
                      <div
                        key={sg.id}
                        className="bg-neutral-950 border border-neutral-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-white">
                            {sg.date} — {sg.homeAway === 'Away' ? '@' : 'vs'} {sg.opponent}{' '}
                            <span className="ml-2 px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 text-[11px]">
                              {sg.status}
                            </span>
                          </div>
                          {sg.location && <div className="text-[11px] text-neutral-500 mt-0.5">Location: {sg.location}</div>}
                          {sg.scouting?.starName && (
                            <div className="text-[11px] text-amber-300 mt-1">
                              Scouted Star: {sg.scouting.starName} ({sg.scouting.position}) • {sg.scouting.ppg || '—'} PPG • {sg.scouting.recruitingStatus}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openScoutingFor(sg)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200"
                          >
                            <Eye className="w-3.5 h-3.5 text-amber-400" />
                            {sg.scouting ? 'Edit Scout' : 'Scout Opponent'}
                          </button>
                          <select
                            aria-label="Game Status"
                            value={sg.status}
                            onChange={(e) => handleUpdateScheduledStatus(sg.id, e.target.value)}
                            className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-neutral-200"
                          >
                            {['Upcoming', 'Completed', 'Postponed', 'Cancelled'].map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                          {sg.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => startGameFromSchedule(sg)}
                              className="px-2.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium"
                            >
                              Play / Log Game
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Opponent Scouting Editor Drawer/Card */}
            {scoutingTargetId && (
              <div className="bg-neutral-900 border border-amber-500/40 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-amber-300">
                    Optional Pre-Game Opponent Scouting (Leave blank or skip if unknown)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setScoutingTargetId(null)}
                    className="text-xs text-neutral-400 hover:text-white"
                  >
                    Skip / Cancel
                  </button>
                </div>
                <form onSubmit={saveScouting} className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">Top Opponent Player</label>
                    <input
                      value={scoutForm.starName}
                      onChange={(e) => setScoutForm({ ...scoutForm, starName: e.target.value })}
                      placeholder="Optional"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Position</label>
                    <select
                      value={scoutForm.position}
                      onChange={(e) => setScoutForm({ ...scoutForm, position: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white"
                    >
                      {['PG', 'SG', 'SF', 'PF', 'C'].map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Est. Overall (Optional)</label>
                    <input
                      value={scoutForm.overall}
                      onChange={(e) => setScoutForm({ ...scoutForm, overall: e.target.value })}
                      placeholder="e.g., 78"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Recruiting Status</label>
                    <select
                      value={scoutForm.recruitingStatus}
                      onChange={(e) => setScoutForm({ ...scoutForm, recruitingStatus: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white"
                    >
                      {RECRUITING_STATUSES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">PPG</label>
                    <input value={scoutForm.ppg} onChange={(e) => setScoutForm({ ...scoutForm, ppg: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">RPG</label>
                    <input value={scoutForm.rpg} onChange={(e) => setScoutForm({ ...scoutForm, rpg: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">APG</label>
                    <input value={scoutForm.apg} onChange={(e) => setScoutForm({ ...scoutForm, apg: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">FG% / 3P% / FT%</label>
                    <div className="grid grid-cols-3 gap-1">
                      <input placeholder="FG" value={scoutForm.fgPct} onChange={(e) => setScoutForm({ ...scoutForm, fgPct: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-1.5 py-1.5 text-white" />
                      <input placeholder="3P" value={scoutForm.tpPct} onChange={(e) => setScoutForm({ ...scoutForm, tpPct: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-1.5 py-1.5 text-white" />
                      <input placeholder="FT" value={scoutForm.ftPct} onChange={(e) => setScoutForm({ ...scoutForm, ftPct: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-1.5 py-1.5 text-white" />
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-4">
                    <label className="block text-neutral-400 mb-1">Scouting Report (Playstyle, Strengths, Weaknesses)</label>
                    <input
                      value={scoutForm.report}
                      onChange={(e) => setScoutForm({ ...scoutForm, report: e.target.value })}
                      placeholder="e.g., Athletic slasher, strong perimeter defender, streaky outside shot"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-4 flex justify-end gap-2">
                    <button type="submit" className="px-4 py-1.5 rounded-lg bg-amber-500 text-neutral-950 font-semibold">
                      Save Scouting Notes
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* End of Season Questionnaire */}
            {!activeSeason?.completed && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-white">End-of-Season & Playoff Questionnaire</h3>
                <p className="text-xs text-neutral-400">
                  Complete when your regular-season schedule wraps up to record playoff format/results, honors, and advance to the next phase.
                </p>
                <form onSubmit={handleCompleteSeason} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1">Made Playoffs?</label>
                    <select
                      value={eosForm.madePlayoffs}
                      onChange={(e) => setEosForm({ ...eosForm, madePlayoffs: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Playoff Format (Custom)</label>
                    <input
                      value={eosForm.playoffFormat}
                      onChange={(e) => setEosForm({ ...eosForm, playoffFormat: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1">Final Regular-Season Record</label>
                    <input
                      value={eosForm.finalRecord}
                      onChange={(e) => setEosForm({ ...eosForm, finalRecord: e.target.value })}
                      placeholder="e.g., 21-5"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  {eosForm.madePlayoffs === 'Yes' && (
                    <>
                      <div>
                        <label className="block text-neutral-400 mb-1">Playoff Rounds Advanced</label>
                        <input
                          type="number"
                          min={0}
                          value={eosForm.roundsAdvanced}
                          onChange={(e) => setEosForm({ ...eosForm, roundsAdvanced: e.target.value })}
                          className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-neutral-400 mb-1">Won Championship?</label>
                        <select
                          value={eosForm.wonChampionship}
                          onChange={(e) => setEosForm({ ...eosForm, wonChampionship: e.target.value })}
                          className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                        >
                          <option value="No">No</option>
                          <option value="Yes">Yes</option>
                        </select>
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block text-neutral-400 mb-1">All-Conference / All-State</label>
                    <input
                      value={eosForm.allTeamSelection}
                      onChange={(e) => setEosForm({ ...eosForm, allTeamSelection: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-neutral-400 mb-1">Individual Awards (Optional)</label>
                    <input
                      value={eosForm.individualAwards}
                      onChange={(e) => setEosForm({ ...eosForm, individualAwards: e.target.value })}
                      placeholder="e.g., Conference Co-MVP, All-Tournament"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                    >
                      Finalize Season
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* 3. GAME TRACKER */}
        {activeTab === 'tracker' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleSaveGame}
              className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  {editingGameId ? 'Edit Recorded Game (Auditable Adjustment)' : 'Log Box Score & Evaluate Performance'}
                </h3>
                {editingGameId && (
                  <button
                    type="button"
                    onClick={() => setEditingGameId(null)}
                    className="text-neutral-400 hover:text-white"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-neutral-400 mb-1">Game Date</label>
                  <input type="date" value={gameForm.date} onChange={(e) => setGameForm({ ...gameForm, date: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Opponent</label>
                  <input required value={gameForm.opponent} onChange={(e) => setGameForm({ ...gameForm, opponent: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Team</label>
                  <input value={gameForm.team} onChange={(e) => setGameForm({ ...gameForm, team: e.target.value })} placeholder={activeSeason?.teamName} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Result</label>
                  <select value={gameForm.result} onChange={(e) => setGameForm({ ...gameForm, result: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white">
                    <option value="W">Win (W)</option>
                    <option value="L">Loss (L)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Quarter Length (min)</label>
                  <input type="number" min={1} max={12} value={gameForm.quarter_minutes} onChange={(e) => setGameForm({ ...gameForm, quarter_minutes: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Minutes Played</label>
                  <input type="number" step="0.5" min={0} value={gameForm.minutes_played} onChange={(e) => setGameForm({ ...gameForm, minutes_played: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Points</label>
                  <input type="number" min={0} value={gameForm.points} onChange={(e) => setGameForm({ ...gameForm, points: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Assists</label>
                  <input type="number" min={0} value={gameForm.ast} onChange={(e) => setGameForm({ ...gameForm, ast: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">FGM / FGA</label>
                  <div className="grid grid-cols-2 gap-1">
                    <input type="number" min={0} value={gameForm.fgm} onChange={(e) => setGameForm({ ...gameForm, fgm: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                    <input type="number" min={0} value={gameForm.fga} onChange={(e) => setGameForm({ ...gameForm, fga: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">3PM / 3PA</label>
                  <div className="grid grid-cols-2 gap-1">
                    <input type="number" min={0} value={gameForm.tpm} onChange={(e) => setGameForm({ ...gameForm, tpm: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                    <input type="number" min={0} value={gameForm.tpa} onChange={(e) => setGameForm({ ...gameForm, tpa: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">FTM / FTA</label>
                  <div className="grid grid-cols-2 gap-1">
                    <input type="number" min={0} value={gameForm.ftm} onChange={(e) => setGameForm({ ...gameForm, ftm: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                    <input type="number" min={0} value={gameForm.fta} onChange={(e) => setGameForm({ ...gameForm, fta: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">OREB / DREB</label>
                  <div className="grid grid-cols-2 gap-1">
                    <input type="number" min={0} value={gameForm.oreb} onChange={(e) => setGameForm({ ...gameForm, oreb: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                    <input type="number" min={0} value={gameForm.dreb} onChange={(e) => setGameForm({ ...gameForm, dreb: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Steals</label>
                  <input type="number" min={0} value={gameForm.stl} onChange={(e) => setGameForm({ ...gameForm, stl: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Blocks</label>
                  <input type="number" min={0} value={gameForm.blk} onChange={(e) => setGameForm({ ...gameForm, blk: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Turnovers</label>
                  <input type="number" min={0} value={gameForm.tov} onChange={(e) => setGameForm({ ...gameForm, tov: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Fouls</label>
                  <input type="number" min={0} value={gameForm.pf} onChange={(e) => setGameForm({ ...gameForm, pf: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
              </div>

              <button type="submit" className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold">
                <Save className="w-4 h-4" /> {editingGameId ? 'Update Game & Reconcile' : 'Record Game & Award Currencies'}
              </button>
            </form>

            {/* Game History */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">Recorded Games ({activePlayer.games.length})</h3>
              <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                {activePlayer.games.map((gm) => (
                  <div key={gm.id} className="bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">
                        {gm.result} vs {gm.opponent} ({gm.date})
                      </span>
                      <span className="text-blue-400 font-semibold">GPR {gm.gpr}</span>
                    </div>
                    <div className="text-neutral-300">
                      {gm.points} PTS, {gm.reb} REB, {gm.ast} AST, {gm.stl} STL, {gm.blk} BLK • FG {gm.fgPct}% / 3P {gm.tpPct}%
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      Rewards: +{gm.rewards.ap} AP, +{gm.rewards.bp} BP, +{gm.rewards.anp} ANP
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button type="button" onClick={() => handleEditGame(gm)} className="flex items-center gap-1 text-blue-400 hover:underline">
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button type="button" onClick={() => handleDeleteGame(gm)} className="flex items-center gap-1 text-rose-400 hover:underline">
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. PLAYER ATTRIBUTE DEVELOPMENT */}
        {activeTab === 'development' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ATTRIBUTE_GROUPS.map((grp) => (
                <div key={grp.category} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
                  <h3 className="text-sm font-bold text-white border-b border-neutral-800 pb-2">{grp.category}</h3>
                  <div className="space-y-2.5">
                    {grp.items.map((item) => {
                      const attr = activePlayer.attributes[item.key];
                      const cost = getUpgradeCost(attr.current);
                      const capped = attr.current >= attr.cap;
                      return (
                        <div key={item.key} className="bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-semibold text-white">{attr.label}</span>
                              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400">
                                {attr.role}
                              </span>
                            </div>
                            <span className="font-bold text-blue-400">
                              {attr.current} <span className="text-neutral-500 font-normal">/ Cap {attr.cap}</span>
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden my-1.5">
                            <div
                              className="h-full bg-blue-500"
                              style={{ width: `${Math.min(100, ((attr.current - 25) / 74) * 100)}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-neutral-400">
                              {capped ? 'At Potential Cap' : `Next +1: ${cost} AP`}
                            </span>
                            <button
                              type="button"
                              disabled={capped || !cost || activePlayer.wallet.ap < cost}
                              onClick={() => handleUpgradeAttribute(item.key)}
                              className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-medium"
                            >
                              +1 Upgrade
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. BADGE COLLECTION */}
        {activeTab === 'badges' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {BADGE_CATALOG.map((b) => {
              const st = activePlayer.badges[b.id] || { tier: 'None', progress: 0 };
              const idx = BADGE_TIERS.indexOf(st.tier);
              const nextTier = idx < BADGE_TIERS.length - 1 ? BADGE_TIERS[idx + 1] : null;
              const cost = nextTier ? BADGE_TIER_COSTS[nextTier] : null;
              const attrVal = activePlayer.attributes[b.attrKey]?.current || 0;
              return (
                <div key={b.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{b.name}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
                      {st.tier}
                    </span>
                  </div>
                  <div className="text-neutral-400">
                    Category: {b.category} • Key Attr: {b.attrKey.replace('_', ' ')} ({attrVal})
                  </div>
                  <div className="text-neutral-300">
                    Benchmark target: {b.threshold} {b.targetStat.toUpperCase()}
                  </div>
                  {nextTier ? (
                    <button
                      type="button"
                      onClick={() => handleUpgradeBadge(b)}
                      className="mt-2 w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold"
                    >
                      Upgrade to {nextTier} ({cost} BP)
                    </button>
                  ) : (
                    <div className="text-emerald-400 font-semibold pt-1">Max Tier Achieved (Hall of Fame)</div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 6. ANIMATION STORE */}
        {activeTab === 'animations' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {ANIMATION_CATALOG.map((anim) => {
              const owned = activePlayer.ownedAnimations.includes(anim.id);
              const equipped = activePlayer.equippedAnimations[anim.category] === anim.id;
              const reqVal = activePlayer.attributes[anim.reqAttr]?.current || 0;
              return (
                <div key={anim.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{anim.name}</span>
                    <span className="text-emerald-400 font-semibold">{owned ? 'Owned' : `${anim.price} ANP`}</span>
                  </div>
                  <div className="text-neutral-400">Category: {anim.category}</div>
                  <div className="text-neutral-300">
                    Req: {anim.reqAttr.replace('_', ' ')} {anim.reqMin}+ (You: {reqVal})
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBuyOrEquipAnimation(anim)}
                    className={`mt-2 w-full py-1.5 rounded-lg font-semibold ${
                      equipped
                        ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                        : owned
                        ? 'bg-neutral-800 hover:bg-neutral-700 text-white'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {equipped ? 'Equipped' : owned ? 'Equip (Free)' : `Buy (${anim.price} ANP)`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* 7. RECRUITING & RANKINGS */}
        {activeTab === 'recruiting' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
            <div className="space-y-4">
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-bold text-white">Prospect Profile & Rankings</h3>
                <div className="text-amber-400 font-bold text-base">
                  {activePlayer.starRating > 0 ? `${activePlayer.starRating}★ ` : ''}
                  {activePlayer.recruitingStatus}
                </div>
                <div className="text-neutral-300">National Rank: #{activePlayer.nationalRank || 'Unranked'}</div>
                <div className="text-neutral-300">State Rank: #{activePlayer.stateRank || 'Unranked'}</div>
                <div className="text-neutral-300">Position Rank: #{activePlayer.positionRank || 'Unranked'}</div>
                <div className="text-neutral-400">Dream School: {activePlayer.dreamCollege || 'None specified'}</div>
              </div>

              <form onSubmit={handleAddOffer} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-white">Log College Offer / Interest</h3>
                <input
                  required
                  placeholder="College Name"
                  value={offerForm.collegeName}
                  onChange={(e) => setOfferForm({ ...offerForm, collegeName: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="date"
                  value={offerForm.dateReceived}
                  onChange={(e) => setOfferForm({ ...offerForm, dateReceived: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
                <select
                  value={offerForm.scholarshipType}
                  onChange={(e) => setOfferForm({ ...offerForm, scholarshipType: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="Full Athletic Scholarship">Full Athletic Scholarship</option>
                  <option value="Partial / Walk-On Track">Partial / Walk-On Track</option>
                </select>
                <select
                  value={offerForm.interestLevel}
                  onChange={(e) => setOfferForm({ ...offerForm, interestLevel: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Early">Early</option>
                </select>
                <select
                  value={offerForm.status}
                  onChange={(e) => setOfferForm({ ...offerForm, status: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                >
                  {OFFER_STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold">
                  Save Recruiting Update
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-bold text-white">College Offers & Commitments ({activePlayer.offers.length})</h3>
                {activePlayer.offers.length === 0 ? (
                  <p className="text-neutral-400">No college offers recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {activePlayer.offers.map((off) => (
                      <div key={off.id} className="bg-neutral-950 border border-neutral-800 rounded-lg p-3 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-white">{off.collegeName}</div>
                          <div className="text-neutral-400">{off.scholarshipType} • Interest: {off.interestLevel} • {off.dateReceived}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded bg-blue-500/15 text-blue-300 font-semibold">{off.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-bold text-white">Explainable Ranking & Recruiting History</h3>
                {activePlayer.recruitingHistory.map((rh) => (
                  <div key={rh.id} className="bg-neutral-950 border border-neutral-800 rounded-lg p-3">
                    <div className="font-semibold text-white">
                      {rh.change} <span className="text-neutral-500 font-normal">({rh.date})</span>
                    </div>
                    <div className="text-neutral-400 mt-0.5">{rh.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. SUMMER DEVELOPMENT & ACTIVITIES */}
        {activeTab === 'summer' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            <form onSubmit={handleSaveSummerPlan} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">Summer Offseason Plan ({activePlayer.currentClassLabel})</h3>
              <p className="text-neutral-400">
                Circuit eligibility: {canDoSummerCircuits ? 'Eligible for summer circuits' : 'Not eligible for summer circuits (per current class rules)'}.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUMMER_ACTIVITIES.map((act) => {
                  const isCircuit = CIRCUIT_ACTIVITIES.has(act);
                  const disabled = isCircuit && !canDoSummerCircuits;
                  const checked = selectedSummerActivities.includes(act);
                  return (
                    <label
                      key={act}
                      className={`flex items-center gap-2 p-2 rounded-lg border ${
                        disabled
                          ? 'opacity-40 cursor-not-allowed bg-neutral-950 border-neutral-800'
                          : checked
                          ? 'bg-blue-600/20 border-blue-500 text-white cursor-pointer'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-300 cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={checked}
                        onChange={(e) => {
                          if (act === 'No basketball activities' && e.target.checked) {
                            setSelectedSummerActivities(['No basketball activities']);
                            return;
                          }
                          const filtered = selectedSummerActivities.filter((x) => x !== 'No basketball activities');
                          if (e.target.checked) setSelectedSummerActivities([...filtered, act]);
                          else setSelectedSummerActivities(filtered.filter((x) => x !== act));
                        }}
                      />
                      <span>{act}</span>
                    </label>
                  );
                })}
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Custom Activities & Offseason Notes</label>
                <input
                  value={summerNotes}
                  onChange={(e) => setSummerNotes(e.target.value)}
                  placeholder="Optional details about workouts, camps, or recovery"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold">
                Save Summer Plan
              </button>
            </form>

            <form onSubmit={handleLogSummerShowcaseGame} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">Log Circuit / Camp / Invitational Game</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-400 mb-1">Event / Circuit Name</label>
                  <input value={summerEventForm.eventName} onChange={(e) => setSummerEventForm({ ...summerEventForm, eventName: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Opponent</label>
                  <input value={summerEventForm.opponent} onChange={(e) => setSummerEventForm({ ...summerEventForm, opponent: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Points</label>
                  <input type="number" value={summerEventForm.points} onChange={(e) => setSummerEventForm({ ...summerEventForm, points: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Assists</label>
                  <input type="number" value={summerEventForm.ast} onChange={(e) => setSummerEventForm({ ...summerEventForm, ast: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">OREB / DREB</label>
                  <div className="grid grid-cols-2 gap-1">
                    <input type="number" value={summerEventForm.oreb} onChange={(e) => setSummerEventForm({ ...summerEventForm, oreb: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                    <input type="number" value={summerEventForm.dreb} onChange={(e) => setSummerEventForm({ ...summerEventForm, dreb: e.target.value })} className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1.5 text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Result</label>
                  <select value={summerEventForm.result} onChange={(e) => setSummerEventForm({ ...summerEventForm, result: e.target.value })} className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-white">
                    <option value="W">Win</option>
                    <option value="L">Loss</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold">
                Record Summer Performance
              </button>
            </form>
          </div>
        )}

        {/* 9. MEDIA & NEWS */}
        {activeTab === 'news' && (
          <div className="space-y-3 text-xs">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
              <h3 className="text-sm font-bold text-white">Simulated Basketball Media & Commentary</h3>
              <p className="text-neutral-400 mt-0.5">
                All coverage below is fictional simulation commentary generated strictly from recorded stats and career milestones—never real-world endorsements or fabricated statements from real individuals.
              </p>
            </div>
            {activePlayer.news.map((nw) => (
              <div key={nw.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-blue-400 font-semibold">
                    {nw.outlet} • <span className="text-neutral-400">{nw.tier}</span>
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                    {nw.fictional ? 'Fictional Simulation Story' : 'Recorded Note'} • {nw.date}
                  </span>
                </div>
                <div className="text-sm font-bold text-white">{nw.headline}</div>
                <p className="text-neutral-300 leading-relaxed">{nw.body}</p>
              </div>
            ))}
          </div>
        )}

        {/* 10. DRAFT PROJECTION */}
        {activeTab === 'draft' && draftProjection && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-4 text-xs">
            <div>
              <div className="text-neutral-400">Current Professional Outlook Projection</div>
              <div className="text-xl font-bold text-emerald-400 mt-1">{draftProjection.label}</div>
              <p className="text-neutral-400 mt-1">
                Projections are simulation estimates based on current development stage, ratings, production, and competition—not guarantees.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-3">
                <div className="font-semibold text-white mb-1">Scouting Strengths</div>
                <ul className="list-disc list-inside text-neutral-300 space-y-1">
                  {draftProjection.strengths.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
              <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-3">
                <div className="font-semibold text-white mb-1">Development Areas</div>
                <ul className="list-disc list-inside text-neutral-300 space-y-1">
                  {draftProjection.weaknesses.map((w) => <li key={w}>{w}</li>)}
                </ul>
              </div>
              <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-3">
                <div className="font-semibold text-white mb-1">Why This Projection</div>
                <ul className="list-disc list-inside text-neutral-300 space-y-1">
                  {draftProjection.reasons.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* 11. POST-HIGH-SCHOOL CAREER DECISION */}
        {activeTab === 'posths' && (
          <form onSubmit={handleSavePostHsDecision} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 max-w-2xl space-y-4 text-xs">
            <h3 className="text-base font-bold text-white">Your High School Career Is Over — What&apos;s Next?</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {['College Basketball', 'G League', 'Overseas Basketball'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPostHsPath(p)}
                  className={`p-3 rounded-lg border font-semibold ${
                    postHsPath === p ? 'bg-blue-600/25 border-blue-500 text-white' : 'bg-neutral-950 border-neutral-800 text-neutral-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-400 mb-1">
                  {postHsPath === 'College Basketball' ? 'College Committed To' : 'Team Name'}
                </label>
                <input
                  required
                  value={postHsDetails.institutionOrTeam}
                  onChange={(e) => setPostHsDetails({ ...postHsDetails, institutionOrTeam: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">
                  {postHsPath === 'College Basketball' ? 'Conference' : postHsPath === 'Overseas Basketball' ? 'Country' : 'League / Affiliate'}
                </label>
                <input
                  value={postHsDetails.conferenceOrCountry}
                  onChange={(e) => setPostHsDetails({ ...postHsDetails, conferenceOrCountry: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Expected Role</label>
                <input
                  value={postHsDetails.role}
                  onChange={(e) => setPostHsDetails({ ...postHsDetails, role: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">First-Season Expectations</label>
                <input
                  value={postHsDetails.expectations}
                  onChange={(e) => setPostHsDetails({ ...postHsDetails, expectations: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold">
              Confirm Career Path
            </button>
          </form>
        )}

        {/* 12. CAREER STATS & LEDGER */}
        {activeTab === 'stats' && (
          <div className="space-y-6 text-xs">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-white">Career vs. Season Averages</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
                <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
                  <div className="text-neutral-400">Career PPG</div>
                  <div className="text-base font-bold text-white">{careerAverages.ppg.toFixed(1)}</div>
                </div>
                <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
                  <div className="text-neutral-400">Career RPG</div>
                  <div className="text-base font-bold text-white">{careerAverages.rpg.toFixed(1)}</div>
                </div>
                <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
                  <div className="text-neutral-400">Career APG</div>
                  <div className="text-base font-bold text-white">{careerAverages.apg.toFixed(1)}</div>
                </div>
                <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
                  <div className="text-neutral-400">Career FG%</div>
                  <div className="text-base font-bold text-white">{careerAverages.fgPct.toFixed(1)}%</div>
                </div>
                <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
                  <div className="text-neutral-400">Avg GPR</div>
                  <div className="text-base font-bold text-blue-400">{careerAverages.gpr.toFixed(1)}</div>
                </div>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-white">Auditable Currency & Progression Ledger</h3>
              <div className="space-y-1.5 max-h-[360px] overflow-y-auto">
                {activePlayer.transactions.map((tx) => (
                  <div key={tx.id} className="bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-white">{tx.reason}</span>
                      <span className="text-neutral-500 ml-2">({tx.date})</span>
                    </div>
                    <div className="font-semibold">
                      <span className={tx.delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} {tx.currency}
                      </span>
                      {tx.debtDelta !== 0 && (
                        <span className="ml-2 text-amber-400">
                          (Debt {tx.debtDelta > 0 ? `+${tx.debtDelta}` : tx.debtDelta})
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 13. SAVE SLOTS */}
        {activeTab === 'players' && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-900 border border-neutral-800 rounded-xl p-4">
              <div>
                <h3 className="text-sm font-bold text-white">Independent Player Save Slots ({store.players.length})</h3>
                <p className="text-neutral-400">Export or restore JSON backups anytime.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium"
                >
                  <Download className="w-3.5 h-3.5" /> Export Backup JSON
                </button>
                <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-medium cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Restore Backup
                  <input type="file" accept="application/json" onChange={handleImportBackup} className="hidden" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {store.players.map((pl) => (
                <div key={pl.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{pl.name}</span>
                    <span className="text-blue-400 font-bold">{pl.currentOverall} OVR</span>
                  </div>
                  <div className="text-neutral-300">
                    {pl.position} • {pl.archetype} • {pl.currentClassLabel}
                  </div>
                  <div className="text-neutral-400">
                    {pl.highSchoolName} • Games: {pl.games.length}
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStore((prev) => ({ ...prev, activePlayerId: pl.id }));
                        setActiveTab('dashboard');
                      }}
                      className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium"
                    >
                      Load Slot
                    </button>
                    {store.players.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setStore((prev) => {
                            const remaining = prev.players.filter((x) => x.id !== pl.id);
                            return {
                              players: remaining,
                              activePlayerId: prev.activePlayerId === pl.id ? remaining[0].id : prev.activePlayerId,
                            };
                          });
                        }}
                        className="px-3 py-1.5 rounded bg-neutral-800 hover:bg-rose-950 text-rose-300"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 14. SETTINGS */}
        {activeTab === 'settings' && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 max-w-2xl space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white">Progression, Reward Caps & Summer Eligibility Rules</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-neutral-400 mb-1">Max AP / Game</label>
                <input
                  type="number"
                  value={activePlayer.rules.caps.ap}
                  onChange={(e) =>
                    updatePlayer(activePlayer.id, (pl) => ({
                      ...pl,
                      rules: { ...pl.rules, caps: { ...pl.rules.caps, ap: Number(e.target.value) || 150 } },
                    }))
                  }
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Max BP / Game</label>
                <input
                  type="number"
                  value={activePlayer.rules.caps.bp}
                  onChange={(e) =>
                    updatePlayer(activePlayer.id, (pl) => ({
                      ...pl,
                      rules: { ...pl.rules, caps: { ...pl.rules.caps, bp: Number(e.target.value) || 60 } },
                    }))
                  }
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Max ANP / Game</label>
                <input
                  type="number"
                  value={activePlayer.rules.caps.anp}
                  onChange={(e) =>
                    updatePlayer(activePlayer.id, (pl) => ({
                      ...pl,
                      rules: { ...pl.rules, caps: { ...pl.rules.caps, anp: Number(e.target.value) || 40 } },
                    }))
                  }
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <div className="text-neutral-300 font-semibold mb-2">Classes Eligible for Summer Circuits</div>
              <div className="flex flex-wrap gap-3">
                {['Freshman', 'Sophomore', 'Junior', 'Senior'].map((cls) => {
                  const active = activePlayer.rules.summerCircuitEligibleClasses.includes(cls);
                  return (
                    <label key={cls} className="flex items-center gap-1.5 bg-neutral-950 border border-neutral-800 px-3 py-1.5 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={(e) => {
                          updatePlayer(activePlayer.id, (pl) => {
                            const cur = pl.rules.summerCircuitEligibleClasses;
                            const next = e.target.checked ? [...cur, cls] : cur.filter((x) => x !== cls);
                            return { ...pl, rules: { ...pl.rules, summerCircuitEligibleClasses: next } };
                          });
                        }}
                      />
                      <span>{cls}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
