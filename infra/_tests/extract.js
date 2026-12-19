// Pull every code block and exercise out of the Course 17 lesson files.
// Usage (from infra/): node _tests/extract.js . _tests/all.json && python3 _tests/run.py _tests/all.json
global.window = global;
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(process.argv[2]);
require(R + '/_shared/lessons.js');
for (const l of LC_LESSONS) { const f = R + '/' + l.dir + '/lesson-data.js'; if (fs.existsSync(f)) vm.runInThisContext(fs.readFileSync(f, 'utf8'), {filename: f}); }
const out = {blocks: [], exercises: []};
const walk = (L, b) => {
  if (b.code) out.blocks.push({where: `${L.n} ${b.title || 'code'}`, code: b.code, check: b.check || ''});
  if (b.exercise) out.exercises.push({where: `${L.n} ${b.exercise.id}`, code: b.exercise.code, tests: b.exercise.tests || ''});
};
for (const L of LC_DATA) (L.sections || []).forEach(s => (s.blocks || []).concat(s.two ? s.two.flat() : []).forEach(b => walk(L, b)));
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log('code blocks', out.blocks.length, 'exercises', out.exercises.length);
