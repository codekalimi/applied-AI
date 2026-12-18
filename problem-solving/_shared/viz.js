/* Course 12 · step-through visualisers.
   Each algorithm in ALGOS turns parsed inputs into an array of frames; render() draws one frame.
   Frame parts (all optional): arr, cls {i: class}, ptr {i: [labels]}, ix (custom index labels),
   arr2 {label, vals, cls, ix}, linked {vals, next, ptr}, tree {nodes, cls}, grid {rows, cls, rl, cl},
   bars {rows:[{label, items:[{s,e,cls}]}]}, panels [{t:'map'|'list'|'vars'|'pre', title, ...}], note. */
(function () {
'use strict';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = v => v === Infinity ? '∞' : v === -Infinity ? '−∞' : v === null || v === undefined ? '·' : String(v);
const range = (a, b, c, extra) => { const o = {}; for (let i = a; i <= b; i++) o[i] = c; return Object.assign(o, extra || {}); };
const pp = list => { const o = {}; list.forEach(([i, l]) => { if (i == null) return; (o[i] = o[i] || []).push(l); }); return o; };
const mp = (title, m, hl) => ({t: 'map', title, items: [...m.entries()], hl});
const lst = (title, items, hl) => ({t: 'list', title, items, hl});
const vars = items => ({t: 'vars', title: 'Variables', items});
const need = (cond, msg) => { if (!cond) throw msg; };

const PARSE = {
  arr: t => { const a = JSON.parse('[' + t + ']'); need(a.every(x => typeof x === 'number'), 'numbers separated by commas'); return a; },
  num: t => { const n = Number(t); need(t.trim() !== '' && Number.isFinite(n), 'a number'); return n; },
  str: t => String(t),
  words: t => t.split(',').map(s => s.trim()).filter(Boolean),
  grid: t => t.split(';').map(r => r.split(',').map(x => Number(x.trim()))),
  pairs: t => JSON.parse('[' + t + ']'),
  tree: t => t.split(',').map(s => s.trim()).map(s => (s === 'null' || s === '') ? null : Number(s)),
  edges: t => t.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(\d+)\s*-+>?\s*(\d+)(?:\s*:\s*(-?\d+))?$/); need(m, 'edges like 0-1 (or 0-1:4 with a weight)');
    return m[3] != null ? [+m[1], +m[2], +m[3]] : [+m[1], +m[2]];
  })
};

const ALGOS = {};

/* ---------- hashing and prefix sums ---------- */
ALGOS.twoSum = ({nums, target}) => {
  need(nums.length <= 16, 'use at most 16 numbers');
  const f = [], seen = new Map();
  f.push({arr: nums, note: `Goal: two numbers that add up to ${target}. Walk left to right and remember every value you've passed.`, panels: [mp('Seen (value → index)', seen)]});
  for (let i = 0; i < nums.length; i++) {
    const want = target - nums[i];
    f.push({arr: nums, cls: {[i]: 'hl'}, ptr: {[i]: ['i']}, note: `i = ${i}, value ${nums[i]}. Its partner would be ${target} − ${nums[i]} = <b>${want}</b>. Have we seen ${want}?`, panels: [mp('Seen (value → index)', seen, want)]});
    if (seen.has(want)) {
      const j = seen.get(want);
      f.push({arr: nums, cls: {[j]: 'ok', [i]: 'ok'}, ptr: pp([[j, 'j'], [i, 'i']]), note: `Yes: ${want} was at index ${j}. Answer [${j}, ${i}]. One pass, O(n) time, O(n) memory.`, panels: [mp('Seen (value → index)', seen, want)]});
      return f;
    }
    seen.set(nums[i], i);
    f.push({arr: nums, cls: {[i]: 'win'}, ptr: {[i]: ['i']}, note: `Not yet. Store ${nums[i]} → ${i}, so a later number can find it in O(1).`, panels: [mp('Seen (value → index)', seen, nums[i])]});
  }
  f.push({arr: nums, note: 'Finished: no pair adds up to the target.'});
  return f;
};

ALGOS.prefixK = ({nums, k}) => {
  need(nums.length <= 16, 'use at most 16 numbers');
  const f = [], seen = new Map([[0, 1]]), pre = []; let sum = 0, count = 0;
  f.push({arr: nums, note: `Count subarrays summing to ${k}. Keep a running sum, and a map of how many times each running sum has appeared. Start with sum 0 seen once (the empty prefix).`, panels: [mp('Running sums seen (sum → times)', seen), vars([['sum', 0], ['count', 0]])]});
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i]; pre.push(sum);
    const want = sum - k, add = seen.get(want) || 0; count += add;
    f.push({arr: nums, cls: range(0, i, 'win', {[i]: 'hl'}), ptr: {[i]: ['i']}, arr2: {label: 'running sum after each index', vals: pre.slice()},
      note: `Running sum through index ${i} = ${sum}. A subarray ending here sums to ${k} exactly when some earlier running sum was ${sum} − ${k} = <b>${want}</b>. Seen ${add} time${add === 1 ? '' : 's'}, so count += ${add} → ${count}.`,
      panels: [mp('Running sums seen (sum → times)', seen, want), vars([['sum', sum], ['count', count]])]});
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  f.push({arr: nums, arr2: {label: 'running sum after each index', vals: pre}, note: `Answer: ${count}. O(n) time and memory, and it works with negative numbers (a sliding window wouldn't).`, panels: [mp('Running sums seen (sum → times)', seen), vars([['count', count]])]});
  return f;
};

/* ---------- two pointers ---------- */
ALGOS.pairSorted = ({nums, target}) => {
  need(nums.length <= 16, 'use at most 16 numbers');
  const f = []; let L = 0, R = nums.length - 1;
  f.push({arr: nums, ptr: pp([[L, 'L'], [R, 'R']]), note: `Sorted array, target ${target}. L starts at the smallest, R at the largest.`});
  while (L < R) {
    const s = nums[L] + nums[R], base = range(L, R, 'win');
    if (s === target) { f.push({arr: nums, cls: Object.assign(base, {[L]: 'ok', [R]: 'ok'}), ptr: pp([[L, 'L'], [R, 'R']]), note: `${nums[L]} + ${nums[R]} = ${s}. Found: indices ${L} and ${R}. O(n) time, O(1) memory.`}); return f; }
    if (s < target) { f.push({arr: nums, cls: Object.assign(base, {[L]: 'hl', [R]: 'hl'}), ptr: pp([[L, 'L'], [R, 'R']]), note: `${nums[L]} + ${nums[R]} = ${s}, too small. Moving R left can only shrink the sum, so the only useful move is L → right.`}); L++; }
    else { f.push({arr: nums, cls: Object.assign(base, {[L]: 'hl', [R]: 'hl'}), ptr: pp([[L, 'L'], [R, 'R']]), note: `${nums[L]} + ${nums[R]} = ${s}, too big. Moving L right can only grow it, so move R ← left.`}); R--; }
  }
  f.push({arr: nums, note: 'The pointers met: no pair adds up to the target.'});
  return f;
};

