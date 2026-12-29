{
  const F = window.Falsework, T = F.TOPICS, CAST = window.CAST, creature = window.creature, app = document.getElementById('app');
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const D = s => esc(s).replace(/-(?!i?ed\b)/g, '−');
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const KEYS = Object.keys(CAST).filter(k => k !== 'sound');
  const pools = {}, pool = k => (pools[k] = pools[k] || F.pool(k));
  const say = s => { document.getElementById('live').textContent = s; };

  // ---------- state: plain JSON, kept in this browser only ----------
  const fresh = () => ({ topic: 'decimals', quiz: {}, before: {}, cls: {}, solved: {}, streak: { last: 0, n: 0 }, game: null, me: null, seat: null, stars: {}, world: 'decimals', play: null });
  let S = fresh();
  const save = () => { try { localStorage.setItem('falsework-1', JSON.stringify(S)); } catch (e) { /* private mode */ } };

  // ---------- the daily case ----------
  const today = () => { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 1)) / 864e5) + 1; };
  // Step of 11 through 42 creatures: everyone appears once before anyone repeats, and topics change daily.
  const keyFor = day => KEYS[(((day * 11 + 17) % KEYS.length) + KEYS.length) % KEYS.length];
  const newGame = (key, day = 0) => ({ key, day, phase: 'ask', log: [], extra: 0, msg: '', mood: 'idle', seed: (day || Math.floor(Math.random() * 1e6)) });
  const score = g => g.log.length + g.extra;
  function par(key) { // fewest questions a careful detective would need, choosing the best split each time
    const { topic, id } = CAST[key]; let left = T[topic].rules.map(r => r.id), n = 0;
    while (left.length > 1 && n < 9) {
      let best = null;
      for (const item of pool(topic)) {
        const m = {}; left.forEach(x => { const a = F.answerAs(topic, x, item); (m[a] = m[a] || []).push(x); });
        const worst = Math.max(...Object.values(m).map(x => x.length));
        if (!best || worst < best.worst) best = { worst, next: m[F.answerAs(topic, id, item)] };
      }
      left = best.next; n++;
    }
    return n;
  }
  const chipsFor = g => { const r = F.rng(g.seed * 31 + g.log.length + g.extra), p = pool(CAST[g.key].topic).filter(i => i.text.length < (T[CAST[g.key].topic].long || 14) && !g.log.some(l => l.q === i.text));
    return [0, 1, 2].map(() => p.splice(Math.floor(r() * p.length), 1)[0].text); };

  function viewPlay() {
    const day = today();
    if (!S.game || (S.game.day && S.game.day !== day)) S.game = newGame(keyFor(day), day);
    const g = S.game, c = CAST[g.key], K = T[c.topic], n = esc(c.name);
    document.body.style.setProperty('--stage', c.stage);
    const intro = K.intro ? K.intro : K.kind === 'compare' ? 'Give me two numbers. I’ll tell you which is larger!' : 'Give me a sum. I’m never wrong!';
    const head = { ask: [`Something is wrong with ${n}’s ${K.thing || 'math'}`, g.log.length ? '' : `Ask anything. Work out ${n}’s secret rule.`], guess: [`What is ${n}’s rule?`, ''],
      catch: [`You found it. Now catch ${n} out`, ''], done: [`Case closed`, ''] }[g.phase];
    const form = (label, btn) => `<form class="ask" id="f"><label class="sr" for="ask">${label}</label><input id="ask" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${D(K.example)}"><button class="go">${btn}</button></form>`;
    const chips = () => chipsFor(g).map(q => `<button data-act="chip" data-v="${esc(q)}">${D(q)}</button>`).join('');
    let desk;
    if (g.phase === 'ask') desk = form(`Ask ${n}`, 'Ask') + `<div class="chips">${chips()}<button class="go end" data-act="guess"${g.log.length ? '' : ' disabled'}>I know the rule</button></div>`;
    else if (g.phase === 'guess') desk = `<div class="suspects">${K.rules.map(r => `<button data-act="pick" data-v="${r.id}">${esc(r.name)}</button>`).join('')}</div><div class="row" style="margin-top:12px"><button class="plain" data-act="back">Ask more questions</button></div>`;
    else if (g.phase === 'catch') desk = `<p>Write a new question that ${n} will get wrong.</p>` + form(`A question ${n} gets wrong`, 'Catch');
    else {
      const item = F.parse(c.topic, g.final), p = par(g.key);
      desk = `<div class="won"><div><h2>${D(g.final)}</h2>${window.picture(c.topic, item, c.id)}</div><div class="big">${score(g)}<small>${W.row(g.stars || 1)}<br>${score(g) === 1 ? 'question' : 'questions'}<br>Our detective: ${p}${g.day ? `<br>Streak: ${plural(S.streak.n, 'day')}` : ''}</small></div>
        <div class="row">${g.world ? '<button class="go" data-act="stage" data-v="impostor">Next: Impostor</button><button data-act="share">Share</button>' : '<button class="go" data-act="share">Share result</button>'}${g.world ? `<button data-act="world" data-v="${c.topic}">${W.land(c.topic)[0]}</button>` : '<button data-act="next">Next case</button>'}<a class="btn" href="#me">Test my own thinking</a></div></div>`;
    }
    return `<section class="game in-${g.phase}"><div class="top"><h1>${head[0]}</h1>${head[1] ? `<p>${head[1]}</p>` : ''}</div>
      <div class="who"><div class="bubble">${g.msg || intro}</div>${creature(g.key, g.mood)}</div>
      ${g.log.length ? `<ol class="clues" id="clues" aria-label="Clues">${g.log.map(l => `<li><span class="dot${l.ok ? '' : ' x'}">${l.ok ? '✓' : '✕'}<span class="sr">${l.ok ? 'right' : 'wrong'}</span></span>${D(l.q)} <b>${D(l.a)}</b></li>`).join('')}</ol>` : ''}
      <div class="desk">${desk}</div></section>`;
  }
  function ask(raw) {
    const g = S.game, c = CAST[g.key], item = F.parse(c.topic, raw);
    if (!item) { g.msg = `Huh? Ask me something like ${D(T[c.topic].example)}`; g.mood = 'think'; draw(); return false; }
    const a = F.answerAs(c.topic, c.id, item), t = F.truth(c.topic, item), ok = a === t, big = a === 'equal' ? T[c.topic].same || 'They’re equal!' : D(a) + '!';
    if (g.log.some(l => l.q === item.text)) { g.msg = 'You asked me that already.'; g.mood = 'think'; draw(); return false; }
    if (g.phase === 'catch') {
      if (ok) { g.extra++; g.msg = `<b>${big}</b>And that’s right. My rule works there!`; g.mood = 'say'; draw(); say(`${a}. That is right, so the rule survived.`); return true; }
      g.final = item.text; g.phase = 'done'; g.mood = 'happy'; g.msg = `Oh! I said ${a === 'equal' ? (c.topic === 'falling' ? 'a tie' : 'equal') : D(a)}, but it’s ${t === 'equal' ? (c.topic === 'falling' ? 'a tie' : 'equal') : D(t)}. Now I see!`;
      const s = score(g); S.solved[g.key] = Math.min(S.solved[g.key] || 99, s);
      const p = par(g.key); g.stars = s <= p + 1 ? 3 : s <= p + 3 ? 2 : 1; W.award(c.topic, 'case', g.stars);
      if (g.day && S.streak.last !== g.day) S.streak = { last: g.day, n: S.streak.last === g.day - 1 ? S.streak.n + 1 : 1 };
      draw(); say('Case closed.'); return true;
    }
    g.log.push({ q: item.text, a, ok }); g.msg = `<b>${big}</b>`; g.mood = 'say'; draw(); say(`${c.name} says ${a}. That is ${ok ? 'right' : 'wrong'}.`);
    const l = document.getElementById('clues'); l.scrollTop = l.scrollHeight; l.scrollLeft = l.scrollWidth; return true;
  }
  function pick(id) {
    const g = S.game, c = CAST[g.key];
    if (id === c.id) { g.phase = 'catch'; g.mood = 'caught'; g.msg = `“${D(c.rule.belief)}” What’s wrong with that?`; }
    else {
      g.extra++; g.phase = 'ask'; g.mood = 'idle';
      const no = g.log.find(l => F.answerAs(c.topic, id, F.parse(c.topic, l.q)) !== l.a);
      g.msg = no ? `Nope! Then I’d have said ${D(F.answerAs(c.topic, id, F.parse(c.topic, no.q)))} to ${D(no.q)}` : 'Nope! It fits so far, but ask me more.';
    }
    draw(); say(document.querySelector('.bubble').textContent);
  }

  // ---------- teachers: the creatures sit your quiz ----------
  const quizText = () => S.quiz[S.topic] ?? T[S.topic].sample.join('\n');
  const itemsOf = text => F.parseQuiz(S.topic, text).filter(x => x.item).map(x => x.item);
  function room() {
    const parsed = F.parseQuiz(S.topic, quizText()), items = parsed.filter(x => x.item).map(x => x.item), bad = parsed.filter(x => !x.item);
    const warn = bad.length ? `<p class="err">Can’t read “${esc(bad[0].line)}”. Write it like ${D(T[S.topic].example)}.</p>` : '';
    if (!items.length) return { title: 'Add a question to begin', out: warn };
    const a = F.audit(S.topic, items), n = items.length, miss = a.rows.filter(r => r.status !== 'caught');
    const cur = a.rows.find(r => r.rule.id === S.seat) || miss[0] || a.rows[0], ck = `${S.topic}.${cur.rule.id}`;
    const old = S.before[S.topic] && itemsOf(S.before[S.topic]);
    const changed = old ? items.filter(i => !old.some(o => o.text === i.text)).length : 0;
    return { title: miss.length ? `${miss.length} of ${a.total} wrong thinkers slip through this quiz` : 'Nobody slips through this quiz',
      out: `${warn}<div class="seats">${a.rows.map(r => { const k = `${S.topic}.${r.rule.id}`, b = r.status !== 'caught';
        return `<button class="seat" data-act="seat" data-v="${r.rule.id}" aria-pressed="${r === cur}"><span class="pill${b ? ' bad' : ''}">${r.score}/${n}</span><small>${CAST[k].name}</small>${creature(k, b ? 'happy' : 'caught')}</button>`; }).join('')}</div>
      <div class="tell" role="status">${creature(ck, 'say')}<div><p><b>“${D(cur.rule.belief)}”</b></p><p>Try next: ${D(cur.rule.teach)}</p></div></div>
      <details id="d1"><summary>${old ? `See every answer (${plural(changed, 'new question')})` : 'See every answer'}</summary><p>Yellow means right for the wrong reason. Losing one mark could be a slip, so a creature is only caught when it loses two.</p><div class="scroll" tabindex="0" role="region" aria-label="Every answer"><table><thead><tr><th></th>${items.map(i => `<th>${D(i.text)}</th>`).join('')}</tr></thead><tbody>${a.rows.map(r => `<tr><td>${CAST[`${S.topic}.${r.rule.id}`].name}</td>${r.answers.map((x, i) => `<td class="${r.right[i] ? 'fooled' : ''}">${D(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>
      <details id="d2"><summary>Group my class by how they think</summary>${classBox(items)}</details>` };
  }
  function viewTeachers() {
    document.body.style.setProperty('--stage', '#8fd3ff');
    const o = room();
    return `<section class="page"><h1 id="rt">${o.title}</h1><div class="topics" role="group" aria-label="Topic">${Object.keys(T).map(k => `<button data-act="topic" data-v="${k}" aria-pressed="${k === S.topic}">${T[k].name}</button>`).join('')}</div>
      <div class="room"><div><label for="quiz">Paste your quiz</label><textarea id="quiz" rows="8" spellcheck="false">${esc(quizText())}</textarea>
      <div class="row" style="margin-top:14px;justify-content:flex-start"><button class="go" data-act="repair">Fix this quiz</button>${S.before[S.topic] ? '<button data-act="undo">Undo</button>' : ''}<button data-act="copy">Copy</button></div></div><div id="out">${o.out}</div></div>
      <p style="margin-top:26px"><a href="#evidence">Does it work? See our tests</a></p></section>`;
  }
  const toAnswer = (v, k) => { if (T[k].kind === 'word') return /^[a-z]+$/i.test(v.trim()) ? v.trim().toLowerCase() : null; const m = v.trim().replace(/[−–]/g, '-').match(/^(-?\d+)(?:\/([1-9]\d*))?$/);
    if (!m) return null; const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)), n = +m[1], d = +(m[2] || 1), q = g(n, d) || 1; return d / q === 1 ? String(n / q + 0) : `${n / q}/${d / q}`; };
  const STUDENTS = ['Ama', 'Bilal', 'Chen', 'Divya', 'Elif', 'Femi', 'Grace', 'Hugo', 'Ines', 'Jonas', 'Kavya', 'Leo'];
  const sampleClass = items => { const r = T[S.topic].rules.map(x => x.id);
    return STUDENTS.map((n, i) => `${n}: ${items.map(q => F.answerAs(S.topic, i % 3 === 0 ? 'sound' : r[(i * 2 + Math.floor(i / 3)) % r.length], q)).join(', ')}`).join('\n'); };
  function classBox(items) {
    const own = S.cls[S.topic];
    return `<div class="room" style="margin:0 0 16px"><div><label for="cls">Name: answers in order</label><textarea id="cls" rows="9" spellcheck="false" style="font-size:16px">${esc(own ?? sampleClass(items))}</textarea>${own == null ? '<p style="font-size:15px;margin-top:6px">A made-up class. Paste yours over it.</p>' : '<button class="plain" data-act="clsreset">Use the made-up class</button>'}</div><div id="cout">${groups(own ?? sampleClass(items), items)}</div></div>`;
  }
  function groups(text, items) {
    const cmp = T[S.topic].kind === 'compare', skipped = [], m = new Map(); let total = 0, unsure = 0;
    for (const line of text.split('\n').filter(l => l.trim())) {
      const [name, rest = ''] = line.split(/[:\t](.*)/s), raw = rest.split(',').map(x => x.trim());
      const ans = raw.map((a, i) => !cmp ? toAnswer(a, S.topic) : !items[i] ? null : /^(equal|same|=)$/i.test(a) ? 'equal' : [items[i].a, items[i].b].includes(a) ? a : null);
      if (raw.length !== items.length || ans.includes(null)) { skipped.push(name.trim()); continue; }
      const post = F.posterior(S.topic, items.map((item, i) => ({ item, ans: ans[i] })));
      const live = post.filter(p => p.p >= post[0].p / 5).map(p => p.id), key = live.slice().sort().join();
      total++; if (live.length > 1) unsure++;
      if (!m.has(key)) m.set(key, { live, names: [] }); m.get(key).names.push(name.trim());
    }
    const label = id => (id === 'sound' ? 'Sound thinking' : id === 'other' ? 'No clear pattern' : F.rule(S.topic, id).name);
    return `${skipped.length ? `<p class="err">Needs ${plural(items.length, 'readable answer')} each: ${skipped.map(esc).join(', ')}</p>` : ''}<h2>${unsure ? `This quiz can’t explain ${unsure} of ${total} students` : `${plural(m.size, 'group')}`}</h2>
      ${[...m.values()].sort((a, b) => b.names.length - a.names.length).map(g => { const ids = g.live.filter(x => x !== 'other');
        return `<div class="group"><div class="faces">${ids.slice(0, 4).map(id => creature(id === 'sound' ? 'sound' : `${S.topic}.${id}`)).join('')}</div><div><h3>${g.live.length > 1 ? 'Could be any of these' : esc(label(g.live[0]))}</h3><p>${g.names.map(esc).join(', ')}</p></div></div>`; }).join('')}`;
  }

  // ---------- which creature thinks like me? ----------
  const full = me => me.log.map(l => ({ item: F.parse(me.topic, l.q), ans: l.ans }));
  const bank = me => { const r = F.rng(me.seed); return pool(me.topic).map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
  const newMe = topic => ({ topic, log: [], seed: Math.floor(Math.random() * 1e6) });
  function viewMe() {
    if (!S.me) S.me = newMe(S.game ? CAST[S.game.key].topic : S.topic);
    const me = S.me, K = T[me.topic], log = full(me);
    document.body.style.setProperty('--stage', '#ffb0c8');
    const tabs = `<div class="topics" role="group" aria-label="Topic">${Object.keys(T).map(k => `<button data-act="metopic" data-v="${k}" aria-pressed="${k === me.topic}">${T[k].name}</button>`).join('')}</div>`;
    if (!F.finished(me.topic, log)) {
      const item = F.nextItem(me.topic, log, bank(me));
      return `<section class="page" style="max-width:760px">${tabs}<div class="step" style="margin:16px 0" aria-label="${log.length} answered">${Array.from({ length: Math.max(F.MIN, log.length + 1) }, (_, i) => `<i class="${i < log.length ? 'on' : ''}"></i>`).join('')}</div>
        <h1 style="text-align:center;margin-bottom:22px">${K.ask}</h1>${K.kind === 'compare' ? `<div class="choices"><button data-act="mine" data-v="${item.a}">${item.a}</button><button data-act="mine" data-v="${item.b}">${item.b}</button><button class="eq" data-act="mine" data-v="equal">They’re equal</button></div>`
          : `<p class="q">${D(item.text)}</p><form class="ask" id="mf"><label class="sr" for="mine">Your answer</label><input id="mine" autocomplete="off" placeholder="Your answer"><button class="go">Next</button></form><p class="err" id="merr" role="status"></p>`}</section>`;
    }
    const v = F.verdict(me.topic, log), key = v.id === 'sound' ? 'sound' : `${me.topic}.${v.id}`;
    if (v.id === 'other') return `<section class="page">${tabs}<h1>No single rule fits your answers</h1><p style="margin-top:12px">Talk through a couple of them with someone. Saying it out loud often shows what happened.</p><div class="row" style="justify-content:flex-start"><button class="go" data-act="meagain">Try again</button></div></section>`;
    return `<section class="page" style="text-align:center">${tabs}<div style="width:min(210px,50vw);margin:16px auto">${creature(key, 'happy')}</div><h1>${v.id === 'sound' ? 'You think like Sage. No wrong rule fooled you.' : `You and ${CAST[key].name} may think alike`}</h1>
      ${v.id === 'sound' ? '' : `<p style="margin:12px auto">“${D(CAST[key].rule.belief)}” Does that sound like you? It’s a common idea, and you can beat it.</p>`}
      <div class="row" style="margin-top:20px">${v.id === 'sound' ? '<a class="btn go" href="#worlds">Explore the worlds</a>' : `<button class="go" data-act="beat" data-v="${key}">Beat ${CAST[key].name}’s rule</button>`}<button data-act="meagain">${v.id === 'sound' ? 'Go again' : 'That’s not me'}</button></div></section>`;
  }
  const mine = v => { S.me.log.push({ q: F.nextItem(S.me.topic, full(S.me), bank(S.me)).text, ans: v }); draw(); };

  // ---------- evidence ----------
  function viewEvidence() {
    document.body.style.setProperty('--stage', '#fff');
    const R = window.RESULTS, ts = Object.values(R.topics), mean = f => ts.reduce((s, t) => s + f(t), 0) / ts.length, pct = x => Math.round(x * 100) + '%';
    return `<section class="page"><h1>Tested on simulated students, not yet in a classroom</h1><div class="nums">
      <div class="big">${pct(mean(t => t.blind))}<small>of random ${R.length}-question quizzes let a wrong thinker slip through</small></div>
      <div class="big">${mean(t => t.edits).toFixed(1)}<small>questions swapped, on average, to fix a ${R.length}-question quiz</small></div>
      <div class="big">${pct(mean(t => t.slip['0.1'].adaptive))}<small>of simulated students matched correctly in about ${Math.round(mean(t => t.slip['0.1'].questions))} questions, with 1 answer in 10 a slip. Random questions: ${pct(mean(t => t.slip['0.1'].random))}</small></div></div>
      <h2>What to be careful about</h2><ul class="links"><li>Real students mix rules, so real accuracy will be lower.</li><li>Students guessing at random were given a wrong rule ${pct(mean(t => t.guesserLabelled))} of the time.</li><li>We only know the ${KEYS.length} rules in the cast.</li></ul>
      <h2 style="margin-top:28px">Research we build on</h2><ul class="links"><li><a href="https://doi.org/10.1207/s15516709cog0202_4">Brown and Burton (1978)</a>: math mistakes follow rules</li><li><a href="https://extranet.education.unimelb.edu.au/SME/TNMY/Decimals/Decimals/backinfo/abstracts/ste2003a.htm">Steinle and Stacey (2003)</a>: decimal misconceptions in more than 3,000 students</li><li><a href="https://aclanthology.org/2026.acl-long.690/">Chen, Liu and Sonkar (2026)</a>: misconceptions written as code</li><li><a href="https://arxiv.org/abs/2605.23925">Imran and Bulathwela (2026)</a>: right answers that hide wrong reasoning</li></ul></section>`;
  }

  // ---------- wiring ----------
  const openCase = (key, world) => { S.game = { ...newGame(key), world }; S.world = CAST[key].topic; go('play'); };
  const W = window.Worlds({ F, T, CAST, KEYS, D, esc, plural, pool, creature, say, openCase, state: () => S, draw: () => draw(), go: h => go(h), view: () => view() });
  const VIEWS = { ...W.views, play: viewPlay, teachers: viewTeachers, me: viewMe, evidence: viewEvidence };
  const view = () => { const h = location.hash.slice(1); return VIEWS[h] ? h : 'play'; };
  function draw() {
    const open = [...document.querySelectorAll('details[open]')].map(d => d.id);
    const f = document.activeElement?.closest?.('button[data-act]'), focus = f && `[data-act="${f.dataset.act}"][data-v="${f.dataset.v}"]`;
    app.innerHTML = VIEWS[view()]();
    if (focus) app.querySelector(focus)?.focus({ preventScroll: true });
    document.body.classList.toggle('dark', ['worlds', 'cases'].includes(view()));
    open.forEach(id => { const d = document.getElementById(id); if (d) d.open = true; });
    document.querySelectorAll('nav a').forEach(a => (a.hash.slice(1) === ({ world: 'worlds', stage: 'worlds', cases: 'worlds' }[view()] || (view() === 'play' && S.game.world ? 'worlds' : view())) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    save();
  }
  const go = h => { if (view() === h) { draw(); scrollTo(0, 0); } else location.hash = h; };
  const copy = async (text, b) => { const was = b.textContent; try { await navigator.clipboard.writeText(text); b.textContent = 'Copied!'; } catch (e) { b.textContent = 'Copy blocked'; } setTimeout(() => { b.textContent = was; }, 1600); };
  const ACT = {
    ...W.acts,
    chip: b => ask(b.dataset.v),
    guess() { S.game.phase = 'guess'; S.game.mood = 'think'; S.game.msg = 'You think you know my rule?'; draw(); },
    back() { S.game.phase = 'ask'; S.game.mood = 'idle'; S.game.msg = 'Go on, ask me another.'; draw(); },
    pick: b => pick(b.dataset.v),
    share(b) { const g = S.game, c = CAST[g.key];
      copy(`Falsework${g.day ? ` #${g.day}` : ''}: I caught ${c.name} in ${plural(score(g), 'question')}\n${g.log.map(l => (l.ok ? '🟩' : '🟥')).join('')}${'⬛'.repeat(g.extra)}🔎`, b); },
    next() { const left = KEYS.filter(k => !S.solved[k] && k !== S.game.key), from = left.length ? left : KEYS.filter(k => k !== S.game.key); S.game = newGame(from[Math.floor(Math.random() * from.length)]); draw(); scrollTo(0, 0); },
    open(b) { openCase(b.dataset.v, true); }, beat(b) { S.me = null; S.game = newGame(b.dataset.v); go('play'); },
    topic(b) { S.topic = b.dataset.v; S.seat = null; draw(); }, seat(b) { S.seat = b.dataset.v; draw(); },
    repair(b) { const items = itemsOf(quizText()); if (!items.length) return; const f = F.repair(S.topic, items);
      if (!f.changed.length) { b.textContent = 'Already good'; return; }
      S.before[S.topic] = quizText(); S.quiz[S.topic] = f.items.map(i => i.text).join('\n'); S.seat = null; draw(); say(document.getElementById('rt').textContent); },
    undo() { S.quiz[S.topic] = S.before[S.topic]; delete S.before[S.topic]; draw(); },
    copy: b => copy(quizText(), b), clsreset() { delete S.cls[S.topic]; draw(); },
    metopic(b) { S.me = newMe(b.dataset.v); draw(); }, mine: b => mine(b.dataset.v), meagain() { S.me = newMe(S.me.topic); draw(); }
  };
  app.addEventListener('click', e => { const b = e.target.closest('button[data-act]'); if (b) ACT[b.dataset.act](b); });
  app.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'mf') { const v = toAnswer(document.getElementById('mine').value, S.me.topic);
      if (v === null) { document.getElementById('merr').textContent = T[S.me.topic].kind === 'word' ? 'Type one word.' : 'Type a number, like 12 or −5.'; return; } mine(v); document.getElementById('mine')?.focus(); return; }
    if (e.target.id === 'wf') { const w = document.getElementById('wq').value, good = W.ask(w), n = document.getElementById('wq'); if (n) { if (!good) n.value = w; n.focus(); } return; }
    const raw = document.getElementById('ask').value, ok = ask(raw), i = document.getElementById('ask');
    if (i) { if (!ok) i.value = raw; i.focus(); }
  });
  app.addEventListener('input', e => {
    if (e.target.id === 'quiz') { S.quiz[S.topic] = e.target.value; delete S.before[S.topic]; const o = room(); document.getElementById('rt').textContent = o.title; document.getElementById('out').innerHTML = o.out; save(); }
    if (e.target.id === 'cls') { S.cls[S.topic] = e.target.value; document.getElementById('cout').innerHTML = groups(e.target.value, itemsOf(quizText())); save(); }
  });
  addEventListener('keydown', e => { const v = { ArrowUp: 'up', ArrowDown: 'down' }[e.key], b = v && document.querySelector(`.steer [data-v=${v}]`); if (b) { e.preventDefault(); b.click(); } });
  // "Today" always means today's case, even after a practice case.
  document.querySelector('nav a').addEventListener('click', () => { if (S.game && !S.game.day) { S.game = null; if (view() === 'play') draw(); } });
  addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
  const start = d => {
    let old = d && d.topic ? d : null;
    if (!old) try { old = JSON.parse(localStorage.getItem('falsework-1')); } catch (e) { /* start fresh */ }
    if (old && T[old.topic]) S = { ...fresh(), ...old };
    if (S.play && !S.play.v) S.play = null; // a stage saved by an older version
    draw();
  };
  window.claude?.hot?.snapshot?.(() => S);
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
