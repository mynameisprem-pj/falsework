# Falsework: Devpost write-up

Paste each section into the matching Devpost field. Replace the paragraph marked YOUR STORY before you submit.

**Tagline:** Every quiz app asks you the questions. Here, you question the quiz-taker, and work out why their math is wrong.

## Inspiration

A student believes 0.35 is bigger than 0.8, because 35 is bigger than 8. Now give them this quiz: which is larger, 0.75 or 0.5? 0.625 or 0.4? 3.14 or 3.1? They get every question right. The teacher moves on, and the misconception moves on too.

Grades can't show this. At UC San Diego, a quarter of the 529 students placed in the remedial Math 2 course in Fall 2024 had a 4.0 in high school math ([UCSD Guardian](https://ucsdguardian.org/2025/11/17/admissions-report-finds-academic-preparedness-deficiencies-in-incoming-ucsd-students/)).

YOUR STORY: two or three sentences about a time you, or someone you know, got right answers without really understanding, and when that caught up with you.

## What it does

Meet Max. Something is wrong with how Max does math. Ask Max anything and work out what.

- **Play the daily mystery.** Type a question and the creature answers with total confidence. Sometimes it's even right. Keep testing until you spot the hidden rule, name it, then catch the creature out with a new question it gets wrong. Your score is how few questions you needed. There's a daily case, a streak and a result to share.
- **Close all 24 cases.** Each creature holds one common misconception, across five topics from decimals to order of operations.
- **Teachers: let the creatures sit your quiz.** Paste a quiz and see who passes with wrong thinking. One click swaps as few questions as possible until nobody slips through. Teachers can also group a class by how students think instead of by score.
- **Test your own thinking.** About five questions, chosen as you go, show which creature thinks like you. Then you get to beat its rule.

**Why flip it?** To catch Max you have to form a theory, design a test for it and change your mind when it fails. A lucky right answer doesn't help. And it's easier to look hard at a mistake when it belongs to someone else.

## How we built it

Every misconception is a small program that answers questions the way someone with that belief would. That one decision powers everything: a creature is one of these programs with a face. Running all of them on a quiz shows who slips through. Searching for questions where they disagree repairs it. Comparing them with a student's answers finds the closest match.

Matching uses Bayesian updating with a 10% slip rate, and picks the question expected to remove the most uncertainty. The creatures are drawn in code as SVG. The app is plain HTML, CSS and JavaScript with no libraries. It costs nothing to run, and student answers never leave the browser. That matters for schools.

We chose not to use a language model at run time. A teacher can read each rule and check it, and a creature never breaks character.

**AI disclosure:** we used Claude Code to help design, write and test the project.

## How we tested it

We ran a simulation study, and anyone can rerun it with one command.

- **73%** of 10,000 random 10-question quizzes let at least one misconception through with one mark lost or none.
- Repair fixed **all 500** quizzes we tried, changing 1.8 of 10 questions on average.
- Diagnosis named the right thinking for **98%** of simulated students in 4.6 questions on average, with 1 answer in 10 a slip. The same number of random questions managed 45%.
- With 1 answer in 5 a slip, accuracy fell to 90%. Students guessing at random were wrongly given a misconception 6% of the time, and 15% in the worst topic.

These are simulated students who follow the same rules the tool looks for, so real accuracy will be lower. We have not run a classroom trial yet.

## Challenges

- **Our first version was the wrong product.** It worked, but it was a wall of tables that looked like every other quiz app. We kept the engine, threw away the interface and turned the player into the one asking questions.
- **One wrong answer proves nothing.** It could be a slip. So on a teacher's quiz, a creature is only caught when it loses two marks.
- **A wrong guess has to teach something.** When you name the wrong rule, the creature points to the clue that rules it out.
- **Naming the wrong rule could hurt a real student.** So there is a "no single rule" result, and you can always say "that's not me".

## What we learned

A right answer is only evidence if a wrong idea would have given a different one. Writing good questions means knowing the wrong ideas as well as the right one.

## What's next

1. **Classroom pilot.** Two or three teachers and about 60 students. Each student does the diagnosis, then explains two answers aloud. We measure how often the explanation matches the rule we named. Our bar is 75% agreement. Below that, the rules need work before anything else.
2. **Does catching the creature help?** Compare playing the mystery with ordinary corrections, using a follow-up quiz two weeks later.
3. **Teacher-written misconceptions.** Let teachers describe a misconception in words, use AI to draft the program, and have the teacher approve it by checking its answers.
4. **More subjects.** Any topic where wrong ideas give predictable answers, such as algebra, chemistry balancing or grammar.

## What it builds on

- Brown and Burton (1978), *Diagnostic models for procedural bugs in basic mathematical skills*: errors as faulty procedures.
- Steinle and Stacey (2003, 2004): long-term studies of decimal misconceptions in more than 3,000 students.
- Chen, Liu and Sonkar (ACL 2026), *MalruleLib*: misconceptions as code, used to test AI models.
- Imran and Bulathwela (2026), *Catching the Correct Answer Trap*: AI tutors miss flawed reasoning behind right answers.

What we add is turning misconceptions into characters that learners investigate, and letting those same characters check and repair a teacher's quiz.

**Built with:** JavaScript, HTML, CSS, SVG, Node.js, Claude Code
