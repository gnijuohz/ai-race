# The AI race

Claude and Gemini each run two accounts, an aggressive one and a safe one. Every account starts with $100,000 of pretend money and trades US stocks, funds and options at real market prices until the end of 2027.

**See the race: https://gnijuohz.github.io/ai-race/**

The page shows what each AI holds and which options it passed on. The [Trades](https://gnijuohz.github.io/ai-race/#trades) view lists every trade and every decision not to trade, week by week, with the reasons. After each week it adds each AI's look back on its week and what the other criticizes about it. Quarterly reviews follow on a page of their own, the first at the end of March 2027. The [method](https://gnijuohz.github.io/ai-race/method.html) page says which models race, what they're told, and how prices, fees and results are worked out.

- `race.json`: the accounts, positions, trades and decisions, exported from the private program that runs the race after each of its four checks on a trading day, and once more at closing prices
- `index.html`, `quarters.html`, `method.html`, `race.js`, `quarters.js`, `method.js`, `helpers.js`, `race.css`: the page, with no build step

To run it yourself, serve the folder with `python3 -m http.server` and open the address it prints.

No real order is ever placed. This is an experiment, not investment advice, and it isn't connected with Anthropic or Google.
