# TNPSC AE · EEE (Code 400)

A free study and exam app for the TNPSC Assistant Engineer (Electrical) exam. It works on phone and PC, in day and night mode, and without internet.

**Open the app:** https://saravanan1604.github.io/tnpsc-ae/

| Part | What it does |
|---|---|
| Exams | Ten Paper II papers and ten Paper I papers with the real pattern: 200 questions, 300 marks, 3 hours. New papers, repeated ideas and your own tests too |
| Past papers | Every question with its answer and why each option is right or wrong |
| Which question asked | Search 2,000 real questions, and see the ideas TNPSC asked again |
| Big picture maps | 56 wide maps that cover every syllabus topic: pictures, formulas, tables, numbers, traps and the facts asked in past papers. Zoom in, or read as a list |
| My class | 27 short lessons, each with the past questions on the same ideas |
| Strategy | What to study first in each unit, from the past papers |
| My marks | Marks, weak units and wrong answers. Kept on your own device |

## About the answers

- 2022, October 2024 and August 2025: TNPSC final keys.
- August 2026, November 2024, January 2024, 2019 and both 2018 papers: TNPSC tentative keys. Doubtful answers have a note.
- March 2026: no readable key, so these are worked answers.

## For editing

- Plain HTML, CSS and JavaScript. There is no build step: open `index.html` from any web server.
- `app.js` has the pages and the question cards, `exams.js` the exams, past papers, question search, strategy and classes, `menu.js` the right-side menu, marks and settings, `bigmap.js` the big picture maps (drawn from the same data; short extra facts are in `data/also.json`).
- `data/uNN.json` and `data/xNN.json` hold the questions of a unit, `data/papers.json` the papers, `data/concepts.json` the repeated ideas, `data/classes.json` the class lessons.
- After any change, raise the `?v=` number in `index.html` and `sw.js`, and the name in the first line of code in `sw.js`. Phones then load the new version.
- The unit PDFs, school-book PDFs and the weightage page are on the [TNEB AE study site](https://saravanan1604.github.io/tneb-ae-study/).
- This repo is public. Keep personal details, passwords and paid course material out of it.
