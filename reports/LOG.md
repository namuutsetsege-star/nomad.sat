# Nomad SAT 3 · Release checks

The current build replaces the previous layout with a responsive study dashboard, custom logo and subject illustrations, a locally hosted AI-generated landscape, weekly practice goal, exam countdown, dark mode and keyboard search. The fonts, illustration, graphing calculator, test assignments and question bank are local assets. The optional external links require a connection. No payment, tracking service or authentication was added.

## Content and localization

There are 1,140 different prompt and passage combinations across both subjects. Many questions share underlying patterns. Across the original 717 unique Math questions, 366 translations were revised. All 417 Reading and Writing questions now include Mongolian directions for guided use. The English passages and choices remain part of the exercise. The new material includes context-specific explanations of 40 vocabulary questions, a corrected repeated word, clarification of possessives, revised examples, skill-specific hints, 136 bilingual cards and 16 formula references. The editor handles nine file types. The project includes a private review CSV.

Automated Math checks independently compare the answer keys against computed values. The reading checks cover structure, references and consistency. Editorial status is pending on every item. The inherited content needs a rights check before public distribution. A Mongolian-speaking teacher should check explanations, reading answers and plausible alternatives. The timed sets are for practice. The difficulty labels and the diagnostic have no psychometric calibration.

## Tests and scores

