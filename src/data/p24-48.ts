import type { Problem } from './types.ts'
const r = String.raw

export const part2: Problem[] = [
{
  id: 24, lc: 2390, slug: 'removing-stars-from-a-string', name: 'Removing Stars From a String', diff: 'Medium',
  topic: 'stack', also: ['Arrays and Strings'],
  phrase: 'A star is the backspace key',
  picture: 'A star-shaped backspace key that eats the letter just before it.',
  ask: 'Each star deletes the nearest letter on its left, and itself. Return what remains.',
  steps: ['Read the letters from left to right', 'A letter: push it on the end', 'A star: pop the last letter'],
  code: r`class Solution {
public:
    string removeStars(string s) {
        string ans;  //~a| The answer string works as a stack
        for (char c : s) {
            if («c == '*'») «ans.pop_back()»;  //~b| Star: delete the latest letter
            else «ans.push_back(c)»;  //~c| Letter: keep it for now
        }
        return ans;  //~d| Already in the right order
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['Each letter is pushed once and popped at most once.', 'The answer can hold all the letters.'],
  say: 'The nearest letter on the left is always the most recent one, so this is last in, first out. I use the answer string itself as a stack. For a letter I push it, and for a star I pop the last letter. What remains is the answer, already in order.',
  brute: ['Find each star and erase two characters from the string', 'O(n²)'],
  trap: 'The problem guarantees that a star always has a letter to delete, so pop_back is safe.',
  quiz: ['Why is a stack a natural fit?', 'A star removes the most recent letter', 'The letters must be sorted', 'Stars come first'],
  ex: ['s = "leet**cod*e"', '"lecoe"'],
  tests: r`ck("leet**cod*e", Solution().removeStars("leet**cod*e"), "lecoe");
ck("erase*****", Solution().removeStars("erase*****"), "");
ck("no stars", Solution().removeStars("abc"), "abc");`,
},
{
  id: 25, lc: 735, slug: 'asteroid-collision', name: 'Asteroid Collision', diff: 'Medium',
  topic: 'stack', also: [],
  phrase: 'Right meets left: the bigger rock survives',
  picture: 'Two grumpy space rocks flying at each other. The bigger one keeps smiling.',
  ask: 'Positive rocks fly right and negative rocks fly left. When two meet, the smaller explodes, and equal ones both explode. What is left?',
  steps: ['A crash needs a right-mover on the stack and a left-mover arriving', 'Pop every smaller rock on top', 'Equal size: both explode', 'If the new rock survives, push it'],
  code: r`class Solution {
public:
    vector<int> asteroidCollision(vector<int>& asteroids) {
        vector<int> st;
        for (int a : asteroids) {
            bool alive = true;
            while (alive && a < 0 && «!st.empty() && st.back() > 0») {  //~a| Only right then left can crash
                if («st.back() < -a») st.pop_back();  //~b| The top is smaller: it explodes, and we keep checking
                else {
                    if («st.back() == -a») st.pop_back();  //~c| Same size: both explode
                    «alive = false»;  //~d| The new rock is gone
                }
            }
            if (alive) «st.push_back(a)»;  //~e| Nobody could stop it
        }
        return st;
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['Each rock is pushed once and popped at most once.', 'The stack can hold every rock.'],
  say: 'I keep the surviving rocks on a stack. A collision happens only when the top moves right and the new rock moves left. While that is true, I pop smaller rocks. If the sizes are equal, both go. If the top is bigger, the new rock is destroyed. If the new rock survives, I push it.',
  brute: ['Keep scanning for neighbouring crashes until none are left', 'O(n²)'],
  trap: 'A left-mover followed by a right-mover never meet: they fly apart.',
  quiz: ['Which pair crashes?', 'Top is positive, new one is negative', 'Top is negative, new one is positive', 'Both are negative'],
  ex: ['asteroids = [5,2,-4,7,-7]', '[5]'],
  tests: r`ck("[5,2,-4,7,-7]", Solution().asteroidCollision(L(vi{5,2,-4,7,-7})), vi{5});
ck("[5,10,-5]", Solution().asteroidCollision(L(vi{5,10,-5})), vi{5,10});
ck("[8,-8]", Solution().asteroidCollision(L(vi{8,-8})), vi{});
ck("[10,2,-5]", Solution().asteroidCollision(L(vi{10,2,-5})), vi{10});
ck("fly apart", Solution().asteroidCollision(L(vi{-2,-1,1,2})), vi{-2,-1,1,2});
ck("chain", Solution().asteroidCollision(L(vi{1,2,3,-9})), vi{-9});`,
},
{
  id: 26, lc: 394, slug: 'decode-string', name: 'Decode String', diff: 'Medium',
  topic: 'stack', also: [],
  phrase: '[ saves my work, ] repeats and glues it',
  picture: 'Nested gift boxes: open the inner one, copy its contents, put them back in the outer box.',
  ask: 'Expand strings like 3[a2[c]], where k[...] means repeat the inside k times.',
  steps: ['Digit: build the number', '"[": save the number and the text so far, then start fresh', '"]": repeat the current text and glue it to the saved text', 'Letter: add it to the current text'],
  code: r`class Solution {
public:
    string decodeString(string s) {
        stack<int> counts;
        stack<string> saved;
        string cur;
        int num = 0;
        for (char c : s) {
            if (isdigit(c)) num = «num * 10 + (c - '0')»;  //~a| Numbers can have several digits
            else if (c == '[') {
                «counts.push(num); saved.push(cur);»  //~b| Remember the outside before going in
                num = 0; cur = "";
            } else if (c == ']') {
                string whole = saved.top(); saved.pop();
                for (int i = 0; i < «counts.top()»; i++) «whole += cur»;  //~c| Repeat the inside after the saved text
                counts.pop();
                «cur = whole»;  //~d| Carry on from the outer level
            } else cur += c;  //~e| A plain letter
        }
        return cur;
    }
};`,
  time: 'O(output)', space: 'O(output)', why: ['The work grows with the length of the decoded string.', 'The saved text can be as long as the answer.'],
  say: 'I use two stacks, one for repeat counts and one for the text built before each bracket. On an opening bracket I save both and start fresh. On a closing bracket I repeat the current text and append it to the saved text. That naturally handles nesting, because the innermost bracket closes first.',
  trap: 'Numbers like 12[a] have more than one digit, so build them with num * 10.',
  quiz: ['What is saved at "["?', 'The count and the text so far', 'Only the count', 'The text inside the bracket'],
  ex: ['s = "3[a2[c]]"', '"accaccacc"'],
  tests: r`ck("3[a2[c]]", Solution().decodeString("3[a2[c]]"), "accaccacc");
ck("3[a]2[bc]", Solution().decodeString("3[a]2[bc]"), "aaabcbc");
ck("2[abc]3[cd]ef", Solution().decodeString("2[abc]3[cd]ef"), "abcabccdcdcdef");
ck("12[a]", Solution().decodeString("12[a]"), "aaaaaaaaaaaa");`,
},
{
  id: 27, lc: 933, slug: 'number-of-recent-calls', name: 'Number of Recent Calls', diff: 'Easy',
  topic: 'stack', also: ['Sliding Window'],
  phrase: 'New call joins, stale calls leave the queue',
  picture: 'A phone with a waiting line. Calls older than 3000 ms walk out of the front.',
  ask: 'On each ping at time t, return how many pings happened in the last 3000 ms, including this one.',
  steps: ['Push the new time at the back', 'Pop from the front while it is older than t − 3000', 'The queue size is the answer'],
  code: r`class RecentCounter {
    queue<int> q;
public:
    RecentCounter() {}

    int ping(int t) {
        «q.push(t)»;  //~a| The newest call joins at the back
        while («q.front() < t - 3000») «q.pop()»;  //~b| The oldest calls sit in front
        return «q.size()»;  //~c| Everyone left is recent
    }
};`,
  time: 'O(1) amortized', space: 'O(3000)', why: ['Each call enters once and leaves once.', 'Times strictly increase, so at most 3001 calls fit in the window.'],
  say: 'The pings arrive in increasing time, so a queue fits well. I push the new time at the back, then remove times from the front that are older than t minus 3000. Everything left is within the window, so the queue size is the answer. Each ping is added and removed once.',
  brute: ['Store all the pings and count the recent ones each time', 'O(n) per ping'],
  trap: 'The range includes t − 3000 itself, so pop only when the time is strictly smaller.',
  quiz: ['Why a queue and not a stack?', 'The oldest call expires first', 'The newest call expires first', 'Calls are sorted by length'],
  ex: ['ping(1), ping(100), ping(3001), ping(3002)', '[1,2,3,3]'],
  tests: r`RecentCounter rc; vi got;
for (int t : {1,100,3001,3002}) got.push_back(rc.ping(t));
ck("1,100,3001,3002", got, vi{1,2,3,3});
RecentCounter r2; r2.ping(1);
ck("big gap", r2.ping(9000), 1);`,
},
{
  id: 28, lc: 649, slug: 'dota2-senate', name: 'Dota2 Senate', diff: 'Medium',
  topic: 'stack', also: ['Greedy'],
  phrase: 'Earlier senator bans the other, then rejoins at the back',
  picture: 'Two lines of senators with buzzers. Whoever buzzes first bans the rival and goes to the back of the line.',
  ask: 'Radiant and Dire senators take turns. Each bans one rival. Which party is left standing?',
  steps: ['Queue the positions of R and D separately', 'Compare both fronts: the smaller position acts first', 'The loser is removed, the winner rejoins at position + n', 'The party that still has senators wins'],
  code: r`class Solution {
public:
    string predictPartyVictory(string senate) {
        queue<int> r, d;
        int n = senate.size();
        for (int i = 0; i < n; i++)
            «senate[i] == 'R' ? r.push(i) : d.push(i)»;  //~a| The position tells us whose turn is first
        while («!r.empty() && !d.empty()») {
            int a = r.front(), b = d.front();
            «r.pop(); d.pop();»  //~b| One of them will be banned
            if («a < b») «r.push(a + n)»;  //~c| R acted first and plays again next round
            else d.push(b + n);  //~d| D acted first and plays again next round
        }
        return «r.empty() ? "Dire" : "Radiant"»;  //~e| Only one party is left
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['Every round removes one senator for good.', 'The two queues hold all the senators.'],
  say: 'The best move is to ban the next opponent who would act. I keep a queue of positions for each party. I compare the two fronts: the smaller position acts first, so the other is banned. The winner goes back in with its position plus n, meaning the next round. The party with senators left wins.',
  trap: 'Add n when a senator rejoins. Otherwise it would act again before the rest of this round.',
  quiz: ['Why push a + n?', 'So the senator acts again only in the next round', 'To count the bans', 'To make the numbers unique'],
  ex: ['senate = "RDD"', '"Dire"'],
  tests: r`ck("RDD", Solution().predictPartyVictory("RDD"), "Dire");
ck("RD", Solution().predictPartyVictory("RD"), "Radiant");
ck("RRDDD", Solution().predictPartyVictory("RRDDD"), "Radiant");
ck("D", Solution().predictPartyVictory("D"), "Dire");`,
},
{
  id: 29, lc: 2095, slug: 'delete-the-middle-node-of-a-linked-list', name: 'Delete the Middle Node of a Linked List', diff: 'Medium',
  topic: 'list', also: ['Two Pointers'],
  phrase: 'Rabbit finishes, turtle is at the middle',
  picture: 'A rabbit hops two nodes while a turtle walks one. When the rabbit is done, the turtle stands just before the middle.',
  ask: 'Remove the middle node, at index n / 2, from a linked list.',
  steps: ['A single node: return nullptr', 'Give fast a head start of two nodes', 'Move slow by 1 and fast by 2', 'slow stops before the middle: skip over it'],
  code: r`class Solution {
public:
    ListNode* deleteMiddle(ListNode* head) {
        if («!head->next») return nullptr;  //~a| The only node is the middle
        ListNode* slow = head;
        ListNode* fast = «head->next->next»;  //~b| The head start keeps slow one node behind the middle
        while («fast && fast->next») {
            slow = slow->next;  //~c| Turtle: one step
            fast = «fast->next->next»;  //~d| Rabbit: two steps
        }
        slow->next = «slow->next->next»;  //~e| Jump over the middle node
        return head;
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['The fast pointer covers the list once.', 'Two pointers.'],
  say: 'I use slow and fast pointers. Fast moves two steps for each step of slow, so when fast reaches the end, slow is at the middle. I need the node before the middle to unlink it, so I give fast a head start of two nodes. Then I make slow skip its next node.',
  brute: ['Count the nodes, then walk to n / 2 − 1', 'O(n), two passes'],
  trap: 'A list with one node becomes empty, so handle it first.',
  quiz: ['Why does fast start two nodes ahead?', 'So slow stops just before the middle', 'To make the loop faster', 'To avoid a null head'],
  ex: ['head = [1,3,4,7,1,2,6]', '[1,3,4,1,2,6]'],
  tests: r`ck("7 nodes", ls(Solution().deleteMiddle(mk({1,3,4,7,1,2,6}))), vi{1,3,4,1,2,6});
ck("4 nodes", ls(Solution().deleteMiddle(mk({1,2,3,4}))), vi{1,2,4});
ck("2 nodes", ls(Solution().deleteMiddle(mk({2,1}))), vi{2});
ck("1 node", ls(Solution().deleteMiddle(mk({1}))), vi{});`,
},
{
  id: 30, lc: 328, slug: 'odd-even-linked-list', name: 'Odd Even Linked List', diff: 'Medium',
  topic: 'list', also: [],
  phrase: 'Two chains, odd and even, then clip them together',
  picture: 'Two conga lines, one for odd seats and one for even seats, that join hands at the end.',
  ask: 'Group the nodes at odd positions first, then the nodes at even positions, keeping their order.',
  steps: ['Start an odd chain and an even chain', 'Link odd to the next odd, and even to the next even', 'Attach the even chain after the odd chain'],
  code: r`class Solution {
public:
    ListNode* oddEvenList(ListNode* head) {
        if (!head) return head;
        ListNode* odd = head;
        ListNode* even = head->next;
        ListNode* evenHead = «even»;  //~a| Remember where the even chain starts
        while («even && even->next») {
            odd->next = «even->next»;  //~b| Skip over the even node
            odd = odd->next;
            even->next = «odd->next»;  //~c| Skip over the odd node
            even = even->next;
        }
        odd->next = «evenHead»;  //~d| Clip the two chains together
        return head;
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Each node is relinked once.', 'Three pointers and no new nodes.'],
  say: 'I split the list into two chains by position. The odd pointer links to every other node, and so does the even pointer. I save the head of the even chain at the start. When the walk ends, I connect the tail of the odd chain to that saved head. No extra memory is used.',
  brute: ['Copy odd and even values to an array and rewrite the list', 'O(n) time, O(n) space'],
  trap: 'It is about positions and not values. Also save evenHead before anything is relinked.',
  quiz: ['Why save evenHead?', 'The odd chain must connect to it at the end', 'It is the new head of the list', 'To count the even nodes'],
  ex: ['head = [1,2,3,4,5]', '[1,3,5,2,4]'],
  tests: r`ck("[1..5]", ls(Solution().oddEvenList(mk({1,2,3,4,5}))), vi{1,3,5,2,4});
ck("[2,1,3,5,6,4,7]", ls(Solution().oddEvenList(mk({2,1,3,5,6,4,7}))), vi{2,3,6,7,1,5,4});
ck("empty", ls(Solution().oddEvenList(mk({}))), vi{});
ck("one", ls(Solution().oddEvenList(mk({9}))), vi{9});`,
},
{
  id: 31, lc: 206, slug: 'reverse-linked-list', name: 'Reverse Linked List', diff: 'Easy',
  topic: 'list', also: [],
  phrase: 'Save next, reverse, move',
  picture: 'A little train whose couplings are turned around one coach at a time.',
  ask: 'Reverse a singly linked list and return its new head.',
  steps: ['Save the next node', 'Turn the current arrow back to prev', 'Move prev and curr one step forward', 'When curr is empty, prev is the new head'],
  code: r`class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;
        while (curr) {
            ListNode* next = «curr->next»;  //~a| Save it, or the rest of the list is lost
            curr->next = «prev»;  //~b| Turn the arrow around
            prev = «curr»;  //~c| prev steps forward
            curr = «next»;  //~d| curr steps forward
        }
        return «prev»;  //~e| curr fell off the end, so prev is the last real node
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Each arrow is turned once.', 'Three pointers.'],
  say: 'I walk through the list with two pointers, prev and curr. At each node I save the next node, point the current node back to prev, and then move both pointers forward. When curr becomes null, prev is standing on the last node, which is the new head.',
  brute: ['Push the nodes on a stack and rebuild', 'O(n) time, O(n) space'],
  trap: 'Return prev. At the end curr is null.',
  quiz: ['What breaks if you do not save next?', 'The rest of the list is lost', 'The list becomes circular', 'prev becomes null'],
  ex: ['head = [1,2,3,4,5]', '[5,4,3,2,1]'],
  tests: r`ck("[1..5]", ls(Solution().reverseList(mk({1,2,3,4,5}))), vi{5,4,3,2,1});
ck("two", ls(Solution().reverseList(mk({1,2}))), vi{2,1});
ck("empty", ls(Solution().reverseList(mk({}))), vi{});`,
},
{
  id: 32, lc: 2130, slug: 'maximum-twin-sum-of-a-linked-list', name: 'Maximum Twin Sum of a Linked List', diff: 'Medium',
  topic: 'list', also: ['Two Pointers'],
  phrase: 'Find the middle, flip the back half, add the twins',
  picture: 'A folded paper strip: once folded in half, each number touches its twin.',
  ask: 'In a list of even length, the first and last nodes are twins, the second and second last too, and so on. Find the largest twin sum.',
  steps: ['Slow and fast pointers find the middle', 'Reverse the second half', 'Walk both halves together and keep the best sum'],
  code: r`class Solution {
public:
    int pairSum(ListNode* head) {
        ListNode *slow = head, *fast = head;
        while (fast && fast->next) {
            «slow = slow->next»;  //~a| slow ends at the start of the second half
            fast = fast->next->next;
        }
        ListNode* prev = nullptr;
        while («slow») {  //~b| Reverse the second half
            ListNode* next = slow->next;
            «slow->next = prev»;
            prev = slow;
            slow = next;
        }
        int best = 0;
        while («prev») {  //~c| Now twins are side by side
            best = max(best, «head->val + prev->val»);
            head = head->next;
            prev = prev->next;
        }
        return best;  //~d| The largest twin sum
    }
};`,
  time: 'O(n)', space: 'O(1)', why: ['Three passes, each at most n steps.', 'The second half is reversed in place.'],
  say: 'Twins sit at opposite ends, and a singly linked list cannot walk backwards. So I find the middle with slow and fast pointers and reverse the second half. Then I walk from the head and from the reversed half together, add the pairs, and keep the maximum. It uses constant space.',
  brute: ['Copy the values to an array and use two pointers', 'O(n) time, O(n) space'],
  trap: 'Loop while the reversed half still has nodes. The first half still points into the middle node.',
  quiz: ['Why reverse the second half?', 'So twins can be reached by walking forward', 'To sort the values', 'To find the middle'],
  ex: ['head = [5,4,2,1]', '6'],
  tests: r`ck("[5,4,2,1]", Solution().pairSum(mk({5,4,2,1})), 6);
ck("[4,2,2,3]", Solution().pairSum(mk({4,2,2,3})), 7);
ck("[1,100000]", Solution().pairSum(mk({1,100000})), 100001);`,
},
{
  id: 33, lc: 104, slug: 'maximum-depth-of-binary-tree', name: 'Maximum Depth of Binary Tree', diff: 'Easy',
  topic: 'tree', also: ['DFS'],
  phrase: 'Ask both kids, take the deeper one, add me',
  picture: 'A parent tree asks both children "how deep are you?" and adds one.',
  ask: 'Count the nodes on the longest path from the root down to a leaf.',
  steps: ['An empty tree has depth 0', 'Ask the left and right subtrees for their depth', 'Return the larger one plus 1'],
  code: r`class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (!root) return «0»;  //~a| Nothing here, nothing to count
        int left = «maxDepth(root->left)»;  //~b| Trust the recursion for the left side
        int right = maxDepth(root->right);  //~c| And for the right side
        return «1 + max(left, right)»;  //~d| Count myself on top of the deeper side
    }
};`,
  time: 'O(n)', space: 'O(h)', why: ['Every node is visited once.', 'The recursion goes as deep as the tree height h.'],
  say: 'The depth of a tree is one plus the deeper of its two subtrees, and an empty tree has depth zero. That is a direct recursion. Every node is visited once, so the time is linear, and the call stack is as deep as the tree.',
  trap: 'A tree shaped like a line has h = n, so the stack can grow to O(n).',
  quiz: ['What does an empty node return?', '0', '1', '-1'],
  ex: ['root = [3,9,20,null,null,15,7]', '3'],
  tests: r`ck("[3,9,20,,,15,7]", Solution().maxDepth(tr("3,9,20,null,null,15,7")), 3);
ck("[1,null,2]", Solution().maxDepth(tr("1,null,2")), 2);
ck("empty", Solution().maxDepth(tr("")), 0);`,
},
{
  id: 34, lc: 872, slug: 'leaf-similar-trees', name: 'Leaf-Similar Trees', diff: 'Easy',
  topic: 'tree', also: ['DFS'],
  phrase: 'Rake the leaves left to right, compare the piles',
  picture: 'Two trees drop their leaves in a row. Do the two rows look the same?',
  ask: 'Read the leaves of each tree from left to right. Are the two sequences equal?',
  steps: ['DFS through each tree, left side first', 'A node with no children is a leaf: write it down', 'Compare the two lists'],
  code: r`class Solution {
    void leaves(TreeNode* node, vector<int>& out) {
        if (!node) return;
        if («!node->left && !node->right») «out.push_back(node->val)»;  //~a| No children means it is a leaf
        «leaves(node->left, out)»;  //~b| Left first keeps the order
        leaves(node->right, out);
    }
public:
    bool leafSimilar(TreeNode* root1, TreeNode* root2) {
        vector<int> a, b;
        leaves(root1, a);  //~c| Rake the first tree
        leaves(root2, b);  //~d| Rake the second tree
        return «a == b»;  //~e| Same values in the same order
    }
};`,
  time: 'O(n + m)', space: 'O(n + m)', why: ['Both trees are walked once.', 'The leaf lists and the call stack.'],
  say: 'I run a depth-first search on each tree, always going left before right, and collect the values of nodes with no children. That gives each leaf sequence from left to right. Then I simply compare the two lists.',
  trap: 'The shape of the trees does not matter, only the order of the leaves.',
  quiz: ['How do you recognise a leaf?', 'Both children are null', 'One child is null', 'Its value is the smallest'],
  ex: ['root1 = [3,5,1,6,2], root2 = [3,1,5,null,null,6,2]', 'false'],
  tests: r`ck("different order", Solution().leafSimilar(tr("3,5,1,6,2"), tr("3,1,5,null,null,6,2")), false);
ck("similar", Solution().leafSimilar(tr("3,5,1,6,2,9,8,null,null,7,4"), tr("3,5,1,6,7,4,2,null,null,null,null,null,null,9,8")), true);
ck("[1,2,3] [1,3,2]", Solution().leafSimilar(tr("1,2,3"), tr("1,3,2")), false);`,
},
{
  id: 35, lc: 1448, slug: 'count-good-nodes-in-binary-tree', name: 'Count Good Nodes in Binary Tree', diff: 'Medium',
  topic: 'tree', also: ['DFS'],
  phrase: 'Carry the tallest seen. Not shorter? Good!',
  picture: 'A hiker walking down the branches, carrying a flag that shows the highest number met so far.',
  ask: 'A node is good if no node above it on its path has a larger value. Count the good nodes.',
  steps: ['Carry the largest value on the path', 'If this node is at least that large, count it', 'Update the maximum and visit both children'],
  code: r`class Solution {
    int dfs(TreeNode* node, int best) {
        if (!node) return 0;
        int good = «node->val >= best ? 1 : 0»;  //~a| Nobody above is larger
        best = «max(best, node->val)»;  //~b| Update the flag for the children
        return «good + dfs(node->left, best) + dfs(node->right, best)»;  //~c| Me plus both sides
    }
public:
    int goodNodes(TreeNode* root) {
        return dfs(root, «INT_MIN»);  //~d| The root is always good
    }
};`,
  time: 'O(n)', space: 'O(h)', why: ['Each node is visited once.', 'The call stack is as deep as the tree.'],
  say: 'I do a depth-first search and pass down the largest value seen on the path from the root. If the current value is at least that large, the node is good and I count it. Then I update the maximum and add the counts from both children.',
  trap: 'Values may be negative, so start with INT_MIN and not 0.',
  quiz: ['What travels down the recursion?', 'The largest value on the path so far', 'The number of good nodes', 'The depth of the node'],
  ex: ['root = [3,1,4,3,null,1,5]', '4'],
  tests: r`ck("[3,1,4,3,,1,5]", Solution().goodNodes(tr("3,1,4,3,null,1,5")), 4);
ck("[3,3,,4,2]", Solution().goodNodes(tr("3,3,null,4,2")), 3);
ck("negative root", Solution().goodNodes(tr("-5")), 1);`,
},
{
  id: 36, lc: 437, slug: 'path-sum-iii', name: 'Path Sum III', diff: 'Medium',
  topic: 'tree', also: ['Prefix Sum', 'Hash Maps'],
  phrase: 'Have I seen (sum − target) on my way down?',
  picture: 'A traveller with a notebook of running totals, checking whether an older total closes the gap.',
  ask: 'Count the downward paths whose values add up to the target. A path may start and end anywhere.',
  steps: ['Keep the running sum from the root', 'Add how often sum − target appeared above', 'Record this sum and visit the children', 'Erase it on the way back up'],
  code: r`class Solution {
    unordered_map<long long, int> seen;
    int dfs(TreeNode* node, long long sum, int target) {
        if (!node) return 0;
        «sum += node->val»;  //~a| Running total from the root
        int found = seen.count(sum - target) ? «seen[sum - target]» : 0;  //~b| Each old match is one path ending here
        «seen[sum]++»;  //~c| Make this total visible to the nodes below
        found += dfs(node->left, sum, target) + dfs(node->right, sum, target);
        «seen[sum]--»;  //~d| Leaving this branch, so take it back
        return found;
    }
public:
    int pathSum(TreeNode* root, int targetSum) {
        «seen[0] = 1»;  //~e| A path that starts at the root itself
        return dfs(root, 0, targetSum);
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['One visit per node with O(1) average map work.', 'The map keeps an entry for every total it has seen.'],
  say: 'This is subarray sum equals k, but on a tree. I keep the running sum from the root and a map of earlier sums on the current path. If sum minus target was seen, the piece between adds up to the target. When I leave a node I decrease its count, so other branches do not see it.',
  brute: ['Start a path search from every node', 'O(n²)'],
  trap: 'Use long long, because sums can overflow int. And never forget to undo the count.',
  quiz: ['Why decrease seen[sum] when leaving?', 'Other branches must not use this path', 'To save memory', 'To avoid counting the root'],
  ex: ['root = [10,5,-3,3,2,null,11,3,-2,null,1], target = 8', '3'],
  tests: r`ck("target 8", Solution().pathSum(tr("10,5,-3,3,2,null,11,3,-2,null,1"),8), 3);
ck("target 22", Solution().pathSum(tr("5,4,8,11,null,13,4,7,2,null,null,5,1"),22), 3);
ck("empty", Solution().pathSum(tr(""),1), 0);
ck("no single node path", Solution().pathSum(tr("1"),0), 0);`,
},
{
  id: 37, lc: 1372, slug: 'longest-zigzag-path-in-a-binary-tree', name: 'Longest ZigZag Path in a Binary Tree', diff: 'Medium',
  topic: 'tree', also: ['DFS'],
  phrase: 'Turn: add one. Same way: restart at one',
  picture: 'A skier who scores for every turn and starts over after going the same way twice.',
  ask: 'Find the longest path that switches between left and right at every step. Count the edges.',
  steps: ['Carry two lengths: arriving by a left move and by a right move', 'Going left extends the path that came by a right move', 'Going right extends the path that came by a left move', 'Keep the best length'],
  code: r`class Solution {
    int best = 0;
    void dfs(TreeNode* node, int left, int right) {
        if (!node) return;
        «best = max(best, max(left, right))»;  //~a| Longest zigzag that ends at this node
        dfs(node->left, «right + 1», 0);  //~b| A left move extends a path that last went right
        dfs(node->right, 0, «left + 1»);  //~c| A right move extends a path that last went left
    }
public:
    int longestZigZag(TreeNode* root) {
        dfs(root, «0, 0»);  //~d| No moves yet
        return best;
    }
};`,
  time: 'O(n)', space: 'O(h)', why: ['Each node is visited once.', 'The recursion depth.'],
  say: 'At each node I carry two numbers: the zigzag length if I arrived by a left move, and if I arrived by a right move. Going left now extends the right one, and going right extends the left one. The other value resets to zero. I keep the maximum over all nodes.',
  brute: ['Start a zigzag from every node in both directions', 'O(n · h)'],
  trap: 'The length counts edges, so a single node gives 0.',
  quiz: ['You came by a right move and now go left. New length?', 'right + 1', 'left + 1', '1'],
  ex: ['root = [1,1,1,null,1,null,null,1,1,null,1]', '4'],
  tests: r`ck("example 2", Solution().longestZigZag(tr("1,1,1,null,1,null,null,1,1,null,1")), 4);
ck("example 1", Solution().longestZigZag(tr("1,null,1,1,1,null,null,1,1,null,1,null,null,null,1")), 3);
ck("one node", Solution().longestZigZag(tr("1")), 0);`,
},
{
  id: 38, lc: 236, slug: 'lowest-common-ancestor-of-a-binary-tree', name: 'Lowest Common Ancestor of a Binary Tree', diff: 'Medium',
  topic: 'tree', also: ['DFS'],
  phrase: 'Both sides shout "found"? I am the ancestor',
  picture: 'A grandparent who hears "found!" from both the left room and the right room.',
  ask: 'Find the deepest node that has both p and q below it. A node counts as its own descendant.',
  steps: ['Empty, p or q: return the node itself', 'Search the left and right subtrees', 'Both found something: this node is the answer', 'Otherwise pass up whichever side found it'],
  code: r`class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if («!root || root == p || root == q») return root;  //~a| Found one of them, or nothing
        TreeNode* left = lowestCommonAncestor(«root->left», p, q);  //~b| Ask the left side
        TreeNode* right = lowestCommonAncestor(root->right, p, q);  //~c| Ask the right side
        if («left && right») return root;  //~d| One on each side: they meet here
        return «left ? left : right»;  //~e| Pass the good news up
    }
};`,
  time: 'O(n)', space: 'O(h)', why: ['In the worst case every node is visited once.', 'The recursion depth.'],
  say: 'I search the left and right subtrees for p and q. If a node is p or q, it returns itself. If both sides return something, p and q are on different sides, so the current node is the lowest common ancestor. If only one side does, I pass that result up.',
  brute: ['Store both root-to-node paths and compare them', 'O(n) time, O(n) space'],
  trap: 'If p is above q, the search stops at p, and p is correctly returned.',
  quiz: ['Both recursive calls return a node. What now?', 'Return the current node', 'Return the left result', 'Keep searching'],
  ex: ['root = [3,5,1,6,2,0,8,null,null,7,4], p = 6, q = 4', '5'],
  tests: r`TreeNode* t = tr("3,5,1,6,2,0,8,null,null,7,4");
ck("p=5, q=1", Solution().lowestCommonAncestor(t, t->left, t->right)->val, 3);
ck("p=5, q=4", Solution().lowestCommonAncestor(t, t->left, t->left->right->right)->val, 5);
ck("p=6, q=4", Solution().lowestCommonAncestor(t, t->left->left, t->left->right->right)->val, 5);`,
},
{
  id: 39, lc: 199, slug: 'binary-tree-right-side-view', name: 'Binary Tree Right Side View', diff: 'Medium',
  topic: 'tree', also: ['BFS'],
  phrase: 'Last one on every floor waves at you',
  picture: 'An apartment block seen from the right: on every floor you only see the last window.',
  ask: 'Standing on the right side of the tree, list the values you can see from top to bottom.',
  steps: ['Go level by level with a queue', 'Fix the level size before the loop', 'The last node of the level is visible'],
  code: r`class Solution {
public:
    vector<int> rightSideView(TreeNode* root) {
        vector<int> ans;
        queue<TreeNode*> q;
        if (root) q.push(root);
        while (!q.empty()) {
            int size = «q.size()»;  //~a| How many nodes are on this floor
            for (int i = 0; i < size; i++) {
                TreeNode* node = q.front(); q.pop();  //~b| Take the next node on this floor
                if («i == size - 1») «ans.push_back(node->val)»;  //~c| The last one is what you see
                if (node->left) q.push(node->left);  //~d| Children wait for the next floor
                if (node->right) «q.push(node->right)»;
            }
        }
        return ans;
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['Each node enters and leaves the queue once.', 'The widest level can hold about n / 2 nodes.'],
  say: 'I do a breadth-first search level by level. I store the queue size at the start of each level, so I know which node is the last one. That last node is the one visible from the right, so I add it to the answer.',
  trap: 'The visible node may be in the left subtree when the right side is shorter.',
  quiz: ['Why read q.size() before the inner loop?', 'The queue grows as children are added', 'It is faster', 'The queue must not be empty'],
  ex: ['root = [1,2,3,null,5,null,4]', '[1,3,4]'],
  tests: r`ck("[1,2,3,,5,,4]", Solution().rightSideView(tr("1,2,3,null,5,null,4")), vi{1,3,4});
ck("left is deeper", Solution().rightSideView(tr("1,2,3,4")), vi{1,3,4});
ck("empty", Solution().rightSideView(tr("")), vi{});`,
},
{
  id: 40, lc: 1161, slug: 'maximum-level-sum-of-a-binary-tree', name: 'Maximum Level Sum of a Binary Tree', diff: 'Medium',
  topic: 'tree', also: ['BFS'],
  phrase: 'Add up each floor, crown the richest',
  picture: 'A lift that stops at each floor, adds up the money there, and crowns the richest floor.',
  ask: 'Find the level with the largest sum of values. The root is level 1. On a tie, take the smaller level.',
  steps: ['Go level by level with a queue', 'Add up the values of the level', 'Strictly larger than the best: remember this level'],
  code: r`class Solution {
public:
    int maxLevelSum(TreeNode* root) {
        queue<TreeNode*> q;
        q.push(root);
        int best = «INT_MIN», ans = 1, level = 1;
        while (!q.empty()) {
            int sum = 0;
            for (int i = «q.size()»; i > 0; i--) {  //~a| Exactly the nodes on this level
                TreeNode* node = q.front(); q.pop();
                «sum += node->val»;  //~b| Add to the floor total
                if (node->left) q.push(node->left);
                if (node->right) q.push(node->right);
            }
            if («sum > best») { best = sum; «ans = level»; }  //~c| Strictly greater keeps the first level on a tie
            level++;
        }
        return ans;  //~d| The richest floor
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['Each node is processed once.', 'The queue holds at most one level and its children.'],
  say: 'I use a level-by-level BFS. For each level I add up the values, and if the sum is strictly larger than the best so far, I store the level number. The strict comparison returns the smallest level when there is a tie. I start the best at INT_MIN, because sums can be negative.',
  trap: 'Sums can be negative, so do not start best at 0.',
  quiz: ['Why use > and not >=?', 'On a tie the smaller level wins', 'To skip empty levels', 'To avoid overflow'],
  ex: ['root = [1,7,0,7,-8,null,null]', '2'],
  tests: r`ck("[1,7,0,7,-8]", Solution().maxLevelSum(tr("1,7,0,7,-8")), 2);
ck("[989,,10250,98693,-89388,,,,-32127]", Solution().maxLevelSum(tr("989,null,10250,98693,-89388,null,null,null,-32127")), 2);
ck("negative", Solution().maxLevelSum(tr("-100,-200,-300,-20,-5,-10,null")), 3);`,
},
{
  id: 41, lc: 700, slug: 'search-in-a-binary-search-tree', name: 'Search in a Binary Search Tree', diff: 'Easy',
  topic: 'tree', also: ['Binary Search'],
  phrase: 'Smaller goes left, bigger goes right',
  picture: 'A signpost at each node: smaller numbers left, bigger numbers right.',
  ask: 'Find the node with the given value in a binary search tree, or return null.',
  steps: ['Compare the target with the current node', 'Smaller: go left. Bigger: go right', 'Stop on a match or on null'],
  code: r`class Solution {
public:
    TreeNode* searchBST(TreeNode* root, int val) {
        while («root && root->val != val»)  //~a| Stop when found, or when we fall off
            root = «val < root->val» ? «root->left» : root->right;  //~b| Each step drops one whole side
        return «root»;  //~c| The node, or null
    }
};`,
  time: 'O(h)', space: 'O(1)', why: ['One step per level. h is about log n when the tree is balanced.', 'One pointer, with no recursion.'],
  say: 'In a binary search tree, everything smaller is on the left and everything larger is on the right. So I compare and move one way, dropping the other subtree. I stop when the value matches or the pointer is null. The time depends on the tree height.',
  trap: 'An unbalanced tree can have height n, so the worst case is O(n).',
  quiz: ['The target is bigger than the node. Go where?', 'Right', 'Left', 'Both sides'],
  ex: ['root = [4,2,7,1,3], val = 2', '[2,1,3]'],
  tests: r`ck("val = 2", ts(Solution().searchBST(tr("4,2,7,1,3"),2)), "2,1,3");
ck("missing", ts(Solution().searchBST(tr("4,2,7,1,3"),5)), "");
ck("root", ts(Solution().searchBST(tr("4"),4)), "4");`,
},
{
  id: 42, lc: 450, slug: 'delete-node-in-a-bst', name: 'Delete Node in a BST', diff: 'Medium',
  topic: 'tree', also: [],
  phrase: 'Two kids? Borrow the next bigger value',
  picture: 'A boss leaves the office, and the next one in line takes over the chair.',
  ask: 'Delete a key from a binary search tree and keep it a valid search tree.',
  steps: ['Search left or right for the key', 'No child or one child: return the other child', 'Two children: copy the smallest value of the right subtree', 'Delete that smallest value from the right subtree'],
  code: r`class Solution {
public:
    TreeNode* deleteNode(TreeNode* root, int key) {
        if (!root) return nullptr;
        if (key < root->val) «root->left = deleteNode(root->left, key)»;  //~a| Still searching, on the left
        else if (key > root->val) root->right = deleteNode(root->right, key);  //~b| Still searching, on the right
        else {
            if (!root->left) return «root->right»;  //~c| At most one child: it moves up
            if (!root->right) return root->left;
            TreeNode* next = «root->right»;
            while («next->left») next = next->left;  //~d| Smallest value on the right side
            «root->val = next->val»;  //~e| It takes over this seat
            root->right = deleteNode(root->right, «next->val»);  //~f| Remove the old copy
        }
        return root;
    }
};`,
  time: 'O(h)', space: 'O(h)', why: ['We go down the tree at most twice.', 'The recursion depth.'],
  say: 'I search for the key using the BST rule. If the node has no child or one child, I return the other child in its place. If it has two, I copy in the smallest value from its right subtree, called the inorder successor, and then delete that value from the right subtree.',
  trap: 'Assign the result back, as in root->left = deleteNode(...), or the tree never changes.',
  quiz: ['Which value replaces a node with two children?', 'The smallest value in the right subtree', 'The root value', 'The left child, always'],
  ex: ['root = [5,3,6,2,4,null,7], key = 3', '[5,4,6,2,null,null,7]'],
  tests: r`ck("two children", ts(Solution().deleteNode(tr("5,3,6,2,4,null,7"),3)), "5,4,6,2,null,null,7");
ck("missing key", ts(Solution().deleteNode(tr("5,3,6,2,4,null,7"),0)), "5,3,6,2,4,null,7");
ck("leaf", ts(Solution().deleteNode(tr("5,3,6"),6)), "5,3");
ck("only node", ts(Solution().deleteNode(tr("1"),1)), "");
ck("root", ts(Solution().deleteNode(tr("5,3,6,2,4,null,7"),5)), "6,3,7,2,4");`,
},
{
  id: 43, lc: 841, slug: 'keys-and-rooms', name: 'Keys and Rooms', diff: 'Medium',
  topic: 'graph', also: ['DFS'],
  phrase: 'Every key opens a new room of keys',
  picture: 'A row of doors: open one, grab the keys inside, run to the next locked door.',
  ask: 'Room 0 is open. Each room holds keys to other rooms. Can you visit every room?',
  steps: ['Start in room 0 and mark it visited', 'For each key, enter that room if it is new', 'All rooms visited means true'],
  code: r`class Solution {
    void visit(int room, vector<vector<int>>& rooms, vector<bool>& seen) {
        «seen[room] = true»;  //~a| Mark it before going deeper
        for (int key : «rooms[room]»)
            if («!seen[key]») «visit(key, rooms, seen)»;  //~b| A new room, so go in
    }
public:
    bool canVisitAllRooms(vector<vector<int>>& rooms) {
        vector<bool> seen(rooms.size());
        visit(«0», rooms, seen);  //~c| Only room 0 starts open
        for (bool s : seen)
            if (!s) return false;  //~d| A room we never reached
        return true;
    }
};`,
  time: 'O(n + k)', space: 'O(n)', why: ['n rooms and k keys, each handled once.', 'The visited list and the recursion.'],
  say: 'Rooms are nodes and keys are directed edges, so the question is whether every node can be reached from room zero. I run a DFS from room zero, mark visited rooms, and follow each key to an unvisited room. At the end I check that every room was visited.',
  trap: 'Rooms may hold keys to themselves or to visited rooms. Without the seen check you loop forever.',
  quiz: ['What is the graph here?', 'Rooms are nodes, keys are edges', 'Keys are nodes, rooms are edges', 'Every room connects to every other'],
  ex: ['rooms = [[1],[2],[3],[]]', 'true'],
  tests: r`ck("chain", Solution().canVisitAllRooms(L(vvi{{1},{2},{3},{}})), true);
ck("locked room", Solution().canVisitAllRooms(L(vvi{{1,3},{3,0,1},{2},{0}})), false);`,
},
{
  id: 44, lc: 547, slug: 'number-of-provinces', name: 'Number of Provinces', diff: 'Medium',
  topic: 'graph', also: ['DFS'],
  phrase: 'New unvisited city? New province. Flood it',
  picture: 'Paint buckets: each unpainted city gets a new colour that spreads along its roads.',
  ask: 'Given which cities are directly connected, count the groups of connected cities.',
  steps: ['Go through every city', 'Unvisited: count one new province', 'DFS to mark every city it can reach'],
  code: r`class Solution {
    void dfs(int city, vector<vector<int>>& isConnected, vector<bool>& seen) {
        «seen[city] = true»;  //~a| Paint this city
        for (int other = 0; other < isConnected.size(); other++)
            if («isConnected[city][other]» && «!seen[other]»)
                dfs(other, isConnected, seen);  //~b| The paint spreads along the road
    }
public:
    int findCircleNum(vector<vector<int>>& isConnected) {
        int n = isConnected.size(), provinces = 0;
        vector<bool> seen(n);
        for (int i = 0; i < n; i++)
            if («!seen[i]») {
                «provinces++»;  //~c| Nobody reached this city before
                dfs(i, isConnected, seen);
            }
        return provinces;  //~d| One per connected group
    }
};`,
  time: 'O(n²)', space: 'O(n)', why: ['For each city we scan a full row of the matrix.', 'The visited list and the recursion.'],
  say: 'This counts connected components. I loop over the cities, and each time I find an unvisited one, I have a new province. Then I run a DFS from it to mark everything connected to it. The matrix has n squared entries, so the time is O(n squared). Union find also works.',
  trap: 'The input is an adjacency matrix and not a grid of land, so do not move in four directions.',
  quiz: ['How many times is DFS started from the main loop?', 'Once per province', 'Once per city', 'Once per road'],
  ex: ['isConnected = [[1,1,0],[1,1,0],[0,0,1]]', '2'],
  tests: r`ck("two provinces", Solution().findCircleNum(L(vvi{{1,1,0},{1,1,0},{0,0,1}})), 2);
ck("all separate", Solution().findCircleNum(L(vvi{{1,0,0},{0,1,0},{0,0,1}})), 3);
ck("chain", Solution().findCircleNum(L(vvi{{1,1,0},{1,1,1},{0,1,1}})), 1);`,
},
{
  id: 45, lc: 1466, slug: 'reorder-routes-to-make-all-paths-lead-to-the-city-zero', name: 'Reorder Routes to Make All Paths Lead to the City Zero', diff: 'Medium',
  topic: 'graph', also: ['DFS'],
  phrase: 'Walk out from 0. Road points away? Flip it',
  picture: 'A road worker leaves city 0 and turns around every one-way sign that points away from home.',
  ask: 'The cities form a tree of one-way roads. How many roads must be reversed so every city can reach city 0?',
  steps: ['Store each road both ways: cost 1 forward, cost 0 backward', 'DFS outward from city 0', 'Add the cost of each road you walk'],
  code: r`class Solution {
    int dfs(int city, int parent, vector<vector<pair<int, int>>>& g) {
        int flips = 0;
        for (auto [next, cost] : g[city])
            if («next != parent»)  //~a| It is a tree, so just avoid going back
                flips += «cost + dfs(next, city, g)»;  //~b| Cost 1 means the road points away from 0
        return flips;
    }
public:
    int minReorder(int n, vector<vector<int>>& connections) {
        vector<vector<pair<int, int>>> g(n);
        for (auto& c : connections) {
            g[c[0]].push_back(«{c[1], 1}»);  //~c| The real direction: walking it outward needs a flip
            g[c[1]].push_back(«{c[0], 0}»);  //~d| Against the arrow: it already leads home
        }
        return dfs(«0, -1», g);  //~e| Walk outward from the capital
    }
};`,
  time: 'O(n)', space: 'O(n)', why: ['A tree has n − 1 roads, and each is walked once.', 'The neighbour list and the recursion.'],
  say: 'I start from city zero and walk outward. Any road that points away from zero, in the same direction I am walking, must be flipped. So I store each road twice: cost one in its real direction and cost zero in reverse. The DFS from zero adds up the costs.',
  trap: 'Store the reverse edge too, or DFS cannot reach cities whose road already points home.',
  quiz: ['When does a road need a flip?', 'When it points away from city 0', 'When it points toward city 0', 'When it touches a leaf'],
  ex: ['n = 6, connections = [[0,1],[1,3],[2,3],[4,0],[4,5]]', '3'],
  tests: r`ck("n = 6", Solution().minReorder(6, L(vvi{{0,1},{1,3},{2,3},{4,0},{4,5}})), 3);
ck("n = 5", Solution().minReorder(5, L(vvi{{1,0},{1,2},{3,2},{3,4}})), 2);
ck("already fine", Solution().minReorder(3, L(vvi{{1,0},{2,0}})), 0);`,
},
{
  id: 46, lc: 399, slug: 'evaluate-division', name: 'Evaluate Division', diff: 'Medium',
  topic: 'graph', also: ['DFS', 'Hash Maps'],
  phrase: 'Walk from a to b and multiply the roads',
  picture: 'A currency exchange map: hop from coin to coin and multiply the rates.',
  ask: 'Given values such as a / b = 2, answer queries such as a / c. Return −1 when it cannot be worked out.',
  steps: ['a / b = v: edge a→b with v, and b→a with 1 / v', 'For a query, DFS from the top to the bottom', 'Multiply the edge values along the way', 'No path or unknown variable: −1'],
  code: r`class Solution {
    unordered_map<string, unordered_map<string, double>> g;
    double dfs(string from, string to, unordered_set<string>& seen) {
        if («!g.count(from)») return -1;  //~a| We never heard of this variable
        if (from == to) return «1»;  //~b| Arrived: x / x is 1
        seen.insert(from);
        for (auto& [next, value] : g[from])
            if (!seen.count(next)) {
                double rest = dfs(next, to, seen);
                if (rest != -1) return «value * rest»;  //~c| Multiply on the way back
            }
        return -1;  //~d| A dead end
    }
public:
    vector<double> calcEquation(vector<vector<string>>& equations, vector<double>& values, vector<vector<string>>& queries) {
        for (int i = 0; i < equations.size(); i++) {
            string a = equations[i][0], b = equations[i][1];
            g[a][b] = «values[i]»;  //~e| The road from a to b
            g[b][a] = «1 / values[i]»;  //~f| The way back is the inverse
        }
        vector<double> ans;
        for (auto& q : queries) {
            unordered_set<string> seen;
            ans.push_back(dfs(q[0], q[1], seen));
        }
        return ans;
    }
};`,
  time: 'O(q · (v + e))', space: 'O(v + e)', why: ['Each of the q queries may explore the whole graph.', 'The graph, the visited set and the recursion.'],
  say: 'I treat each variable as a node. a divided by b equals v gives an edge from a to b with weight v, and an edge back with one over v. To answer a query, I run a DFS from the numerator to the denominator and multiply the weights on the path. If there is no path, or the variable is unknown, the answer is minus one.',
  trap: 'x / x is −1 when x never appeared in the equations, so check that first.',
  quiz: ['a / b = 2 and b / c = 3. What is a / c?', '6', '5', '1.5'],
  ex: ['a/b = 2, b/c = 3, query a/c', '6'],
  tests: r`typedef vector<vector<string>> vvs;
ck("LeetCode example", Solution().calcEquation(L(vvs{{"a","b"},{"b","c"}}), L(vector<double>{2,3}), L(vvs{{"a","c"},{"b","a"},{"a","e"},{"a","a"},{"x","x"}})), vector<double>{6,0.5,-1,1,-1});
ck("two groups", Solution().calcEquation(L(vvs{{"a","b"},{"c","d"}}), L(vector<double>{4,5}), L(vvs{{"a","d"},{"d","c"}})), vector<double>{-1,0.2});`,
},
{
  id: 47, lc: 1926, slug: 'nearest-exit-from-entrance-in-maze', name: 'Nearest Exit from Entrance in Maze', diff: 'Medium',
  topic: 'graph', also: ['BFS'],
  phrase: 'Water ripples out, first border cell wins',
  picture: 'Water poured at the entrance spreads one step at a time until it drips over an edge.',
  ask: 'Find the fewest steps from the entrance to any open cell on the border. The entrance does not count.',
  steps: ['Put the entrance in a queue and block it', 'Spread to the open neighbours, step by step', 'The first border cell reached is the nearest exit'],
  code: r`class Solution {
public:
    int nearestExit(vector<vector<char>>& maze, vector<int>& entrance) {
        int m = maze.size(), n = maze[0].size();
        int dir[4][2] = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
        queue<vector<int>> q;  // row, column, steps
        q.push({entrance[0], entrance[1], 0});
        «maze[entrance[0]][entrance[1]] = '+'»;  //~a| Close it, so the entrance is never an exit
        while (!q.empty()) {
            auto cell = q.front(); q.pop();  //~b| The closest cell comes out first
            for (auto& d : dir) {
                int r = cell[0] + d[0], c = cell[1] + d[1];
                if (r < 0 || c < 0 || r == m || c == n || «maze[r][c] == '+'») continue;  //~c| Outside, a wall, or already visited
                if («r == 0 || c == 0 || r == m - 1 || c == n - 1») return «cell[2] + 1»;  //~d| On the border: the nearest exit
                maze[r][c] = '+';  //~e| Mark when adding, not when removing
                «q.push({r, c, cell[2] + 1})»;
            }
        }
        return -1;  //~f| The water never reached a border
    }
};`,
  time: 'O(m · n)', space: 'O(m · n)', why: ['Each cell enters the queue at most once.', 'The queue in the worst case.'],
  say: 'All moves cost one step, so BFS gives the shortest path. I start from the entrance and mark it as a wall, so it is never counted as an exit. I spread to open neighbours and mark them when I add them. The first border cell I reach is the nearest exit.',
  trap: 'The entrance may be on the border, but it is not an exit.',
  quiz: ['Why BFS and not DFS?', 'BFS reaches cells in order of distance', 'DFS cannot handle grids', 'BFS uses no memory'],
  ex: ['maze = [++.+ / ...+ / +++.], entrance = [1,2]', '1'],
  tests: r`typedef vector<vector<char>> vvc;
ck("one step", Solution().nearestExit(L(vvc{{'+','+','.','+'},{'.','.','.','+'},{'+','+','+','.'}}), L(vi{1,2})), 1);
ck("cross the room", Solution().nearestExit(L(vvc{{'+','+','+'},{'.','.','.'},{'+','+','+'}}), L(vi{1,0})), 2);
ck("no exit", Solution().nearestExit(L(vvc{{'.','+'}}), L(vi{0,0})), -1);`,
},
{
  id: 48, lc: 994, slug: 'rotting-oranges', name: 'Rotting Oranges', diff: 'Medium',
  topic: 'graph', also: ['BFS'],
  phrase: 'All rotten ones attack together, minute by minute',
  picture: 'Green smelly oranges reach out to their fresh neighbours, all at the same moment.',
  ask: 'Each minute, rotten oranges spoil the fresh ones next to them. How long until none are fresh? Return −1 if some never rot.',
  steps: ['Queue every rotten orange and count the fresh ones', 'Each round is one minute: spoil the neighbours', 'Stop when no fresh orange is left', 'Still some fresh: return −1'],
  code: r`class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size(), fresh = 0, minutes = 0;
        queue<pair<int, int>> q;
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 2) «q.push({r, c})»;  //~a| Every rotten orange starts at minute 0
                if (grid[r][c] == 1) «fresh++»;
            }
        int dir[4][2] = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
        while (!q.empty() && «fresh > 0») {
            «minutes++»;  //~b| One round of the queue is one minute
            for (int i = «q.size()»; i > 0; i--) {
                auto [r, c] = q.front(); q.pop();
                for (auto& d : dir) {
                    int x = r + d[0], y = c + d[1];
                    if (x < 0 || y < 0 || x == m || y == n || grid[x][y] != 1) continue;
                    «grid[x][y] = 2»;  //~c| A fresh neighbour goes bad
                    fresh--;
                    q.push({x, y});
                }
            }
        }
        return «fresh == 0 ? minutes : -1»;  //~d| Any survivor means it is impossible
    }
};`,
  time: 'O(m · n)', space: 'O(m · n)', why: ['Each orange is handled once.', 'The queue can hold every orange.'],
  say: 'This is a multi-source BFS. All the rotten oranges start in the queue together, and I count the fresh ones. Each round of the queue is one minute, in which neighbours rot. I stop when no fresh orange is left. If some are still fresh when the queue is empty, I return minus one.',
  brute: ['Scan the whole grid again for each minute', 'O((m · n)²)'],
  trap: 'With no fresh oranges at the start, the answer is 0. The fresh > 0 check handles it.',
  quiz: ['Why add all rotten oranges at the start?', 'They all spread at the same time', 'To count them', 'To sort them by position'],
  ex: ['grid = [[2,1,1],[1,1,0],[0,1,1]]', '4'],
  tests: r`ck("4 minutes", Solution().orangesRotting(L(vvi{{2,1,1},{1,1,0},{0,1,1}})), 4);
ck("unreachable", Solution().orangesRotting(L(vvi{{2,1,1},{0,1,1},{1,0,1}})), -1);
ck("nothing fresh", Solution().orangesRotting(L(vvi{{0,2}})), 0);`,
},
]