ALGOS.container = ({h}) => {
  need(h.length <= 16, 'use at most 16 heights');
  const f = []; let L = 0, R = h.length - 1, best = 0, bL = 0, bR = 0;
  f.push({arr: h, ptr: pp([[L, 'L'], [R, 'R']]), note: 'Most water between two lines. Start with the widest pair.'});
  while (L < R) {
    const area = Math.min(h[L], h[R]) * (R - L);
    if (area > best) { best = area; bL = L; bR = R; }
    const moveL = h[L] < h[R];
    f.push({arr: h, cls: Object.assign(range(L, R, 'win'), {[L]: 'hl', [R]: 'hl'}), ptr: pp([[L, 'L'], [R, 'R']]),
      note: `Width ${R - L} × min(${h[L]}, ${h[R]}) = ${area}. Best ${best}. Move the shorter line (${moveL ? 'L' : 'R'}): keeping it can never help, because width only shrinks and the height is capped by that short line.`, panels: [vars([['best', best]])]});
    if (moveL) L++; else R--;
  }
  f.push({arr: h, cls: {[bL]: 'ok', [bR]: 'ok'}, ptr: pp([[bL, 'best L'], [bR, 'best R']]), note: `Answer ${best}. Each step discards one line for good: O(n).`});
  return f;
};

/* ---------- sliding window ---------- */
ALGOS.longestUnique = ({s}) => {
  const a = [...s]; need(a.length && a.length <= 18, 'use 1–18 characters');
  const f = [], last = new Map(); let L = 0, best = 0, bestL = 0;
  f.push({arr: a, note: 'Longest stretch with no repeated character. R grows the window; when a repeat lands inside it, L jumps past the earlier copy.'});
  for (let R = 0; R < a.length; R++) {
    const c = a[R];
    if (last.has(c) && last.get(c) >= L) {
      const p = last.get(c);
      f.push({arr: a, cls: range(L, R, 'win', {[R]: 'no', [p]: 'no'}), ptr: pp([[L, 'L'], [R, 'R']]), note: `'${esc(c)}' is already in the window at index ${p}. Jump L to ${p + 1}; everything before that can't be part of a valid window ending at R.`, panels: [mp('Last index of each char', last, c), vars([['best', best]])]});
      L = p + 1;
    }
    last.set(c, R);
    if (R - L + 1 > best) { best = R - L + 1; bestL = L; }
    f.push({arr: a, cls: range(L, R, 'win', {[R]: 'hl'}), ptr: pp([[L, 'L'], [R, 'R']]), note: `Window "${esc(a.slice(L, R + 1).join(''))}" (length ${R - L + 1}) has no repeats. Best so far ${best}.`, panels: [mp('Last index of each char', last, c), vars([['best', best]])]});
  }
  f.push({arr: a, cls: range(bestL, bestL + best - 1, 'ok'), note: `Answer ${best}: "${esc(a.slice(bestL, bestL + best).join(''))}". L and R each move forward at most n times: O(n).`});
  return f;
};

ALGOS.minLen = ({nums, target}) => {
  need(nums.length <= 16 && nums.every(x => x > 0), 'use up to 16 positive numbers');
  const f = []; let L = 0, sum = 0, best = Infinity, bL = -1, bR = -1;
  f.push({arr: nums, note: `Shortest subarray with sum ≥ ${target}. Expand R until the window is valid, then shrink L while it stays valid. Works because all numbers are positive.`});
  for (let R = 0; R < nums.length; R++) {
    sum += nums[R];
    f.push({arr: nums, cls: range(L, R, 'win', {[R]: 'hl'}), ptr: pp([[L, 'L'], [R, 'R']]), note: `Add ${nums[R]}: window sum ${sum}${sum >= target ? ` ≥ ${target}, valid` : ` < ${target}, keep expanding`}.`, panels: [vars([['sum', sum], ['best', best]])]});
    while (sum >= target) {
      if (R - L + 1 < best) { best = R - L + 1; bL = L; bR = R; }
      f.push({arr: nums, cls: range(L, R, 'ok'), ptr: pp([[L, 'L'], [R, 'R']]), note: `Valid with length ${R - L + 1}; best ${best}. Try shrinking: remove ${nums[L]} from the left.`, panels: [vars([['sum', sum], ['best', best]])]});
      sum -= nums[L]; L++;
    }
  }
  f.push({arr: nums, cls: bL >= 0 ? range(bL, bR, 'ok') : {}, note: best === Infinity ? 'No window reaches the target: answer 0.' : `Answer ${best}. Each index enters and leaves once: O(n).`});
  return f;
};

/* ---------- binary search ---------- */
ALGOS.binary = ({nums, target}) => {
  need(nums.length <= 20, 'use at most 20 sorted numbers');
  need(nums.every((x, i) => i === 0 || nums[i - 1] <= x), 'the array must be sorted');
  const f = []; let lo = 0, hi = nums.length - 1;
  const cut = () => { const o = {}; nums.forEach((_, i) => { if (i < lo || i > hi) o[i] = 'done'; }); return o; };
  f.push({arr: nums, ptr: pp([[lo, 'lo'], [hi, 'hi']]), note: `Search ${target}. The answer, if present, is always inside [lo, hi].`});
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) { f.push({arr: nums, cls: Object.assign(cut(), {[mid]: 'ok'}), ptr: pp([[lo, 'lo'], [mid, 'mid'], [hi, 'hi']]), note: `nums[${mid}] = ${target}. Found at index ${mid}.`}); return f; }
    const small = nums[mid] < target;
    f.push({arr: nums, cls: Object.assign(cut(), {[mid]: 'hl'}), ptr: pp([[lo, 'lo'], [mid, 'mid'], [hi, 'hi']]), note: `mid = ${mid}, value ${nums[mid]} ${small ? '<' : '>'} ${target}. ${small ? 'Everything at or left of mid is too small too' : 'Everything at or right of mid is too big too'}, so ${small ? `lo = ${mid + 1}` : `hi = ${mid - 1}`}.`});
    if (small) lo = mid + 1; else hi = mid - 1;
  }
  f.push({arr: nums, cls: cut(), ptr: pp([[lo, 'lo']]), note: `lo > hi: not present. lo = ${lo} is where it would be inserted. Each step halved the range: O(log n).`});
  return f;
};

