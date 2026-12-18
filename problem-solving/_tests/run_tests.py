"""Run every Course 12 solution against its tests; compile every other snippet."""
import os; sys_path_fix = __import__("sys").path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, sys, traceback, copy
from tests import TESTS, HELPERS, valid_order
data = json.load(open(sys.argv[1]))
fails, missing, ran = [], [], 0
for name, code in data["snippets"]:
    try:
        compile(code, name, "exec")
    except SyntaxError as e:
        fails.append(f"SNIPPET {name}: {e}")
for pid, s in sorted(data["solutions"].items()):
    if pid not in TESTS:
        missing.append(pid); continue
    ns = dict(HELPERS)
    try:
        exec(s["code"], ns)
    except Exception as e:
        fails.append(f"{pid} {s['name']}: does not run: {e}"); continue
    fn_name, cases = TESTS[pid]
    for case in cases:
        args, expected = case[0], case[1]
        check = case[2] if len(case) > 2 else None
        try:
            got = ns[fn_name](*copy.deepcopy(args)) if not callable(args) else args(ns)
            ok = (check(got, args) if check is valid_order else check(got, expected)) if check else got == expected
        except Exception:
            ok, got = False, traceback.format_exc(limit=1)
        ran += 1
        if not ok:
            fails.append(f"{pid} {s['name']}: args={args!r} expected={expected!r} got={got!r}")
print(f"ran {ran} cases over {len(data['solutions']) - len(missing)} solutions; snippets compiled: {len(data['snippets'])}")
if missing: print("NO TESTS:", missing)
print("FAILURES:" if fails else "ALL PASS", *fails, sep="\n")
