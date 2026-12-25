import type { Problem } from './types.ts'
const r = String.raw

export const part3: Problem[] = [
{
  id: 49, lc: 215, slug: 'kth-largest-element-in-an-array', name: 'Kth Largest Element in an Array', diff: 'Medium',
  topic: 'heap', also: [],
  phrase: 'VIP room for k: kick out the smallest',
  picture: 'A VIP lounge with only k chairs. The bouncer always throws out the smallest guest.',
  ask: 'Find the kth largest number, counting duplicates, without fully sorting.',
  steps: ['Push each number into a min-heap', 'If the heap has more than k numbers, pop the smallest', 'The top of the heap is the kth largest'],
  code: r`class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        priority_queue<int, vector<int>, «greater<int>»> pq;  //~a| greater makes it a min-heap: the smallest is on top
        for (int x : nums) {
            «pq.push(x)»;  //~b| Everyone may enter
            if («pq.size() > k») «pq.pop()»;  //~c| Too crowded: the smallest leaves
        }
        return «pq.top()»;  //~d| The smallest of the k largest
    }
};`,
  time: 'O(n log k)', space: 'O(k)', why: ['n pushes and pops on a heap of size k.', 'The heap never holds more than k + 1 numbers.'],
  say: 'I keep a min-heap of size k. I push every number, and when the heap grows beyond k, I pop the smallest. In the end the heap holds the k largest numbers, and the smallest of those, at the top, is the kth largest. Quickselect gives O(n) on average if the interviewer wants faster.',
  brute: ['Sort everything and pick index n − k', 'O(n log n)'],
  trap: 'A min-heap finds the kth largest. A max-heap of size k would throw out the wrong numbers.',
  quiz: ['Which heap do we use?', 'A min-heap of size k', 'A max-heap of size k', 'Two heaps of size k'],
  ex: ['nums = [3,2,1,5,6,4], k = 2', '5'],
  tests: r`ck("[3,2,1,5,6,4], 2", Solution().findKthLargest(L(vi{3,2,1,5,6,4}),2), 5);
ck("duplicates", Solution().findKthLargest(L(vi{3,2,3,1,2,4,5,5,6}),4), 4);
ck("[1], 1", Solution().findKthLargest(L(vi{1}),1), 1);`,
},
{
  id: 50, lc: 2336, slug: 'smallest-number-in-infinite-set', name: 'Smallest Number in Infinite Set', diff: 'Medium',
  topic: 'heap', also: ['Hash Maps'],
  phrase: 'Ticket counter plus a returns box',
  picture: 'A ticket roll that never ends, and a small box for tickets people hand back.',
  ask: 'The set starts with 1, 2, 3 and so on. Support removing the smallest number, and adding a number back.',
  steps: ['next is the first number never taken', 'Returned numbers wait in a sorted set', 'Pop: take from the returns first, else use next', 'Add back only numbers below next'],
  code: r`class SmallestInfiniteSet {
    int next = 1;  //~a| Everything from next onward is still inside
    set<int> returned;  //~b| Sorted, with no duplicates
public:
    SmallestInfiniteSet() {}

    int popSmallest() {
        if («returned.empty()») return «next++»;  //~c| Take a fresh ticket
        int x = «*returned.begin()»;  //~d| Returned numbers are always smaller than next
        returned.erase(x);
        return x;
    }

    void addBack(int num) {
        if («num < next») «returned.insert(num)»;  //~e| Numbers from next onward were never taken
    }
};`,
  time: 'O(log n)', space: 'O(n)', why: ['Set operations take log n, and next++ is O(1).', 'The set holds only the returned numbers.'],
  say: 'I cannot store an infinite set, so I keep one counter, next, for numbers never taken. Numbers that were taken and added back go in a sorted set. To pop, I take the smallest returned number if there is one, because it is always smaller than next. Otherwise I return next and increase it. A min-heap with a hash set also works.',
  trap: 'addBack on a number that is still in the set must do nothing. The num < next check and the set handle both cases.',
  quiz: ['Why take from the returned set first?', 'Everything in it is smaller than next', 'It is faster', 'To keep the set empty'],
  ex: ['addBack(2), pop, pop, pop, addBack(1), pop, pop, pop', '[1,2,3,1,4,5]'],
  tests: r`SmallestInfiniteSet s; vi got;
s.addBack(2);
for (int i = 0; i < 3; i++) got.push_back(s.popSmallest());
s.addBack(1);
for (int i = 0; i < 3; i++) got.push_back(s.popSmallest());
ck("LeetCode example", got, vi{1,2,3,1,4,5});
SmallestInfiniteSet t; t.popSmallest(); t.popSmallest(); t.addBack(1); t.addBack(1);
int x = t.popSmallest(), y = t.popSmallest();
ck("add back twice", vi{x,y}, vi{1,3});`,
},
{
  id: 51, lc: 2542, slug: 'maximum-subsequence-score', name: 'Maximum Subsequence Score', diff: 'Medium',
  topic: 'heap', also: ['Greedy'],
  phrase: 'Sort by multiplier, keep the k richest',
  picture: 'A captain picks a team: the weakest multiplier so far sets the bonus, and the k richest stay on board.',
  ask: 'Pick k indices. Score = (sum of their nums1) × (smallest of their nums2). Find the largest score.',
  steps: ['Sort pairs by nums2 from large to small', 'Add nums1 to the sum and push it into a min-heap', 'More than k: drop the smallest nums1', 'With exactly k, score = sum × current nums2'],
  code: r`class Solution {
public:
    long long maxScore(vector<int>& nums1, vector<int>& nums2, int k) {
        vector<pair<int, int>> v;
        for (int i = 0; i < nums1.size(); i++) v.push_back(«{nums2[i], nums1[i]}»);
        sort(v.«rbegin()», v.rend());  //~a| Largest multiplier first
        priority_queue<int, vector<int>, greater<int>> pq;
        long long sum = 0, best = 0;
        for (auto [mult, val] : v) {
            «sum += val»;  //~b| This one joins the team
            pq.push(val);
            if (pq.size() > k) { «sum -= pq.top()»; pq.pop(); }  //~c| The poorest one leaves
            if («pq.size() == k») best = max(best, «sum * mult»);  //~d| mult is the smallest multiplier so far
        }
        return best;
    }
};`,
  time: 'O(n log n)', space: 'O(n)', why: ['Sorting, then one heap push and pop per element.', 'The sorted pairs and the heap.'],
  say: 'The minimum of nums2 is the hard part, so I fix it by sorting pairs by nums2 in descending order. When I process a pair, its nums2 is the smallest so far. I then want the largest k values of nums1, so I keep them in a min-heap with a running sum. Whenever the heap has k elements, I try sum times the current nums2.',
  brute: ['Try every group of k indices', 'O(C(n, k) · k)'],
  trap: 'The score can be larger than an int, so use long long.',
  quiz: ['Why sort by nums2 from large to small?', 'The current nums2 is then the minimum of the group', 'To get the largest sum first', 'So the heap is already sorted'],
  ex: ['nums1 = [1,3,3,2], nums2 = [2,1,3,4], k = 3', '12'],
  tests: r`ck("[1,3,3,2] [2,1,3,4], 3", Solution().maxScore(L(vi{1,3,3,2}), L(vi{2,1,3,4}), 3), 12LL);
ck("k = 1", Solution().maxScore(L(vi{4,2,3,1,1}), L(vi{7,5,10,9,6}), 1), 30LL);
ck("big values", Solution().maxScore(L(vi{100000,100000}), L(vi{100000,100000}), 2), 20000000000LL);`,
},
{
  id: 52, lc: 2462, slug: 'total-cost-to-hire-k-workers', name: 'Total Cost to Hire K Workers', diff: 'Medium',
  topic: 'heap', also: ['Two Pointers'],
  phrase: 'Two doors, hire the cheaper one in front',
  picture: 'A long queue with a door at each end. Compare the cheapest worker at each door.',
  ask: 'Hire k workers. Each time, take the cheapest among the first and last few candidates. On a tie, take the smaller index.',
  steps: ['Fill a left heap and a right heap with candidates', 'Hire the cheaper top. A tie goes to the left', 'Refill that heap from its side', 'Repeat k times'],
  code: r`class Solution {
public:
    long long totalCost(vector<int>& costs, int k, int candidates) {
        priority_queue<int, vector<int>, greater<int>> left, right;
        int i = 0, j = costs.size() - 1;
        long long total = 0;
        while (k--) {
            while («left.size() < candidates && i <= j») «left.push(costs[i++])»;  //~a| Refill the left door
            while (right.size() < candidates && i <= j) «right.push(costs[j--])»;  //~b| Refill the right door
            int a = left.empty() ? «INT_MAX» : left.top();
            int b = right.empty() ? INT_MAX : right.top();
            if («a <= b») { total += a; left.pop(); }  //~c| A tie goes to the smaller index
            else { «total += b; right.pop();» }  //~d| The right door is cheaper
        }
        return total;
    }
};`,
  time: 'O((k + c) log c)', space: 'O(c)', why: ['Each hire does a few heap operations on heaps of size c, the candidate count.', 'Two heaps with at most c workers each.'],
  say: 'I keep two min-heaps, one for the first candidates and one for the last. Two pointers mark who has not joined a heap yet. For each of the k hires, I refill both heaps, compare the tops, and take the cheaper one. A tie goes to the left, because it has the smaller index.',
  brute: ['Scan both ends again for every hire', 'O(k · c)'],
  trap: 'The condition i <= j stops one worker from entering both heaps.',
  quiz: ['What does i <= j protect against?', 'Counting one worker twice', 'Hiring too many workers', 'Overflow of the total'],
  ex: ['costs = [17,12,10,2,7,2,11,20,8], k = 3, candidates = 4', '11'],
  tests: r`ck("k = 3, c = 4", Solution().totalCost(L(vi{17,12,10,2,7,2,11,20,8}),3,4), 11LL);
ck("k = 3, c = 3", Solution().totalCost(L(vi{1,2,4,1}),3,3), 4LL);
ck("hire all", Solution().totalCost(L(vi{5,3,9}),3,1), 17LL);`,
},
{
  id: 53, lc: 374, slug: 'guess-number-higher-or-lower', name: 'Guess Number Higher or Lower', diff: 'Easy',
  topic: 'bsearch', also: [],
  phrase: 'Guess the middle, throw away half',
  picture: 'A game show host who shouts "higher!" or "lower!" while half the board goes dark.',
  ask: 'Find the secret number from 1 to n. guess(x) returns −1 if x is too high, 1 if too low, and 0 if correct.',
  steps: ['Guess the middle of the range', 'Too high: keep the left half', 'Too low: keep the right half', '0 means you found it'],
  pre: 'int pickedNumber = 0;\nint guess(int num) { return num > pickedNumber ? -1 : num < pickedNumber ? 1 : 0; }',
  code: r`class Solution {
public:
    int guessNumber(int n) {
        int l = 1, r = n;
        while («l <= r») {
            int mid = «l + (r - l) / 2»;  //~a| Safer than (l + r) / 2, which can overflow
            int res = guess(mid);
            if (res == 0) return «mid»;  //~b| Found it
            if (res < 0) «r = mid - 1»;  //~c| My guess was too high
            else «l = mid + 1»;  //~d| My guess was too low
        }
        return -1;
    }
};`,
  time: 'O(log n)', space: 'O(1)', why: ['Every guess removes half of the range.', 'Three variables.'],
  say: 'This is plain binary search. I guess the middle of the range. If the answer is lower, I keep the left half, and if it is higher, I keep the right half. Each guess halves the range, so it takes log n guesses. I compute mid as l plus half the gap to avoid overflow.',
  brute: ['Guess 1, 2, 3 and so on', 'O(n)'],
  trap: 'n can be 2³¹ − 1, so l + r overflows an int.',
  quiz: ['guess(mid) returns −1. What now?', 'r = mid − 1', 'l = mid + 1', 'return mid'],
  ex: ['n = 10, pick = 6', '6'],
  tests: r`auto f=[](int n, int p){ pickedNumber=p; return Solution().guessNumber(n); };
ck("n = 10, pick 6", f(10,6), 6);
ck("n = 1", f(1,1), 1);
ck("no overflow", f(2147483647,2147483647), 2147483647);`,
},
{
  id: 54, lc: 2300, slug: 'successful-pairs-of-spells-and-potions', name: 'Successful Pairs of Spells and Potions', diff: 'Medium',
  topic: 'bsearch', also: [],
  phrase: 'First potion strong enough? All after it work too',
  picture: 'A wizard with potions lined up by strength, who finds the first bottle that works.',
  ask: 'For each spell, count the potions where spell × potion is at least success.',
  steps: ['Sort the potions', 'Binary search for the first potion that works', 'Every potion from there to the end works too'],
  code: r`class Solution {
public:
    vector<int> successfulPairs(vector<int>& spells, vector<int>& potions, long long success) {
        «sort(potions.begin(), potions.end())»;  //~a| Once one works, all stronger ones work
        int m = potions.size();
        vector<int> ans;
        for (long long s : spells) {
            int l = 0, r = «m»;
            while (l < r) {
                int mid = (l + r) / 2;
                if («s * potions[mid] >= success») «r = mid»;  //~b| It works, but maybe an earlier one does too
                else «l = mid + 1»;  //~c| Too weak
            }
            ans.push_back(«m - l»);  //~d| Everything from l to the end
        }
        return ans;
    }
};`,
  time: 'O((n + m) log m)', space: 'O(1)', why: ['Sort m potions, then one binary search for each of the n spells.', 'Apart from the output and the stack used by the sort.'],
  say: 'I sort the potions. For a fixed spell, once a potion is strong enough, every stronger one is too. So I binary search for the first potion that works, and the count is m minus that index. I multiply as long long, because the product can overflow.',
  brute: ['Try every spell with every potion', 'O(n · m)'],
  trap: 'The product can reach 10¹⁰. The loop variable is long long for that reason.',
  quiz: ['The first good potion is at index l. How many work?', 'm − l', 'l', 'm − l − 1'],
  ex: ['spells = [5,1,3], potions = [1,2,3,4,5], success = 7', '[4,0,3]'],
  tests: r`ck("[5,1,3]", Solution().successfulPairs(L(vi{5,1,3}), L(vi{1,2,3,4,5}), 7), vi{4,0,3});
ck("[3,1,2]", Solution().successfulPairs(L(vi{3,1,2}), L(vi{8,5,8}), 16), vi{2,0,2});
ck("big values", Solution().successfulPairs(L(vi{100000}), L(vi{100000}), 10000000000LL), vi{1});`,
},
{
  id: 55, lc: 162, slug: 'find-peak-element', name: 'Find Peak Element', diff: 'Medium',
  topic: 'bsearch', also: [],
  phrase: 'Walk uphill, a peak is waiting there',
  picture: 'A climber in fog who always steps toward the higher side and still finds a summit.',
  ask: 'Find any index whose value is larger than both neighbours. The ends count as next to −∞.',
  steps: ['Look at mid and its right neighbour', 'Going up: a peak is on the right', 'Going down: mid or something on the left is a peak', 'l and r meet on a peak'],
  code: r`class Solution {
public:
    int findPeakElement(vector<int>& nums) {
        int l = 0, r = nums.size() - 1;
        while («l < r») {
            int mid = (l + r) / 2;
            if («nums[mid] < nums[mid + 1]») «l = mid + 1»;  //~a| Uphill to the right, so a peak is there
            else «r = mid»;  //~b| Downhill, so mid itself could be the peak
        }
        return «l»;  //~c| They meet on a peak
    }
};`,
  time: 'O(log n)', space: 'O(1)', why: ['Each step removes half of the range.', 'Three variables.'],
  say: 'The array is not sorted, but binary search still works because of the slope. If the element after mid is larger, there must be a peak on the right. Otherwise there is a peak at mid or on its left. I keep the half that must contain a peak until one index is left.',
  brute: ['Scan until the next number is smaller', 'O(n)'],
  trap: 'Use r = mid and not mid − 1, because mid may be the peak.',
  quiz: ['nums[mid] < nums[mid + 1]. Where is a sure peak?', 'To the right of mid', 'To the left of mid', 'At mid'],
  ex: ['nums = [1,2,1,3,5,6,4]', '5'],
  tests: r`auto ok=[](vi v){ int i=Solution().findPeakElement(v), n=v.size(); return i>=0&&i<n&&(i==0||v[i]>v[i-1])&&(i==n-1||v[i]>v[i+1]); };
ck("[1,2,1,3,5,6,4]", ok({1,2,1,3,5,6,4}), true);
ck("[1,2,3,1]", ok({1,2,3,1}), true);
ck("one element", ok({1}), true);
ck("only going up", ok({1,2,3}), true);
ck("only going down", ok({3,2,1}), true);`,
},
{
  id: 56, lc: 875, slug: 'koko-eating-bananas', name: 'Koko Eating Bananas', diff: 'Medium',
  topic: 'bsearch', also: [],
  phrase: 'Binary search the speed, not the piles',
  picture: 'Koko the gorilla turns a speed dial and stops at the slowest speed that still finishes in time.',
  ask: 'Koko eats k bananas an hour, from one pile at a time. Find the smallest k that finishes all the piles within h hours.',
  steps: ['Speeds run from 1 to the largest pile', 'Test the middle speed: add up the hours', 'In time: try slower. Too late: go faster'],
  code: r`class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        int l = 1, r = «*max_element(piles.begin(), piles.end())»;  //~a| Faster than the biggest pile is pointless
        while (l < r) {
            int k = (l + r) / 2;
            long long hours = 0;
            for (int p : piles) hours += «(p + k - 1) / k»;  //~b| Division rounded up
            if («hours <= h») «r = k»;  //~c| In time, so maybe a slower speed works too
            else «l = k + 1»;  //~d| Too slow
        }
        return l;  //~e| The slowest speed that works
    }
};`,
  time: 'O(n log m)', space: 'O(1)', why: ['m is the largest pile. Each tested speed scans all n piles.', 'A few variables.'],
  say: 'I binary search on the answer. If speed k works, every faster speed works too, so there is a single border between failing and working. For a test speed I add the hours for each pile, rounded up. If it is within h, I try slower. Otherwise I go faster. The result is the smallest working speed.',
  brute: ['Try speed 1, 2, 3 and so on', 'O(n · m)'],
  trap: 'Each pile takes whole hours, so round up. The total of hours needs long long.',
  quiz: ['What are we binary searching?', 'The eating speed', 'The pile index', 'The number of hours'],
  ex: ['piles = [3,6,7,11], h = 8', '4'],
  tests: r`ck("[3,6,7,11], 8", Solution().minEatingSpeed(L(vi{3,6,7,11}),8), 4);
ck("[30,11,23,4,20], 5", Solution().minEatingSpeed(L(vi{30,11,23,4,20}),5), 30);
ck("[30,11,23,4,20], 6", Solution().minEatingSpeed(L(vi{30,11,23,4,20}),6), 23);
ck("huge pile", Solution().minEatingSpeed(L(vi{1000000000}),1000000000), 1);`,
},
{
  id: 57, lc: 17, slug: 'letter-combinations-of-a-phone-number', name: 'Letter Combinations of a Phone Number', diff: 'Medium',
  topic: 'backtrack', also: [],
  phrase: 'Pick a letter, go deeper, unpick',
  picture: 'An old phone whose keys grow branches of letters.',
  ask: 'Each digit from 2 to 9 stands for a few letters. List every word the digits can spell.',
  steps: ['All the digits used: save the word', 'Try each letter of the current digit', 'Add the letter, recurse, then remove it'],
  code: r`class Solution {
    vector<string> keys = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    vector<string> ans;
    void build(string& digits, int i, string& cur) {
        if («i == digits.size()») { «ans.push_back(cur)»; return; }  //~a| Every digit has its letter
        for (char c : «keys[digits[i] - '0']») {
            «cur.push_back(c)»;  //~b| Choose
            build(digits, «i + 1», cur);  //~c| Explore
            «cur.pop_back()»;  //~d| Un-choose
        }
    }
public:
    vector<string> letterCombinations(string digits) {
        if (digits.empty()) return {};  //~e| No digits means no words, not one empty word
        string cur;
        build(digits, 0, cur);
        return ans;
    }
};`,
  time: 'O(n · 4ⁿ)', space: 'O(n)', why: ['At most 4 letters per digit, and each word takes n to copy.', 'The recursion and the current word, apart from the output.'],
  say: 'I use backtracking. At each digit I try all its letters: I add one letter, recurse to the next digit, and then remove it to try the next one. When every digit is used, I save the word. There are at most four letters per digit, so there are up to four to the n words.',
  trap: 'An empty input must return an empty list and not a list with an empty string.',
  quiz: ['Why pop_back after the recursion?', 'To try the next letter from a clean state', 'To save memory', 'To stop the recursion'],
  ex: ['digits = "23"', '["ad","ae","af","bd","be","bf","cd","ce","cf"]'],
  tests: r`typedef vector<string> vs;
auto f=[](string d){ auto r=Solution().letterCombinations(d); sort(r.begin(),r.end()); return r; };
ck("23", f("23"), vs{"ad","ae","af","bd","be","bf","cd","ce","cf"});
ck("empty", f(""), vs{});
ck("7", f("7"), vs{"p","q","r","s"});`,
},
{
  id: 58, lc: 216, slug: 'combination-sum-iii', name: 'Combination Sum III', diff: 'Medium',
  topic: 'backtrack', also: [],
  phrase: 'Only pick bigger numbers, undo when stuck',
  picture: 'A climber on a number ladder from 1 to 9 who only steps up and climbs back when the sum breaks.',
  ask: 'Find every set of k different digits from 1 to 9 that adds up to n.',
  steps: ['Exactly k numbers and nothing left: save it', 'Try each number from start to 9', 'Choose it, recurse with bigger numbers only, then undo'],
  code: r`class Solution {
    vector<vector<int>> ans;
    vector<int> cur;
    void build(int start, int k, int left) {
        if («cur.size() == k») {
            if («left == 0») ans.push_back(cur);  //~a| Right size and right sum
            return;
        }
        for (int x = «start»; x <= 9 && «x <= left»; x++) {  //~b| Too big for the rest? Stop early
            cur.push_back(x);  //~c| Choose
            build(«x + 1», k, «left - x»);  //~d| Only bigger numbers, so no duplicates
            «cur.pop_back()»;  //~e| Undo
        }
    }
public:
    vector<vector<int>> combinationSum3(int k, int n) {
        build(1, k, n);
        return ans;
    }
};`,
  time: 'O(C(9, k) · k)', space: 'O(k)', why: ['There are at most C(9, k) sets of k digits, and saving one costs k.', 'The current set and the recursion.'],
  say: 'I use backtracking and always pick numbers in increasing order, so the same set never appears twice. I track how much of the sum is left. If I have k numbers and nothing is left, I save the set. If the next number is larger than what is left, I stop early.',
  trap: 'Recurse with x + 1 and not start + 1, or numbers repeat.',
  quiz: ['Why recurse from x + 1?', 'To avoid reuse and duplicate sets', 'To make the sum larger', 'Because 9 is the limit'],
  ex: ['k = 3, n = 9', '[[1,2,6],[1,3,5],[2,3,4]]'],
  tests: r`ck("k=3, n=7", Solution().combinationSum3(3,7), vvi{{1,2,4}});
ck("k=3, n=9", Solution().combinationSum3(3,9), vvi{{1,2,6},{1,3,5},{2,3,4}});
ck("impossible", Solution().combinationSum3(4,1), vvi{});`,
},
{
  id: 59, lc: 1137, slug: 'n-th-tribonacci-number', name: 'N-th Tribonacci Number', diff: 'Easy',
  topic: 'dp', also: [],
  phrase: 'Add the last three, slide along',
  picture: 'Three frogs on lily pads who combine their numbers to make the next pad.',
  ask: 'T0 = 0, T1 = 1, T2 = 1, and each later term is the sum of the three before it. Find Tn.',
  steps: ['Start with a = 0, b = 1, c = 1', 'Next = a + b + c', 'Slide the three values one step', 'After n steps, a holds the answer'],
  code: r`class Solution {
public:
    int tribonacci(int n) {
        int a = «0, b = 1, c = 1»;  //~a| T0, T1, T2
        while (n--) {
            int next = «a + b + c»;  //~b| The rule of the sequence
            «a = b»;  //~c| Slide the window of three
            «b = c»;
            c = «next»;
        }
        return «a»;  //~d| a moved n steps, so it is Tn
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['One addition per step.', 'Only the last three values are kept.'],
  say: 'Each term depends only on the previous three, so I do not need an array. I keep three variables, compute the next term as their sum, and slide them forward. After n slides, the first variable is the nth term.',
  brute: ['Plain recursion with three calls', 'O(3ⁿ)'],
  trap: 'n = 0 must return 0. Returning a after n slides handles it without a special case.',
  quiz: ['Why are three variables enough?', 'Each term needs only the last three', 'n is never above 3', 'The sum fits in an int'],
  ex: ['n = 4', '4'],
  tests: r`ck("n = 4", Solution().tribonacci(4), 4);
ck("n = 25", Solution().tribonacci(25), 1389537);
ck("n = 0", Solution().tribonacci(0), 0);
ck("n = 2", Solution().tribonacci(2), 1);
ck("n = 37", Solution().tribonacci(37), 2082876103);`,
},
{
  id: 60, lc: 746, slug: 'min-cost-climbing-stairs', name: 'Min Cost Climbing Stairs', diff: 'Easy',
  topic: 'dp', also: [],
  phrase: 'Pay this stair, came from the cheaper one below',
  picture: 'Toll stairs: each step charges a coin, and you arrive from the cheaper of the two steps below.',
  ask: 'Each stair has a price, and you climb 1 or 2 at a time. Start on stair 0 or 1. Find the cheapest way past the top.',
  steps: ['The first two stairs cost their own price', 'Each stair = its price + the cheaper of the two before', 'The answer is the cheaper of the last two'],
  code: r`class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        int a = «cost[0], b = cost[1]»;  //~a| Cheapest way to stand on stair 0 and stair 1
        for (int i = 2; i < cost.size(); i++) {
            int next = «cost[i] + min(a, b)»;  //~b| Pay here, and arrive from the cheaper side
            «a = b»;  //~c| Slide up one stair
            b = «next»;
        }
        return «min(a, b)»;  //~d| The top is reached from either of the last two
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['One step of work per stair.', 'Only the last two costs are kept.'],
  say: 'The cheapest cost to stand on stair i is its own price plus the cheaper of the two stairs before it. That needs only two variables. The top is one step beyond the last stair, so the answer is the minimum of the last two costs.',
  brute: ['Recursion that tries 1 and 2 steps each time', 'O(2ⁿ)'],
  trap: 'The top is past the last stair, so return min(a, b) and not just b.',
  quiz: ['Why return the minimum of the last two?', 'The top can be reached from either one', 'The last stair is free', 'To handle ties'],
  ex: ['cost = [10,15,20]', '15'],
  tests: r`ck("[10,15,20]", Solution().minCostClimbingStairs(L(vi{10,15,20})), 15);
ck("ten stairs", Solution().minCostClimbingStairs(L(vi{1,100,1,1,1,100,1,1,100,1})), 6);
ck("two stairs", Solution().minCostClimbingStairs(L(vi{5,3})), 3);`,
},
{
  id: 61, lc: 198, slug: 'house-robber', name: 'House Robber', diff: 'Medium',
  topic: 'dp', also: [],
  phrase: 'Rob this and skip the last, or skip this',
  picture: 'A sneaky raccoon on a street, choosing between this house and the one before it.',
  ask: 'Neighbouring houses share an alarm. Collect the most money without robbing two houses in a row.',
  steps: ['Rob: this house + the best up to two houses ago', 'Skip: the best up to the previous house', 'Keep the larger, then slide'],
  code: r`class Solution {
public:
    int rob(vector<int>& nums) {
        int twoAgo = 0, oneAgo = 0;  //~a| Best totals so far, before any house
        for (int money : nums) {
            int best = max(«twoAgo + money», «oneAgo»);  //~b| Rob it, or skip it
            twoAgo = «oneAgo»;  //~c| Slide to the next house
            oneAgo = «best»;
        }
        return «oneAgo»;  //~d| Best total for the whole street
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['One decision per house.', 'Only the last two totals are kept.'],
  say: 'At each house I have two choices. If I rob it, I add its money to the best total up to two houses ago. If I skip it, I keep the best total up to the previous house. I take the larger of the two. Only the last two totals matter, so the space is constant.',
  brute: ['Try rob or skip for every house', 'O(2ⁿ)'],
  trap: 'Taking every second house is not always best. In [2,1,1,2] you skip two houses in a row.',
  quiz: ['You rob this house. Which total do you add to?', 'The best up to two houses ago', 'The best up to the previous house', 'The sum of all houses'],
  ex: ['nums = [2,7,9,3,1]', '12'],
  tests: r`ck("[2,7,9,3,1]", Solution().rob(L(vi{2,7,9,3,1})), 12);
ck("[1,2,3,1]", Solution().rob(L(vi{1,2,3,1})), 4);
ck("[2,1,1,2]", Solution().rob(L(vi{2,1,1,2})), 4);
ck("one house", Solution().rob(L(vi{5})), 5);`,
},
{
  id: 62, lc: 790, slug: 'domino-and-tromino-tiling', name: 'Domino and Tromino Tiling', diff: 'Medium',
  topic: 'dp', also: [],
  phrase: 'Double the last, add the one three back',
  picture: 'A bathroom floor two tiles tall, filled with straight and L-shaped tiles.',
  ask: 'Count the ways to fill a 2 × n board with dominoes and L-shaped trominoes, modulo 10⁹ + 7.',
  steps: ['Know the first answers: 1, 1, 2 for n = 0, 1, 2', 'New = 2 × last + the one three back', 'Take the modulo at each step'],
  code: r`class Solution {
public:
    int numTilings(int n) {
        long long MOD = 1e9 + 7;
        vector<long long> dp(n + 3);
        dp[0] = «1»;  //~a| One way to fill nothing: do nothing
        dp[1] = 1;
        dp[2] = «2»;
        for (int i = 3; i <= n; i++)
            dp[i] = («2 * dp[i - 1] + dp[i - 3]») % «MOD»;  //~b| The whole recurrence in one line
        return «dp[n]»;  //~c| Ways for the full board
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['One formula per width.', 'The dp array. Three variables would also do.'],
  say: 'Let dp of n be the number of tilings. The last part can be one vertical domino, two horizontal ones, or a longer block closed by two trominoes, which can be mirrored. That gives dp[n] = dp[n−1] + dp[n−2] + 2 times all the earlier ones. Subtracting the same formula for n−1 leaves dp[n] = 2·dp[n−1] + dp[n−3].',
  trap: 'Use long long before the modulo. The dp array has n + 3 cells, so dp[2] exists even for n = 1.',
  quiz: ['dp[1..3] = 1, 2, 5. What is dp[4]?', '11', '10', '7'],
  ex: ['n = 3', '5'],
  tests: r`ck("n = 3", Solution().numTilings(3), 5);
ck("n = 1", Solution().numTilings(1), 1);
ck("n = 4", Solution().numTilings(4), 11);
ck("n = 1000", Solution().numTilings(1000), 979232805);`,
},
{
  id: 63, lc: 62, slug: 'unique-paths', name: 'Unique Paths', diff: 'Medium',
  topic: 'dp', also: [],
  phrase: 'From above + from the left',
  picture: 'A robot on a chessboard. Each square adds up the ways from above and from the left.',
  ask: 'A robot moves only right or down. Count its paths from the top left to the bottom right of an m × n grid.',
  steps: ['The first row and first column have one path each', 'Each other cell = the cell above + the cell on the left', 'The bottom right corner is the answer'],
  code: r`class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<vector<int>> dp(m, vector<int>(n, «1»));  //~a| Edges have one path: straight ahead
        for (int r = «1»; r < m; r++)
            for (int c = 1; c < n; c++)
                dp[r][c] = «dp[r - 1][c]» + «dp[r][c - 1]»;  //~b| From above plus from the left
        return «dp[m - 1][n - 1]»;  //~c| Paths to the finish
    }
};`,
  time: 'O(m · n)', space: 'O(m · n)', why: ['Each cell is filled once.', 'The full table. One row would also be enough.'],
  say: 'The robot can enter a cell only from above or from the left, so the number of paths to it is the sum of those two cells. The first row and column have exactly one path. I fill the table row by row, and the last cell is the answer. It can be reduced to one row of memory.',
  brute: ['Recursion that tries right and down', 'O(2^(m + n))'],
  trap: 'Fill the first row and column with 1 before the loops, which must start at 1.',
  quiz: ['How many paths reach any cell of the first row?', '1', '0', 'Its column number'],
  ex: ['m = 3, n = 7', '28'],
  tests: r`ck("3 x 7", Solution().uniquePaths(3,7), 28);
ck("3 x 2", Solution().uniquePaths(3,2), 3);
ck("1 x 1", Solution().uniquePaths(1,1), 1);
ck("23 x 12", Solution().uniquePaths(23,12), 193536720);`,
},
{
  id: 64, lc: 1143, slug: 'longest-common-subsequence', name: 'Longest Common Subsequence', diff: 'Medium',
  topic: 'dp', also: ['Arrays and Strings'],
  phrase: 'Match: diagonal + 1. No match: best neighbour',
  picture: 'Two words on the sides of a chessboard. Matching letters let you jump diagonally.',
  ask: 'Find the length of the longest sequence of letters that appears in both words in the same order.',
  steps: ['Make a table with an extra empty row and column', 'Letters match: diagonal + 1', 'No match: the larger of above and left', 'The last cell is the answer'],
  code: r`class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        int m = text1.size(), n = text2.size();
        vector<vector<int>> dp(«m + 1», vector<int>(n + 1, 0));  //~a| Row 0 and column 0 mean an empty word
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                if («text1[i - 1] == text2[j - 1]»)
                    dp[i][j] = «dp[i - 1][j - 1] + 1»;  //~b| Use this letter in both words
                else
                    dp[i][j] = max(«dp[i - 1][j]», «dp[i][j - 1]»);  //~c| Drop one letter from either word
        return dp[m][n];  //~d| Both words in full
    }
};`,
  time: 'O(m · n)', space: 'O(m · n)', why: ['Each pair of positions is computed once.', 'The full table. Two rows would also be enough.'],
  say: 'dp[i][j] is the answer for the first i letters of one word and the first j letters of the other. If the current letters match, I extend the diagonal value by one. If not, I drop one letter from either word and take the larger result. The last cell holds the answer.',
  brute: ['Try every subsequence of the first word', 'O(2ᵐ · n)'],
  trap: 'The table is one larger than the words, so letter i is text1[i − 1].',
  quiz: ['The letters match. What is dp[i][j]?', 'dp[i−1][j−1] + 1', 'dp[i−1][j] + 1', 'max(above, left)'],
  ex: ['text1 = "abcde", text2 = "ace"', '3'],
  tests: r`ck("abcde, ace", Solution().longestCommonSubsequence("abcde","ace"), 3);
ck("abc, abc", Solution().longestCommonSubsequence("abc","abc"), 3);
ck("abc, def", Solution().longestCommonSubsequence("abc","def"), 0);
ck("aa, a", Solution().longestCommonSubsequence("aa","a"), 1);`,
},
{
  id: 65, lc: 714, slug: 'best-time-to-buy-and-sell-stock-with-transaction-fee', name: 'Best Time to Buy and Sell Stock with Transaction Fee', diff: 'Medium',
  topic: 'dp', also: ['Greedy'],
  phrase: 'Two moods: holding a share or holding cash',
  picture: 'A trader with two pockets, one for the share and one for cash, who moves between them when it pays.',
  ask: 'Trade as often as you like, one share at a time, paying a fee per sale. Find the largest profit.',
  steps: ['cash = best money while owning nothing', 'hold = best money while owning a share', 'Each day: sell from hold, or buy from cash, if it is better'],
  code: r`class Solution {
public:
    int maxProfit(vector<int>& prices, int fee) {
        int cash = 0, hold = «-prices[0]»;  //~a| Day 0: do nothing, or buy
        for (int p : prices) {
            cash = max(cash, «hold + p - fee»);  //~b| Stay out, or sell today
            hold = max(hold, «cash - p»);  //~c| Keep the share, or buy today
        }
        return «cash»;  //~d| Ending without a share is always best
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Two updates per day.', 'Two variables.'],
  say: 'I track two states. Cash is the best profit when I own nothing, and hold is the best when I own a share. Each day I can sell, which moves hold plus price minus fee into cash, or buy, which moves cash minus price into hold. The final answer is cash.',
  brute: ['Try buy, sell or wait on every day', 'O(2ⁿ)'],
  trap: 'Pay the fee once per trade. Here it is paid only when selling.',
  quiz: ['Which state is the answer?', 'cash', 'hold', 'cash + hold'],
  ex: ['prices = [1,3,2,8,4,9], fee = 2', '8'],
  tests: r`ck("[1,3,2,8,4,9], 2", Solution().maxProfit(L(vi{1,3,2,8,4,9}),2), 8);
ck("[1,3,7,5,10,3], 3", Solution().maxProfit(L(vi{1,3,7,5,10,3}),3), 6);
ck("falling prices", Solution().maxProfit(L(vi{9,8,7}),1), 0);`,
},
{
  id: 66, lc: 72, slug: 'edit-distance', name: 'Edit Distance', diff: 'Medium',
  topic: 'dp', also: ['Arrays and Strings'],
  phrase: 'Same letter: free. Else 1 + cheapest of three',
  picture: 'An editor with three tools on the desk: eraser, pencil and swap stamp.',
  ask: 'Find the fewest inserts, deletes and replacements that turn word1 into word2.',
  steps: ['Turning into or from an empty word costs its length', 'Same letters: copy the diagonal for free', 'Otherwise 1 + the smallest of replace, delete, insert'],
  code: r`class Solution {
public:
    int minDistance(string word1, string word2) {
        int m = word1.size(), n = word2.size();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1));
        for (int i = 0; i <= m; i++) dp[i][0] = «i»;  //~a| Delete every letter
        for (int j = 0; j <= n; j++) dp[0][j] = «j»;  //~b| Insert every letter
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                if (word1[i - 1] == word2[j - 1])
                    dp[i][j] = «dp[i - 1][j - 1]»;  //~c| Same letter, nothing to pay
                else
                    dp[i][j] = «1» + min({«dp[i - 1][j - 1]», dp[i - 1][j], «dp[i][j - 1]»});  //~d| Replace, delete, insert
        return dp[m][n];  //~e| Both words in full
    }
};`,
  time: 'O(m · n)', space: 'O(m · n)', why: ['Each pair of positions is computed once.', 'The full table. Two rows would also be enough.'],
  say: 'dp[i][j] is the cost to turn the first i letters of word1 into the first j letters of word2. If the letters match, I copy the diagonal at no cost. Otherwise I pay one plus the cheapest of replace, which is the diagonal, delete, which is above, and insert, which is on the left.',
  brute: ['Recursion with three choices at each mismatch', 'O(3^(m + n))'],
  trap: 'Fill the first row and column first. Turning "abc" into "" costs 3, not 0.',
  quiz: ['Which cell means "replace"?', 'The diagonal', 'The one above', 'The one on the left'],
  ex: ['word1 = "horse", word2 = "ros"', '3'],
  tests: r`ck("horse, ros", Solution().minDistance("horse","ros"), 3);
ck("intention, execution", Solution().minDistance("intention","execution"), 5);
ck("empty, abc", Solution().minDistance("","abc"), 3);
ck("both empty", Solution().minDistance("",""), 0);`,
},
{
  id: 67, lc: 338, slug: 'counting-bits', name: 'Counting Bits', diff: 'Easy',
  topic: 'bits', also: ['Dynamic Programming'],
  phrase: 'Half of me, plus my last bit',
  picture: 'A row of light switches: copy the switches of your half, then add your own last one.',
  ask: 'For every number from 0 to n, count the 1s in its binary form.',
  steps: ['0 has no 1s', 'i / 2 has the same bits as i, without the last one', 'Answer for i = answer for i / 2 + the last bit'],
  code: r`class Solution {
public:
    vector<int> countBits(int n) {
        vector<int> ans(«n + 1»);  //~a| ans[0] is already 0
        for (int i = «1»; i <= n; i++)
            ans[i] = «ans[i / 2]» + «i % 2»;  //~b| Drop the last bit, then add it back if it was 1
        return ans;  //~c| One count for each number
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Constant work per number.', 'Nothing beyond the output array.'],
  say: 'Dividing by two removes the last binary digit. So the number of ones in i is the number of ones in i over two, which I already know, plus one if i is odd. That gives a one-line dynamic programme in linear time.',
  brute: ['Count the bits of each number one by one', 'O(n log n)'],
  trap: 'The answer includes 0, so the array has n + 1 entries.',
  quiz: ['ans[6] = 2. What is ans[13]?', '3', '2', '4'],
  ex: ['n = 5', '[0,1,1,2,1,2]'],
  tests: r`ck("n = 5", Solution().countBits(5), vi{0,1,1,2,1,2});
ck("n = 2", Solution().countBits(2), vi{0,1,1});
ck("n = 0", Solution().countBits(0), vi{0});`,
},
{
  id: 68, lc: 136, slug: 'single-number', name: 'Single Number', diff: 'Easy',
  topic: 'bits', also: [],
  phrase: 'XOR: twins cancel, the lonely one stays',
  picture: 'Socks in a drawer: each pair vanishes, and one lonely sock is left.',
  ask: 'Every number appears twice except one. Find it with constant memory.',
  steps: ['Start with 0', 'XOR every number into the result', 'Pairs become 0, so the single number remains'],
  code: r`class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int ans = «0»;  //~a| 0 changes nothing under XOR
        for (int x : nums) «ans ^= x»;  //~b| The second copy cancels the first
        return «ans»;  //~c| Only the lonely number is left
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['One XOR per number.', 'One variable.'],
  say: 'XOR of a number with itself is zero, and XOR with zero changes nothing. The order does not matter either. So if I XOR all the numbers, each pair cancels out and only the single number remains. That is linear time and constant space.',
  brute: ['Count with a hash map', 'O(n) time, O(n) space'],
  trap: 'This works only because the others appear exactly twice.',
  quiz: ['What is x ^ x?', '0', 'x', '1'],
  ex: ['nums = [4,1,2,1,2]', '4'],
  tests: r`ck("[4,1,2,1,2]", Solution().singleNumber(L(vi{4,1,2,1,2})), 4);
ck("[2,2,1]", Solution().singleNumber(L(vi{2,2,1})), 1);
ck("negative", Solution().singleNumber(L(vi{-7})), -7);`,
},
{
  id: 69, lc: 1318, slug: 'minimum-flips-to-make-a-or-b-equal-to-c', name: 'Minimum Flips to Make a OR b Equal to c', diff: 'Medium',
  topic: 'bits', also: [],
  phrase: 'Need 1: flip one. Need 0: flip every 1',
  picture: 'Two light switches for one lamp. Lamp on needs one switch. Lamp off needs both down.',
  ask: 'Flip single bits of a and b until a OR b equals c. Find the fewest flips.',
  steps: ['Look at the last bit of a, b and c', 'c is 1: one flip if both bits are 0', 'c is 0: flip each bit that is 1', 'Shift all three to the right'],
  code: r`class Solution {
public:
    int minFlips(int a, int b, int c) {
        int flips = 0;
        while («a || b || c») {
            int x = «a & 1», y = b & 1, z = c & 1;  //~a| The last bit of each number
            if (z == 1) flips += «(x == 0 && y == 0)»;  //~b| Turning on one switch is enough
            else flips += «x + y»;  //~c| Every switch must be off
            «a >>= 1»; b >>= 1; c >>= 1;  //~d| Move to the next bit
        }
        return flips;
    }
};`,
  time: 'O(log max)', space: 'O(1)', why: ['At most 30 bits, one step each.', 'A few variables.'],
  say: 'Each bit position is independent, so I go bit by bit. If the target bit is one, I need at least one of the two bits set, so I flip once only if both are zero. If the target bit is zero, both must be zero, so I add the number of ones. Then I shift all three numbers.',
  trap: 'When c has 0 and both bits are 1, it costs two flips.',
  quiz: ['Bits a = 1, b = 1, c = 0. How many flips?', '2', '1', '0'],
  ex: ['a = 2, b = 6, c = 5', '3'],
  tests: r`ck("2, 6, 5", Solution().minFlips(2,6,5), 3);
ck("4, 2, 7", Solution().minFlips(4,2,7), 1);
ck("1, 2, 3", Solution().minFlips(1,2,3), 0);`,
},
{
  id: 70, lc: 208, slug: 'implement-trie-prefix-tree', name: 'Implement Trie (Prefix Tree)', diff: 'Medium',
  topic: 'trie', also: [],
  phrase: 'One letter, one step. A flag marks the end',
  picture: 'A tree that grows letters on its branches, with a flag planted wherever a word ends.',
  ask: 'Build a structure that inserts words, checks for a whole word, and checks for a prefix.',
  steps: ['Each node has 26 children and an end flag', 'Insert: walk the letters and create missing nodes', 'Search: walk the letters and check the flag', 'Prefix: walking to the end is enough'],
  code: r`class Trie {
    struct Node {
        Node* next[26] = {};  //~a| One slot for each letter, all empty at first
        bool end = false;
    };
    Node* root = new Node();

    Node* walk(string& s) {
        Node* cur = root;
        for (char c : s) {
            «cur = cur->next[c - 'a']»;  //~b| Follow the letter
            if («!cur») return nullptr;  //~c| The path stops here
        }
        return cur;
    }
public:
    Trie() {}

    void insert(string word) {
        Node* cur = root;
        for (char c : word) {
            if (!cur->next[c - 'a']) «cur->next[c - 'a'] = new Node()»;  //~d| Grow a new branch
            cur = cur->next[c - 'a'];
        }
        «cur->end = true»;  //~e| A whole word ends here
    }

    bool search(string word) {
        Node* node = walk(word);
        return «node && node->end»;  //~f| The path exists and is a full word
    }

    bool startsWith(string prefix) {
        return «walk(prefix) != nullptr»;  //~g| The path exists
    }
};`,
  time: 'O(L)', space: 'O(total letters)', why: ['L is the word length, with one step per letter.', 'At most one new node, with 26 slots, for each inserted letter.'],
  say: 'A trie stores words as paths of letters from the root. Each node has 26 child pointers and a flag for the end of a word. Insert walks the letters and creates missing nodes, then sets the flag. Search walks the same path and checks the flag. startsWith only needs the path to exist.',
  trap: 'After inserting "apple", search("app") is false but startsWith("app") is true. The flag makes the difference.',
  quiz: ['How do search and startsWith differ?', 'search also checks the end flag', 'startsWith is slower', 'search creates nodes'],
  ex: ['insert apple, search apple, search app, startsWith app, insert app, search app', '[true,false,true,true]'],
  tests: r`Trie t; vb got;
t.insert("apple");
got.push_back(t.search("apple"));
got.push_back(t.search("app"));
got.push_back(t.startsWith("app"));
t.insert("app");
got.push_back(t.search("app"));
ck("LeetCode example", got, vb{1,0,1,1});
ck("missing prefix", t.startsWith("b"), false);`,
},
{
  id: 71, lc: 1268, slug: 'search-suggestions-system', name: 'Search Suggestions System', diff: 'Medium',
  topic: 'trie', also: ['Binary Search'],
  phrase: 'Sort the shelf, jump to the prefix, take three',
  picture: 'A search box that drops down three suggestions after each letter you type.',
  ask: 'After each typed letter, suggest up to three products with that prefix, in alphabetical order.',
  steps: ['Sort the products', 'Add one letter to the prefix', 'Binary search for the first product not smaller than the prefix', 'Take up to three that start with the prefix'],
  code: r`class Solution {
public:
    vector<vector<string>> suggestedProducts(vector<string>& products, string searchWord) {
        «sort(products.begin(), products.end())»;  //~a| Words with the same prefix now sit together
        vector<vector<string>> ans;
        string prefix;
        for (char c : searchWord) {
            «prefix += c»;  //~b| The user types one more letter
            int i = «lower_bound(products.begin(), products.end(), prefix)» - products.begin();  //~c| The first possible match
            vector<string> found;
            for (int j = i; j < products.size() && «j < i + 3»; j++)
                if («products[j].substr(0, prefix.size()) == prefix»)  //~d| Does it really start with the prefix?
                    found.push_back(products[j]);
            ans.push_back(found);  //~e| Up to three suggestions
        }
        return ans;
    }
};`,
  time: 'O(n log n + m log n)', space: 'O(1)', why: ['Comparisons of n products for the sort, then one binary search for each of the m letters. Each comparison may read a whole word.', 'Apart from the output and the prefix.'],
  say: 'I sort the products so that words with the same prefix are next to each other in the right order. For each typed letter I extend the prefix and use lower_bound to find the first word that is not smaller. Then I check the next three words. A trie that stores the top three words per node also works.',
  brute: ['Scan all the products for each typed letter', 'O(n · m²)'],
  trap: 'lower_bound can point at a word without the prefix, so always check it.',
  quiz: ['Why does checking only three words work?', 'Sorted order puts the best matches first', 'There are only three products', 'The prefix has three letters'],
  ex: ['products = [mobile, mouse, moneypot, monitor, mousepad], searchWord = "mouse"', '3 + 3 + 2 + 2 + 2 suggestions'],
  tests: r`typedef vector<vector<string>> vvs;
ck("mouse", Solution().suggestedProducts(L(vector<string>{"mobile","mouse","moneypot","monitor","mousepad"}),"mouse"), vvs{{"mobile","moneypot","monitor"},{"mobile","moneypot","monitor"},{"mouse","mousepad"},{"mouse","mousepad"},{"mouse","mousepad"}});
ck("havana", Solution().suggestedProducts(L(vector<string>{"havana"}),"hx"), vvs{{"havana"},{}});`,
},
{
  id: 72, lc: 435, slug: 'non-overlapping-intervals', name: 'Non-overlapping Intervals', diff: 'Medium',
  topic: 'intervals', also: ['Greedy'],
  phrase: 'Keep whoever finishes first',
  picture: 'A meeting room manager who always keeps the meeting that ends earliest.',
  ask: 'Remove the fewest intervals so that none of the others overlap. Touching ends are fine.',
  steps: ['Sort by end time', 'Starts after the last kept end: keep it', 'Otherwise it overlaps: remove it'],
  code: r`class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end(),
             [](auto& a, auto& b) { return «a[1] < b[1]»; });  //~a| The earliest finisher comes first
        int removed = 0, end = «INT_MIN»;
        for (auto& x : intervals) {
            if («x[0] >= end») «end = x[1]»;  //~b| Fits after the last one: keep it
            else «removed++»;  //~c| Overlaps: this one goes
        }
        return removed;
    }
};`,
  time: 'O(n log n)', space: 'O(1)', why: ['Sorting dominates. The scan is linear.', 'Two variables, ignoring the stack used by the sort.'],
  say: 'I sort the intervals by end time and keep as many as possible. The interval that ends first leaves the most room for the rest, so keeping it is always safe. If the next interval starts at or after the last kept end, I keep it. Otherwise I remove it and count it.',
  brute: ['Try every subset of intervals', 'O(2ⁿ)'],
  trap: 'Sort by end and not by start. [1,2] and [2,3] do not overlap, so use >=.',
  quiz: ['Why sort by the end?', 'An early finish leaves the most room', 'It makes the starts sorted too', 'Long intervals come first'],
  ex: ['intervals = [[1,2],[2,3],[3,4],[1,3]]', '1'],
  tests: r`ck("one removal", Solution().eraseOverlapIntervals(L(vvi{{1,2},{2,3},{3,4},{1,3}})), 1);
ck("all the same", Solution().eraseOverlapIntervals(L(vvi{{1,2},{1,2},{1,2}})), 2);
ck("already fine", Solution().eraseOverlapIntervals(L(vvi{{1,2},{2,3}})), 0);
ck("long one first", Solution().eraseOverlapIntervals(L(vvi{{1,100},{11,22},{1,11},{2,12}})), 2);`,
},
{
  id: 73, lc: 452, slug: 'minimum-number-of-arrows-to-burst-balloons', name: 'Minimum Number of Arrows to Burst Balloons', diff: 'Medium',
  topic: 'intervals', also: ['Greedy'],
  phrase: 'Shoot at the first right edge',
  picture: 'An archer who aims at the right edge of the first balloon and pops everything on that line.',
  ask: 'Balloons cover ranges on a line. An arrow at x bursts every balloon that covers x. Find the fewest arrows.',
  steps: ['Sort the balloons by right edge', 'Shoot at the right edge of the first unburst balloon', 'Skip the balloons it hits. The next miss needs a new arrow'],
  code: r`class Solution {
public:
    int findMinArrowShots(vector<vector<int>>& points) {
        sort(points.begin(), points.end(),
             [](auto& a, auto& b) { return «a[1] < b[1]»; });  //~a| The earliest right edge comes first
        int arrows = «1», pos = «points[0][1]»;  //~b| First arrow, as far right as this balloon allows
        for (auto& p : points)
            if («p[0] > pos») {  //~c| This balloon starts after the arrow: missed
                «arrows++»;
                «pos = p[1]»;  //~d| Aim at its right edge
            }
        return arrows;
    }
};`,
  time: 'O(n log n)', space: 'O(1)', why: ['Sorting dominates. The scan is linear.', 'Two variables, ignoring the stack used by the sort.'],
  say: 'I sort the balloons by their right edge. The first balloon must be hit, and shooting at its right edge reaches as many others as possible. I skip every balloon that starts at or before that point. The next one that starts later needs a new arrow at its own right edge.',
  trap: 'Touching counts as a hit here, so a new arrow is needed only when p[0] > pos. Never compare with a[1] − b[1], because it can overflow.',
  quiz: ['Where do we aim the arrow?', 'At the right edge of the first unburst balloon', 'At its centre', 'At its left edge'],
  ex: ['points = [[10,16],[2,8],[1,6],[7,12]]', '2'],
  tests: r`ck("two arrows", Solution().findMinArrowShots(L(vvi{{10,16},{2,8},{1,6},{7,12}})), 2);
ck("all apart", Solution().findMinArrowShots(L(vvi{{1,2},{3,4},{5,6},{7,8}})), 4);
ck("touching", Solution().findMinArrowShots(L(vvi{{1,2},{2,3},{3,4},{4,5}})), 2);
ck("extreme values", Solution().findMinArrowShots(L(vvi{{-2147483648,2147483647}})), 1);`,
},
{
  id: 74, lc: 739, slug: 'daily-temperatures', name: 'Daily Temperatures', diff: 'Medium',
  topic: 'mono', also: ['Stack and Queue'],
  phrase: 'Cold days wait in the stack for a warmer day',
  picture: 'Shivering days in a stack. A sunny day arrives and frees everyone colder than itself.',
  ask: 'For each day, find how many days you wait for a warmer one. Use 0 if there is none.',
  steps: ['Keep a stack of days still waiting', 'Today is warmer than the top: pop it, wait = today − that day', 'Then push today'],
  code: r`class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        vector<int> ans(temperatures.size(), «0»);  //~a| 0 stays for days that never get warmer
        stack<int> st;  // days still waiting
        for (int i = 0; i < temperatures.size(); i++) {
            while (!st.empty() && «temperatures[st.top()] < temperatures[i]») {
                ans[st.top()] = «i - st.top()»;  //~b| Their warmer day is today
                «st.pop()»;  //~c| No longer waiting
            }
            «st.push(i)»;  //~d| Today starts waiting
        }
        return ans;
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['Each day is pushed once and popped at most once.', 'The stack can hold every day when it only gets colder.'],
  say: 'I keep a stack with the indices of days that have not found a warmer day yet. Their temperatures never increase from bottom to top. When a warmer day comes, I pop every colder day, and the answer is the difference of the indices. Each index is pushed and popped once, so it is linear.',
  brute: ['For each day, scan forward for a warmer one', 'O(n²)'],
  trap: 'Store indices and not temperatures, because the answer is a distance.',
  quiz: ['What does the stack hold?', 'Days waiting for a warmer day', 'The warmest days', 'The final answers'],
  ex: ['temperatures = [73,74,75,71,69,72,76,73]', '[1,1,4,2,1,1,0,0]'],
  tests: r`ck("8 days", Solution().dailyTemperatures(L(vi{73,74,75,71,69,72,76,73})), vi{1,1,4,2,1,1,0,0});
ck("rising", Solution().dailyTemperatures(L(vi{30,40,50,60})), vi{1,1,1,0});
ck("equal days", Solution().dailyTemperatures(L(vi{30,30,31})), vi{2,1,0});`,
},
{
  id: 75, lc: 901, slug: 'online-stock-span', name: 'Online Stock Span', diff: 'Medium',
  topic: 'mono', also: ['Stack and Queue'],
  phrase: 'Swallow smaller days and their spans',
  picture: 'A big fish price that eats smaller fish, together with everything they had already eaten.',
  ask: 'For each new price, count the days in a row, ending today, with a price no higher than today.',
  steps: ['Start with span 1 for today', 'Pop prices that are not higher and add their spans', 'Push today with its total span'],
  code: r`class StockSpanner {
    stack<pair<int, int>> st;  // price, span
public:
    StockSpanner() {}

    int next(int price) {
        int span = «1»;  //~a| Today always counts
        while (!st.empty() && «st.top().first <= price») {
            «span += st.top().second»;  //~b| Take over all the days it had covered
            «st.pop()»;  //~c| A smaller price can never block again
        }
        «st.push({price, span})»;  //~d| Wait for a bigger price
        return span;
    }
};`,
  time: 'O(1) amortized', space: 'O(n)', why: ['Each price is pushed once and popped at most once.', 'The stack can hold every price when they only fall.'],
  say: 'I keep a stack of pairs: the price and its span. When a new price comes, I pop every price that is not higher and add its span to mine, because all of those days are covered too. Then I push the new pair. Each price is pushed and popped once, so it is constant time on average.',
  brute: ['Walk back through the old prices each time', 'O(n) per call'],
  trap: 'Equal prices count, so pop with <=.',
  quiz: ['Why add the popped span and not 1?', 'It already stands for several days', 'To avoid overflow', 'Because spans are sorted'],
  ex: ['prices = 100, 80, 60, 70, 60, 75, 85', '[1,1,1,2,1,4,6]'],
  tests: r`StockSpanner s; vi got;
for (int p : {100,80,60,70,60,75,85}) got.push_back(s.next(p));
ck("7 prices", got, vi{1,1,1,2,1,4,6});
StockSpanner q; vi g2;
for (int p : {5,5,5}) g2.push_back(q.next(p));
ck("equal prices", g2, vi{1,2,3});`,
},
]
