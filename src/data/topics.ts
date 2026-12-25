export interface Topic {
  id: string
  name: string
  color: 'purple' | 'blue' | 'green' | 'orange' | 'pink' | 'teal'
  clue: string
}

/** The 17 topic nodes of the map. Every question has exactly one primary topic. */
export const topics: Topic[] = [
  { id: 'arrays', name: 'Arrays and Strings', color: 'purple', clue: 'Walk once and carry something with you' },
  { id: 'twoptr', name: 'Two Pointers', color: 'blue', clue: 'Two fingers move toward the answer' },
  { id: 'window', name: 'Sliding Window', color: 'green', clue: 'Expand, shrink, update' },
  { id: 'hash', name: 'Hash Maps', color: 'orange', clue: 'Remember it now, look it up later' },
  { id: 'stack', name: 'Stack and Queue', color: 'pink', clue: 'Last in first out, or first in first out' },
  { id: 'list', name: 'Linked Lists', color: 'teal', clue: 'Save the next arrow before you turn one' },
  { id: 'tree', name: 'Binary Trees', color: 'green', clue: 'Ask the children, then answer for yourself' },
  { id: 'graph', name: 'Graphs', color: 'blue', clue: 'Visit, mark, spread' },
  { id: 'heap', name: 'Heap', color: 'orange', clue: 'The best one is always on top' },
  { id: 'bsearch', name: 'Binary Search', color: 'purple', clue: 'Check the middle, drop half' },
  { id: 'backtrack', name: 'Backtracking', color: 'pink', clue: 'Choose, explore, undo' },
  { id: 'dp', name: 'Dynamic Programming', color: 'teal', clue: 'Build on answers you already have' },
  { id: 'bits', name: 'Bit Manipulation', color: 'orange', clue: 'Look at one bit at a time' },
  { id: 'trie', name: 'Trie', color: 'green', clue: 'Words share their first letters' },
  { id: 'greedy', name: 'Greedy', color: 'blue', clue: 'The best choice now stays the best choice' },
  { id: 'intervals', name: 'Intervals', color: 'purple', clue: 'Sort by the end, then sweep' },
  { id: 'mono', name: 'Monotonic Stack', color: 'pink', clue: 'Wait in the stack for something bigger' },
]