ALGOS.koko = ({piles, h}) => {
  const mx = Math.max(...piles); need(piles.length && mx <= 40, 'keep pile sizes at most 40 so the speeds fit on screen');
  const sp = Array.from({length: mx}, (_, i) => i + 1), blank = sp.map(() => ''), f = []; let lo = 1, hi = mx;
  const hours = k => piles.reduce((s, p) => s + Math.ceil(p / k), 0);
  const marks = () => { const o = {}; sp.forEach((v, i) => { if (v < lo) o[i] = 'no'; if (v > hi) o[i] = 'done'; }); return o; };
  f.push({arr: sp, ix: blank, note: `Piles [${piles}], ${h} hours. Instead of searching an array, search the answer: speeds 1…${mx}. Key fact: if speed k works, every faster speed works too (monotonic), so binary search applies.`});
  while (lo < hi) {
    const mid = (lo + hi) >> 1, hr = hours(mid), ok = hr <= h;
    f.push({arr: sp, ix: blank, cls: Object.assign(marks(), {[mid - 1]: ok ? 'ok' : 'hl'}), ptr: pp([[lo - 1, 'lo'], [mid - 1, 'mid'], [hi - 1, 'hi']]), note: `Try speed ${mid}: hours = ${piles.map(p => `⌈${p}/${mid}⌉`).join(' + ')} = ${hr}. ${ok ? `≤ ${h}: works, so the answer is ${mid} or slower → hi = ${mid}.` : `> ${h}: too slow, so the answer is faster → lo = ${mid + 1}.`}`});
    if (ok) hi = mid; else lo = mid + 1;
  }
  f.push({arr: sp, ix: blank, cls: Object.assign(marks(), {[lo - 1]: 'ok'}), ptr: pp([[lo - 1, 'answer']]), note: `lo = hi = ${lo}: the slowest speed that finishes in ${h} hours (takes ${hours(lo)}). O(n log max).`});
  return f;
};

/* ---------- stacks ---------- */
ALGOS.nextWarmer = ({t}) => {
  need(t.length <= 14, 'use at most 14 temperatures');
  const f = [], ans = Array(t.length).fill(0), st = [];
  const S = () => lst('Stack (bottom → top): index:temp, still waiting for a warmer day', st.map(i => `${i}:${t[i]}`));
  f.push({arr: t, arr2: {label: 'answer (days to wait)', vals: ans.slice()}, note: 'For each day, how many days until a warmer one? Keep a stack of days still waiting. Temperatures in the stack only decrease from bottom to top.', panels: [S()]});
  for (let i = 0; i < t.length; i++) {
    while (st.length && t[i] > t[st[st.length - 1]]) {
      const j = st.pop(); ans[j] = i - j;
      f.push({arr: t, cls: {[i]: 'hl', [j]: 'ok'}, ptr: pp([[i, 'i'], [j, 'popped']]), arr2: {label: 'answer (days to wait)', vals: ans.slice(), cls: {[j]: 'ok'}}, note: `${t[i]} (day ${i}) is warmer than ${t[j]} (day ${j}). Day ${j}'s wait is over: answer[${j}] = ${i} − ${j} = ${i - j}. Pop it.`, panels: [S()]});
    }
    st.push(i);
    f.push({arr: t, cls: {[i]: 'win'}, ptr: {[i]: ['i']}, arr2: {label: 'answer (days to wait)', vals: ans.slice()}, note: `Push day ${i} (${t[i]}): it waits for something warmer.`, panels: [S()]});
  }
  f.push({arr: t, arr2: {label: 'answer (days to wait)', vals: ans}, note: 'Days left in the stack never get warmer: answer 0. Every day is pushed and popped at most once: O(n).', panels: [S()]});
  return f;
};

/* ---------- linked lists ---------- */
ALGOS.reverse = ({nums}) => {
  need(nums.length >= 1 && nums.length <= 8, 'use 1–8 values');
  const n = nums.length, next = nums.map((_, i) => i + 1 < n ? i + 1 : null), f = []; let prev = null, curr = 0;
  const snap = (note, extra) => f.push({linked: {vals: nums, next: next.slice(), ptr: pp([[prev, 'prev'], [curr, 'curr']].concat(extra || []))}, note});
  snap('Reverse in place with three pointers: prev (already reversed part), curr (node being fixed), and next (saved so we don\'t lose the rest).');
  while (curr !== null) {
    const nxt = next[curr];
    snap(`Save nxt = ${nxt === null ? 'None' : nums[nxt]} before touching curr.next, or the rest of the list is lost.`, [[nxt, 'nxt']]);
    next[curr] = prev;
    snap(`Point curr (${nums[curr]}).next back to prev (${prev === null ? 'None' : nums[prev]}).`, [[nxt, 'nxt']]);
    prev = curr; curr = nxt;
    snap(`Step forward: prev = ${nums[prev]}, curr = ${curr === null ? 'None' : nums[curr]}.`);
  }
  f.push({linked: {vals: nums, next: next.slice(), ptr: pp([[prev, 'new head']])}, note: `curr is None: prev (${nums[prev]}) is the new head. O(n) time, O(1) memory.`});
  return f;
};

