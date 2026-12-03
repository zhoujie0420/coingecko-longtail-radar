/**
 * TailPulse — CoinGecko Long-Tail Discovery & Velocity Radar
 * Pure zero-dependency ESM analytics engine shared by Node tests and browser UI.
 */

export const CATEGORIES = Object.freeze([
  'All Long-Tail',
  'Solana Eco',
  'AI / DePIN',
  'DeFi',
  'Gaming',
]);

export const LIQUIDITY_TIERS = Object.freeze({
  DEEP: 'DEEP',
  HEALTHY: 'HEALTHY',
  THIN: 'THIN',
  ILLIQUID: 'ILLIQUID',
});

export const SWEET_SPOT_MIN_MCAP = 5_000_000;
export const SWEET_SPOT_MAX_MCAP = 500_000_000;
export const LONG_TAIL_MAX_MCAP = 1_500_000_000;

/**
 * Known CoinGecko ID / symbol to narrative category mapping so live
 * `/api/v3/coins/markets` payloads classify cleanly alongside fallback data.
 */
const CATEGORY_MAP = new Map([
  // Solana Eco
  ['jupiter-exchange-solana', 'Solana Eco'],
  ['jup', 'Solana Eco'],
  ['jito-governance-token', 'Solana Eco'],
  ['jto', 'Solana Eco'],
  ['raydium', 'Solana Eco'],
  ['ray', 'Solana Eco'],
  ['orca', 'Solana Eco'],
  ['pyth-network', 'Solana Eco'],
  ['pyth', 'Solana Eco'],
  ['drift-protocol', 'Solana Eco'],
  ['drift', 'Solana Eco'],
  ['kamino', 'Solana Eco'],
  ['kmno', 'Solana Eco'],
  ['tensor', 'Solana Eco'],
  ['tnsr', 'Solana Eco'],
  ['marinade', 'Solana Eco'],
  ['mnde', 'Solana Eco'],
  ['parcl', 'Solana Eco'],
  ['prcl', 'Solana Eco'],
  ['bonk', 'Solana Eco'],
  ['dogwifcoin', 'Solana Eco'],
  ['wif', 'Solana Eco'],
  ['popcat', 'Solana Eco'],
  ['sanctum-2', 'Solana Eco'],
  ['cloud', 'Solana Eco'],
  ['wormhole', 'Solana Eco'],
  ['w', 'Solana Eco'],
  ['solana', 'Solana Eco'],
  ['sol', 'Solana Eco'],

  // AI / DePIN
  ['render-token', 'AI / DePIN'],
  ['render', 'AI / DePIN'],
  ['helium', 'AI / DePIN'],
  ['hnt', 'AI / DePIN'],
  ['helium-mobile', 'AI / DePIN'],
  ['mobile', 'AI / DePIN'],
  ['hivemapper', 'AI / DePIN'],
  ['honey', 'AI / DePIN'],
  ['nosana', 'AI / DePIN'],
  ['nos', 'AI / DePIN'],
  ['io', 'AI / DePIN'],
  ['io-net', 'AI / DePIN'],
  ['grass', 'AI / DePIN'],
  ['akash-network', 'AI / DePIN'],
  ['akt', 'AI / DePIN'],
  ['bittensor', 'AI / DePIN'],
  ['tao', 'AI / DePIN'],
  ['fetch-ai', 'AI / DePIN'],
  ['fet', 'AI / DePIN'],
  ['virtual-protocol', 'AI / DePIN'],
  ['virtual', 'AI / DePIN'],
  ['ai16z', 'AI / DePIN'],
  ['griffain', 'AI / DePIN'],
  ['shadow-token', 'AI / DePIN'],
  ['shdw', 'AI / DePIN'],

  // DeFi
  ['pendle', 'DeFi'],
  ['ethena', 'DeFi'],
  ['ena', 'DeFi'],
  ['morpho', 'DeFi'],
  ['aerodrome-finance', 'DeFi'],
  ['aero', 'DeFi'],
  ['hyperliquid', 'DeFi'],
  ['hype', 'DeFi'],
  ['euler', 'DeFi'],
  ['eul', 'DeFi'],
  ['curve-dao-token', 'DeFi'],
  ['crv', 'DeFi'],
  ['aave', 'DeFi'],
  ['uniswap', 'DeFi'],
  ['uni', 'DeFi'],
  ['lido-dao', 'DeFi'],
  ['ldo', 'DeFi'],
  ['fluid', 'DeFi'],
  ['instadapp', 'DeFi'],
  ['cow-protocol', 'DeFi'],
  ['cow', 'DeFi'],
  ['zeta', 'DeFi'],
  ['zex', 'DeFi'],

  // Gaming
  ['star-atlas', 'Gaming'],
  ['atlas', 'Gaming'],
  ['star-atlas-dao', 'Gaming'],
  ['polis', 'Gaming'],
  ['ronin', 'Gaming'],
  ['ron', 'Gaming'],
  ['immutable-x', 'Gaming'],
  ['imx', 'Gaming'],
  ['beam-2', 'Gaming'],
  ['beam', 'Gaming'],
  ['gala', 'Gaming'],
  ['stepn', 'Gaming'],
  ['gmt', 'Gaming'],
  ['aurory', 'Gaming'],
  ['aury', 'Gaming'],
  ['genopets', 'Gaming'],
  ['gene', 'Gaming'],
  ['pixels', 'Gaming'],
  ['pixel', 'Gaming'],
  ['ai-arena', 'Gaming'],
  ['nrn', 'Gaming'],
]);

