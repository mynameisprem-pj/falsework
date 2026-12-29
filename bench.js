/* Simulation study. Run: node bench.js   (writes results.js, which the page reads)
   Synthetic students only: this measures the method, not classroom impact. */
const fs = require('fs'), { execFile } = require('child_process'), F = require('./engine.js');
const only = process.argv[2], r = F.rng(2026 + Object.keys(F.TOPICS).indexOf(only)); // one process for each topic
const QUIZZES = 2000, REPAIRS = 100, STUDENTS = 200, LEN = 10;
const one = a => a[Math.floor(r() * a.length)];
const shuffle = a => a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const respond = (k, id, item, slip) => {
  const good = id === 'guess' ? null : F.answerAs(k, id, item);
  if (good !== null && r() >= slip) return good;
  // Half of all slips land on an answer that some other rule would give: the hard case.
  const lures = id === 'guess' ? [] : ['sound', ...F.TOPICS[k].rules.map(x => x.id)].map(x => F.answerAs(k, x, item)).filter(x => x !== good);
  if (lures.length && r() < 0.5) return one(lures);
  if (F.TOPICS[k].kind === 'compare') return one([item.a, item.b, 'equal'].filter(x => x !== good));
  if (F.TOPICS[k].kind === 'word') return item.text + one(['s', 'en', 'ing', 'eded']);
  return String(+F.truth(k, item) + one([-10, -3, -2, -1, 1, 2, 3, 10]));
};
function study(k) {
  const T = F.TOPICS[k], bank = F.pool(k, 600, 99), cand = F.pool(k);
  let blind = 0, top = 0, fixed = 0, edits = 0, added = 0;
  for (let i = 0; i < QUIZZES; i++) {
    const q = shuffle(bank).slice(0, LEN), a = F.audit(k, q);
    if (a.caught < a.total) blind++;
    if (a.rows.some(x => x.score >= 0.7 * LEN)) top++;
    if (i < REPAIRS) { const f = F.repair(k, q), b = F.audit(k, f.items); if (b.caught === b.total) fixed++; edits += f.changed.length; added += f.added; }
  }
  const ids = ['sound', ...T.rules.map(x => x.id)], res = {};
  for (const slip of [0, 0.1, 0.2]) {
    let ok = 0, rnd = 0, qs = 0, n = 0;
    for (const id of ids) for (let s = 0; s < STUDENTS; s++) {
      const log = [], c = shuffle(cand);
      while (!F.finished(k, log)) { const item = F.nextItem(k, log, c); log.push({ item, ans: respond(k, id, item, slip) }); }
      const flat = c.slice(0, log.length).map(item => ({ item, ans: respond(k, id, item, slip) }));
      ok += F.verdict(k, log).id === id; rnd += F.verdict(k, flat).id === id; qs += log.length; n++;
    }
    res[slip] = { adaptive: ok / n, random: rnd / n, questions: qs / n };
  }
  let accused = 0;
  for (let s = 0; s < STUDENTS; s++) {
    const log = [], c = shuffle(cand);
    while (!F.finished(k, log)) { const item = F.nextItem(k, log, c); log.push({ item, ans: respond(k, 'guess', item, 0) }); }
    accused += !['other', 'sound'].includes(F.verdict(k, log).id);
  }
  return { blind: blind / QUIZZES, pass70: top / QUIZZES, fixed: fixed / REPAIRS, edits: edits / REPAIRS, added: added / REPAIRS, slip: res, guesserLabelled: accused / STUDENTS };
}
if (only) console.log(JSON.stringify(study(only)));
else Promise.all(Object.keys(F.TOPICS).map(k => new Promise((ok, no) => execFile(process.execPath, [__filename, k], (e, s) => (e ? no(e) : ok([k, JSON.parse(s)])))))).then(all => {
  all.forEach(([k, v]) => console.log(k, JSON.stringify(v)));
  fs.writeFileSync(__dirname + '/results.js', '// Written by bench.js\nwindow.RESULTS = ' + JSON.stringify({ quizzes: QUIZZES, repairs: REPAIRS, students: STUDENTS, length: LEN, topics: Object.fromEntries(all) }, null, 1) + ';\n');
});
