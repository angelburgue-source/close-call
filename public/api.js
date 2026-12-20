// Live backend: talks to the Worker. The demo build swaps this file for
// demo/local.js, which scores in the browser against a simulated crowd.

async function call(path, init) {
  const res = await fetch(path, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

export const backend = {
  live: true,
  puzzle: (date, player) =>
    call(`/api/puzzle?date=${encodeURIComponent(date)}&player=${encodeURIComponent(player)}`),
  guess: (date, q, guess, player) =>
    call('/api/guess', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ date, q, guess, player }),
    }),
};
