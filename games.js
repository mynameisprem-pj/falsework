/* Mini-games: one for each world, each played with different controls. You predict first, then watch what really happens.
   Every wrong choice is a trap that belongs to a creature with that belief.
   A game has: make (rounds), title, scene, desk (controls), pick (judge a move) and done (what we just saw).
   pick returns { ok }, { trap: ruleId }, { note, miss } or { move: true }. All state is plain JSON in `P`. */
window.Games = A => {
  const { F, T, CAST, D, esc, creature } = A;
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), num = s => { const [a, b = 1] = String(s).split('/').map(Number); return a / b; };
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), one = a => a[int(0, a.length - 1)];
  const item = (k, P) => F.parse(k, P.rounds[P.n].q), wrong = (k, i) => shuffle(T[k].rules).map(r => ({ id: r.id, a: r.run(i) })).filter(x => x.a !== F.truth(k, i));
  const trapFor = (k, i, a, first) => (F.answerAs(k, first, i) === a ? first : (T[k].rules.find(r => r.run(i) === a) || {}).id);
  // Rounds that take turns using each rule as the trap.
  function rounds(k, count, fits = () => true, clean = () => true, options = 0) {
    const p = shuffle(F.pool(k, 400, int(1, 1e6))).filter(fits), ids = shuffle(T[k].rules.map(r => r.id)), out = [];
    for (let n = 0; out.length < count && n < 40; n++) {
      const id = ids[n % ids.length], hit = p.find(i => { const w = wrong(k, i).filter(x => clean(x.a)); return !out.some(o => o.q === i.text) && w.some(x => x.id === id) && new Set(w.map(x => x.a)).size >= Math.max(1, options); });
      if (!hit) continue;
      const w = wrong(k, hit).filter(x => clean(x.a)), mine = w.find(x => x.id === id), t = F.truth(k, hit);
      out.push({ q: hit.text, id, opts: shuffle([t, mine.a, ...[...new Set(w.map(x => x.a))].filter(a => a !== mine.a).slice(0, 1)]) });
    }
    return out;
  }
  const btn = (P, v, label, cls = '') => `<button class="${cls}" data-act="g" data-v="${esc(v)}"${P.tried.includes(v) ? ' disabled' : ''}>${label}</button>`;
  const options = P => `<div class="cards">${P.rounds[P.n].opts.map(o => btn(P, o, D(o))).join('')}</div>`;
  const choose = k => (P, v) => { const i = item(k, P); return v === F.truth(k, i) ? { ok: true } : { trap: trapFor(k, i, v, P.rounds[P.n].id) }; };
  const svg = (body, label) => `<svg class="play" viewBox="0 0 600 340" role="img" aria-label="${label}">${body}</svg>`;
  const G = {};

  // ---------- falling: bet, then watch ----------
  G.falling = {
    make: () => rounds('falling', 5), title: () => 'No air. Which lands first?', pick: choose('falling'),
    scene(P) {
      const i = item('falling', P), H = Math.max(...i.h), show = P.phase === 'show';
      return svg(`<path d="M0 318H600V340H0Z" fill="#1c1633"/>${[0, 1].map(n => {
        const x = 200 + n * 200, r = 16 + Math.sqrt(i.m[n]) * 3.400, d = i.h[n] / H * 225, y = 318 - r, s = n ? 1 : -1;
        return `<path d="M${x + s * 62} 318V${318 - d}M${x + s * 62} ${318 - d}H${x - s * (r * .6)}" stroke="#5a5470" stroke-width="10" fill="none" stroke-linecap="round" opacity="${show ? .45 : 1}"/><text class="t" x="${x + s * 74}" y="${322 - d / 2}" text-anchor="${n ? 'start' : 'end'}">${i.h[n]}m</text>
          <g class="${show ? 'drop' : ''}" style="--d:${-d}px;--t:${1.7 * Math.sqrt(i.h[n] / H)}s;transform:translateY(${show ? 0 : -d}px)"><circle cx="${x}" cy="${y - (show ? 0 : 5)}" r="${r}" fill="${n ? '#2f57d9' : '#d4213f'}" stroke="#1c1633" stroke-width="4"/><text class="t" x="${x}" y="${y - r - 14}" text-anchor="middle">${i.m[n]}kg</text></g>`; }).join('')}`, `${i.text}`);
    },
    desk(P) { const i = item('falling', P); return `<div class="cards">${[['a', '#d4213f'], ['b', '#2f57d9']].map(([s, c]) => btn(P, i[s], `<i class="blob" style="background:${c}"></i>${i[s].split(' ')[0]}`)).join('')}${btn(P, 'equal', 'Together')}</div>`; },
    done(P) { const i = item('falling', P); return i.h[0] === i.h[1] ? 'Together! Weight made no difference.' : `The ${Math.min(...i.h)}m one. It had less far to fall.`; }
  };

  // ---------- percentages: a climber ----------
  const heights = i => i.steps.reduce((h, [s, p]) => [...h, h[h.length - 1] * (1 + (s === '+' ? p : -p) / 100)], [i.n]);
  G.percentages = {
    make: () => rounds('percentages', 5, i => i.steps && i.steps.length <= 2 && i.steps.every(s => s[1] >= 20), a => /^\d+$/.test(a) && +a > 0, 2),
    title(P) { const i = item('percentages', P); return `Start at ${i.n}m. ${i.steps.map(([s, p], n) => `${n ? 'then ' : ''}${s === '+' ? 'climb' : 'slide'} ${p}%`).join(', ').replace(/^./, c => c.toUpperCase())}`; },
    pick: choose('percentages'), desk: P => `${P.phase === 'trap' ? '' : '<p class="hint">Where do you end up?</p>'}<div class="cards">${P.rounds[P.n].opts.map(o => btn(P, o, `${o}m`)).join('')}</div>`,
    scene(P) {
      const h = heights(item('percentages', P)), show = P.phase === 'show', top = Math.max(...h) * 1.12, y = v => 10 + v / top * 62, end = h[h.length - 1], mid = h[1];
      return `<div class="hill">${svg('<path d="M0 340 60 250 130 262 330 20 372 74 402 58 600 340Z" fill="#0b8577"/><path d="M330 20 372 74 356 84 334 66 312 82 290 68Z" fill="#fff"/>', 'A mountain')}
        ${(show ? [...new Set(h)] : [h[0]]).map((v, n) => `<span class="ledge l${n}" style="bottom:${y(v)}%;animation-delay:${n * .9}s"><b>${+v.toFixed(1)}m</b></span>`).join('')}
        <style>@keyframes climb{0%{bottom:${y(h[0])}%}42%,56%{bottom:${y(mid)}%}100%{bottom:${y(end)}%}}</style>
        <div class="climber${show ? ' up' : ''}" style="bottom:${y(show ? end : h[0])}%">${creature('sound', show ? 'happy' : 'idle')}</div></div>`;
    },
    done(P) { const i = item('percentages', P), h = heights(i); return i.steps.length > 1 ? `${i.steps[1][1]}% of ${+h[1].toFixed(1)}, not of ${i.n}. You end at ${+h[2].toFixed(1)}m.` : `${i.steps[0][1]}% of ${i.n} is ${+Math.abs(h[1] - i.n).toFixed(1)}. You end at ${h[1]}m.`; }
  };

  // ---------- equations: keep the balance level ----------
  const block = (x, y, label, w, c) => `<rect x="${x - w / 2}" y="${y - 46}" width="${w}" height="46" rx="9" fill="${c}" stroke="#1c1633" stroke-width="4"/><text class="t" x="${x}" y="${y - 14}" text-anchor="middle"${c === '#fff' || c === '#ffd23f' ? '' : ' style="fill:#fff"'}>${label}</text>`;
  function balance(bags, plus, right, x, moved) {
    const left = bags * x + plus, tilt = Math.sign(right - left) * 26, col = n => 150 + n * 300;
    const pan = (n, body) => `<g class="${moved ? 'sway' : ''}" style="--from:${n ? -tilt : tilt}px;transform:translateY(${n ? tilt : -tilt}px)"><path d="M${col(n)} 74 ${col(n) - 112} 236H${col(n) + 112}Z" fill="none" stroke="#1c1633" stroke-width="5" stroke-linejoin="round"/><path d="M${col(n) - 122} 236H${col(n) + 122}Q${col(n) + 100} 266 ${col(n)} 266T${col(n) - 122} 236Z" fill="#1c1633"/>${body}</g>`;
    const n = bags + (plus ? 1 : 0), w = Math.min(50, 190 / n), xs = i => 150 - (n * (w + 4)) / 2 + (w + 4) * (i + .5);
    return svg(`<path d="M300 74V312M210 316H390" stroke="#1c1633" stroke-width="14" stroke-linecap="round"/><path d="M150 ${74 - tilt}L450 ${74 + tilt}" stroke="#1c1633" stroke-width="14" stroke-linecap="round"/><circle cx="300" cy="74" r="15" fill="#d4213f" stroke="#1c1633" stroke-width="5"/>
      ${pan(0, Array.from({ length: bags }, (_, i) => block(xs(i), 236, 'x', w, '#d9367f')).join('') + (plus ? block(xs(bags), 236, plus, w, '#ffd23f') : ''))}${pan(1, block(450, 236, right, 84, '#fff'))}`, `Balance: ${bags}x${plus ? ` + ${plus}` : ''} on the left, ${right} on the right`);
  }
  G.equations = {
    make: () => [0, 1, 2].flatMap(n => { const a = int(2, 4), x = int(2, 6), b = n === 1 ? a * int(1, 2) : int(1, 9), c = a * x + b, q = `${a}x + ${b} = ${c}`;
      const traps = n === 1 ? ['half', 'sign'] : n ? ['join', 'sign'] : ['sign', 'join'];
      return [{ q, a, b, c, x, opts: shuffle(['ok', ...traps]) }, { q, a, b: 0, c: c - b, x, opts: shuffle(['ok', 'minus']) }]; }),
    title: P => (P.phase === 'show' ? 'Still level!' : P.phase === 'trap' ? 'It tipped!' : 'Get x alone. Keep it level'),
    scene(P) {
      const { a, b, c, x } = P.rounds[P.n], m = P.phase === 'ask' ? '' : P.last, v = { ok: b ? [a, 0, c - b] : [1, 0, c / a], sign: [a, 0, c + b], half: [1, b, (c / a)], join: [a + b, 0, c], minus: [1, 0, c - a] }[m] || [a, b, c];
      if (m === 'half') v[2] = +(c / a).toFixed(1);
      return balance(...v, x, !!m);
    },
    desk(P) { const { a, b, c, opts } = P.rounds[P.n];
      const label = { ok: b ? `Take ${b} off both sides` : `Share both sides into ${a}`, sign: `Move the ${b} to the other side`, half: `Share x’s and ${c} into ${a}, leave the ${b}`, join: `Squash ${a}x and ${b} into ${a + b}x`, minus: `Take ${a} away from ${c}` };
      return `<div class="cards tall">${opts.map(o => btn(P, o, label[o])).join('')}</div>`; },
    pick: (P, v) => { P.last = v; return v === 'ok' ? { ok: true } : { trap: v }; },
    done(P) { const { a, b, c } = P.rounds[P.n]; return b ? `${a}x = ${c - b}. Same change on both sides.` : `x = ${c / a}. Solved!`; }
  };

  // ---------- negatives: steer the submarine ----------
  G.negatives = {
    make: () => rounds('negatives', 5, i => i.op !== '×' && Math.abs(i.a) <= 6 && Math.abs(i.b) <= 6 && Math.abs(num(F.truth('negatives', i))) <= 10, a => Math.abs(num(a)) <= 10).map(r => ({ ...r, pos: F.parse('negatives', r.q).a })),
    title: P => `Steer to ${D(P.rounds[P.n].q)}`,
    scene(P) {
      const pos = P.rounds[P.n].pos, y = v => 170 - v * 15, line = v => `<path d="M${v % 5 ? 76 : 62} ${y(v)}H96" stroke="${v < 0 ? '#fff' : '#1c1633'}" stroke-width="${v % 5 ? 3 : 6}"/>${v % 5 ? '' : `<text class="t" x="52" y="${y(v) + 9}" text-anchor="end"${v < 0 ? ' style="fill:#fff"' : ''}>${D(v)}</text>`}`;
      return svg(`<rect width="600" height="340" rx="20" fill="#e6f5ff"/><path d="M0 170Q38 158 75 170T150 170 225 170 300 170 375 170 450 170 525 170 600 170V320A20 20 0 0 1 580 340H20A20 20 0 0 1 0 320Z" fill="#2f57d9"/><circle cx="520" cy="52" r="26" fill="#ffd23f"/><path d="M96 20V320" stroke="#8fa6e8" stroke-width="4"/>${Array.from({ length: 21 }, (_, i) => line(i - 10)).join('')}
        <g class="glide" style="--from:${y(P.was ?? pos)}px;transform:translateY(${y(pos)}px)"><path d="M96 0H226" stroke="#ff9c5b" stroke-width="4" stroke-dasharray="6 7"/><path d="M288 -28V-46H308" stroke="#1c1633" stroke-width="8" fill="none"/><rect x="222" y="-28" width="150" height="56" rx="28" fill="#ffd23f" stroke="#1c1633" stroke-width="5"/><path d="M372 -20 396 -30V30L372 20Z" fill="#d4213f" stroke="#1c1633" stroke-width="4"/><circle cx="262" cy="0" r="13" fill="#fff" stroke="#1c1633" stroke-width="4"/><text class="t big" x="320" y="11" text-anchor="middle">${D(pos)}</text></g>`, `Submarine at ${pos}`);
    },
    desk: P => `<div class="steer">${btn({ tried: [] }, 'up', '▲ Up')}${btn({ tried: [] }, 'down', '▼ Down')}${btn({ tried: [] }, 'stop', 'Stop here', 'go')}</div>`,
    pick(P, v) {
      const R = P.rounds[P.n], i = item('negatives', P);
      if (v !== 'stop') { P.was = R.pos; R.pos = Math.max(-10, Math.min(10, R.pos + (v === 'up' ? 1 : -1))); return { move: true }; }
      P.was = R.pos; if (String(R.pos) === F.truth('negatives', i)) return { ok: true };
      const id = trapFor('negatives', i, String(R.pos), R.id); return id ? { trap: id } : { note: R.pos === i.a ? `You haven’t moved yet. You start at ${D(i.a)}.` : `Not there. Start at ${D(i.a)}. Which way does ${i.op === '-' ? 'taking away' : 'adding'} ${D(i.b)} go?`, miss: R.pos !== i.a };
    },
    done(P) { const i = item('negatives', P), d = num(F.truth('negatives', i)) - i.a; return `${i.op === '-' ? 'Taking away' : 'Adding'} ${D(i.b)} means go ${d > 0 ? 'up' : 'down'} ${Math.abs(d)}.`; }
  };

  // ---------- decimals: dig on a number line ----------
  G.decimals = {
    make: () => rounds('decimals', 5, i => [i.a, i.b].every(v => +v > .04 && +v < .96) && Math.abs(i.a - i.b) >= .12).map(r => { const i = F.parse('decimals', r.q), s = shuffle([i.a, i.b]); return { ...r, find: s[0], mark: s[1], pos: 50 }; }),
    title: P => `The treasure is at ${P.rounds[P.n].find}`,
    scene(P) {
      const R = P.rounds[P.n], show = P.phase === 'show', X = v => 40 + v * 520, lab = show || P.help;
      return `<div class="beach">${svg(`<path d="M0 150Q150 116 300 146T600 136V340H0Z" fill="#ff9c5b"/><path d="M40 236H560" stroke="#1c1633" stroke-width="8" stroke-linecap="round"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${X(i / 10)} ${i % 10 ? 224 : 214}V${i % 10 ? 248 : 258}" stroke="#1c1633" stroke-width="5"/>${i % 10 && !lab ? '' : `<text class="t" x="${X(i / 10)}" y="288" text-anchor="middle">${i % 10 ? '.' + i : i / 10}</text>`}`).join('')}
        <path d="M${X(+R.mark)} 232V120" stroke="#1c1633" stroke-width="6"/><rect x="${X(+R.mark) - 46}" y="84" width="92" height="40" rx="9" fill="#fff" stroke="#1c1633" stroke-width="4"/><text class="t" x="${X(+R.mark)}" y="113" text-anchor="middle">${R.mark}</text>
        ${show ? `<g class="chest" style="transform-origin:${X(+R.find)}px 230px"><rect x="${X(+R.find) - 34}" y="186" width="68" height="46" rx="8" fill="#8f2413" stroke="#1c1633" stroke-width="5"/><path d="M${X(+R.find) - 34} 204H${X(+R.find) + 34}" stroke="#ffd23f" stroke-width="9"/><circle cx="${X(+R.find)}" cy="208" r="9" fill="#ffd23f" stroke="#1c1633" stroke-width="4"/><text class="t" x="${X(+R.find)}" y="172" text-anchor="middle">${R.find}</text></g>` : ''}`, `A line from 0 to 1 with a sign at ${R.mark}`)}
        ${show ? '' : `<label class="sr" for="dig">Where to dig for ${R.find}, in hundredths</label><input type="range" id="dig" min="0" max="100" value="${R.pos}">`}</div>`;
    },
    desk: () => `<div class="row"><p class="hint" style="margin:0;align-self:center">Slide the spade, then dig.</p>${btn({ tried: [] }, 'dig', 'Dig here', 'go')}</div>`,
    pick(P) {
      const R = P.rounds[P.n], i = item('decimals', P); R.pos = +document.getElementById('dig').value; const p = R.pos / 100, f = +R.find, m = +R.mark;
      if ((p > m) !== (f > m)) { const a = p > m ? R.find : R.mark, id = trapFor('decimals', i, a, R.id); if (id) return { trap: id }; }
      if (Math.abs(p - f) <= .06) return { ok: true };
      P.help = true; return { note: `Just sand. It’s further ${p < f ? 'right' : 'left'}.`, miss: true };
    },
    done(P) { const R = P.rounds[P.n]; return `${R.find} is ${+R.find < +R.mark ? 'left' : 'right'} of ${R.mark}, so it’s ${+R.find < +R.mark ? 'smaller' : 'bigger'}.`; }
  };

  // ---------- fractions: tap a tank, watch it fill ----------
  G.fractions = {
    make: () => rounds('fractions', 5, i => num(i.a) <= 1 && num(i.b) <= 1 && [i.a, i.b].every(v => +v.split('/')[1] <= 12)), title: () => 'Which tank will be fuller?', pick: choose('fractions'),
    scene(P) {
      const i = item('fractions', P), show = P.phase === 'show';
      return `<div class="tanks">${['a', 'b'].map((s, n) => { const [t, b] = i[s].split('/').map(Number), dup = i.a === i.b;
        return `<button class="tank" data-act="g" data-v="${i[s]}" aria-label="Tank ${i[s]}"${show || P.tried.includes(i[s]) ? ' disabled' : ''}>${show ? `<i class="water" style="height:${t / b * 100}%"></i>${Array.from({ length: b - 1 }, (_, j) => `<i class="cut" style="bottom:${(j + 1) / b * 100}%"></i>`).join('')}` : ''}<b>${i[s].replace('/', '<hr>')}</b></button>`; }).join('')}</div>`;
    },
    desk: P => `<div class="row"><p class="hint" style="margin:0;align-self:center">Tap a tank, or</p>${btn(P, 'equal', 'Both the same')}</div>`,
    done(P) { const i = item('fractions', P), t = F.truth('fractions', i); return t === 'equal' ? 'Exactly level. Same amount, cut differently.' : `${t} is fuller.`; }
  };

  // ---------- operations: load the ship in the right order ----------
  const calc = (a, o, b) => (o === '+' ? a + b : o === '-' ? a - b : o === '×' ? a * b : a / b);
  const total = t => { t = t.slice(); for (const lv of ['×÷', '+-']) for (let i = 1; i < t.length;) lv.includes(t[i]) ? t.splice(i - 1, 3, calc(+t[i - 1], t[i], +t[i + 1])) : (i += 2); return +t[0]; };
  const merge = (t, i) => [...t.slice(0, i - 1), String(calc(+t[i - 1], t[i], +t[i + 1])), ...t.slice(i + 2)];
  const safe = t => { const ok = [1, 3, 5].filter(i => i < t.length && Math.abs(total(merge(t, i)) - total(t)) < 1e-9); return ok.length && ok.every(i => { const m = merge(t, i); return m.every((x, j) => j % 2 || /^\d+$/.test(x)) && (m.length < 3 || safe(m)); }); };
  G.operations = {
    make: () => rounds('operations', 5, i => { const t = F.tokens(i.text); return !/[()]/.test(i.text) && t.length >= 5 && t.length <= 7 && total(t) >= 0 && safe(t) && [1, 3, 5].some(j => j < t.length && Math.abs(total(merge(t, j)) - total(t)) > 1e-9); }).map(r => ({ ...r, t: F.tokens(r.q) })),
    title: P => (P.phase === 'show' ? 'All aboard!' : 'Tap the sign to do first'),
    scene(P) {
      const R = P.rounds[P.n], show = P.phase === 'show';
      return `<div class="harbor${show ? ' sail' : ''}"><div class="ship">${svg('<path d="M300 120V20L390 104H300Z" fill="#fff" stroke="#1c1633" stroke-width="5"/><path d="M300 124V14" stroke="#1c1633" stroke-width="10"/><path d="M20 224H580L520 322H86Z" fill="#1c1633"/><path d="M46 262H556" stroke="#ff9c5b" stroke-width="8"/>', 'A ship')}
        <div class="crates">${R.t.map((x, i) => (i % 2 ? `<button class="op" data-act="g" data-v="${i}" aria-label="${{ '+': 'plus', '-': 'minus', '×': 'times', '÷': 'divided by' }[x]}, sign ${(i + 1) / 2}"${show || P.tried.includes(String(i)) ? ' disabled' : ''}>${D(x)}</button>` : `<b class="crate">${D(x)}</b>`)).join('')}</div></div><div class="sea"></div></div>`;
    },
    desk: P => `<p class="hint mono" style="margin:0 auto">${D(P.rounds[P.n].q)}</p>`,
    pick(P, v) {
      const R = P.rounds[P.n], i = +v, next = merge(R.t, i);
      if (Math.abs(total(next) - total(R.t)) < 1e-9) { R.t = next; P.tried = []; while (R.t.length === 3) R.t = merge(R.t, 1); return R.t.length === 1 ? { ok: true } : { move: true }; }
      const id = shuffle(T.operations.rules).sort((a, b) => (b.id === R.id) - (a.id === R.id)).find(r => { const s = []; F.evaluate(R.t, r.run.levels, s); return s[1] === next.join(' '); });
      return id ? { trap: id.id } : { note: `${D(R.t[i])} has to wait. Look for × and ÷ first, then go left to right.`, miss: true };
    },
    done(P) { return `${D(P.rounds[P.n].q)} = ${D(P.rounds[P.n].t[0])}`; }
  };

  // ---------- subtraction: predict, then pay the pirate ----------
  const split = n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  G.subtraction = {
    make: () => rounds('subtraction', 3, i => i.a < 500 && i.a - i.b > 0 && i.a - i.b < 400, a => +a > 0, 2).map(r => { const i = F.parse('subtraction', r.q); return { ...r, coins: split(i.a), owe: split(i.b) }; }),
    title(P) { const i = item('subtraction', P); return P.phase === 'show' ? 'Paid!' : P.pay ? `Now pay the pirate ${i.b}` : `You have ${i.a}. Pay the pirate ${i.b}`; },
    scene(P) {
      const { coins } = P.rounds[P.n];
      return `<div class="purse">${coins.map((n, d) => `<div class="pile"><div>${Array.from({ length: n }, () => `<i class="coin c${d}">${[100, 10, 1][d]}</i>`).join('')}</div>${P.pay && P.phase !== 'show' && d < 2 ? btn({ tried: n ? [] : [String(d)] }, String(d), `Break a ${[100, 10][d]}`) : `<small>${['hundreds', 'tens', 'ones'][d]}</small>`}</div>`).join('')}</div>`;
    },
    desk(P) { return P.pay ? `<div class="row">${btn({ tried: [] }, 'pay', `Pay ${item('subtraction', P).b}`, 'go')}</div>` : `${P.phase === 'trap' ? '' : '<p class="hint">How much will you have left?</p>'}${options(P)}`; },
    pick(P, v) {
      const R = P.rounds[P.n];
      if (!P.pay) { const r = choose('subtraction')(P, v); if (!r.ok) return r; P.pay = true; P.tried = []; return { move: true, note: 'Good call. Prove it with the coins.' }; }
      if (v !== 'pay') { const d = +v; R.coins[d]--; R.coins[d + 1] += 10; return { move: true }; }
      const d = [2, 1, 0].find(x => R.coins[x] < R.owe[x]); if (d !== undefined) return { note: `You owe ${R.owe[d]} ${['hundreds', 'tens', 'ones'][d]} but have ${R.coins[d]}. Break a bigger coin.` };
      R.coins = R.coins.map((c, x) => c - R.owe[x]); return { ok: true };
    },
    done(P) { const i = item('subtraction', P); return `Count what’s left: ${i.a - i.b}.`; }
  };

  // ---------- verbs: a time machine ----------
  G.verbs = {
    make: () => rounds('verbs', 5), title: () => 'What comes out in the past?', pick: choose('verbs'), desk: options,
    scene(P) {
      const i = item('verbs', P), show = P.phase === 'show', r = F.truth('verbs', i);
      return svg(`<path d="M20 262H580" stroke="#1c1633" stroke-width="12" stroke-linecap="round"/>${[60, 130, 470, 540].map(x => `<circle cx="${x}" cy="284" r="15" fill="#fff" stroke="#1c1633" stroke-width="5"/>`).join('')}
        <g class="${show ? 'into' : ''}"${show ? ' style="opacity:0"' : ''}><rect x="22" y="196" width="150" height="58" rx="12" fill="#fff" stroke="#1c1633" stroke-width="5"/><text class="t big" x="97" y="235" text-anchor="middle">${i.text}</text></g>
        <g class="${show ? 'outof' : ''}" style="opacity:${show ? 1 : 0}"><rect x="424" y="196" width="156" height="58" rx="12" fill="#ffd23f" stroke="#1c1633" stroke-width="5"/><text class="t big" x="502" y="235" text-anchor="middle">${show ? r : ''}</text></g>
        <g class="${show ? 'shake' : ''}"><path d="M196 300V130Q196 40 300 40T404 130V300Z" fill="#43329b" stroke="#1c1633" stroke-width="7"/><path d="M300 40V14" stroke="#1c1633" stroke-width="8"/><circle cx="300" cy="12" r="11" fill="#d4213f" stroke="#1c1633" stroke-width="4"/><circle cx="300" cy="132" r="56" fill="#fff" stroke="#1c1633" stroke-width="6"/><path class="${show ? 'spin' : ''}" d="M300 132V94M300 132L322 146" stroke="#d4213f" stroke-width="8" stroke-linecap="round" style="transform-origin:300px 132px"/><rect x="224" y="214" width="152" height="44" rx="10" fill="#1c1633"/><text class="t" x="300" y="244" text-anchor="middle" style="fill:#ffd23f">YESTERDAY</text></g>`, `Time machine with the verb ${i.text}`);
    },
    done(P) { const i = item('verbs', P); return `Yesterday I <b>${F.truth('verbs', i)}</b>.`; }
  };

  // ---------- playing any mini-game ----------
  const NAMES = { decimals: 'Dig', fractions: 'Tanks', operations: 'Load up', negatives: 'Submarine', subtraction: 'Pay up', percentages: 'Climb', equations: 'Balance', falling: 'Drop', verbs: 'Time machine' };
  const TIPS = { decimals: 'Find the treasure', fractions: 'Bet on the water', operations: 'First things first', negatives: 'Steer below zero', subtraction: 'Break some coins', percentages: 'Guess the height', equations: 'Keep it level', falling: 'Bet, then let go', verbs: 'Send verbs back' };
  const begin = k => ({ n: 0, miss: 0, phase: 'ask', tried: [], note: '', trap: '', rounds: G[k].make() });
  const clear = P => { P.phase = 'ask'; P.tried = []; P.note = ''; P.trap = ''; P.last = ''; P.pay = false; P.help = false; delete P.was; };
  function view(P, finish) {
    const g = G[P.topic], show = P.phase === 'show', trap = P.phase === 'trap' && CAST[`${P.topic}.${P.trap}`];
    const dots = `<div class="step" role="img" aria-label="Round ${P.n + 1} of ${P.rounds.length}">${P.rounds.map((_, i) => `<i class="${i < P.n || (i === P.n && show) ? 'on' : ''}"></i>`).join('')}</div>`;
    const desk = P.done ? `<h2 class="hint">${g.done(P)}</h2>${finish}` : show ? `<h2 class="hint">${g.done(P)}</h2><div class="row"><button class="go" data-act="gnext">Next</button></div>`
      : `${trap ? `<div class="gotcha" role="status">${creature(trap.key, 'happy')}<p><b>${trap.name}: “You think like me!”</b>${D(trap.rule.belief)} <span>Escape: try again.</span></p></div>` : P.note ? `<p class="hint" role="status"><b>${P.note}</b></p>` : ''}${g.desk(P)}`;
    return `<section class="game arcade ${trap ? 'trapped' : ''}"><div class="top"><h1>${g.title(P)}</h1>${dots}</div><div class="scene on-${P.phase}">${g.scene(P)}</div><div class="desk">${desk}</div></section>`;
  }
  // Returns the stars when the last round has just been won.
  function move(P, v) {
    if (P.phase === 'show') return 0;
    const r = G[P.topic].pick(P, v); P.note = r.note || '';
    if (r.trap) { P.phase = 'trap'; P.trap = r.trap; P.miss++; if (!['stop', 'dig'].includes(v)) P.tried.push(v); }
    else if (r.ok) { P.phase = 'show'; if (P.n === P.rounds.length - 1) { P.done = true; return P.miss === 0 ? 3 : P.miss <= 2 ? 2 : 1; } }
    else { if (r.miss) P.miss++; if (r.miss && !['stop', 'dig'].includes(v)) P.tried.push(v); if (P.phase === 'trap' && P.topic !== 'negatives') P.phase = 'ask'; else if (r.note || r.move) P.phase = 'ask'; }
    return 0;
  }
  const next = P => { P.n++; clear(P); };

  // ---------- boss battle: it asks, you answer, then you name its rule ----------
  function boss(k) {
    const rules = T[k].rules, long = T[k].long || 16, clean = a => T[k].kind !== 'number' || /^-?\d+$/.test(a);
    for (let go = 0; go < 30; go++) {
      const rule = one(rules).id, p = shuffle(F.pool(k, 400, int(1, 1e6))).filter(i => i.text.length <= long && clean(F.truth(k, i)) && clean(F.answerAs(k, rule, i))), items = [];
      let left = rules.map(r => r.id).filter(x => x !== rule);
      while (items.length < 7) {
        const trick = items.length === 2, use = p.filter(i => !items.some(x => x.text === i.text) && (F.answerAs(k, rule, i) === F.truth(k, i)) === trick && opts(k, i, rule).length > 1); if (!use.length) break;
        const keep = i => left.filter(x => F.answerAs(k, x, i) === F.answerAs(k, rule, i)), best = use.reduce((b, i) => (keep(i).length < keep(b).length ? i : b)); left = keep(best); items.push(best);
        if (items.length === 4 && left.length) break;
      }
      if (items.length === 7) return { rule, hp: 4, hearts: 3, n: 0, state: 'ask', msg: '', log: [], rounds: items.map(i => ({ q: i.text, opts: opts(k, i, rule) })) };
    }
    throw Error('no boss for ' + k);
  }
  function opts(k, i, rule) {
    if (T[k].kind === 'compare') return [i.a, i.b, 'equal'];
    const ok = a => T[k].kind === 'word' || /^-?\d+$/.test(a), t = F.truth(k, i), b = F.answerAs(k, rule, i);
    return shuffle([...new Set([t, b, ...wrong(k, i).map(x => x.a).filter(ok)])].slice(0, 3));
  }
  function strike(P, v) {
    const k = P.topic, R = P.rounds[P.n], i = F.parse(k, R.q), t = F.truth(k, i), says = F.answerAs(k, P.rule, i);
    P.log.push({ q: i.text, a: says, ok: says === t });
    if (v === t) { P.hp--; P.state = P.hp ? 'ask' : 'name'; P.msg = says === t ? 'Hmph. You weren’t fooled.' : 'Ouch!'; P.n++; }
    else { P.hearts--; P.trap = trapFor(k, i, v, P.rule); P.msg = 'Ha! Got you!'; P.state = P.hearts ? 'hurt' : 'lost'; }
  }
  const name = (P, id) => { if (id === P.rule) { P.state = 'won'; return P.hearts; } P.hearts--; (P.no = P.no || []).push(id); P.msg = 'Ha! That’s not my rule.'; if (!P.hearts) P.state = 'lost'; return 0; };
  return { G, NAMES, TIPS, begin, view, move, next, boss, strike, name };
};