ALGOS.cycle = ({nums, pos}) => {
  need(nums.length >= 1 && nums.length <= 12, 'use 1–12 values'); need(pos >= -1 && pos < nums.length, 'pos is -1 (no cycle) or a valid index');
  const n = nums.length, nx = i => i === null ? null : (i + 1 < n ? i + 1 : (pos >= 0 ? pos : null)), f = []; let slow = 0, fast = 0, step = 0;
  f.push({arr: nums, ptr: pp([[0, 'slow'], [0, 'fast']]), note: `Tail ${pos >= 0 ? `links back to index ${pos}` : 'ends in None'}. Slow moves 1 step, fast moves 2. If there is a loop, fast laps slow and they meet.`});
  while (true) {
    if (fast === null || nx(fast) === null) { f.push({arr: nums, note: 'fast reached the end (None): there is no cycle. O(n) time, O(1) memory.'}); return f; }
    slow = nx(slow); fast = nx(nx(fast)); step++;
    if (slow === fast) { f.push({arr: nums, cls: {[slow]: 'ok'}, ptr: pp([[slow, 'slow'], [fast, 'fast']]), note: `After ${step} steps they meet at index ${slow}: there is a cycle.`}); return f; }
    f.push({arr: nums, cls: {[slow]: 'win', [fast]: 'hl'}, ptr: pp([[slow, 'slow'], [fast, 'fast']]), note: `Step ${step}: slow at ${slow}, fast at ${fast === null ? 'None' : fast}.`});
    if (step > 50) return f;
  }
};

/* ---------- trees ---------- */
function buildTree(lv) {
  if (!lv.length || lv[0] == null) return [];
  const nodes = [{v: lv[0], l: null, r: null}], q = [0]; let i = 1;
  while (q.length && i < lv.length) {
    const p = q.shift();
    if (i < lv.length && lv[i] != null) { nodes.push({v: lv[i], l: null, r: null}); nodes[p].l = nodes.length - 1; q.push(nodes.length - 1); } i++;
    if (i < lv.length && lv[i] != null) { nodes.push({v: lv[i], l: null, r: null}); nodes[p].r = nodes.length - 1; q.push(nodes.length - 1); } i++;
  }
  return nodes;
}
ALGOS.bfs = ({tree}) => {
  const nodes = buildTree(tree); need(nodes.length && nodes.length <= 15, 'give a level-order tree with 1–15 nodes, e.g. 3,9,20,null,null,15,7');
  const f = [], q = [0], levels = [], done = new Set();
  const cls = cur => { const o = {}; done.forEach(i => o[i] = 'done'); q.forEach(i => o[i] = 'q'); if (cur != null) o[cur] = 'cur'; return o; };
  const P = () => [lst('Queue (front → back)', q.map(i => nodes[i].v)), lst('Levels so far', levels.map(l => '[' + l.join(', ') + ']'))];
  f.push({tree: {nodes, cls: cls()}, note: 'Level order: a queue holds the next nodes to visit. At the start of each level, the queue holds exactly that level.', panels: P()});
  while (q.length) {
    const size = q.length, level = [];
    f.push({tree: {nodes, cls: cls()}, note: `New level: the queue has ${size} node${size === 1 ? '' : 's'}, so process exactly ${size}.`, panels: P()});
    for (let k = 0; k < size; k++) {
      const u = q.shift(); level.push(nodes[u].v);
      if (nodes[u].l != null) q.push(nodes[u].l);
      if (nodes[u].r != null) q.push(nodes[u].r);
      f.push({tree: {nodes, cls: cls(u)}, note: `Visit ${nodes[u].v}; add its children to the back of the queue.`, panels: P()});
      done.add(u);
    }
    levels.push(level);
  }
  f.push({tree: {nodes, cls: cls()}, note: `Done: [${levels.map(l => '[' + l.join(', ') + ']').join(', ')}]. Every node enters and leaves the queue once: O(n).`, panels: P()});
  return f;
};

/* ---------- heaps ---------- */
ALGOS.kth = ({nums, k}) => {
  need(nums.length <= 14 && k >= 1 && k <= nums.length, 'use at most 14 numbers and 1 ≤ k ≤ length');
  const f = [], heap = [];
  f.push({arr: nums, note: `Kth largest (k = ${k}): keep a min-heap of the k largest seen so far. Its top (smallest) is the kth largest.`, panels: [lst('Min-heap (top first)', heap)]});
  nums.forEach((x, i) => {
    heap.push(x); heap.sort((a, b) => a - b);
    f.push({arr: nums, cls: {[i]: 'hl'}, ptr: {[i]: ['i']}, note: `Push ${x}.`, panels: [lst('Min-heap (top first)', heap.slice(), 0)]});
    if (heap.length > k) { const out = heap.shift(); f.push({arr: nums, cls: {[i]: 'win'}, note: `Heap has ${k + 1} items: pop the smallest (${out}). It can't be among the k largest.`, panels: [lst('Min-heap (top first)', heap.slice(), 0)]}); }
  });
  f.push({arr: nums, note: `Answer: heap top = ${heap[0]}. O(n log k) time and O(k) memory, good for streams.`, panels: [lst('Min-heap (top first)', heap, 0)]});
  return f;
};

/* ---------- intervals ---------- */
ALGOS.merge = ({iv}) => {
  need(iv.length && iv.length <= 10 && iv.every(p => Array.isArray(p) && p.length === 2 && p[0] <= p[1]), 'use up to 10 intervals like [1,3],[2,6]');
  const s = iv.slice().sort((a, b) => a[0] - b[0]), merged = [], f = [];
  const B = cur => ({rows: [{label: 'sorted input', items: s.map((p, i) => ({s: p[0], e: p[1], cls: i === cur ? 'hl' : i < cur ? 'done' : ''}))}, {label: 'merged', items: merged.map((p, i) => ({s: p[0], e: p[1], cls: i === merged.length - 1 ? 'win' : 'ok'}))}]});
  f.push({bars: B(-1), note: 'Sort by start. Then one sweep: each interval either overlaps the last merged one or starts a new one.'});
  s.forEach((p, i) => {
    const last = merged[merged.length - 1];
    if (!last || last[1] < p[0]) { merged.push(p.slice()); f.push({bars: B(i), note: `[${p}] starts after the last merged interval ends${last ? ` (${last[1]} < ${p[0]})` : ''}: start a new one.`}); }
    else { const old = last[1]; last[1] = Math.max(last[1], p[1]); f.push({bars: B(i), note: `[${p}] starts at ${p[0]} ≤ ${old}, so it overlaps: extend the end to max(${old}, ${p[1]}) = ${last[1]}.`}); }
  });
  f.push({bars: B(s.length), note: `Result: ${merged.map(p => '[' + p + ']').join(', ')}. Sorting dominates: O(n log n).`});
  return f;
};

