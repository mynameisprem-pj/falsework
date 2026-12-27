# Falsework

**A daily math mystery. You ask the questions, and work out why the answers are wrong.**

Meet Max. Max thinks 0.35 is bigger than 0.8, "because 35 is bigger than 8", and still scores 6/6 on an ordinary decimals quiz. Question Max, find the hidden rule, then catch Max out.

**[Play it now](https://mynameisprem-pj.github.io/falsework/)**

## Run it

Open `index.html` in a browser. There is nothing to install, no server, no account and no API key.

## What it does

| Page | What happens |
| --- | --- |
| Today | A daily mystery creature. Ask questions, name its rule, catch it out in as few questions as possible. |
| Cases | All 24 creatures, one for each misconception. |
| Teachers | Paste a quiz and see which creatures pass it with wrong thinking. Fix it in one click. Group a class by how students think. |
| Test my own thinking | About five adaptive questions find the creature that thinks like you. |

Five topics and 24 misconceptions: comparing decimals, comparing fractions, order of operations, negative numbers and column subtraction.

## How it works

Every misconception is a small function that takes a question and returns the answer a student holding that belief would give.

- **Audit:** run all of them on the quiz. A misconception is caught when it loses at least two marks, because one could be a slip.
- **Repair:** a greedy search swaps in the question that exposes the most, and stops when no swap helps. If the quiz is too short to catch everything, it adds questions.
- **Diagnosis:** a Bayesian model covers sound thinking, each misconception, and "something else", with a 10% slip rate. The next question is the one expected to remove the most uncertainty.

`engine.js` holds the rules and algorithms, `creatures.js` the cast, `pictures.js` the explanations and `app.js` the game and pages. To add a misconception, add one entry with a `run` function to a topic in `engine.js` and a name in `creatures.js`.

## Test and reproduce

```bash
node --test test.js
```

```bash
node bench.js
```

The second command reruns the simulation study and rewrites `results.js`, which the Evidence page reads. It takes about 30 seconds.

## Limits

Daily cases repeat after 24 days.

All results come from simulated students and computer-made quizzes. No classroom trial has been run. See the Evidence page for details.

## AI use

Built with Claude Code. The running app makes no AI calls.
