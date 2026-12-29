/* Pictures that show why an answer is right: number lines, bars, steps. */
{
  const F = window.Falsework, T = F.TOPICS;
  const D = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`).replace(/-/g, '−');
  window.picture = function (k, item, id) {
    const right = F.truth(k, item), wrong = F.answerAs(k, id, item);
    if (k === 'decimals') {
      const x = +item.a, y = +item.b, gap = Math.abs(x - y) || 1;
      const unit = Math.pow(10, Math.ceil(Math.log10(gap) - 1e-9)), lo = Math.floor(Math.min(x, y) / unit + 1e-9) * unit;
      const n = Math.ceil((Math.max(x, y) - lo) / unit - 1e-9) > 1 ? 2 : 1, places = Math.max(0, -Math.round(Math.log10(unit / 10)));
      const X = v => 30 + ((v - lo) / (unit * n)) * 540;
      const ticks = Array.from({ length: 10 * n + 1 }, (_, i) => { const v = lo + (i * unit) / 10, big = i % 10 === 0;
        return `<path d="M${X(v)} ${big ? 62 : 68}V84" stroke="currentColor" stroke-width="${big ? 3 : 1.5}"/>` + (n === 1 || i % 5 === 0 ? `<text x="${X(v)}" y="104" text-anchor="middle" style="font-size:13px;font-weight:400">${v.toFixed(places)}</text>` : ''); }).join('');
      const close = Math.abs(X(x) - X(y)) < 70;
      const pt = (s, v, up) => `<path d="M${X(v)} ${up ? 24 : 46}V74" stroke="var(--pen)" stroke-width="2"/><circle cx="${X(v)}" cy="74" r="7" fill="var(--pen)"/><text x="${X(v)}" y="${up ? 18 : 40}" text-anchor="middle" style="font-size:19px;font-weight:800">${s}</text>`;
      return `<svg class="pic" viewBox="0 0 600 112" role="img" aria-label="Number line showing ${item.a} and ${item.b}"><path d="M30 74H570" stroke="currentColor" stroke-width="3"/>${ticks}${pt(item.a, x, close)}${pt(item.b, y, false)}</svg><p style="margin-top:14px">Further right is larger. ${right === 'equal' ? 'They sit on the same point.' : `<b>${right}</b> is further right.`}</p>`;
    }
    if (k === 'fractions') {
      const bar = (s, y) => { const [n, d] = s.split('/').map(Number), w = 520 / d;
        return `<text x="0" y="${y + 33}" style="font-size:20px;font-weight:800">${s}</text>` + Array.from({ length: d }, (_, i) => `<rect x="${70 + i * w}" y="${y}" width="${w}" height="50" fill="${i < n ? 'var(--pen)' : 'transparent'}" stroke="currentColor" stroke-width="2"/>`).join(''); };
      return `<svg class="pic" viewBox="0 0 600 130" role="img" aria-label="Bars showing ${item.a} and ${item.b} of the same whole">${bar(item.a, 5)}${bar(item.b, 70)}</svg><p style="margin-top:14px">Same whole, cut two ways. ${right === 'equal' ? 'The shaded parts are the same length.' : `<b>${right}</b> covers more of it.`}</p>`;
    }
    const sound = id === 'sound';
    if (k === 'verbs') { const same = right === item.text, reg = /ed$/.test(right) && !['need'].includes(right);
      return `<p class="mono" style="font-size:34px">${item.text} → <b>${right}</b></p><p>${!reg ? (same ? 'This verb never changes.' : 'This verb has its own past form. You just have to meet it.') : /[^aeiou]y$/.test(item.text) ? 'A consonant before the y turns it into -ied.' : right.length === item.text.length + 3 ? 'One short vowel, one consonant: double it, then add -ed.' : 'A regular verb: add -ed.'}</p>`; }
    if (k === 'equations') { const { a, b, c } = item, A = a === 1 ? '' : a, check = wrong !== 'undefined' && !sound && !wrong.includes('/');
      return `<ol class="mono"><li>${D(item.text)}</li>${b ? `<li>${A}x = ${D(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${D(c - b)}</li>` : ''}${a > 1 || !b ? `<li>x = ${a > 1 ? `${D(c - b)} ÷ ${a} = ` : ''}<b>${D(right)}</b></li>` : ''}</ol><p style="margin-top:10px">${check ? `Put ${D(wrong)} back in: ${a} × ${D(wrong)}${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''} = <b class="err">${D(a * wrong + b)}</b>, not ${D(c)}.` : 'Undo each step on both sides.'}</p>`; }
    if (k === 'percentages') {
      const nice = v => D(+v.toFixed(2)), rows = [];
      if (item.p) rows.push([`${item.n}`, item.n], [`${item.p}% of it`, item.n * item.p / 100]);
      else { let v = item.n; rows.push(['Start', v]); for (const [s, x] of item.steps) { v += (s === '+' ? 1 : -1) * v * x / 100; rows.push([`${D(s)}${x}%`, v]); } }
      const top = Math.max(1, ...rows.map(x => x[1]));
      return `<div class="pbars">${rows.map(([n, v], i) => `<span>${n}</span><i style="width:${Math.max(0, v) / top * 100}%;background:${i === rows.length - 1 ? 'var(--pen)' : 'var(--ink)'}"></i><b>${nice(v)}</b>`).join('')}</div><p style="margin-top:10px">${item.p ? 'A percent is a part of the whole you’re given.' : 'Each percent is taken from the number you have <b>now</b>.'}</p>`;
    }
    if (k === 'falling') {
      const H = Math.max(...item.h), y = h => 108 - (h / H) * 84, r = m => 7 + Math.min(13, Math.sqrt(m) * 1.9);
      return `<svg class="pic" viewBox="0 0 600 134" role="img" aria-label="Two objects at their starting heights"><path d="M0 122H600" stroke="currentColor" stroke-width="4"/>${[0, 1].map(i => { const x = 180 + i * 240, w = right === 'equal' || right === [item.a, item.b][i]; return `<path d="M${x} ${y(item.h[i])}V120" stroke="${w ? 'var(--pen)' : 'currentColor'}" stroke-width="3" stroke-dasharray="4 7"/><circle cx="${x}" cy="${y(item.h[i])}" r="${r(item.m[i])}" fill="${w ? 'var(--pen)' : 'currentColor'}"/><text x="${x + 32}" y="${y(item.h[i]) + 6}">${[item.a, item.b][i]}</text>`; }).join('')}</svg><p style="margin-top:12px">${right === 'equal' ? 'Same height, no air: they land together.' : `Less far to fall: <b>${right}</b> lands first.`} Weight makes no difference.</p>`;
    }
    if (k === 'operations' && sound) { const t = []; F.evaluate(F.tokens(item.text), T[k].truth.levels, t); return `<ol class="mono">${t.map(x => `<li>${D(x)}</li>`).join('')}</ol>`; }
    if (k === 'subtraction' && sound) return `<p class="mono">${item.a} − ${item.b} = <b>${right}</b></p><p>Check it: ${right} + ${item.b} = ${item.a}</p>`;
    if (k === 'operations') {
      const steps = l => { const t = []; F.evaluate(F.tokens(item.text), l, t); return `<ol class="mono">${t.map(x => `<li>${D(x)}</li>`).join('')}</ol>`; };
      return `<div class="two" style="gap:24px"><div><h3>The rule</h3>${steps(F.rule(k, id).run.levels)}</div><div><h3>Standard order</h3>${steps(T[k].truth.levels)}</div></div><p style="margin-top:14px">× and ÷ share a rank, and so do + and −. Within a rank, go left to right.</p>`;
    }
    if (k === 'subtraction') return `<p class="mono">${wrong} + ${item.b} = <b class="err">${+wrong + item.b}</b>, not ${item.a}</p><p class="mono">${right} + ${item.b} = <b>${item.a}</b></p><p style="margin-top:14px">Adding back undoes a subtraction, so it is a check you can always do yourself.</p>`;
    if (item.op === '×') {
      const s = Math.sign(item.b), rows = [], start = s < 0 ? 2 : -2;
      for (let b = start; s < 0 ? b >= Math.max(item.b, -3) : b <= Math.min(item.b, 3); b += s) rows.push(`<li>${D(item.a)} × ${b < 0 ? `(${D(b)})` : b} = <b>${D(item.a * b + 0)}</b></li>`);
      const jump = Math.abs(item.a);
      return `<ol class="mono">${rows.join('')}</ol><p style="margin-top:14px">Each line changes by ${jump} in the same direction. Keep the pattern going and ${D(item.text)} is <b>${D(right)}</b>.</p>`;
    }
    const a = item.a, b = +right, w = +wrong, lo = Math.min(a, b, w, 0) - 2, hi = Math.max(a, b, w, 0) + 2, X = v => 20 + ((v - lo) / (hi - lo)) * 560;
    const step = hi - lo > 24 ? 5 : 2, up = b > a;
    let t = ''; for (let v = Math.ceil(lo); v <= hi; v++) t += `<path d="M${X(v)} 74V${v ? 82 : 88}" stroke="currentColor" stroke-width="${v ? 1 : 3}"/>` + (v % step === 0 ? `<text x="${X(v)}" y="104" text-anchor="middle" style="font-size:13px;font-weight:400">${D(v)}</text>` : '');
    return `<svg class="pic" viewBox="0 0 600 112" role="img" aria-label="Number line walk from ${a} to ${b}"><path d="M20 74H580" stroke="currentColor" stroke-width="3"/>${t}
      <path d="M${X(a)} 66Q${(X(a) + X(b)) / 2} -14 ${X(b)} 66" fill="none" stroke="var(--pen)" stroke-width="3"/><circle cx="${X(a)}" cy="74" r="6" fill="var(--bg)" stroke="var(--pen)" stroke-width="3"/><circle cx="${X(b)}" cy="74" r="8" fill="var(--pen)"/></svg>
      <p style="margin-top:14px">Start at ${D(a)} and move ${Math.abs(b - a)} ${up ? 'up' : 'down'}. You land on <b>${D(right)}</b>${sound ? '' : `, not ${D(wrong)}`}.</p>`;
  };
}
