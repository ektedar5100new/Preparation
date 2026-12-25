import type { Problem } from '../data/types.ts'
import type { Topic } from '../data/topics.ts'
const r = String.raw

/** A sorting algorithm uses the same card as a question, plus the facts people compare sorts by. */
export interface Sort extends Problem {
  best: string
  worst: string
  stable: boolean
  inPlace: boolean
  use: string
  demo: number[]
  link?: [number, string, string] // LeetCode number, slug, and how it relates
}

export const families: Topic[] = [
  { id: 'sx', name: 'Exchange Sorts', color: 'purple', clue: 'Swap pairs that are in the wrong order' },
  { id: 'si', name: 'Insertion and Selection', color: 'blue', clue: 'Grow a sorted part one item at a time' },
  { id: 'sd', name: 'Divide and Conquer', color: 'orange', clue: 'Split the work, sort the parts, put them together' },
  { id: 'sc', name: 'Sorts Without Comparing', color: 'green', clue: 'Use the value itself as an address' },
  { id: 'sh', name: 'Hybrid Sorts', color: 'pink', clue: 'Switch to the best tool for each size' },
]

const vi = (a: number[]) => `vi{${a.join(',')}}`
const js = (a: number[]) => JSON.stringify(a)
const up = (a: number[]) => [...a].sort((x, y) => x - y)
const many = Array.from({ length: 40 }, (_, i) => (i * 37 + 11) % 97)
/** The card's example comes first, then the edge cases every sort should survive. */
const io = (demo: number[], extra: number[][] = [[], [7], [2, 1], [3, 3, 1, 3, 1], [1, 2, 3, 4, 5], [6, 5, 4, 3, 2, 1], many]) => ({
  demo,
  ex: [`nums = ${js(demo)}`, js(up(demo))] as [string, string],
  tests: [demo, ...extra].map(a => `ck("${a.length > 12 ? `${a.length} numbers` : js(a)}", Solution().sortArray(L(${vi(a)})), ${vi(up(a))});`).join('\n'),
})
const negatives = [[], [7], [2, 1], [3, 3, 1, 3, 1], [-5, 4, 0, -1, 4], [6, 5, 4, 3, 2, 1], many]
const fits: Sort['link'] = [912, 'sort-an-array', 'Practise it on']

