import {
  FALLBACK_MARKETS,
  analyzeMarketSnapshot,
  exportAnalystBrief,
  exportCsv,
} from './tail-radar.mjs';

const COINGECKO_ENDPOINT =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=volume_desc&per_page=45&sparkline=false&price_change_percentage=24h,7d';
const GECKOTERMINAL_SOLANA_POOLS =
  'https://api.geckoterminal.com/api/v2/networks/solana/trending_pools';
const SOLANA_RPC = 'https://api.mainnet-beta.solana.com';

const FALLBACK_SOLANA_POOLS = [
  { name: 'SOL / USDC', dex: 'Raydium CLMM', volume24h: 184200000, change24h: 4.8, fdvUsd: 78500000000 },
  { name: 'JUP / SOL', dex: 'Orca Whirlpools', volume24h: 42900000, change24h: 11.4, fdvUsd: 1620000000 },
  { name: 'PYTH / USDC', dex: 'Meteora DLMM', volume24h: 27400000, change24h: 8.2, fdvUsd: 1140000000 },
  { name: 'KMNO / SOL', dex: 'Raydium', volume24h: 14800000, change24h: 16.5, fdvUsd: 185000000 },
];

const SECTOR_COLORS = {
  'Solana Eco': '#14f195',
  'AI / DePIN': '#38bdf8',
  DeFi: '#a78bfa',
  Gaming: '#f59e0b',
};

const state = {
  rawMarkets: FALLBACK_MARKETS,
  solanaPools: FALLBACK_SOLANA_POOLS,
  solanaEpoch: null,
  source: 'CACHED SNAPSHOT',
  generatedAt: new Date().toISOString(),
  category: 'All Long-Tail',
  search: '',
  analysis: null,
  selectedId: null,
  plottedPoints: [],
};

const dom = {
  sourceBadge: document.getElementById('data-source-badge'),
  sourceLabel: document.getElementById('data-source-label'),
  lastUpdated: document.getElementById('last-updated'),
  refreshBtn: document.getElementById('refresh-btn'),
  kpiTracked: document.getElementById('kpi-tracked'),
  kpiTrackedSub: document.getElementById('kpi-tracked-sub'),
  kpiVelocity: document.getElementById('kpi-velocity'),
  kpiTopBreakout: document.getElementById('kpi-top-breakout'),
  kpiTopBreakoutSub: document.getElementById('kpi-top-breakout-sub'),
  kpiSolanaShare: document.getElementById('kpi-solana-share'),
  kpiSolanaShareSub: document.getElementById('kpi-solana-share-sub'),
  canvasWrap: document.getElementById('canvas-wrap'),
  canvas: document.getElementById('quadrant-canvas'),
  tooltip: document.getElementById('canvas-tooltip'),
  inspectorQuadrant: document.getElementById('inspector-quadrant'),
  insSymbol: document.getElementById('ins-symbol'),
  insCategory: document.getElementById('ins-category'),
  insTier: document.getElementById('ins-tier'),
  insName: document.getElementById('ins-name'),
  insScore: document.getElementById('ins-score'),
  bdVelVal: document.getElementById('bd-velocity-val'),
  bdVelBar: document.getElementById('bd-velocity-bar'),
  bdAsymVal: document.getElementById('bd-asymmetry-val'),
  bdAsymBar: document.getElementById('bd-asymmetry-bar'),
  bdMomVal: document.getElementById('bd-momentum-val'),
  bdMomBar: document.getElementById('bd-momentum-bar'),
  bdLiqVal: document.getElementById('bd-liquidity-val'),
  bdLiqBar: document.getElementById('bd-liquidity-bar'),
  insPrice: document.getElementById('ins-price'),
  insMcap: document.getElementById('ins-mcap'),
  insVol: document.getElementById('ins-vol'),
  insVel: document.getElementById('ins-vel'),
  ins24h: document.getElementById('ins-24h'),
  ins7d: document.getElementById('ins-7d'),
  insVerdict: document.getElementById('ins-verdict'),
  rotationStrip: document.getElementById('rotation-strip'),
  categoryTabs: document.getElementById('category-tabs'),
  searchInput: document.getElementById('search-input'),
  copyBriefBtn: document.getElementById('copy-brief-btn'),
  downloadCsvBtn: document.getElementById('download-csv-btn'),
  tbody: document.getElementById('radar-tbody'),
};

