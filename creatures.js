/* The cast: one drawn creature for each misconception. creature(key, mood) returns an SVG string. */
{
  const T = window.Falsework.TOPICS;
  const NAMES = ['Max', 'Lolo', 'Pip', 'Zuri', 'Penny', 'Bo', 'Olga', 'Tiny', 'Gus', 'Rio', 'Addy', 'Momo', 'Pem', 'Kiki',
    'Dash', 'Nix', 'Stax', 'Flip', 'Vee', 'Bix', 'Owen', 'Zed', 'Nilo', 'Hex',
    'Perry', 'Dot', 'Boomer', 'Slice', 'Cent', 'Exo', 'Yoyo', 'Wyatt', 'Quill', 'Tumble', 'Feather', 'Zoom', 'Rocky', 'Eddy', 'Hopper', 'Yara', 'Bing', 'Stew'];
  // stage colour, body colour
  const COLOURS = [['#ffd23f', '#2f57d9'], ['#8fd3ff', '#f0542d'], ['#ffb0c8', '#0b8577'], ['#86e3b8', '#d9367f'], ['#ff9c5b', '#43329b'], ['#cbbcff', '#c93a1e']];
  const BODIES = [
    'M30 262V120C30 62 74 32 120 32S210 62 210 120V262Z',
    'M16 262C8 196 50 168 58 112 64 62 90 36 120 36S176 62 182 112C190 168 232 196 224 262Z',
    'M34 262V76Q34 40 70 40H170Q206 40 206 76V262Z',
    'M24 262V134Q18 102 44 93 44 60 78 62 94 30 125 44 158 28 170 62 202 62 197 95 222 106 216 134V262Z'];
  const HEADS = [
    c => `<path d="M62 70Q30 50 38 10 70 22 90 52ZM178 70Q210 50 202 10 170 22 150 52Z" fill="#fff4d6"/>`,
    c => `<path d="M90 50Q80 20 62 12M150 50Q160 20 178 12" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="60" cy="13" r="12" fill="#fff4d6"/><circle cx="180" cy="13" r="12" fill="#fff4d6"/>`,
    c => `<ellipse cx="38" cy="84" rx="30" ry="36" fill="${c}"/><ellipse cx="202" cy="84" rx="30" ry="36" fill="${c}"/><ellipse cx="38" cy="86" rx="15" ry="20" fill="#fff" opacity=".35"/><ellipse cx="202" cy="86" rx="15" ry="20" fill="#fff" opacity=".35"/>`,
    c => `<path d="M96 48Q86 14 106 4 108 20 118 26 122 4 142 0 134 22 146 48Z" fill="${c}"/>`,
    c => `<path d="M64 60 84 14 104 44 120 6 136 44 156 14 176 60Z" fill="${c}"/>`,
    c => `<path d="M66 66Q62 -2 84 2 106 8 98 52ZM174 66Q178 -2 156 2 134 8 142 52Z" fill="${c}"/>`];
  const EXTRAS = [
    () => '<circle cx="62" cy="196" r="11"/><circle cx="84" cy="222" r="8"/><circle cx="176" cy="204" r="13"/><circle cx="154" cy="232" r="7"/>',
    () => '<path d="M0 206H240V220H0ZM0 236H240V250H0Z"/>',
    () => '<ellipse cx="120" cy="240" rx="58" ry="46"/>',
    () => '<path d="M52 192l12 12-12 12-12-12ZM188 192l12 12-12 12-12-12ZM120 214l12 12-12 12-12-12Z"/>'];
  const cast = {};
  let n = 0;
  for (const topic in T) for (const r of T[topic].rules) {
    const key = `${topic}.${r.id}`;
    cast[key] = { key, topic, id: r.id, rule: r, name: NAMES[n], stage: COLOURS[n % 6][0], body: COLOURS[n % 6][1],
      shape: n % 4, head: (n * 5) % 6, eyes: [2, 1, 2, 3, 2][n % 5], extra: (n * 3 + (n >> 2)) % 4, glasses: n % 7 === 4, tooth: n % 3 === 0 };
    n++;
  }
  // The one creature that thinks soundly.
  cast.sound = { key: 'sound', name: 'Sage', stage: '#fff', body: '#8d2f73', shape: 0, head: 3, eyes: 2, extra: 2, glasses: true };
  let uid = 0;
  window.CAST = cast;
  window.creature = (key, mood = 'idle') => {
    const c = cast[key], id = 'c' + uid++, ink = '#1c1633';
    const xs = { 1: [120], 2: [88, 152], 3: [70, 120, 170] }[c.eyes], R = { 1: 34, 2: 23, 3: 18 }[c.eyes];
    const look = { idle: [0, 2], say: [0, 0], think: [6, -8], caught: [0, 0], happy: [0, 0] }[mood];
    const eyes = xs.map(x => mood === 'happy'
      ? `<path d="M${x - R * .8} 118Q${x} ${118 - R * 1.3} ${x + R * .8} 118" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`
      : `<g class="eye"><circle cx="${x}" cy="112" r="${R}" fill="#fff"/><circle cx="${x + look[0]}" cy="${112 + look[1]}" r="${R * (mood === 'caught' ? .3 : .52)}" fill="${ink}"/><circle cx="${x + look[0] + R * .2}" cy="${112 + look[1] - R * .2}" r="${R * .15}" fill="#fff"/></g>`).join('');
    const mouth = { idle: `<path d="M94 160Q124 180 150 156" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>`,
      think: `<path d="M100 166Q120 156 142 166" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>`,
      say: `<path d="M88 154H152Q150 194 120 194T88 154Z" fill="${ink}"/><path d="M102 186Q120 172 138 186 130 194 120 194T102 186Z" fill="#ff7a8a"/>`,
      caught: `<ellipse cx="120" cy="170" rx="13" ry="16" fill="${ink}"/>`,
      happy: `<path d="M80 150H160Q156 200 120 200T80 150Z" fill="${ink}"/><path d="M98 190Q120 172 142 190 132 200 120 200T98 190Z" fill="#ff7a8a"/>` }[mood];
    const tooth = c.tooth && mood !== 'caught' && mood !== 'think' ? `<path d="M${mood === 'idle' ? '108 168h13l-6 13Z' : '104 154h15v12h-15Z'}" fill="#fff"/>` : '';
    const glasses = c.glasses && mood !== 'happy' ? `<g fill="none" stroke="${ink}" stroke-width="6">${xs.map(x => `<circle cx="${x}" cy="112" r="${R + 5}"/>`).join('')}</g>` : '';
    return `<svg class="mon ${mood}" viewBox="0 0 240 262" aria-hidden="true"><clipPath id="${id}"><path d="${BODIES[c.shape]}"/></clipPath>
      ${HEADS[c.head](c.body)}<path d="${BODIES[c.shape]}" fill="${c.body}"/>
      <g clip-path="url(#${id})"><g fill="#fff" opacity=".22">${EXTRAS[c.extra]()}</g><path d="M176 0H240V262H150Q206 150 176 0Z" fill="#000" opacity=".13"/></g>${eyes}${glasses}${mouth}${tooth}</svg>`;
  };
}
