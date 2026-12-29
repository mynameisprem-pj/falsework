const t = require('node:test'), eq = require('node:assert').strictEqual, F = require('./engine.js');
const ans = (topic, id, q) => F.answerAs(topic, id, F.parse(topic, q));
const cases = [
  ['decimals','sound','0.35 or 0.8','0.8'],['decimals','whole','0.35 or 0.8','0.35'],['decimals','sound','0.5 or 0.50','equal'],
  ['decimals','longer','0.03 or 0.7','0.03'],['decimals','whole','0.03 or 0.7','0.7'],['decimals','shorter','0.3 or 0.75','0.3'],
  ['decimals','recip','0.3 or 0.4','0.3'],['decimals','money','4.4502 or 4.45','equal'],['decimals','whole','12.3 or 4.56','12.3'],
  ['fractions','sound','3/4 or 5/8','3/4'],['fractions','big','4/9 or 3/5','4/9'],['fractions','denbig','2/9 or 2/3','2/9'],
  ['fractions','densmall','1/3 or 4/5','1/3'],['fractions','gap','3/4 or 7/8','equal'],['fractions','sound','1/2 or 2/4','equal'],
  ['operations','sound','8 - 3 + 2','7'],['operations','as','8 - 3 + 2','3'],['operations','sound','12 ÷ 2 × 3','18'],
  ['operations','md','12 / 2 * 3','2'],['operations','ltr','2 + 3 x 4','20'],['operations','addfirst','2 + 3 × 4','20'],
  ['operations','sound','(4 + 2) × (7 - 4)','18'],['operations','sound','2 × ((3 + 1) × 2)','16'],['operations','letters','20 - 12 ÷ 2 × 3 + 1','17'],
  ['negatives','twoneg','-3 - 5','8'],['negatives','drop','7 - (-2)','5'],['negatives','stack','-4 + 9','-13'],
  ['negatives','swap','3 - 8','5'],['negatives','negprod','-4 × (-3)','-12'],['negatives','sound','-3 - (-5)','2'],
  ['percentages','sound','100 + 50% - 50%','75'],['percentages','start','100 + 50% - 50%','100'],['percentages','plain','50 + 20%','70'],['percentages','divide','20% of 60','3'],
  ['percentages','part','80 - 25%','20'],['percentages','itself','20% of 60','20'],['percentages','sound','80 - 25%','60'],
  ['equations','sound','2x + 3 = 11','4'],['equations','sign','2x + 3 = 11','7'],['equations','minus','3x = 12','9'],['equations','half','2x + 4 = 10','1'],['equations','join','2x + 3 = 10','2'],['equations','sound','x - 3 = 5','8'],
  ['falling','sound','5kg 10m or 1kg 10m','equal'],['falling','heavy','5kg 20m or 1kg 10m','5kg 20m'],['falling','light','5kg 10m or 1kg 20m','1kg 20m'],['falling','high','5kg 20m or 1kg 10m','5kg 20m'],['falling','tie','5kg 10m or 1kg 10m','5kg 10m'],['falling','sound','5kg 20m or 1kg 10m','1kg 10m'],
  ['verbs','ed','go','goed'],['verbs','ed','run','runned'],['verbs','single','stop','stoped'],['verbs','why','try','tryed'],['verbs','why','play','played'],['verbs','ang','bring','brang'],['verbs','same','want','want'],
  ['verbs','sound','stop','stopped'],['verbs','sound','try','tried'],['verbs','sound','visit','visited'],['verbs','sound','enjoy','enjoyed'],['verbs','sound','bake','baked'],['verbs','sound','add','added'],
  ['subtraction','flip','52 - 37','25'],['subtraction','free','52 - 37','25'],['subtraction','zeroN','50 - 23','33'],
  ['subtraction','zero0','50 - 23','30'],['subtraction','nine','305 - 128','277'],['subtraction','sound','305 - 128','177']
];
for (const [a, b, c, d] of cases) t(`${b}: ${c} -> ${d}`, () => eq(ans(a, b, c), d));
t('every quoted belief example parses and nonsense does not', () => {
  for (const k in F.TOPICS) { eq(!!F.parse(k, F.TOPICS[k].example), true); eq(F.parse(k, 'hello'), null); eq(F.parse(k, '(3 +'), null); }
  eq(F.parse('operations', '5 ÷ 0'), null); eq(F.parse('operations', ')3 + 2('), null);
  eq(F.parse('decimals', '1. 0.35 or 0.8').text, '0.35 or 0.8');
});
t('pools are full size and every rule is wrong somewhere', () => {
  for (const k in F.TOPICS) { const p = F.pool(k); eq(p.length >= 80, true, k + p.length);
    for (const r of F.TOPICS[k].rules) eq(p.filter(i => r.run(i) !== F.truth(k, i)).length >= 5, true, k + r.id); }
});
t('repair catches every misconception in every sample quiz', () => {
  for (const k in F.TOPICS) { const q = F.TOPICS[k].sample.map(s => F.parse(k, s)); const a = F.audit(k, q), b = F.audit(k, F.repair(k, q).items);
    console.log(k, a.rows.map(r => r.score).join(), '->', b.rows.map(r => r.score).join(), 'edits', F.repair(k, q).changed.length, 'alike', b.alike.length); eq(b.caught, b.total); }
});
t('an error-free student holding a rule is diagnosed with it', () => {
  for (const k in F.TOPICS) for (const id of ['sound', ...F.TOPICS[k].rules.map(r => r.id)]) {
    const pool = F.pool(k), log = [];
    while (!F.finished(k, log)) { const item = F.nextItem(k, log, pool); log.push({ item, ans: F.answerAs(k, id, item) }); }
    eq(F.verdict(k, log).id, id);
  }
});
