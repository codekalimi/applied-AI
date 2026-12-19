"""Compile every Course 15 code block; run blocks that carry a check and every exercise with its tests,
each in its own subprocess with a timeout (so deadlocks fail instead of hanging)."""
import json, subprocess, sys, textwrap
data = json.load(open(sys.argv[1]))
fails, ran = [], 0
def run(where, src, timeout=30):
    global ran
    ran += 1
    try:
        p = subprocess.run([sys.executable, "-I", "-c", src], capture_output=True, text=True, timeout=timeout)
        if p.returncode != 0:
            fails.append(f"{where}: exit {p.returncode}\n{textwrap.indent((p.stderr or p.stdout)[-1500:], '    ')}")
    except subprocess.TimeoutExpired:
        fails.append(f"{where}: TIMEOUT after {timeout}s (deadlock or very slow)")
for b in data["blocks"]:
    try:
        compile(b["code"], b["where"], "exec")
    except SyntaxError as e:
        fails.append(f"{b['where']}: syntax error {e}")
        continue
    if b["check"]:
        run(b["where"] + " [check]", b["code"] + "\n\n" + b["check"])
for x in data["exercises"]:
    run(x["where"], x["code"] + "\n\n" + x["tests"] + "\nprint('ok')")
print(f"compiled {len(data['blocks'])} blocks; ran {ran} programs ({len(data['exercises'])} exercises)")
print("FAILURES:" if fails else "ALL PASS", *fails, sep="\n")
