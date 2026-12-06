export const POTENTIAL_TIERS = [
  { name: 'Limited', min: 60, max: 74, ceiling: 85 },
  { name: 'Average', min: 75, max: 79, ceiling: 89 },
  { name: 'Good', min: 80, max: 84, ceiling: 93 },
  { name: 'Excellent', min: 85, max: 89, ceiling: 96 },
  { name: 'Elite', min: 90, max: 94, ceiling: 98 },
  { name: 'Generational', min: 95, max: 99, ceiling: 99 }
];

export const BADGE_COSTS = {
  Bronze: 100,
  Silver: 200,
  Gold: 350,
  'Hall of Fame': 550
};

export function getPotentialTier(potentialRating) {
  const clamped = Math.max(60, Math.min(99, Number(potentialRating) || 75));
  return (
    POTENTIAL_TIERS.find((t) => clamped >= t.min && clamped <= t.max) ||
    POTENTIAL_TIERS[1]
  );
}

export function getAttributeUpgradeCost(currentValue) {
  if (currentValue >= 25 && currentValue <= 59) return 10;
  if (currentValue >= 60 && currentValue <= 69) return 20;
  if (currentValue >= 70 && currentValue <= 79) return 35;
  if (currentValue >= 80 && currentValue <= 84) return 50;
  if (currentValue >= 85 && currentValue <= 89) return 75;
  if (currentValue >= 90 && currentValue <= 94) return 110;
  if (currentValue >= 95 && currentValue <= 98) return 160;
  return null;
}

export function computeGamePerformance(game, rules) {
  const weights = rules?.weights || {
    scoring: 0.25,
    efficiency: 0.2,
    playmaking: 0.15,
    defense: 0.15,
    rebounding: 0.1,
    winning: 0.15
  };
  const caps = rules?.caps || { ap: 150, bp: 60, anp: 40 };

  const availableMinutes = Math.max(1, (game.quarter_minutes || 12) * 4);
  const participationScore = Math.max(
    0,
    Math.min(100, Math.round(((game.minutes_played || 0) / availableMinutes) * 100))
  );
  const sampleFactor = Math.min(1, (game.minutes_played || 0) / Math.max(1, availableMinutes * 0.45));

  const fgPct = game.fga > 0 ? game.fgm / game.fga : 0;
  const tpPct = game.tpa > 0 ? game.tpm / game.tpa : 0;
  const ftPct = game.fta > 0 ? game.ftm / game.fta : 0;
  const reb = (game.oreb || 0) + (game.dreb || 0);
  const astTo = game.tov > 0 ? game.ast / game.tov : game.ast;

  const scoring = Math.min(100, Math.round(((game.points || 0) / 30) * 100 * sampleFactor));
  const efficiency = Math.min(
    100,
    Math.round(((fgPct * 0.5 + tpPct * 0.25 + ftPct * 0.25) * 140) * sampleFactor)
  );
  const playmaking = Math.min(
    100,
    Math.round((((game.ast || 0) * 10 + Math.min(4, astTo) * 5) - (game.tov || 0) * 6) * sampleFactor)
  );
  const defense = Math.min(
    100,
    Math.round((35 + ((game.stl || 0) + (game.blk || 0)) * 18 - (game.pf || 0) * 4) * sampleFactor)
  );
  const rebounding = Math.min(100, Math.round((reb / 12) * 100 * sampleFactor));
  const winning = game.won ? 100 : 25;

  const categoryScores = {
    scoring: Math.max(0, scoring),
    efficiency: Math.max(0, efficiency),
    playmaking: Math.max(0, playmaking),
    defense: Math.max(0, defense),
    rebounding: Math.max(0, rebounding),
    winning
  };

  const gpr = Number(
    (
      categoryScores.scoring * weights.scoring +
      categoryScores.efficiency * weights.efficiency +
      categoryScores.playmaking * weights.playmaking +
      categoryScores.defense * weights.defense +
      categoryScores.rebounding * weights.rebounding +
      categoryScores.winning * weights.winning
    ).toFixed(1)
  );

  const values = Object.values(categoryScores);
  const avgCategory = values.reduce((a, b) => a + b, 0) / values.length;
  const bestRelevant = Math.max(categoryScores.scoring, categoryScores.efficiency, categoryScores.playmaking);

  const ap = Math.min(caps.ap, Math.round(15 + 0.5 * gpr + 0.5 * avgCategory));
  const bp = Math.min(caps.bp, Math.round(5 + 0.2 * gpr + 0.3 * bestRelevant));
  const anp = Math.min(caps.anp, Math.round(5 + 0.15 * gpr + 0.2 * participationScore));

  return {
    fg_pct: Number((fgPct * 100).toFixed(1)),
    tp_pct: Number((tpPct * 100).toFixed(1)),
    ft_pct: Number((ftPct * 100).toFixed(1)),
    reb,
    ast_to_ratio: Number(astTo.toFixed(2)),
    gpr,
    category_scores: categoryScores,
    rewards: { ap, bp, anp },
    participation_score: participationScore
  };
}