function fmtUsd(value) {
  if (!Number.isFinite(value)) return '—';
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  if (value >= 1) return `$${value.toFixed(2)}`;
  return `$${value.toPrecision(3)}`;
}

function fmtPct(value, decimals = 1) {
  if (!Number.isFinite(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

function sectorClass(cat) {
  if (cat === 'Solana Eco') return 'sector-solana';
  if (cat === 'AI / DePIN') return 'sector-ai';
  if (cat === 'DeFi') return 'sector-defi';
  return 'sector-gaming';
}

function quadrantClass(quadrant) {
  if (quadrant === 'HIGH VELOCITY BREAKOUT') return 'quad-breakout';
  if (quadrant === 'CROWDED LARGE-CAP') return 'quad-crowded';
  if (quadrant === 'EARLY ACCUMULATION') return 'quad-early';
  return 'quad-mature';
}

function updateSourceBadge() {
  const isLive = state.source === 'LIVE API';
  dom.sourceBadge.className = `source-badge ${isLive ? 'source-live' : 'source-cached'}`;
  dom.sourceLabel.textContent = state.source;
  const dt = new Date(state.generatedAt);
  dom.lastUpdated.textContent = `Updated ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
}

function renderKpis(analysis) {
  const { kpis } = analysis;
  dom.kpiTracked.textContent = String(kpis.trackedAssets);
  dom.kpiTrackedSub.textContent = `${kpis.sweetSpotCount} in $5M–$500M sweet spot · ${kpis.highVelocityBreakoutCount} breakouts`;
  dom.kpiVelocity.textContent = `${(kpis.medianVelocityRatio * 100).toFixed(1)}%`;

  if (kpis.topBreakout) {
    dom.kpiTopBreakout.textContent = `${kpis.topBreakout.symbol} · ${kpis.topBreakout.breakoutScore}`;
    dom.kpiTopBreakoutSub.textContent = `${(kpis.topBreakout.velocityRatio * 100).toFixed(1)}% velocity · ${kpis.topBreakout.category}`;
  } else {
    dom.kpiTopBreakout.textContent = '—';
    dom.kpiTopBreakoutSub.textContent = 'No matching tokens';
  }

  dom.kpiSolanaShare.textContent = `${kpis.solanaEcoAssetSharePct.toFixed(1)}%`;
  dom.kpiSolanaShareSub.textContent = `${kpis.solanaEcoVolumeSharePct.toFixed(1)}% of tracked 24h volume`;
}

function renderRotationStrip(analysis) {
  const cards = analysis.categoryRotation.map((r) => {
    const color = SECTOR_COLORS[r.category] || '#94a3b8';
    return `
      <div class="rotation-card">
        <div>
          <div class="rotation-name" style="color:${color}">${r.category}</div>
          <div class="rotation-meta">${r.count} assets · Avg score ${r.avgBreakoutScore}</div>
        </div>
        <div class="rotation-vel">
          <strong>${(r.avgVelocityRatio * 100).toFixed(1)}%</strong>
          <span>${fmtPct(r.avgChange24h)} 24h</span>
        </div>
      </div>
    `;
  });
  dom.rotationStrip.innerHTML = cards.join('');
}

function buildVerdict(item) {
  if (item.quadrant === 'HIGH VELOCITY BREAKOUT') {
    return `${item.symbol} sits in the upper-left Breakout Quadrant with ${(item.velocityRatio * 100).toFixed(1)}% daily turnover against a ${fmtUsd(item.marketCap)} cap and ${item.liquidityTier} depth — strong early rotation signal.`;
  }
  if (item.quadrant === 'CROWDED LARGE-CAP') {
    return `${item.symbol} carries heavy volume (${fmtUsd(item.volume24h)}) but at a ${fmtUsd(item.marketCap)} valuation, limiting long-tail asymmetry compared with sub-$500M peers.`;
  }
  if (item.quadrant === 'EARLY ACCUMULATION') {
    return `${item.symbol} trades within the long-tail cap band (${fmtUsd(item.marketCap)}) with moderate ${(item.velocityRatio * 100).toFixed(1)}% turnover — watch for velocity expansion above 12%.`;
  }
  return `${item.symbol} reflects mature large-cap liquidity (${fmtUsd(item.marketCap)}) and steady ${fmtPct(item.change24h)} daily momentum.`;
}

function renderInspector(item) {
  if (!item) {
    dom.insSymbol.textContent = '—';
    dom.insName.textContent = 'No matching token';
    dom.insScore.textContent = '—';
    dom.inspectorQuadrant.textContent = '—';
    dom.inspectorQuadrant.className = 'quadrant-pill';
    return;
  }

  dom.insSymbol.textContent = item.symbol;
  dom.insName.textContent = item.name;
  dom.insCategory.textContent = item.category;
  dom.insCategory.className = `sector-pill ${sectorClass(item.category)}`;
  dom.insTier.textContent = item.liquidityTier;
  dom.insTier.className = `tier-pill tier-${item.liquidityTier}`;
  dom.insScore.textContent = String(item.breakoutScore);

  dom.inspectorQuadrant.textContent = item.quadrant;
  dom.inspectorQuadrant.className = `quadrant-pill ${quadrantClass(item.quadrant)}`;

  const bd = item.scoreBreakdown;
  dom.bdVelVal.textContent = `${bd.velocity} / 38`;
  dom.bdVelBar.style.width = `${(bd.velocity / 38) * 100}%`;

  dom.bdAsymVal.textContent = `${bd.asymmetry} / 24`;
  dom.bdAsymBar.style.width = `${(bd.asymmetry / 24) * 100}%`;

  dom.bdMomVal.textContent = `${bd.momentum} / 24`;
  dom.bdMomBar.style.width = `${(bd.momentum / 24) * 100}%`;

  dom.bdLiqVal.textContent = `${bd.liquidity} / 14`;
  dom.bdLiqBar.style.width = `${(bd.liquidity / 14) * 100}%`;

  dom.insPrice.textContent = fmtUsd(item.priceUsd);
  dom.insMcap.textContent = fmtUsd(item.marketCap);
  dom.insVol.textContent = fmtUsd(item.volume24h);
  dom.insVel.textContent = `${(item.velocityRatio * 100).toFixed(2)}%`;

  dom.ins24h.textContent = fmtPct(item.change24h);
  dom.ins24h.className = `metric-v mono ${item.change24h >= 0 ? 'pos' : 'neg'}`;

  dom.ins7d.textContent = fmtPct(item.change7d);
  dom.ins7d.className = `metric-v mono ${item.change7d >= 0 ? 'pos' : 'neg'}`;

  dom.insVerdict.textContent = buildVerdict(item);
}

function renderTable(analysis) {
  const rows = analysis.items.map((item) => {
    const isSelected = item.id === state.selectedId;
    const velPct = (item.velocityRatio * 100).toFixed(1);
    const barWidth = Math.min(100, (item.velocityRatio / 0.45) * 100);
    return `
      <tr data-id="${item.id}" class="${isSelected ? 'selected-row' : ''}">
        <td class="num">${item.rank}</td>
        <td>
          <div class="token-cell">
            <span class="token-sym">${item.symbol}</span>
            <span class="token-name">${item.name}</span>
          </div>
        </td>
        <td><span class="sector-pill ${sectorClass(item.category)}">${item.category}</span></td>
        <td class="num">${fmtUsd(item.priceUsd)}</td>
        <td class="num">${fmtUsd(item.marketCap)}</td>
        <td class="num">${fmtUsd(item.volume24h)}</td>
        <td class="num">
          <div class="vel-cell">
            <span>${velPct}%</span>
            <span class="vel-mini-track"><span class="vel-mini-fill" style="width:${barWidth}%"></span></span>
          </div>
        </td>
        <td class="num ${item.change24h >= 0 ? 'pos' : 'neg'}">${fmtPct(item.change24h)}</td>
        <td class="num ${item.change7d >= 0 ? 'pos' : 'neg'}">${fmtPct(item.change7d)}</td>
        <td><span class="tier-pill tier-${item.liquidityTier}">${item.liquidityTier}</span></td>
        <td><span class="quadrant-pill ${quadrantClass(item.quadrant)}">${item.quadrant}</span></td>
        <td class="num score-cell">${item.breakoutScore}</td>
      </tr>
    `;
  });

  dom.tbody.innerHTML =
    rows.join('') ||
    '<tr><td colspan="12" style="text-align:center;color:#8b9bb4;padding:24px;">No tokens match the current filter.</td></tr>';
}

function drawScatterPlot(analysis) {
  const canvas = dom.canvas;
  const wrap = dom.canvasWrap;
  const rect = wrap.getBoundingClientRect();
  const width = Math.max(320, Math.floor(rect.width));
  const height = Math.max(260, Math.floor(rect.height));
  const dpr = window.devicePixelRatio || 1;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const pad = { top: 26, right: 24, bottom: 40, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Clear background
  ctx.fillStyle = '#080d16';
  ctx.fillRect(0, 0, width, height);

  const items = analysis.items;
  const minLogX = Math.log10(5_000_000); // $5M
  const maxLogX = Math.log10(120_000_000_000); // $120B
  const maxVel = Math.min(1.0, Math.max(0.46, ...items.map((i) => Math.min(0.95, i.velocityRatio * 1.12))));

  const xForMcap = (mcap) => {
    const clamped = Math.max(5_000_000, Math.min(120_000_000_000, mcap));
    const ratio = (Math.log10(clamped) - minLogX) / (maxLogX - minLogX);
    return pad.left + ratio * plotW;
  };

  const yForVel = (vel) => {
    const clampedVel = Math.min(maxVel * 0.96, Math.max(0, vel));
    const ratio = clampedVel / maxVel;
    return pad.top + plotH - ratio * plotH;
  };

  // Sweet spot band ($5M - $500M)
  const sweetX1 = xForMcap(5_000_000);
  const sweetX2 = xForMcap(500_000_000);
  ctx.fillStyle = 'rgba(20, 241, 149, 0.045)';
  ctx.fillRect(sweetX1, pad.top, sweetX2 - sweetX1, plotH);

  // Grid lines (Market Cap ticks)
  const xTicks = [
    { val: 5_000_000, label: '$5M' },
    { val: 50_000_000, label: '$50M' },
    { val: 500_000_000, label: '$500M' },
    { val: 1_500_000_000, label: '$1.5B' },
    { val: 10_000_000_000, label: '$10B' },
    { val: 100_000_000_000, label: '$100B' },
  ];

  ctx.font = '11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  for (const tick of xTicks) {
    const x = xForMcap(tick.val);
    ctx.strokeStyle = tick.val === 1_500_000_000 ? 'rgba(251, 113, 133, 0.35)' : 'rgba(30, 42, 61, 0.8)';
    ctx.lineWidth = 1;
    ctx.setLineDash(tick.val === 1_500_000_000 ? [5, 4] : []);
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#6b7e9c';
    ctx.fillText(tick.label, x, height - 14);
  }

  // Y ticks (Velocity)
  const yTicks = [0, 0.12, 0.25, 0.4, 0.75];
  ctx.textAlign = 'right';
  let lastTickY = Infinity;
  for (const yVal of yTicks) {
    if (yVal > maxVel) continue;
    const y = yForVel(yVal);
    if (Math.abs(lastTickY - y) < 20) continue;
    lastTickY = y;
    ctx.strokeStyle = yVal === 0.12 ? 'rgba(20, 241, 149, 0.38)' : 'rgba(30, 42, 61, 0.8)';
    ctx.lineWidth = 1;
    ctx.setLineDash(yVal === 0.12 ? [5, 4] : []);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = yVal === 0.12 ? '#14f195' : '#6b7e9c';
    ctx.fillText(`${Math.round(yVal * 100)}%`, pad.left - 8, y + 4);
  }

  // Axis title
  ctx.fillStyle = '#5e708b';
  ctx.textAlign = 'left';
  ctx.fillText('24h Velocity (Vol/MCap)', pad.left, 15);
  ctx.textAlign = 'right';
  ctx.fillText('Market Cap (Log Scale)', width - pad.right, height - 3);

  // Quadrant Labels
  const splitX = xForMcap(1_500_000_000);
  const splitY = yForVel(0.12);

  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20, 241, 149, 0.82)';
  ctx.fillText('HIGH VELOCITY BREAKOUT', pad.left + 10, pad.top + 16);

  ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.fillText('EARLY ACCUMULATION', pad.left + 10, pad.top + plotH - 10);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(251, 113, 133, 0.78)';
  ctx.fillText('CROWDED LARGE-CAP', pad.left + plotW - 10, pad.top + 16);

  ctx.fillStyle = 'rgba(139, 155, 180, 0.55)';
  ctx.fillText('MATURE LARGE-CAP', pad.left + plotW - 10, pad.top + plotH - 10);

  // Keep split references used cleanly
  void splitX;
  void splitY;

  // Plot bubbles
  const points = [];
  for (const item of items) {
    const x = xForMcap(item.marketCap);
    const y = yForVel(item.velocityRatio);
    const r = Math.max(5.5, Math.min(16, 4 + (item.breakoutScore / 100) * 11));
    const color = SECTOR_COLORS[item.category] || '#94a3b8';
    const isSelected = item.id === state.selectedId;

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? color : `${color}b8`;
    ctx.fill();

    if (isSelected) {
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, r + 5, 0, Math.PI * 2);
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.stroke();
    }

    // Label top 6 items or selected item
    if (isSelected || item.rank <= 6) {
      ctx.font = isSelected ? '700 11px "JetBrains Mono", monospace' : '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = isSelected ? '#ffffff' : '#cbd5e1';
      ctx.textAlign = 'left';
      ctx.fillText(item.symbol, x + r + 5, y + 3);
    }

    points.push({ x, y, r, item });
  }

  state.plottedPoints = points;
}

function renderSolanaOnchain() {
  const pill = document.getElementById('solana-rpc-pill');
  const label = document.getElementById('solana-rpc-label');
  const strip = document.getElementById('solana-pools-strip');
  if (!strip) return;

  if (state.solanaEpoch && label && pill) {
    pill.className = 'source-badge source-live';
    label.textContent = `Solana Mainnet Epoch ${state.solanaEpoch.epoch} · Slot ${state.solanaEpoch.absoluteSlot.toLocaleString()}`;
  } else if (label) {
    label.textContent = 'Solana Onchain Pools (GeckoTerminal Snapshot)';
  }

  strip.innerHTML = (state.solanaPools || FALLBACK_SOLANA_POOLS)
    .slice(0, 4)
    .map(
      (pool) => `
      <div class="sol-pool-card">
        <div class="sol-pool-name">${pool.name} <span class="sector-pill sector-solana">${pool.dex}</span></div>
        <div class="sol-pool-meta">24h Vol: ${fmtUsd(pool.volume24h)} · <span class="${pool.change24h >= 0 ? 'pos' : 'neg'}">${fmtPct(pool.change24h)}</span></div>
      </div>`
    )
    .join('');
}

function renderAll() {
  const analysis = analyzeMarketSnapshot(state.rawMarkets, {
    category: state.category,
    search: state.search,
    source: state.source,
    generatedAt: state.generatedAt,
  });
  state.analysis = analysis;

  // Maintain valid selection
  const existing = analysis.items.find((i) => i.id === state.selectedId);
  if (!existing) {
    state.selectedId = analysis.items[0]?.id || null;
  }
  const selectedItem = analysis.items.find((i) => i.id === state.selectedId) || null;

  updateSourceBadge();
  renderKpis(analysis);
  renderRotationStrip(analysis);
  renderSolanaOnchain();
  renderInspector(selectedItem);
  renderTable(analysis);
  drawScatterPlot(analysis);
}

function selectToken(id) {
  state.selectedId = id;
  const selectedItem = state.analysis?.items.find((i) => i.id === id) || null;
  renderInspector(selectedItem);
  renderTable(state.analysis);
  drawScatterPlot(state.analysis);
}

function syncActiveTabButton() {
  const buttons = dom.categoryTabs.querySelectorAll('.tab-btn');
  for (const btn of buttons) {
    btn.classList.toggle('active', btn.dataset.category === state.category);
  }
}

async function fetchLiveCoinGecko() {
  dom.refreshBtn.disabled = true;
  dom.refreshBtn.textContent = 'Syncing...';
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5500);

  try {
    const response = await fetch(COINGECKO_ENDPOINT, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const payload = await response.json();
    if (!Array.isArray(payload) || payload.length < 10) {
      throw new Error('Unexpected CoinGecko payload');
    }
    state.rawMarkets = payload;
    state.source = 'LIVE API';
    state.generatedAt = new Date().toISOString();
  } catch {
    state.rawMarkets = FALLBACK_MARKETS;
    state.source = 'CACHED SNAPSHOT';
    state.generatedAt = new Date().toISOString();
  } finally {
    // Also fetch live CoinGecko Onchain (GeckoTerminal Solana trending pools) & Solana Mainnet RPC epoch
    try {
      const [gtRes, rpcRes] = await Promise.allSettled([
        fetch(GECKOTERMINAL_SOLANA_POOLS, { headers: { Accept: 'application/json' } }),
        fetch(SOLANA_RPC, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getEpochInfo' }),
        }),
      ]);
      if (gtRes.status === 'fulfilled' && gtRes.value.ok) {
        const gtJson = await gtRes.value.json();
        const pools = Array.isArray(gtJson?.data)
          ? gtJson.data.slice(0, 4).map((p) => ({
              name: p.attributes?.name || 'SOL Pool',
              dex: p.relationships?.dex?.data?.id || 'Solana DEX',
              volume24h: Number(p.attributes?.volume_usd?.h24) || 0,
              change24h: Number(p.attributes?.price_change_percentage?.h24) || 0,
            }))
          : null;
        if (pools && pools.length > 0) state.solanaPools = pools;
      }
      if (rpcRes.status === 'fulfilled' && rpcRes.value.ok) {
        const rpcJson = await rpcRes.value.json();
        if (rpcJson?.result?.epoch) state.solanaEpoch = rpcJson.result;
      }
    } catch {
      // keep Solana fallback
    }
    clearTimeout(timeoutId);
    dom.refreshBtn.disabled = false;
    dom.refreshBtn.textContent = '↻ Refresh Live';
    renderAll();
  }
}

// Event Wiring
dom.refreshBtn.addEventListener('click', fetchLiveCoinGecko);

dom.categoryTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;
  state.category = btn.dataset.category;
  syncActiveTabButton();
  renderAll();
});

dom.searchInput.addEventListener('input', (e) => {
  state.search = e.target.value;
  renderAll();
});

dom.tbody.addEventListener('click', (e) => {
  const row = e.target.closest('tr[data-id]');
  if (!row) return;
  selectToken(row.dataset.id);
});

dom.canvas.addEventListener('mousemove', (e) => {
  const rect = dom.canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  let hit = null;
  for (let i = state.plottedPoints.length - 1; i >= 0; i -= 1) {
    const p = state.plottedPoints[i];
    const dist = Math.hypot(mx - p.x, my - p.y);
    if (dist <= p.r + 4) {
      hit = p;
      break;
    }
  }

  if (!hit) {
    dom.tooltip.classList.add('hidden');
    dom.canvas.style.cursor = 'crosshair';
    return;
  }

  dom.canvas.style.cursor = 'pointer';
  const { item } = hit;
  dom.tooltip.innerHTML = `
    <div style="font-weight:700;font-family:var(--font-mono);margin-bottom:3px;">
      ${item.symbol} <span style="color:#8b9bb4;font-weight:400;">${item.name}</span>
    </div>
    <div>Score: <strong style="color:#14f195;">${item.breakoutScore}/100</strong> · ${item.liquidityTier}</div>
    <div>MCap: ${fmtUsd(item.marketCap)} · Vel: ${(item.velocityRatio * 100).toFixed(1)}%</div>
    <div>24h: <span class="${item.change24h >= 0 ? 'pos' : 'neg'}">${fmtPct(item.change24h)}</span></div>
  `;
  const left = Math.min(rect.width - 195, Math.max(8, mx + 12));
  const top = Math.max(8, my - 68);
  dom.tooltip.style.left = `${left}px`;
  dom.tooltip.style.top = `${top}px`;
  dom.tooltip.classList.remove('hidden');
});

dom.canvas.addEventListener('mouseleave', () => {
  dom.tooltip.classList.add('hidden');
});

dom.canvas.addEventListener('click', (e) => {
  const rect = dom.canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  for (let i = state.plottedPoints.length - 1; i >= 0; i -= 1) {
    const p = state.plottedPoints[i];
    if (Math.hypot(mx - p.x, my - p.y) <= p.r + 5) {
      selectToken(p.item.id);
      break;
    }
  }
});

dom.copyBriefBtn.addEventListener('click', async () => {
  if (!state.analysis) return;
  const markdown = exportAnalystBrief(state.analysis);
  try {
    await navigator.clipboard.writeText(markdown);
    dom.copyBriefBtn.textContent = '✓ Copied Brief!';
  } catch {
    dom.copyBriefBtn.textContent = '✓ Brief Ready';
  }
  setTimeout(() => {
    dom.copyBriefBtn.textContent = 'Copy Markdown Brief';
  }, 1800);
});

dom.downloadCsvBtn.addEventListener('click', () => {
  if (!state.analysis) return;
  const csv = exportCsv(state.analysis);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tailpulse-${state.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

const resizeObserver = new ResizeObserver(() => {
  if (state.analysis) drawScatterPlot(state.analysis);
});
resizeObserver.observe(dom.canvasWrap);

/**
 * Deterministic demo switcher for automated screenshots & showcase walkthroughs.
 * @param {'overview'|'solana'|'breakout'} mode
 */
window.__tailpulseDemo = (mode = 'overview') => {
  state.search = '';
  dom.searchInput.value = '';

  if (mode === 'solana') {
    state.category = 'Solana Eco';
    syncActiveTabButton();
    renderAll();
    const topSol = state.analysis?.items[0];
    if (topSol) selectToken(topSol.id);
  } else if (mode === 'breakout') {
    state.category = 'All Long-Tail';
    syncActiveTabButton();
    renderAll();
    const topBreakout =
      state.analysis?.items.find((i) => i.quadrant === 'HIGH VELOCITY BREAKOUT') ||
      state.analysis?.items[0];
    if (topBreakout) selectToken(topBreakout.id);
  } else {
    state.category = 'All Long-Tail';
    syncActiveTabButton();
    renderAll();
    const topOverall = state.analysis?.items[0];
    if (topOverall) selectToken(topOverall.id);
  }

  return {
    mode,
    category: state.category,
    selectedSymbol: state.analysis?.items.find((i) => i.id === state.selectedId)?.symbol || null,
    trackedAssets: state.analysis?.kpis.trackedAssets || 0,
  };
};

// Render cached snapshot immediately, then attempt live CoinGecko API v3 sync
renderAll();
fetchLiveCoinGecko();