export const sorts: Sort[] = [
{
  id: 201, lc: 0, slug: 'bubble-sort', name: 'Bubble Sort', diff: 'Easy', topic: 'sx', also: [],
  phrase: 'Big bubbles float to the end',
  picture: 'Bubbles in a glass: in every round the biggest one rises to the top.',
  ask: 'Sort the numbers by comparing neighbours only. After each walk, the largest remaining number has reached its place.',
  steps: ['Walk from the left and compare neighbours', 'Left is bigger: swap the two', 'The biggest is now last, so shorten the walk', 'No swap in a whole walk: it is sorted, stop'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int n = nums.size();
        for (int end = n - 1; end > 0; end--) {  //~a| Everything after end is already in its final place
            bool swapped = false;
            for (int i = 0; «i < end»; i++) {
                if («nums[i] > nums[i + 1]») {  //~b| Strictly bigger, so equal numbers keep their order
                    swap(nums[i], nums[i + 1]);  //~c| The bigger one moves one place to the right
                    swapped = true;
                }
            }
            if («!swapped») break;  //~d| A quiet walk proves the array is sorted
        }
        return nums;
    }
};`,
  time: 'O(n²)', best: 'O(n)', worst: 'O(n²)', space: 'O(1)', stable: true, inPlace: true, use: 'Teaching, or a list that is almost sorted',
  why: ['Up to n walks, and each walk compares up to n neighbours.', 'Only swaps inside the array.'],
  say: 'I walk through the array and swap neighbours that are in the wrong order. After the first walk the largest element is at the end, so the next walk can be one shorter. If a walk makes no swap, the array is sorted and I stop. That makes the best case linear, but the average and worst cases are quadratic.',
  trap: 'Without the swapped flag, a sorted array still costs O(n²).',
  quiz: ['What is certain after the first full walk?', 'The largest number is at the end', 'The smallest number is at the front', 'The first half is sorted'],
  ...io([5, 2, 4, 1, 3, 6]),
},
{
  id: 202, lc: 0, slug: 'selection-sort', name: 'Selection Sort', diff: 'Easy', topic: 'si', also: [],
  phrase: 'Find the smallest, put it in front',
  picture: 'Picking teams: look at everyone left, call the shortest, and send them to the line.',
  ask: 'Sort the numbers by repeatedly choosing the smallest one that is left and moving it to the front.',
  steps: ['Assume the first unsorted number is the smallest', 'Scan the rest and remember anything smaller', 'Swap the smallest to the front', 'Move the border one step right'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int n = nums.size();
        for (int i = 0; i < n - 1; i++) {
            int best = «i»;  //~a| best is an index, not a value
            for (int j = «i + 1»; j < n; j++)
                if («nums[j] < nums[best]») best = j;  //~b| Remember where the smallest one is
            swap(«nums[i], nums[best]»);  //~c| One swap per round, never more
        }  //~d| Everything up to i is final now
        return nums;
    }
};`,
  time: 'O(n²)', best: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: false, inPlace: true, use: 'When writing to memory is expensive: it makes at most n − 1 swaps',
  why: ['Each round scans everything that is left: n + (n − 1) + … comparisons.', 'One index and swaps in place.'],
  say: 'I split the array into a sorted front and an unsorted rest. In each round I scan the rest for its minimum and swap it to the border. It always does about n squared over two comparisons, even on sorted input, but it makes at most n minus one swaps. The long swap can jump over equal elements, so it is not stable.',
  trap: 'It does not get faster on sorted input, because it still has to scan to be sure.',
  quiz: ['What is selection sort good at?', 'Making very few swaps', 'Finishing early on sorted input', 'Keeping equal items in order'],
  ...io([5, 3, 6, 1, 4, 2]),
},
{
  id: 203, lc: 0, slug: 'insertion-sort', name: 'Insertion Sort', diff: 'Easy', topic: 'si', also: [],
  phrase: 'Sort it like cards in your hand',
  picture: 'You pick up a new card, slide the bigger ones right, and drop it into the gap.',
  ask: 'Sort the numbers by taking them one at a time and inserting each into the part that is already sorted.',
  steps: ['Pick up the next number', 'Compare it with the one on its left', 'Bigger ones slide one place right', 'Drop the number into the gap'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        for (int i = 1; i < (int)nums.size(); i++) {
            int key = «nums[i]»;  //~a| Hold it in your hand, because its slot will be overwritten
            int j = i - 1;
            while («j >= 0 && nums[j] > key») {  //~b| Stop at the wall or at something not bigger
                «nums[j + 1] = nums[j]»;  //~c| Slide the bigger one right
                j--;
            }
            nums[«j + 1»] = key;  //~d| The gap is just after j
        }
        return nums;
    }
};`,
  time: 'O(n²)', best: 'O(n)', worst: 'O(n²)', space: 'O(1)', stable: true, inPlace: true, use: 'Small or almost sorted arrays. Library sorts use it for short pieces',
  why: ['In the worst case each number slides past all the numbers before it.', 'One variable holds the number in your hand.'],
  say: 'I keep the left part sorted. I take the next element, slide every larger element one place right, and drop it into the gap. If the input is nearly sorted, almost nothing slides, so it runs in close to linear time. That is why library sorts switch to insertion sort for small pieces.',
  trap: 'Check j >= 0 before you read nums[j].',
  quiz: ['When is insertion sort almost linear?', 'When the input is nearly sorted', 'When the input is reversed', 'When all numbers are different'],
  link: [147, 'insertion-sort-list', 'Practise the linked list version on'],
  ...io([5, 2, 4, 6, 1, 3]),
},
{
  id: 204, lc: 912, slug: 'merge-sort', name: 'Merge Sort', diff: 'Medium', topic: 'sd', also: ['Two Pointers'],
  phrase: 'Split to ones, zip back in order',
  picture: 'Two sorted queues at one door: the smaller person in front always goes in first.',
  ask: 'Sort the numbers by cutting the array in half, sorting both halves, and merging the two sorted halves.',
  steps: ['Cut the range in half until pieces have one number', 'Compare the two front numbers and take the smaller', 'One side is empty: take the rest of the other', 'Copy the merged piece back'],
  code: r`class Solution {
    void mergeSort(vector<int>& a, int l, int r) {
        if («l >= r») return;  //~a| One number is always sorted
        int m = l + (r - l) / 2;
        mergeSort(a, l, m);
        mergeSort(a, m + 1, r);
        vector<int> tmp;
        int i = l, j = «m + 1»;  //~b| One finger at the front of each half
        while (i <= m && j <= r)
            tmp.push_back(«a[i] <= a[j]» ? a[i++] : a[j++]);  //~c| <= takes the left one on a tie, which keeps it stable
        while (i <= m) tmp.push_back(a[i++]);  //~d| Only one of these two loops has work left
        while (j <= r) tmp.push_back(a[j++]);  //~d|
        copy(tmp.begin(), tmp.end(), «a.begin() + l»);  //~e| The range l to r is sorted now
    }
public:
    vector<int> sortArray(vector<int>& nums) {
        mergeSort(nums, 0, (int)nums.size() - 1);
        return nums;
    }
};`,
  time: 'O(n log n)', best: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true, inPlace: false, use: 'Linked lists, files too big for memory, and whenever you need a stable sort',
  why: ['The array is halved log n times, and each level merges n numbers.', 'The merge needs a temporary copy.'],
  say: 'Merge sort is divide and conquer. I split the range in half, sort each half recursively, and merge them with two pointers, always taking the smaller front element. There are log n levels and each does linear work, so it is n log n in every case. It is stable, but the merge needs linear extra space.',
  trap: 'Use <= in the merge. With < it still sorts, but equal numbers lose their order.',
  quiz: ['Why is merge sort always O(n log n)?', 'It always cuts exactly in half', 'It stops early on sorted input', 'It picks a good pivot'],
  link: fits, ...io([5, 2, 8, 1, 9, 3], negatives),
},
{
  id: 205, lc: 912, slug: 'quick-sort', name: 'Quick Sort', diff: 'Medium', topic: 'sd', also: ['Two Pointers'],
  phrase: 'Pick a pivot: smaller left, bigger right',
  picture: 'A teacher stands still and says: shorter than me to the left, taller to the right.',
  ask: 'Sort the numbers by choosing a pivot, moving smaller numbers to its left, and repeating on both sides.',
  steps: ['Choose a pivot and keep it at the end', 'Smaller than the pivot: swap it to the left zone', 'Put the pivot right after the left zone', 'Repeat on the left side and on the right side'],
  code: r`class Solution {
    void quickSort(vector<int>& a, int l, int r) {
        if (l >= r) return;  //~a| Nothing to split
        swap(«a[l + rand() % (r - l + 1)]», a[r]);  //~b| A random pivot avoids the slow case on sorted input
        int pivot = a[r], i = l;  //~b| i is the next free place in the left zone
        for (int j = l; j < r; j++)
            if («a[j] < pivot») swap(a[i++], a[j]);  //~c| Small numbers move into the left zone
        swap(«a[i], a[r]»);  //~d| The pivot is final. It never moves again
        quickSort(a, l, «i - 1»);  //~e| Leave the pivot out of both calls
        quickSort(a, i + 1, r);  //~e|
    }
public:
    vector<int> sortArray(vector<int>& nums) {
        quickSort(nums, 0, (int)nums.size() - 1);
        return nums;
    }
};`,
  time: 'O(n log n)', best: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: false, inPlace: true, use: 'General arrays in memory. It is usually the fastest in practice',
  why: ['A fair pivot halves the range, so there are about log n levels of n work. Unlucky pivots give O(n²).', 'The recursion stack, on average.'],
  say: 'I pick a random pivot and partition the range, so smaller elements are on the left and the rest are on the right. The pivot is then in its final place, and I recurse on both sides. On average it is n log n with a log n stack. The worst case is n squared, when the pivots are always the smallest or largest, and random choice makes that very unlikely.',
  trap: 'Always choosing the last item as pivot makes a sorted array the worst case. The animation does it only so you can follow along.',
  quiz: ['What is true right after a partition?', 'The pivot is in its final place', 'The left side is sorted', 'Both sides have equal size'],
  link: fits, ...io([4, 7, 2, 6, 1, 3, 5], negatives),
},
{
  id: 206, lc: 912, slug: 'heap-sort', name: 'Heap Sort', diff: 'Medium', topic: 'si', also: ['Heap'],
  phrase: 'King to the end, repair the heap',
  picture: 'The king steps down to the last seat, and the court fights over who is king next.',
  ask: 'Sort the numbers by building a max-heap and moving its top to the end, again and again.',
  steps: ['Build a max-heap, starting at the last parent', 'Swap the top with the last item of the heap', 'The heap shrinks by one: that item is final', 'Sink the new top until the heap is valid'],
  code: r`class Solution {
    void sink(vector<int>& a, int i, int size) {
        while (true) {
            int big = i, l = «2 * i + 1», r = 2 * i + 2;  //~a| Children of i in an array heap
            if (l < size && a[l] > a[big]) big = l;
            if (r < size && a[r] > a[big]) big = r;
            if («big == i») return;  //~b| The parent is the biggest: done
            swap(a[i], a[big]);  //~c| Move the bigger child up
            i = big;
        }
    }
public:
    vector<int> sortArray(vector<int>& nums) {
        int n = nums.size();
        for (int i = «n / 2 - 1»; i >= 0; i--) sink(nums, i, n);  //~d| Leaves are already heaps, so start at the last parent
        for (int end = n - 1; end > 0; end--) {
            swap(«nums[0], nums[end]»);  //~e| The biggest goes to the end
            sink(nums, 0, «end»);  //~f| The heap is now one shorter
        }
        return nums;
    }
};`,
  time: 'O(n log n)', best: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: false, inPlace: true, use: 'When you need O(n log n) for sure and have no extra memory',
  why: ['Building the heap is O(n). Then each of the n tops sinks at most log n levels.', 'The heap lives inside the array.'],
  say: 'I turn the array into a max-heap in linear time by sinking every parent, from the last one up. Then I swap the root, which is the maximum, with the last element, shrink the heap by one, and sink the new root. That is n times log n in every case with constant extra space. It is not stable, and it is often slower than quicksort because it jumps around in memory.',
  trap: 'Ascending order needs a max-heap, not a min-heap. The biggest item must go to the end.',
  quiz: ['Why start building at n / 2 − 1?', 'It is the last node that has a child', 'It is the middle of the sorted array', 'It is the largest number'],
  link: fits, ...io([4, 6, 3, 5, 1, 2], negatives),
},
{
  id: 207, lc: 912, slug: 'counting-sort', name: 'Counting Sort', diff: 'Easy', topic: 'sc', also: ['Hash Maps'],
  phrase: 'Count, add up, drop into place',
  picture: 'Votes on a board: count each name, then the totals tell everyone where to stand.',
  ask: 'Sort whole numbers from a small range without comparing them, by counting how often each value appears.',
  steps: ['Count how often each value appears', 'Add up the counts from left to right', 'Go from the back: the total says where it lands'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        if (nums.empty()) return nums;
        int lo = *min_element(nums.begin(), nums.end());
        int hi = *max_element(nums.begin(), nums.end());
        vector<int> count(«hi - lo + 1»), out(nums.size());
        for (int x : nums) «count[x - lo]++»;  //~a| Subtracting lo makes negative numbers work too
        for (int v = 1; v < (int)count.size(); v++)
            count[v] += «count[v - 1]»;  //~b| Now count[v] = how many numbers are v or smaller
        for (int i = (int)nums.size() - 1; i >= 0; i--)  //~c| From the back, so equal numbers keep their order
            out[«--count[nums[i] - lo]»] = nums[i];  //~c|
        return out;  //~d| No two numbers were ever compared
    }
};`,
  time: 'O(n + k)', best: 'O(n + k)', worst: 'O(n + k)', space: 'O(n + k)', stable: true, inPlace: false, use: 'Ages, marks, letters: many items with a small range of values',
  why: ['One pass over n numbers and one over the k possible values.', 'k counters and the output array.'],
  say: 'When the values come from a small range of size k, I do not need comparisons. I count each value, then turn the counts into running totals, so each total says how many elements are less than or equal to that value. Going from the back, I place each element at its total minus one. It is O(n plus k) and stable.',
  trap: 'If k is huge, for example a few numbers up to a billion, the counters eat all your memory.',
  quiz: ['What does a running total tell you?', 'How many numbers are this value or smaller', 'The largest number so far', 'How many different values exist'],
  link: fits, ...io([3, 1, 4, 1, 0, 3, 2], negatives),
},
{
  id: 208, lc: 0, slug: 'radix-sort', name: 'Radix Sort', diff: 'Medium', topic: 'sc', also: [],
  phrase: 'Sort by ones, then tens, then hundreds',
  picture: 'A mail room with ten boxes: letters are sorted by the last digit first, then collected and sorted again.',
  ask: 'Sort numbers that are zero or more, one digit at a time, starting from the last digit.',
  steps: ['Look at one digit, starting with the ones', 'Drop each number into the box of that digit', 'Collect the boxes from 0 to 9', 'Repeat for the next digit until none is left'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        if (nums.empty()) return nums;
        int most = *max_element(nums.begin(), nums.end());
        for (long long p = 1; «most / p > 0»; p *= 10) {  //~a| p = 1, 10, 100 picks the digit
            vector<vector<int>> box(10);
            for (int x : nums) box[«x / p % 10»].push_back(x);  //~b| Joining at the back keeps earlier work intact
            nums.clear();
            for (auto& b : box)  //~c| Boxes 0 to 9, each from front to back
                «nums.insert(nums.end(), b.begin(), b.end())»;  //~c|
        }
        return nums;  //~d| Sorted by every digit now
    }
};`,
  time: 'O(d · n)', best: 'O(d · n)', worst: 'O(d · n)', space: 'O(n)', stable: true, inPlace: false, use: 'Many numbers of similar length: phone numbers, IDs, dates',
  why: ['One pass over all the numbers for each of the d digits.', 'The ten boxes together hold n numbers.'],
  say: 'I sort by one digit at a time, from the least significant to the most. Each pass puts the numbers into ten buckets by that digit and collects them in order. Each pass is stable, so ties on the current digit keep the order from the earlier digits. With d digits it takes d linear passes. Negative numbers need extra handling.',
  trap: 'Each pass must be stable. If a box mixes up its order, the work of earlier digits is lost.',
  quiz: ['Why start with the last digit?', 'Stable passes keep that order when a later digit ties', 'The last digit is the most important', 'It makes the boxes smaller'],
  ...io([170, 45, 75, 90, 802, 24, 2, 66]),
},
{
  id: 209, lc: 0, slug: 'bucket-sort', name: 'Bucket Sort', diff: 'Medium', topic: 'sc', also: [],
  phrase: 'Scatter, sort small, gather',
  picture: 'Laundry day: throw socks into baskets by size, tidy each basket, then empty them in order.',
  ask: 'Sort numbers that are spread evenly by scattering them into buckets, sorting each bucket, and joining them.',
  steps: ['Find the range and make one bucket per number', 'Scatter: the size of a number picks its bucket', 'Sort each small bucket', 'Gather the buckets from left to right'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int n = nums.size();
        if (n < 2) return nums;
        long long lo = *min_element(nums.begin(), nums.end());
        long long hi = *max_element(nums.begin(), nums.end());
        vector<vector<int>> bucket(n);  //~a| Each bucket covers an equal slice of the range
        for (int x : nums)
            bucket[«(x - lo) * n / (hi - lo + 1)»].push_back(x);  //~b| Smallest goes to bucket 0, largest to the last one
        nums.clear();
        for (auto& b : bucket) {
            «sort(b.begin(), b.end())»;  //~c| Only a few numbers each, so this is cheap
            nums.insert(nums.end(), b.begin(), b.end());  //~d| Every number here is smaller than the next bucket
        }
        return nums;
    }
};`,
  time: 'O(n)', best: 'O(n)', worst: 'O(n log n)', space: 'O(n)', stable: false, inPlace: false, use: 'Numbers spread evenly over a range, such as random decimals',
  why: ['With an even spread, each bucket holds about one number. If all land in one bucket, you pay for a normal sort.', 'The buckets hold every number once.'],
  say: 'I scatter the numbers into n buckets, where each bucket covers an equal slice of the range. Then I sort each bucket and join them in order. If the data is spread evenly, each bucket has about one element and the whole thing is linear on average. If everything lands in one bucket, it is only as good as the sort I use inside. With insertion sort inside, that worst case is quadratic.',
  trap: 'Divide by hi − lo + 1. Without the + 1, the largest number falls outside the last bucket.',
  quiz: ['When does bucket sort lose its speed?', 'When most numbers land in one bucket', 'When the numbers are spread evenly', 'When the input is reversed'],
  ...io([42, 7, 29, 95, 63, 11, 78, 25], negatives),
},
{
  id: 210, lc: 912, slug: 'shell-sort', name: 'Shell Sort', diff: 'Medium', topic: 'si', also: [],
  phrase: 'Insertion sort with giant steps first',
  picture: 'Combing tangled hair: a wide comb first, then a finer one, then the finest.',
  ask: 'Sort the numbers with insertion sort over a wide gap first, then a smaller gap, and finally gap 1.',
  steps: ['Start with a gap of half the length', 'Pick a number and compare it one gap to the left', 'Bigger ones jump right by one gap', 'Halve the gap. Gap 1 finishes the job'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int n = nums.size();
        for (int gap = n / 2; «gap > 0»; gap /= 2) {  //~a| Wide jumps first, then gap 1
            for (int i = «gap»; i < n; i++) {
                int key = nums[i], j = i;  //~b| Same idea as insertion sort
                while («j >= gap && nums[j - gap] > key») {  //~b| Look one gap back, not one place back
                    nums[j] = nums[j - gap];  //~c| The bigger one jumps right
                    j -= gap;
                }
                nums[j] = key;
            }
        }
        return nums;  //~d| The last round is a normal insertion sort with little left to do
    }
};`,
  time: 'O(n²)', best: 'O(n log n)', worst: 'O(n²)', space: 'O(1)', stable: false, inPlace: true, use: 'Small devices: short code, no recursion, no extra memory',
  why: ['This is the worst case for halving gaps. Real runs are much faster, and better gap lists lower the bound.', 'It sorts inside the array.'],
  say: 'Shell sort is insertion sort with a gap. A plain insertion sort moves elements one place at a time, which is slow when a small number sits at the far end. I first sort elements that are a large gap apart, so they travel far in one jump, then halve the gap. The final pass with gap one has very little left to fix. The running time depends on the gap sequence.',
  trap: 'The last gap must be 1. Otherwise the groups are sorted but the whole array may not be.',
  quiz: ['Why use a big gap first?', 'Numbers far from home move in one jump', 'It makes the sort stable', 'It needs fewer variables'],
  link: fits, ...io([8, 5, 7, 1, 6, 2, 4, 3], negatives),
},
{
  id: 211, lc: 0, slug: 'cocktail-shaker-sort', name: 'Cocktail Shaker Sort', diff: 'Easy', topic: 'sx', also: ['Two Pointers'],
  phrase: 'Bubble sort that also walks back',
  picture: 'A shaker going right and left: big ones settle on one side, small ones on the other.',
  ask: 'Sort the numbers with bubble sort, but walk right and then left, so both ends are filled in each round.',
  steps: ['Walk right: the biggest lands at the right end', 'Walk left: the smallest lands at the left end', 'Both walls move inward', 'Stop when a round makes no swap'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int l = 0, r = (int)nums.size() - 1;
        bool swapped = true;
        while («swapped && l < r») {  //~d| Stop when nothing moved or the walls meet
            swapped = false;
            for (int i = l; i < r; i++)  //~a| Going right carries the biggest
                if (nums[i] > nums[i + 1]) { swap(nums[i], nums[i + 1]); swapped = true; }  //~a|
            «r--»;  //~c| The right end is final
            for (int i = r; «i > l»; i--)  //~b| Going left carries the smallest
                if (nums[i - 1] > nums[i]) { swap(nums[i - 1], nums[i]); swapped = true; }  //~b|
            «l++»;  //~c| The left end is final
        }
        return nums;
    }
};`,
  time: 'O(n²)', best: 'O(n)', worst: 'O(n²)', space: 'O(1)', stable: true, inPlace: true, use: 'Almost sorted lists with a small number stuck near the end',
  why: ['Still neighbour swaps only, so far-away items need many steps.', 'Two wall indexes.'],
  say: 'It is bubble sort in both directions. The walk to the right moves the largest element to the end, and the walk to the left moves the smallest to the front. This fixes a weakness of bubble sort, where a small element at the end moves only one place per pass. It is still quadratic in the worst case.',
  trap: 'Move the right wall before you walk back, or you compare the finished item again.',
  quiz: ['Which problem of bubble sort does it fix?', 'A small number near the end moves too slowly', 'It needs extra memory', 'It is not stable'],
  ...io([3, 5, 2, 6, 4, 1]),
},
{
  id: 212, lc: 912, slug: 'comb-sort', name: 'Comb Sort', diff: 'Easy', topic: 'sx', also: [],
  phrase: 'Bubble sort with a shrinking comb',
  picture: 'A comb with wide teeth takes out the big knots before the fine comb finishes.',
  ask: 'Sort the numbers like bubble sort, but compare items that are a gap apart and shrink the gap every round.',
  steps: ['Shrink the gap: divide it by 1.3', 'Compare two numbers one gap apart', 'Wrong order: swap them', 'Gap 1 and no swap: finished'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int n = nums.size(), gap = n;
        bool swapped = true;
        while («gap > 1 || swapped») {  //~d| Keep going until gap 1 makes no swap
            gap = «max(1, gap * 10 / 13)»;  //~a| 1.3 is the shrink factor that works well in practice
            swapped = false;
            for (int i = 0; «i + gap < n»; i++) {
                if (nums[i] > nums[i + gap]) {  //~b| Partners stand one gap apart
                    swap(nums[i], nums[i + gap]);  //~c| A small number can jump far left
                    swapped = true;
                }
            }
        }
        return nums;
    }
};`,
  time: 'O(n²)', best: 'O(n log n)', worst: 'O(n²)', space: 'O(1)', stable: false, inPlace: true, use: 'A two-line upgrade of bubble sort that is far faster in practice',
  why: ['The bound is quadratic, but typical runs are close to n log n.', 'Only the gap and a flag.'],
  say: 'Comb sort improves bubble sort by comparing elements that are a gap apart. The gap starts large and shrinks by a factor of about 1.3 each round, down to one. Small values near the end jump to the front early. Once the gap is one and a full pass makes no swap, the array is sorted.',
  trap: 'Do not stop as soon as the gap reaches 1. Gap 1 must repeat until a walk makes no swap.',
  quiz: ['When is comb sort finished?', 'Gap is 1 and a walk made no swap', 'The gap reaches 1 for the first time', 'After exactly n rounds'],
  link: [912, 'sort-an-array', 'Try it on'], ...io([6, 4, 7, 2, 5, 1, 3], negatives),
},
{
  id: 213, lc: 0, slug: 'gnome-sort', name: 'Gnome Sort', diff: 'Easy', topic: 'sx', also: [],
  phrase: 'In order? Step on. If not, swap and step back',
  picture: 'A garden gnome tidies flower pots: he fixes one pair, then steps back to check again.',
  ask: 'Sort the numbers with a single loop: one index that moves forward when things are fine and back after a swap.',
  steps: ['Compare this pot with the one on its left', 'In order, or at the wall: step forward', 'Wrong order: swap and step back', 'Past the last pot: finished'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int i = 0, n = nums.size();
        while (i < n) {  //~a| One loop is all there is
            if («i == 0 || nums[i - 1] <= nums[i]»)
                «i++»;  //~b| Fine so far, go on
            else {
                swap(nums[i - 1], nums[i]);  //~c| Fix the pair, then look left again
                «i--»;  //~c|
            }
        }
        return nums;  //~d| Everything left of i was always sorted
    }
};`,
  time: 'O(n²)', best: 'O(n)', worst: 'O(n²)', space: 'O(1)', stable: true, inPlace: true, use: 'Fun and tiny code. It is insertion sort done with swaps',
  why: ['Each number may walk all the way back to the start.', 'A single index.'],
  say: 'Gnome sort uses one index. If the current element is not smaller than the one before it, I move forward. Otherwise I swap them and step back. The part to the left of the index is always sorted, so when the index passes the end, the array is sorted. It does the same moves as insertion sort, written with swaps.',
  trap: 'At index 0 there is no left neighbour, so step forward without comparing.',
  quiz: ['Which sort does gnome sort copy with swaps?', 'Insertion sort', 'Merge sort', 'Heap sort'],
  ...io([4, 2, 5, 1, 3]),
},
{
  id: 214, lc: 0, slug: 'odd-even-sort', name: 'Odd-Even Sort', diff: 'Easy', topic: 'sx', also: [],
  phrase: 'Even pairs clap, odd pairs clap',
  picture: 'Dancers in a row: they pair up with the right neighbour, then with the left, and swap when needed.',
  ask: 'Sort the numbers by comparing all pairs that start at even places, then all pairs that start at odd places, in turns.',
  steps: ['Compare the pairs that start at even places', 'Compare the pairs that start at odd places', 'Swap every pair in the wrong order', 'Both rounds were quiet: finished'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int n = nums.size();
        bool sorted = false;
        while (!sorted) {
            sorted = true;
            for (int start : {«0, 1»})  //~a| First pairs 0-1, 2-3, then pairs 1-2, 3-4
                for (int i = start; i + 1 < n; «i += 2»)  //~b| Pairs never overlap, so they can run at the same time
                    if (nums[i] > nums[i + 1]) {
                        swap(nums[i], nums[i + 1]);  //~c| Fix this pair
                        «sorted = false»;
                    }
        }
        return nums;  //~d| A full quiet round means every neighbour is in order
    }
};`,
  time: 'O(n²)', best: 'O(n)', worst: 'O(n²)', space: 'O(1)', stable: true, inPlace: true, use: 'Parallel hardware: all pairs of a round can be compared at once',
  why: ['Up to n rounds of n / 2 comparisons. With n processors it takes O(n) rounds.', 'Swaps in place.'],
  say: 'It is a bubble sort made for parallel machines. In one phase I compare all pairs starting at even indexes, in the next all pairs starting at odd indexes. The pairs in a phase do not overlap, so they can all run at the same time. On one processor it is quadratic, but with enough processors it needs only a linear number of phases.',
  trap: 'You need both phases. With even pairs alone, a number can never leave its pair.',
  quiz: ['Why can a whole phase run in parallel?', 'The pairs do not share any item', 'The array is already sorted', 'Each pair has equal numbers'],
  ...io([6, 3, 5, 1, 4, 2]),
},
{
  id: 215, lc: 0, slug: 'tree-sort', name: 'Tree Sort', diff: 'Medium', topic: 'si', also: ['Binary Trees'],
  phrase: 'Plant a search tree, read it left to right',
  picture: 'Apples hang on a tree, small to the left and big to the right. Pick them from left to right.',
  ask: 'Sort the numbers by inserting them into a binary search tree and reading the tree in order.',
  steps: ['Start at the root for each number', 'Smaller goes left, otherwise go right', 'Plant it at the first empty spot', 'Read the tree: left, me, right'],
  code: r`class Solution {
    TreeNode* insert(TreeNode* node, int x) {
        if (!node) return «new TreeNode(x)»;  //~a| The first empty spot is its home
        if («x < node->val») node->left = insert(node->left, x);  //~b| Smaller goes left
        else node->right = insert(node->right, x);  //~b| Equal goes right, which keeps the order stable
        return node;
    }
    void read(TreeNode* node, vector<int>& out) {
        if (!node) return;
        read(node->left, out);  //~c| Everything smaller comes first
        «out.push_back(node->val)»;  //~c| Then me
        read(node->right, out);  //~c| Then everything bigger
    }
public:
    vector<int> sortArray(vector<int>& nums) {
        TreeNode* root = nullptr;
        for (int x : nums) root = insert(root, x);  //~d| Plant them one by one
        vector<int> out;
        «read(root, out)»;
        return out;
    }
};`,
  time: 'O(n log n)', best: 'O(n log n)', worst: 'O(n²)', space: 'O(n)', stable: true, inPlace: false, use: 'When numbers keep arriving and must stay sorted, with a balanced tree',
  why: ['Each insert walks down about log n levels. Sorted input makes a chain, and then it is O(n²).', 'One tree node per number.'],
  say: 'I insert every number into a binary search tree, then an in-order traversal gives them sorted. Each insertion takes about log n steps when the tree is balanced. On sorted input a plain tree becomes a chain and the time is quadratic, so real code uses a self-balancing tree such as std::multiset.',
  trap: 'Sorted input is the worst case for a plain tree. A balanced tree fixes it.',
  quiz: ['Which walk reads a search tree in sorted order?', 'In-order: left, me, right', 'Pre-order: me, left, right', 'Level by level'],
  ...io([5, 3, 7, 2, 4, 6, 8]),
},
{
  id: 216, lc: 912, slug: 'three-way-quick-sort', name: '3-Way Quick Sort', diff: 'Medium', topic: 'sd', also: ['Two Pointers'],
  phrase: 'Three zones: smaller, same, bigger',
  picture: 'The Dutch flag: red on one side, blue on the other, and white settles in the middle.',
  ask: 'Sort numbers with many repeats by splitting them into smaller, equal and bigger than the pivot in one walk.',
  steps: ['Pick a pivot value and set three fingers', 'Smaller: swap it to the left zone', 'Equal: leave it in the middle', 'Bigger: swap it to the right zone, look again', 'Repeat on the two outer zones only'],
  code: r`class Solution {
    void quick3(vector<int>& a, int l, int r) {
        if (l >= r) return;
        int pivot = a[l + rand() % (r - l + 1)];  //~a| Compare with this value
        int lt = l, i = l, gt = r;  //~a| Three zones with one unknown part
        while («i <= gt») {
            if (a[i] < pivot) swap(«a[lt++], a[i++]»);  //~b| What comes back is already checked, so i moves
            else if (a[i] > pivot) swap(«a[i], a[gt--]»);  //~d| What comes back is unknown, so i stays
            else i++;  //~c| Same as the pivot: middle zone
        }
        quick3(a, l, «lt - 1»);  //~e| The middle zone is final, however long it is
        quick3(a, gt + 1, r);  //~e|
    }
public:
    vector<int> sortArray(vector<int>& nums) {
        quick3(nums, 0, (int)nums.size() - 1);
        return nums;
    }
};`,
  time: 'O(n log n)', best: 'O(n)', worst: 'O(n²)', space: 'O(log n)', stable: false, inPlace: true, use: 'Data with many equal values',
  why: ['Equal numbers are finished in one go. If all are equal, one walk is enough.', 'The recursion stack, on average.'],
  say: 'With many duplicates, normal quicksort keeps splitting equal elements. So I use the Dutch national flag partition. Three pointers divide the range into smaller, equal and greater than the pivot in one pass, and I recurse only on the outer two. If all elements are equal it finishes in linear time.',
  trap: 'After a swap with the right zone, do not move i. The number that arrived has not been checked yet.',
  quiz: ['After swapping with the right zone, why does i stay?', 'The number that came back is unchecked', 'The pivot moved', 'The left zone is full'],
  link: [75, 'sort-colors', 'The same three-zone walk solves'], ...io([4, 6, 4, 2, 4, 7, 1, 4], negatives),
},
{
  id: 217, lc: 0, slug: 'cyclic-sort', name: 'Cyclic Sort', diff: 'Easy', topic: 'sc', also: ['Arrays and Strings'],
  phrase: 'Number 5 sits on chair 5',
  picture: 'Musical chairs with numbered chairs: send whoever is in your seat to their own.',
  ask: 'The array holds the numbers 1 to n, each exactly once. Sort it in linear time without extra memory.',
  steps: ['Ask the number at i for its own chair', 'Wrong chair: swap it to its own', 'Right chair: move to the next one'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int i = 0, n = nums.size();
        while (i < n) {
            int home = «nums[i] - 1»;  //~a| Number 1 lives at index 0
            if («nums[i] != nums[home]»)
                «swap(nums[i], nums[home])»;  //~b| Each swap seats one number for good
            else i++;  //~c| Only move on when chair i is right
        }
        return nums;  //~d| At most n − 1 swaps in total
    }
};`,
  time: 'O(n)', best: 'O(n)', worst: 'O(n)', space: 'O(1)', stable: false, inPlace: true, use: 'Numbers 1 to n, and questions about missing or repeated numbers',
  why: ['Every swap puts at least one number in its final place, so there are fewer than n swaps.', 'Only swaps.'],
  say: 'The values are 1 to n, so each value tells me its index: value minus one. I stand at index i and keep swapping the number there to its home until the right one arrives, then move on. Every swap fixes at least one number for good, so the total is linear with constant space. The same idea finds missing and duplicate numbers.',
  trap: 'Do not move i after a swap. The number that arrived also needs a home.',
  quiz: ['Why is the total number of swaps below n?', 'Each swap seats a number for good', 'The loop runs log n times', 'The numbers start sorted'],
  link: [448, 'find-all-numbers-disappeared-in-an-array', 'The same trick solves'],
  ...io([3, 5, 2, 6, 1, 4], [[], [1], [2, 1], [1, 2, 3], [5, 4, 3, 2, 1], [2, 3, 4, 5, 1]]),
},
{
  id: 218, lc: 0, slug: 'pancake-sort', name: 'Pancake Sort', diff: 'Medium', topic: 'si', also: [],
  phrase: 'Flip the biggest up, flip it down',
  picture: 'A stack of pancakes and a spatula: you may only flip the top part of the stack.',
  ask: 'Sort the numbers when the only move allowed is to reverse the first k of them.',
  steps: ['Find the biggest in the unsorted part', 'Flip so that it comes to the front', 'Flip the whole unsorted part: it lands at the end', 'Shrink the unsorted part by one'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        for (int size = nums.size(); size > 1; size--) {  //~d| Everything from size on is final
            int big = «max_element(nums.begin(), nums.begin() + size)» - nums.begin();  //~a| Where is the biggest pancake
            if (big == size - 1) continue;  //~a| Already at the bottom
            reverse(nums.begin(), «nums.begin() + big + 1»);  //~b| Now it is on top
            reverse(nums.begin(), «nums.begin() + size»);  //~c| Now it is at the bottom of this part
        }
        return nums;
    }
};`,
  time: 'O(n²)', best: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: false, inPlace: true, use: 'A puzzle that interviewers like: sort with one strange move',
  why: ['n rounds, and each scans and flips up to n items.', 'The flips happen inside the array.'],
  say: 'The only operation is reversing a prefix. For each size from n down to two, I find the maximum in the prefix, flip it to the front, then flip the whole prefix so it lands at the end. That needs at most two flips per element, so about two n flips and quadratic time overall.',
  trap: 'Flip big + 1 items, not big. The biggest one must be part of the flip.',
  quiz: ['How many flips does each round need at most?', 'Two', 'One', 'As many as there are items'],
  link: [969, 'pancake-sorting', 'Practise it on'],
  ...io([3, 6, 1, 5, 2, 4], negatives),
},
{
  id: 219, lc: 0, slug: 'bitonic-sort', name: 'Bitonic Sort', diff: 'Medium', topic: 'sd', also: [],
  phrase: 'Make a mountain, then flatten it',
  picture: 'Two teams climb a mountain from both sides, then everybody trades places at the same time.',
  ask: 'Sort with a fixed plan of comparisons that never depends on the data, so many of them can run at once.',
  steps: ['Compare neighbours: one pair up, the next pair down', 'Up then down makes a mountain. Compare across it', 'Halve the distance and compare again', 'Double the block until it covers everything'],
  code: r`class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int real = nums.size(), n = 1;
        while (n < real) n *= 2;
        nums.resize(n, «INT_MAX»);  //~a| The plan needs a power of two, so fill up with big numbers
        for (int block = 2; block <= n; «block *= 2»)  //~b| Blocks of 2, 4, 8
            for (int gap = block / 2; gap > 0; «gap /= 2»)  //~c| Across the block first, then closer
                for (int i = 0; i < n; i++) {
                    int j = «i ^ gap»;  //~d| The partner is one gap away
                    if (j < i) continue;
                    bool up = (i & block) == 0;  //~d| Blocks take turns: up, down, up, down
                    if ((nums[i] > nums[j]) == up) swap(nums[i], nums[j]);  //~e| All pairs of one gap could run at once
                }
        nums.resize(real);  //~f| Drop the filler
        return nums;
    }
};`,
  time: 'O(n log² n)', best: 'O(n log² n)', worst: 'O(n log² n)', space: 'O(1)', stable: false, inPlace: true, use: 'Graphics cards and other parallel hardware',
  why: ['About log² n rounds of n / 2 comparisons. In parallel, only the number of rounds counts.', 'In place when n is a power of two. Otherwise the filler adds up to n items.'],
  say: 'Bitonic sort is a sorting network. A bitonic sequence goes up and then down. Comparing each element with its partner half a block away splits it into a small half and a large half, and both are bitonic again. I build bigger and bigger blocks this way. The comparisons never depend on the data, which suits GPUs. It takes n log squared n comparisons.',
  trap: 'It needs a power of two. Fill up with INT_MAX and drop the filler at the end.',
  quiz: ['Why do graphics cards like it?', 'The list of comparisons is fixed in advance', 'It uses no comparisons', 'It stops early on sorted data'],
  ...io([7, 3, 6, 1, 8, 2, 5, 4], negatives),
},
{
  id: 220, lc: 912, slug: 'tim-sort', name: 'Tim Sort', diff: 'Medium', topic: 'sh', also: ['Divide and Conquer'],
  phrase: 'Small runs by hand, then merge the runs',
  picture: 'Friends each sort a small hand of cards, then join their hands two by two.',
  ask: 'Sort the numbers by sorting short runs with insertion sort and then merging the runs. This is a simple version of the sort used in Python and Java.',
  steps: ['Cut the array into short runs', 'Sort each run with insertion sort', 'Merge neighbouring runs into longer ones', 'Double the run length until one run is left'],
  code: r`class Solution {
    const int RUN = 32;  //~a| The animation uses 4, so that you can see it
public:
    vector<int> sortArray(vector<int>& nums) {
        int n = nums.size();
        for (int l = 0; l < n; «l += RUN»)  //~a| One short run after another
            for (int i = l + 1; i < «min(l + RUN, n)»; i++) {
                int key = nums[i], j = i - 1;  //~b| Insertion sort is very fast on short runs
                while (j >= l && «nums[j] > key») { nums[j + 1] = nums[j]; j--; }  //~b|
                nums[j + 1] = key;  //~b|
            }
        for (int size = RUN; size < n; «size *= 2»)  //~d| Runs of 32, 64, 128
            for (int l = 0; l + size < n; l += 2 * size)
                inplace_merge(nums.begin() + l, nums.begin() + «l + size»,  //~c| A stable merge of two sorted neighbours
                              nums.begin() + min(l + 2 * size, n));  //~c|
        return nums;
    }
};`,
  time: 'O(n log n)', best: 'O(n)', worst: 'O(n log n)', space: 'O(n)', stable: true, inPlace: false, use: 'Real data that is partly sorted. Python and Java objects use it',
  why: ['Merging has log n levels of n work. The O(n) best case needs the full version, which finds runs that are already sorted.', 'The merge uses a temporary buffer.'],
  say: 'Timsort combines insertion sort and merge sort. Real data often has parts that are already sorted, called runs. The full version finds those runs, extends short ones with insertion sort, and merges them in a balanced way. My version uses fixed runs of 32 to keep it short. It is stable, n log n in the worst case, and the full version is linear on sorted input.',
  trap: 'The code here uses fixed runs. The real one also finds natural runs, so say that in the interview.',
  quiz: ['Why use insertion sort on the runs?', 'It is very fast on short pieces', 'It needs no comparisons', 'It makes the runs longer'],
  link: fits, ...io([6, 3, 8, 2, 9, 1, 7, 4, 10, 5], negatives),
},
{
  id: 221, lc: 912, slug: 'intro-sort', name: 'Intro Sort', diff: 'Medium', topic: 'sh', also: ['Divide and Conquer', 'Heap'],
  phrase: 'Quick by default, heap when it goes wrong',
  picture: 'A race driver with a spare car and a bicycle: each one for the right stretch of road.',
  ask: 'Sort the numbers with quick sort, but switch to heap sort when the splits are bad and to insertion sort when pieces are small. C++ std::sort typically works this way.',
  steps: ['Start with quick sort: median pivot, then partition', 'Small piece: finish it with insertion sort', 'Too many splits: switch to heap sort', 'Every piece is done, so the array is sorted'],
  code: r`class Solution {
    void intro(vector<int>& a, int l, int r, int depth) {
        if («r - l < 16») {  //~a| Short piece. The animation uses 3 instead of 16
            for (int i = l + 1; i <= r; i++)
                for (int j = i; j > l && a[j - 1] > a[j]; j--) swap(a[j - 1], a[j]);  //~a| Insertion sort
            return;
        }
        if («depth == 0») {  //~b| Too many splits: the pivots are bad
            make_heap(a.begin() + l, a.begin() + r + 1);  //~b|
            «sort_heap»(a.begin() + l, a.begin() + r + 1);  //~b| O(n log n) for sure
            return;
        }
        int m = l + (r - l) / 2;
        if (a[m] < a[l]) swap(a[m], a[l]);  //~c| Put the median of three at the end
        if (a[r] < a[l]) swap(a[r], a[l]);  //~c|
        if (a[m] < a[r]) swap(a[m], a[r]);  //~c|
        int i = l;
        for (int j = l; j < r; j++)
            if («a[j] < a[r]») swap(a[i++], a[j]);  //~d| The same partition as quick sort
        swap(a[i], a[r]);  //~d|
        intro(a, l, i - 1, «depth - 1»);  //~e| Each split uses up one unit of depth
        intro(a, i + 1, r, depth - 1);  //~e|
    }
public:
    vector<int> sortArray(vector<int>& nums) {
        int depth = 0;
        for (int n = nums.size(); n > 1; n /= 2) depth += 2;  //~e| About 2 log n splits are allowed
        intro(nums, 0, (int)nums.size() - 1, depth);
        return nums;
    }
};`,
  time: 'O(n log n)', best: 'O(n log n)', worst: 'O(n log n)', space: 'O(log n)', stable: false, inPlace: true, use: 'General purpose. This is the idea behind std::sort in C++',
  why: ['Quick sort speed on normal data, and the heap sort switch removes the O(n²) case.', 'The recursion is at most 2 log n deep.'],
  say: 'Introsort starts as quicksort because it is fast in practice. It counts the recursion depth, and if that passes about two log n, the pivots must be bad, so it switches to heapsort for that piece. That guarantees n log n. Small pieces are finished with insertion sort. Common C++ libraries use this idea in std::sort. It is not stable, and std::stable_sort is there for that.',
  trap: 'std::sort is not stable. Use std::stable_sort when equal items must keep their order.',
  quiz: ['What triggers the switch to heap sort?', 'The recursion gets too deep', 'The array has negative numbers', 'The piece is very small'],
  link: fits, ...io([8, 6, 1, 9, 4, 3, 7, 5, 2], negatives),
},
]

const whole = (hi: number) => (a: number[]) => a.every(x => Number.isInteger(x) && x >= 0 && x <= hi) ? '' : `Use whole numbers from 0 to ${hi}.`
/** Why these numbers cannot be shown for this sort, or '' when they can. */
export function refuse(id: number, a: number[]): string {
  if (a.length < 3 || a.length > 10) return 'Use 3 to 10 numbers.'
  const range = whole(id === 208 ? 999 : 99)(a)
  if (range) return range
  if (id === 207 && Math.max(...a) - Math.min(...a) > 9) return 'Counting sort shows at most 10 different values in a row, for example 3 to 12.'
  if (id === 217 && up(a).some((x, i) => x !== i + 1)) return `Cyclic sort needs the numbers 1 to ${a.length}, each exactly once.`
  if (id === 219 && a.length !== 4 && a.length !== 8) return 'Bitonic sort needs 4 or 8 numbers here.'
  if (id === 215) {
    const depth = (xs: number[]): number => xs.length ? 1 + Math.max(depth(xs.slice(1).filter(x => x < xs[0])), depth(xs.slice(1).filter(x => x >= xs[0]))) : 0
    if (depth(a) > 6) return 'These make a tree more than 6 levels tall, which does not fit. Mix the order a little.'
  }
  return ''
}
/** Numbers that suit the algorithm, for the Shuffle button. */
export function shuffled(id: number, n = sortById[id].demo.length): number[] {
  const rnd = (k: number) => Math.floor(Math.random() * k)
  for (let tries = 0; tries < 200; tries++) {
    let a = Array.from({ length: n }, (_, i) => id === 217 ? i + 1 : id === 208 ? rnd(400) : id === 209 ? 1 + rnd(99) : id === 207 ? rnd(6) : id === 216 ? 1 + rnd(5) : 1 + rnd(20))
    if (id === 217) for (let i = n - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] }
    if (!refuse(id, a) && a.some((x, i) => i && a[i - 1] > x)) return a
  }
  return sortById[id].demo
}
export const sortById: Record<number, Sort> = Object.fromEntries(sorts.map(s => [s.id, s]))