/**
 * Curated realistic fallback dataset (26 tokens) spanning Solana Eco, AI / DePIN,
 * DeFi, Gaming, and large-cap contrast benchmarks so TailPulse operates cleanly
 * offline or when CoinGecko's public API rate-limits.
 */
export const FALLBACK_MARKETS = Object.freeze([
  {
    id: 'nosana',
    symbol: 'nos',
    name: 'Nosana',
    category: 'AI / DePIN',
    tags: ['AI / DePIN', 'Solana Eco', 'Compute'],
    current_price: 3.42,
    market_cap: 168_000_000,
    total_volume: 69_500_000,
    price_change_percentage_24h: 18.4,
    price_change_percentage_7d_in_currency: 34.2,
  },
  {
    id: 'kamino',
    symbol: 'kmno',
    name: 'Kamino Finance',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'DeFi', 'Lending'],
    current_price: 0.148,
    market_cap: 198_000_000,
    total_volume: 74_200_000,
    price_change_percentage_24h: 14.9,
    price_change_percentage_7d_in_currency: 26.8,
  },
  {
    id: 'drift-protocol',
    symbol: 'drift',
    name: 'Drift Protocol',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'DeFi', 'Perps'],
    current_price: 1.36,
    market_cap: 356_000_000,
    total_volume: 138_000_000,
    price_change_percentage_24h: 16.2,
    price_change_percentage_7d_in_currency: 28.5,
  },
  {
    id: 'io-net',
    symbol: 'io',
    name: 'io.net',
    category: 'AI / DePIN',
    tags: ['AI / DePIN', 'Solana Eco', 'GPU'],
    current_price: 2.18,
    market_cap: 284_000_000,
    total_volume: 98_600_000,
    price_change_percentage_24h: 11.7,
    price_change_percentage_7d_in_currency: 22.1,
  },
  {
    id: 'orca',
    symbol: 'orca',
    name: 'Orca',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'DeFi', 'DEX'],
    current_price: 4.12,
    market_cap: 218_000_000,
    total_volume: 67_400_000,
    price_change_percentage_24h: 12.8,
    price_change_percentage_7d_in_currency: 19.6,
  },
  {
    id: 'hivemapper',
    symbol: 'honey',
    name: 'Hivemapper',
    category: 'AI / DePIN',
    tags: ['AI / DePIN', 'Solana Eco', 'Mapping'],
    current_price: 0.089,
    market_cap: 112_000_000,
    total_volume: 28_900_000,
    price_change_percentage_24h: 9.8,
    price_change_percentage_7d_in_currency: 17.4,
  },
  {
    id: 'cow-protocol',
    symbol: 'cow',
    name: 'CoW Protocol',
    category: 'DeFi',
    tags: ['DeFi', 'MEV', 'Intents'],
    current_price: 0.64,
    market_cap: 189_000_000,
    total_volume: 58_400_000,
    price_change_percentage_24h: 13.1,
    price_change_percentage_7d_in_currency: 21.0,
  },
  {
    id: 'tensor',
    symbol: 'tnsr',
    name: 'Tensor',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'NFT', 'Infra'],
    current_price: 0.57,
    market_cap: 78_500_000,
    total_volume: 22_800_000,
    price_change_percentage_24h: 10.4,
    price_change_percentage_7d_in_currency: 15.8,
  },
  {
    id: 'parcl',
    symbol: 'prcl',
    name: 'Parcl',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'RWA', 'Perps'],
    current_price: 0.34,
    market_cap: 64_200_000,
    total_volume: 17_900_000,
    price_change_percentage_24h: 8.6,
    price_change_percentage_7d_in_currency: 12.2,
  },
  {
    id: 'grass',
    symbol: 'grass',
    name: 'Grass',
    category: 'AI / DePIN',
    tags: ['AI / DePIN', 'Solana Eco', 'Data'],
    current_price: 1.92,
    market_cap: 465_000_000,
    total_volume: 126_000_000,
    price_change_percentage_24h: 9.1,
    price_change_percentage_7d_in_currency: 16.5,
  },
  {
    id: 'euler',
    symbol: 'eul',
    name: 'Euler',
    category: 'DeFi',
    tags: ['DeFi', 'Lending', 'Modular'],
    current_price: 6.15,
    market_cap: 114_000_000,
    total_volume: 24_600_000,
    price_change_percentage_24h: 8.2,
    price_change_percentage_7d_in_currency: 14.9,
  },
  {
    id: 'fluid',
    symbol: 'fluid',
    name: 'Fluid',
    category: 'DeFi',
    tags: ['DeFi', 'Liquidity', 'DEX'],
    current_price: 7.45,
    market_cap: 292_000_000,
    total_volume: 61_500_000,
    price_change_percentage_24h: 7.9,
    price_change_percentage_7d_in_currency: 18.2,
  },
  {
    id: 'jito-governance-token',
    symbol: 'jto',
    name: 'Jito',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'LST', 'MEV'],
    current_price: 3.18,
    market_cap: 890_000_000,
    total_volume: 152_000_000,
    price_change_percentage_24h: 6.8,
    price_change_percentage_7d_in_currency: 14.1,
  },
  {
    id: 'raydium',
    symbol: 'ray',
    name: 'Raydium',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'DeFi', 'AMM'],
    current_price: 4.86,
    market_cap: 1_280_000_000,
    total_volume: 248_000_000,
    price_change_percentage_24h: 7.4,
    price_change_percentage_7d_in_currency: 19.3,
  },
  {
    id: 'aerodrome-finance',
    symbol: 'aero',
    name: 'Aerodrome Finance',
    category: 'DeFi',
    tags: ['DeFi', 'DEX', 'Base'],
    current_price: 1.38,
    market_cap: 960_000_000,
    total_volume: 138_000_000,
    price_change_percentage_24h: 5.3,
    price_change_percentage_7d_in_currency: 11.7,
  },
  {
    id: 'pendle',
    symbol: 'pendle',
    name: 'Pendle',
    category: 'DeFi',
    tags: ['DeFi', 'Yield', 'Rates'],
    current_price: 4.72,
    market_cap: 765_000_000,
    total_volume: 118_000_000,
    price_change_percentage_24h: 5.9,
    price_change_percentage_7d_in_currency: 10.4,
  },
  {
    id: 'shadow-token',
    symbol: 'shdw',
    name: 'Shadow Token',
    category: 'AI / DePIN',
    tags: ['AI / DePIN', 'Solana Eco', 'Storage'],
    current_price: 0.42,
    market_cap: 68_000_000,
    total_volume: 6_200_000,
    price_change_percentage_24h: 4.5,
    price_change_percentage_7d_in_currency: 9.8,
  },
  {
    id: 'marinade',
    symbol: 'mnde',
    name: 'Marinade',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'LST', 'Staking'],
    current_price: 0.135,
    market_cap: 48_600_000,
    total_volume: 3_400_000,
    price_change_percentage_24h: 3.1,
    price_change_percentage_7d_in_currency: 6.4,
  },
  {
    id: 'helium-mobile',
    symbol: 'mobile',
    name: 'Helium Mobile',
    category: 'AI / DePIN',
    tags: ['AI / DePIN', 'Solana Eco', 'Wireless'],
    current_price: 0.0014,
    market_cap: 124_000_000,
    total_volume: 7_800_000,
    price_change_percentage_24h: 2.2,
    price_change_percentage_7d_in_currency: 5.1,
  },
  {
    id: 'star-atlas',
    symbol: 'atlas',
    name: 'Star Atlas',
    category: 'Gaming',
    tags: ['Gaming', 'Solana Eco', 'Metaverse'],
    current_price: 0.0038,
    market_cap: 71_000_000,
    total_volume: 9_100_000,
    price_change_percentage_24h: 6.4,
    price_change_percentage_7d_in_currency: 11.2,
  },
  {
    id: 'aurory',
    symbol: 'aury',
    name: 'Aurory',
    category: 'Gaming',
    tags: ['Gaming', 'Solana Eco', 'RPG'],
    current_price: 0.49,
    market_cap: 28_500_000,
    total_volume: 1_950_000,
    price_change_percentage_24h: 4.1,
    price_change_percentage_7d_in_currency: 7.5,
  },
  {
    id: 'ronin',
    symbol: 'ron',
    name: 'Ronin',
    category: 'Gaming',
    tags: ['Gaming', 'L2', 'Infra'],
    current_price: 1.84,
    market_cap: 685_000_000,
    total_volume: 42_000_000,
    price_change_percentage_24h: 3.6,
    price_change_percentage_7d_in_currency: 8.8,
  },
  {
    id: 'genopets',
    symbol: 'gene',
    name: 'Genopets',
    category: 'Gaming',
    tags: ['Gaming', 'Solana Eco', 'Move-to-Earn'],
    current_price: 0.16,
    market_cap: 8_400_000,
    total_volume: 280_000,
    price_change_percentage_24h: -1.4,
    price_change_percentage_7d_in_currency: 1.8,
  },
  {
    id: 'sanctum-2',
    symbol: 'cloud',
    name: 'Sanctum',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'LST', 'DeFi'],
    current_price: 0.27,
    market_cap: 52_000_000,
    total_volume: 8_700_000,
    price_change_percentage_24h: 5.7,
    price_change_percentage_7d_in_currency: 13.0,
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    category: 'Solana Eco',
    tags: ['Solana Eco', 'L1', 'Benchmark'],
    current_price: 196.4,
    market_cap: 93_400_000_000,
    total_volume: 4_820_000_000,
    price_change_percentage_24h: 3.4,
    price_change_percentage_7d_in_currency: 9.2,
  },
  {
    id: 'uniswap',
    symbol: 'uni',
    name: 'Uniswap',
    category: 'DeFi',
    tags: ['DeFi', 'DEX', 'Benchmark'],
    current_price: 11.85,
    market_cap: 7_110_000_000,
    total_volume: 410_000_000,
    price_change_percentage_24h: 1.9,
    price_change_percentage_7d_in_currency: 4.8,
  },
]);

function toFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Infers a primary TailPulse narrative category from explicit metadata or CoinGecko ID/symbol.
 * @param {object} coin
 * @returns {string}
 */
export function inferCategory(coin) {
  if (coin?.category && CATEGORIES.includes(coin.category) && coin.category !== 'All Long-Tail') {
    return coin.category;
  }

  const id = String(coin?.id || '').toLowerCase();
  const symbol = String(coin?.symbol || '').toLowerCase();
  const name = String(coin?.name || '').toLowerCase();

  if (CATEGORY_MAP.has(id)) return CATEGORY_MAP.get(id);
  if (CATEGORY_MAP.has(symbol)) return CATEGORY_MAP.get(symbol);

  if (/\b(ai|gpu|compute|depin|neural|agent|sensor|network)\b/.test(name)) {
    return 'AI / DePIN';
  }
  if (/\b(swap|fi|lend|yield|perp|dao|vault|protocol|dex)\b/.test(name)) {
    return 'DeFi';
  }
  if (/\b(game|play|atlas|quest|guild|arena|pixel|world)\b/.test(name)) {
    return 'Gaming';
  }
  return 'Solana Eco';
}

/**
 * Computes turnover velocity ratio = 24h volume / market cap.
 * Guards against zero, negative, or non-finite inputs.
 * @param {number} volume24h
 * @param {number} marketCap
 * @returns {number}
 */
