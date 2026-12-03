import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FALLBACK_MARKETS,
  LIQUIDITY_TIERS,
  computeVelocityRatio,
  classifyLiquidityTier,
  scoreLongTailBreakout,
  analyzeMarketSnapshot,
  exportAnalystBrief,
  exportCsv,
} from '../src/tail-radar.mjs';

describe('1. Velocity Ratio Math & Guards', () => {
  it('computes volume24h / marketCap accurately', () => {
    assert.equal(computeVelocityRatio(50_000_000, 200_000_000), 0.25);
    assert.ok(Math.abs(computeVelocityRatio(69_500_000, 168_000_000) - 0.413690476) < 1e-6);
  });

  it('returns 0 for zero, negative, or non-finite inputs', () => {
    assert.equal(computeVelocityRatio(10_000_000, 0), 0);
    assert.equal(computeVelocityRatio(0, 100_000_000), 0);
    assert.equal(computeVelocityRatio(-500, 100_000), 0);
    assert.equal(computeVelocityRatio(NaN, 100_000), 0);
    assert.equal(computeVelocityRatio(100_000, Infinity), 0);
  });
});

describe('2. Liquidity Tier Classification', () => {
  it('classifies DEEP, HEALTHY, THIN, and ILLIQUID tiers deterministically', () => {
    assert.equal(classifyLiquidityTier(30_000_000, 0.05), LIQUIDITY_TIERS.DEEP);
    assert.equal(classifyLiquidityTier(16_000_000, 0.12), LIQUIDITY_TIERS.DEEP);
    assert.equal(classifyLiquidityTier(5_000_000, 0.04), LIQUIDITY_TIERS.HEALTHY);
    assert.equal(classifyLiquidityTier(750_000, 0.02), LIQUIDITY_TIERS.THIN);
    assert.equal(classifyLiquidityTier(180_000, 0.01), LIQUIDITY_TIERS.ILLIQUID);
  });
});

describe('3. Long-Tail Breakout Score & Quadrant Ranking', () => {
  it('scores high-velocity $5M-$500M breakouts above crowded mega-caps', () => {
    const longTailGem = scoreLongTailBreakout({
      id: 'nosana',
      symbol: 'nos',
      name: 'Nosana',
      category: 'AI / DePIN',
      current_price: 3.42,
      market_cap: 168_000_000,
      total_volume: 69_500_000,
      price_change_percentage_24h: 18.4,
      price_change_percentage_7d_in_currency: 34.2,
    });

    const megaCap = scoreLongTailBreakout({
      id: 'solana',
      symbol: 'sol',
      name: 'Solana',
      category: 'Solana Eco',
      current_price: 196.4,
      market_cap: 93_400_000_000,
      total_volume: 4_820_000_000,
      price_change_percentage_24h: 3.4,
      price_change_percentage_7d_in_currency: 9.2,
    });

    assert.ok(longTailGem.breakoutScore > megaCap.breakoutScore);
    assert.ok(longTailGem.breakoutScore >= 75 && longTailGem.breakoutScore <= 100);
    assert.equal(longTailGem.isSweetSpot, true);
    assert.equal(longTailGem.quadrant, 'HIGH VELOCITY BREAKOUT');
    assert.equal(megaCap.isSweetSpot, false);
  });

  it('keeps fallback dataset rich with 20+ tokens and valid 0-100 scores', () => {
    assert.ok(FALLBACK_MARKETS.length >= 20);
    for (const coin of FALLBACK_MARKETS) {
      const scored = scoreLongTailBreakout(coin);
      assert.ok(scored.breakoutScore >= 0 && scored.breakoutScore <= 100);
      assert.ok(scored.velocityRatio >= 0);
    }
  });
});

describe('4. Snapshot Analysis, Filtering & Intelligence Exports', () => {
  it('filters by category and search while maintaining descending rank order', () => {
    const solanaView = analyzeMarketSnapshot(FALLBACK_MARKETS, { category: 'Solana Eco' });
    assert.ok(solanaView.items.length >= 8);
    assert.ok(
      solanaView.items.every((item) => item.category === 'Solana Eco' || item.tags.includes('Solana Eco')),
    );

    for (let i = 1; i < solanaView.items.length; i += 1) {
      assert.ok(solanaView.items[i - 1].breakoutScore >= solanaView.items[i].breakoutScore);
    }

    const searchView = analyzeMarketSnapshot(FALLBACK_MARKETS, { search: 'nosana' });
    assert.equal(searchView.items.length, 1);
    assert.equal(searchView.items[0].symbol, 'NOS');
  });

  it('computes rotation KPIs and exports valid Markdown Brief and CSV', () => {
    const analysis = analyzeMarketSnapshot(FALLBACK_MARKETS, { source: 'LIVE API' });
    assert.ok(analysis.kpis.trackedAssets >= 20);
    assert.ok(analysis.kpis.medianVelocityRatio > 0);
    assert.ok(analysis.kpis.solanaEcoAssetSharePct > 0);
    assert.ok(analysis.categoryRotation.length >= 4);

    const brief = exportAnalystBrief(analysis);
    assert.match(brief, /# TailPulse — CoinGecko Long-Tail Intelligence Brief/);
    assert.match(brief, /Narrative Velocity Rotation/);
    assert.match(brief, /Top Long-Tail Breakout Candidates/);
    assert.match(brief, /LIVE API/);

    const csv = exportCsv(analysis);
    const lines = csv.trim().split('\n');
    assert.equal(lines[0], 'rank,id,symbol,name,category,price_usd,market_cap_usd,volume_24h_usd,velocity_ratio,change_24h_pct,change_7d_pct,liquidity_tier,breakout_score,quadrant');
    assert.equal(lines.length, analysis.items.length + 1);
  });
});
