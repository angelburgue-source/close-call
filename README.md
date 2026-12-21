# Close Call

Five questions a day, each answered with a number. You score 0–100 per
question by how close you get, then see your guess on a chart of everyone's
guesses. The share text shows one accuracy bar per question:

```
Close Call #1 · 462/500
🟩🟩🟩🟩🟩 90
🟩🟩🟩🟩🟩 98
🟩🟩🟩🟩🟩 98
🟩🟩🟩🟩⬜ 88
🟩🟩🟩🟩⬜ 88
```

A mobile-first static page plus a small Cloudflare Worker and D1 database,
one deployment on Cloudflare.

**Live:** https://close-call.angelburgue.workers.dev

## Layout

| Path | What it is |
|---|---|
| `public/` | The page: `index.html`, `style.css`, `app.js` (game), `api.js` (talks to the Worker), `scoring.js` (shared with the Worker) |
| `src/worker.js` | API: `GET /api/puzzle`, `POST /api/guess`. Everything else is served from `public/` |
| `src/puzzles.js` | The questions and answers. Stays on the server, never in `public/` |
| `migrations/` | D1 schema |
| `claudeai/backend.js`, `scripts/build-claudeai.mjs` | Builds `dist/claude.html`, one file hosted as a claude.ai page, with guesses kept in that page's shared database (see below) |
| `test/` | `npm test` |

## How it works

- **Same puzzle for everyone.** Puzzle #1 is `EPOCH` in `src/puzzles.js`, and each local calendar day adds one. The server only opens dates within a day of UTC today, so nobody can read ahead.
- **Answers stay hidden.** The page gets prompts and units only. Submitting a guess returns that question's answer, fact and crowd chart.
- **Retakes allowed.** Players can replay today's puzzle as often as they like. Only each player's first guess per question is stored (`INSERT OR IGNORE` on day, question and a random browser id), so the crowd chart shows first tries; a retake is scored against that crowd without joining it.
- **Scoring** (`public/scoring.js`). Exact scores 100; otherwise a linear fall to 0 at the question's `tol`:
  - `kind: "linear"` (years, temperatures): `tol` is the distance in units that scores 0.
  - `kind: "log"` (counts, distances): `tol` is the factor that scores 0, so double and half score the same.
- **Sample crowd while testing.** With `SAMPLE_CROWD = "on"` in `wrangler.toml`, each chart also includes 35–60 generated guesses spread around the answer (`src/sample.js`), and the page says how many. They are never stored. Set it to `"off"` and push to launch with real guesses only.
- **Test any day.** With `TEST_DAYS = "on"` in `wrangler.toml`, `/?day=N` plays puzzle #N now (scores are kept per puzzle, and test days don't count toward the streak). Set it to `"off"` before launch, or players could read ahead.
- **Crowd chart.** 21 bins centred on the answer and spanning the 0-score range, so every chart reads the same way; outliers fall into the end bins. "Closer than X%" counts players with a lower score.

## Run locally

```sh
npm install
npm test
npm run dev            # http://localhost:8787
npm run build:claudeai # optional: dist/claude.html
```

## Deploy to Cloudflare

Deploys come straight from GitHub (Workers Builds), so no API token is needed:

1. In the Cloudflare dashboard, open **Workers & Pages** and select **Create application**.
2. Choose **Import a repository** (GitHub), authorize Cloudflare if asked, and pick `close-call`.
3. Keep the project name `close-call` (it must match `name` in `wrangler.toml`) and the
   default deploy command `npx wrangler deploy`. Select **Create and deploy**.

Cloudflare creates the D1 database on the first deploy, because `wrangler.toml`
names no `database_id`, and the Worker creates its table on first use. The game is
then live at `https://close-call.<your-subdomain>.workers.dev`, and every push to
`main` redeploys it. To use your own domain later, add it under the Worker's
**Settings → Domains & Routes**.

From a computer with Wrangler signed in, `npm run deploy` also works.

The free plan covers 100,000 API requests and 100,000 D1 writes a day; each
player uses 6 requests and up to 5 writes a day.

## Hosting on claude.ai (current)

Until it goes on Cloudflare, Close Call is hosted as a claude.ai page:
`npm run build:claudeai`, then upload `dist/claude.html` as the page. It
declares `db` with these rules, plus `user`:

```json
{ "db": { "rules": [
  { "path": "plays", "read": "view", "write": "owner" },
  { "path": "plays/{self}", "write": "interact" } ] },
  "user": {} }
```

Each player has one document, `plays/<id>`, holding their first guesses. Limits:
answers ship inside the page, and only people the owner shares the page with
can open it. Anyone the page is shared with can see the chart, but only people
invited as Contributors (or above) can add their guesses to it. Others still
play and score normally.

## Writing questions

Add a new day (an array of 5) at the end of `PUZZLES` in `src/puzzles.js`;
never reorder, or puzzle numbers shift. Until there is one entry per day,
days cycle through the list. **20 days are written** (puzzle #20 is 2027-01-08), so add more before then. `npm test`
checks each entry's shape and that every answer sits inside its allowed range.

Good questions have one stable, checkable answer (not populations or records
that change), a clear unit, and an answer most people can estimate but few
know exactly. Pick `tol` so a decent guess scores 50–80. Put the source in
your own notes; the fact line shows players the answer in context.

## Not built yet

- A rota of real questions (the main ongoing work), and an admin view to schedule them.
- Content pages ad networks expect: about, privacy policy, archive.
- Crews (private groups), as in the plan.
- Charts read up to 20,000 guesses per question. Past that, cache the histogram per question (KV or a counts table).