/* ---------- graphs ---------- */
ALGOS.islands = ({grid}) => {
  const R = grid.length, C = grid[0] ? grid[0].length : 0;
  need(R && R <= 7 && C <= 9 && grid.every(r => r.length === C && r.every(x => x === 0 || x === 1)), 'rows of 0/1 separated by ;, at most 7×9');
  const id = grid.map(r => r.map(() => 0)), f = []; let count = 0;
  const G = (cur, q) => { const cls = {}; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cls[r + ',' + c] = id[r][c] ? 'i' + ((id[r][c] - 1) % 4 + 1) : grid[r][c] ? 'land' : 'water'; (q || []).forEach(([r, c]) => cls[r + ',' + c] = 'q'); if (cur) cls[cur] = 'cur'; return {rows: grid.map((row, r) => row.map((v, c) => id[r][c] ? '#' + id[r][c] : v)), cls}; };
  f.push({grid: G(), note: 'Scan cell by cell. Each unvisited 1 starts a new island; BFS from it marks every connected 1 so we never count it again.'});
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (grid[r][c] !== 1 || id[r][c]) continue;
    count++; const q = [[r, c]]; id[r][c] = count;
    f.push({grid: G(r + ',' + c, q), note: `Unvisited land at (${r}, ${c}): island #${count}. Flood it with BFS.`, panels: [vars([['islands', count]])]});
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + dx, b = y + dy;
        if (a >= 0 && a < R && b >= 0 && b < C && grid[a][b] === 1 && !id[a][b]) { id[a][b] = count; q.push([a, b]); }
      }
      f.push({grid: G(x + ',' + y, q), note: `Visit (${x}, ${y}); mark its unvisited land neighbours and queue them (mark when queued, so nothing is queued twice).`, panels: [vars([['islands', count], ['queue', q.length]])]});
    }
  }
  f.push({grid: G(), note: `Answer: ${count} island${count === 1 ? '' : 's'}. Every cell is visited a constant number of times: O(rows × cols).`, panels: [vars([['islands', count]])]});
  return f;
};

ALGOS.topo = ({n, edges}) => {
  need(n >= 1 && n <= 10, 'use 1–10 nodes'); need(edges.every(([a, b]) => a < n && b < n), 'edge nodes must be < n');
  const adj = Array.from({length: n}, () => []), indeg = Array(n).fill(0), order = [], f = [];
  edges.forEach(([a, b]) => { adj[a].push(b); indeg[b]++; });
  const q = []; indeg.forEach((d, i) => { if (!d) q.push(i); });
  const P = () => [lst('Queue (in-degree 0, ready)', q.slice()), lst('Order so far', order.slice())];
  f.push({arr: indeg.slice(), ix: indeg.map((_, i) => 'node ' + i), note: 'Kahn\'s algorithm. The cells show each node\'s in-degree (how many prerequisites are still unmet). Nodes with 0 are ready.', panels: P()});
  while (q.length) {
    const u = q.shift(); order.push(u);
    f.push({arr: indeg.slice(), ix: indeg.map((_, i) => 'node ' + i), cls: {[u]: 'ok'}, note: `Take ${u} (ready). Append it to the order and remove its outgoing edges.`, panels: P()});
    for (const v of adj[u]) {
      indeg[v]--; if (!indeg[v]) q.push(v);
      f.push({arr: indeg.slice(), ix: indeg.map((_, i) => 'node ' + i), cls: {[u]: 'ok', [v]: indeg[v] ? 'hl' : 'win'}, note: `Edge ${u}→${v} done: in-degree of ${v} is now ${indeg[v]}${indeg[v] ? '' : ', so it is ready'}.`, panels: P()});
    }
  }
  f.push({arr: indeg, ix: indeg.map((_, i) => 'node ' + i), note: order.length === n ? `Valid order: ${order.join(' → ')}. O(V + E).` : `Only ${order.length} of ${n} nodes could be ordered: the rest are in a cycle, so no valid order exists.`, panels: P()});
  return f;
};

ALGOS.uf = ({n, edges}) => {
  need(n >= 1 && n <= 12, 'use 1–12 nodes'); need(edges.every(([a, b]) => a < n && b < n), 'edge nodes must be < n');
  const parent = Array.from({length: n}, (_, i) => i), size = Array(n).fill(1), f = []; let comps = n;
  const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  f.push({arr: parent.slice(), ix: parent.map((_, i) => 'node ' + i), note: 'Cells show parent[i]. Each node starts as its own root (its own group).', panels: [vars([['groups', comps]])]});
  edges.forEach(([a, b]) => {
    const ra = find(a), rb = find(b);
    if (ra === rb) { f.push({arr: parent.slice(), ix: parent.map((_, i) => 'node ' + i), cls: {[a]: 'no', [b]: 'no'}, note: `Edge ${a}-${b}: both already have root ${ra}. They're connected, so this edge would form a cycle (redundant).`, panels: [vars([['groups', comps]])]}); return; }
    const [big, small] = size[ra] >= size[rb] ? [ra, rb] : [rb, ra];
    parent[small] = big; size[big] += size[small]; comps--;
    f.push({arr: parent.slice(), ix: parent.map((_, i) => 'node ' + i), cls: {[small]: 'hl', [big]: 'ok'}, note: `Edge ${a}-${b}: roots ${ra} and ${rb} differ. Attach the smaller group's root (${small}) under ${big}. Groups: ${comps}.`, panels: [vars([['groups', comps]])]});
  });
  f.push({arr: parent, ix: parent.map((_, i) => 'node ' + i), note: `${comps} group${comps === 1 ? '' : 's'}. With path compression and union by size, each operation is almost O(1).`, panels: [vars([['groups', comps]])]});
  return f;
};

