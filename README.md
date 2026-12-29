# Falsework

**A learning game where you ask the questions, and work out why the answers are wrong.**

Meet Max. Max thinks 0.35 is bigger than 0.8, "because 35 is bigger than 8", and still scores 6/6 on an ordinary decimals quiz. Question Max, find the hidden rule, then catch Max out.

**[Play it now](https://falsework-quiz.vercel.app/)**

## Run it

Open `index.html` in a browser. There is nothing to install, no server, no account and no API key.

## What it does

**Nine worlds**, with 42 creatures that each follow one common misconception: comparing decimals, comparing fractions, order of operations, negative numbers, column subtraction, percentages, equations, falling objects (physics) and past tense (grammar).

**Five stages in each world**, and each one plays differently:

| Stage | What you do |
| --- | --- |
| Mini-game | Different in every world: predict first, then watch what really happens. Each wrong choice is a trap set by a creature that thinks that way |
| Mystery | Question a creature, name its rule and catch it out |
| Impostor | Three creatures answer the same question. Only one thinks straight |
| Teach | Pick the question that will change a creature's mind |
| Boss | It asks and you answer. Beat it, then name its secret rule |

The nine mini-games: dig for treasure on a number line, bet on which tank is fuller, load a ship in the right order, steer a submarine, pay a pirate in coins, climb a mountain by percent, keep a balance level, drop two weights, and send verbs through a time machine.

There's also a new **daily mystery**, a **Teachers** page (paste a quiz, see which creatures pass it with wrong thinking, and fix it in one click) and **Test my own thinking**, which finds the creature that thinks like you.

## How it works

Every misconception is a small function that takes a question and returns the answer a student holding that belief would give.

- **Audit:** run all of them on the quiz. A misconception is caught when it loses at least two marks, because one could be a slip.
- **Repair:** a greedy search swaps in the question that exposes the most, and stops when no swap helps. If the quiz is too short to catch everything, it adds questions.
- **Diagnosis:** a Bayesian model covers sound thinking, each misconception, and "something else", with a 10% slip rate. The next question is the one expected to remove the most uncertainty.

`engine.js` holds the rules and algorithms, `creatures.js` the cast, `pictures.js` the explanations, `games.js` the mini-games and boss battles, `worlds.js` the map and stages, and `app.js` the daily game and other pages. To add a misconception, add one entry with a `run` function to a topic in `engine.js` and a name in `creatures.js`.

## Test and reproduce

```bash
node --test test.js
```

```bash
node bench.js
```

The second command reruns the simulation study and rewrites `results.js`, which the Evidence page reads. It takes about 15 seconds.

## Limits

Daily cases repeat after 42 days. Progress is saved in one browser only.

All results come from simulated students and computer-made quizzes. No classroom trial has been run. See the Evidence page for details.

## AI use

Built with Claude Code. The running app makes no AI calls.