export function computeVelocityRatio(volume24h, marketCap) {
  const vol = toFiniteNumber(volume24h, 0);
  const mcap = toFiniteNumber(marketCap, 0);
  if (vol <= 0 || mcap <= 0) return 0;
  return vol / mcap;
}

/**
 * Classifies market depth into DEEP, HEALTHY, THIN, or ILLIQUID.
 * @param {number} volume24h
 * @param {number} [velocityRatio=0]
 * @returns {'DEEP'|'HEALTHY'|'THIN'|'ILLIQUID'}
 */
export function classifyLiquidityTier(volume24h, velocityRatio = 0) {
  const vol = toFiniteNumber(volume24h, 0);
  const vel = toFiniteNumber(velocityRatio, 0);

  if (vol >= 25_000_000 || (vol >= 15_000_000 && vel >= 0.08)) {
    return LIQUIDITY_TIERS.DEEP;
  }
  if (vol >= 2_500_000) {
    return LIQUIDITY_TIERS.HEALTHY;
  }
  if (vol >= 350_000) {
    return LIQUIDITY_TIERS.THIN;
  }
  return LIQUIDITY_TIERS.ILLIQUID;
}

/**
 * Assigns a scatter-plot quadrant based on market cap and turnover velocity.
 * @param {number} marketCap
 * @param {number} velocityRatio
 * @returns {string}
 */
