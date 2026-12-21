import { backend } from './api.js';
import { parseGuess, bar, binIndex, dateForDay } from './scoring.js';

{
  const $ = (s) => document.querySelector(s);
  const app = $('#app');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // ---------- storage (best effort) ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const player = store.get('closecall:player', null) || (() => {
    const id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
    store.set('closecall:player', id);
    return id;
  })();

  const localDate = (d = new Date()) => {
    const p = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };

  // ---------- state ----------
  const LIMIT = 15000; // ms to answer each question
  // Testing: ?day=N plays puzzle #N today instead of today's puzzle.
  const testDay = Number(new URLSearchParams(location.search).get('day')) || 0;
  let S = { date: testDay > 0 ? dateForDay(testDay) : localDate(), n: 0, questions: [], results: [], started: {}, view: 'ask', i: 0, draft: '' };
  const key = () => `closecall:v1:${S.date}`;
  const save = () => {
    store.set(key(), { results: S.results, started: S.started });
    if (S.results.length === 5 && !testDay) {
      const h = store.get('closecall:history', {});
      h[S.date] = S.results.reduce((a, r) => a + r.score, 0);
      store.set('closecall:history', h);
    }
  };
  window.claude?.hot?.snapshot?.(() => ({ date: S.date, view: S.view, i: S.i, draft: S.draft }));

  // ---------- formatting ----------
  const isYear = (q) => q.unit === 'year';
  const answered = (r) => r.guess != null;
  const fmt = (v, q) => isYear(q) ? String(Math.round(v)) : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const fmtShort = (v, q) => isYear(q) ? String(Math.round(v)) :
    Number(v).toLocaleString('en-US', { notation: v >= 10000 ? 'compact' : 'standard', maximumSignificantDigits: 3 });
  const dateLabel = new Date(S.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const total = () => S.results.reduce((a, r) => a + r.score, 0);

  function streak() {
    const h = store.get('closecall:history', {});
    let n = 0;
    const d = new Date(S.date + 'T12:00:00');
    while (h[localDate(d)] !== undefined) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ---------- header ----------
  function header() {
    $('#meta').textContent = S.n ? `#${S.n} · ${dateLabel}` : 'Five questions. Get close.';
    $('#pips').innerHTML = S.questions.map((_, i) => {
      const cls = S.results[i] ? 'done' : (S.view === 'ask' && i === S.i ? 'now' : '');
      return `<li class="${cls}" aria-label="Question ${i + 1}${S.results[i] ? ', answered' : ''}"></li>`;
    }).join('');
  }

  // ---------- views ----------
  let clock;
  function ask() {
    const q = S.questions[S.i];
    if (!S.started[S.i]) { S.started[S.i] = Date.now(); save(); }
    const deadline = S.started[S.i] + LIMIT;
    app.innerHTML = `
      <section class="card">
        <div class="qhead">
          <p class="qno">Question ${S.i + 1} of 5</p>
          <p class="secs" id="secs" aria-live="off">15</p>
        </div>
        <div class="meter timer" id="timer" role="timer" aria-label="Time left"><i></i></div>
        <h2 class="prompt">${esc(q.prompt)}</h2>
        <form id="f" novalidate>
          <label class="field" for="guess">
            <input id="guess" name="guess" inputmode="decimal" autocomplete="off" enterkeyhint="go" placeholder="Your guess" aria-label="Your guess in ${esc(q.unit)}">
            <span class="unit">${esc(q.unit)}</span>
          </label>
          <p class="echo" id="echo"></p>
          <button id="go" type="submit">Lock it in</button>
        </form>
        <p class="muted small">15 seconds per question. When time runs out, whatever you’ve typed is locked in.</p>
      </section>`;
    const input = $('#guess');
    input.value = S.draft;
    const valid = (v) => Number.isFinite(v) && v >= q.min && v <= q.max;
    const echo = () => {
      S.draft = input.value;
      const v = parseGuess(input.value);
      $('#echo').className = 'echo';
      $('#echo').textContent = input.value && Number.isFinite(v) && String(v) !== input.value.trim() ? `= ${fmt(v, q)} ${q.unit}` : '';
    };
    input.addEventListener('input', echo);
    echo();

    let busy = false;
    async function submit(v) {
      if (busy) return;
      busy = true;
      clearInterval(clock);
      input.disabled = true;
      $('#go').disabled = true;
      $('#go').textContent = v == null ? 'Time’s up…' : 'Checking…';
      try {
        const r = await backend.guess(S.date, S.i, v, player);
        S.results[S.i] = r;
        S.draft = '';
        save();
        S.view = 'reveal';
        render();
      } catch (err) {
        busy = false;
        input.disabled = false;
        $('#go').disabled = false;
        $('#go').textContent = 'Lock it in';
        $('#echo').className = 'err';
        $('#echo').textContent = err.message || 'Could not reach the server. Try again.';
      }
    }

    $('#f').addEventListener('submit', (e) => {
      e.preventDefault();
      if (Date.now() >= deadline) return timeUp();
      const v = parseGuess(input.value);
      const msg = !input.value.trim() ? 'Type a number first.'
        : !Number.isFinite(v) ? 'That doesn’t look like a number.'
        : !valid(v) ? `Pick something from ${fmt(q.min, q)} to ${fmt(q.max, q)}.` : '';
      if (msg) { $('#echo').className = 'err'; $('#echo').textContent = msg; input.focus(); return; }
      submit(v);
    });

    // Out of time: lock in a valid typed number, otherwise no answer.
    function timeUp() {
      const v = parseGuess(input.value);
      submit(valid(v) ? v : null);
    }
    const bar = $('#timer i'), secs = $('#secs'), box = $('#timer');
    const tick = () => {
      const left = Math.max(0, deadline - Date.now());
      bar.style.width = (100 * left) / LIMIT + '%';
      secs.textContent = Math.ceil(left / 1000);
      box.classList.toggle('low', left <= 5000);
      secs.classList.toggle('low', left <= 5000);
      if (!left) timeUp();
    };
    clearInterval(clock);
    tick();
    if (!busy) clock = setInterval(tick, 100);
    if (matchMedia('(pointer:fine)').matches && !busy) input.focus();
  }

  function crowdBlock(q, r) {
    if (!r.counts) {
      return `<div class="crowd"><h3>Everyone’s guesses</h3>
        <p class="muted">The crowd chart couldn’t load here, but your score counts. Try again later to see how others did.</p></div>`;
    }
    const players = r.players ?? 0;
    const line = !answered(r) ? (players ? `${players.toLocaleString('en-US')} ${players === 1 ? 'player has' : 'players have'} guessed so far.` : 'Nobody has guessed yet today.')
      : r.beat == null ? 'You’re the first guess today. Check back later to see the crowd.'
      : `Closer than ${r.beat}% of ${players.toLocaleString('en-US')} players.`;
    return `
      <div class="crowd">
        <h3>Everyone’s guesses</h3>
        <p class="muted">${esc(line)}${r.sample ? ` Includes ${r.sample} sample guesses while we’re testing.` : ''}${r.notSaved ? ' Your guess couldn’t be added to the chart.' : ''}</p>
        <div class="chart" id="chart"><svg role="img" aria-label="Histogram of everyone’s first guesses with your guess and the answer marked"></svg><div class="tip"></div></div>
        <details class="table"><summary>Show as table</summary><div class="scroll"><table>
          <thead><tr><th>Guess range</th><th>Players</th></tr></thead>
          <tbody>${r.counts.map((c, i) => `<tr><td>${esc(rangeLabel(q, r.edges, i))}</td><td>${c}</td></tr>`).join('')}</tbody>
        </table></div></details>
      </div>`;
  }

  function rangeLabel(q, edges, i) {
    const n = edges.length - 1;
    if (i === 0) return `Under ${fmtShort(edges[1], q)}`;
    if (i === n - 1) return `${fmtShort(edges[n - 1], q)} or more`;
    return `${fmtShort(edges[i], q)} to ${fmtShort(edges[i + 1], q)}`;
  }

  function reveal(i, fromSummary) {
    const q = S.questions[i];
    const r = S.results[i];
    const last = S.results.length === 5;
    app.innerHTML = `
      <section class="card reveal">
        <div>
          <p class="qno">Question ${i + 1} of 5</p>
          <h2 class="prompt" style="margin:0">${esc(q.prompt)}</h2>
        </div>
        <dl class="nums">
          <div class="ans"><dt>Answer</dt><dd>${esc(fmt(r.answer, q))}</dd></div>
          <div><dt>You said</dt><dd>${answered(r) ? esc(fmt(r.guess, q)) : 'Time’s up'}</dd></div>
          <div><dt>Score</dt><dd>${r.score}${r.score === 100 ? ' 🎯' : ''}</dd></div>
        </dl>
        <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.score}" aria-label="Score"><i style="width:0"></i></div>
        <p class="fact">${esc(r.fact)}</p>
        ${crowdBlock(q, r)}
        <div class="row">
          ${fromSummary ? '<button id="back" class="alt">Back to results</button>'
            : `<button id="next">${last ? 'See my results' : 'Next question'}</button>`}
        </div>
      </section>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { app.querySelector('.meter i').style.width = r.score + '%'; }));
    if (r.counts) drawChart($('#chart'), q, r);
    $('#next')?.addEventListener('click', () => {
      if (last) S.view = 'summary'; else { S.view = 'ask'; S.i = S.results.length; }
      render();
      window.scrollTo({ top: 0 });
    });
    $('#back')?.addEventListener('click', () => { S.view = 'summary'; render(); });
    $(fromSummary ? '#back' : '#next')?.focus({ preventScroll: true });
  }

  function shareText() {
    const lines = S.results.map((r) => `${bar(r.score)} ${r.score}${r.score === 100 ? ' 🎯' : answered(r) ? '' : ' ⏰'}`);
    const site = backend.live && /^https?:/.test(location.protocol) ? '\n' + location.host : '';
    return `Close Call #${S.n} · ${total()}/500\n${lines.join('\n')}${site}`;
  }

  function summary() {
    const st = streak();
    app.innerHTML = `
      <section class="card">
        <p class="qno">Today’s score</p>
        <p class="total"><span class="big">${total()}</span><span class="muted">/ 500</span></p>
        <p class="muted" style="margin:0">${st > 1 ? `${st}-day streak.` : 'Come back tomorrow to start a streak.'}</p>
        <ol class="list">${S.results.map((r, i) => {
          const q = S.questions[i];
          return `<li>
            <span class="q">${esc(q.prompt)}</span>
            <span class="s">${r.score}</span>
            <span class="d">${answered(r) ? `You ${esc(fmtShort(r.guess, q))}` : 'Out of time'} · answer ${esc(fmtShort(r.answer, q))}</span>
            <span class="meter"><i style="width:${r.score}%"></i></span>
            <button class="alt" data-i="${i}">See the crowd</button>
          </li>`;
        }).join('')}</ol>
        <pre class="share" id="share">${esc(shareText())}</pre>
        <div class="row">
          <button id="copy">Copy result</button>
          ${backend.live && navigator.share ? '<button id="native" class="alt">Share…</button>' : ''}
          <button id="again" class="alt">Play again</button>
        </div>
        <p class="muted small">Retakes are scored, but only your first guesses count in everyone’s charts.</p>
        <p class="next">Next puzzle in <b id="cd"></b></p>
      </section>`;
    app.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
      S.view = 'review'; S.i = Number(b.dataset.i); render(); window.scrollTo({ top: 0 });
    }));
    $('#copy').addEventListener('click', async () => {
      const b = $('#copy');
      try { await navigator.clipboard.writeText(shareText()); b.textContent = 'Copied'; }
      catch {
        const sel = getSelection(); const rng = document.createRange();
        rng.selectNodeContents($('#share')); sel.removeAllRanges(); sel.addRange(rng);
        b.textContent = 'Selected: copy it now';
      }
      setTimeout(() => { b.textContent = 'Copy result'; }, 2500);
    });
    $('#again').addEventListener('click', () => {
      S.results = []; S.started = {}; S.draft = ''; S.view = 'ask'; S.i = 0;
      save();
      render(); window.scrollTo({ top: 0 });
    });
    $('#native')?.addEventListener('click', () => navigator.share({ text: shareText() }).catch(() => {}));
    countdown();
  }

  let cdTimer;
  function countdown() {
    clearInterval(cdTimer);
    const tick = () => {
      const el = $('#cd');
      if (!el) return clearInterval(cdTimer);
      const now = new Date();
      const mid = new Date(now); mid.setHours(24, 0, 0, 0);
      const s = Math.max(0, Math.floor((mid - now) / 1000));
      const p = (x) => String(x).padStart(2, '0');
      el.textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
      if (!testDay && localDate() !== S.date) location.reload();
    };
    tick();
    cdTimer = setInterval(tick, 1000);
  }

  // ---------- chart ----------
  // One series (everyone's guesses) in a neutral grey; the answer and your
  // guess are marked with labelled lines, so no legend is needed.
  function drawChart(box, q, r) {
    const svg = box.querySelector('svg');
    const tip = box.querySelector('.tip');
    const n = r.counts.length;
    const pos = (v) => { // value -> 0..1 across the chart
      const t = q.kind === 'log' ? Math.log(v / r.answer) / Math.log(r.edges[n] / r.answer)
        : (v - r.answer) / (r.edges[n] - r.answer);
      return Math.min(1, Math.max(0, (t + 1) / 2));
    };
    const draw = () => {
      const W = svg.clientWidth || 300, H = 170, top = 34, base = H - 26;
      const max = Math.max(1, ...r.counts);
      const bw = W / n, gap = Math.min(2, bw * 0.2);
      const mine = answered(r) ? binIndex(r.edges, r.guess) : -1;
      let out = `<line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)"/>`;
      r.counts.forEach((c, i) => {
        const h = c ? Math.max(3, ((base - top) * c) / max) : 0;
        const x = i * bw + gap / 2, w = bw - gap, y = base - h;
        const rad = Math.min(4, w / 2, h);
        if (h) out += `<path d="M${x},${base}V${y + rad}Q${x},${y} ${x + rad},${y}H${x + w - rad}Q${x + w},${y} ${x + w},${y + rad}V${base}Z" fill="${i === mine ? 'var(--mine)' : 'var(--bar)'}" opacity="${i === mine ? 0.85 : 1}"/>`;
      });
      const ax = pos(r.answer) * W, gx = answered(r) ? pos(r.guess) * W : -1e9;
      // Labels sit above their lines; when the two lines are close, each
      // label leans away from the other so they never overlap.
      const near = Math.abs(ax - gx) < 90;
      const right = gx >= ax;
      const mark = (x, color, label, anchor) => {
        const tx = anchor === 'start' ? x + 5 : anchor === 'end' ? x - 5 : x;
        return `<line x1="${x}" x2="${x}" y1="32" y2="${base}" stroke="${color}" stroke-width="2"/>` +
          `<text class="lab" x="${tx}" y="24" style="fill:${color}" text-anchor="${anchor}">${esc(label)}</text>`;
      };
      const edge = (x, a) => (x < 50 ? 'start' : x > W - 50 ? 'end' : a);
      if (answered(r)) out += mark(gx, 'var(--mine)', 'You', edge(gx, near ? (right ? 'start' : 'end') : 'middle'));
      out += mark(ax, 'var(--red)', `Answer ${fmtShort(r.answer, q)}`, edge(ax, near ? (right ? 'end' : 'start') : 'middle'));
      out += `<text x="0" y="${H - 6}">${esc(rangeLabel(q, r.edges, 0))}</text>`;
      out += `<text x="${W}" y="${H - 6}" text-anchor="end">${esc(rangeLabel(q, r.edges, n - 1))}</text>`;
      svg.innerHTML = out;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.onpointermove = (e) => {
        const rect = svg.getBoundingClientRect();
        const i = Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * n)));
        tip.textContent = `${rangeLabel(q, r.edges, i)}: ${r.counts[i]} ${r.counts[i] === 1 ? 'guess' : 'guesses'}`;
        tip.style.left = Math.min(rect.width - 70, Math.max(70, (i + 0.5) * (rect.width / n))) + 'px';
        tip.style.display = 'block';
      };
      svg.onpointerleave = () => { tip.style.display = 'none'; };
    };
    const ro = new ResizeObserver(draw);
    ro.observe(svg);
  }

  // ---------- boot ----------
  function render() {
    clearInterval(clock);
    header();
    if (S.view === 'summary') summary();
    else if (S.view === 'reveal') reveal(S.i, false);
    else if (S.view === 'review') reveal(S.i, true);
    else ask();
  }

  async function start(hot = {}) {
    try {
      const p = await backend.puzzle(S.date);
      S.n = p.n;
      S.questions = p.questions;
      const stored = store.get(key(), {});
      const saved = stored.results || [];
      S.started = stored.started || {};
      S.results = [];
      for (let i = 0; i < 5; i++) {
        const r = saved[i];
        if (r) S.results[i] = r; else break;
      }
      save();
      const same = hot.date === S.date;
      S.view = S.results.length === 5 ? 'summary' : 'ask';
      S.i = S.results.length;
      if (same && /^(reveal|review)$/.test(hot.view) && S.results[hot.i]) { S.view = hot.view; S.i = hot.i; }
      if (same) S.draft = hot.draft || '';
      render();
    } catch (e) {
      app.innerHTML = `<section class="card"><p class="err">${esc(e.message || 'Could not load today’s puzzle.')}</p><button id="retry">Try again</button></section>`;
      $('#retry').addEventListener('click', () => start());
    }
  }

  const hot = window.claude?.hot;
  if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