ALGOS.dijkstra = ({n, edges, src}) => {
  need(n >= 1 && n <= 10 && src >= 0 && src < n, 'use 1–10 nodes and a valid source'); need(edges.every(e => e.length === 3 && e[2] >= 0 && e[0] < n && e[1] < n), 'weighted edges like 0-1:4 (non-negative)');
  const adj = Array.from({length: n}, () => []), dist = Array(n).fill(Infinity), heap = [[0, src]], f = [], done = new Set();
  edges.forEach(([a, b, w]) => adj[a].push([b, w]));
  dist[src] = 0;
  const H = () => lst('Min-heap (distance, node)', heap.slice().sort((a, b) => a[0] - b[0]).map(([d, u]) => `(${d}, ${u})`), 0);
  const ix = dist.map((_, i) => 'node ' + i);
  f.push({arr: dist.slice(), ix, note: `Shortest distances from ${src} (directed edges, non-negative weights). Always settle the closest unsettled node next.`, panels: [H()]});
  while (heap.length) {
    heap.sort((a, b) => a[0] - b[0]); const [d, u] = heap.shift();
    if (d > dist[u]) { f.push({arr: dist.slice(), ix, cls: {[u]: 'done'}, note: `Pop (${d}, ${u}): stale, since we already found ${dist[u]}. Skip.`, panels: [H()]}); continue; }
    done.add(u);
    const base = {}; done.forEach(i => base[i] = 'ok');
    f.push({arr: dist.slice(), ix, cls: Object.assign(base, {[u]: 'hl'}), note: `Pop (${d}, ${u}): node ${u} is now final at ${d}. Relax its edges.`, panels: [H()]});
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) { const old = dist[v]; dist[v] = d + w; heap.push([dist[v], v]); f.push({arr: dist.slice(), ix, cls: Object.assign({}, base, {[u]: 'hl', [v]: 'win'}), note: `${u}→${v} (weight ${w}): ${d} + ${w} = ${d + w} < ${fmt(old)}. Update and push.`, panels: [H()]}); }
      else f.push({arr: dist.slice(), ix, cls: Object.assign({}, base, {[u]: 'hl'}), note: `${u}→${v} (weight ${w}): ${d} + ${w} = ${d + w} is not better than ${fmt(dist[v])}.`, panels: [H()]});
    }
  }
  f.push({arr: dist, ix, note: `Final distances. O((V + E) log V) with a heap. ∞ means unreachable.`, panels: [H()]});
  return f;
};

/* ---------- backtracking ---------- */
ALGOS.subsets = ({nums}) => {
  need(nums.length <= 4, 'use at most 4 numbers (16 subsets)');
  const f = [], res = [], path = [], idx = [];
  const fr = (note, hlj) => f.push({arr: nums, cls: Object.assign(Object.fromEntries(idx.map(i => [i, 'win'])), hlj != null ? {[hlj]: 'hl'} : {}), note, panels: [lst('Current path', path.slice()), lst('Results', res.map(r => '[' + r.join(',') + ']'))]});
  fr('Choose, explore, un-choose. At each call, record the current path, then try adding each later number.');
  (function bt(i) {
    res.push(path.slice()); fr(`Record [${path.join(', ')}].`);
    for (let j = i; j < nums.length; j++) {
      path.push(nums[j]); idx.push(j); fr(`Choose ${nums[j]} (index ${j}) and explore from index ${j + 1}.`, j);
      bt(j + 1);
      path.pop(); idx.pop(); fr(`Un-choose ${nums[j]}: back to [${path.join(', ')}] to try the next option.`, j);
    }
  })(0);
  f.push({arr: nums, note: `${res.length} subsets = 2^${nums.length}. O(n · 2^n): exponential by nature, which is why the input is small.`, panels: [lst('Results', res.map(r => '[' + r.join(',') + ']'))]});
  return f;
};

/* ---------- dynamic programming ---------- */
ALGOS.rob = ({nums}) => {
  need(nums.length >= 1 && nums.length <= 12, 'use 1–12 houses');
  const n = nums.length, dp = Array(n).fill(null), f = [];
  f.push({arr: nums, arr2: {label: 'dp[i] = best loot from houses 0…i', vals: dp.slice()}, note: 'State: dp[i] = most money from the first i+1 houses. Choice at house i: skip it (dp[i−1]) or rob it (nums[i] + dp[i−2]).'});
  for (let i = 0; i < n; i++) {
    const skip = i >= 1 ? dp[i - 1] : 0, take = nums[i] + (i >= 2 ? dp[i - 2] : 0);
    dp[i] = Math.max(skip, take);
    f.push({arr: nums, cls: {[i]: 'hl'}, arr2: {label: 'dp[i] = best loot from houses 0…i', vals: dp.slice(), cls: Object.assign(i >= 1 ? {[i - 1]: 'win'} : {}, i >= 2 ? {[i - 2]: 'win'} : {}, {[i]: 'ok'})}, note: `House ${i}: skip → ${skip}, rob → ${nums[i]} + ${i >= 2 ? dp[i - 2] : 0} = ${take}. dp[${i}] = ${dp[i]}.`});
  }
  f.push({arr: nums, arr2: {label: 'dp[i] = best loot from houses 0…i', vals: dp}, note: `Answer dp[${n - 1}] = ${dp[n - 1]}. Each state uses only the previous two, so memory can drop to O(1).`});
  return f;
};

ALGOS.coins = ({coins, amount}) => {
  need(amount >= 0 && amount <= 24 && coins.length && coins.every(c => c > 0), 'positive coins and an amount up to 24');
  const dp = Array(amount + 1).fill(Infinity), f = []; dp[0] = 0;
  const ix = dp.map((_, i) => i);
  f.push({arr: dp.slice(), ix, note: `dp[a] = fewest coins to make amount a. dp[0] = 0. For each a, try every coin c as the last coin: dp[a] = 1 + min(dp[a − c]). Coins: [${coins}].`});
  for (let a = 1; a <= amount; a++) {
    const deps = {}; let how = [];
    coins.forEach(c => { if (c <= a) { deps[a - c] = 'win'; how.push(`dp[${a - c}]+1 = ${fmt(dp[a - c] + 1)}`); if (dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1; } });
    f.push({arr: dp.slice(), ix, cls: Object.assign(deps, {[a]: 'hl'}), note: `a = ${a}: ${how.length ? how.join(', ') : 'no coin fits'} → dp[${a}] = ${fmt(dp[a])}.`});
  }
  f.push({arr: dp, ix, cls: {[amount]: 'ok'}, note: `Answer dp[${amount}] = ${dp[amount] === Infinity ? '−1 (impossible)' : dp[amount]}. O(amount × coins) time.`});
  return f;
};

ALGOS.lcs = ({a, b}) => {
  need(a.length && b.length && a.length <= 8 && b.length <= 8, 'use strings of 1–8 characters');
  const m = a.length, n = b.length, dp = Array.from({length: m + 1}, () => Array(n + 1).fill(0)), f = [];
  const G = (ci, cj, deps) => { const cls = {}; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) if (i <= ci || (i === ci + 1 && j < cj)) cls[i + ',' + j] = 'done'; (deps || []).forEach(k => cls[k] = 'win'); if (ci != null) cls[ci + ',' + cj] = 'cur'; return {rows: dp.map(r => r.slice()), cls, rl: ['', ...a], cl: ['', ...b]}; };
  f.push({grid: G(), note: `dp[i][j] = LCS length of the first i letters of "${esc(a)}" and the first j of "${esc(b)}". Row 0 and column 0 are 0 (an empty string).`});
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    if (a[i - 1] === b[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; f.push({grid: G(i, j, [(i - 1) + ',' + (j - 1)]), note: `'${esc(a[i - 1])}' = '${esc(b[j - 1])}': match, so take the diagonal + 1 = ${dp[i][j]}.`}); }
    else { dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); f.push({grid: G(i, j, [(i - 1) + ',' + j, i + ',' + (j - 1)]), note: `'${esc(a[i - 1])}' ≠ '${esc(b[j - 1])}': drop one letter from either string, take max(up ${dp[i - 1][j]}, left ${dp[i][j - 1]}) = ${dp[i][j]}.`}); }
  }
  f.push({grid: Object.assign(G(), {cls: {[m + ',' + n]: 'cur'}}), note: `Answer dp[${m}][${n}] = ${dp[m][n]}. O(m × n) time; one row at a time needs only O(n) memory.`});
  return f;
};

