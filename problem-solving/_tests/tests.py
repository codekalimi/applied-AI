"""Test cases for Course 12 solutions: id -> (function name, [(args, expected[, checker])])."""
from collections import deque

class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def L(vals, pos=-1):
    dummy = ListNode(); cur = dummy; nodes = []
    for v in vals:
        cur.next = ListNode(v); cur = cur.next; nodes.append(cur)
    if pos >= 0 and nodes: nodes[-1].next = nodes[pos]
    return dummy.next

def LV(node, limit=1000):
    out = []
    while node and limit:
        out.append(node.val); node = node.next; limit -= 1
    return out

def T(vals):
    if not vals or vals[0] is None: return None
    root = TreeNode(vals[0]); q = deque([root]); i = 1
    while q and i < len(vals):
        n = q.popleft()
        if i < len(vals) and vals[i] is not None: n.left = TreeNode(vals[i]); q.append(n.left)
        i += 1
        if i < len(vals) and vals[i] is not None: n.right = TreeNode(vals[i]); q.append(n.right)
        i += 1
    return root

def TV(root):
    out, q = [], deque([root])
    while q:
        n = q.popleft()
        if n: out.append(n.val); q.append(n.left); q.append(n.right)
        else: out.append(None)
    while out and out[-1] is None: out.pop()
    return out

class Node:
    def __init__(self, val=0, neighbors=None):
        self.val, self.neighbors = val, neighbors if neighbors is not None else []

def G(adj):
    nodes = [Node(i + 1) for i in range(len(adj))]
    for i, nb in enumerate(adj):
        nodes[i].neighbors = [nodes[j - 1] for j in nb]
    return nodes[0] if nodes else None

def GV(node):
    if not node: return []
    seen, out, q = {node}, {}, deque([node])
    while q:
        n = q.popleft(); out[n.val] = sorted(x.val for x in n.neighbors)
        for x in n.neighbors:
            if x not in seen: seen.add(x); q.append(x)
    return [out[k] for k in sorted(out)]

def valid_order(got, args):
    n, pre = args
    if not got: return False
    pos = {c: i for i, c in enumerate(got)}
    return sorted(got) == list(range(n)) and all(pos[b] < pos[a] for a, b in pre)

HELPERS = {"ListNode": ListNode, "TreeNode": TreeNode, "Node": Node}
def find(root, v):
    if not root: return None
    if root.val == v: return root
    return find(root.left, v) or find(root.right, v)

def reorg_ok(got, s):
    if got == "":
        from collections import Counter
        return max(Counter(s).values()) > (len(s) + 1) // 2
    return sorted(got) == sorted(s) and all(got[i] != got[i + 1] for i in range(len(got) - 1))

def inplace(fn, arr):
    """Run an in-place function and return the mutated list."""
    def run(ns):
        a = list(arr); ns[fn](a); return a
    return run
sorted_groups = lambda got, exp: sorted(sorted(g) for g in got) == sorted(sorted(g) for g in exp)
same_set = lambda got, exp: sorted(map(sorted, got)) == sorted(map(sorted, exp))
as_set = lambda got, exp: sorted(got) == sorted(exp)

