{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- hero: token travelling through stations ---------- */
const stations = $$('#stations .st');
let stI = 0;
const tick = () => { stations.forEach((s, i) => s.classList.toggle('on', i === stI)); stI = (stI + 1) % stations.length; };
tick();
if (!reduce) setInterval(tick, 1300);

/* ---------- nav highlight ---------- */
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); });
}, {rootMargin: '-40% 0px -55% 0px'});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) navObs.observe(t); });

/* ---------- copy buttons ---------- */
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const txt = document.getElementById(b.dataset.copy).innerText;
  try { await navigator.clipboard.writeText(txt); b.textContent = 'Copied'; }
  catch (e) { b.textContent = 'Select and copy'; }
  setTimeout(() => b.textContent = 'Copy', 1600);
}));

/* ---------- 1. tool loop ---------- */
const loopSteps = fail => [
  {a:['user','app'], cap:'<b>The user asks.</b> Your app puts the question into the messages list.',
   add:[{c:'user', r:'user', t:'What is the weather in Tokyo and London?'}]},
  {a:['app','llm'], cap:'<b>Your code calls the LLM</b> with the system prompt, the messages and the <b>TOOLS list</b> (name, description, JSON schema). To the model, tools are just more input text.',
   add:[{c:'', r:'request → LLM', t:'system: "You are a helpful weather assistant" · tools: [get_weather(city: string, required)]'}]},
  {a:['llm'], cap:'<b>The LLM does not answer with text.</b> It returns two tool-call requests in one turn (parallel calls). They are only structured text: a function name and arguments.',
   add:[{c:'call', r:'assistant · tool_call', t:'get_weather({"city": "Tokyo"})'}, {c:'call', r:'assistant · tool_call', t:'get_weather({"city": "London"})'}]},
  {a:['app','tool'], cap:'<b>YOUR code runs the functions</b>, in a for-loop, because the model may ask for many calls. Catch errors and put them in the result.' + (fail ? ' London failed with a 503.' : ''),
   add:[{c:'res', r:'tool_result (Tokyo)', t:'{"temp_c": 20, "condition": "sunny", "humidity": 45}'},
        fail ? {c:'err', r:'tool_result (London)', t:'{"error": "503 Service Unavailable: upstream weather API"}'}
             : {c:'res', r:'tool_result (London)', t:'{"temp_c": 11, "condition": "light rain", "humidity": 81}'}]},
  {a:['app','llm'], cap:'<b>Your code appends the results</b> to the messages and calls the LLM again with the full history. The model has no memory, so you resend everything.',
   add:[{c:'', r:'request → LLM', t:'messages = [user, tool_call ×2, tool_result ×2]'}]},
  {a:['llm','user'], cap: fail
     ? '<b>The model writes the final answer.</b> Here it admitted the failure, which is good. Without an explicit rule ("if a tool returns an error, report it, do not guess") a model can <b>hallucinate</b> London\'s weather. Decide the policy yourself.'
     : '<b>The model writes the final answer</b> using only the tool results. No more tool calls means the loop ends.',
   add:[{c:'ans', r:'assistant · final text', t: fail
     ? 'Tokyo is sunny, 20°C with 45% humidity. I couldn\'t get London\'s weather right now. The weather service is unavailable.'
     : 'Tokyo is sunny, 20°C with 45% humidity. London has light rain, 11°C with 81% humidity.'}]}
];
let lStep = 0;
const renderLoop = () => {
  const steps = loopSteps($('#loopfail').checked);
  const cur = steps[Math.max(0, lStep - 1)];
  $$('#loopdemo .actor').forEach(a => a.classList.toggle('on', lStep > 0 && cur.a.includes(a.dataset.a)));
  $('#loopcap').innerHTML = lStep === 0 ? 'Press <b>Next step</b> to watch who does what. Tick the box to make London\'s API fail.' : `Step ${lStep} of ${steps.length}: ${cur.cap}`;
  const msgs = steps.slice(0, lStep).flatMap(s => s.add);
  $('#loopmsgs').innerHTML = msgs.length ? msgs.map(m => `<div class="msg ${m.c}"><span class="r">${m.r}</span><code>${esc(m.t)}</code></div>`).join('') : '<div class="small muted">(empty)</div>';
  $('#loopmsgs').scrollTop = 1e6;
  $('#loopnext').disabled = lStep >= steps.length;
  $('#loopprev').disabled = lStep === 0;
};
$('#loopnext').addEventListener('click', () => { lStep++; renderLoop(); });
$('#loopprev').addEventListener('click', () => { lStep--; renderLoop(); });
$('#loopreset').addEventListener('click', () => { lStep = 0; renderLoop(); });
$('#loopfail').addEventListener('change', renderLoop);
renderLoop();