/* ---------- tries and bits ---------- */
ALGOS.trie = ({words}) => {
  need(words.length && words.length <= 6 && words.every(w => /^[a-z]{1,8}$/.test(w)), 'up to 6 lowercase words of 1–8 letters');
  const root = {}, f = [];
  const draw = path => { const lines = []; (function walk(node, depth, pre) { Object.keys(node).filter(k => k !== '$').sort().forEach(k => { const p = pre + k; lines.push('  '.repeat(depth) + k + (node[k].$ ? '  ◉ end of word' : '') + (path && path === p ? '   ← here' : '')); walk(node[k], depth + 1, p); }); })(root, 0, ''); return lines.join('\n') || '(empty root)'; };
  f.push({note: 'A trie stores words letter by letter; words with the same prefix share the same path. ◉ marks where a word ends.', panels: [{t: 'pre', title: 'Trie', text: draw()}]});
  words.forEach(w => {
    let node = root, p = '';
    for (const ch of w) { p += ch; const fresh = !node[ch]; if (fresh) node[ch] = {}; node = node[ch]; f.push({note: `Insert "${w}": '${ch}' ${fresh ? 'is new: create a child node' : 'already exists: reuse the shared prefix'} ("${p}").`, panels: [{t: 'pre', title: 'Trie', text: draw(p)}]}); }
    node.$ = true; f.push({note: `Mark the end of "${w}".`, panels: [{t: 'pre', title: 'Trie', text: draw(w)}]});
  });
  f.push({note: 'Search or prefix check walks one node per letter: O(length of the word), independent of how many words are stored.', panels: [{t: 'pre', title: 'Trie', text: draw()}]});
  return f;
};

ALGOS.xor = ({nums}) => {
  need(nums.length && nums.length <= 11 && nums.every(x => Number.isInteger(x) && x >= 0 && x < 256), 'up to 11 whole numbers from 0 to 255');
  const f = [], bin = v => v.toString(2).padStart(8, '0'); let x = 0;
  f.push({arr: nums, note: 'Every number appears twice except one. XOR rules: a ^ a = 0 and a ^ 0 = a, and order doesn\'t matter, so the pairs cancel.', panels: [vars([['x', `0 = ${bin(0)}`]])]});
  nums.forEach((v, i) => { const old = x; x ^= v; f.push({arr: nums, cls: {[i]: 'hl'}, ptr: {[i]: ['i']}, note: `x = ${old} ^ ${v} = ${x}`, panels: [{t: 'pre', title: 'Bits', text: `  ${bin(old)}  (${old})\n^ ${bin(v)}  (${v})\n= ${bin(x)}  (${x})`}]}); });
  f.push({arr: nums, note: `Answer ${x}: O(n) time, O(1) memory, no hash map.`, panels: [vars([['x', x]])]});
  return f;
};

