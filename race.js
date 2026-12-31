// The AI race: Claude, Gemini and ChatGPT, each with an aggressive and a safe account of $100,000 of pretend money.
let RACE = null;
let RACE_STYLE = 'aggressive'; // which of the two races is shown in full
let RACE_VIEW = location.hash === '#trades' ? 'trades' : 'accounts';
const RACE_VIEWS = { accounts: 'Accounts', trades: 'Trades' };
const RACE_STYLES = { aggressive: 'Aggressive', safe: 'Safe' };
const RACE_COLORS = { claude: 'light-dark(#f47230, #e76624)', gemini: 'light-dark(#257de0, #338ced)', chatgpt: 'light-dark(#00b894, #00a888)' };

// quarters.html shares this file and shows its own page
const showPage = () => (document.body.dataset.page === 'quarters' ? renderQuarters() : renderRace());

async function loadRace() {
  try {
    const res = await fetch('race.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`The race data did not load (${res.status}).`);
    RACE = await res.json();
  } catch (e) {
    $('viewRace').innerHTML = `<div class="plate"><p style="margin:0;">${esc(e.message)}</p></div>`;
    return;
  }
  showPage();
}

const raceMoney = (v) => fmtMoney(Math.round(v), 'USD').replace(/\.00$/, '');
const raceOf = (style) => RACE.accounts.filter((p) => p.style === style);
const raceStarted = (style) => raceOf(style).filter((p) => p.started);
// Best first; a safe account that fell too far can't win, so it goes behind the others
const raceOrder = (list) => [...list].sort((a, b) => Boolean(b.started) - Boolean(a.started) || a.out - b.out || b.value - a.value);

function raceLeader(style) {
  const list = raceOrder(raceStarted(style));
  if (!list.length || list[0].out) return null;
  const best = list.filter((p) => !p.out && Math.round(p.value) === Math.round(list[0].value)).map((p) => esc(p.name)).sort();
  return { who: best.length > 1 ? `${best.slice(0, -1).join(', ')} and ${best.at(-1)}` : best[0], verb: best.length > 1 ? 'lead' : 'leads', style, value: `<b>${raceMoney(list[0].value)}</b>` };
}

function raceLead() {
  const both = Object.keys(RACE_STYLES).map(raceLeader).filter(Boolean);
  if (both.length === 2 && both[0].who === both[1].who) {
    return both[0].value === both[1].value ? `${both[0].who} ${both[0].verb} both races with ${both[0].value}.` : `${both[0].who} ${both[0].verb} both races, with ${both[0].value} aggressive and ${both[1].value} safe.`;
  }
  if (both.length) return both.map((b) => `${b.who} ${b.verb} the ${b.style} race with ${b.value}.`).join(' ');
  return `Three AIs, two accounts each, ${raceMoney(RACE.start_cash)} in every one. Who does best?`;
}

function raceNextText() {
  // A date that has passed says nothing: this copy is only as new as its last update
  const ahead = (iso) => (iso && new Date(iso) > new Date() ? iso : null);
  const aggressive = ahead(RACE.next_round.aggressive), safe = ahead(RACE.next_round.safe);
  if (!aggressive && !safe) return '';
  const when = (iso) => {
    const d = new Date(iso);
    return `on ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
  };
  if (!RACE.accounts.some((p) => p.started)) return `The race starts ${when(aggressive || safe)}, if the US market is open.`;
  if (aggressive === safe) return `They all decide next ${when(safe)}, if the US market is open.`;
  return `${[aggressive ? `The aggressive accounts decide next ${when(aggressive)}` : '', safe ? `${aggressive ? 'the' : 'The'} safe ones ${aggressive ? '' : 'decide next '}${when(safe)}` : ''].filter(Boolean).join(', ')}, if the US market is open.`;
}

// Three boats on one stretch of water: further right is more money
function raceCourseHtml(style) {
  const marks = [RACE.start_cash, RACE.spy, ...raceOf(style).map((p) => p.value)].filter((v) => v !== null);
  const room = Math.max(RACE.start_cash / 40, (Math.max(...marks) - Math.min(...marks)) * 0.14);
  const lo = Math.min(...marks) - room, hi = Math.max(...marks) + room;
  const x = (v) => (v - lo) / (hi - lo) * 100;
  const from = x(RACE.start_cash);
  const lanes = raceOf(style).map((p) => {
    const at = x(p.value);
    return `<div class="lane${p.started ? '' : ' waiting'}">
      <a href="#/race" onclick="event.preventDefault();RACE_STYLE='${style}';raceView('accounts');$('race-${p.id}').scrollIntoView({behavior:'smooth'})">${esc(p.name)}</a>
      <div class="lane-sea"><i style="left:${Math.min(from, at).toFixed(1)}%;width:${Math.abs(at - from).toFixed(1)}%;border-color:${RACE_COLORS[p.ai]};"></i>
        <svg viewBox="0 0 30 30" style="left:${at.toFixed(1)}%;color:${RACE_COLORS[p.ai]};" aria-hidden="true"><path d="M14 2v18H4z" fill="currentColor"/><path d="M16.5 7v13H24z" fill="currentColor" opacity=".6"/><path d="M3 22h24l-4 6H7z" fill="var(--ink)"/></svg></div>
      <span>${p.started ? `${raceMoney(p.value)}<small class="${pnlClass(Math.round(p.gain * 10))}">${fmtPct(p.gain)}</small>${p.out ? '<small>Out</small>' : ''}` : `<small>${p.connected ? 'Ready' : 'Not connected'}</small>`}</span>
    </div>`;
  }).join('');
  const tag = (label, v) => `<div class="course buoy-tags"><span class="tag" style="${tagAt(x(v), `${label} ${raceMoney(v)}`)}">${label} <b>${raceMoney(v)}</b></span></div>`;
  return `<div class="lanes"><h3>${RACE_STYLES[style]}</h3>
    ${RACE.spy ? tag('S&amp;P 500', RACE.spy) : ''}<div class="lane-set">
    <div class="buoys"><s style="left:${from.toFixed(1)}%;"></s>${RACE.spy ? `<s class="spy" style="left:${x(RACE.spy).toFixed(1)}%;"></s>` : ''}</div>
    ${lanes}
    </div>${tag('Start', RACE.start_cash)}
  </div>`;
}

// ---------------------------------------------------------------------------
// Day by day
// ---------------------------------------------------------------------------

function raceSeries() {
  return [...raceOf(RACE_STYLE).filter((p) => RACE.values[p.id]).map((p) => ({ id: p.id, name: p.name, color: RACE_COLORS[p.ai], points: RACE.values[p.id] })),
    ...(RACE.values.spy ? [{ id: 'spy', name: 'S&P 500', color: 'var(--soft)', dash: true, points: RACE.values.spy }] : [])];
}

function raceChartHtml() {
  const series = raceSeries();
  const days = [...new Set(series.flatMap((s) => s.points.map(([d]) => d)))].sort();
  if (days.length < 3) return '';
  const pad = parseFloat(getComputedStyle($('viewRace')).paddingLeft) * 2;
  const W = Math.round(Math.max(290, $('viewRace').clientWidth - pad)), H = W < 500 ? 230 : 300, PL = 54, PR = 74, PT = 12, PB = 24;
  const all = series.flatMap((s) => s.points.map(([, v]) => v)).concat(RACE.start_cash);
  const span = Math.max(RACE.start_cash / 50, Math.max(...all) - Math.min(...all));
  const minY = Math.min(...all) - span * 0.08, maxY = Math.max(...all) + span * 0.08;
  const t = (d) => new Date(d + 'T12:00:00Z').getTime();
  const sx = (d) => PL + (t(d) - t(days[0])) / (t(days.at(-1)) - t(days[0])) * (W - PL - PR);
  const sy = (v) => PT + (1 - (v - minY) / (maxY - minY)) * (H - PT - PB);
  const step = [1, 2, 2.5, 5, 10].map((m) => m * 10 ** Math.floor(Math.log10(span / 4))).find((v) => span / v <= 5);
  let grid = '';
  for (let v = Math.ceil(minY / step) * step; v <= maxY; v += step) {
    const y = sy(v).toFixed(1);
    grid += `<line x1="${PL}" y1="${y}" x2="${W - PR}" y2="${y}" stroke="${Math.abs(v - RACE.start_cash) < 0.01 ? 'var(--soft)' : 'var(--line)'}"/>
      <text x="${PL - 6}" y="${Number(y) + 4}" text-anchor="end" font-size="12" fill="var(--soft)">${v.toLocaleString('en-US')}</text>`;
  }
  // Names at the line ends, pushed apart where they would touch
  const ends = series.map((s) => ({ ...s, y: sy(s.points.at(-1)[1]) })).sort((a, b) => a.y - b.y);
  ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 15); });
  const over = Math.max(0, ends.at(-1).y - (H - PB));
  const names = ends.map((e) => `<text x="${W - PR + 9}" y="${(e.y - over + 4).toFixed(1)}" font-size="13" font-weight="600" fill="var(--ink)">${esc(e.name)}</text>`).join('');
  const lines = series.map((s) => `<polyline fill="none" style="stroke:${s.color}" stroke-width="2" ${s.dash ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round" stroke-linecap="round" points="${s.points.map(([d, v]) => `${sx(d).toFixed(1)},${sy(v).toFixed(1)}`).join(' ')}"/>
    <circle cx="${sx(s.points.at(-1)[0]).toFixed(1)}" cy="${sy(s.points.at(-1)[1]).toFixed(1)}" r="4" style="fill:${s.color};stroke:var(--body)" stroke-width="2"/>`).join('');
  RACE.chart = { days, W, PL, PR, xs: days.map(sx) };
  return `<div class="plate"><h2>Day by day</h2>
    <svg id="raceSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="What each ${RACE_STYLE} account was worth each day" style="width:100%;height:auto;display:block;touch-action:pan-y;"
      onpointermove="raceHover(event)" onpointerdown="raceHover(event)" onpointerleave="raceDay(-1)">${grid}
      <text x="${PL}" y="${H - 5}" font-size="12" fill="var(--soft)">${fmtDay(days[0])}</text><text x="${W - PR}" y="${H - 5}" text-anchor="end" font-size="12" fill="var(--soft)">${fmtDay(days.at(-1))}</text>
      <line id="raceCross" y1="${PT}" y2="${H - PB}" stroke="var(--ink)" visibility="hidden"/>${lines}${names}</svg>
    <div id="raceReadout" class="race-readout"></div></div>`;
}

function raceDay(i) {
  const { days, xs } = RACE.chart, on = i >= 0, day = days.at(i), cross = $('raceCross');
  cross.setAttribute('visibility', on ? 'visible' : 'hidden');
  if (on) { cross.setAttribute('x1', xs[i]); cross.setAttribute('x2', xs[i]); }
  $('raceReadout').innerHTML = `<span>${fmtDay(day, true)}</span>` + raceSeries().map((s) => {
    const p = s.points.find(([d]) => d === day);
    return p ? `<span><i class="legend-dot" style="background:${s.color};"></i> ${esc(s.name)} <b>${raceMoney(p[1])}</b></span>` : '';
  }).join('');
}

function raceHover(ev) {
  const { W, xs } = RACE.chart, box = $('raceSvg').getBoundingClientRect();
  const x = (ev.clientX - box.left) / box.width * W;
  raceDay(xs.reduce((best, v, i) => (Math.abs(v - x) < Math.abs(xs[best] - x) ? i : best), 0));
}

// ---------------------------------------------------------------------------
// Each AI
// ---------------------------------------------------------------------------

function raceExits(p) {
  const at = [p.exit_above && `rises to ${fmtPrice(p.exit_above, 'USD')}`, p.exit_below && `falls to ${fmtPrice(p.exit_below, 'USD')}`].filter(Boolean).join(' or ');
  const parts = [at && `when ${esc(p.ticker)} ${at}`, p.exit_by && `by ${fmtDay(p.exit_by, true)}`].filter(Boolean);
  return parts.length ? `Gets out ${parts.join(', or ')}.` : 'No exit set.';
}

const RACE_OUTCOME = { right: ['buy', 'Thesis right'], wrong: ['danger', 'Thesis wrong'], unclear: ['', 'Thesis unclear'] };

function raceThesisHtml(p) {
  const t = p.thesis;
  if (!t.title) return '';
  const [cls, label] = RACE_OUTCOME[p.outcome] || ['trim', 'Verdict to come'];
  return `<dl class="facts race-thesis">
      <dt>Why</dt><dd>${esc(t.why)}</dd>
      <dt>Expects</dt><dd>${t.target ? `${esc(p.ticker)} at ${fmtPrice(t.target, 'USD')}` : 'No price target,'} by ${fmtDay(t.by, true)}</dd>
      <dt>Wrong if</dt><dd>${esc(t.wrong_if)}</dd>
      ${t.no_exit ? `<dt>No exit price</dt><dd>${esc(t.no_exit)}</dd>` : ''}
      ${p.updates.map((u) => `<dt>${fmtDay(u.day)}</dt><dd>${esc(u.text)}</dd>`).join('')}
      ${p.closed ? `<dt>Verdict</dt><dd><span class="badge ${cls}">${label}</span> ${esc(p.lesson)}</dd>` : ''}
    </dl>`;
}

function racePositionHtml(p) {
  const paid = `${raceMoney(Math.abs(p.cost))} ${p.cost < 0 ? 'received' : 'paid'}`;
  return `<details class="position">
    <summary><span><b>${esc(p.ticker)}</b> ${esc(p.name)}${p.thesis.title ? `<em>${esc(p.thesis.title)}</em>` : ''}<small>${p.closed ? `${localDay(p.opened)} to ${localDay(p.closed)}${p.outcome ? `, ${RACE_OUTCOME[p.outcome][1].toLowerCase()}` : ''}` : paid}</small></span><strong class="${pnlClass(Math.round(p.pnl))}">${fmtWhole(p.pnl, 'USD')}</strong></summary>
    ${raceThesisHtml(p)}
    <p class="hint" style="margin:0 0 12px;">${p.closed ? `${paid}. ${p.close_reason ? `Closed: ${esc(p.close_reason)}` : ''}`
      : `${esc(p.company)} at ${fmtPrice(p.spot, 'USD')}. ${p.value < 0 ? `Closing it would cost ${raceMoney(-p.value)}` : `Worth ${raceMoney(p.value)} now`}. ${raceExits(p)}`}</p>
  </details>`;
}

const RACE_DID = { open: 'Opened', close: 'Closed', change: 'Changed' };

// What it found, and every option it weighed, taken or not
function raceLogHtml(r) {
  const weighed = r.considered || [];
  if (!weighed.length && !r.findings) return '';
  const passed = weighed.filter((x) => !x.chose).length;
  return `<details class="race-log"><summary>How it decided${weighed.length ? `: ${weighed.length} option${weighed.length === 1 ? '' : 's'} weighed, ${passed} passed on` : ''}</summary>
    ${r.findings ? `<p><b>What it found:</b> ${esc(r.findings)}</p>` : ''}
    ${weighed.map((x) => `<div class="race-option"><span class="badge ${x.chose ? 'buy' : ''}">${x.chose ? 'Chose' : 'Passed'}</span>
      <div><b>${esc(x.ticker)}</b> ${esc(x.idea)}<p>${esc(x.reason)}</p></div></div>`).join('')}</details>`;
}

const raceOrdersHtml = (orders) => `<ul>${orders.map((o) => `<li>${o.done ? `${RACE_DID[o.action] || ''} ${esc(o.text)}` : `Refused${o.ticker ? ` (${esc(o.ticker)})` : ''}: ${esc(o.text)}`}</li>`).join('')}</ul>`;

function raceRoundHtml(r) {
  if (r.status === 'error') return `<div class="race-round"><b>${localDay(r.at)}</b><p>No decision: ${esc(r.error)}</p></div>`;
  return `<div class="race-round"><b>${localDay(r.at)}</b>
    ${r.kind === 'late' ? `<p class="hint" style="margin:0 0 6px;"><b>Extra look before the close.</b> ${esc(r.alert.replaceAll('your first look', 'the first look'))}</p>` : ''}
    <p>${esc(r.note || 'No note.')}</p>
    ${r.orders.length ? raceOrdersHtml(r.orders) : '<p class="hint" style="margin:0;">No trades.</p>'}
    ${raceLogHtml(r)}</div>`;
}

function racePlayerHtml(p) {
  const head = `<div class="race-head"><h2><i class="legend-dot" style="background:${RACE_COLORS[p.ai]};"></i> ${esc(p.name)}</h2>${p.started ? `<div class="stat-num">${raceMoney(p.value)}</div>` : ''}</div>`;
  const last = p.rounds[0], earlier = p.rounds.slice(1);
  if (!p.started) {
    return `<section class="race-player" id="race-${p.id}">${head}
      <p class="subtitle">${p.connected ? 'Ready to start.' : `Not connected yet. It joins with ${raceMoney(RACE.start_cash)} in each account on the first trading day after it is.`}</p>${last ? raceRoundHtml(last) : ''}</section>`;
  }
  const against = p.spy_gain === null ? '' : ` The S&amp;P 500 did ${fmtPct(p.spy_gain)} in the same time.`;
  return `<section class="race-player" id="race-${p.id}">${head}
    <p class="subtitle"><b class="${pnlClass(Math.round(p.gain * 10))}">${fmtPct(p.gain)}</b> since ${fmtDay(p.started, true)}.${against} ${p.fall >= 0.05 ? `Its worst fall so far was ${p.fall.toFixed(1)}%.` : ''}</p>
    ${p.out ? `<p class="bet-why l3" style="margin:10px 0 0;">Out of the race: it fell ${RACE.safe_fall}% or more below its highest value.</p>` : ''}
    ${p.strategy ? `<h3 style="margin-top:16px;">${esc(p.strategy_name)}</h3><p style="margin:0 0 14px;">${esc(p.strategy)}</p>` : ''}
    <div>${p.positions.map(racePositionHtml).join('') || '<p class="subtitle">No open positions.</p>'}</div>
    <p class="race-cash"><span>Cash</span><span>${raceMoney(p.cash)}</span></p>
    ${p.closed.length ? `<details class="race-more"><summary>${p.closed.length} closed, ${fmtWhole(p.closed.reduce((s, x) => s + x.pnl, 0), 'USD')} together${p.judged.right + p.judged.wrong ? `. Thesis right in ${p.judged.right} of ${p.judged.right + p.judged.wrong}` : ''}</summary>${p.closed.map(racePositionHtml).join('')}</details>` : ''}
    ${last ? raceRoundHtml(last) : ''}
    ${earlier.length ? `<details class="race-more"><summary>Earlier decisions</summary>${earlier.map(raceRoundHtml).join('')}</details>` : ''}</section>`;
}

// ---------------------------------------------------------------------------
// Trades
// ---------------------------------------------------------------------------

function raceTradeHtml(t) {
  const p = RACE.accounts.find((a) => a.id === t.account), open = t.action === 'open', inwards = open ? t.amount < 0 : t.amount >= 0;
  const did = open ? (inwards ? 'Opened' : 'Bought') : (!inwards || t.reason.startsWith('Expired') ? 'Closed' : 'Sold');
  const result = t.pnl === null ? '' : `<b class="${pnlClass(Math.round(t.pnl))}">${fmtWhole(t.pnl, 'USD')}</b>${open ? ' so far' : ''}`;
  const [cls, verdict] = RACE_OUTCOME[t.outcome] || ['trim', 'Verdict to come'];
  return `<article class="trade">
      <div><p class="trade-who"><i class="legend-dot" style="background:${RACE_COLORS[p.ai]};"></i> ${esc(p.name)}</p>
        <h3>${did} ${esc(t.ticker)}</h3>
        <p>${esc(t.name)}</p>
        <p class="hint">${raceMoney(Math.abs(t.amount))} ${inwards ? 'received' : 'paid'}${result ? `, ${result}` : ''}</p></div>
      <div>${t.title ? `<h3>${esc(t.title)}</h3>` : ''}
        ${open ? `<p>${esc(t.why)}</p>
        <p class="hint">Expects ${t.target ? `${esc(t.ticker)} at ${fmtPrice(t.target, 'USD')}` : 'this'} by ${fmtDay(t.by, true)}. <b>Wrong if:</b> ${esc(t.wrong_if)}</p>`
    : `<p>${esc(t.reason || 'No reason given.')}</p>
        <p class="hint"><span class="badge ${cls}">${verdict}</span> ${esc(t.lesson)} Held since ${localDay(t.opened)}.</p>`}</div>
    </article>`;
}

const RACE_DAY = (x) => x.day || x.at.slice(0, 10); // in UTC, where one US trading day is always one date
const raceName = (id) => { const p = RACE.accounts.find((a) => a.id === id); return `<i class="legend-dot" style="background:${RACE_COLORS[p.ai]};"></i> ${esc(p.name)}`; };

function raceMonday(day) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
}

function raceDaysOn(day, n) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// How much an account, or the S&P 500, made from the first to the last of these days, in percent
function raceMade(id, from, to) {
  const points = RACE.values[id] || [], after = points.filter(([d]) => d >= from && d <= to).at(-1);
  const before = points.filter(([d]) => d < from).at(-1);
  return after ? (after[1] / (before ? before[1] : RACE.start_cash) - 1) * 100 : null;
}

const racePct = (v) => (v === null ? '—' : `<b class="${pnlClass(Math.round(v * 10))}">${fmtPct(v)}</b>`);

function raceMadeHtml(from, to) {
  return `<span class="race-readout">${raceStarted(RACE_STYLE).map((p) => `<span>${raceName(p.id)} ${racePct(raceMade(p.id, from, to))}</span>`).join('')}<span>S&amp;P 500 ${racePct(raceMade('spy', from, to))}</span></span>`;
}

const RACE_WEEK_PARTS = { well: 'Went well', badly: 'Went badly', change: 'Will change', kept: 'Kept its word?' };
const RACE_QUARTER_PARTS = { summary: 'The quarter', best: 'Best decision', worst: 'Worst decision', pattern: 'Habits', strategy: 'Strategy', change: 'Will change' };
const raceReviews = (kind, start) => RACE.reviews.filter((r) => r.kind === kind && r.start === start && r.account.endsWith(`-${RACE_STYLE}`));
// The quarterly page is linked once it has a review to read
const raceReviewed = () => RACE.reviews.some((r) => r.kind === 'quarter');
const raceReviewText = (r, parts) => `<dl class="look">${Object.entries(parts).filter(([k]) => r.text[k]).map(([k, label]) => `<dt>${label}</dt><dd>${esc(r.text[k])}</dd>`).join('')}</dl>`;

// A decision of a day on which the account traded nothing: one line, with the reason inside
function raceQuietHtml(r, open) {
  const failed = r.status === 'error';
  return `<details class="quiet"${open ? ' open' : ''}><summary>${raceName(r.account)} <b>${failed ? 'No decision' : 'No trades'}</b>${r.kind === 'late' ? ' in an extra look before the close' : ''}</summary>
    <p>${failed ? `It was asked, but ${esc(r.error)}` : esc(r.note || 'No reason given.')}</p>${r.orders.length ? raceOrdersHtml(r.orders) : ''}</details>`;
}

function raceWeekHtml(monday, items, newest) {
  const own = raceReviews('week', monday), critiques = raceReviews('critique', monday);
  const looks = raceStarted(RACE_STYLE).map((p) => ({ id: p.id, own: own.find((r) => r.account === p.id), critics: critiques.filter((c) => c.text[p.id]) })).filter((x) => x.own || x.critics.length);
  const days = [...new Set(items.map(RACE_DAY))];
  const count = items.filter((x) => x.action).length;
  return `<details class="week"${newest ? ' open' : ''}>
    <summary><h2>${fmtDay(monday)} to ${fmtDay(raceDaysOn(monday, 4), true)}</h2>${raceMadeHtml(monday, raceDaysOn(monday, 6))}<span class="hint">${count ? `${count} trade${count === 1 ? '' : 's'}` : 'No trades'}</span></summary>
    ${looks.length ? `<div class="looks">${looks.map((r) => `<section class="race-round"><h3>${raceName(r.id)}’s week</h3>${r.own ? raceReviewText(r.own, RACE_WEEK_PARTS) : ''}${r.critics.map((c) => `<div class="critic"><h4>${raceName(c.account)} criticizes</h4><p>${esc(c.text[r.id])}</p></div>`).join('')}</section>`).join('')}</div>` : ''}
    ${days.map((day, i) => {
    const today = items.filter((x) => RACE_DAY(x) === day);
    return `<h3 class="trade-day">${new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}</h3>
      ${today.filter((x) => x.action).map(raceTradeHtml).join('')}${today.filter((x) => !x.action).map((x) => raceQuietHtml(x, newest && i === 0)).join('')}`;
  }).join('')}</details>`;
}

function raceTradesHtml() {
  const mine = (list) => list.filter((x) => x.account.endsWith(`-${RACE_STYLE}`));
  const trades = mine(RACE.trades), all = [...trades, ...mine(RACE.quiet)].sort((a, b) => RACE_DAY(b).localeCompare(RACE_DAY(a)) || new Date(b.at) - new Date(a.at));
  if (!all.length) return '<div class="plate"><p>No trades yet.</p></div>';
  const weeks = [...new Set(all.map((x) => raceMonday(RACE_DAY(x))))];
  return `<div class="plate"><p class="subtitle">${trades.length} trade${trades.length === 1 ? '' : 's'} in the ${RACE_STYLE} accounts, week by week, with the reason each AI gave. Decisions not to trade are here too.</p>
    ${weeks.map((w, i) => raceWeekHtml(w, all.filter((x) => raceMonday(RACE_DAY(x)) === w), i === 0)).join('')}</div>`;
}

const RACE_GOAL = {
  aggressive: () => 'The biggest account at the end wins. Large swings are fine.',
  safe: () => `The biggest account at the end wins, but one that ever falls ${RACE.safe_fall}% below its highest value is out.`,
};

function raceShow(style) {
  RACE_STYLE = style;
  showPage();
}

function raceView(view) {
  RACE_VIEW = view;
  history.replaceState(null, '', view === 'trades' ? '#trades' : location.pathname);
  renderRace();
}

const racePills = (all, now, call) => `<div class="pills">${Object.entries(all).map(([id, name]) => `<button type="button" class="pill ${id === now ? 'active' : ''}" aria-pressed="${id === now}" onclick="${call}('${id}')">${name}</button>`).join('')}</div>`;

function renderRace() {
  const open = [...document.querySelectorAll('#viewRace details')].map((d) => d.open);
  const same = document.querySelectorAll('#viewRace details').length;
  const from = renderRace._shown, shown = `${RACE_VIEW} ${RACE_STYLE}`;
  renderRace._shown = shown;
  $('viewRace').innerHTML = `
    <div class="sea"><h1>The AI race</h1>
      <p class="about">Three AIs trade US stocks and options to see who makes the most. Each account starts with ${raceMoney(RACE.start_cash)} of pretend money and trades at real prices until ${fmtDay(RACE.end, true)}.</p>
      <h2 class="lead">${raceLead()}</h2>
      ${raceNextText() ? `<p>${raceNextText()}</p>` : ''}
      <div class="courses">${Object.keys(RACE_STYLES).map(raceCourseHtml).join('')}</div>
      ${RACE.at ? `<p class="hint">${RACE.closing ? `Closing prices of ${fmtDay(RACE.at)}` : `Prices from ${fmtWhen(RACE.at)}`}.</p>` : ''}</div>
    <div class="race-bar">${racePills(RACE_VIEWS, RACE_VIEW, 'raceView')}${racePills(RACE_STYLES, RACE_STYLE, 'raceShow')}${raceReviewed() ? '<a href="quarters.html">Quarterly reviews</a>' : ''}<p class="subtitle">${RACE_GOAL[RACE_STYLE]()}</p></div>
    ${RACE_VIEW === 'trades' ? raceTradesHtml() : `${raceChartHtml()}
    <div class="race-players">${raceOrder(raceOf(RACE_STYLE)).map(racePlayerHtml).join('')}</div>`}
    <details class="race-more race-rules"><summary>How the race works</summary>
      <ul>
        <li>Each AI runs two accounts, each starting with ${raceMoney(RACE.start_cash)}, and picks a strategy for each: US stocks and funds, bought or shorted, and options on them.</li>
        <li>A safe account may put at most 40% into one fund and 10% into one company, and can’t short shares without cover. It’s told to keep no more than about 10% in cash.</li>
        <li>They search the web, decide, and log the options they weighed: every trading day for the aggressive accounts, on Mondays and Thursdays for the safe ones. The exits they set are checked four times a day. Nothing is traded in the first hour after the US market opens.</li>
        <li>Since 30 December 2026, each AI also sees what it found and passed on in its last five decisions. Before that, it saw only its positions and short notes, and could forget its own research. It’s also told to look into a stock before deciding on it.</li>
        <li>After the last trading day of a week, each AI looks back on each account’s trades and decisions: what went well, what went badly, and one thing to change. It sees that change at every later decision, and says a week later whether it kept to it. After each quarter it writes a ${raceReviewed() ? '<a href="quarters.html">longer review</a>' : 'longer review'}. No trades are made then.</li>
        <li>Each AI also criticizes its rivals’ week, for you to read. That is the only time it sees their trades. The criticism isn’t shown to any AI, and the one who wrote it doesn’t remember it, so it can’t sway their decisions. They’re told not to look up this race or each other’s trades.</li>
        <li>An aggressive account gets one extra look about an hour before the close if it, or a stock it holds, moved 5% or more since that day’s first look, or if one of its positions hit an exit. It can then reduce, close or set exits, but not buy anything new.</li>
        <li>Every trade needs a thesis: what they expect, by when, why, and what would prove them wrong. A new aggressive one also needs an exit price, or the reason it has none. When it closes, they say whether the thesis was right.</li>
        <li>They buy at the asking price, sell at the bid, and pay fees: $0.65 for each option contract, $1 for each order in shares. Some prices are up to 20 minutes old.</li>
        <li>After the market closes, everything is valued once more at closing prices, and that is the day’s value on the chart. For an option, that is halfway between the last bid and ask in most cases. Nothing is bought or sold then.</li>
        <li>No borrowing, and no options that can lose more than the cash set aside for them.</li>
        <li>Dividends count, for the S&amp;P 500 too. Interest on cash and the cost of borrowing shares to short don’t.</li>
        <li>They all get the same information, and decide on their two accounts separately.</li>
        <li>No real order is ever placed. This is an experiment, not investment advice.</li>
      </ul></details>`;
  const now = [...document.querySelectorAll('#viewRace details')];
  if (now.length === same && from === shown) now.forEach((d, i) => { d.open = open[i]; });
  if (RACE.chart && $('raceSvg')) raceDay(-1);
}

window.addEventListener('resize', () => {
  clearTimeout(loadRace._size);
  loadRace._size = setTimeout(() => { if (RACE) showPage(); }, 150);
});

loadRace();
