import json, sys
sys.path.insert(0, __import__("os").path.dirname(__file__))
from tests import ListNode, TreeNode, L, LV, T, HELPERS
code = json.load(open(__import__("os").path.join(__import__("os").path.dirname(__file__), "tpl.json")))
def ns(key):
    d = dict(HELPERS); exec(code[key], d); return d
checks = []
def chk(name, got, exp): checks.append((name, got == exp, got, exp))
d = ns("06"); chk("06 find_pair", d["find_pair"]([2, 7, 11, 15], 9), [0, 1]); chk("06 count", d["count_subarrays_with_sum"]([1, 2, 3, -2, 2], 3), 4)
d = ns("06b"); chk("06 brute", d["count_subarrays_brute"]([1, 1, 1], 2), 2)
d = ns("07"); chk("07 pair", d["pair_with_sum"]([1, 3, 4, 6, 8, 11], 10), [2, 3]); a = [3, 2, 2, 3]; k = d["remove_value"](a, 3); chk("07 remove", a[:k], [2, 2])
d = ns("08"); chk("08 longest<=2 distinct", d["longest_valid"]([1, 2, 1, 2, 3, 3, 3, 1]), 4); chk("08 shortest", d["shortest_valid"]([2, 3, 1, 2, 4, 3], 7), 2)
d = ns("08b"); chk("08 brute", d["longest_unique_brute"]("abcabcbb"), 3)
d = ns("09"); chk("09 lb", d["lower_bound"]([1, 3, 5, 7], 4), 2); chk("09 lb end", d["lower_bound"]([1, 3], 9), 2); chk("09 koko", d["min_eating_speed"]([3, 6, 7, 11], 8), 4)
d = ns("09b"); chk("09 brute", d["min_speed_brute"]([3, 6, 7, 11], 8), 4)
d = ns("10"); chk("10 balanced", [d["is_balanced"](s) for s in ["([]{})", "(]", "(("]], [True, False, False]); chk("10 ng", d["next_greater"]([2, 1, 2, 4, 3]), [4, 2, 4, -1, -1])
d = ns("10b"); chk("10 brute", d["next_greater_brute"]([2, 1, 2, 4, 3]), [4, 2, 4, -1, -1])
d = ns("11"); chk("11 rev", LV(d["reverse"](L([1, 2, 3]))), [3, 2, 1]); chk("11 rm", LV(d["remove_value"](L([6, 1, 6, 2]), 6)), [1, 2]); chk("11 mid", d["middle"](L([1, 2, 3, 4])).val, 3)
d = ns("11b"); chk("11 brute", LV(d["reverse_with_array"](L([1, 2]))), [2, 1])
d = ns("12"); chk("12 diam", d["diameter"](T([1, 2, 3, 4, 5])), 3); chk("12 levels", d["levels"](T([3, 9, 20, None, None, 15, 7])), [[3], [9, 20], [15, 7]]); chk("12 inorder", list(d["inorder"](T([4, 2, 6, 1, 3, 5, 7]))), [1, 2, 3, 4, 5, 6, 7])
d = ns("12b"); chk("12 brute", d["diameter_brute"](T([1, 2, 3, 4, 5])), 3)
d = ns("13"); chk("13 k", d["k_largest"]([3, 2, 1, 5, 6, 4], 2), 5); chk("13 merge", d["merge_sorted"]([[1, 4, 5], [1, 3, 4], [2, 6], []]), [1, 1, 2, 3, 4, 4, 5, 6])
rm = d["RunningMedian"](); out = []
for x in [5, 15, 1, 3]: rm.add(x); out.append(rm.median())
chk("13 median", out, [5, 10.0, 5, 4.0])
d = ns("13b"); chk("13 brute", d["kth_largest_sort"]([3, 2, 1, 5, 6, 4], 2), 5); chk("13 brute merge", d["merge_k_scan"]([[1, 4], [2, 3]]), [1, 2, 3, 4])
d = ns("14"); chk("14 merge", d["merge"]([[1, 3], [2, 6], [8, 10]]), [[1, 6], [8, 10]]); chk("14 nonoverlap", d["max_non_overlapping"]([[1, 2], [2, 3], [3, 4], [1, 3]]), 3); chk("14 overlap", d["max_overlap"]([[0, 30], [5, 10], [15, 20]]), 2); chk("14 touching", d["max_overlap"]([[1, 5], [5, 8]]), 1)
d = ns("14b"); chk("14 brute", d["merge_brute"]([[1, 3], [2, 6], [8, 10]]), [[1, 6], [8, 10]])
d = ns("15"); g = {0: [1, 2], 1: [3], 2: [3], 3: []}; chk("15 bfs", d["bfs_steps"](g, 0, 3), 2); chk("15 regions", d["count_regions"]([[1, 1, 0], [0, 0, 1], [1, 0, 1]]), 3)
chk("15 topo", d["topo_order"](4, [(0, 1), (0, 2), (1, 3), (2, 3)]), [0, 1, 2, 3]); chk("15 topo cycle", d["topo_order"](2, [(0, 1), (1, 0)]), [])
u = d["DSU"](4); chk("15 dsu", [u.union(0, 1), u.union(1, 2), u.union(0, 2), u.find(2) == u.find(0)], [True, True, False, True])
chk("15 dijkstra", d["dijkstra"](4, [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 1)], 0), [0, 3, 1, 4])
d = ns("15b"); chk("15 brute", d["can_reach_brute"]({0: [1], 1: [2], 2: [0], 3: []}, 0, 2), True)
d = ns("16"); chk("16 bt", sorted(d["backtrack_template"]([10, 1, 2, 7, 6, 1, 5], 8)), [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]); chk("16 perm", len(d["permutations"]([1, 2, 3])), 6)
d = ns("16b"); chk("16 brute", sorted(d["combination_sum_brute"]([2, 3, 6, 7], 7)), [[2, 2, 3], [7]])
d = ns("17"); chk("17 td", d["min_coins_top_down"]((1, 2, 5), 11), 3); chk("17 bu", d["min_coins_bottom_up"]([2], 3), -1); chk("17 rob", d["rob"]([2, 7, 9, 3, 1]), 12)
d = ns("17b"); chk("17 brute", (d["climb"](5), d["coin_change_brute"]([1, 2, 5], 11)), (8, 3))
d = ns("18"); chk("18 grid", d["grid_min_path"]([[1, 3, 1], [1, 5, 1], [4, 2, 1]]), 7); chk("18 lcs", d["lcs"]("abcde", "ace"), 3); chk("18 subset", (d["subset_sum"]([1, 5, 11, 5], 11), d["subset_sum"]([1, 2, 5], 4)), (True, False)); chk("18 interval", d["interval_dp"]([1, 3, 1, 5, 8, 1]), 167)
d = ns("18b"); chk("18 brute", d["lcs_brute"]("abcde", "ace"), 3)
d = ns("19"); t = d["Trie"](); t.insert("apple"); chk("19 trie", [t.search("apple"), t.search("app"), t.starts_with("app")], [True, False, True]); chk("19 bits", d["bits_demo"](12), (4, 8, False)); chk("19 pow", (d["fast_pow"](2.0, 10), d["fast_pow"](2.0, -2)), (1024.0, 0.25))
m = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]; d["rotate_clockwise"](m); chk("19 rotate", m, [[7, 4, 1], [8, 5, 2], [9, 6, 3]])
d = ns("19b"); chk("19 brute", (d["single_number_map"]([4, 1, 2, 1, 2]), d["power_slow"](2, 10), d["starts_with_any"](["ab"], "a")), (4, 1024.0, True))
bad = [c for c in checks if not c[1]]
print(f"{len(checks)} template/brute checks, {len(bad)} failed"); [print("FAIL", c) for c in bad]
