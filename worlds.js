/* Worlds: a map of topics, each with five stages that play differently. The mini-games are in games.js.
   app.js passes in its helpers and state as `A`. */
window.Worlds = A => {
  const { F, T, CAST, KEYS, D, esc, plural, pool, creature } = A, Play = window.Games(A), S = () => A.state(), shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const LAND = {
    decimals: ['Decimal Dunes', '#ffd23f', '<circle cx="236" cy="34" r="20" fill="#fff"/><path d="M0 104Q70 50 150 92T300 76V150H0Z" fill="#ff9c5b"/><path d="M0 126Q90 84 180 122T300 112V150H0Z" fill="#e8722f"/>'],
    fractions: ['Fraction Falls', '#8fd3ff', '<path d="M0 60H100V150H0ZM200 60H300V150H200Z" fill="#0b8577"/><path d="M100 66H200V150H100Z" fill="#fff"/><path d="M120 66V150M148 66V150M176 66V150" stroke="#8fd3ff" stroke-width="7"/><path d="M0 134H300V150H0Z" fill="#2f57d9"/>'],
    operations: ['Order Harbor', '#ff9c5b', '<path d="M214 118V40H234V118Z" fill="#fff"/><path d="M214 62H234V80H214Z" fill="#d4213f"/><path d="M208 40H240L224 20Z" fill="#1c1633"/><path d="M60 104H140L126 126H74Z" fill="#1c1633"/><path d="M98 100V44L134 96H98Z" fill="#fff"/><path d="M0 120Q38 108 75 120T150 120 225 120 300 120V150H0Z" fill="#2f57d9"/>'],
    negatives: ['Below Zero', '#cbbcff', '<path d="M20 124 90 30 150 124ZM130 124 206 48 280 124Z" fill="#43329b"/><path d="M90 30 113 62 96 56 84 68 70 57ZM206 48 228 70 208 66 190 76 184 70Z" fill="#fff"/><path d="M0 116Q150 100 300 116V150H0Z" fill="#fff"/>'],
    subtraction: ['Borrow Bay', '#ffb0c8', '<circle cx="150" cy="92" r="42" fill="#ffd23f"/><path d="M0 96H300V150H0Z" fill="#d9367f"/><path d="M116 108H184M128 120H172M138 132H162" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>'],
    percentages: ['Percent Peak', '#86e3b8', '<path d="M50 150 150 24 250 150Z" fill="#0b8577"/><path d="M150 24 176 57 156 52 144 62 126 55Z" fill="#fff"/><path d="M150 24V4L174 11 150 18" fill="#d4213f" stroke="#1c1633" stroke-width="3"/>'],
    equations: ['X Island', '#ffe27a', '<path d="M0 112H300V150H0Z" fill="#2f57d9"/><path d="M70 118Q150 74 230 118Z" fill="#ff9c5b"/><path d="M150 96Q144 66 158 42" stroke="#1c1633" stroke-width="8" fill="none"/><path d="M158 42Q130 26 112 46 136 40 158 42 176 20 200 40 178 38 158 42 176 48 184 70 166 58 158 42Z" fill="#0b8577"/><path d="M186 98l14 12M200 98l-14 12" stroke="#d4213f" stroke-width="6"/>'],
    falling: ['Gravity Gorge', '#b9c4d6', '<path d="M0 26H92L104 150H0ZM300 26H208L196 150H300Z" fill="#5a5470"/><circle cx="132" cy="72" r="17" fill="#1c1633"/><circle cx="172" cy="80" r="9" fill="#d4213f"/><path d="M122 38V16M140 40V10M172 58V34" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'],
    verbs: ['Verb Valley', '#ffbfa3', '<path d="M0 60Q80 90 150 134 220 90 300 60V150H0Z" fill="#c93a1e"/><path d="M0 98Q90 104 150 144 210 104 300 98V150H0Z" fill="#8f2413"/><path d="M104 22H196A10 10 0 0 1 206 32V58A10 10 0 0 1 196 68H160L146 84V68H104A10 10 0 0 1 94 58V32A10 10 0 0 1 104 22Z" fill="#fff"/><path d="M114 38H186M114 53H164" stroke="#1c1633" stroke-width="6" stroke-linecap="round"/>']
  };
  const land = k => `<svg class="land" viewBox="0 0 300 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${LAND[k][2]}</svg>`;
  const STAGES = [['game', '', ''], ['case', 'Mystery', 'Find the secret rule'], ['impostor', 'Impostor', 'Who is thinking straight?'], ['teach', 'Teach', 'Change their mind'], ['boss', 'Boss', 'It asks. You fight back']];
  const nameOf = (k, st) => (st === 'game' ? Play.NAMES[k] : STAGES.find(s => s[0] === st)[1]);
  const starsOf = (k, st) => (S().stars[`${k}.${st}`] || 0), total = k => STAGES.reduce((n, s) => n + starsOf(k, s[0]), 0);
  const row = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500 15.300 8.500 23 9.400 17.300 14.600 18.900 22.200 12 18.300 5.100 22.200 6.700 14.600 1 9.400 8.700 8.500Z" fill="${i <= n ? '#ffd23f' : '#fff'}" stroke="#1c1633" stroke-width="2" stroke-linejoin="round"/></svg>`).join('')}</span>`;
  const award = (k, st, n) => { S().stars[`${k}.${st}`] = Math.max(starsOf(k, st), n); };
  const stage = c => document.body.style.setProperty('--stage', c);

  // ---------- map and world pages ----------
  function viewWorlds() {
    stage('#1c1633');
    const got = Object.keys(T).reduce((n, k) => n + total(k), 0);
    return `<section class="page night"><h1>${Object.keys(T).length} worlds of wrong ideas</h1><p>${got ? `${got} of ${Object.keys(T).length * 15} stars` : 'Pick one. They’re all open.'}</p>
      <div class="map">${Object.keys(T).map((k, i) => { const star = KEYS.filter(x => CAST[x].topic === k)[i % 4];
        return `<button class="isle" style="background:${LAND[k][1]}" data-act="world" data-v="${k}"><span class="face">${creature(star, 'idle')}</span>${land(k)}<span class="sign"><b>${LAND[k][0]}</b><small>${T[k].name}</small></span><span class="tag">${total(k)}/15</span></button>`; }).join('')}</div></section>`;
  }
  function viewWorld() {
    const k = S().world; stage(LAND[k][1]);
    return `<section class="page"><button class="plain back" data-act="map">All worlds</button><h1>${LAND[k][0]}</h1><p>${T[k].name}</p>
      <ol class="path">${STAGES.map(([id, name, tip], i) => { const n = starsOf(k, id), next = !n && STAGES.slice(0, i).every(s => starsOf(k, s[0]));
        return `<li><button class="${next ? 'go' : ''}" data-act="stage" data-v="${id}"><b>${i + 1}</b><span>${name || Play.NAMES[k]}<small>${tip || Play.TIPS[k]}</small></span></button>${row(n)}</li>`; }).join('')}</ol>
      <h2>Who lives here</h2><div class="cast">${KEYS.filter(x => CAST[x].topic === k).map(x => { const s = S().solved[x];
        return `<button class="card${s ? '' : ' new'}" style="background:${CAST[x].stage}" data-act="open" data-v="${x}"><span>${CAST[x].name}</span><small>${s ? `Best: ${s}` : 'Unsolved'}</small>${creature(x, s ? 'happy' : 'idle')}</button>`; }).join('')}</div></section>`;
  }

  // ---------- setting up a stage ----------
  const run = (k, id, i) => F.answerAs(k, id, i), off = (k, id, i) => run(k, id, i) !== F.truth(k, i);
  const faces = (k, n) => shuffle(KEYS.filter(x => CAST[x].topic !== k)).slice(0, n); // faces from other worlds, so nobody is recognised
  function begin(k, st) {
    const P = { v: 2, topic: k, stage: st, log: [], extra: 0, seed: Math.floor(Math.random() * 1e6), done: false }, ids = shuffle(T[k].rules.map(r => r.id));
    if (st === 'impostor') { const f = faces(k, 3); P.bots = shuffle(['sound', ids[0], ids[1]]).map((id, i) => ({ id, face: f[i], out: false })); }
    if (st === 'game') Object.assign(P, Play.begin(k));
    if (st === 'boss') { Object.assign(P, Play.boss(k)); P.face = faces(k, 1)[0]; }
    if (st === 'teach') P.rounds = ids.slice(0, 3).map(id => { const p = shuffle(pool(k)).filter(i => i.text.length < (T[k].long || 16)), bad = p.find(i => off(k, id, i));
      return { id, picks: shuffle([bad, ...p.filter(i => !off(k, id, i) && i.text !== bad.text).slice(0, 2)]).map(i => i.text) }; });
    S().play = P;
  }

  // ---------- drawing a stage ----------
  const crown = '<svg class="crown" viewBox="0 0 100 60" aria-hidden="true"><path d="M8 54 4 14 30 32 50 4 70 32 96 14 92 54Z" fill="#ffd23f" stroke="#1c1633" stroke-width="6" stroke-linejoin="round"/></svg>';
  const say = (k, a) => (a === 'equal' ? T[k].same || 'Equal!' : D(a) + '!');
  const cost = P => P.log.length + P.extra;
  function form(P, btn) {
    const r = F.rng(P.seed * 7 + P.log.length), p = pool(P.topic).filter(i => i.text.length < (T[P.topic].long || 14) && !P.log.some(l => l.q === i.text));
    const chips = [0, 1, 2].map(() => p.splice(Math.floor(r() * p.length), 1)[0].text).map(q => `<button data-act="wchip" data-v="${esc(q)}">${D(q)}</button>`).join('');
    return `<form class="ask" id="wf"><label class="sr" for="wq">Your question</label><input id="wq" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${D(T[P.topic].example)}"><button class="go">${btn}</button></form><p class="oops" role="status">${P.err || ''}</p>${chips ? `<div class="chips">${chips}</div>` : ''}`;
  }
  const finish = (P, stars, extra = '') => { const i = STAGES.findIndex(s => s[0] === P.stage), nx = STAGES[i + 1];
    return `<div class="end">${row(stars)}${extra}<div class="row">${nx ? `<button class="go" data-act="stage" data-v="${nx[0]}">Next: ${nameOf(P.topic, nx[0])}</button>` : ''}<button data-act="world" data-v="${P.topic}">${LAND[P.topic][0]}</button><button data-act="stage" data-v="${P.stage}">Again</button></div></div>`; };
  const shell = (title, mid, desk, cls = '') => `<section class="game ${cls}"><div class="top"><h1>${title}</h1></div>${mid}<div class="desk">${desk}</div></section>`;
  const one = (face, mood, bubble, more = '') => `<div class="who"><div class="bubble">${bubble}</div>${more}${creature(face, mood)}</div>`;
  function viewStage() {
    const P = S().play; if (!P) return viewWorlds();
    const k = P.topic, last = P.log[P.log.length - 1]; stage(LAND[k][1]);
    if (P.stage === 'game') return Play.view(P, P.done ? finish(P, P.stars) : '');
    if (P.stage === 'impostor') {
      const mid = `<div class="trio">${P.bots.map((b, i) => `<div class="bot${b.out ? ' out' : ''}"><div class="bubble">${P.done ? (b.id === 'sound' ? 'You found me!' : 'My rule let me down.') : b.out ? 'Not me!' : last ? `<b>${say(k, last.a[i])}</b>` : i === 1 ? 'Ask us all!' : 'Hi!'}</div>${creature(b.face, P.done ? (b.id === 'sound' ? 'happy' : 'caught') : b.out ? 'caught' : last ? 'say' : 'idle')}${P.done || b.out ? '' : `<button data-act="accuse" data-v="${i}"${last ? '' : ' disabled'}>${CAST[b.face].name}</button>`}</div>`).join('')}</div>`;
      const table = P.log.length ? `<div class="scroll" tabindex="0" role="region" aria-label="Answers so far"><table><tbody>${P.log.slice().reverse().map(l => `<tr><td>${D(l.q)}</td>${l.a.map(a => `<td>${D(a)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
      return shell(P.done ? 'That’s the clear thinker' : 'Only one of us thinks straight', mid, P.done ? finish(P, P.stars) : `${P.msg ? `<p class="hint">${P.msg}</p>` : ''}${form(P, 'Ask all')}${table}`, 'in-trio');
    }
    if (P.stage === 'teach') {
      const n = P.log.length, R = P.rounds[Math.min(n, 2)], r = F.rule(k, R.id), face = `${k}.${R.id}`;
      if (P.done || P.shown) { const L = P.log[n - 1], id = P.rounds[n - 1].id, it = F.parse(k, L.q);
        return shell('Mind changed', one(`${k}.${id}`, 'happy', `Oh! I’d have said ${D(run(k, id, it))}.`), `<h2>${D(L.q)}</h2>${window.picture(k, it, id)}${P.done ? finish(P, P.stars) : '<div class="row"><button class="go" data-act="onward">Next student</button></div>'}`, 'in-done'); }
      return shell(`Which one will change ${CAST[face].name}’s mind?`, one(face, P.miss ? 'say' : 'idle', P.miss ? P.miss : `“${D(r.belief)}”`),
        `<div class="cards">${R.picks.map(q => `<button data-act="show" data-v="${esc(q)}"${(P.tried || []).includes(q) ? ' disabled' : ''}>${D(q)}</button>`).join('')}</div>`);
    }
    // boss
    const R = P.rounds[P.n], st = P.state, over = st === 'won' || st === 'lost', item = R && F.parse(k, R.q), says = item && F.answerAs(k, P.rule, item), rule = F.rule(k, P.rule);
    const word = a => (a === 'equal' ? (k === 'falling' ? 'Together' : 'Equal') : D(a));
    const hearts = `<div class="hearts" role="img" aria-label="You have ${plural(P.hearts, 'heart')}">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C2 13 1 9 1 6.500A5.500 5.500 0 0 1 12 5 5.500 5.500 0 0 1 23 6.500C23 9 22 13 12 21Z" fill="${i < P.hearts ? '#d4213f' : '#fff'}" stroke="#1c1633" stroke-width="2"/></svg>`).join('')}</div>`;
    const hp = `<div class="hp" role="img" aria-label="Boss strength ${P.hp} of 4">${[0, 1, 2, 3].map(i => `<i class="${i < P.hp ? 'on' : ''}"></i>`).join('')}</div>`;
    const clues = P.log.length && !over ? `<ol class="clues" id="clues" aria-label="What the boss said">${P.log.map(l => `<li><span class="dot${l.ok ? '' : ' x'}">${l.ok ? '✓' : '✕'}</span>${D(l.q)} <b>${D(l.a)}</b></li>`).join('')}</ol>` : '';
    const title = { ask: item && (k === 'verbs' ? `Yesterday I… (${D(R.q)})` : D(R.q)), hurt: D(R ? R.q : ''), name: 'It’s dizzy! What’s its rule?', won: 'Boss beaten', lost: 'The boss got away' }[st];
    const bubble = st === 'ask' ? `${P.msg ? `${P.msg} ` : ''}I say <b>${say(k, says)}</b>` : st === 'won' ? 'You found my rule? Impossible!' : P.msg;
    const trap = P.trap && CAST[`${k}.${P.trap}`];
    let desk = st === 'ask' ? `<p class="hint">Your turn. What’s right?</p><div class="cards">${R.opts.map(o => `<button data-act="strike" data-v="${esc(o)}">${word(o)}</button>`).join('')}</div>`
      : st === 'hurt' || st === 'lost' ? `${trap && item ? `<div class="gotcha">${creature(trap.key, 'happy')}<p><b>That’s how ${trap.name} thinks.</b>${D(trap.rule.belief)}</p></div>` : ''}${item && P.hp ? `<div>${window.picture(k, item, P.trap || P.rule)}</div>` : `<p class="hint">Its rule was: <b>${esc(rule.name)}</b>.</p>`}<div class="row">${st === 'hurt' ? '<button class="go" data-act="bossnext">Fight on</button>' : `<button class="go" data-act="stage" data-v="boss">Try again</button><button data-act="world" data-v="${k}">${LAND[k][0]}</button>`}</div>`
      : st === 'name' ? `<div class="suspects">${T[k].rules.map(x => `<button data-act="bossrule" data-v="${x.id}"${(P.no || []).includes(x.id) ? ' disabled' : ''}>${esc(x.name)}</button>`).join('')}</div>`
      : `<p class="hint"><b>${esc(rule.name)}.</b> ${D(rule.belief)}</p>${finish(P, P.stars)}`;
    if (st === 'hurt') desk = `<div class="hurt">${desk}</div>`;
    return shell(title, one(P.face, st === 'won' || st === 'name' ? 'caught' : st === 'hurt' || st === 'lost' ? 'happy' : 'say', bubble, crown + hp + hearts) + clues, desk, `boss ${st === 'ask' ? '' : st === 'hurt' || st === 'lost' ? 'in-done' : 'in-guess'}`);
  }

  // ---------- playing ----------
  function ask(raw) {
    const P = S().play, k = P.topic, item = F.parse(k, raw);
    P.err = ''; P.msg = '';
    if (!item) { P.err = k === 'verbs' ? 'I don’t know that verb. Try a common one, like jump.' : `Write it like ${D(T[k].example)}`; A.draw(); return false; }
    if (P.log.some(l => l.q === item.text)) { P.err = 'You’ve tried that one already.'; A.draw(); return false; }
    P.log.push({ q: item.text, a: P.bots.map(b => run(k, b.id, item)) });
    A.draw(); A.say(P.log[P.log.length - 1].a.join(', '));
    return true;
  }
  function end(P, stars) { P.done = true; P.stars = stars; award(P.topic, P.stage, stars); }
  const acts = {
    map() { A.go('worlds'); }, world(b) { S().world = b.dataset.v; A.go('world'); },
    stage(b) {
      const k = A.view() === 'stage' ? S().play.topic : S().world, st = b.dataset.v; S().world = k;
      if (st === 'case') { const all = KEYS.filter(x => CAST[x].topic === k), left = all.filter(x => !S().solved[x]); return A.openCase(shuffle(left.length ? left : all)[0], true); }
      begin(k, st); A.go('stage');
    },
    wchip: b => ask(b.dataset.v),
    accuse(b) {
      const P = S().play, i = +b.dataset.v, bot = P.bots[i], n = CAST[bot.face].name;
      if (bot.id === 'sound') end(P, cost(P) <= 3 ? 3 : cost(P) <= 5 ? 2 : 1);
      else { P.extra++; bot.out = true; const w = P.log.find(l => off(P.topic, bot.id, F.parse(P.topic, l.q)));
        P.msg = w ? `${n} got <b>${D(w.q)}</b> wrong. It’s ${D(F.truth(P.topic, F.parse(P.topic, w.q)))}.` : `${n} has a wrong rule. Your questions didn’t show it yet.`; }
      A.draw();
    },
    show(b) {
      const P = S().play, R = P.rounds[P.log.length], q = b.dataset.v, it = F.parse(P.topic, q);
      if (off(P.topic, R.id, it)) { P.log.push({ q }); P.miss = ''; P.tried = []; P.shown = true; if (P.log.length === 3) end(P, Math.max(1, 3 - P.extra)); }
      else { P.extra++; P.tried = [...(P.tried || []), q]; P.miss = `<b>${say(P.topic, F.truth(P.topic, it))}</b>Right! See? My rule works.`; }
      A.draw();
    },
    onward() { S().play.shown = false; A.draw(); },
    g(b) { const P = S().play, stars = Play.move(P, b.dataset.v); if (stars) end(P, stars); A.draw(); if (P.phase === 'show') { A.say(document.querySelector('.desk h2').textContent); (document.querySelector('[data-act=gnext]') || document.querySelector('.end button')).focus({ preventScroll: true }); } },
    gnext() { Play.next(S().play); A.draw(); },
    strike(b) { const P = S().play; Play.strike(P, b.dataset.v); A.draw(); A.say(document.querySelector('.game h1').textContent + '. ' + document.querySelector('.game .bubble').textContent); const c = document.getElementById('clues'); if (c) { c.scrollTop = c.scrollHeight; c.scrollLeft = c.scrollWidth; } },
    bossnext() { const P = S().play; P.n++; P.state = 'ask'; P.trap = ''; P.msg = ''; A.draw(); },
    bossrule(b) { const P = S().play, stars = Play.name(P, b.dataset.v); if (stars) end(P, stars); A.draw(); A.say(document.querySelector('.game .bubble').textContent); }
  };
  return { views: { worlds: viewWorlds, cases: viewWorlds, world: viewWorld, stage: viewStage }, acts, ask, award, row, land: k => LAND[k] };
};