export function classifyQuadrant(marketCap, velocityRatio) {
  const isLongTailCap = marketCap > 0 && marketCap <= LONG_TAIL_MAX_MCAP;
  const isHighVelocity = velocityRatio >= 0.12;

  if (isLongTailCap && isHighVelocity) return 'HIGH VELOCITY BREAKOUT';
  if (isLongTailCap && !isHighVelocity) return 'EARLY ACCUMULATION';
  if (!isLongTailCap && velocityRatio >= 0.08) return 'CROWDED LARGE-CAP';
  return 'MATURE LARGE-CAP';
}

/**
 * Computes a deterministic Long-Tail Breakout Score (0-100) from:
 *  - Turnover velocity (0-38 pts)
 *  - Micro/mid-cap asymmetry in the $5M-$500M sweet spot (0-24 pts)
 *  - 24h vs 7d momentum acceleration (0-24 pts)
 *  - Liquidity health tier (0-14 pts)
 * @param {object} coin
 * @returns {object}
 */
export function scoreLongTailBreakout(coin) {
  const marketCap = Math.max(0, toFiniteNumber(coin?.market_cap ?? coin?.marketCap, 0));
  const volume24h = Math.max(0, toFiniteNumber(coin?.total_volume ?? coin?.volume24h ?? coin?.volume_24h, 0));
  const priceUsd = Math.max(0, toFiniteNumber(coin?.current_price ?? coin?.priceUsd, 0));
  const change24h = toFiniteNumber(
    coin?.price_change_percentage_24h ?? coin?.change24h,
    0,
  );
  const change7d = toFiniteNumber(
    coin?.price_change_percentage_7d_in_currency ?? coin?.price_change_percentage_7d ?? coin?.change7d,
    0,
  );

  const velocityRatio = computeVelocityRatio(volume24h, marketCap);
  const liquidityTier = classifyLiquidityTier(volume24h, velocityRatio);
  const quadrant = classifyQuadrant(marketCap, velocityRatio);
  const category = inferCategory(coin);
  const tags = Array.isArray(coin?.tags) && coin.tags.length > 0 ? coin.tags : [category];

  // 1. Turnover velocity score (0..38): log-compressed saturation so 0.40+ nears max
  const velocityScore = clamp((Math.log1p(velocityRatio * 18) / Math.log1p(0.55 * 18)) * 38, 0, 38);

  // 2. Micro/mid-cap asymmetry score (0..24): $5M-$500M sweet spot gets highest weight
  let asymmetryScore = 0;
  const isSweetSpot = marketCap >= SWEET_SPOT_MIN_MCAP && marketCap <= SWEET_SPOT_MAX_MCAP;
  if (marketCap > 0) {
    if (isSweetSpot) {
      asymmetryScore = 24;
    } else if (marketCap > SWEET_SPOT_MAX_MCAP && marketCap <= LONG_TAIL_MAX_MCAP) {
      const ratio = (marketCap - SWEET_SPOT_MAX_MCAP) / (LONG_TAIL_MAX_MCAP - SWEET_SPOT_MAX_MCAP);
      asymmetryScore = 22 - ratio * 8; // 22 down to 14
    } else if (marketCap > LONG_TAIL_MAX_MCAP && marketCap <= 10_000_000_000) {
      asymmetryScore = 9;
    } else if (marketCap > 10_000_000_000) {
      asymmetryScore = 3;
    } else {
      // Sub-$5M micro-cap: high upside but higher fragility
      asymmetryScore = 12;
    }
  }

  // 3. 24h vs 7d momentum acceleration (0..24)
  const dailyBaseline7d = change7d / 7;
  const momentumAcceleration = change24h - dailyBaseline7d;
  const rawMomentum =
    clamp((change24h + 5) / 25, 0, 1) * 14 +
    clamp((momentumAcceleration + 2) / 14, 0, 1) * 10;
  const momentumScore = clamp(rawMomentum, 0, 24);

  // 4. Liquidity health bonus (0..14)
  const liquidityBonusMap = {
    [LIQUIDITY_TIERS.DEEP]: 14,
    [LIQUIDITY_TIERS.HEALTHY]: 11,
    [LIQUIDITY_TIERS.THIN]: 5,
    [LIQUIDITY_TIERS.ILLIQUID]: 0,
  };
  const liquidityScore = liquidityBonusMap[liquidityTier] ?? 0;

  const breakoutScore = round(clamp(velocityScore + asymmetryScore + momentumScore + liquidityScore, 0, 100), 1);

  return {
    id: String(coin?.id || coin?.symbol || 'unknown'),
    symbol: String(coin?.symbol || '').toUpperCase(),
    name: String(coin?.name || coin?.symbol || 'Unknown'),
    image: coin?.image || null,
    category,
    tags,
    priceUsd,
    marketCap,
    volume24h,
    change24h: round(change24h, 2),
    change7d: round(change7d, 2),
    velocityRatio: round(velocityRatio, 4),
    momentumAcceleration: round(momentumAcceleration, 2),
    liquidityTier,
    quadrant,
    isSweetSpot,
    isSolanaAligned: category === 'Solana Eco' || tags.includes('Solana Eco'),
    breakoutScore,
    scoreBreakdown: {
      velocity: round(velocityScore, 1),
      asymmetry: round(asymmetryScore, 1),
      momentum: round(momentumScore, 1),
      liquidity: liquidityScore,
    },
  };
}