/* ---------- rendering ---------- */
function cells(vals, cls, ptr, ix) {
  return `<div class="cells">${vals.map((v, i) => `<div class="cell ${cls[i] || ''}"><span class="v">${esc(fmt(v))}</span><span class="ix">${esc(ix ? ix[i] : i)}</span><span class="pl">${(ptr[i] || []).map(esc).join(' ')}</span></div>`).join('')}</div>`;
}
function linked(L) {
  const n = L.vals.length; let h = '<div class="ll">';
  for (let i = 0; i < n; i++) {
    h += `<div class="lnode"><span class="v">${esc(L.vals[i])}</span><span class="nx">next: ${L.next[i] === null ? 'None' : esc(L.vals[L.next[i]])}</span><span class="pl">${(L.ptr[i] || []).map(esc).join(' ')}</span></div>`;
    if (i < n - 1) h += `<span class="lar">${L.next[i] === i + 1 ? '→' : L.next[i + 1] === i ? '←' : '·'}</span>`;
  }
  return h + '</div>';
}
function treeSvg(T) {
  const N = T.nodes, pos = [], depth = []; let x = 0, md = 0;
  (function walk(i, d) { if (i == null) return; walk(N[i].l, d + 1); pos[i] = x++; depth[i] = d; md = Math.max(md, d); walk(N[i].r, d + 1); })(0, 0);
  const W = Math.max(x * 46, 120), H = (md + 1) * 62 + 10, X = i => 23 + pos[i] * 46, Y = i => 28 + depth[i] * 62;
  let s = `<svg class="tsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="tree">`;
  N.forEach((nd, i) => [nd.l, nd.r].forEach(c => { if (c != null) s += `<line x1="${X(i)}" y1="${Y(i)}" x2="${X(c)}" y2="${Y(c)}" class="te"/>`; }));
  N.forEach((nd, i) => { s += `<circle cx="${X(i)}" cy="${Y(i)}" r="18" class="tn ${(T.cls || {})[i] || ''}"/><text x="${X(i)}" y="${Y(i) + 5}" text-anchor="middle" class="tt">${esc(nd.v)}</text>`; });
  return `<div class="tsc">${s}</svg></div>`;
}
function gridT(G) {
  return `<div class="scroll"><table class="vgrid">${G.cl ? `<tr><th></th>${G.cl.map(c => `<th>${esc(c)}</th>`).join('')}</tr>` : ''}${G.rows.map((row, r) => `<tr>${G.rl ? `<th>${esc(G.rl[r])}</th>` : ''}${row.map((v, c) => `<td class="${(G.cls || {})[r + ',' + c] || ''}">${esc(fmt(v))}</td>`).join('')}</tr>`).join('')}</table></div>`;
}
function bars(B) {
  const all = B.rows.flatMap(r => r.items); if (!all.length) return '';
  const lo = Math.min(...all.map(i => i.s)), hi = Math.max(...all.map(i => i.e)), span = Math.max(hi - lo, 1);
  const P = v => (100 * (v - lo) / span).toFixed(2);
  return `<div class="bars2">${B.rows.map(r => `<div class="brow"><span class="blab">${esc(r.label)}</span><div class="btrack">${r.items.map((it, k) => `<span class="bb ${it.cls}" style="left:${P(it.s)}%;width:max(${(100 * (it.e - it.s) / span).toFixed(2)}%,4px);top:${(k % 3) * 14}px" title="[${it.s}, ${it.e}]">${it.s}–${it.e}</span>`).join('')}</div></div>`).join('')}<div class="baxis"><span>${lo}</span><span>${hi}</span></div></div>`;
}
function panel(p) {
  if (p.t === 'map') return `<div class="vpanel"><h5>${esc(p.title)}</h5><div class="chips">${p.items.length ? p.items.map(([k, v]) => `<span class="chip ${p.hl !== undefined && String(k) === String(p.hl) ? 'new' : 'act'}">${esc(k)} → ${esc(v)}</span>`).join('') : '<span class="muted small">empty</span>'}</div></div>`;
  if (p.t === 'list') return `<div class="vpanel"><h5>${esc(p.title)}</h5><div class="chips">${p.items.length ? p.items.map((v, i) => `<span class="chip ${p.hl === i ? 'new' : 'act'}">${esc(fmt(v))}</span>`).join('') : '<span class="muted small">empty</span>'}</div></div>`;
  if (p.t === 'vars') return `<div class="vpanel"><h5>${esc(p.title)}</h5>${p.items.map(([k, v]) => `<span class="vv2"><b>${esc(k)}</b> = ${esc(fmt(v))}</span>`).join(' ')}</div>`;
  if (p.t === 'pre') return `<div class="vpanel wide"><h5>${esc(p.title)}</h5><pre class="vpre">${esc(p.text)}</pre></div>`;
  return '';
}
function draw(fr) {
  let h = '';
  if (fr.arr) h += cells(fr.arr, fr.cls || {}, fr.ptr || {}, fr.ix);
  if (fr.arr2) h += `<p class="vlab">${esc(fr.arr2.label)}</p>` + cells(fr.arr2.vals, fr.arr2.cls || {}, {}, fr.arr2.ix);
  if (fr.linked) h += linked(fr.linked);
  if (fr.tree) h += treeSvg(fr.tree);
  if (fr.grid) h += gridT(fr.grid);
  if (fr.bars) h += bars(fr.bars);
  if (fr.panels && fr.panels.length) h += `<div class="vpanels">${fr.panels.map(panel).join('')}</div>`;
  return h;
}

/* ---------- widget ---------- */
const SPECS = {}; let uid = 0;
function box(spec) {
  const id = 'v' + (++uid); SPECS[id] = spec;
  return `<div class="viz" data-viz="${id}"><div class="vhead"><h4>🎞️ ${spec.title}</h4>${spec.desc ? `<p class="small muted">${spec.desc}</p>` : ''}</div>
   <div class="vin">${spec.inputs.map(i => `<label class="field"><b>${esc(i.label)}</b><input class="fin" data-k="${i.k}" value="${esc(i.v)}" spellcheck="false" autocomplete="off"></label>`).join('')}<button class="ghost vrun">Run with these inputs</button></div>
   <div class="vstage" aria-live="polite"></div><p class="vnote"></p>
   <div class="vctl"><button class="ghost" data-a="first" aria-label="First step">⏮</button><button class="ghost" data-a="prev">← Prev</button><button data-a="next">Next →</button><button class="ghost" data-a="play">▶ Play</button><span class="small muted vcount"></span></div></div>`;
}
function start(el) {
  const spec = SPECS[el.dataset.viz], st = {frames: [], i: 0, timer: null}; el._st = st;
  const stage = el.querySelector('.vstage'), note = el.querySelector('.vnote'), count = el.querySelector('.vcount'), playB = el.querySelector('[data-a=play]');
  const show = () => { const fr = st.frames[st.i]; stage.innerHTML = draw(fr); note.innerHTML = fr.note || ''; count.textContent = `Step ${st.i + 1} of ${st.frames.length}`; };
  const stop = () => { clearInterval(st.timer); st.timer = null; playB.textContent = '▶ Play'; };
  const run = () => {
    stop();
    try {
      const inp = {}; spec.inputs.forEach(i => { inp[i.k] = PARSE[i.type](el.querySelector(`input[data-k="${i.k}"]`).value); });
      st.frames = ALGOS[spec.algo](inp); st.i = 0; show();
    } catch (e) { stage.innerHTML = ''; note.innerHTML = `<b>Can't run that input:</b> ${esc(typeof e === 'string' ? e : 'check the format of each field')}.`; count.textContent = ''; st.frames = []; }
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('vrun')) return run();
    if (!st.frames.length) return;
    const a = b.dataset.a;
    if (a === 'next') { stop(); st.i = Math.min(st.i + 1, st.frames.length - 1); show(); }
    else if (a === 'prev') { stop(); st.i = Math.max(st.i - 1, 0); show(); }
    else if (a === 'first') { stop(); st.i = 0; show(); }
    else if (a === 'play') {
      if (st.timer) return stop();
      if (st.i >= st.frames.length - 1) st.i = 0;
      playB.textContent = '⏸ Pause';
      st.timer = setInterval(() => { if (st.i >= st.frames.length - 1) return stop(); st.i++; show(); }, 1100);
    }
  });
  el.addEventListener('keydown', e => { if (e.target.matches('input') && e.key === 'Enter') run(); });
  run();
}
window.PSViz = {box, start, ALGOS, PARSE};
})();
