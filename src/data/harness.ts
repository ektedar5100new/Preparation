import type { Problem } from './types.ts'

const headers = ['algorithm', 'climits', 'functional', 'iostream', 'map', 'numeric', 'queue', 'set', 'sstream', 'stack', 'string', 'unordered_map', 'unordered_set', 'vector']

/** Everything LeetCode provides before your code: headers and the node types. */
export const preamble = `${headers.map(h => `#include <${h}>`).join('\n')}
using namespace std;

struct ListNode {
    int val; ListNode* next;
    ListNode(int x = 0, ListNode* n = nullptr) : val(x), next(n) {}
};
struct TreeNode {
    int val; TreeNode* left; TreeNode* right;
    TreeNode(int x = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(x), left(l), right(r) {}
};
`

const checker = `
// ---- test helpers ----
typedef vector<int> vi; typedef vector<bool> vb; typedef vector<vi> vvi;
template <class T> T& L(T&& x) { return x; }
string show(const string& s) { return "\\"" + s + "\\""; }
string show(const char* s) { return show(string(s)); }
string show(bool b) { return b ? "true" : "false"; }
string show(int x) { return to_string(x); }
string show(long long x) { return to_string(x); }
string show(double x) { ostringstream o; o << x; return o.str(); }
template <class T> string show(const vector<T>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); i++) { if (i) s += ","; T x = v[i]; s += show(x); }
    return s + "]";
}
bool same(double a, double b) { return a - b < 1e-5 && b - a < 1e-5; }
bool same(const vector<double>& a, const vector<double>& b) {
    if (a.size() != b.size()) return false;
    for (size_t i = 0; i < a.size(); i++) if (!same(a[i], b[i])) return false;
    return true;
}
template <class A, class B> bool same(const A& a, const B& b) { return a == b; }
template <class A, class B> void ck(const char* name, const A& got, const B& want) {
    cout << "@@\\t" << (same(got, want) ? "PASS" : "FAIL") << "\\t" << name << "\\t" << show(got) << "\\t" << show(want) << endl;
}
ListNode* mk(vi v) { ListNode d, *t = &d; for (int x : v) t = t->next = new ListNode(x); return d.next; }
vi ls(ListNode* h) { vi v; for (int i = 0; h && i < 1000; h = h->next, i++) v.push_back(h->val); return v; }
TreeNode* tr(string s) {
    stringstream ss(s); string x; vector<TreeNode*> v;
    while (getline(ss, x, ',')) v.push_back(x == "null" ? nullptr : new TreeNode(stoi(x)));
    size_t k = 1;
    for (size_t i = 0; i < v.size(); i++) if (v[i]) {
        if (k < v.size()) v[i]->left = v[k++];
        if (k < v.size()) v[i]->right = v[k++];
    }
    return v.empty() ? nullptr : v[0];
}
string ts(TreeNode* r) {
    vector<string> out; queue<TreeNode*> q; q.push(r);
    while (!q.empty()) {
        TreeNode* n = q.front(); q.pop();
        out.push_back(n ? to_string(n->val) : "null");
        if (n) { q.push(n->left); q.push(n->right); }
    }
    while (!out.empty() && out.back() == "null") out.pop_back();
    string s; for (auto& x : out) s += (s.empty() ? "" : ",") + x;
    return s;
}
`

/** A complete program: LeetCode's setup, the student's code, then the tests. */
export function program(p: Problem, code: string): { source: string; offset: number } {
  const head = `${preamble}${p.pre ? p.pre + '\n' : ''}\n`
  return {
    source: `${head}${code}\n${checker}\nint main() {\n${p.tests}\n}\n`,
    offset: head.split('\n').length - 1,
  }
}

export interface TestRow { ok: boolean; name: string; got: string; want: string }
export const readTests = (out: string): TestRow[] =>
  out.split('\n').filter(l => l.startsWith('@@\t')).map(l => {
    const [, s, name, got, want] = l.split('\t')
    return { ok: s === 'PASS', name, got, want }
  })
export const testCount = (p: Problem) => (p.tests.match(/\bck\(/g) || []).length