/* ---------- 2. schema ---------- */
const schemaSets = {
  loose: [['get_weather_current','Get weather information for a location.'],['get_weather_forecast','Get weather data for a city.'],['get_weather_history','Fetch weather records for a specific area.']],
  tight: [['get_weather_current','Get current real-time weather conditions for a specific location. Use only for queries about now, today, or current status.'],['get_weather_forecast','Get future weather predictions and forecasts. Use only for queries about tomorrow, next week, upcoming or future dates.'],['get_weather_history','Fetch historical weather records from the past. Use only for queries about yesterday, last year, or specific past dates.']]
};
const renderSchema = k => {
  $('#sLoose').classList.toggle('on', k === 'loose'); $('#sTight').classList.toggle('on', k === 'tight');
  $('#schemaTools').innerHTML = schemaSets[k].map(([n, d]) => `<div class="doc ${k === 'tight' ? 'in' : ''}" style="grid-template-columns:minmax(0,1fr)"><div><code>${n}</code><div class="small" style="margin-top:4px">${esc(d)}</div></div></div>`).join('')
   + `<p class="small muted" style="margin:4px 0 0">${k === 'loose' ? 'All three sound the same. Even a human would hesitate on "Will it rain in Pune tomorrow?"' : 'Each says WHEN to use it, so "tomorrow" points clearly to the forecast tool.'}</p>`;
};
$('#sLoose').addEventListener('click', () => renderSchema('loose'));
$('#sTight').addEventListener('click', () => renderSchema('tight'));
renderSchema('loose');

/* ---------- 3. parallel ---------- */
const pScen = [
  {calls:[['London',1],['Tokyo',1],['Bangalore',1],['Delhi',0]], label:'get_weather',
   v:'<b>Every result is required.</b> The user asked to <i>compare</i> all four, so a 3-city answer is wrong. Check the args to see which call failed (Delhi), retry it with backoff, and if it still fails, abort: "Sorry, I couldn\'t get Delhi\'s weather, so I can\'t compare." Never let the model guess.'},
  {calls:[['search_flights',1],['search_hotels',0],['book_event_tickets',1],['build_itinerary',1]], label:'',
   v:'<b>High stakes, so stop the workflow.</b> Booking a flight when the hotel failed (or the reverse) leaves the user stuck. Know exactly which call failed, retry it, and don\'t commit partial bookings. Roll back or ask the user.'},
  {calls:[['web_search #1',1],['web_search #2',0],['knowledge_base A',1],['knowledge_base B',1]], label:'',
   v:'<b>Partial results are fine.</b> Each source adds a bit of evidence. Answer with the 3 that worked and note that one source was unavailable.'},
  {calls:[['web_search("photosynthesis")',0]], label:'',
   v:'<b>A best guess is allowed.</b> For a general article on photosynthesis, the model\'s own knowledge is good enough. Ignore the failure and write it. The same failure needs a different policy in a different product.'}
];
const renderPar = i => {
  $$('#pscen button').forEach(b => b.classList.toggle('on', +b.dataset.s === i));
  const s = pScen[i];
  $('#pfan').innerHTML = `<div class="small muted" style="margin-bottom:6px">The model asked for ${s.calls.length} call${s.calls.length > 1 ? 's' : ''} in one turn. Your orchestrator fans out concurrently:</div><div class="docs">` +
    s.calls.map(([n, ok]) => `<div class="doc ${ok ? 'in' : ''}" style="grid-template-columns:minmax(0,1fr) auto"><code>${esc(s.label ? s.label + '("' + n + '")' : n)}</code><span class="pill ${ok ? 'g' : 'r'}">${ok ? '200 OK' : 'failed'}</span></div>`).join('') + '</div>';
  $('#pverdict').innerHTML = s.v;
};
$$('#pscen button').forEach(b => b.addEventListener('click', () => renderPar(+b.dataset.s)));
renderPar(0);