function computeMedian(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

/**
 * Filters, enriches, ranks, and aggregates a CoinGecko market snapshot.
 * @param {Array<object>} [coins=FALLBACK_MARKETS]
 * @param {object} [options]
 * @returns {object}
 */
export function analyzeMarketSnapshot(coins = FALLBACK_MARKETS, options = {}) {
  const {
    category = 'All Long-Tail',
    search = '',
    excludeLargeCapBenchmarks = false,
    source = 'CACHED SNAPSHOT',
    generatedAt = new Date().toISOString(),
  } = options;

  const inputCoins = Array.isArray(coins) && coins.length > 0 ? coins : FALLBACK_MARKETS;
  const enrichedAll = inputCoins
    .filter((c) => toFiniteNumber(c?.market_cap ?? c?.marketCap, 0) > 0)
    .map(scoreLongTailBreakout);

  const normalizedSearch = String(search || '').trim().toLowerCase();
  const normalizedCategory = String(category || 'All Long-Tail').trim();

  const filtered = enrichedAll.filter((item) => {
    if (excludeLargeCapBenchmarks && item.marketCap > LONG_TAIL_MAX_MCAP) {
      return false;
    }
    if (normalizedCategory && normalizedCategory !== 'All' && normalizedCategory !== 'All Long-Tail') {
      const matchesPrimary = item.category.toLowerCase() === normalizedCategory.toLowerCase();
      const matchesTag = item.tags.some((t) => t.toLowerCase() === normalizedCategory.toLowerCase());
      if (!matchesPrimary && !matchesTag) return false;
    }
    if (normalizedSearch) {
      const haystack = `${item.symbol} ${item.name} ${item.category} ${item.tags.join(' ')}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (b.breakoutScore !== a.breakoutScore) return b.breakoutScore - a.breakoutScore;
    if (b.velocityRatio !== a.velocityRatio) return b.velocityRatio - a.velocityRatio;
    return a.symbol.localeCompare(b.symbol);
  });

  const ranked = sorted.map((item, idx) => ({
    rank: idx + 1,
    ...item,
  }));

  const longTailAssets = ranked.filter((item) => item.marketCap <= LONG_TAIL_MAX_MCAP);
  const sweetSpotAssets = ranked.filter((item) => item.isSweetSpot);
  const medianVelocityRatio = round(computeMedian(ranked.map((item) => item.velocityRatio)), 4);
  const topBreakout = ranked[0] || null;

  const totalVolume = ranked.reduce((sum, item) => sum + item.volume24h, 0);
  const solanaAlignedItems = ranked.filter((item) => item.isSolanaAligned);
  const solanaAlignedVolume = solanaAlignedItems.reduce((sum, item) => sum + item.volume24h, 0);

  const solanaEcoAssetSharePct = ranked.length
    ? round((solanaAlignedItems.length / ranked.length) * 100, 1)
    : 0;
  const solanaEcoVolumeSharePct = totalVolume > 0
    ? round((solanaAlignedVolume / totalVolume) * 100, 1)
    : 0;

  // Aggregate rotation metrics by primary category
  const byCategory = new Map();
  for (const item of ranked) {
    if (!byCategory.has(item.category)) {
      byCategory.set(item.category, []);
    }
    byCategory.get(item.category).push(item);
  }

  const categoryRotation = [...byCategory.entries()]
    .map(([cat, list]) => {
      const catVol = list.reduce((s, i) => s + i.volume24h, 0);
      const catMcap = list.reduce((s, i) => s + i.marketCap, 0);
      const avgVel = list.reduce((s, i) => s + i.velocityRatio, 0) / list.length;
      const avgScore = list.reduce((s, i) => s + i.breakoutScore, 0) / list.length;
      const avg24h = list.reduce((s, i) => s + i.change24h, 0) / list.length;
      return {
        category: cat,
        count: list.length,
        totalVolume24h: catVol,
        totalMarketCap: catMcap,
        volumeSharePct: totalVolume > 0 ? round((catVol / totalVolume) * 100, 1) : 0,
        avgVelocityRatio: round(avgVel, 4),
        avgBreakoutScore: round(avgScore, 1),
        avgChange24h: round(avg24h, 2),
      };
    })
    .sort((a, b) => b.avgVelocityRatio - a.avgVelocityRatio);

  return {
    generatedAt,
    source,
    filters: {
      category: normalizedCategory,
      search: normalizedSearch,
    },
    kpis: {
      trackedAssets: ranked.length,
      longTailCount: longTailAssets.length,
      sweetSpotCount: sweetSpotAssets.length,
      medianVelocityRatio,
      topBreakout,
      solanaEcoAssetSharePct,
      solanaEcoVolumeSharePct,
      highVelocityBreakoutCount: ranked.filter((i) => i.quadrant === 'HIGH VELOCITY BREAKOUT').length,
      totalVolume24h: totalVolume,
    },
    categoryRotation,
    items: ranked,
  };
}

function formatUsdCompact(num) {
  const n = toFiniteNumber(num, 0);
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

/**
 * Formats an analyzed market snapshot into a shareable Markdown Intelligence Brief.
 * @param {object} analysis
 * @returns {string}
 */
export function exportAnalystBrief(analysis) {
  const kpis = analysis?.kpis || {};
  const top = kpis.topBreakout;
  const items = Array.isArray(analysis?.items) ? analysis.items : [];
  const rotation = Array.isArray(analysis?.categoryRotation) ? analysis.categoryRotation : [];
  const topCandidates = items.slice(0, 5);

  const lines = [
    '# TailPulse — CoinGecko Long-Tail Intelligence Brief',
    '',
    `- **Generated:** ${analysis?.generatedAt || new Date().toISOString()}`,
    `- **Data Source:** ${analysis?.source || 'CACHED SNAPSHOT'}`,
    `- **Active Filter:** ${analysis?.filters?.category || 'All Long-Tail'}${analysis?.filters?.search ? ` (search: "${analysis.filters.search}")` : ''}`,
    '',
    '## Key Rotation Signals',
    `- **Tracked Assets:** ${kpis.trackedAssets ?? 0} (${kpis.sweetSpotCount ?? 0} in $5M–$500M asymmetry sweet spot)`,
    `- **Median Turnover Velocity:** ${((kpis.medianVelocityRatio ?? 0) * 100).toFixed(2)}% (24h Vol / MCap)`,
    `- **Top Breakout Alert:** ${top ? `**${top.symbol}** (${top.name}) — Score **${top.breakoutScore}/100**, Velocity **${(top.velocityRatio * 100).toFixed(1)}%**, ${top.liquidityTier}` : 'N/A'}`,
    `- **Solana Eco Alignment:** ${kpis.solanaEcoAssetSharePct ?? 0}% of tracked assets (${kpis.solanaEcoVolumeSharePct ?? 0}% of tracked 24h volume)`,
    '',
    '## Narrative Velocity Rotation',
    '| Sector | Assets | Avg Velocity | Avg Score | Avg 24h % | Vol Share |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
    ...rotation.map(
      (r) =>
        `| ${r.category} | ${r.count} | ${(r.avgVelocityRatio * 100).toFixed(2)}% | ${r.avgBreakoutScore} | ${r.avgChange24h >= 0 ? '+' : ''}${r.avgChange24h.toFixed(2)}% | ${r.volumeSharePct.toFixed(1)}% |`,
    ),
    '',
    '## Top Long-Tail Breakout Candidates',
    '| Rank | Token | Sector | Market Cap | 24h Volume | Velocity | Liquidity | Score | 24h % |',
    '| ---: | --- | --- | ---: | ---: | ---: | --- | ---: | ---: |',
    ...topCandidates.map(
      (c) =>
        `| ${c.rank} | **${c.symbol}** (${c.name}) | ${c.category} | ${formatUsdCompact(c.marketCap)} | ${formatUsdCompact(c.volume24h)} | ${(c.velocityRatio * 100).toFixed(1)}% | ${c.liquidityTier} | **${c.breakoutScore}** | ${c.change24h >= 0 ? '+' : ''}${c.change24h.toFixed(1)}% |`,
    ),
    '',
    '> *Methodology: TailPulse combines CoinGecko turnover velocity (24h Vol / MCap), $5M–$500M cap asymmetry, 24h-vs-7d momentum acceleration, and liquidity tiering to surface early long-tail rotations before mega-cap crowding.*',
  ];

  return lines.join('\n');
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports analyzed items to RFC-4180 CSV.
 * @param {object} analysis
 * @returns {string}
 */
export function exportCsv(analysis) {
  const items = Array.isArray(analysis?.items) ? analysis.items : [];
  const header = [
    'rank',
    'id',
    'symbol',
    'name',
    'category',
    'price_usd',
    'market_cap_usd',
    'volume_24h_usd',
    'velocity_ratio',
    'change_24h_pct',
    'change_7d_pct',
    'liquidity_tier',
    'breakout_score',
    'quadrant',
  ].join(',');

  const rows = items.map((c) =>
    [
      c.rank,
      c.id,
      c.symbol,
      c.name,
      c.category,
      c.priceUsd,
      c.marketCap,
      c.volume24h,
      c.velocityRatio,
      c.change24h,
      c.change7d,
      c.liquidityTier,
      c.breakoutScore,
      c.quadrant,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [header, ...rows].join('\n');
}