[OnePrep’s public SAT page](https://www.oneprep.com/digital-sat) informed the feature selection. The question bank comes from the supplied project and its additions. The module sizes and time limits follow the [College Board SAT structure](https://satsuite.collegeboard.org/sat/whats-on-the-test/structure). Seven forms each have two 27-question Reading and Writing modules at 32 minutes each and two 22-question Math modules at 35 minutes each. The section break is ten minutes. Four additional Math-only forms have two 22-question modules each. There are 862 unique assigned IDs. Every Math module contains seven algebra, seven advanced math, four data and four geometry or trigonometry items. Five accept numeric input, including selected questions that also work without choices.

The numbered tests share content with regular practice. Separate custom sets can also overlap with the numbered tests. A fixed form makes repeated attempts comparable within this app. Results show correct counts, percentages and timing by module with follow-up work by topic. The actual SAT uses adaptive modules and scaled scoring. This release makes neither an adaptive decision nor an official score prediction. The graphing tool remains the independent Nomad calculator. The Desmos course links to the official website.

## Verification scope

The build verifies assignment sizes and overlap. Chromium submitted a full 98-question paper with the stored correct answers via the actual input controls. Its 98/98 result checks entry, grading and aggregation. It does not validate the answer keys themselves. The tests also exercised flagging, answer elimination, highlights across reload, accelerated break expiry, extended timing, exit after one completed module, saved notes, spaced review, search, deck matching, diagnostic length, formula filtering and the standalone offline document. See checks.txt for the run log and screens/ for selected screenshots.

The app stores progress on the current browser and origin. History keeps the most recent 30 sessions. It does not synchronize across devices. The site package contains student assets only. The offline HTML is about 2.72 MB. Layout tests spanned 320–1440 CSS pixels in Chromium. Physical phones, Safari and assistive technologies still need hands-on checks. There has been no external publication.

---

## Archived version 2 notes

The following development history describes the earlier release. The version 3 counts, features, artwork and sizes above take precedence.

## Stage 0 · baseline and priorities

The supplied four-file static app has a localStorage store, seeded question generators, hand-authored quizzes, a hash router, inline CSS, remote Google Fonts and Desmos v1.12 with a demonstration key. There was no package manifest or test suite. The source of record is original/Nomad SAT.zip (SHA-256 8b22295ac15de77d3cb47af21c99d771891c0240ac3cfa9ea8e8a94b6225df3f). Keep it outside the hosted folder. The Claude shell returned a frame 404. The uploaded ZIP ran locally with external requests blocked. The existing nine views opened in Chromium. The 360px home fit but navigation required a menu, long copy pushed art out of view and headline counts included variants. The calculator had no working local fallback, and the Math assembly and R&W assembly together were labeled a full test despite containing one module each.

Measured 747 Math entries (35 numeric) and 420 R&W. Prompt plus passage comparison found 717 and 417 distinct texts respectively. Option order was part of the old deduplication key. The generated Math bank came from 29 template families. Repeated patterns are useful drills but a poor measure of breadth. The percent lesson used r for both percentage and decimal rate. b in y = mx + b is a coordinate, not a point. Two R&W explanations named a fixed option position after shuffling. The old parser could count 0x10 as 16 and concatenate spaced digits. The score estimate linearly mapped accuracy to 200–800, storage errors were silent, and every visit generated the entire bank. These issues take priority over adding volume.

Order of work
1. Preserve content and progress, verify the keys, remove misleading estimates, add Mongolian scaffolding and vocabulary.
2. Provide local graphing, then the interactive calculator course.
3. Rebuild responsive views around the original routes and data. Test feedback, retention and privacy.
4. Check offline use, accessibility, imports, packaging and browser behavior. Record unresolved reviews.

## Stage 1 · data, accuracy and language

Recovered the original 1,167 records, 12 lessons, planner, reading tips, guides and quizzes from the pinned ZIP. The migration script independently compares the answer to the calculations for all 747 original Math records before any deduplication. There was one matching choice or response per prompt in this pass. That result does not establish that the wording of each question is unambiguous. We caught and fixed an initially truncated expanded-circle translation and a composition explanation that treated the same numerical result as wrong. Repaired the percentage multiplier, intercept and formula wording, the repeated word in the punctuation exercise and explanations tied to shuffled answer positions.

After removing repeated stems there are 717 original Math prompts and 417 R&W prompts. Added six problems, including two on trigonometry. The current bank totals 1,140 questions, with 723 Math questions including 37 numeric responses. The 225 algebra, 162 advanced math, 205 problem-solving/data and 131 geometry/trigonometry questions are a practice pool, not an official blueprint. The reading entries are checked structurally. Their language, alternative interpretations and answer keys still need editorial review.

The four areas and two response formats follow the [College Board overview](https://satsuite.collegeboard.org/sat/whats-on-the-test/math/overview). All new items are original. The founder should confirm the provenance of the inherited content before public use. No College Board items were imported.

Question-specific fields override content/skills.txt. The runtime merges each record with its skill to supply vocabulary, hint, concept, algebraic solution, calculator approach and common errors. The dictionary has 49 entries. Both mathematical prompts and worked examples need a Mongolian-speaking teacher's review. In particular check ординат for y-intercept, зэрэгцээ and параллель, the wording for supplementary angles, conditional probability, regression and the register of calculator instructions. The 11 math lessons and six reading lessons include short exercises. Try Хичээл, choose a topic and compare a worked example with an exercise.

The 132 repeated wording groups in patterns.json use a numeric-token heuristic. The report includes variants, not just mistakes. Selection favors unseen questions and spreads choices across families. The checks use exact fractions where possible, independent arithmetic for migrated templates, fixed reference calculations for hand-authored keys, choice normalization and structural tests. A changed reference explanation or translation needs review. A solver cannot prove every sentence, equivalent symbolic expression, domain restriction or rounded alternative. No item has been labeled as human-reviewed by the developer.

## Stage 2 · calculator and interactive course

Replaced the remote dependency with a lazy local component. It supports multiple expressions, scientific functions, degree/radian choice, tables, coordinate points, inequalities, graph zoom and drag, keyboard controls, a parameter slider and linear/quadratic fits. Separate contexts protect independent practice from lesson demos. Open Desmos сургалт, choose lessons 2, 8, 9 and 13, and change one value in each. Confirm that closing the calculator preserves the work, that clearing empties it, and that starting a practice or exam gives a clean sheet.

All 15 demonstrations opened in Chromium. The tests checked arithmetic, line intersection, changed data in the least-squares example, the quadratic fit, keyboard slider changes, panel resizing and scientific mode. The calculator is an independent teaching tool. See DESMOS.md for limits and licensing. The displayed intersections are numerical approximations. Check the English Desmos interface instructions against the current official product before public use.

## Stage 3 · study flow, history and mobile

Retained the original home, lessons, questions, planner, dashboard, resources and test routes. Reworked the mountain artwork and brand for small screens. Guided Math exposes translated questions, vocabulary and hints. Independent practice delays solutions. Exam mode locks help until final review. The quick quizzes sample the migrated pool, with the original fixed quiz content retained in the source. Exams include single and double Math modules, a short inherited reading set or a combined practice. No adaptive routing or scaled SAT estimates are claimed. Unanswered items count against the session total but do not count as submitted attempts on the dashboard.

The first same-origin visit maps nomadsat.v1 records, merged aliases, stars, lesson checks, the plan and historical scores to nomadsat.v2. Old in-progress tests and detailed prior test navigation stay in v1. A different origin has separate browser storage. Timers use real deadlines across reloads, while active practice time excludes hidden tabs. Recent reviews keep the last 30 sessions. Use one tab, especially on shared devices. A stale tab warns before overwriting changes. A local export is available for inspection. There is no server sync, profile or automatic cross-device import.

Feedback distinguishes observed results from students' self-reported reasons. Targeted notes cover selected distractors, and other items use skill-level guidance. Review dates start on a miss. On-time correct retries advance from day 1 to day 3 and day 7. A new miss restarts the schedule. Late retries are spaced at least one day apart. Try intentionally missing the first item, selecting an explanation and reloading Миний ахиц.

## Stage 4 · connection, maintenance and QA

The local shell including fonts, art and worker is about 150 kB uncompressed, about 77 kB estimated with gzip. The bank and calculator are separate downloads. The standalone HTML contains all assets and third-party notices and is about 1.85 MB. It needs no account, backend or external font. Cache storage can be evicted, and a phone's document preview app may block scripts. The local editor never transmits files. Try changing a hint on a copy of new.json, downloading the file, rebuilding and searching by ID. README.md covers templates, PDF placement and classroom review.

The build, validation, ESLint, unit tests, mutation tests and Playwright suite passed. The automated run exercised the original storage import, direct and independent practice, numeric fractions and invalid denominators, self-reports, reload, timing and expiry, flagging, two non-overlapping Math modules, lesson demonstrations, dictionary, R&W, planner and study-sheet downloads. It checked disconnected reload with a service worker and then opened a lesson, graph and question list offline. The single-file test served the document locally, blocked the connection, and exercised practice and computation. It recorded one request. All seven editor file types passed save round trips. The browser log is in checks.txt.

Viewport checks used Chromium at 360, 390, 768 and 1366 pixels across 13 routes. Additional desktop and mobile screenshots were reviewed. Fixed clipped selectors, mobile spacing, desktop panel overlap and initial keyboard focus. The cold-home check used 220 ms latency and 110,000 bytes/second and verified no eager bank or calculator request. Its measured time is an environment observation, not an end-user guarantee. The remaining release checks are a physical low-end Android phone, iOS/Safari, TalkBack or another screen reader, storage pressure and a native-language curriculum review. No accessibility certification, external publication or paid service is included.
