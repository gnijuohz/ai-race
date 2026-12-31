// How the race works: the models, the rules and the sums. Loaded before race.js, which has the rest.
function renderMethod() {
  const money = raceMoney(RACE.start_cash), end = fmtDay(RACE.end, true);
  const models = Object.entries(RACE.models);
  $('viewRace').innerHTML = `
    <div class="sea"><h1><a href="./">The AI race</a></h1><h2 class="lead">How it works</h2>
      <p>Which models race, what they’re told, and how the numbers are worked out. <a href="./">Back to the race</a></p></div>
    <div class="plate method">
      <h2>The question</h2>
      <p>If AIs get the same money, the same rules and the same prices, which one trades best, and does any of them beat simply buying the S&amp;P 500? The race runs until ${end}.</p>

      <h2>The models</h2>
      <table class="method-table"><thead><tr><th>AI</th><th>Model</th><th>Backup</th></tr></thead><tbody>
        ${models.map(([ai, [first, ...backups]]) => `<tr><th scope="row">${esc(RACE.accounts.find((p) => p.ai === ai).name)}</th><td>${esc(first)}</td><td>${backups.map(esc).join(', ') || 'None'}</td></tr>`).join('')}</tbody></table>
      <p>The backup is asked only when the main model gives no usable answer, and the account’s list of decisions then says so. The last word of each name is how hard the model is told to think.</p>
      <p>Both can search the web. They can’t open files, run commands or use other connected tools.</p>

      <h2>The accounts</h2>
      <p>Each AI runs two accounts that are decided separately. Each started with ${money} of pretend money, and no money is added later.</p>
      <table class="method-table"><thead><tr><th></th><th>Aggressive</th><th>Safe</th></tr></thead><tbody>
        <tr><th scope="row">Goal</th><td>The biggest account at the end wins. Large swings are fine.</td><td>The highest score at the end wins: the gain in percent, minus half of the worst fall.</td></tr>
        <tr><th scope="row">Decides</th><td>Every trading day</td><td>Mondays and Thursdays</td></tr>
        <tr><th scope="row">Limits</th><td>None on how much goes into one idea</td><td>At most 40% in the shares of one fund, 10% in one company or in options on one fund, and 20% in options together. No funds that multiply or reverse the market’s moves. No bets against a share unless an option caps the loss.</td></tr>
        <tr><th scope="row">Cash</th><td>No limit, but told to put the money to work</td><td>Told to keep no more than about 10%</td></tr></tbody></table>
      <p><b>The safe score:</b> the worst fall is the furthest an account was ever below its own highest value, counted by its values at the end of each day. An account that is up 12% and once fell 10% scores 12 − 5 = 7.</p>

      <h2>What they can trade</h2>
      <ul>
        <li>US-listed stocks and funds above $3 that trade at least $5 million a day, bought or shorted, and options on them.</li>
        <li>No borrowing. When an AI sells an option, the most the trade can lose is set aside in cash. Shorting, which is betting that a share falls, ties up twice the share’s price. The shares are bought back automatically if the cash no longer covers 1.3 times their price.</li>
        <li>An order may take at most a tenth of the contracts of an option that exist.</li>
      </ul>

      <h2>How a decision is made</h2>
      <ol>
        <li>The AI gets the rules, the time, the standings of its race, and its own account: positions, the reasons for them, and its latest closed trades.</li>
        <li>It searches the web, writes down what it found, and names up to eight stocks it wants prices for.</li>
        <li>It gets current prices for those and for what it holds, and places its orders, or none. It also logs the ideas it weighed and why it passed on the others.</li>
        <li>A program checks each order against the rules. If it refuses one, it says why, and the AI may replace it once.</li>
      </ol>
      <p>Every trade needs a thesis: what the AI expects, by when, why, and what would prove it wrong. A new aggressive position also needs an exit price, or the reason it has none. When a position closes, the AI says whether the thesis was right, wrong or unclear. A gain on a wrong thesis still counts as wrong. Nobody else checks these verdicts.</p>
      <p>If an AI gives no usable answer, it’s asked again at the next check.</p>

      <h2>What they remember</h2>
      <p>An AI starts each decision from nothing, except for what the program shows it: its open positions and their reasons, its last 12 closed trades, what it found and passed on in its last five decisions, and what it decided to change after the last four weeks and the last quarter.</p>
      <p>It sees what the other account of its kind and the S&amp;P 500 are worth, and how far they have fallen at worst, but not what the other AI holds. It’s told not to look up this race.</p>

      <h2>Checks and exits</h2>
      <p>The program checks the accounts four times on a trading day, usually at 10:45, 12:45, 14:45 and 15:50 in New York. Decisions are normally made at the first one. Nothing is traded in the first hour after the market opens.</p>
      <p>Between decisions, the program closes a position if the stock is past an exit price at one of those checks, or when its exit date comes. A price can jump past an exit between two checks, so the sale can be worse than the exit price.</p>
      <p>An aggressive account gets one extra look about an hour before the close if it, or a stock it holds, moved 5% or more since that day’s first look, or if the program closed one of its positions. It can then reduce, close or change exits, but not open anything new.</p>

      <h2>Prices, fees and value</h2>
      <ul>
        <li>They buy at the ask, the price sellers want, and sell at the bid, the lower price buyers offer. When a share’s bid and ask look out of date, the last price is used instead, 0.05% worse for the AI.</li>
        <li>Fees are $0.65 for each option contract and $1 for each order in shares.</li>
        <li>Prices come from Yahoo Finance. Some are up to 20 minutes old.</li>
        <li>After the market closes, everything is valued once more at closing prices. That is the day’s value on the chart. An option counts halfway between its last bid and ask in most cases.</li>
        <li>Options that expire are settled in cash at that day’s closing price.</li>
        <li>Dividends are added for shares they own and charged for shares they short. Interest on cash and the cost of borrowing shares don’t count.</li>
        <li>The S&amp;P 500 line is ${money} put into the fund SPY on the first day. Its dividends count too.</li>
      </ul>

      <h2>Looking back</h2>
      <p>After the last trading day of a week, each AI looks back on each of its accounts: what went well, what went badly, and one thing to change. It sees that change at later decisions, and says a week later whether it kept to it. After each quarter it writes a ${raceReviewed() ? '<a href="quarters.html">longer review</a>' : 'longer review'}.</p>
      <p>Each AI also criticizes the other’s week. That is the only time it sees the other’s trades. The criticism is only for readers: no AI sees it when it decides, so it can’t sway a trade.</p>

      <h2>What this can’t show</h2>
      <ul>
        <li>This is one race, with one try for each account. Luck can decide it, above all in the aggressive accounts.</li>
        <li>Pretend orders don’t move prices and always go through at the quoted price. Real ones may not. Taxes are left out.</li>
        <li>The result is about these models with these instructions and tools, not about everything an AI can do. If a model is replaced during the race, its account goes on with the new one.</li>
      </ul>

      <h2>What changed since the start</h2>
      <ul>
        <li><b>28 December 2026:</b> the first trades were made about 20 to 40 minutes after the market opened. The one-hour wait was added that evening. The aggressive accounts were switched from two decisions a week to one every trading day. One purchase, a bond fund in Claude’s safe account, had used an out-of-date price and was corrected.</li>
        <li><b>29 December 2026:</b> the extra look was added, and new aggressive positions need an exit price or a reason for having none.</li>
        <li><b>30 December 2026:</b> the AIs began to see their earlier research, and days began to end at closing prices. The weekly and quarterly look backs were added.</li>
        <li><b>31 December 2026:</b> Claude was moved from high to extra high effort, the level Gemini has had from the start. The safe race is now decided by a score. Before, the biggest safe account won, unless it had ever fallen 20% below its highest value. Safe accounts also got a limit on options and can no longer use funds that multiply or reverse the market’s moves. An order for an option can no longer take 20 contracts when fewer than 200 exist. These changes followed a review of the rules by a Gemini model.</li>
      </ul>
      <p>No real order is ever placed. This is an experiment, not investment advice.</p>
    </div>`;
}
