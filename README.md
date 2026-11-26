# EC5301 Control Studio

A study app for **EC5301 Control Systems Design** (University of Ruhuna, Dept. of Electrical and Information Engineering), built from the module information sheet. It covers all five learning outcomes and every topic in the outline, and is built to take you from first principles to exam-ready.

Open `index.html` in any modern browser — no install, no build step, works offline (KaTeX is bundled in `vendor/`). Progress is saved in your browser's local storage.

## What's inside

| Section | Contents |
|---|---|
| **Learn** | 6 units, 33 lessons with key-formula boxes, exam tips, common mistakes and worked examples (try first, then reveal). |
| **Labs** | 8 interactive tools: step response, Routh–Hurwitz (with ε and auxiliary rows, K-range), root locus (all 8 sketching rules computed), Bode (exact + asymptotes, margins, corner table), PID tuning (disturbance, control effort, Ziegler–Nichols), compensator design (lead/lag on Bode, lead on root locus, step by step), transfer-function calculator (partial fractions, error constants), state space. |
| **Practice** | 70 concept questions, 16 endless numerical drill generators (checked to a tolerance, with full working), 54 flashcards with 5-box spaced repetition, 6 exam-style structured questions with step-by-step model answers. |
| **Exam kit** | One-page formula sheet, 21-day study plan with saved ticks, grade calculator (CA 40% + final 60%, pass rules), answer playbooks per question type, mistakes that cost marks. |

| Unit | Topic | LO |
|---|---|---|
| 1 | Modelling, Laplace, transfer functions, block diagrams, Mason, state space | LO-1 |
| 2 | Poles/zeros, 1st/2nd-order specs, dominant poles, steady-state error, Routh–Hurwitz | LO-1 |
| 3 | P, PI, PD, PID; Ziegler–Nichols; disturbance rejection | LO-2 |
| 4 | Root locus: rules, gain selection, lead and lag compensation | LO-3 |
| 5 | Frequency response, Bode plots, GM/PM, Nyquist, lead and lag on Bode | LO-4 |
| 6 | MATLAB Control System Toolbox, python-control, Simulink, lab reports | LO-5 |

## Accuracy

Every number in the worked examples was computed with the app's own maths engine (`assets/js/lib/cmath.js`) and cross-checked against the textbook results in Ogata and Nise. Run the checks with:

```
node tests/cmath.test.js
```

## Layout

```
index.html                 app entry
assets/css/app.css         styles (light and dark)
assets/js/lib/cmath.js     polynomials, roots, Routh, root locus, Bode, margins, simulation, design
assets/js/lib/plot.js      SVG plotting
assets/js/content/         lessons (unit1–6), quiz, flashcards, exam questions, kit
assets/js/practice/        numerical drill generators
assets/js/labs/            interactive labs
assets/js/app.js           router and views
vendor/katex/              KaTeX 0.16.11 (MIT) for maths rendering
tests/                     maths engine tests (Node)
```
