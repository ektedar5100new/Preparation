# DSA Memory Machine

75 questions, 75 C++17 solutions, one visual memory system. Created by Ektedar Ahmad.

React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Flow, SVG, Firebase (optional).

## Run it

You need Node 22.18 or newer.

```sh
npm install      # also packs the in-browser C++ compiler into public/cpp (about 25 MB)
npm run dev
npm run build    # output in dist/, ready for any static host
```

## Your details

Edit `src/data/creator.ts` to add your photo, LinkedIn, GitHub and portfolio.

## Sign-in and synced progress (optional)

1. Create a Firebase project. Turn on Google sign-in and Firestore.
2. Copy `.env.example` to `.env.local` and fill in the web app values.
3. Publish the rules in `firestore.rules`. Each user can reach only their own document.
4. Add your domain under Authentication, Settings, Authorized domains.

Guests keep their progress in the browser. After sign-in, both copies are merged: the newest review of each question wins.

## Where things are

| Path | What |
|---|---|
| `src/data/p*.ts` | The 75 questions: phrase, steps, C++ code, complexity, interview answer, quiz, tests |
| `src/data/topics.ts` | The 17 patterns |
| `src/viz/t*.ts` | One algorithm trace per question, which the animation plays |
| `src/components/toons.ts` | One cartoon per question |
| `src/sql/questions.ts` | 44 SQL questions with solutions, and 16 theory questions |
| `src/sql/db.ts` | The sample company database, in two versions |
| `src/lib/cpp.ts` | Compiles and runs C++ in the browser |
| `src/lib/store.ts` | Spaced repetition: 1, 3, 7, 14 and 30 days |

In the code, `«...»` marks an expression that Level 2 hides, and `//~a| text` is a line note. Both are removed before the code is shown.

## Checks

```sh
npm run check:cpp          # compiles all 75 solutions with g++ (C++17, sanitizers on) and runs their tests
npm run check:sql          # runs every SQL answer on SQLite; add `-- mysql -uroot -p...` to run them on MySQL 8 too
npm run check:animations   # every animation must end on the answer stated in its question
```

The app also refuses to start unless there are exactly 75 unique questions.

## Licences

The SQL practice database is SQLite, through sql.js (MIT). The browser compiler is LLVM/Clang, packaged by YoWASP (`@yowasp/clang`). Question names link to LeetCode, and the task descriptions here are written in our own words.
