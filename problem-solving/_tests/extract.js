// Pull every Python snippet out of the Course 12 lesson files into JSON.
// Usage (from problem-solving/): node _tests/extract.js . _tests/all.json && python3 _tests/run_tests.py _tests/all.json && python3 _tests/tpl_tests.py
global.window = global;
const fs = require('fs'), vm = require('vm'), R = require('path').resolve(process.argv[2]);
require(R + '/_shared/lessons.js');
for (const l of PS_LESSONS) { const f = R + '/' + l.dir + '/lesson-data.js'; if (fs.existsSync(f)) vm.runInThisContext(fs.readFileSync(f, 'utf8'), {filename: f}); }
const out = {solutions: {}, snippets: []};
for (const L of PS_DATA) {
  for (const p of L.ladder || []) out.solutions[p.id] = {code: p.code, name: p.name, lesson: L.n};
  if (L.tpl) out.snippets.push([L.n + ' template', L.tpl.code]);
  if (L.brute) out.snippets.push([L.n + ' brute', L.brute.code]);
  (L.sections || []).forEach(s => (s.blocks || []).concat(s.two ? s.two.flat() : []).forEach(b => { if (b.code) out.snippets.push([L.n + ' ' + s.id, b.code]); }));
}
fs.writeFileSync(process.argv[3], JSON.stringify(out));
const tpl = {}; for (const L of PS_DATA) { if (L.tpl) tpl[L.n] = L.tpl.code; if (L.brute) tpl[L.n + 'b'] = L.brute.code; }
fs.writeFileSync(require('path').join(require('path').dirname(process.argv[3]), 'tpl.json'), JSON.stringify(tpl));
console.log('solutions', Object.keys(out.solutions).length, 'snippets', out.snippets.length);
