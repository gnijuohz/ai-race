// Quarter by quarter: how each account did, and what its AI says about it. Loaded before race.js, which has the rest.
function quarterAccountHtml(p, start, end) {
  const inside = RACE.trades.filter((t) => t.account === p.id && RACE_DAY(t) >= start && RACE_DAY(t) <= end);
  const closed = inside.filter((t) => t.action === 'close'), right = closed.filter((t) => t.outcome === 'right').length, wrong = closed.filter((t) => t.outcome === 'wrong').length;
  const made = raceMade(p.id, start, end), spy = raceMade('spy', start, end), review = raceReviews('quarter', start).find((r) => r.account === p.id);
  return `<section class="race-player">
    <div class="race-head"><h2>${raceName(p.id)}</h2><div class="stat-num">${racePct(made)}</div></div>
    <dl class="facts quarter-facts"><dt>S&amp;P 500</dt><dd>${racePct(spy)}</dd><dt>Trades</dt><dd>${inside.length}</dd>
      <dt>Theses right</dt><dd>${right + wrong ? `${right} of ${right + wrong} judged` : 'None judged yet'}</dd></dl>
    ${review ? raceReviewText(review, RACE_QUARTER_PARTS) : ''}</section>`;
}

function renderQuarters() {
  const players = raceStarted(RACE_STYLE);
  $('viewRace').innerHTML = `
    <div class="sea"><h1><a href="./">The AI race</a></h1><h2 class="lead">Quarter by quarter</h2>
      <p>How each account did, and what the AI that runs it says about it. <a href="./">Back to the race</a></p></div>
    <div class="race-bar">${racePills(RACE_STYLES, RACE_STYLE, 'raceShow')}</div>
    ${RACE.quarters.map(([start, end], i) => {
    const reviewed = raceReviews('quarter', start).length;
    return `<div class="plate"><h2>${fmtDay(start, true)} to ${fmtDay(end, true)}</h2>
      ${reviewed ? '' : `<p class="subtitle">${i === 0 ? `So far. The AIs write their reviews after the close on ${fmtDay(end, true)}.` : 'No reviews were written.'}</p>`}
      <div class="race-players">${players.map((p) => quarterAccountHtml(p, start, end)).join('')}</div></div>`;
  }).join('')}`;
}
