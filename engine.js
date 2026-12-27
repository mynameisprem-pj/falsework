/* Falsework engine: misconceptions written as small programs that answer questions.
   No dependencies. Runs in the browser (window.Falsework) and in Node (require). */
(function (root) {
  'use strict';

  // ---------- helpers ----------
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const rat = (n, d = 1) => {
    if (d === 0) return null;
    const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1;
    return [(s * n) / g, (s * d) / g];
  };
  const show = r => (r === null ? 'undefined' : r[1] === 1 ? String(r[0]) : r[0] + '/' + r[1]);
  const calc = (a, op, b) => {
    if (!a || !b) return null;
    if (op === '+') return rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
    if (op === '-') return rat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
    if (op === '×') return rat(a[0] * b[0], a[1] * b[1]);
    return rat(a[0] * b[1], a[1] * b[0]);
  };
  const rng = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const clean = s => s.trim().replace(/^\s*(\d+[.)]\s+|[-•*]\s+(?=\d+(\.\d+)?\s*(\?|or|vs)))/i, '')
    .replace(/[−–—]/g, '-').replace(/[*·]/g, '×').replace(/=\s*\??\s*$/, '').trim();
  const pick = (item, c) => (c > 0 ? item.a : c < 0 ? item.b : 'equal');
  const SPLIT = /\s*(?:\?|\bor\b|\bvs\.?|,|<|>)\s*/i;

  // ---------- decimals ----------
  const dec = s => { const [w, f = ''] = s.split('.'); return { w: +w, f }; };
  const trueDec = (x, y) => {
    const n = Math.max(x.f.length, y.f.length);
    return +(x.f.padEnd(n, '0') || 0) - +(y.f.padEnd(n, '0') || 0);
  };
  const decRule = f => it => {
    const x = dec(it.a), y = dec(it.b);
    return pick(it, x.w !== y.w ? x.w - y.w : f(x, y));
  };

  // ---------- fractions ----------
  const fr = s => s.split('/').map(Number);
  const fracRule = f => it => pick(it, f(...fr(it.a), ...fr(it.b)));

  // ---------- order of operations ----------
  const tokens = s => s.replace(/\bx\b/gi, '×').replace(/x/gi, '×').replace(/[/:]/g, '÷')
    .match(/\d+|[-+×÷()]|\S/g) || [];
  // `levels` is the learner's belief about which operations go first.
  function evaluate(toks, levels, trace) {
    let t = toks.map(x => (/^\d+$/.test(x) ? rat(+x) : x));
    const text = () => t.map(x => (Array.isArray(x) ? show(x) : x === null ? 'undefined' : x)).join(' ')
      .replace(/\( /g, '(').replace(/ \)/g, ')');
    if (trace) trace.push(text());
    for (;;) {
      const close = t.indexOf(')');
      const open = close < 0 ? -1 : t.lastIndexOf('(', close);
      if (close >= 0 && open < 0) throw Error('brackets');
      const lo = open + 1;
      let hi = close < 0 ? t.length : close;
      for (const level of levels) {
        for (let i = lo + 1; i < hi; ) {
          if (level.includes(t[i])) {
            t.splice(i - 1, 3, calc(t[i - 1], t[i], t[i + 1]));
            hi -= 2;
            if (trace) trace.push(text());
          } else i += 2;
        }
      }
      if (close < 0) break;
      t.splice(open, 3, t[open + 1]);
    }
    return t[0];
  }
  const opsRule = levels => Object.assign(it => show(evaluate(tokens(it.text), levels)), { levels });

  // ---------- column subtraction ----------
  const column = mode => it => {
    const top = String(it.a).split('').reverse().map(Number);
    const bot = String(it.b).split('').reverse().map(Number);
    const out = [];
    for (let i = 0; i < top.length; i++) {
      const b = bot[i] || 0;
      if (mode === 'flip') { out.push(Math.abs(top[i] - b)); continue; }
      if (top[i] >= b) { out.push(top[i] - b); continue; }
      if (top[i] === 0 && mode === 'zeroN') { out.push(b); continue; }
      if (top[i] === 0 && mode === 'zero0') { out.push(0); continue; }
      if (mode !== 'free') {
        let j = i + 1;
        if (mode === 'nine' && top[j] === 0) top[j] = 9;
        else { while (top[j] === 0) top[j++] = 9; top[j]--; }
      }
      out.push(top[i] + 10 - b);
    }
    return String(+out.reverse().join(''));
  };

  // ---------- signed numbers ----------
  const plain = ({ a, op, b }) => (op === '+' ? a + b : op === '-' ? a - b : a * b);
  const signed = f => it => { const v = f(it); return String((v === undefined ? plain(it) : v) + 0); };
  const par = n => (n < 0 ? `(${n})` : String(n));

  // ---------- topics ----------
  const TOPICS = {
    decimals: {
      name: 'Comparing decimals', kind: 'compare', ask: 'Which is larger?', example: '0.35 or 0.8',
      sample: ['0.75 or 0.5', '0.625 or 0.4', '3.14 or 3.1', '0.9 or 0.2', '0.48 or 0.36', '2.75 or 2.6'],
      parse(s) {
        const p = clean(s).split(SPLIT).filter(Boolean);
        if (p.length !== 2 || !p.every(x => /^\d+(\.\d+)?$/.test(x)) || p[0] === p[1]) return null;
        return { a: p[0], b: p[1], text: `${p[0]} or ${p[1]}` };
      },
      truth: decRule(trueDec),
      rules: [
        { id: 'whole', name: 'Reads the decimal part as a whole number', belief: '0.35 is bigger than 0.8, because 35 is bigger than 8.',
          why: 'It is exactly how whole numbers work, and it works whenever both decimals have the same number of digits.',
          teach: 'Place both numbers on one number line cut into tenths, then hundredths.',
          run: decRule((x, y) => +x.f - +y.f) },
        { id: 'longer', name: 'Longer is larger', belief: 'The decimal with more digits is always bigger.',
          why: 'With whole numbers, more digits really does mean bigger.',
          teach: 'Compare 0.1 with 0.0999. Ask what each extra digit is worth.',
          run: decRule((x, y) => x.f.length - y.f.length || trueDec(x, y)) },
        { id: 'shorter', name: 'Shorter is larger', belief: '0.3 is bigger than 0.75, because tenths are bigger than hundredths.',
          why: 'One tenth is bigger than one hundredth, but how many of them you have matters too.',
          teach: 'Write both numbers in hundredths: 30 hundredths against 75 hundredths.',
          run: decRule((x, y) => y.f.length - x.f.length || trueDec(x, y)) },
        { id: 'recip', name: 'Bigger digits mean smaller', belief: '0.3 is bigger than 0.4, the way 1/3 is bigger than 1/4.',
          why: 'It mixes decimals up with unit fractions, where a bigger number underneath makes a smaller piece.',
          teach: 'Read them aloud as “three tenths” and “four tenths”, then shade both.',
          run: decRule((x, y) => +y.f - +x.f) },
        { id: 'money', name: 'Stops after two places', belief: '4.4502 and 4.45 are the same. Digits after the cents do not count.',
          why: 'Money only ever shows two places, so the rest looks like noise.',
          teach: 'Zoom in on the number line between 4.45 and 4.46.',
          run: decRule((x, y) => trueDec({ f: x.f.slice(0, 2) }, { f: y.f.slice(0, 2) })) }
      ],
      make(r) {
        const w = r() < 0.7 ? 0 : int(r, 1, 9);
        const d = () => { const n = int(r, 1, 3); let s = ''; while (s.length < n - 1) s += r() < 0.22 ? 0 : int(r, 1, 9); return s + int(r, 1, 9); };
        let x = d(), y = r() < 0.2 ? x + d().slice(0, 1).replace('0', '4') : d();
        return r() < 0.5 ? `${w}.${x} or ${w}.${y}` : `${w}.${y} or ${w}.${x}`;
      }
    },

    fractions: {
      name: 'Comparing fractions', kind: 'compare', ask: 'Which is larger?', example: '3/4 or 5/8',
      sample: ['3/4 or 1/4', '5/6 or 2/3', '4/5 or 1/2', '7/8 or 3/4', '2/3 or 1/3', '9/10 or 4/5'],
      parse(s) {
        const p = clean(s).split(SPLIT).filter(Boolean).map(x => x.replace(/\s/g, ''));
        if (p.length !== 2 || !p.every(x => /^\d+\/[1-9]\d*$/.test(x)) || p[0] === p[1]) return null;
        return { a: p[0], b: p[1], text: `${p[0]} or ${p[1]}` };
      },
      truth: fracRule((a, b, c, d) => a * d - c * b),
      rules: [
        { id: 'big', name: 'Bigger numbers, bigger fraction', belief: '4/9 is bigger than 3/5, because 4 and 9 are bigger numbers.',
          why: 'It treats a fraction as two whole numbers instead of one amount.',
          teach: 'Compare both to one half before comparing them to each other.',
          run: fracRule((a, b, c, d) => a - c || b - d) },
        { id: 'denbig', name: 'Only looks at the bottom: bigger wins', belief: '2/9 is bigger than 2/3, because 9 is bigger than 3.',
          why: 'Whole number size carries over to the denominator.',
          teach: 'Share one bar among 3 people, then among 9.',
          run: fracRule((a, b, c, d) => b - d || a - c) },
        { id: 'densmall', name: 'Only looks at the bottom: smaller wins', belief: '1/3 is bigger than 4/5, because thirds are bigger pieces.',
          why: 'Thirds are bigger pieces than fifths. The rule forgets to count how many pieces.',
          teach: 'Ask for the size of each piece and the number of pieces, every time.',
          run: fracRule((a, b, c, d) => d - b || a - c) },
        { id: 'gap', name: 'Closest to the whole number wins', belief: '3/4 and 7/8 are equal, because each is one piece short of a whole.',
          why: 'It counts missing pieces but not how big those pieces are.',
          teach: 'Draw only the missing piece of each and compare those.',
          run: fracRule((a, b, c, d) => (d - c) - (b - a)) }
      ],
      make(r) {
        const f = () => { const d = int(r, 2, 12); return `${int(r, 1, d - 1)}/${d}`; };
        return `${f()} or ${f()}`;
      }
    },

    operations: {
      name: 'Order of operations', kind: 'number', ask: 'Work out', example: '8 - 3 + 2',
      sample: ['2 + 3 × 4', '10 - 2 × 3', '(4 + 2) × 3', '12 ÷ 4 + 5', '6 + 8 ÷ 2', '5 × 4 - 6'],
      parse(s) {
        const t = tokens(clean(s));
        const flat = t.join(' ');
        const depth = t.reduce((n, x) => (n < 0 ? n : x === '(' ? n + 1 : x === ')' ? n - 1 : n), 0);
        if (depth || !/^(\( )*\d+( \))*( [-+×÷] (\( )*\d+( \))*)+$/.test(flat)) return null;
        const text = flat.replace(/\( /g, '(').replace(/ \)/g, ')');
        return evaluate(t, [['×', '÷'], ['+', '-']]) ? { text } : null;
      },
      truth: opsRule([['×', '÷'], ['+', '-']]),
      rules: [
        { id: 'ltr', name: 'Strictly left to right', belief: '2 + 3 × 4 is 20. You read it like a sentence.',
          why: 'Reading goes left to right, and so do simple calculators.',
          teach: 'Turn it into a story: a 2 dollar bag and three 4 dollar books.',
          run: opsRule([['+', '-', '×', '÷']]) },
        { id: 'as', name: 'Addition before subtraction', belief: '8 - 3 + 2 is 3, because A comes before S in PEMDAS.',
          why: 'PEMDAS lists A before S, but the two have equal rank and go left to right.',
          teach: 'Rewrite 8 - 3 + 2 as a bank balance: start at 8, spend 3, earn 2.',
          run: opsRule([['×', '÷'], ['+'], ['-']]) },
        { id: 'md', name: 'Multiplication before division', belief: '12 ÷ 2 × 3 is 2, because M comes before D in PEMDAS.',
          why: 'PEMDAS lists M before D, but the two have equal rank and go left to right.',
          teach: 'Rewrite ÷ 2 as × 1/2, then the order stops mattering.',
          run: opsRule([['×'], ['÷'], ['+', '-']]) },
        { id: 'letters', name: 'PEMDAS one letter at a time', belief: 'Six letters, six steps: M, then D, then A, then S.',
          why: 'The mnemonic looks like a list of six steps. It is really four.',
          teach: 'Write PEMDAS in four rows, with MD sharing one and AS sharing one.',
          run: opsRule([['×'], ['÷'], ['+'], ['-']]) },
        { id: 'addfirst', name: 'Adds and subtracts first', belief: '2 + 3 × 4 is 20, because you add first and then multiply.',
          why: 'Adding is learned first and feels like the natural start.',
          teach: 'Expand 3 × 4 into 4 + 4 + 4 before doing anything else.',
          run: opsRule([['+', '-'], ['×', '÷']]) }
      ],
      make(r) {
        if (r() < 0.12) { // a ÷ b × c that stays whole in either order
          const b = int(r, 2, 6), c = int(r, 2, 5);
          return `${b * c * int(r, 1, 4)} ÷ ${b} × ${c}` + (r() < 0.4 ? ` ${'+-'[int(r, 0, 1)]} ${int(r, 1, 9)}` : '');
        }
        const n = r() < 0.55 ? 3 : 4, o = () => '+-×÷'[int(r, 0, 3)];
        let s = String(int(r, 2, 24));
        for (let i = 1; i < n; i++) s += ` ${o()} ${int(r, 2, 9)}`;
        return s;
      },
      keep: answers => answers.every(x => /^-?\d+$/.test(x) && Math.abs(+x) < 400) && +answers[0] >= 0
    },

    negatives: {
      name: 'Negative numbers', kind: 'number', ask: 'Work out', example: '-3 - (-5)',
      sample: ['10 - 4', '-6 × 3', '-2 + (-7)', '5 × (-2)', '9 - 3', '-4 × 6', '8 + (-3)', '-5 + 9'],
      parse(s) {
        const m = clean(s).replace(/x/gi, '×').replace(/[()\s]/g, '').match(/^(-?\d+)([-+×])(-?\d+)$/);
        if (!m) return null;
        const a = +m[1], b = +m[3];
        return { a, op: m[2], b, text: `${a} ${m[2]} ${par(b)}` };
      },
      truth: signed(() => undefined),
      rules: [
        { id: 'twoneg', name: 'Two minuses always make a plus', belief: '-3 - 5 is 8, because two minus signs turn into a plus.',
          why: 'The slogan is about multiplying, or taking away a negative. It gets used everywhere.',
          teach: 'Walk it: start at -3 and take 5 steps down.',
          run: signed(({ a, op, b }) => (op === '+' && a < 0 && b < 0) || (op === '-' && a < 0 && b > 0) ? Math.abs(a) + Math.abs(b) : undefined) },
        { id: 'drop', name: 'Drops the second minus', belief: '7 - (-2) is 5. One of the minus signs is just extra.',
          why: 'Two signs in a row look like a typo, so one is ignored.',
          teach: 'Take away 2 dollars of debt. Are you richer or poorer?',
          run: signed(({ a, op, b }) => (op === '-' && b < 0 ? a + b : undefined)) },
        { id: 'stack', name: 'Adds the sizes, keeps the first sign', belief: '-4 + 9 is -13. Add 4 and 9, then put the minus back.',
          why: 'It works when both numbers have the same sign.',
          teach: 'Pair up +1 and -1 counters and remove the pairs.',
          run: signed(({ a, op, b }) => (op === '+' && a * b < 0 ? Math.sign(a) * (Math.abs(a) + Math.abs(b)) : undefined)) },
        { id: 'swap', name: 'Always takes the small from the big', belief: '3 - 8 is 5, because you cannot take 8 from 3.',
          why: '“You can’t take a bigger number away” is true until negative numbers arrive.',
          teach: 'It is 3 degrees and the temperature drops by 8.',
          run: signed(({ a, op, b }) => (op === '-' && a >= 0 && b > a ? b - a : undefined)) },
        { id: 'negprod', name: 'Any minus makes the product negative', belief: '-4 × (-3) is -12, because there are minus signs in it.',
          why: 'It holds whenever only one of the two numbers is negative.',
          teach: 'Follow the pattern -4 × 2, -4 × 1, -4 × 0, and keep going.',
          run: signed(({ a, op, b }) => (op === '×' && a < 0 && b < 0 ? -a * b : undefined)) }
      ],
      make(r) {
        if (r() < 0.06) { const a = int(r, 1, 9); return `${a} - ${a + int(r, 1, 9)}`; }
        const n = () => int(r, 1, 12) * (r() < 0.5 ? -1 : 1), a = n(), b = n();
        return `${a} ${'+-×'[int(r, 0, 2)]} ${par(b)}`;
      }
    },

    subtraction: {
      name: 'Column subtraction', kind: 'number', ask: 'Work out', example: '305 - 128',
      sample: ['58 - 23', '94 - 41', '76 - 35', '469 - 127', '80 - 50', '385 - 142'],
      parse(s) {
        const m = clean(s).match(/^(\d{1,7})\s*-\s*(\d{1,7})$/);
        if (!m || +m[1] < +m[2]) return null;
        return { a: +m[1], b: +m[2], text: `${+m[1]} - ${+m[2]}` };
      },
      truth: ({ a, b }) => String(a - b),
      rules: [
        { id: 'flip', name: 'Takes the smaller digit from the larger', belief: '52 - 37 is 25. In the ones, 7 take away 2 is 5.',
          why: '“Always take the small one from the big one” gets applied column by column.',
          teach: 'Check by adding back: does 25 + 37 make 52?',
          run: column('flip') },
        { id: 'free', name: 'Borrows without paying back', belief: '52 - 37 is 25. The 2 becomes 12, and the 5 stays 5.',
          why: 'The little 1 is written down, but the trade behind it is forgotten.',
          teach: 'Do it with coins: swap one ten for ten ones and count the tens left.',
          run: column('free') },
        { id: 'zeroN', name: 'Zero take away a number is that number', belief: '50 - 23 is 33. Zero is nothing, so the 3 just comes down.',
          why: 'It mixes up 0 - 3 with 3 - 0.',
          teach: 'You have no apples. Can you give away three?',
          run: column('zeroN') },
        { id: 'zero0', name: 'Zero take away a number is zero', belief: '50 - 23 is 30. You cannot take from nothing, so write 0.',
          why: 'There really is nothing there to take, until you trade a ten.',
          teach: 'Open a ten: 50 is 4 tens and 10 ones.',
          run: column('zero0') },
        { id: 'nine', name: 'Turns the zero into nine and stops', belief: '305 - 128 is 277. The 0 becomes 9 and nothing else changes.',
          why: 'It remembers “zero becomes nine” but not where the nine came from.',
          teach: 'Trade one hundred for ten tens first, then one ten for ten ones.',
          run: column('nine') }
      ],
      make(r) {
        const big = r() < 0.6, a = big ? int(r, 100, 999) : int(r, 20, 99);
        const z = big && r() < 0.35 ? Math.floor(a / 100) * 100 + (a % 10) : r() < 0.15 ? Math.floor(a / 10) * 10 : a;
        return `${z} - ${int(r, 11, Math.max(12, z - 1))}`;
      }
    }
  };

  // ---------- core ----------
  const parse = (topic, s) => TOPICS[topic].parse(s);
  const truth = (topic, item) => TOPICS[topic].truth(item);
  const rule = (topic, id) => TOPICS[topic].rules.find(r => r.id === id);
  const memo = new WeakMap(); // item -> { ruleId: answer }
  const answerAs = (topic, id, item) => {
    let m = memo.get(item);
    if (!m) memo.set(item, (m = {}));
    return id in m ? m[id] : (m[id] = id === 'sound' ? truth(topic, item) : rule(topic, id).run(item));
  };
  const parseQuiz = (topic, text) => text.split('\n').map(l => l.trim()).filter(Boolean)
    .map(line => ({ line, item: parse(topic, line) }));

  function pool(topic, n = 160, seed = 7) {
    const T = TOPICS[topic], r = rng(seed), seen = new Set(), out = [];
    for (let g = 0; out.length < n && g < n * 200; g++) {
      const item = T.parse(T.make(r));
      if (!item || seen.has(item.text)) continue;
      if (T.keep && !T.keep([truth(topic, item), ...T.rules.map(x => x.run(item))])) continue;
      seen.add(item.text);
      out.push(item);
    }
    return out;
  }

  /* Audit: what would each kind of wrong thinking score on this quiz?
     A misconception is "caught" when it costs at least two marks, because one
     wrong answer looks the same as a careless slip. */
  function audit(topic, items) {
    const T = TOPICS[topic], key = items.map(T.truth);
    const rows = T.rules.map(r => {
      const answers = items.map(r.run);
      const right = answers.map((a, i) => a === key[i]);
      const missed = right.filter(x => !x).length;
      return { rule: r, answers, right, score: items.length - missed, missed,
        status: missed >= 2 ? 'caught' : missed === 1 ? 'slip' : 'hidden' };
    });
    const alike = [];
    rows.forEach((a, i) => rows.slice(i + 1).forEach(b => {
      if (a.missed && b.missed && a.answers.every((x, k) => x === b.answers[k])) alike.push([a.rule, b.rule]);
    }));
    return { key, rows, alike, caught: rows.filter(r => r.status === 'caught').length, total: rows.length };
  }

  /* Repair: greedily swap one question at a time for the candidate that exposes
     the most. Stops when no swap helps, so every change earns its place. If the
     quiz is simply too short to catch everything, add questions until it can. */
  function value(topic, items) {
    const rows = ['sound', ...TOPICS[topic].rules.map(r => r.id)].map(id => items.map(x => answerAs(topic, id, x)));
    let v = 0;
    for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
      let d = 0;
      for (let k = 0; k < items.length; k++) if (rows[i][k] !== rows[j][k]) d++;
      v += i === 0 ? 10 * Math.min(d, 2) : Math.min(d, 1);
    }
    return v;
  }
  function repair(topic, items, candidates = pool(topic, 120)) {
    let cur = items.slice(), v = value(topic, cur);
    const changed = new Set();
    for (let step = 0; step < 12; step++) {
      let best = null;
      const have = new Set(cur.map(x => x.text));
      for (let i = 0; i < cur.length; i++) for (const c of candidates) {
        if (have.has(c.text)) continue;
        const next = cur.slice(); next[i] = c;
        const w = value(topic, next) - (changed.has(i) ? 0 : 0.5);
        if (w > v + 1e-9 && (!best || w > best.w)) best = { w, i, next };
      }
      if (!best) break;
      cur = best.next; v = value(topic, cur); changed.add(best.i);
    }
    const swapped = cur.length;
    while (audit(topic, cur).caught < TOPICS[topic].rules.length && cur.length < swapped + 12) {
      const have = new Set(cur.map(x => x.text));
      let best = null;
      for (const c of candidates) {
        if (have.has(c.text)) continue;
        const w = value(topic, [...cur, c]);
        if (!best || w > best.w) best = { w, c };
      }
      if (!best) break;
      changed.add(cur.length);
      cur = [...cur, best.c];
    }
    return { items: cur, changed: [...changed].sort((a, b) => a - b), added: cur.length - swapped };
  }

  /* Diagnosis: Bayesian update over sound thinking, each misconception, and
     "other" (a pattern not in the library). Assumes a 10% slip rate. */
  const SLIP = 0.1;
  const hyps = topic => ['sound', ...TOPICS[topic].rules.map(r => r.id), 'other'];
  const prior = topic => {
    const h = hyps(topic), m = h.length - 2;
    return h.map(x => (x === 'sound' ? 0.4 : x === 'other' ? 0.1 : 0.5 / m));
  };
  function lik(topic, id, item, ans) {
    const cmp = TOPICS[topic].kind === 'compare';
    if (id === 'other') return cmp ? 1 / 3 : 0.04;
    return answerAs(topic, id, item) === ans ? 1 - SLIP : cmp ? SLIP / 2 : SLIP / 5;
  }
  const norm = p => { const s = p.reduce((a, b) => a + b, 0); return p.map(x => x / s); };
  function posterior(topic, log) {
    const h = hyps(topic);
    let p = prior(topic);
    for (const { item, ans } of log) p = norm(p.map((x, i) => x * lik(topic, h[i], item, ans)));
    return h.map((id, i) => ({ id, p: p[i] })).sort((a, b) => b.p - a.p);
  }
  const H = p => p.reduce((s, x) => (x > 0 ? s - x * Math.log2(x) : s), 0);
  function nextItem(topic, log, candidates) {
    const h = hyps(topic), post = posterior(topic, log), p = h.map(id => post.find(x => x.id === id).p);
    const used = new Set(log.map(l => l.item.text));
    let best = null;
    for (const item of candidates) {
      if (used.has(item.text)) continue;
      const outs = new Set(h.filter(x => x !== 'other').map(id => answerAs(topic, id, item)));
      let left = 0, mass = 0;
      for (const o of outs) {
        const j = p.map((x, i) => x * lik(topic, h[i], item, o)), m = j.reduce((a, b) => a + b, 0);
        mass += m; left += m * H(norm(j));
      }
      left += Math.max(0, 1 - mass) * H(p);
      if (!best || left < best.left - 1e-9) best = { item, left };
    }
    return best && best.item;
  }
  const MIN = 4, MAX = 10, SURE = 0.92;
  const finished = (topic, log) => log.length >= MAX || (log.length >= MIN && posterior(topic, log)[0].p >= SURE);
  function verdict(topic, log) {
    const post = posterior(topic, log), top = post[0];
    return { id: top.p < 0.7 ? 'other' : top.id, p: top.p, post };
  }

  root.Falsework = { TOPICS, rng, parse, parseQuiz, truth, rule, answerAs, pool, audit, repair, posterior,
    nextItem, finished, verdict, evaluate, tokens, show, MIN, MAX };
  if (typeof module !== 'undefined') module.exports = root.Falsework;
})(typeof window !== 'undefined' ? window : globalThis);
