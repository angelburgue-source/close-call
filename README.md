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

## Layout

| Path | What it is |
|---|---|
| `public/` | The page: `index.html`, `style.css`, `app.js` (game), `api.js` (talks to the Worker), `scoring.js` (shared with the Worker) |
| `src/worker.js` | API: `GET /api/puzzle`, `POST /api/guess`. Everything else is served from `public/` |
| `src/puzzles.js` | The questions and answers. Stays on the server, never in `public/` |
| `migrations/` | D1 schema |
| `demo/local.js`, `scripts/build-demo.mjs` | Builds `dist/demo.html`, one file that plays offline with a simulated crowd. For previews only |
| `test/` | `npm test` |

## How it works

- **Same puzzle for everyone.** Puzzle #1 is `EPOCH` in `src/puzzles.js`, and each local calendar day adds one. The server only opens dates within a day of UTC today, so nobody can read ahead.
- **Answers stay hidden.** The page gets prompts and units only. Submitting a guess returns that question's answer, fact and crowd chart.
- **One try.** Guesses are stored with `INSERT OR IGNORE` keyed by day, question and a random player id from the browser. Sending a second guess returns the first. Clearing storage gets a new id, so this stops casual retries, not determined cheats; that's fine without leaderboards.
- **Scoring** (`public/scoring.js`). Exact scores 100; otherwise a linear fall to 0 at the question's `tol`:
  - `kind: "linear"` (years, temperatures): `tol` is the distance in units that scores 0.
  - `kind: "log"` (counts, distances): `tol` is the factor that scores 0, so double and half score the same.
- **Crowd chart.** 21 bins centred on the answer and spanning the 0-score range, so every chart reads the same way; outliers fall into the end bins. "Closer than X%" counts players with a lower score.

## Run locally

```sh
npm install
npm test
npm run db:local       # create the local D1 tables
npm run dev            # http://localhost:8787
npm run build:demo     # optional: dist/demo.html
```

## Deploy to Cloudflare

```sh
npx wrangler login
npx wrangler d1 create close-call   # paste the database_id into wrangler.toml
npm run db:remote
npm run deploy
```

Then add your domain under the Worker's Settings → Domains & Routes in the
Cloudflare dashboard. The free plan covers 100,000 API requests and 100,000
D1 writes a day; each player uses 6 requests and 5 writes a day.

## Writing questions

Add a new day (an array of 5) at the end of `PUZZLES` in `src/puzzles.js`;
never reorder, or puzzle numbers shift. Until there is one entry per day,
days cycle through the list, so **only 4 days are written so far**. `npm test`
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