TESTS = {
 # 06 hashing and prefix sums
 "p-06-1": ("two_sum", [(([2, 7, 11, 15], 9), [0, 1]), (([3, 2, 4], 6), [1, 2]), (([3, 3], 6), [0, 1]), (([1, 2], 7), [])]),
 "p-06-2": ("is_anagram", [(("anagram", "nagaram"), True), (("rat", "car"), False), (("a", "ab"), False), (("", ""), True), (("aab", "abb"), False)]),
 "p-06-3": ("group_anagrams", [((["eat", "tea", "tan", "ate", "nat", "bat"],), [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]], sorted_groups), (([""],), [[""]], sorted_groups), ((["a"],), [["a"]], sorted_groups)]),
 "p-06-4": ("longest_consecutive", [(([100, 4, 200, 1, 3, 2],), 4), (([0, 3, 7, 2, 5, 8, 4, 6, 0, 1],), 9), (([],), 0), (([1, 2, 0, 1],), 3)]),
 "p-06-5": ("product_except_self", [(([1, 2, 3, 4],), [24, 12, 8, 6]), (([-1, 1, 0, -3, 3],), [0, 0, 9, 0, 0]), (([2, 3],), [3, 2])]),
 "p-06-6": ("subarray_sum", [(([1, 1, 1], 2), 2), (([1, 2, 3], 3), 2), (([1, 2, 3, -2, 2], 3), 4), (([1, -1, 0], 0), 3)]),
 "p-06-7": ("find_max_length", [(([0, 1],), 2), (([0, 1, 0],), 2), (([0, 1, 1, 1, 1, 1, 0, 0, 0],), 6), (([1, 1, 1],), 0)]),
 "p-06-8": ("subarrays_div_by_k", [(([4, 5, 0, -2, -3, 1], 5), 7), (([5], 9), 0), (([-1, 2, 9], 2), 2)]),
 # 07 two pointers
 "p-07-1": ("is_palindrome", [(("A man, a plan, a canal: Panama",), True), (("race a car",), False), ((" ",), True), ((".,a",), True), (("0P",), False)]),
 "p-07-2": ("move_zeroes", [(inplace("move_zeroes", [0, 1, 0, 3, 12]), [1, 3, 12, 0, 0]), (inplace("move_zeroes", [0]), [0]), (inplace("move_zeroes", [1, 2]), [1, 2])]),
 "p-07-3": ("two_sum_sorted", [(([2, 7, 11, 15], 9), [1, 2]), (([2, 3, 4], 6), [1, 3]), (([-1, 0], -1), [1, 2])]),
 "p-07-4": ("sorted_squares", [(([-4, -1, 0, 3, 10],), [0, 1, 9, 16, 100]), (([-7, -3, 2, 3, 11],), [4, 9, 9, 49, 121]), (([1],), [1])]),
 "p-07-5": ("three_sum", [(([-1, 0, 1, 2, -1, -4],), [[-1, -1, 2], [-1, 0, 1]], same_set), (([0, 1, 1],), []), (([0, 0, 0, 0],), [[0, 0, 0]], same_set), (([-2, 0, 0, 2, 2],), [[-2, 0, 2]], same_set), (([-4, -1, -1, 0, 1, 2],), [[-1, -1, 2], [-1, 0, 1]], same_set)]),
 "p-07-6": ("max_area", [(([1, 8, 6, 2, 5, 4, 8, 3, 7],), 49), (([1, 1],), 1), (([4, 3, 2, 1, 4],), 16)]),
 "p-07-7": ("sort_colors", [(inplace("sort_colors", [2, 0, 2, 1, 1, 0]), [0, 0, 1, 1, 2, 2]), (inplace("sort_colors", [2, 0, 1]), [0, 1, 2]), (inplace("sort_colors", [1]), [1])]),
 "p-07-8": ("trap", [(([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1],), 6), (([4, 2, 0, 3, 2, 5],), 9), (([],), 0)]),
 # 08 sliding window
 "p-08-1": ("find_max_average", [(([1, 12, -5, -6, 50, 3], 4), 12.75), (([5], 1), 5.0), (([0, 4, 0, 3, 2], 1), 4.0)]),
 "p-08-2": ("length_of_longest_substring", [(("abcabcbb",), 3), (("bbbbb",), 1), (("pwwkew",), 3), (("",), 0), (("abba",), 2), ((" ",), 1)]),
 "p-08-3": ("min_sub_array_len", [((7, [2, 3, 1, 2, 4, 3]), 2), ((4, [1, 4, 4]), 1), ((11, [1, 1, 1, 1, 1, 1, 1, 1]), 0)]),
 "p-08-4": ("longest_ones", [(([1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2), 6), (([0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3), 10), (([0, 0], 0), 0)]),
 "p-08-5": ("character_replacement", [(("ABAB", 2), 4), (("AABABBA", 1), 4), (("A", 0), 1), (("ABBB", 0), 3)]),
 "p-08-6": ("check_inclusion", [(("ab", "eidbaooo"), True), (("ab", "eidboaoo"), False), (("adc", "dcda"), True), (("abc", "ab"), False)]),
 "p-08-7": ("find_anagrams", [(("cbaebabacd", "abc"), [0, 6]), (("abab", "ab"), [0, 1, 2]), (("a", "ab"), [])]),
 "p-08-8": ("min_window", [(("ADOBECODEBANC", "ABC"), "BANC"), (("a", "a"), "a"), (("a", "aa"), ""), (("aa", "aa"), "aa")]),
 "p-08-9": ("max_sliding_window", [(([1, 3, -1, -3, 5, 3, 6, 7], 3), [3, 3, 5, 5, 6, 7]), (([1], 1), [1]), (([9, 8, 7, 6], 2), [9, 8, 7]), (([1, 3, 1, 2, 0, 5], 3), [3, 3, 2, 5])]),
 # 09 binary search
 "p-09-1": ("search", [(([-1, 0, 3, 5, 9, 12], 9), 4), (([-1, 0, 3, 5, 9, 12], 2), -1), (([5], 5), 0), (([5], 6), -1)]),
 "p-09-2": ("search_insert", [(([1, 3, 5, 6], 5), 2), (([1, 3, 5, 6], 2), 1), (([1, 3, 5, 6], 7), 4), (([1, 3, 5, 6], 0), 0)]),
 "p-09-3": ("search_range", [(([5, 7, 7, 8, 8, 10], 8), [3, 4]), (([5, 7, 7, 8, 8, 10], 6), [-1, -1]), (([], 0), [-1, -1]), (([2, 2], 2), [0, 1])]),
 "p-09-4": ("search_matrix", [(([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3), True), (([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13), False), (([[1]], 2), False), (([[1, 3]], 3), True)]),
 "p-09-5": ("find_min", [(([3, 4, 5, 1, 2],), 1), (([4, 5, 6, 7, 0, 1, 2],), 0), (([11, 13, 15, 17],), 11), (([2, 1],), 1), (([1],), 1)]),
 "p-09-6": ("search_rotated", [(([4, 5, 6, 7, 0, 1, 2], 0), 4), (([4, 5, 6, 7, 0, 1, 2], 3), -1), (([1], 0), -1), (([3, 1], 1), 1), (([5, 1, 3], 5), 0)]),
 "p-09-7": ("min_eating_speed", [(([3, 6, 7, 11], 8), 4), (([30, 11, 23, 4, 20], 5), 30), (([30, 11, 23, 4, 20], 6), 23), (([1000000000], 2), 500000000)]),
 "p-09-8": ("ship_within_days", [(([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5), 15), (([3, 2, 2, 4, 1, 4], 3), 6), (([1, 2, 3, 1, 1], 4), 3)]),
 "p-09-9": ("split_array", [(([7, 2, 5, 10, 8], 2), 18), (([1, 2, 3, 4, 5], 2), 9), (([1, 4, 4], 3), 4)]),
 "p-09-10": ("find_median_sorted_arrays", [(([1, 3], [2]), 2.0), (([1, 2], [3, 4]), 2.5), (([], [1]), 1.0), (([2], []), 2.0), (([1, 3, 8, 9, 15], [7, 11, 18, 19, 21, 25]), 11.0)]),
 # 10 stacks
 "p-10-1": ("is_valid", [(("()",), True), (("()[]{}",), True), (("(]",), False), (("([)]",), False), (("{[]}",), True), (("(",), False), ((")",), False)]),
 "p-10-2": ("MinStack", [(lambda ns: (lambda m: [m.push(-2), m.push(0), m.push(-3), m.getMin(), m.pop(), m.top(), m.getMin()])(ns["MinStack"]()), [None, None, None, -3, None, 0, -2])]),
 "p-10-3": ("eval_rpn", [((["2", "1", "+", "3", "*"],), 9), ((["4", "13", "5", "/", "+"],), 6), ((["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"],), 22), ((["-7", "2", "/"],), -3)]),
 "p-10-4": ("daily_temperatures", [(([73, 74, 75, 71, 69, 72, 76, 73],), [1, 1, 4, 2, 1, 1, 0, 0]), (([30, 40, 50, 60],), [1, 1, 1, 0]), (([30, 60, 90],), [1, 1, 0])]),
 "p-10-5": ("next_greater_element", [(([4, 1, 2], [1, 3, 4, 2]), [-1, 3, -1]), (([2, 4], [1, 2, 3, 4]), [3, -1])]),
 "p-10-6": ("decode_string", [(("3[a]2[bc]",), "aaabcbc"), (("3[a2[c]]",), "accaccacc"), (("2[abc]3[cd]ef",), "abcabccdcdcdef"), (("10[a]",), "a" * 10)]),
 "p-10-7": ("car_fleet", [((12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]), 3), ((10, [3], [3]), 1), ((100, [0, 2, 4], [4, 2, 1]), 1)]),
 "p-10-8": ("StockSpanner", [(lambda ns: (lambda s: [s.next(p) for p in [100, 80, 60, 70, 60, 75, 85]])(ns["StockSpanner"]()), [1, 1, 1, 2, 1, 4, 6])]),
 "p-10-9": ("largest_rectangle_area", [(([2, 1, 5, 6, 2, 3],), 10), (([2, 4],), 4), (([1],), 1), (([2, 2, 2],), 6), (([],), 0)]),
 # 11 linked lists
 "p-11-1": ("reverse_list", [(lambda ns: LV(ns["reverse_list"](L([1, 2, 3, 4, 5]))), [5, 4, 3, 2, 1]), (lambda ns: LV(ns["reverse_list"](L([1, 2]))), [2, 1]), (lambda ns: LV(ns["reverse_list"](None)), [])]),
 "p-11-2": ("merge_two_lists", [(lambda ns: LV(ns["merge_two_lists"](L([1, 2, 4]), L([1, 3, 4]))), [1, 1, 2, 3, 4, 4]), (lambda ns: LV(ns["merge_two_lists"](None, L([0]))), [0]), (lambda ns: LV(ns["merge_two_lists"](None, None)), [])]),
 "p-11-3": ("has_cycle", [(lambda ns: ns["has_cycle"](L([3, 2, 0, -4], 1)), True), (lambda ns: ns["has_cycle"](L([1, 2], 0)), True), (lambda ns: ns["has_cycle"](L([1])), False), (lambda ns: ns["has_cycle"](None), False)]),
 "p-11-4": ("middle_node", [(lambda ns: LV(ns["middle_node"](L([1, 2, 3, 4, 5]))), [3, 4, 5]), (lambda ns: LV(ns["middle_node"](L([1, 2, 3, 4, 5, 6]))), [4, 5, 6])]),
 "p-11-5": ("remove_nth_from_end", [(lambda ns: LV(ns["remove_nth_from_end"](L([1, 2, 3, 4, 5]), 2)), [1, 2, 3, 5]), (lambda ns: LV(ns["remove_nth_from_end"](L([1]), 1)), []), (lambda ns: LV(ns["remove_nth_from_end"](L([1, 2]), 1)), [1]), (lambda ns: LV(ns["remove_nth_from_end"](L([1, 2]), 2)), [2])]),
 "p-11-6": ("reorder_list", [(lambda ns: (lambda h: (ns["reorder_list"](h), LV(h))[1])(L([1, 2, 3, 4])), [1, 4, 2, 3]), (lambda ns: (lambda h: (ns["reorder_list"](h), LV(h))[1])(L([1, 2, 3, 4, 5])), [1, 5, 2, 4, 3]), (lambda ns: (lambda h: (ns["reorder_list"](h), LV(h))[1])(L([1])), [1])]),
 "p-11-7": ("detect_cycle", [(lambda ns: (lambda h: ns["detect_cycle"](h).val)(L([3, 2, 0, -4], 1)), 2), (lambda ns: (lambda h: ns["detect_cycle"](h).val)(L([1, 2], 0)), 1), (lambda ns: ns["detect_cycle"](L([1])), None)]),
 "p-11-8": ("add_two_numbers", [(lambda ns: LV(ns["add_two_numbers"](L([2, 4, 3]), L([5, 6, 4]))), [7, 0, 8]), (lambda ns: LV(ns["add_two_numbers"](L([0]), L([0]))), [0]), (lambda ns: LV(ns["add_two_numbers"](L([9, 9, 9, 9, 9, 9, 9]), L([9, 9, 9, 9]))), [8, 9, 9, 9, 0, 0, 0, 1])]),
 "p-11-9": ("LRUCache", [(lambda ns: (lambda c: [c.put(1, 1), c.put(2, 2), c.get(1), c.put(3, 3), c.get(2), c.put(4, 4), c.get(1), c.get(3), c.get(4)])(ns["LRUCache"](2)), [None, None, 1, None, -1, None, -1, 3, 4]), (lambda ns: (lambda c: [c.put(2, 1), c.put(2, 2), c.get(2), c.put(1, 1), c.put(4, 1), c.get(2)])(ns["LRUCache"](2)), [None, None, 2, None, None, -1])]),
 "p-11-10": ("reverse_k_group", [(lambda ns: LV(ns["reverse_k_group"](L([1, 2, 3, 4, 5]), 2)), [2, 1, 4, 3, 5]), (lambda ns: LV(ns["reverse_k_group"](L([1, 2, 3, 4, 5]), 3)), [3, 2, 1, 4, 5]), (lambda ns: LV(ns["reverse_k_group"](L([1, 2]), 1)), [1, 2]), (lambda ns: LV(ns["reverse_k_group"](L([1, 2, 3, 4]), 4)), [4, 3, 2, 1])]),
 # 12 trees
 "p-12-1": ("max_depth", [(lambda ns: ns["max_depth"](T([3, 9, 20, None, None, 15, 7])), 3), (lambda ns: ns["max_depth"](T([1, None, 2])), 2), (lambda ns: ns["max_depth"](None), 0)]),
 "p-12-2": ("invert_tree", [(lambda ns: TV(ns["invert_tree"](T([4, 2, 7, 1, 3, 6, 9]))), [4, 7, 2, 9, 6, 3, 1]), (lambda ns: TV(ns["invert_tree"](T([2, 1, 3]))), [2, 3, 1]), (lambda ns: ns["invert_tree"](None), None)]),
 "p-12-3": ("is_same_tree", [(lambda ns: ns["is_same_tree"](T([1, 2, 3]), T([1, 2, 3])), True), (lambda ns: ns["is_same_tree"](T([1, 2]), T([1, None, 2])), False), (lambda ns: ns["is_same_tree"](T([1, 2, 1]), T([1, 1, 2])), False), (lambda ns: ns["is_same_tree"](None, None), True)]),
 "p-12-4": ("level_order", [(lambda ns: ns["level_order"](T([3, 9, 20, None, None, 15, 7])), [[3], [9, 20], [15, 7]]), (lambda ns: ns["level_order"](T([1])), [[1]]), (lambda ns: ns["level_order"](None), [])]),
 "p-12-5": ("right_side_view", [(lambda ns: ns["right_side_view"](T([1, 2, 3, None, 5, None, 4])), [1, 3, 4]), (lambda ns: ns["right_side_view"](T([1, 2, 3, 4])), [1, 3, 4]), (lambda ns: ns["right_side_view"](None), [])]),
 "p-12-6": ("diameter_of_binary_tree", [(lambda ns: ns["diameter_of_binary_tree"](T([1, 2, 3, 4, 5])), 3), (lambda ns: ns["diameter_of_binary_tree"](T([1, 2])), 1), (lambda ns: ns["diameter_of_binary_tree"](T([1])), 0)]),
 "p-12-7": ("is_valid_bst", [(lambda ns: ns["is_valid_bst"](T([2, 1, 3])), True), (lambda ns: ns["is_valid_bst"](T([5, 1, 4, None, None, 3, 6])), False), (lambda ns: ns["is_valid_bst"](T([5, 4, 6, None, None, 3, 7])), False), (lambda ns: ns["is_valid_bst"](T([2, 2, 2])), False)]),
 "p-12-8": ("kth_smallest", [(lambda ns: ns["kth_smallest"](T([3, 1, 4, None, 2]), 1), 1), (lambda ns: ns["kth_smallest"](T([5, 3, 6, 2, 4, None, None, 1]), 3), 3), (lambda ns: ns["kth_smallest"](T([5, 3, 6, 2, 4, None, None, 1]), 6), 6)]),
 "p-12-9": ("lowest_common_ancestor", [(lambda ns: (lambda r: ns["lowest_common_ancestor"](r, find(r, 5), find(r, 1)).val)(T([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])), 3), (lambda ns: (lambda r: ns["lowest_common_ancestor"](r, find(r, 5), find(r, 4)).val)(T([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])), 5), (lambda ns: (lambda r: ns["lowest_common_ancestor"](r, find(r, 1), find(r, 2)).val)(T([1, 2])), 1)]),
 "p-12-10": ("max_path_sum", [(lambda ns: ns["max_path_sum"](T([1, 2, 3])), 6), (lambda ns: ns["max_path_sum"](T([-10, 9, 20, None, None, 15, 7])), 42), (lambda ns: ns["max_path_sum"](T([-3])), -3), (lambda ns: ns["max_path_sum"](T([2, -1])), 2)]),
 "p-12-11": ("Codec", [(lambda ns: (lambda c: TV(c.deserialize(c.serialize(T([1, 2, 3, None, None, 4, 5])))))(ns["Codec"]()), [1, 2, 3, None, None, 4, 5]), (lambda ns: (lambda c: c.deserialize(c.serialize(None)))(ns["Codec"]()), None), (lambda ns: (lambda c: TV(c.deserialize(c.serialize(T([-1, None, -2])))))(ns["Codec"]()), [-1, None, -2])]),
 # 13 heaps
 "p-13-1": ("last_stone_weight", [(([2, 7, 4, 1, 8, 1],), 1), (([1],), 1), (([2, 2],), 0)]),
 "p-13-2": ("KthLargest", [(lambda ns: (lambda k: [k.add(v) for v in [3, 5, 10, 9, 4]])(ns["KthLargest"](3, [4, 5, 8, 2])), [4, 5, 5, 8, 8]), (lambda ns: (lambda k: [k.add(v) for v in [-3, -2, -4, 0, 4]])(ns["KthLargest"](1, [])), [-3, -2, -2, 0, 4])]),
 "p-13-3": ("find_kth_largest", [(([3, 2, 1, 5, 6, 4], 2), 5), (([3, 2, 3, 1, 2, 4, 5, 5, 6], 4), 4), (([1], 1), 1)]),
 "p-13-4": ("top_k_frequent", [(([1, 1, 1, 2, 2, 3], 2), [1, 2], as_set), (([1], 1), [1]), (([4, 4, 5, 5, 5, 6], 2), [4, 5], as_set)]),
 "p-13-5": ("k_closest", [(([[1, 3], [-2, 2]], 1), [[-2, 2]]), (([[3, 3], [5, -1], [-2, 4]], 2), [[3, 3], [-2, 4]], as_set)]),
 "p-13-6": ("least_interval", [((["A", "A", "A", "B", "B", "B"], 2), 8), ((["A", "C", "A", "B", "D", "B"], 1), 6), ((["A", "A", "A", "B", "B", "B"], 3), 10), ((["A", "A", "A", "A", "A", "A", "B", "C", "D", "E", "F", "G"], 2), 16), ((["A"], 0), 1)]),
 "p-13-7": ("merge_k_lists", [(lambda ns: LV(ns["merge_k_lists"]([L([1, 4, 5]), L([1, 3, 4]), L([2, 6])])), [1, 1, 2, 3, 4, 4, 5, 6]), (lambda ns: LV(ns["merge_k_lists"]([])), []), (lambda ns: LV(ns["merge_k_lists"]([None, L([1])])), [1])]),
 "p-13-8": ("MedianFinder", [(lambda ns: (lambda m: [m.addNum(1), m.addNum(2), m.findMedian(), m.addNum(3), m.findMedian()])(ns["MedianFinder"]()), [None, None, 1.5, None, 2.0]), (lambda ns: (lambda m: [(m.addNum(x), m.findMedian())[1] for x in [5, 15, 1, 3]])(ns["MedianFinder"]()), [5.0, 10.0, 5.0, 4.0])]),
 "p-13-9": ("reorganize_string", [(("aab",), "aab", reorg_ok), (("aaab",), "aaab", reorg_ok), (("vvvlo",), "vvvlo", reorg_ok), (("aabbcc",), "aabbcc", reorg_ok), (("a",), "a", reorg_ok)]),
 # 14 intervals and greedy
 "p-14-1": ("merge", [(([[1, 3], [2, 6], [8, 10], [15, 18]],), [[1, 6], [8, 10], [15, 18]]), (([[1, 4], [4, 5]],), [[1, 5]]), (([[1, 4], [0, 4]],), [[0, 4]]), (([[1, 4], [2, 3]],), [[1, 4]])]),
 "p-14-2": ("insert", [(([[1, 3], [6, 9]], [2, 5]), [[1, 5], [6, 9]]), (([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]), [[1, 2], [3, 10], [12, 16]]), (([], [5, 7]), [[5, 7]]), (([[1, 5]], [6, 8]), [[1, 5], [6, 8]])]),
 "p-14-3": ("erase_overlap_intervals", [(([[1, 2], [2, 3], [3, 4], [1, 3]],), 1), (([[1, 2], [1, 2], [1, 2]],), 2), (([[1, 2], [2, 3]],), 0)]),
 "p-14-4": ("find_min_arrow_shots", [(([[10, 16], [2, 8], [1, 6], [7, 12]],), 2), (([[1, 2], [3, 4], [5, 6], [7, 8]],), 4), (([[1, 2], [2, 3], [3, 4], [4, 5]],), 2)]),
 "p-14-5": ("min_groups", [(([[5, 10], [6, 8], [1, 5], [2, 3], [1, 10]],), 3), (([[1, 3], [5, 6], [8, 10], [11, 13]],), 1), (([[1, 5], [5, 8]],), 2)]),
 "p-14-6": ("interval_intersection", [(([[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]), [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]), (([[1, 3], [5, 9]], []), [])]),
 "p-14-7": ("can_jump", [(([2, 3, 1, 1, 4],), True), (([3, 2, 1, 0, 4],), False), (([0],), True), (([2, 0, 0],), True)]),
 "p-14-8": ("jump", [(([2, 3, 1, 1, 4],), 2), (([2, 3, 0, 1, 4],), 2), (([0],), 0), (([1, 2, 3],), 2)]),
 "p-14-9": ("can_complete_circuit", [(([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]), 3), (([2, 3, 4], [3, 4, 3]), -1), (([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]), 4)]),
 "p-14-10": ("partition_labels", [(("ababcbacadefegdehijhklij",), [9, 7, 8]), (("eccbbbbdec",), [10]), (("abc",), [1, 1, 1])]),
 # 15 graphs
 "p-15-1": ("num_islands", [(([["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]],), 1), (([["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]],), 3), (([["0"]],), 0)]),
 "p-15-2": ("max_area_of_island", [(([[0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0], [0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0]],), 6), (([[0, 0, 0, 0, 0, 0, 0, 0]],), 0)]),
 "p-15-3": ("clone_graph", [(lambda ns: (lambda g: (lambda c: (c is not g, GV(c)))(ns["clone_graph"](g)))(G([[2, 4], [1, 3], [2, 4], [1, 3]])), (True, [[2, 4], [1, 3], [2, 4], [1, 3]])), (lambda ns: ns["clone_graph"](None), None), (lambda ns: GV(ns["clone_graph"](G([[]]))), [[]])]),
 "p-15-4": ("oranges_rotting", [(([[2, 1, 1], [1, 1, 0], [0, 1, 1]],), 4), (([[2, 1, 1], [0, 1, 1], [1, 0, 1]],), -1), (([[0, 2]],), 0), (([[0]],), 0)]),
 "p-15-5": ("can_finish", [((2, [[1, 0]]), True), ((2, [[1, 0], [0, 1]]), False), ((3, [[1, 0], [2, 1]]), True), ((1, []), True)]),
 "p-15-6": ("find_order", [((4, [[1, 0], [2, 0], [3, 1], [3, 2]]), (4, [[1, 0], [2, 0], [3, 1], [3, 2]]), valid_order), ((2, [[1, 0]]), [0, 1]), ((2, [[0, 1], [1, 0]]), []), ((1, []), [0])]),
 "p-15-7": ("find_circle_num", [(([[1, 1, 0], [1, 1, 0], [0, 0, 1]],), 2), (([[1, 0, 0], [0, 1, 0], [0, 0, 1]],), 3), (([[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 1], [1, 0, 1, 1]],), 1)]),
 "p-15-8": ("find_redundant_connection", [(([[1, 2], [1, 3], [2, 3]],), [2, 3]), (([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]],), [1, 4])]),
 "p-15-9": ("network_delay_time", [(([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2), 2), (([[1, 2, 1]], 2, 1), 1), (([[1, 2, 1]], 2, 2), -1)]),
 "p-15-10": ("pacific_atlantic", [(([[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]],), [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]], as_set), (([[1]],), [[0, 0]])]),
 "p-15-11": ("find_cheapest_price", [((4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1), 700), ((3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1), 200), ((3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0), 500), ((3, [[0, 1, 100]], 0, 2, 1), -1)]),
 "p-15-12": ("ladder_length", [(("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]), 5), (("hit", "cog", ["hot", "dot", "dog", "lot", "log"]), 0), (("a", "c", ["a", "b", "c"]), 2)]),
 # 16 backtracking
 "p-16-1": ("subsets", [(([1, 2, 3],), [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]], same_set), (([0],), [[], [0]], same_set)]),
 "p-16-2": ("permute", [(([1, 2, 3],), [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]], lambda g, e: sorted(g) == sorted(e)), (([0, 1],), [[0, 1], [1, 0]], lambda g, e: sorted(g) == sorted(e)), (([1],), [[1]])]),
 "p-16-3": ("combine", [((4, 2), [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]], same_set), ((1, 1), [[1]]), ((3, 3), [[1, 2, 3]])]),
 "p-16-4": ("combination_sum", [(([2, 3, 6, 7], 7), [[2, 2, 3], [7]], same_set), (([2, 3, 5], 8), [[2, 2, 2, 2], [2, 3, 3], [3, 5]], same_set), (([2], 1), [])]),
 "p-16-5": ("combination_sum2", [(([10, 1, 2, 7, 6, 1, 5], 8), [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]], same_set), (([2, 5, 2, 1, 2], 5), [[1, 2, 2], [5]], same_set)]),
 "p-16-6": ("subsets_with_dup", [(([1, 2, 2],), [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]], same_set), (([0],), [[], [0]], same_set)]),
 "p-16-7": ("letter_combinations", [(("23",), ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"], as_set), (("",), []), (("2",), ["a", "b", "c"], as_set)]),
 "p-16-8": ("generate_parenthesis", [((3,), ["((()))", "(()())", "(())()", "()(())", "()()()"], as_set), ((1,), ["()"])]),
 "p-16-9": ("exist", [(([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED"), True), (([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "SEE"), True), (([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCB"), False), (([["a"]], "a"), True)]),
 "p-16-10": ("partition", [(("aab",), [["a", "a", "b"], ["aa", "b"]], lambda g, e: sorted(g) == sorted(e)), (("a",), [["a"]])]),
 "p-16-11": ("solve_n_queens", [((4,), [[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]], lambda g, e: sorted(g) == sorted(e)), ((1,), [["Q"]]), ((6,), 4, lambda g, e: len(g) == e), ((8,), 92, lambda g, e: len(g) == e)]),
 # 17 dp 1
 "p-17-1": ("climb_stairs", [((1,), 1), ((2,), 2), ((3,), 3), ((5,), 8), ((45,), 1836311903)]),
 "p-17-2": ("min_cost_climbing_stairs", [(([10, 15, 20],), 15), (([1, 100, 1, 1, 1, 100, 1, 1, 100, 1],), 6), (([0, 0],), 0)]),
 "p-17-3": ("rob", [(([1, 2, 3, 1],), 4), (([2, 7, 9, 3, 1],), 12), (([5],), 5), (([2, 1, 1, 2],), 4)]),
 "p-17-4": ("rob2", [(([2, 3, 2],), 3), (([1, 2, 3, 1],), 4), (([1, 2, 3],), 3), (([7],), 7), (([1, 1],), 1)]),
 "p-17-5": ("max_sub_array", [(([-2, 1, -3, 4, -1, 2, 1, -5, 4],), 6), (([1],), 1), (([5, 4, -1, 7, 8],), 23), (([-3, -1, -2],), -1)]),
 "p-17-6": ("max_product", [(([2, 3, -2, 4],), 6), (([-2, 0, -1],), 0), (([-2, 3, -4],), 24), (([-2],), -2)]),
 "p-17-7": ("coin_change", [(([1, 2, 5], 11), 3), (([2], 3), -1), (([1], 0), 0), (([1, 3, 4], 6), 2), (([186, 419, 83, 408], 6249), 20)]),
 "p-17-8": ("num_decodings", [(("12",), 2), (("226",), 3), (("06",), 0), (("10",), 1), (("2101",), 1), (("0",), 0), (("11106",), 2)]),
 "p-17-9": ("word_break", [(("leetcode", ["leet", "code"]), True), (("applepenapple", ["apple", "pen"]), True), (("catsandog", ["cats", "dog", "sand", "and", "cat"]), False), (("a", ["b"]), False)]),
 "p-17-10": ("length_of_lis", [(([10, 9, 2, 5, 3, 7, 101, 18],), 4), (([0, 1, 0, 3, 2, 3],), 4), (([7, 7, 7, 7],), 1), (([],), 0)]),
 "p-17-11": ("longest_palindrome", [(("babad",), 3, lambda g, e: len(g) == e and g == g[::-1] and g in "babad"), (("cbbd",), "bb"), (("a",), "a"), (("forgeeksskeegfor",), "geeksskeeg")]),
 # 18 dp 2
 "p-18-1": ("unique_paths", [((3, 7), 28), ((3, 2), 3), ((1, 1), 1), ((10, 10), 48620)]),
 "p-18-2": ("min_path_sum", [(([[1, 3, 1], [1, 5, 1], [4, 2, 1]],), 7), (([[1, 2, 3], [4, 5, 6]],), 12), (([[5]],), 5)]),
 "p-18-3": ("unique_paths_with_obstacles", [(([[0, 0, 0], [0, 1, 0], [0, 0, 0]],), 2), (([[0, 1], [0, 0]],), 1), (([[1]],), 0), (([[0, 0], [1, 1], [0, 0]],), 0)]),
 "p-18-4": ("longest_common_subsequence", [(("abcde", "ace"), 3), (("abc", "abc"), 3), (("abc", "def"), 0), (("bsbininm", "jmjkbkjkv"), 1)]),
 "p-18-5": ("min_distance", [(("horse", "ros"), 3), (("intention", "execution"), 5), (("", "abc"), 3), (("abc", "abc"), 0)]),
 "p-18-6": ("can_partition", [(([1, 5, 11, 5],), True), (([1, 2, 3, 5],), False), (([2, 2],), True), (([1],), False)]),
 "p-18-7": ("change", [((5, [1, 2, 5]), 4), ((3, [2]), 0), ((10, [10]), 1), ((0, [7]), 1)]),
 "p-18-8": ("find_target_sum_ways", [(([1, 1, 1, 1, 1], 3), 5), (([1], 1), 1), (([1], 2), 0), (([0, 0, 1], 1), 4), (([100], -200), 0)]),
 "p-18-9": ("maximal_square", [(([["1", "0", "1", "0", "0"], ["1", "0", "1", "1", "1"], ["1", "1", "1", "1", "1"], ["1", "0", "0", "1", "0"]],), 4), (([["0", "1"], ["1", "0"]],), 1), (([["0"]],), 0), (([["1", "1"], ["1", "1"]],), 4)]),
 "p-18-10": ("max_profit_cooldown", [(([1, 2, 3, 0, 2],), 3), (([1],), 0), (([2, 1],), 0), (([1, 2, 4],), 3)]),
 "p-18-11": ("max_coins", [(([3, 1, 5, 8],), 167), (([1, 5],), 10), (([7],), 7)]),
 "p-18-12": ("is_match", [(("aa", "a"), False), (("aa", "a*"), True), (("ab", ".*"), True), (("aab", "c*a*b"), True), (("mississippi", "mis*is*p*."), False), (("", "a*b*"), True), (("ab", ".*c"), False)]),
 # 19 tries, bits, maths
 "p-19-1": ("Trie", [(lambda ns: (lambda t: [t.insert("apple"), t.search("apple"), t.search("app"), t.startsWith("app"), t.insert("app"), t.search("app"), t.startsWith("b")])(ns["Trie"]()), [None, True, False, True, None, True, False])]),
 "p-19-2": ("WordDictionary", [(lambda ns: (lambda w: [w.addWord("bad"), w.addWord("dad"), w.addWord("mad"), w.search("pad"), w.search("bad"), w.search(".ad"), w.search("b.."), w.search("b."), w.search("...")])(ns["WordDictionary"]()), [None, None, None, False, True, True, True, False, True])]),
 "p-19-3": ("find_words", [(([["o", "a", "a", "n"], ["e", "t", "a", "e"], ["i", "h", "k", "r"], ["i", "f", "l", "v"]], ["oath", "pea", "eat", "rain"]), ["eat", "oath"], as_set), (([["a", "b"], ["c", "d"]], ["abcb"]), []), (([["a", "a"]], ["aaa"]), []), (([["a", "b"], ["c", "d"]], ["ab", "abd", "acdb", "x"]), ["ab", "abd", "acdb"], as_set)]),
 "p-19-4": ("single_number", [(([2, 2, 1],), 1), (([4, 1, 2, 1, 2],), 4), (([1],), 1), (([-1, -1, -2],), -2)]),
 "p-19-5": ("hamming_weight", [((11,), 3), ((128,), 1), ((2147483645,), 30), ((0,), 0)]),
 "p-19-6": ("count_bits", [((2,), [0, 1, 1]), ((5,), [0, 1, 1, 2, 1, 2]), ((0,), [0])]),
 "p-19-7": ("missing_number", [(([3, 0, 1],), 2), (([0, 1],), 2), (([9, 6, 4, 2, 3, 5, 7, 0, 1],), 8), (([1],), 0)]),
 "p-19-8": ("rotate", [(inplace("rotate", [[1, 2, 3], [4, 5, 6], [7, 8, 9]]), [[7, 4, 1], [8, 5, 2], [9, 6, 3]]), (inplace("rotate", [[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]), [[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]]), (inplace("rotate", [[1]]), [[1]])]),
 "p-19-9": ("spiral_order", [(([[1, 2, 3], [4, 5, 6], [7, 8, 9]],), [1, 2, 3, 6, 9, 8, 7, 4, 5]), (([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]],), [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]), (([[1], [2], [3]],), [1, 2, 3]), (([[1, 2, 3]],), [1, 2, 3])]),
 "p-19-10": ("my_pow", [((2.0, 10), 1024.0, lambda g, e: abs(g - e) < 1e-9), ((2.1, 3), 9.261, lambda g, e: abs(g - e) < 1e-9), ((2.0, -2), 0.25, lambda g, e: abs(g - e) < 1e-12), ((1.0, -2147483648), 1.0), ((5.0, 0), 1.0)]),
 "p-19-11": ("multiply", [(("2", "3"), "6"), (("123", "456"), "56088"), (("0", "52"), "0"), (("999", "999"), "998001"), (("123456789", "987654321"), str(123456789 * 987654321))]),
}
