import type { Problem } from './types.ts'
const r = String.raw

export const part1: Problem[] = [
{
  id: 1, lc: 1768, slug: 'merge-strings-alternately', name: 'Merge Strings Alternately', diff: 'Easy',
  topic: 'arrays', also: ['Two Pointers'],
  phrase: 'Zip it: one from you, one from me',
  picture: 'A zipper closing: one tooth from the left word, one from the right.',
  ask: 'Weave two words together letter by letter. If one word is longer, its leftover letters go at the end.',
  steps: ['Loop up to the longer length', 'Take letter i from word1 if it exists', 'Take letter i from word2 if it exists'],
  code: r`class Solution {
public:
    string mergeAlternately(string word1, string word2) {
        string ans;
        int n = «max(word1.size(), word2.size())»;  //~a| The longer word decides how many rounds we need
        for (int i = 0; i < n; i++) {
            if («i < word1.size()») ans += word1[i];  //~b| word1 always goes first, but only while it has letters
            if (i < word2.size()) ans += «word2[i]»;  //~c| Then word2, with the same check
        }
        return ans;  //~d| Leftover letters were added by the same loop
    }
};`,
  time: 'O(n + m)', space: 'O(n + m)', why: ['Every letter of both words is copied once.', 'The answer string holds all the letters.'],
  say: 'I walk one index up to the length of the longer word. At each index I add the letter from word1 if it exists, then the letter from word2 if it exists. The bounds checks handle the leftover tail, so I need no extra loop. It is linear in the total length.',
  trap: 'The words can have different lengths, so check each index against its own word.',
  quiz: ['Why loop to the longer length?', 'So leftover letters are added by the same loop', 'Because both words must be equal length', 'To sort the letters while merging'],
  ex: ['word1 = "abc", word2 = "pqrs"', '"apbqcrs"'],
  tests: r`ck("abc + pqrs", Solution().mergeAlternately("abc","pqrs"), "apbqcrs");
ck("abc + pqr", Solution().mergeAlternately("abc","pqr"), "apbqcr");
ck("abcd + pq", Solution().mergeAlternately("abcd","pq"), "apbqcd");
ck("a + z", Solution().mergeAlternately("a","z"), "az");`,
},
{
  id: 2, lc: 1071, slug: 'greatest-common-divisor-of-strings', name: 'Greatest Common Divisor of Strings', diff: 'Easy',
  topic: 'arrays', also: ['Math'],
  phrase: 'Swap test, then GCD of lengths',
  picture: 'Two trains built from the same coach: coupling them in either order gives the same train.',
  ask: 'Find the longest string that, repeated some number of times, builds both given strings.',
  steps: ['Check str1 + str2 equals str2 + str1', 'If not, no common piece exists: return ""', 'Otherwise take the first gcd(len1, len2) letters'],
  code: r`class Solution {
public:
    string gcdOfStrings(string str1, string str2) {
        if («str1 + str2 != str2 + str1») return "";  //~a| If the order matters, they are not built from one piece
        int len = «gcd(str1.size(), str2.size())»;  //~b| The largest piece length that fits both strings
        return «str1.substr(0, len)»;  //~c| That piece is simply the prefix
    }
};`,
  time: 'O(n + m)', space: 'O(n + m)', why: ['Joining and comparing the strings touches each letter once; the gcd is only O(log n).', 'The two joined strings are temporary copies.'],
  say: 'If both strings are repeats of one base string, joining them in either order gives the same result. So I compare str1 + str2 with str2 + str1. If they differ, I return an empty string. If they match, the answer is the prefix whose length is the gcd of the two lengths.',
  brute: ['Try every prefix length from longest to shortest and check it divides both', 'O(min(n, m) · (n + m))'],
  trap: '"LEET" and "CODE" have gcd length 4 but share nothing. The swap test catches that.',
  quiz: ['What does str1 + str2 == str2 + str1 prove?', 'Both are repeats of one common piece', 'Both have the same length', 'One is the reverse of the other'],
  ex: ['str1 = "ABABAB", str2 = "ABAB"', '"AB"'],
  tests: r`ck("ABABAB, ABAB", Solution().gcdOfStrings("ABABAB","ABAB"), "AB");
ck("ABCABC, ABC", Solution().gcdOfStrings("ABCABC","ABC"), "ABC");
ck("LEET, CODE", Solution().gcdOfStrings("LEET","CODE"), "");
ck("AA, A", Solution().gcdOfStrings("AA","A"), "A");`,
},
{
  id: 3, lc: 1431, slug: 'kids-with-the-greatest-number-of-candies', name: 'Kids With the Greatest Number of Candies', diff: 'Easy',
  topic: 'arrays', also: [],
  phrase: 'Find the richest kid, then compare everyone',
  picture: 'A row of kids measured against the tallest candy jar in the room.',
  ask: 'For each kid, say whether giving them all the extra candies would make their count at least the current maximum.',
  steps: ['Find the maximum number of candies', 'Add the extra candies to each kid', 'Answer true if the total reaches the maximum'],
  code: r`class Solution {
public:
    vector<bool> kidsWithCandies(vector<int>& candies, int extraCandies) {
        int best = «*max_element(candies.begin(), candies.end())»;  //~a| The bar everyone is measured against
        vector<bool> ans;
        for (int c : candies)
            ans.push_back(«c + extraCandies >= best»);  //~b| Ties count, so use >= and not >
        return ans;  //~c| One answer per kid, in order
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['One pass finds the maximum and one pass compares.', 'Only the maximum is stored, apart from the output.'],
  say: 'I first find the maximum number of candies any kid has. Then for each kid I check whether their candies plus the extras reach that maximum. Ties are allowed, so I use greater than or equal. That is two linear passes.',
  brute: ['For each kid, compare with every other kid', 'O(n²)'],
  trap: 'Several kids can be the greatest at once, so the comparison is >=.',
  quiz: ['Which comparison is right?', 'c + extra >= max', 'c + extra > max', 'c >= max + extra'],
  ex: ['candies = [2,3,5,1,3], extraCandies = 3', '[true,true,true,false,true]'],
  tests: r`ck("[2,3,5,1,3], 3", Solution().kidsWithCandies(L(vi{2,3,5,1,3}),3), vb{1,1,1,0,1});
ck("[4,2,1,1,2], 1", Solution().kidsWithCandies(L(vi{4,2,1,1,2}),1), vb{1,0,0,0,0});
ck("[12,1,12], 10", Solution().kidsWithCandies(L(vi{12,1,12}),10), vb{1,0,1});`,
},
{
  id: 4, lc: 605, slug: 'can-place-flowers', name: 'Can Place Flowers', diff: 'Easy',
  topic: 'greedy', also: ['Arrays and Strings'],
  phrase: 'Empty left, empty me, empty right: plant!',
  picture: 'A gardener who plants a flower the moment both neighbours are bare soil.',
  ask: 'Flowers cannot sit next to each other. Decide whether n more flowers fit in the bed.',
  steps: ['Walk the bed from left to right', 'Check that this plot and both neighbours are empty', 'Plant right away and reduce n', 'Success if n reaches 0'],
  code: r`class Solution {
public:
    bool canPlaceFlowers(vector<int>& flowerbed, int n) {
        int size = flowerbed.size();
        for (int i = 0; i < size; i++) {  //~a| Greedy: the earliest free plot is never a bad choice
            bool left = («i == 0» || flowerbed[i - 1] == 0);  //~b| Outside the bed counts as empty
            bool right = («i == size - 1» || flowerbed[i + 1] == 0);
            if (left && right && flowerbed[i] == 0) {
                «flowerbed[i] = 1»;  //~c| Mark it so the next plot sees this flower
                n--;
            }
        }
        return «n <= 0»;  //~d| We may have planted more than needed
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Each plot is checked once.', 'We plant in the input array itself.'],
  say: 'I use a greedy scan. At each plot I check that it is empty and both neighbours are empty, treating the edges as empty. If so I plant immediately, because planting as early as possible never blocks a better arrangement. At the end I check that n is zero or less.',
  trap: 'The first and last plots have only one neighbour. Also n can go below 0, so compare with <= 0.',
  quiz: ['Why is planting as early as possible safe?', 'It leaves the most room for later flowers', 'It avoids changing the array', 'It makes the array sorted'],
  ex: ['flowerbed = [1,0,0,0,1,0,0], n = 2', 'true'],
  tests: r`ck("[1,0,0,0,1,0,0], 2", Solution().canPlaceFlowers(L(vi{1,0,0,0,1,0,0}),2), true);
ck("[1,0,0,0,1], 1", Solution().canPlaceFlowers(L(vi{1,0,0,0,1}),1), true);
ck("[1,0,0,0,1], 2", Solution().canPlaceFlowers(L(vi{1,0,0,0,1}),2), false);
ck("[0], 1", Solution().canPlaceFlowers(L(vi{0}),1), true);
ck("[1], 0", Solution().canPlaceFlowers(L(vi{1}),0), true);`,
},
{
  id: 5, lc: 345, slug: 'reverse-vowels-of-a-string', name: 'Reverse Vowels of a String', diff: 'Easy',
  topic: 'twoptr', also: ['Arrays and Strings'],
  phrase: 'Two hunters look for vowels, meet, and swap',
  picture: 'Two hunters walk in from both ends and trade the vowels they catch.',
  ask: 'Reverse only the vowels of a string. Every other letter stays where it is.',
  steps: ['Put l at the start and r at the end', 'Skip letters that are not vowels', 'Swap the two vowels and move both inward'],
  code: r`class Solution {
    bool isVowel(char c) {
        return string("aeiouAEIOU").find(c) != string::npos;
    }
public:
    string reverseVowels(string s) {
        int l = 0, r = «s.size() - 1»;  //~a| One pointer at each end
        while (l < r) {
            if («!isVowel(s[l])») l++;  //~b| Not a vowel: leave it alone
            else if (!isVowel(s[r])) «r--»;  //~c| Same on the right side
            else «swap(s[l++], s[r--])»;  //~d| Both are vowels: swap, then step inward
        }
        return s;  //~e| The pointers met, so every vowel is placed
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Each letter is visited once by one of the two pointers.', 'Swaps happen in place, apart from the returned string.'],
  say: 'I use two pointers from both ends. Each pointer skips letters that are not vowels. When both stand on vowels, I swap them and move both inward. When the pointers meet, all vowels are reversed and everything else is untouched.',
  brute: ['Collect the vowels in a list, then refill from the back', 'O(n) time, O(n) space'],
  trap: 'Capital vowels count too.',
  quiz: ['When do both pointers move at the same time?', 'Only after a swap of two vowels', 'On every step', 'When neither letter is a vowel'],
  ex: ['s = "leetcode"', '"leotcede"'],
  tests: r`ck("leetcode", Solution().reverseVowels("leetcode"), "leotcede");
ck("IceCreAm", Solution().reverseVowels("IceCreAm"), "AceCreIm");
ck("hello", Solution().reverseVowels("hello"), "holle");
ck("no vowels", Solution().reverseVowels("xyz"), "xyz");
ck("one letter", Solution().reverseVowels("a"), "a");`,
},
{
  id: 6, lc: 151, slug: 'reverse-words-in-a-string', name: 'Reverse Words in a String', diff: 'Medium',
  topic: 'arrays', also: ['Two Pointers'],
  phrase: 'Read a word, stick it in front',
  picture: 'Word cards dealt one by one, each new card slid to the front of the row.',
  ask: 'Return the words in reverse order, with single spaces and no spaces at the ends.',
  steps: ['Read words one at a time, ignoring spaces', 'Put each new word before the answer so far', 'Add one space only when the answer is not empty'],
  code: r`class Solution {
public:
    string reverseWords(string s) {
        «stringstream ss(s)»;  //~a| A stream skips any number of spaces for us
        string word, ans;
        while («ss >> word»)  //~b| Pull out the next clean word
            ans = ans.empty() ? word : «word + " " + ans»;  //~c| The newest word goes in front
        return ans;  //~d| Never has extra spaces
    }
};`,
  time: 'O(n · w)', space: 'O(n)', why: ['Each of the w words rebuilds the answer. Reversing in place brings this to O(n).', 'The stream and the answer each hold a copy.'],
  say: 'I read the words with a string stream, which skips extra spaces automatically. Each new word goes in front of the answer with one space between. After the last word, the order is reversed. If asked to optimise, I would reverse the whole string and then reverse each word in place.',
  trap: 'Extra spaces at the start, middle or end must disappear.',
  quiz: ['What does the stringstream save us from?', 'Handling extra spaces by hand', 'Reversing each letter', 'Sorting the words'],
  ex: ['s = "  the sky   is blue "', '"blue is sky the"'],
  tests: r`ck("the sky is blue", Solution().reverseWords("the sky is blue"), "blue is sky the");
ck("extra spaces", Solution().reverseWords("  the sky   is blue "), "blue is sky the");
ck("one word", Solution().reverseWords("  hello  "), "hello");`,
},
{
  id: 7, lc: 238, slug: 'product-of-array-except-self', name: 'Product of Array Except Self', diff: 'Medium',
  topic: 'arrays', also: ['Prefix Sum'],
  phrase: 'Left product × right product',
  picture: 'You stand in a queue: multiply everyone on your left by everyone on your right, and skip yourself.',
  ask: 'For each position, give the product of all the other numbers, without using division.',
  steps: ['Go left to right: store the product of everything before i', 'Go right to left: carry the product of everything after i', 'Multiply the two at each position'],
  code: r`class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> ans(n, 1);
        int left = 1, right = 1;
        for (int i = 0; i < n; i++) {
            «ans[i] = left»;  //~a| Product of everything before i
            «left *= nums[i]»;  //~b| Now include nums[i] for the next position
        }
        for (int i = «n - 1»; i >= 0; i--) {
            «ans[i] *= right»;  //~c| Multiply by everything after i
            right *= nums[i];  //~d| Now include nums[i] for the position before
        }
        return ans;  //~e| No division, so zeros are safe
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Two straight passes over the array.', 'Only two running products, apart from the output array.'],
  say: 'The answer at i is the product of everything on its left times the product of everything on its right. In a first pass I store the left products in the answer. In a second pass from the right I carry a running product and multiply it in. No division is needed, so zeros cause no trouble.',
  brute: ['For each index, multiply all the others', 'O(n²)'],
  trap: 'Set ans[i] before updating the running product, or the number itself sneaks in.',
  quiz: ['Why not divide the total product by nums[i]?', 'Division is banned and breaks on zeros', 'It would be slower than O(n)', 'It needs a hash map'],
  ex: ['nums = [1,2,3,4]', '[24,12,8,6]'],
  tests: r`ck("[1,2,3,4]", Solution().productExceptSelf(L(vi{1,2,3,4})), vi{24,12,8,6});
ck("one zero", Solution().productExceptSelf(L(vi{-1,1,0,-3,3})), vi{0,0,9,0,0});
ck("two zeros", Solution().productExceptSelf(L(vi{0,4,0})), vi{0,0,0});`,
},
{
  id: 8, lc: 334, slug: 'increasing-triplet-subsequence', name: 'Increasing Triplet Subsequence', diff: 'Medium',
  topic: 'greedy', also: ['Arrays and Strings'],
  phrase: 'Smallest, second smallest... anything bigger wins',
  picture: 'A podium with bronze and silver already standing. Anyone taller takes gold.',
  ask: 'Decide whether three numbers exist, in order, where each is larger than the one before.',
  steps: ['Keep first as the smallest number so far', 'Keep second as the smallest number that has something smaller before it', 'A number above second completes the triplet'],
  code: r`class Solution {
public:
    bool increasingTriplet(vector<int>& nums) {
        int first = INT_MAX, second = INT_MAX;
        for (int x : nums) {
            if («x <= first») first = x;  //~a| A better starting number
            else if («x <= second») second = x;  //~b| Bigger than first: a better middle number
            else «return true»;  //~c| Bigger than both: first < second < x
        }
        return false;  //~d| Nobody ever beat second
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['One pass with two comparisons per number.', 'Just two variables.'],
  say: 'I keep two values: the smallest number so far, and the smallest number that has something smaller before it. If the current number is bigger than both, I have a triplet. Updating first later does not break anything, because second still remembers that a smaller number came before it.',
  brute: ['Try every group of three', 'O(n³)'],
  trap: 'Use <= and not <. With equal numbers like [1,1,1], < would give a false triplet.',
  quiz: ['If first is updated after second, is the answer still valid?', 'Yes, second still had a smaller number before it', 'No, second must be reset', 'Only if the array is sorted'],
  ex: ['nums = [2,1,5,0,4,6]', 'true'],
  tests: r`ck("[2,1,5,0,4,6]", Solution().increasingTriplet(L(vi{2,1,5,0,4,6})), true);
ck("[1,2,3,4,5]", Solution().increasingTriplet(L(vi{1,2,3,4,5})), true);
ck("[5,4,3,2,1]", Solution().increasingTriplet(L(vi{5,4,3,2,1})), false);
ck("all equal", Solution().increasingTriplet(L(vi{1,1,1,1})), false);
ck("[1,5,0,3]", Solution().increasingTriplet(L(vi{1,5,0,3})), false);`,
},
{
  id: 9, lc: 443, slug: 'string-compression', name: 'String Compression', diff: 'Medium',
  topic: 'arrays', also: ['Two Pointers'],
  phrase: 'Count the run, write letter, write count',
  picture: 'A squeezer that presses "aaaa" into a small "a4" box.',
  ask: 'Compress the array in place: each run becomes its letter, followed by its length when that is above 1. Return the new length.',
  steps: ['Mark where the run starts and move i to its end', 'Write the letter once', 'If the run is longer than 1, write the count digit by digit'],
  code: r`class Solution {
public:
    int compress(vector<char>& chars) {
        int n = chars.size(), write = 0, i = 0;
        while (i < n) {
            char c = chars[i];
            int start = i;
            while (i < n && «chars[i] == c») i++;  //~a| Run to the end of this group
            «chars[write++] = c»;  //~b| Write the letter once
            int count = «i - start»;
            if («count > 1»)  //~c| A single letter gets no number
                for (char d : to_string(count))
                    chars[write++] = d;  //~d| 12 is written as '1' then '2'
        }
        return write;  //~e| The new length
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['The read index only moves forward.', 'We overwrite the input. The count has at most 4 digits.'],
  say: 'I use a read pointer and a write pointer. The read pointer runs to the end of each group of equal letters. Then I write the letter once, and if the group is longer than one, I write the digits of its count. The write pointer never overtakes the read pointer, so doing it in place is safe.',
  trap: 'Counts of 10 or more take several cells, and a run of 1 has no number.',
  quiz: ['Why is overwriting the array safe?', 'The compressed run is never longer than the run', 'The array is copied first', 'The letters are sorted'],
  ex: ['chars = [a,a,b,b,c,c,c]', '6'],
  tests: r`auto f=[](string s){ vector<char> v(s.begin(),s.end()); int k=Solution().compress(v); return string(v.begin(),v.begin()+k); };
ck("aabbccc", f("aabbccc"), "a2b2c3");
ck("a", f("a"), "a");
ck("a + 12 b", f("abbbbbbbbbbbb"), "ab12");
ck("abc", f("abc"), "abc");`,
},
{
  id: 10, lc: 283, slug: 'move-zeroes', name: 'Move Zeroes', diff: 'Easy',
  topic: 'twoptr', also: ['Arrays and Strings'],
  phrase: 'Swap every non-zero to the front desk',
  picture: 'A front desk that calls each real number forward while zeros drift to the back.',
  ask: 'Move every zero to the end, in place, and keep the order of the other numbers.',
  steps: ['Keep pos as the next front seat', 'Scan with i through the array', 'On a non-zero, swap it into pos and move pos'],
  code: r`class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        int pos = 0;  //~a| The next seat for a non-zero number
        for (int i = 0; i < nums.size(); i++) {
            if («nums[i] != 0»)  //~b| Found a real number
                «swap(nums[i], nums[pos++])»;  //~c| Seat it, and the zero moves back
        }
    }  //~d| Everything from pos onward is zero
};`,
  time: 'O(n)', space: 'O(1)', why: ['One scan, with at most one swap per number.', 'Swaps happen in place.'],
  say: 'I keep a pointer pos for where the next non-zero number belongs. As I scan, each non-zero number is swapped into pos and pos moves on. The non-zero numbers keep their order and the zeros end up at the back. It is one pass with constant space.',
  brute: ['Copy the non-zeros to a new array and fill with zeros', 'O(n) time, O(n) space'],
  trap: 'The order of non-zero numbers must stay the same, so do not swap with the last element.',
  quiz: ['What does pos point at?', 'The next place for a non-zero number', 'The last zero found', 'The middle of the array'],
  ex: ['nums = [0,1,0,3,12]', '[1,3,12,0,0]'],
  tests: r`auto f=[](vi v){ Solution().moveZeroes(v); return v; };
ck("[0,1,0,3,12]", f({0,1,0,3,12}), vi{1,3,12,0,0});
ck("[0]", f({0}), vi{0});
ck("no zeros", f({1,2,3}), vi{1,2,3});
ck("zeros first", f({0,0,1}), vi{1,0,0});`,
},
{
  id: 11, lc: 392, slug: 'is-subsequence', name: 'Is Subsequence', diff: 'Easy',
  topic: 'twoptr', also: ['Arrays and Strings'],
  phrase: 'Tick off the shopping list as you walk the aisle',
  picture: 'A shopper walking down aisle t, ticking off list s in order.',
  ask: 'Decide whether s can be made from t by deleting letters without changing the order.',
  steps: ['Point i at the first letter of s', 'Walk through every letter of t', 'On a match, move i forward', 'All ticked off means i reached the end of s'],
  code: r`class Solution {
public:
    bool isSubsequence(string s, string t) {
        int i = 0;  //~a| The letter of s we are looking for
        for (char c : t)
            if (i < s.size() && «s[i] == c»)  //~b| Found it, so look for the next one
                «i++»;  //~c| Tick it off the list
        return «i == s.size()»;  //~d| True only if the whole list is ticked
    }
};`,
  time: 'O(m)', space: 'O(1)', why: ['m is the length of t, and we read it once.', 'One index.'],
  say: 'I keep a pointer on the letter of s that I need next. I walk through t, and whenever the current letter matches, I move the pointer. At the end, s is a subsequence if the pointer has passed its last letter. Taking the earliest match is always safe.',
  trap: 'An empty s is always a subsequence. The bounds check on i also prevents reading past the end.',
  quiz: ['Which pointer moves on every step?', 'The one walking through t', 'The one on s', 'Neither moves'],
  ex: ['s = "abc", t = "ahbgdc"', 'true'],
  tests: r`ck("abc in ahbgdc", Solution().isSubsequence("abc","ahbgdc"), true);
ck("axc in ahbgdc", Solution().isSubsequence("axc","ahbgdc"), false);
ck("empty s", Solution().isSubsequence("","ahbgdc"), true);
ck("empty t", Solution().isSubsequence("a",""), false);`,
},
{
  id: 12, lc: 11, slug: 'container-with-most-water', name: 'Container With Most Water', diff: 'Medium',
  topic: 'twoptr', also: ['Greedy'],
  phrase: 'Move the shorter wall, it is the leak',
  picture: 'Two walls holding water. The short one leaks, so that is the one you replace.',
  ask: 'Pick two walls that hold the most water between them.',
  steps: ['Start with the widest pair of walls', 'Area = width × shorter wall, so update the best', 'Move the shorter wall inward and repeat'],
  code: r`class Solution {
public:
    int maxArea(vector<int>& height) {
        int l = 0, r = height.size() - 1, best = 0;  //~a| Start as wide as possible
        while (l < r) {
            int area = «(r - l) * min(height[l], height[r])»;  //~b| Water only reaches the shorter wall
            best = max(best, area);
            if («height[l] < height[r]») l++;  //~c| The shorter wall limits us, so drop it
            else «r--»;
        }
        return best;  //~d| Every useful pair was considered
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Each step moves one pointer inward.', 'Three variables.'],
  say: 'I start with the two outermost walls, which gives the greatest width. The area is the width times the shorter wall. Then I move the shorter wall inward, because keeping it can only give less: the width shrinks and the height is still limited by it. I track the best area until the walls meet.',
  brute: ['Check every pair of walls', 'O(n²)'],
  trap: 'Moving the taller wall can never help, so always move the shorter one.',
  quiz: ['Why move the shorter wall?', 'With it, no narrower pair can hold more', 'It is always closer to the middle', 'The taller wall must stay fixed forever'],
  ex: ['height = [1,8,6,2,5,4,8,3,7]', '49'],
  tests: r`ck("[1,8,6,2,5,4,8,3,7]", Solution().maxArea(L(vi{1,8,6,2,5,4,8,3,7})), 49);
ck("[1,1]", Solution().maxArea(L(vi{1,1})), 1);
ck("[4,3,2,1,4]", Solution().maxArea(L(vi{4,3,2,1,4})), 16);`,
},
{
  id: 13, lc: 1679, slug: 'max-number-of-k-sum-pairs', name: 'Max Number of K-Sum Pairs', diff: 'Medium',
  topic: 'twoptr', also: ['Hash Maps'],
  phrase: 'Sort, then pair small with big',
  picture: 'Dancers lined up by height, matching the shortest with the tallest.',
  ask: 'Remove pairs that add up to k. Count the most pairs you can remove.',
  steps: ['Sort the numbers', 'Add the smallest and the largest', 'Equal to k: count it and move both', 'Too small: move left. Too big: move right'],
  code: r`class Solution {
public:
    int maxOperations(vector<int>& nums, int k) {
        «sort(nums.begin(), nums.end())»;  //~a| Sorting tells us which way to move
        int l = 0, r = nums.size() - 1, pairs = 0;
        while (l < r) {
            int sum = nums[l] + nums[r];
            if (sum == k) { pairs++; «l++; r--;» }  //~b| Both numbers are used up
            else if («sum < k») l++;  //~c| Need something bigger
            else r--;  //~d| Need something smaller
        }
        return pairs;  //~e| No numbers left to pair
    }
};`,
  time: 'O(n log n)', space: 'O(1)', why: ['Sorting dominates. The pointer walk is O(n).', 'Two pointers, ignoring the stack space used by the sort.'],
  say: 'I sort the array and put pointers at both ends. If the two numbers sum to k, I count a pair and move both. If the sum is too small, I move the left pointer to get something bigger. If it is too big, I move the right one. A hash map gives O(n) time in exchange for O(n) space.',
  brute: ['For each number, search the rest for its partner', 'O(n²)'],
  trap: 'Each number can be used once, so both pointers must move after a match.',
  quiz: ['The sum is smaller than k. What do you do?', 'Move the left pointer right', 'Move the right pointer left', 'Move both pointers'],
  ex: ['nums = [3,1,3,4,3], k = 6', '1'],
  tests: r`ck("[3,1,3,4,3], 6", Solution().maxOperations(L(vi{3,1,3,4,3}),6), 1);
ck("[1,2,3,4], 5", Solution().maxOperations(L(vi{1,2,3,4}),5), 2);
ck("no pair", Solution().maxOperations(L(vi{1,1}),5), 0);`,
},
{
  id: 14, lc: 643, slug: 'maximum-average-subarray-i', name: 'Maximum Average Subarray I', diff: 'Easy',
  topic: 'window', also: [],
  phrase: 'Fixed window: add the new, drop the old',
  picture: 'A train window of fixed width: one tree enters as another leaves.',
  ask: 'Find the largest average of any k numbers in a row.',
  steps: ['Add up the first k numbers', 'Slide: add the entering number, subtract the leaving one', 'Keep the largest sum and divide by k once'],
  code: r`class Solution {
public:
    double findMaxAverage(vector<int>& nums, int k) {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += nums[i];  //~a| Build the first window
        int best = sum;
        for (int i = «k»; i < nums.size(); i++) {
            sum += «nums[i] - nums[i - k]»;  //~b| New one in, old one out
            «best = max(best, sum)»;  //~c| The best sum also has the best average
        }
        return «(double)best / k»;  //~d| Divide once, at the end
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Each number enters once and leaves once.', 'Only the running sum and the best sum.'],
  say: 'The window size is fixed, so I sum the first k numbers and then slide. Each slide adds the number that enters and subtracts the one that leaves. I track the maximum sum, because the largest sum also gives the largest average, and I divide by k at the end.',
  brute: ['Recompute the sum of every window', 'O(n · k)'],
  trap: 'Start best with the first window and not with 0, because all numbers may be negative.',
  quiz: ['Which index leaves when nums[i] enters?', 'i - k', 'i - k + 1', 'i - 1'],
  ex: ['nums = [1,12,-5,-6,50,3], k = 4', '12.75'],
  tests: r`ck("[1,12,-5,-6,50,3], 4", Solution().findMaxAverage(L(vi{1,12,-5,-6,50,3}),4), 12.75);
ck("[5], 1", Solution().findMaxAverage(L(vi{5}),1), 5.0);
ck("negatives", Solution().findMaxAverage(L(vi{-3,-1,-4}),2), -2.0);`,
},
{
  id: 15, lc: 1456, slug: 'maximum-number-of-vowels-in-a-substring-of-given-length', name: 'Maximum Number of Vowels in a Substring of Given Length', diff: 'Medium',
  topic: 'window', also: ['Arrays and Strings'],
  phrase: 'Vowel enters +1, vowel leaves −1',
  picture: 'A turnstile that clicks up when a vowel walks in and down when one walks out.',
  ask: 'Among all substrings of length k, find the most vowels any of them has.',
  steps: ['A letter enters: +1 if it is a vowel', 'Once past k letters, one leaves: −1 if it was a vowel', 'Track the highest count'],
  code: r`class Solution {
    bool isVowel(char c) {
        return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
    }
public:
    int maxVowels(string s, int k) {
        int count = 0, best = 0;
        for (int i = 0; i < s.size(); i++) {
            «count += isVowel(s[i])»;  //~a| true adds 1, false adds 0
            if («i >= k») count -= «isVowel(s[i - k])»;  //~b| The letter that falls out of the window
            best = max(best, count);  //~c| Remember the best window
        }
        return best;  //~d| Can never be more than k
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Each letter enters and leaves once.', 'Two counters.'],
  say: 'This is a fixed-size sliding window. I add one when a vowel enters on the right, and subtract one when a vowel leaves on the left, k positions back. After every step I update the maximum count. Each letter is handled twice at most, so it is linear.',
  brute: ['Count the vowels in every substring of length k', 'O(n · k)'],
  trap: 'Only subtract when i >= k, because before that nothing has left the window.',
  quiz: ['When does the first letter leave?', 'When i equals k', 'When i equals k - 1', 'When i equals 1'],
  ex: ['s = "abciiidef", k = 3', '3'],
  tests: r`ck("abciiidef, 3", Solution().maxVowels("abciiidef",3), 3);
ck("aeiou, 2", Solution().maxVowels("aeiou",2), 2);
ck("leetcode, 3", Solution().maxVowels("leetcode",3), 2);
ck("rhythms, 4", Solution().maxVowels("rhythms",4), 0);`,
},
{
  id: 16, lc: 1004, slug: 'max-consecutive-ones-iii', name: 'Max Consecutive Ones III', diff: 'Medium',
  topic: 'window', also: [],
  phrase: 'Stretch until k + 1 zeros, then shrink',
  picture: 'A rubber band that can cover only k holes before its left end snaps forward.',
  ask: 'You may flip at most k zeros into ones. Find the longest run of ones you can get.',
  steps: ['Expand right and count zeros', 'More than k zeros: move left until it is fine again', 'The window size is a candidate answer'],
  code: r`class Solution {
public:
    int longestOnes(vector<int>& nums, int k) {
        int left = 0, zeros = 0, best = 0;
        for (int right = 0; right < nums.size(); right++) {
            if («nums[right] == 0») zeros++;  //~a| Expand, and spend one flip on a zero
            while («zeros > k») {  //~b| Too many zeros, so the window is broken
                if (nums[left] == 0) «zeros--»;
                left++;  //~c| Shrink from the left
            }
            best = max(best, «right - left + 1»);  //~d| A valid window, so measure it
        }
        return best;
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['left and right each move forward at most n times.', 'Three counters.'],
  say: 'I turn the problem into finding the longest window with at most k zeros. I expand the right end and count zeros. When there are more than k, I move the left end until the window is valid again. After each step the window is valid, so I update the best length.',
  brute: ['For each start, extend until k + 1 zeros', 'O(n²)'],
  trap: 'Do not actually flip anything. Counting the zeros is enough.',
  quiz: ['What is the window really looking for?', 'The longest stretch with at most k zeros', 'Exactly k ones', 'The shortest stretch with k zeros'],
  ex: ['nums = [1,1,0,0,1,1,1,0,1], k = 1', '5'],
  tests: r`ck("[1,1,0,0,1,1,1,0,1], 1", Solution().longestOnes(L(vi{1,1,0,0,1,1,1,0,1}),1), 5);
ck("[1,1,1,0,0,0,1,1,1,1,0], 2", Solution().longestOnes(L(vi{1,1,1,0,0,0,1,1,1,1,0}),2), 6);
ck("k = 0", Solution().longestOnes(L(vi{0,1,1,0}),0), 2);
ck("all zeros, k = 0", Solution().longestOnes(L(vi{0,0}),0), 0);`,
},
{
  id: 17, lc: 1493, slug: 'longest-subarray-of-1s-after-deleting-one-element', name: "Longest Subarray of 1's After Deleting One Element", diff: 'Medium',
  topic: 'window', also: [],
  phrase: 'One zero allowed, and one seat always lost',
  picture: 'A bench of ones that can hide a single zero, but someone always has to stand up.',
  ask: 'You must delete exactly one element. Find the longest run of ones left behind.',
  steps: ['Expand right and count zeros', 'Shrink while there is more than one zero', 'The answer is window size − 1, for the deleted element'],
  code: r`class Solution {
public:
    int longestSubarray(vector<int>& nums) {
        int left = 0, zeros = 0, best = 0;
        for (int right = 0; right < nums.size(); right++) {
            if (nums[right] == 0) zeros++;  //~a| Expand the window
            while («zeros > 1»)  //~b| Only one element can be deleted
                if («nums[left++] == 0») zeros--;  //~c| Shrink until one zero remains
            best = max(best, «right - left»);  //~d| No + 1, because one element is deleted
        }
        return best;
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Both ends of the window only move right.', 'Three counters.'],
  say: 'This is the same as Max Consecutive Ones with k equal to 1. I keep a window with at most one zero. The deletion is compulsory, so the length is right minus left, without the plus one. That also handles the case where every element is one.',
  brute: ['Delete each element in turn and find the longest run', 'O(n²)'],
  trap: 'All ones: [1,1,1] gives 2 and not 3, because one element must go.',
  quiz: ['Why right - left and not right - left + 1?', 'One element of the window is always deleted', 'The window starts at 1', 'The last element does not count'],
  ex: ['nums = [0,1,1,1,0,1,1,0,1]', '5'],
  tests: r`ck("[0,1,1,1,0,1,1,0,1]", Solution().longestSubarray(L(vi{0,1,1,1,0,1,1,0,1})), 5);
ck("[1,1,0,1]", Solution().longestSubarray(L(vi{1,1,0,1})), 3);
ck("all ones", Solution().longestSubarray(L(vi{1,1,1})), 2);
ck("all zeros", Solution().longestSubarray(L(vi{0,0,0})), 0);`,
},
{
  id: 18, lc: 1732, slug: 'find-the-highest-altitude', name: 'Find the Highest Altitude', diff: 'Easy',
  topic: 'arrays', also: ['Prefix Sum'],
  phrase: 'Keep climbing, remember the peak',
  picture: 'A biker on a hilly road who plants a flag at the highest point.',
  ask: 'A biker starts at height 0. Given each climb or drop, find the highest point reached.',
  steps: ['Start at height 0', 'Add each gain to the current height', 'Remember the highest height'],
  code: r`class Solution {
public:
    int largestAltitude(vector<int>& gain) {
        int height = 0, best = «0»;  //~a| The start counts as a height too
        for (int g : gain) {
            «height += g»;  //~b| Running total, which is a prefix sum
            «best = max(best, height)»;  //~c| Plant the flag if this is higher
        }
        return best;
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['One pass over the gains.', 'Two variables.'],
  say: 'The height at any point is the running sum of the gains, so this is a prefix sum. I keep the current height and the best height, both starting at zero because the trip starts at sea level. After each gain I update both.',
  trap: 'If every gain is negative, the answer is 0, the starting point.',
  quiz: ['Why does best start at 0?', 'The biker starts at altitude 0', 'Altitudes are never negative', 'To avoid overflow'],
  ex: ['gain = [-5,1,5,0,-7]', '1'],
  tests: r`ck("[-5,1,5,0,-7]", Solution().largestAltitude(L(vi{-5,1,5,0,-7})), 1);
ck("only down", Solution().largestAltitude(L(vi{-4,-3,-2,-1})), 0);
ck("[3,2]", Solution().largestAltitude(L(vi{3,2})), 5);`,
},
{
  id: 19, lc: 724, slug: 'find-pivot-index', name: 'Find Pivot Index', diff: 'Easy',
  topic: 'arrays', also: ['Prefix Sum'],
  phrase: 'Balance the seesaw: left = total − left − me',
  picture: 'A seesaw with you as the hinge. Is the weight on both sides equal?',
  ask: 'Find the leftmost index where the sum on its left equals the sum on its right.',
  steps: ['Find the total sum', 'At each index, right = total − left − nums[i]', 'If left equals right, that is the pivot', 'Otherwise add nums[i] to left'],
  code: r`class Solution {
public:
    int pivotIndex(vector<int>& nums) {
        int total = «accumulate(nums.begin(), nums.end(), 0)»;  //~a| Weigh everything once
        int left = 0;
        for (int i = 0; i < nums.size(); i++) {
            if (left == «total - left - nums[i]») return i;  //~b| Both sides weigh the same
            «left += nums[i]»;  //~c| This number joins the left side
        }
        return -1;  //~d| It never balanced
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['One pass for the total and one pass to test.', 'Two sums.'],
  say: 'I compute the total sum first. Then I walk through the array with a running left sum. The right sum is the total minus the left sum minus the current number. The first index where left equals right is the answer. If none matches, I return minus one.',
  brute: ['Sum both sides again for every index', 'O(n²)'],
  trap: 'Test before adding nums[i] to left, because the pivot belongs to neither side.',
  quiz: ['How do we get the right sum without a second loop?', 'total − left − nums[i]', 'total − left', 'left + nums[i]'],
  ex: ['nums = [1,7,3,6,5,6]', '3'],
  tests: r`ck("[1,7,3,6,5,6]", Solution().pivotIndex(L(vi{1,7,3,6,5,6})), 3);
ck("[1,2,3]", Solution().pivotIndex(L(vi{1,2,3})), -1);
ck("[2,1,-1]", Solution().pivotIndex(L(vi{2,1,-1})), 0);`,
},
{
  id: 20, lc: 2215, slug: 'find-the-difference-of-two-arrays', name: 'Find the Difference of Two Arrays', diff: 'Easy',
  topic: 'hash', also: [],
  phrase: 'Two guest lists: who is missing from the other?',
  picture: 'Two party hosts comparing guest lists and circling the names only one of them has.',
  ask: 'List the distinct numbers that appear only in the first array, and those that appear only in the second.',
  steps: ['Turn both arrays into sets', 'Collect numbers of set 1 that set 2 does not have', 'Do the same the other way round'],
  code: r`class Solution {
public:
    vector<vector<int>> findDifference(vector<int>& nums1, vector<int>& nums2) {
        «unordered_set<int> a(nums1.begin(), nums1.end())»;  //~a| Sets remove duplicates
        unordered_set<int> b(nums2.begin(), nums2.end());
        vector<vector<int>> ans(2);
        for (int x : a)
            if («!b.count(x)») ans[0].push_back(x);  //~b| Only on the first list
        for (int x : b)
            if (!a.count(x)) «ans[1].push_back(x)»;  //~c| Only on the second list
        return ans;  //~d| Any order is accepted
    }
};`,
  time: 'O(n + m)', space: 'O(n + m)', why: ['Building sets and checking membership is O(1) on average per number.', 'Both sets are stored.'],
  say: 'I put each array into a hash set, which removes duplicates and gives constant-time lookup on average. Then I collect the elements of the first set that are missing from the second, and the other way round. The total time is linear.',
  brute: ['Search the other array for every number', 'O(n · m)'],
  trap: 'The answer must not contain duplicates. Loop over the sets and not the arrays.',
  quiz: ['Why loop over the sets and not the arrays?', 'To avoid duplicate answers', 'Because sets are sorted', 'Arrays cannot be looped twice'],
  ex: ['nums1 = [1,2,3], nums2 = [2,4,6]', '[[1,3],[4,6]]'],
  tests: r`auto f=[](vi a, vi b){ auto r=Solution().findDifference(a,b); for(auto& x:r) sort(x.begin(),x.end()); return r; };
ck("[1,2,3] [2,4,6]", f({1,2,3},{2,4,6}), vvi{{1,3},{4,6}});
ck("duplicates", f({1,2,3,3},{1,1,2,2}), vvi{{3},{}});`,
},
{
  id: 21, lc: 1207, slug: 'unique-number-of-occurrences', name: 'Unique Number of Occurrences', diff: 'Easy',
  topic: 'hash', also: [],
  phrase: 'Count, then check no two counts match',
  picture: 'Trophies handed out by how often you showed up. No two people may hold the same trophy.',
  ask: 'Decide whether every number appears a different number of times.',
  steps: ['Count each number in a map', 'Put all the counts into a set', 'Same size means every count is unique'],
  code: r`class Solution {
public:
    bool uniqueOccurrences(vector<int>& arr) {
        unordered_map<int, int> freq;
        for (int x : arr) «freq[x]++»;  //~a| How often does each number appear?
        unordered_set<int> counts;
        for (auto& p : freq) «counts.insert(p.second)»;  //~b| Keep only the counts
        return «counts.size() == freq.size()»;  //~c| A repeated count makes the set smaller
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['One pass to count and one pass over the counts.', 'The map and set hold up to n entries.'],
  say: 'I count the occurrences with a hash map. Then I insert all the counts into a set. A set drops duplicates, so if its size equals the number of distinct values, every count is unique.',
  trap: 'Compare the counts and not the numbers themselves.',
  quiz: ['The set is smaller than the map. What does it mean?', 'Two numbers share the same count', 'A number is missing', 'The array is sorted'],
  ex: ['arr = [1,2,2,1,1,3]', 'true'],
  tests: r`ck("[1,2,2,1,1,3]", Solution().uniqueOccurrences(L(vi{1,2,2,1,1,3})), true);
ck("[1,2]", Solution().uniqueOccurrences(L(vi{1,2})), false);
ck("[-3,0,1,-3,1,1,1,-3,10,0]", Solution().uniqueOccurrences(L(vi{-3,0,1,-3,1,1,1,-3,10,0})), true);`,
},
{
  id: 22, lc: 1657, slug: 'determine-if-two-strings-are-close', name: 'Determine if Two Strings Are Close', diff: 'Medium',
  topic: 'hash', also: ['Arrays and Strings'],
  phrase: 'Same letters, same bag of counts',
  picture: 'Two costume bags: the same costumes in both, and the same pile sizes, whoever wears them.',
  ask: 'You may swap positions, or swap all of one letter with all of another. Can word1 become word2?',
  steps: ['Count the letters of both words', 'Both words must use the same set of letters', 'Sort the counts: they must match'],
  code: r`class Solution {
public:
    bool closeStrings(string word1, string word2) {
        vector<int> a(26), b(26);
        for (char c : word1) «a[c - 'a']++»;  //~a| Count every letter
        for (char c : word2) b[c - 'a']++;
        for (int i = 0; i < 26; i++)
            if («(a[i] == 0) != (b[i] == 0)») return false;  //~b| A letter used by only one word can never be created
        «sort(a.begin(), a.end())»;  //~c| Counts can be traded between letters
        sort(b.begin(), b.end());
        return «a == b»;  //~d| Same bag of counts
    }
};`,
  time: 'O(n + m)', space: 'O(1)', why: ['Counting is linear, and sorting 26 numbers is constant work.', 'Two arrays of 26 counts.'],
  say: 'The first operation means order does not matter. The second means counts can be traded between letters that already exist. So two conditions are enough: both words use the same set of letters, and their sorted counts are equal. I check both with arrays of size 26.',
  trap: '"uau" and "ssx" have matching counts but different letters, so the answer is false.',
  quiz: ['Why must the letter sets match?', 'No operation can create a new letter', 'The words must be anagrams', 'Because the counts are sorted'],
  ex: ['word1 = "cabbba", word2 = "abbccc"', 'true'],
  tests: r`ck("cabbba, abbccc", Solution().closeStrings("cabbba","abbccc"), true);
ck("abc, bca", Solution().closeStrings("abc","bca"), true);
ck("a, aa", Solution().closeStrings("a","aa"), false);
ck("uau, ssx", Solution().closeStrings("uau","ssx"), false);`,
},
{
  id: 23, lc: 2352, slug: 'equal-row-and-column-pairs', name: 'Equal Row and Column Pairs', diff: 'Medium',
  topic: 'hash', also: [],
  phrase: 'File the rows, look up the columns',
  picture: 'A filing cabinet with one folder per row. Every column goes looking for its twin.',
  ask: 'Count the pairs where a row and a column hold the same numbers in the same order.',
  steps: ['Store each row in a map with its count', 'Build each column as a list', 'Add how many rows match that column'],
  code: r`class Solution {
public:
    int equalPairs(vector<vector<int>>& grid) {
        int n = grid.size(), ans = 0;
        «map<vector<int>, int> rows»;
        for (auto& row : grid) «rows[row]++»;  //~a| The whole row is the key
        for (int c = 0; c < n; c++) {
            vector<int> col;
            for (int r = 0; r < n; r++) col.push_back(«grid[r][c]»);  //~b| Read the column from top to bottom
            if (rows.count(col)) «ans += rows[col]»;  //~c| Duplicate rows each count
        }
        return ans;
    }
};`,
  time: 'O(n² log n)', space: 'O(n²)', why: ['n rows and n columns, each with O(log n) map comparisons of length n.', 'All the rows are stored in the map.'],
  say: 'I store every row in a map with how many times it appears. Then I build each column as a vector and look it up. If it exists, I add its count, because the same row can appear more than once. This replaces comparing every row with every column.',
  brute: ['Compare every row with every column', 'O(n³)'],
  trap: 'Add the count and not just 1, because identical rows make separate pairs.',
  quiz: ['Two identical rows match one column. How many pairs?', '2', '1', '4'],
  ex: ['grid = [[3,2,1],[1,7,6],[2,7,7]]', '1'],
  tests: r`ck("3x3", Solution().equalPairs(L(vvi{{3,2,1},{1,7,6},{2,7,7}})), 1);
ck("4x4", Solution().equalPairs(L(vvi{{3,1,2,2},{1,4,4,5},{2,4,2,2},{2,4,2,2}})), 3);
ck("1x1", Solution().equalPairs(L(vvi{{5}})), 1);`,
},
]