/* ---------- 4. lost in the middle chart ---------- */
const litm = $('#litm');
const litmSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
litm.appendChild(litmSvg);
const drawLitm = () => {
  const W = litm.clientWidth, H = litm.clientHeight, L = 16, R = 16, T = 26, B = 30;
  const x = t => L + t * (W - L - R), y = v => T + (1 - v) * (H - T - B);
  let d = '';
  for (let i = 0; i <= 60; i++) { const t = i / 60; const v = 0.32 + 0.6 * ((2 * t - 1) ** 2) + (t < 0.5 ? 0.06 * (1 - t) : 0); d += (i ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(Math.min(v, 0.98)).toFixed(1); }
  const narrow = W < 420;
  litmSvg.innerHTML = `
    <line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="var(--line)" stroke-width="1.5"/>
    <path d="${d}" fill="none" stroke="var(--sky)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${x(0)}" cy="${y(0.98)}" r="6" fill="var(--orange)"/>
    <circle cx="${x(1)}" cy="${y(0.92)}" r="6" fill="var(--orange)"/>
    <text x="${x(0) + 12}" y="${y(0.98) + 4}">most attention</text>
    <text x="${x(0.5)}" y="${y(0.32) - 12}" text-anchor="middle">${narrow ? 'middle: lost' : 'middle: gets lost'}</text>
    <text x="${L}" y="${H - 8}">start of context</text>
    <text x="${W - R}" y="${H - 8}" text-anchor="end">end</text>`;
};
const litmObs = new ResizeObserver(drawLitm); litmObs.observe(litm);

/* ---------- 5. RRF ---------- */
const rrfDocs = {D1:'High-performance PC optimization and speed fix', D2:'How to fix a leaky faucet in a kitchen', D3:'Latency reduction strategies for fast systems', D4:'Troubleshooting computer hardware and repair', D5:'Speed limit science and road safety manual', D6:'Maintenance routine for industrial machines', D7:'A quick fix for common errors', D8:'Cooling and thermal tuning for gaming rigs'};
const kwList = ['D1','D5','D2','D7'];
const semList = ['D1','D3','D4','D6','D8','D2'];
const ceOrder = ['D1','D3','D4','D8','D7','D6','D5','D2'];
$('#rrfKw').innerHTML = kwList.map(d => `<li><b>${d}</b> ${esc(rrfDocs[d])}</li>`).join('');
$('#rrfSem').innerHTML = semList.map(d => `<li><b>${d}</b> ${esc(rrfDocs[d])}</li>`).join('');
const renderRRF = () => {
  const k = +$('#kslide').value; $('#kval').textContent = k;
  const sc = {};
  [kwList, semList].forEach(l => l.forEach((d, i) => sc[d] = (sc[d] || 0) + 1 / (k + i + 1)));
  let rows = Object.entries(sc).sort((a, b) => b[1] - a[1]);
  const ce = $('#rrfCE').checked;
  if (ce) rows = ceOrder.filter(d => sc[d] !== undefined).map(d => [d, sc[d]]);
  const parts = d => [kwList, semList].map((l, j) => { const r = l.indexOf(d); return r < 0 ? null : `1/(${k}+${r + 1})`; }).filter(Boolean).join(' + ');
  $('#rrfTable tbody').innerHTML = rows.map(([d, s], i) => `<tr class="${i === 0 ? 'top1' : ''} ${d === 'D2' && i < 3 ? 'hi' : ''}"><td class="n">${i + 1}</td><td><b>${d}</b> ${esc(rrfDocs[d])}<div class="small muted">${parts(d)}</div></td><td class="n">${s.toFixed(5)}</td></tr>`).join('');
  const d2 = rows.findIndex(r => r[0] === 'D2') + 1;
  $('#rrfNote').innerHTML = ce
    ? 'With a cross-encoder after RRF (illustrative order), the model reads "speed fix" against each title and understands the topic is computer performance. The faucet drops to the bottom. This is the fix Ajay suggested live in class.'
    : `D1 is #1 in both lists, so it wins. Notice <b>D2 "leaky faucet" lands at #${d2}</b>: it appears in <i>both</i> lists (because of the word "fix"), so RRF rewards it. Ajay spotted this in class: RRF only sees positions, not meaning. D3 and D5 tie because each sits at #2 in exactly one list.`;
};
$('#kslide').addEventListener('input', renderRRF);
$('#rrfCE').addEventListener('change', renderRRF);
renderRRF();

/* ---------- 6. metadata ---------- */
const mdDocs = [
  {id:'R1', t:'Total revenue for the period was $12.0M, up 8%.', y:2025, q:1},
  {id:'R2', t:'Total revenue for the period was $13.5M, with strong renewals.', y:2025, q:2},
  {id:'R3', t:'Total revenue for the period was $14.1M, a record holiday quarter.', y:2025, q:4},
  {id:'R4', t:'Total revenue for the period was $15.0M, driven by enterprise deals.', y:2026, q:1},
  {id:'R5', t:'Total revenue for the period was $16.2M, new region launched.', y:2026, q:2}
];
const renderMd = () => {
  const on = $('#mdOn').checked;
  $('#mdFilter').innerHTML = on
    ? 'Step 1, a small LLM call: <i>"Extract filters from this query. Return JSON with year and quarter. Convert Q1 or first quarter to 1."</i> → <code>{"year": 2026, "quarter": 1}</code>, which becomes <code>WHERE year = 2026 AND quarter = 1</code>'
    : 'No filter: every revenue chunk is "similar" to the question, so all of them go into the prompt. Note the chunk text itself never says which quarter it is.';
  $('#mdDocs').innerHTML = mdDocs.map(d => { const keep = !on || (d.y === 2026 && d.q === 1); return `<div class="doc ${keep ? (on ? 'win' : 'in') : 'out'}"><span class="id">${d.id}</span><span>${esc(d.t)}</span><span class="pill b">${d.y} · Q${d.q}</span></div>`; }).join('');
  $('#mdAns').innerHTML = on
    ? '<b>LLM answer:</b> Revenue for Q1 2026 was <b>$15 million</b>. <span class="muted small">(1 chunk in the prompt: correct and cheaper)</span>'
    : '<b>LLM answer:</b> "The provided context does not specify the revenue for Q1 2026. The sources list different revenue figures without associating dates or quarters." <span class="muted small">(the actual class output)</span>';
};
$('#mdOn').addEventListener('change', renderMd);
renderMd();

/* ---------- 7. cross-encoder ---------- */
const ceDocs = {
  A:'Clinical trials show aspirin treats headaches by reducing prostaglandin production.',
  B:'Aspirin is a highly effective medication used for treating headaches and fever.',
  C:'To treat a headache, doctors often recommend aspirin or rest.',
  D:'Taking aspirin for a headache should be done with food.',
  E:'A severe headache is a known rare side effect of taking aspirin.',
  F:'Headaches are often caused by stress and not by a lack of aspirin.'
};
const ceRank = {
  bi:[['A',0.79],['E',0.77],['B',0.74],['D',0.73],['F',0.72],['C',0.69]],
  ce:[['A',9.1],['B',8.4],['C',7.9],['D',5.2],['E',-2.3],['F',-6.8]]
};
const renderCE = m => {
  $$('#ceSeg button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  $('#ceDocs').innerHTML = ceRank[m].map(([d, s], i) => `<div class="doc ${(d === 'E' || d === 'F') ? (m === 'bi' && i < 5 ? 'win' : 'out') : 'in'}"><span class="id">#${i + 1}</span><span>${esc(ceDocs[d])}</span><span class="pill ${m === 'bi' ? 'b' : 'o'}">${m === 'bi' ? 'cos ' + s.toFixed(2) : 'score ' + s.toFixed(1)}</span></div>`).join('');
  $('#ceNote').innerHTML = m === 'bi'
    ? 'Cosine similarity ranks the <b>side-effect</b> sentence #2 and the <b>negation</b> ("not a lack of aspirin") #5. Both are highlighted because they contain "aspirin" + "headache", yet neither answers the question.'
    : 'The cross-encoder reads <code>[query] [SEP] [document]</code> as one input, so each query word "looks at" each document word. It understands "side effect" and "not" and pushes those two to the bottom. Scores are raw relevance logits, not cosine.';
};
$$('#ceSeg button').forEach(b => b.addEventListener('click', () => renderCE(b.dataset.m)));
renderCE('bi');

$('#funnel').innerHTML = [
  ['10M docs → ~80M chunks', 'Indexed offline: embeddings and BM25 index built ahead of time', 100, 0],
  ['Metadata / RBAC pre-filter', 'Exact rules, milliseconds', 86, 0],
  ['ANN top-40 ∥ BM25 top-40', 'Bi-encoder + keyword, ~10–50 ms, optimizes RECALL', 70, 0],
  ['RRF → ~60 unique candidates', 'Rank fusion, microseconds', 56, 0],
  ['Cross-encoder → ordered top-40', '~10–20 ms per pair (batched), optimizes PRECISION', 42, 1],
  ['Score > 0.4 → top 5 to the LLM', 'Else refuse: "could not find anything relevant"', 28, 1]
].map(([t, s, w, o]) => `<div class="fun"><div class="${o ? 'o' : ''}" style="width:${w}%" title="${esc(t)}">${esc(t)}</div><small>${esc(s)}</small></div>`).join('');

/* ---------- 8. HyDE ---------- */
const hyDocs = {
  H1:'Urban forests: how planting street trees lowers city air pollution',
  H2:'Liquid cooling systems for data-centre servers',
  H3:'Photobioreactors: glass tanks of microalgae that absorb CO₂ and pollutants on city streets',
  H4:'Carbon-capture mats and moss walls for cleaner urban air',
  H5:'Smog alerts: traffic restrictions during high-pollution days'
};
const hyOrder = {std:['H1','H2','H5','H4','H3'], hyde:['H3','H4','H1','H5','H2']};
const renderHy = m => {
  $$('#hySeg button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  $('#hyText').innerHTML = m === 'std'
    ? '<b>Search key = the raw question.</b> Words like "trees" and "liquid" pull in the wrong documents.'
    : '<b>Search key = LLM-written hypothetical answer:</b> <i>"Liquid trees are photobioreactors: tanks of water and microalgae installed on streets. The algae absorb CO₂ and pollutants through photosynthesis and release oxygen, cleaning air where real trees cannot be planted."</i>';
  $('#hyDocs').innerHTML = hyOrder[m].map((d, i) => `<div class="doc ${d === 'H3' ? 'win' : (i < 2 ? 'in' : '')}"><span class="id">#${i + 1}</span><span>${esc(hyDocs[d])}</span><span>${d === 'H3' ? '<span class="pill o">the right one</span>' : ''}</span></div>`).join('');
};
$$('#hySeg button').forEach(b => b.addEventListener('click', () => renderHy(b.dataset.m)));
renderHy('std');

/* ---------- 9. semantic cache ---------- */
const cQ = [
  {q:'Please clarify the conclusion of the movie Arrival', t:'para', s:.93},
  {q:'What happens at the end of Arrival?', t:'para', s:.89},
  {q:'Explain the beginning of the movie Arrival', t:'near', s:.88},
  {q:'arrival ending explained pls', t:'para', s:.86},
  {q:'Explain the ending of the movie Interstellar', t:'near', s:.84},
  {q:'Can you break down the final twist in Arrival?', t:'para', s:.81},
  {q:'Who directed the movie Arrival?', t:'near', s:.79},
  {q:'Is Arrival based on a book?', t:'near', s:.74},
  {q:'Best pizza in Bangalore', t:'other', s:.12}
];
const renderCache = () => {
  const th = +$('#thr').value; $('#thv').textContent = th.toFixed(2);
  let hits = 0, good = 0, bad = 0;
  $('#cTable tbody').innerHTML = cQ.map(r => {
    const hit = r.s >= th; if (hit) { hits++; r.t === 'para' ? good++ : bad++; }
    const res = hit ? (r.t === 'para' ? '<span class="pill g">hit, correct</span>' : '<span class="pill r">hit, WRONG answer</span>') : (r.t === 'para' ? '<span class="pill o">miss, LLM call</span>' : '<span class="pill b">miss, correct</span>');
    return `<tr><td>${esc(r.q)}</td><td>${r.t === 'para' ? 'paraphrase' : r.t === 'near' ? 'near-miss' : 'unrelated'}</td><td class="n">${r.s.toFixed(2)}</td><td>${res}</td></tr>`;
  }).join('');
  $('#cHit').textContent = Math.round(hits / cQ.length * 100) + '%';
  $('#cAcc').textContent = hits ? Math.round(good / hits * 100) + '%' : 'n/a';
  $('#cBad').textContent = bad;
};
$('#thr').addEventListener('input', renderCache);
renderCache();

/* ---------- 10. capacity ---------- */
const fmtB = b => b >= 1e12 ? (b / 1e12).toFixed(2) + ' TB' : b >= 1e9 ? Math.round(b / 1e9) + ' GB' : Math.round(b / 1e6) + ' MB';
const renderCap = () => {
  const docs = +$('#cDocs').value * 1e6, ch = +$('#cChunks').value, dim = +$('#cDim').value, by = +$('#cBytes').value, ov = +$('#cOver').value, node = +$('#cNode').value;
  const vecs = docs * ch, raw = vecs * dim * by, ram = raw * ov, nodes = Math.max(1, Math.ceil(ram / (node * 1e9 * 0.75)));
  $('#oRaw').textContent = fmtB(raw); $('#oRam').textContent = fmtB(ram); $('#oNodes').textContent = nodes;
  $('#oSum').innerHTML = `${(vecs / 1e6).toLocaleString()}M vectors × ${dim} dims × ${by} bytes = ${fmtB(raw)} raw, × ${ov} index overhead = <b>${fmtB(ram)}</b>. Assuming ~75% of each ${node} GB node is usable for the index, you need <b>${nodes}</b> node${nodes > 1 ? 's' : ''} (before replicas). Compare: the raw text was only ${fmtB(docs * 2000)}.`;
  const dau = +$('#qDau').value, per = +$('#qPer').value, pk = +$('#qPeak').value;
  const avg = dau * per / 86400;
  $('#qOut').innerHTML = `${dau.toLocaleString()} × ${per} ÷ 86,400 s = <b>${avg.toFixed(1)}</b> avg QPS, × ${pk} peak = <b>${Math.round(avg * pk)} QPS</b> at peak. Add headroom: design for ~${Math.ceil(avg * pk * 1.25 / 10) * 10}.`;
};
$$('#cDocs,#cChunks,#cDim,#cBytes,#cOver,#cNode,#qDau,#qPer,#qPeak').forEach(e => e.addEventListener('input', renderCap));
renderCap();

/* ---------- appendix: streaming ---------- */
const frags = ['{"loc', 'ation": "To', 'kyo", "un', 'it": "cel', 'sius"}', '[content_block_stop]'];
let fI = 0;
const renderStream = () => {
  const got = frags.slice(0, fI).filter(f => f[0] !== '[');
  const buf = got.join('');
  $('#stBuf').innerHTML = got.length ? got.map((f, i) => `<span class="${i === got.length - 1 ? 'f' : ''}">${esc(f)}</span>`).join('') : '<span style="opacity:.6">buffer is empty</span>';
  let ok = true; try { JSON.parse(buf); } catch (e) { ok = false; }
  const stopped = fI >= frags.length;
  $('#stState').innerHTML = stopped
    ? '<span class="pill g">content_block_stop</span> Input complete: <code>json.loads</code> succeeds, so <b>execute</b> <code>get_weather(location="Tokyo", unit="celsius")</code>.'
    : fI === 0 ? 'Waiting for the tool_use block…'
    : ok ? 'Buffer parses, but the block isn\'t closed yet. Keep waiting for <code>content_block_stop</code>.'
    : '<span class="pill r">incomplete</span> Partial JSON: parsing would fail and executing now would use half-baked input. <b>Keep buffering.</b>';
  $('#stPlay').disabled = stopped;
};
$('#stPlay').addEventListener('click', () => { fI++; renderStream(); });
$('#stReset').addEventListener('click', () => { fI = 0; renderStream(); });
renderStream();

/* ---------- appendix: context precision ---------- */
let cp = [1, 0, 1, 0, 0];
const renderCP = () => {
  $('#cpChunks').innerHTML = cp.map((r, i) => `<button class="${r ? 'rel' : 'irr'}" data-i="${i}" aria-pressed="${!!r}">Chunk ${i + 1}: ${r ? 'relevant' : 'noise'}</button>`).join('');
  $$('#cpChunks button').forEach(b => b.addEventListener('click', () => { cp[+b.dataset.i] ^= 1; renderCP(); }));
  let hit = 0; const terms = [];
  cp.forEach((r, i) => { if (r) { hit++; terms.push({k: i + 1, p: hit / (i + 1)}); } });
  const n = terms.length;
  $('#cpOut').innerHTML = n
    ? terms.map(t => `p@${t.k} = ${t.p === 1 ? '1' : t.p.toFixed(2)}`).join(', ') + ` → context precision = (${terms.map(t => t.p === 1 ? '1' : t.p.toFixed(2)).join(' + ')}) ÷ ${n} = <b>${(terms.reduce((a, t) => a + t.p, 0) / n).toFixed(3)}</b>. Move the relevant chunks to the front and the score rises.`
    : 'No relevant chunks: context precision is 0. The retriever found nothing useful.';
};
renderCP();

/* ---------- appendix: faithfulness ---------- */
const claims = [['Aspirin can treat headaches.', 1], ['It works by reducing prostaglandin production.', 1], ['It was first made by Felix Hoffmann in 1897.', 0], ['It is best taken with food.', 1]];
$('#fClaims').innerHTML = '<p class="small" style="margin-bottom:6px">Context = the aspirin passages above. Claims extracted from the answer (tick = context supports it):</p>' +
  claims.map(([c, s], i) => `<label class="chk" style="display:flex"><input type="checkbox" data-i="${i}" ${s ? 'checked' : ''}> ${esc(c)}</label>`).join('');
const renderF = () => {
  const boxes = $$('#fClaims input'); const sup = boxes.filter(b => b.checked).length;
  $('#fOut').innerHTML = `Faithfulness = ${sup} supported ÷ ${boxes.length} claims = <b>${(sup / boxes.length).toFixed(2)}</b>. ${sup < boxes.length ? 'An unsupported claim may be true in the real world, but it isn\'t from your documents, so in a zero-hallucination system it gets refused.' : 'Every claim is traceable to the context.'}`;
};
$$('#fClaims input').forEach(b => b.addEventListener('change', renderF));
renderF();

/* ---------- interview Q&A ---------- */
const QA = [
 ['What is tool calling, and who executes the tool?', 'The model outputs a structured request (tool name + JSON args). Your application executes it and returns the result.', 'We send tool definitions (name, description, JSON schema) with the prompt. When the model decides it needs external information or an action, it returns a tool call instead of text. The application parses it, runs the real function, handles errors, timeouts and rate limits, appends a tool-result message and calls the model again. The model\'s role is reasoning and argument construction only. Agent SDKs wrap this loop but don\'t remove it.'],
 ['How does the model pick the right tool?', 'Only from the names, descriptions and parameter schemas you give it, so description quality decides accuracy.', 'It reads the tool list as text and matches it to the user\'s intent. Ambiguous or overlapping descriptions cause wrong or skipped calls, and these failures are invisible until production. Say what the tool does, when to use it, when NOT to, and which other tool to use instead. In class, tightening three weather-tool descriptions moved accuracy from 32/50 to 46/50.'],
 ['You have 300 tools. What do you do?', 'Don\'t send all 300. Route by intent to specialist agents, or load tools just in time via a tool-search tool.', 'Every definition costs context tokens and adds confusion. Option 1: an orchestrator classifies intent and routes to a domain agent with a small toolset (microservice-style). Option 2: dynamic tool loading, where tool descriptions are indexed (keyword, embedding or hierarchical clusters) and the model calls one search tool to fetch the relevant 5–10. It costs an extra round trip. Choose based on latency budget and how separable the domains are.'],
 ['How do you design a reliable tool schema?', 'Explicit semantics (when and when not), required vs optional with defaults, enums, few tools per call.', 'Treat it as an API contract: clear name, a description with usage boundaries, every parameter described with its format (YYYY-MM-DD), required fields marked, optional fields defaulted in code, enums for closed sets. Validate model-produced args in code and return helpful error messages so the model can self-correct.'],
 ['The model keeps corrupting product IDs passed between tools. Fix?', 'Never make the model copy long IDs. Inject them from code, or have the model choose an index (0–9) that code maps back.', 'LLMs aren\'t reliable at reproducing UUIDs or SKUs verbatim. Deterministic data the agent already knows should stay in the agent layer and never pass through the LLM. When the model must choose among results, present a numbered list and ask for the number, because small integers are single tokens and rarely get mangled.'],
 ['When do you use parallel tool calls, and how do you handle partial failure?', 'When calls are independent. The failure policy depends on the use case: retry and abort when all are required, use partial results when each is useful on its own, best guess when knowledge suffices.', 'Fan out concurrently, gather, return results together, which cuts latency. Track which call failed by its arguments. A 4-city comparison or trip booking needs every result, so retry with backoff and abort if it still fails, never letting the model fill gaps. Multi-source research can proceed with what succeeded and note the gap. Assume every external call can fail or be rate-limited.'],
 ['Should retries live in code or in the agent loop?', 'Known error types go in code (cheap, bounded). Judgement calls can go to the agent loop, but that costs full-context tokens per retry and needs a max-steps cap.', 'Code retries are deterministic and cheap: backoff, jitter, honouring rate-limit headers. Agentic retries are flexible (e.g. "try the closest city spelling") but resend the whole context each time, can loop forever on a typo, and hand control to the model. Always cap steps.'],
 ['Why hybrid search? Isn\'t vector search enough?', 'Vectors capture meaning but miss exact tokens like error codes and SKUs. BM25 does the opposite. Hybrid improves recall.', '"How do I reset my password" → "Account recovery steps" is a semantic match. "1099-MISC" is an opaque code only keyword search finds. Run BM25 (Elasticsearch) and ANN (vector DB) in parallel and fuse with RRF. Many engines (Weaviate, Elasticsearch, Pinecone, Azure AI Search) now do it natively.'],
 ['Explain Reciprocal Rank Fusion.', 'score(d) = Σ over lists of 1/(k + rank). It uses only ranks, k ≈ 60 dampens the advantage of rank #1, and agreement across lists wins.', 'Scores from different retrievers aren\'t comparable, but ranks are. A document at #2 in both lists beats one at #1 in one list and absent from the other. Without k, 1/1 vs 1/2 is a huge gap. With k = 60, 1/61 vs 1/62 is small. It\'s microseconds with no LLM. It only knows positions, not meaning, so add a reranker if evals require it.'],
 ['Pre-filter vs post-filter? Where does RBAC go?', 'Pre-filter: apply hard metadata constraints before vector search. RBAC is always a pre-filter, so unauthorized text never enters the context.', 'Post-filtering wastes the retrieval budget: the top-40 similar chunks may all fail the filter. Extract filters from the query with a small structured LLM call (year, quarter, source), store metadata on every chunk at ingestion, and pass filters to the vector DB and search engine. Similar is not the same as correct: Q2 looks like Q1.'],
 ['Bi-encoder vs cross-encoder?', 'Bi-encoder: separate embeddings, cosine, precomputed, fast, used for recall. Cross-encoder: query and document together through a transformer, slow, accurate, used for precision on a shortlist.', 'Bi-encoders compress a whole chunk into one vector, so query and document never "see" each other, which makes them weak on negation and exact terms. Cross-encoders have full token-to-token attention across the pair but need N inference calls per query (1M docs × 20 ms ≈ 5.5 h), so they run only on the top ~40 after ANN, BM25 and RRF. Example model: ms-marco-MiniLM-L-6-v2.'],
 ['Why not let an LLM rerank?', 'You can, but it costs far more tokens and latency. A cross-encoder gets most of the quality at a fraction of the cost.', 'Cross-encoder: faster than an LLM, slower than a bi-encoder. Accept extra latency only if evals show a meaningful accuracy gain (MRR or NDCG deltas). It can also be fine-tuned to your domain.'],
 ['What is "lost in the middle"?', 'LLMs attend most to the start and end of long contexts and less to the middle, so the order of retrieved passages matters.', 'This is why we rank and rerank rather than concatenate results, keep top-K small (e.g. 5), and put the most relevant passages first. RAGAS context precision penalizes relevant chunks buried under noise.'],
 ['What is HyDE and when does it help?', 'Have the LLM write a hypothetical answer, embed that, and retrieve real documents near it. It helps when user wording differs from corpus wording.', 'The query–document gap is a common RAG failure. Start with query expansion (3 paraphrases). HyDE prompt: "write a short document answering this; if unsure, write what an answer would typically look like." The fake text is only a search key, and answers still come from retrieved docs. Useful for scientific, legal and jargon-heavy corpora. It costs one extra LLM call.'],
 ['Design a semantic cache. When would you not use one?', 'Normalize → embed → nearest past query → if cosine ≥ threshold return stored answer. Skip it for personalized or RBAC answers or fast-changing data.', 'Store the query vector in a vector DB with a pointer to the answer in Redis or Postgres. Calibrate the threshold on seed, paraphrase and near-miss sets by plotting hit rate vs precision, starting near 0.85: too low serves wrong answers, too high and the hit rate collapses. Best for static docs bots and bounded support queries. Use a cheap model for normalization, consider storing several paraphrases, and set a TTL.'],
 ['How do you invalidate a semantic cache when documents change?', 'Simplest: a TTL aligned with the freshness SLA (e.g. 15 min). Precise: a reverse index from document to the cached queries that used it.', 'The cache is keyed by query, so finding affected entries needs an inverted index (doc → queries) maintained on write, which adds complexity. Most systems accept a short TTL as bounded staleness.'],
 ['How do you get "zero hallucination" in RAG?', 'High-recall/high-precision retrieval, a relevance threshold with refusal, grounded prompting at temperature 0, then claim-level verification against the passages.', 'Refuse when no passage scores above the threshold ("could not find anything relevant"). Prompt: answer only from the passages, otherwise output INSUFFICIENT_CONTEXT. After generation, split the answer into atomic claims and check each with NLI entailment against the top passages, refusing on any unverified claim. Return passages and highlights as citations, with a query_id for tracing.'],
 ['Estimate memory for a vector index of 10M docs.', '10M × 8 chunks × 1536 dims × 4 bytes ≈ 491 GB, × ~1.5 HNSW overhead ≈ 700+ GB RAM, so a distributed vector DB.', 'Then shard (custom key or consistent hashing, scatter-gather on query), add replicas, or cut memory with float16, int8 or product quantization (~8× smaller, some recall loss). Compare: raw text is only 20 GB in Postgres or Elasticsearch. Embeddings dominate storage.'],
 ['Walk through the write path, including updates and failures.', 'S3 event → SQS → ingester: chunk (with overlap) → embed → write Postgres, vector DB, Elasticsearch. Mark live only after all succeed, retry from the queue, DLQ on repeated failure.', 'Backfills run many ingesters, each owning S3 prefixes (git-style id folders), coordinated so they don\'t list the same files. Updates: delete all docid_chunkid entries and re-ingest the whole document (chunk boundaries shift, so no diffs). Deletes are rare, so hard delete everywhere with retries. ~1,000 updates/day is tiny, so a couple of workers suffice.'],
 ['Elasticsearch is down. Do you answer from vector search alone?', 'It depends on the product. For a correctness-first system, cascade the error. For a low-stakes one, degrade gracefully.', 'Using one retriever lowers recall, which a zero-hallucination system shouldn\'t silently accept. Contrast with a cache outage: just skip the cache, which is slower but still correct. LLM rate limits get exponential backoff with jitter, then a clear error.'],
 ['How do you evaluate a RAG system?', 'Retrieval: context precision and recall, MRR and NDCG. Generation: faithfulness and answer relevance. Automate with RAGAS as a regression suite.', 'Context precision rewards relevant chunks ranked early. Faithfulness = supported claims ÷ total claims (an LLM judge splits and checks claims). Keep a golden eval set and run it on every change (chunking, k, reranker, threshold) so optimizations don\'t silently lower quality.'],
 ['How do you stream responses when tools are involved?', 'Stream text deltas to the user, but buffer tool-input JSON fragments and execute only at content_block_stop.', 'Time to first token is the key UX metric, so stream status events ("searching…") over SSE while retrieval runs. Tool arguments arrive as partial JSON, and executing early could run a destructive tool with half an ID. Note that whole-answer guardrails (claim verification) need the full text before release.']
];
$('#qaList').innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p><p class="muted" style="margin:0">${esc(l)}</p></div></details>`).join('');
let fcI = 0;
const renderFC = () => {
  $('#fcQ').textContent = QA[fcI][0]; $('#fcA').textContent = QA[fcI][1]; $('#fcA').hidden = true;
  $('#fcShow').textContent = 'Show answer'; $('#fcN').textContent = `Card ${fcI + 1} of ${QA.length}`;
};
$('#fcShow').addEventListener('click', () => { const a = $('#fcA'); a.hidden = !a.hidden; $('#fcShow').textContent = a.hidden ? 'Show answer' : 'Hide answer'; });
$('#fcNext').addEventListener('click', () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

/* ---------- glossary ---------- */
const G = [
 ['Tool / function calling', 'The model asks your code to run a named function with arguments. Your code runs it.'],
 ['Tool schema', 'Name + description + JSON schema of parameters: the contract the model reads.'],
 ['Enum', 'A fixed list of allowed values, the cheapest way to stop made-up arguments.'],
 ['Dynamic tool loading', 'Search a tool registry and load only the few relevant tools into the prompt.'],
 ['Orchestrator', 'A router that detects intent and hands work to the right agent.'],
 ['Parallel tool calls', 'Several independent tool requests in one model turn, executed concurrently.'],
 ['Backoff with jitter', 'Wait longer after each failed retry, plus randomness so clients don\'t retry in sync.'],
 ['RAG', 'Retrieve relevant passages from your data and give them to the LLM to answer from.'],
 ['Embedding', 'A list of numbers representing the meaning of a text. Similar meanings sit close together.'],
 ['Cosine similarity', 'How closely two embeddings point the same way: 1 = same direction, 0 = unrelated.'],
 ['Dense retrieval', 'Search by embedding similarity (vector DB).'],
 ['Sparse retrieval / BM25', 'Keyword search scoring rare, repeated words, via an inverted index (Elasticsearch).'],
 ['Hybrid search', 'Run dense and sparse search together and fuse the results.'],
 ['Recall', 'Did the right document make it into the candidate set at all?'],
 ['Precision', 'How much of what you return is relevant, and is the best on top?'],
 ['RRF', 'Reciprocal Rank Fusion: Σ 1/(k + rank) to merge ranked lists. k ≈ 60.'],
 ['Metadata filtering', 'Exact WHERE-style constraints (year, tenant, ACL) applied around vector search.'],
 ['RBAC', 'Role-based access control: users may only retrieve what they\'re allowed to see.'],
 ['Pre-filter / post-filter', 'Filter before vector search (safe, efficient) or after (wastes top-K).'],
 ['Bi-encoder', 'Embeds query and documents separately and compares vectors. Fast, precomputable.'],
 ['Cross-encoder', 'Scores a (query, document) pair jointly with full attention. Accurate, slow.'],
 ['ANN / HNSW / LSH', 'Approximate nearest-neighbour search: graph (HNSW) or hashing (LSH) to avoid comparing every vector.'],
 ['Lost in the middle', 'LLMs under-use information placed in the middle of a long prompt.'],
 ['Query–document gap', 'Users and documents describe the same thing in different words.'],
 ['HyDE', 'Hypothetical Document Embedding: search with an LLM-written fake answer.'],
 ['Semantic cache', 'Reuse stored answers for queries whose meaning is close enough.'],
 ['Hit rate', 'Share of queries served from cache.'],
 ['TTL', 'Time-to-live: cached entries expire automatically.'],
 ['SSE', 'Server-Sent Events: one-way streaming from server to browser (tokens, status).'],
 ['TTFT', 'Time to first token, the latency users actually feel.'],
 ['Chunking with overlap', 'Split documents into passages that share a few tokens (e.g. 32) so ideas aren\'t cut in half.'],
 ['Product quantization', 'Compressing vectors (~8× smaller) at some cost in recall.'],
 ['Scatter-gather', 'Send a query to all shards in parallel and merge the answers.'],
 ['Dead-letter queue', 'Where messages go after repeated failures, for humans to inspect.'],
 ['Eventual consistency', 'Updates show up after a delay (here ≤ ~15 min), not instantly.'],
 ['NLI entailment', 'A model checks whether a passage logically supports a claim.'],
 ['RAGAS', 'A framework for LLM-judged RAG metrics without human labels.'],
 ['Context precision', 'Are relevant chunks ranked near the top?'],
 ['Faithfulness', 'Supported claims ÷ total claims in the answer.'],
 ['MRR / NDCG', 'Rank-aware metrics: how high the first and other relevant results appear.']
];
$('#gloss tbody').innerHTML = G.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join('');
}
