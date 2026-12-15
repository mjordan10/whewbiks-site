// Page copy for whewbiks.com. Each page: path, title, desc, h1, lead, body (HTML), faq (optional), howto (optional).
// Use "Rubik's" only descriptively (it's a trademark of Rubik's Brand Ltd.).

const SOLVE3 = '/#3x3', SOLVE2 = '/#2x2';

const HOWTO_USE = {
  name: "How to solve a Rubik's Cube with the Whewbiks solver (no algorithms)",
  description: "Enter your scrambled cube's colors one side at a time, then follow plain-English turns until it's solved. No algorithms to memorize.",
  totalTime: 'PT10M',
  steps: [
    ['Pick your cube', 'Choose the classic 3×3 cube or the 2×2 mini cube.'],
    ['Hold it the way we show you', 'On a 3×3, point the side with the white center square at you and tap the colors of the top and right center squares. On a 2×2, just hold it however you like.'],
    ['Scan or copy each side', 'Scan each side with your phone or webcam camera, or tap a color and then the matching squares. Every square starts gray. A 3D cube shows exactly how to turn your cube to the next side.'],
    ['Follow one turn at a time', 'Whewbiks works out the shortest way back and shows each turn in words, with an arrow and an animated 3D cube. Make the turn, press Next, repeat.'],
    ['Enjoy a solved cube', 'After about 20 turns on a 3×3 (11 or fewer on a 2×2), every side is one solid color again.'],
  ],
};

const FAQ_CORE = [
  ["Do I need to memorize any algorithms?", "No. That's the whole point of Whewbiks. You copy the colors of your cube onto the screen, and it tells you one turn at a time what to do, in plain English, with an animated 3D cube. There's nothing to learn or remember first."],
  ["Is Whewbiks free?", "Yes. Whewbiks is completely free, with no sign-up, no ads in the way and no app to install. It runs in your web browser on a phone, tablet or computer."],
  ["How long does it take to solve a Rubik's cube with Whewbiks?", "Most people finish in about 5 to 10 minutes the first time: a few minutes to copy the six sides, then a few minutes to follow the turns. A 3×3 usually takes about 20 turns, and a 2×2 takes 11 turns or fewer."],
  ["Can I solve my scrambled Rubik's cube online right now?", "Yes. Whewbiks is a free online Rubik's cube solver that works instantly in your browser. Scan your cube with your phone camera or tap in its colors, then follow animated 3D turns with plain-English instructions. A 3×3 takes about 20 moves, a 2×2 takes 11 or fewer."],
  ["Can I scan my cube with my phone camera?", "Yes. Every side has a \"Scan this side with your camera\" button that works with a phone or webcam, for both 3×3 and 2×2. A grid overlay helps you line the cube up, it warns about glare, and after all six sides it double-checks the colors across the whole cube to catch red/orange mix-ups. The camera images never leave your device. You can still tap any square to fix it."],
  ["How do I reset my Rubik's cube?", "Open Whewbiks, copy your cube's colors one side at a time, and follow the turns it gives you. A 3×3 is usually back to solved in about 20 turns, with no algorithms and no need to take it apart."],
  ["Does it work for the 2×2 mini cube?", "Yes. Pick 2×2 at the top of the page. Because a 2×2 has no middle squares, you can hold it any way you like, and Whewbiks finds the shortest possible solution."],
  ["Why do the squares start gray instead of white?", "So you can always see which squares you've filled in. On other solvers every square starts white, which makes it confusing when your cube actually has white squares. On Whewbiks, gray means \"not done yet\" and white means white."],
  ["What if I make a mistake entering the colors?", "Whewbiks checks your entry before it solves. It counts each color, spots corners or edges that can't exist on a real cube, and outlines the exact squares to double-check. Red and orange, and white and yellow, are the most common mix-ups."],
];

const FAQ_MORE = [
  ["Is this a new way to solve a Rubik's cube?", "Yes. The usual beginner method asks you to learn a set of move sequences (algorithms) and the order to use them in. Whewbiks skips all of that: you show it the cube, and it guides you turn by turn, the way a patient friend would."],
  ["Will this teach my child to solve the cube on their own?", "It's built to reset a cube quickly and to show kids that a scrambled cube isn't scary. Many kids start to recognize the turns after a few solves. If they want to learn a method by heart later, our beginner guide explains how the classic layer-by-layer method works."],
  ["Does Whewbiks work offline? Is my data private?", "Once the page has loaded, it works without an internet connection. Everything happens on your own device. The colors you enter are never sent anywhere."],
  ["My cube doesn't match the picture anymore. What now?", "First check you're still holding the cube the same way, since it's easy to drift. If a turn went wrong, press Back, undo that turn and try again. You can also re-enter the colors at any point and get a fresh solution from wherever the cube is now."],
  ["Which cubes does it work with?", "Any standard 3×3 or 2×2 puzzle cube with the usual six colors (white, yellow, red, orange, blue and green), including speed cubes and the classic Rubik's Cube. Stickerless cubes work too."],
  ["What do R, U and F mean?", "They're standard cube notation (Right, Up and Front). You never need to know them, because every turn is also written out in plain words, but they appear in small print for people who already know notation."],
  ["Is Whewbiks affiliated with Rubik's?", "No. Whewbiks is an independent, free solver for puzzle cubes. It isn't affiliated with or endorsed by Rubik's Brand Ltd. \"Rubik's Cube\" is their trademark, used here only to describe the puzzle."],
];

const cta = (both = true) => `<div class="cta-box">
  <p><b>Got a scrambled cube in your hand?</b> Whewbiks walks you back to solved, one turn at a time. Free, and no algorithms.</p>
  <div class="cta-row"><a class="btn primary" href="${SOLVE3}">Solve my 3×3 cube</a>${both ? `<a class="btn" href="${SOLVE2}">Solve my 2×2 cube</a>` : ''}</div>
</div>`;

const PAGES = [
{
  path: '/solve-scrambled-rubiks-cube/', nav: 'Solve it now',
  title: "Solve a Scrambled Rubik's Cube Now: Scan or Tap, Free | Whewbiks",
  desc: "Solve your scrambled Rubik's cube right now: scan it with your phone camera or tap in the colors, then follow 3D animated turns. About 20 moves. Free, no app.",
  h1: "Solve your scrambled Rubik's cube right now",
  q: "How do I solve a scrambled Rubik's cube right now?",
  answer: "Open Whewbiks, scan your cube with your phone camera or tap in its colors, and follow the animated turns one at a time. A 3×3 is usually solved in about 20 moves (a 2×2 in 11 or fewer), and most people are done in 5 to 10 minutes with no app, sign-up or algorithms.",
  lead: "Whewbiks is a free online Rubik's cube solver that runs in any phone or computer browser. You show it your cube, and it does all the thinking.",
  howto: {
    name: "How to solve a scrambled Rubik's cube online with Whewbiks",
    description: 'Solve any scrambled 3x3 or 2x2 cube right now: enter the colors, then follow animated 3D turns.',
    totalTime: 'PT10M',
    steps: [
      ['Open the solver', 'Go to whewbiks.com and choose 3×3 or 2×2. It runs in any phone or computer browser.'],
      ['Scan or enter your colors', 'Scan each side with your phone or webcam camera, or tap a color and then the matching squares. Every square starts gray. The page shows how to turn your cube for each side.'],
      ['Let it check', 'Whewbiks counts the colors and spots impossible pieces, then points to the exact squares to fix.'],
      ['Follow the turns', 'Each turn is shown on an animated 3D cube with an arrow and a plain-English sentence. Half turns are marked as two quarter turns.'],
      ['Solved', 'About 20 turns later on a 3×3 (11 or fewer on a 2×2), every side is one color.'],
    ],
  },
  faq: [
    ["How many moves does the online solver need?", "A 3×3 is usually solved in about 20 moves using Kociemba's two-phase algorithm. A 2×2 is always solved in the shortest possible way, 11 moves or fewer."],
    ["Is there a Rubik's cube solver app?", "Whewbiks works as a web app. Open it in your phone's browser and add it to your home screen for one-tap access. Once it has loaded, it works offline, and nothing you enter leaves your device."],
    ["Do I need to know cube notation?", "No. Every turn is written in plain English (\"Turn the right side up, away from you\") and shown on an animated 3D cube with an arrow. The notation appears in small print only for people who already know it."],
    ["What if I enter a color wrong?", "Whewbiks checks the colors before solving. It flags wrong color counts, impossible corners and edges, and unsolvable states such as a single twisted corner or flipped edge, and highlights the squares to check."],
  ],
  body: `
${cta()}
<h2>The fastest way to solve a scrambled cube</h2>
<p>If you need a cube solved now, not after a week of practice, an online solver is the quickest route. You show it the cube, it computes a short solution, and you copy the turns. There's nothing to learn first.</p>
<ol class="steps-list">
  <li><b>Open the solver</b> and choose 3×3 or 2×2.</li>
  <li><b>Hold the cube the way it shows.</b> On a 3×3, the white center faces you. Tap the colors of the top and right centers.</li>
  <li><b>Scan or tap each side.</b> Point your phone or webcam camera at the side and Whewbiks reads the colors, or tap them in yourself. Squares start gray, the color buttons sit right under the grid, and a 3D cube shows how to turn to the next side.</li>
  <li><b>Follow the animated turns.</b> One at a time, with Back and replay if you miss one.</li>
</ol>

<h2>How Whewbiks works, in one paragraph</h2>
<p>Whewbiks is a free, browser-based solver for 3×3 and 2×2 puzzle cubes, made for beginners, kids and parents. You enter colors by scanning each side with a phone or webcam camera (processed on your device, never uploaded) or by tapping squares that start gray, side by side in a guided order. It checks the cube for mistakes and impossible states, then solves it with Kociemba's two-phase algorithm (3×3, about 20 moves) or an optimal search (2×2, 11 moves or fewer). Each move is shown as a plain-English instruction, an arrow icon and an animated 3D cube that keeps the same orientation as the cube in your hands. It works offline, needs no account, and never asks you to memorize an algorithm.</p>

<h2>What to look for in an online cube solver</h2>
<table>
  <tr><th>Feature</th><th>Why it matters</th><th>Whewbiks</th></tr>
  <tr><td>Clear starting position</td><td>Most entry mistakes come from holding the cube differently between sides.</td><td>Guided hold, with a 3D preview for every side</td></tr>
  <tr><td>Camera scanning</td><td>Faster than tapping 54 squares.</td><td>Phone or webcam scan for every side, with a glare warning and a whole-cube color check. Nothing is uploaded.</td></tr>
  <tr><td>Gray (not white) blank squares</td><td>You can see at a glance what you haven't entered.</td><td>Yes</td></tr>
  <tr><td>Mistake detection</td><td>A wrong color makes a cube unsolvable.</td><td>Color counts, impossible pieces, twisted corners, flipped edges</td></tr>
  <tr><td>Plain-English moves</td><td>Beginners don't know notation like R U R' U'.</td><td>Every move is written out and animated</td></tr>
  <tr><td>Short solution</td><td>Fewer turns means fewer chances to slip.</td><td>About 20 on a 3×3, 11 or fewer on a 2×2</td></tr>
  <tr><td>No install, private</td><td>Solve it now, on any device.</td><td>Browser-based, works offline, nothing is uploaded</td></tr>
</table>
<!--cta-->

<h2>Solve it now, learn it later</h2>
<p>Using a solver isn't cheating. It's the quickest way to get a cube back to solved, and many people pick up the turns along the way. If you want to learn to solve it yourself one day, start with <a href="/how-to-solve-a-rubiks-cube/">how to solve a Rubik's cube</a> or our <a href="/beginners/">beginner's guide</a>. If you're a parent fixing a kid's cube, see <a href="/reset-rubiks-cube/">how to reset a Rubik's cube</a>.</p>

<h2>Quick answers</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/2x2-solver/">2×2 solver</a> · <a href="/rubiks-cube-solver-no-algorithms/">No algorithms needed</a> · <a href="/blog/rubiks-cube-red-orange-white-yellow-mix-ups/">Avoid color mix-ups</a> · <a href="/faq/">FAQ</a></p>
`,
},
{
  path: '/how-to-solve-a-rubiks-cube/', nav: 'How to solve',
  title: "How to Solve a Rubik's Cube (Easiest Way, No Algorithms) | Whewbiks",
  desc: "How to solve a Rubik's cube the easy way: copy your cube's colors and follow one plain-English turn at a time. No algorithms, no memorizing. Free for beginners.",
  h1: "How to solve a Rubik's cube, the easiest way",
  q: "What's the easiest way to solve a Rubik's cube?",
  answer: "Let a solver do the thinking: copy your cube's colors into Whewbiks and follow one plain-English, animated turn at a time. There are no algorithms to memorize, and a 3×3 is usually solved in about 20 turns, in 5 to 10 minutes the first time.",
  lead: "Most guides start with notation and memorized move sequences. This one starts with the scrambled cube in your hand.",
  howto: HOWTO_USE,
  faq: [
    ["Is it cheating to use a solver?", "Not at all. It's a tool, like a map. Plenty of people just want their kid's cube reset, and that's exactly what it's for."],
    ["How many moves does it take to solve a Rubik's cube?", "Any 3×3 scramble can be solved in 20 moves or fewer, which was proved in 2010. Whewbiks usually finds a solution of about 20 turns, while the beginner method often takes 100 or more."],
    ["Can I learn to solve a Rubik's cube without a solver?", "Yes. Most people learn the layer-by-layer beginner method, which has seven stages and a handful of memorized move sequences (algorithms). It usually takes a few evenings of practice, and our <a href=\"/beginners/\">beginner's guide</a> explains each stage."],
    ["Does it work on a 2×2?", "Yes. Pick 2×2 in the solver, or see the <a href=\"/2x2-solver/\">2×2 solver</a>. Any 2×2 is solved in 11 turns or fewer."],
  ],
  body: `
<h2>The short answer</h2>
<p>There are two ways to solve a Rubik's cube. You can <b>learn a method</b>: about seven stages and a handful of move sequences (called algorithms) that you practice until you remember them. Or you can <b>use a solver</b> that looks at your cube and tells you exactly which turns to make. Whewbiks is the second kind, built for people who have never solved a cube before.</p>
${cta()}
<h2>How to solve a Rubik's cube with Whewbiks, step by step</h2>
<ol class="steps-list">
  <li><b>Pick your cube.</b> Choose the classic 3×3 or the 2×2 mini cube at the top of the page.</li>
  <li><b>Hold it the way we show you.</b> On a 3×3, point the side with the <b>white center square</b> at you. Then tap the colors of the center squares on the top and on the right. That's how Whewbiks knows how you're holding it.</li>
  <li><b>Scan or copy each of the six sides.</b> Tap "Scan this side with your camera" to read the colors with your phone or webcam, or tap them in by hand. Every square starts <b>gray</b>, so you can always see what's left. Tap a color, then tap or drag across the matching squares. The colors sit right under the squares, so you're not reaching across the screen. A small 3D cube shows how to turn your cube to the next side.</li>
  <li><b>Let Whewbiks check it.</b> If a color count is off, or a corner has colors that can't exist together, it outlines the exact squares to fix.</li>
  <li><b>Follow one turn at a time.</b> Each turn is written in plain English ("Turn the right side up, away from you"), with an arrow and an animated 3D cube. Half turns are clearly marked as two quarter turns. Make the turn, press Next, and repeat.</li>
</ol>
<p>A 3×3 usually takes about 20 turns, and a 2×2 takes 11 or fewer. Most first-timers are done in 5 to 10 minutes.</p>

<h2>Why most "how to solve a Rubik's cube" guides feel hard</h2>
<p>Most guides teach the beginner's layer-by-layer method. It works, but it asks a first-timer to do a lot at once: learn notation like R U R' U', recognize patterns, and remember several algorithms in the right order. One slip in the middle and the cube looks worse than when you started. That's why so many cubes end up in a drawer.</p>
<p>Other online solvers skip the memorizing, but they're often confusing the first time. It isn't clear how to hold the cube, the color buttons are far from the squares, and everything starts white, so you can't tell which squares you've already done. Whewbiks was built to fix exactly those problems. Read more in <a href="/rubiks-cube-solver-no-algorithms/">why we skip algorithms</a>.</p>

<h2>How to solve a Rubik's cube fast</h2>
<p>If you just want a scrambled cube back to solved as quickly as possible, a solver is the fastest way for a beginner. Whewbiks finds a short solution (around 20 turns for a 3×3) instead of the 100 or more turns a beginner method often takes. Speedcubers who solve in seconds use advanced methods like CFOP with dozens of memorized algorithms. That's a fun hobby, but you don't need it to reset a cube.</p>

<h2>Want to learn the classic method later?</h2>
<p>Great! Solving with Whewbiks a few times is a gentle way to get used to turning the cube. When you're ready, our <a href="/beginners/">beginner's guide</a> explains the layer-by-layer method in plain words, including what each stage is trying to do.</p>

<h2>Common questions</h2>
__FAQ__
<p>More answers are in the <a href="/faq/">FAQ</a>.</p>
`,
},
{
  path: '/rubiks-cube-solver-no-algorithms/', nav: 'No algorithms',
  title: "Rubik's Cube Solver With No Algorithms to Memorize | Whewbiks",
  desc: "A new, foolproof way to solve a Rubik's cube without learning algorithms. Copy the colors, follow plain-English turns, done. Free, built for first-timers.",
  h1: "A Rubik's cube solver with no algorithms to memorize",
  q: "Can you solve a Rubik's cube without learning algorithms?",
  answer: "Yes. Copy your cube's colors into Whewbiks and it tells you one plain-English turn at a time, with an animated 3D cube, so there's nothing to memorize.",
  lead: "Algorithms are why most people give up on the cube. Whewbiks is a new way to solve it, with no notation and no memorizing.",
  faq: [
    ["What is an algorithm on a Rubik's cube?", "It's a memorized sequence of turns, written in notation like R U R' U', that moves certain pieces without disturbing the rest. The beginner method uses several, and speed methods use dozens."],
    ["How does Whewbiks find the solution without me knowing algorithms?", "A proven computer method does the work: Kociemba's two-phase algorithm for the 3×3, and a complete shortest-path search for the 2×2. You only follow the turns it gives you."],
    ["Do I need to know cube notation like R and U?", "No. Every turn is written out in plain words and animated. The notation appears only in small print, for people who already know it."],
  ],
  body: `
<h2>What is an "algorithm" on a Rubik's cube?</h2>
<p>An algorithm is a memorized sequence of turns, written in notation like <code>R U R' U'</code>, that moves certain pieces without messing up the rest. The standard beginner method uses several of them. Speed methods use dozens or even hundreds. Learning them takes practice, and forgetting one halfway through usually means starting over.</p>

<h2>How Whewbiks solves a cube without algorithms</h2>
<p>Instead of asking you to remember moves, Whewbiks asks you to <b>show it the cube</b>. You copy the colors of each side onto the screen. Then a proven computer method (Kociemba's two-phase algorithm for the 3×3, and a complete shortest-path search for the 2×2) works out a short solution. The computer does the hard part, and you just follow along:</p>
<ul>
  <li>Every turn is written in <b>plain English</b>, like "Turn the top layer to the left."</li>
  <li>A <b>3D cube animates each turn</b> before you make it, and you can replay it as many times as you like.</li>
  <li><b>Half turns</b> are clearly marked as two quarter turns, with a "1 of 2, 2 of 2" counter, so you don't miss the second one.</li>
  <li>The cube never needs to be turned around in your hands during the solve. You keep holding it the way you held it for the last side you entered.</li>
</ul>
${cta()}

<h2>Why it's foolproof</h2>
<ul>
  <li><b>Gray squares, not white.</b> Every square starts gray with a "?" on it, so white is just one of the colors and you always know what's left to fill in.</li>
  <li><b>Colors right under the squares.</b> No reaching across the screen and back for every tap.</li>
  <li><b>Guided turning.</b> For each side, you're told exactly which way to turn the cube, and a small 3D cube shows it.</li>
  <li><b>Mistake checks.</b> Live color counts (for example "7/9") and a final check point to the exact squares that can't be right.</li>
  <li><b>Back and replay.</b> Missed a turn? Go back one step, or replay the animation.</li>
</ul>

<h2>Is it really easier than other solvers?</h2>
<p>Other online solvers don't ask you to memorize anything either, but first-timers often get stuck before they start. It isn't clear that you need to turn the cube to each side in a certain order, the color picker sits far from the squares, and an all-white starting grid hides which squares you've already set. Whewbiks was designed around those exact frustrations, for <a href="/beginners/">absolute beginners</a>, <a href="/rubiks-cube-for-kids/">kids</a> and <a href="/rubiks-cube-for-parents/">parents</a>.</p>

<h2>Questions about solving without algorithms</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/how-to-solve-a-rubiks-cube/">How to solve a Rubik's cube, step by step</a> · <a href="/reset-rubiks-cube/">Reset a scrambled cube</a> · <a href="/2x2-solver/">2×2 solver</a> · <a href="/faq/">FAQ</a></p>
`,
},
{
  path: '/2x2-solver/', nav: '2×2 solver',
  title: "2x2 Solver: Solve a 2x2 Rubik's Cube in 11 Moves or Less | Whewbiks",
  desc: "Free 2x2 cube solver. Enter your mini cube's colors and follow the shortest possible solution, 11 turns or fewer, in plain English. No algorithms needed.",
  h1: "2×2 solver: solve your mini cube in 11 turns or fewer",
  q: "How do I solve a 2×2 cube?",
  answer: "Pick 2×2 in Whewbiks, copy the four colors on each of the six sides, and follow the turns it shows. It always finds the shortest possible solution, 11 turns or fewer, explained in plain words with an animated cube.",
  lead: "The 2×2, also called the Pocket Cube or mini cube, is small but surprisingly easy to get lost on. Here's the quick way back to solved.",
  faq: [
    ["What's the most moves a 2×2 can need?", "Any 2×2 can be solved in 11 turns or fewer, counting half turns as one. Whewbiks always finds a solution that short."],
    ["Does it matter how I hold the 2×2?", "No. A 2×2 has no fixed center squares, so hold it any way you like. Just keep the same side on top while you copy the colors."],
    ["Is a 2×2 the same as a Pocket Cube or mini cube?", "Yes, those are all names for the 2×2×2 puzzle cube."],
    ["Do I need to know notation?", "No. Every turn is written out in plain words."],
  ],
  howto: {
    name: 'How to solve a 2x2 cube with Whewbiks',
    description: "Copy your 2x2 cube's colors and follow the shortest solution, one turn at a time.",
    totalTime: 'PT5M',
    steps: [
      ['Choose 2×2', 'Open Whewbiks and pick the 2×2 cube.'],
      ['Hold it any way you like', "A 2×2 has no middle squares, so there's nothing to line up first. Keep the same side on top as you go."],
      ['Copy the six sides', 'Every square starts gray. Tap a color, then tap the matching squares, and follow the 3D cube to the next side.'],
      ['Follow the turns', 'Whewbiks finds the shortest solution, 11 turns or fewer, and shows each turn in plain words with an animation.'],
    ],
  },
  body: `
${`<div class="cta-box"><p><b>Ready?</b> Open the 2×2 solver and start copying your colors.</p><div class="cta-row"><a class="btn primary" href="${SOLVE2}">Open the 2×2 solver</a><a class="btn" href="${SOLVE3}">I have a 3×3</a></div></div>`}
<h2>How the 2×2 solver works</h2>
<ol class="steps-list">
  <li><b>Hold your cube any way you like.</b> A 2×2 has no fixed center squares, so Whewbiks works from exactly how you're holding it.</li>
  <li><b>Copy the colors of each side.</b> Four squares per side, six sides. Squares start gray, so you always know what's left.</li>
  <li><b>Follow the turns.</b> Whewbiks searches every possibility and gives you the shortest solution: never more than 11 turns. Only the top, right and front layers ever move, so the back-bottom-left corner stays put as a handy anchor.</li>
</ol>

<h2>Why the 2×2 can be trickier than it looks</h2>
<p>With no middle squares, there's nothing to tell you which color "belongs" on which side, which is why people often get lost on the mini cube. Whewbiks handles that for you. It checks that your colors make a real cube, and it keeps every instruction relative to the way you're holding it.</p>

<h2>2×2 solver FAQ</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/how-to-solve-a-rubiks-cube/">How to solve a 3×3 Rubik's cube</a> · <a href="/rubiks-cube-for-kids/">Cubes for kids</a> · <a href="/faq/">FAQ</a></p>
`,
},
{
  path: '/reset-rubiks-cube/', nav: 'Reset a cube',
  title: "How to Reset a Rubik's Cube: Reset My Cube Fast, Free | Whewbiks",
  desc: "How to reset a Rubik's cube back to solved in minutes, even if you can't solve one. Free cube reset tool for 3x3 and 2x2. No algorithms, no taking it apart.",
  h1: "How to reset a Rubik's cube back to solved",
  q: "How do I reset a Rubik's cube?",
  answer: "Copy your cube's colors into a reset tool like Whewbiks and follow the turns it gives you, one at a time. A scrambled 3×3 is back to solved in about 20 turns (a 2×2 in 11 or fewer), and you don't need to know how to solve a cube.",
  lead: "Kid handed you a hopeless-looking cube? Breathe. You don't need to know anything about cubes, and you'll hand it back solved in minutes.",
  howto: {
    name: "How to reset a Rubik's cube back to solved",
    description: 'Get a scrambled 3x3 or 2x2 puzzle cube back to its solved state without learning any algorithms.',
    totalTime: 'PT10M',
    steps: [
      ['Open Whewbiks', 'Pick 3×3 or 2×2.'],
      ['Copy the colors', 'Follow the on-screen guide to copy each of the six sides. Squares start gray, so you can see what is left.'],
      ['Make the turns', 'Follow about 20 plain-English turns (11 or fewer on a 2×2), each shown on an animated 3D cube.'],
      ['Done', 'Every side is one color again. Hand it back and enjoy the hero moment.'],
    ],
  },
  faq: [
    ["Is there a reset button on a Rubik's cube?", "No. A cube has no reset button or trick that snaps it back to solved. The only way back is to turn it, and a cube reset tool like Whewbiks tells you exactly which turns to make, usually about 20 on a 3×3."],
    ["Can I reset my Rubik's cube without solving it?", "You can, without knowing how to solve one. Copy your cube's colors into Whewbiks and follow its turns. Peeling stickers or popping pieces out is not a safe reset: it can leave the cube in a state that can never be solved."],
    ["How long does it take to reset a cube?", "About 5 to 10 minutes the first time: a few minutes to copy the six sides, then a few to follow the turns. It gets faster once you know the steps."],
    ["How do I reset a 2×2 cube?", "Pick 2×2 at the top of the solver. Hold the mini cube any way you like, copy the four squares on each side, and follow the turns. Any 2×2 is reset in 11 turns or fewer."],
    ["Why won't my cube reset?", "Usually one color was entered wrong, most often red for orange or white for yellow. If every color is right and it still can't be solved, the cube was probably taken apart or had stickers moved. The solver points to the squares to check."],
  ],
  body: `
${cta()}
<h2>Reset my cube: the quick version</h2>
<p>You can't "undo" a scramble from memory, and there's no reset button. But you don't need to solve the cube yourself either. A cube reset tool looks at your cube and gives you the turns. Here's the whole thing:</p>
<ol class="steps-list">
  <li><b>Open Whewbiks</b> on your phone or computer and pick the cube size (3×3 or 2×2).</li>
  <li><b>Scan or copy each side's colors.</b> Use your phone camera to scan each side, or tap the colors in. The page tells you how to hold the cube for every side, and every square starts gray so you can see what's left.</li>
  <li><b>Follow the turns.</b> Each one is spelled out ("Turn the front face clockwise"), with an animated cube and a clear marker for half turns.</li>
</ol>
<p>That's it. No algorithms, no sign-up and nothing to install. Your cube is back to six solid colors.</p>

<h2>Reset vs. solve: what's the difference?</h2>
<p>People say "reset my Rubik's cube" when they mean "put it back to how it came in the box," with every side one color. That's exactly the same as solving it. The difference is only in who does the thinking. With Whewbiks, the solver does the thinking and you do the turning, so a reset takes minutes instead of weeks of learning.</p>

<h2>Don't reset it the hard way</h2>
<ul>
  <li><b>Peeling stickers</b> tears them, and it's easy to put them back in a pattern that can't exist on a real cube.</li>
  <li><b>Popping pieces out</b> can work, but only if you rebuild it fully solved. Put back at random, a cube has only a 1 in 12 chance of being solvable. See <a href="/blog/took-rubiks-cube-apart-put-back-together/">how to put a cube back together</a>.</li>
  <li><b>Random twisting</b> almost never gets there. A 3×3 has over 43 quintillion arrangements.</li>
</ul>

<h2>Tips for a smooth reset</h2>
<ul>
  <li><b>Good light helps.</b> Red and orange, and white and yellow, are easy to mix up in dim rooms. See <a href="/blog/rubiks-cube-red-orange-white-yellow-mix-ups/">reading cube colors</a>.</li>
  <li><b>Don't turn the whole cube during the solve.</b> Keep holding it the same way and only twist the layer that's named.</li>
  <li><b>Missed a turn?</b> Press Back, undo it on the cube, and try again. Or re-enter the colors for a fresh solution from wherever the cube is now.</li>
</ul>

<h2>Reset a 2×2 mini cube</h2>
<p>The 2×2 works the same way, only faster. It has four squares per side and no fixed center, so hold it however you like. Any scramble is reset in 11 turns or fewer with the <a href="/2x2-solver/">2×2 solver</a>.</p>

<h2>Is it a cube that was taken apart?</h2>
<p>If someone popped pieces out or moved stickers, the cube may have been put back in a way that can't be reset by turning. Whewbiks will tell you if the colors you entered can't come from a real cube, and it highlights the squares to check.</p>

<h2>Reset cube questions</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/blog/my-kid-scrambled-their-rubiks-cube/">My kid scrambled their cube</a> · <a href="/rubiks-cube-for-parents/">For parents</a> · <a href="/rubiks-cube-for-kids/">For kids</a> · <a href="/2x2-solver/">2×2 solver</a> · <a href="/faq/">FAQ</a></p>
`,
},
{
  path: '/rubiks-cube-for-kids/', nav: 'For kids',
  title: "Rubik's Cube for Kids: The Easiest Solver to Use | Whewbiks",
  desc: "A kid-friendly Rubik's cube solver: big color buttons, gray squares, a 3D cube that shows every turn, and a confetti finish. No algorithms, free, no sign-up.",
  h1: "The easiest Rubik's cube solver for kids",
  q: "What's the easiest way for a kid to solve a Rubik's cube?",
  answer: "Use a solver made for kids, like Whewbiks: tap the cube's colors onto gray squares, then copy each turn after a 3D cube shows it. There are no algorithms to learn, and a 3×3 takes only about 20 turns.",
  lead: "Big buttons, friendly words and a spinning 3D cube that shows every move. Kids can solve their own cube, often on their very first try.",
  faq: [
    ["Is Whewbiks safe for kids?", "Yes. There's no account and no ads in the way, and nothing your child enters ever leaves the device. It even works offline once the page has loaded."],
    ["Can young kids use it?", "If they can tell the six colors apart and tap a screen, they can usually follow along, especially with a grown-up reading the turns aloud. A 2×2 mini cube is an easier start for small hands."],
    ["Will my kid learn to solve it on their own?", "Whewbiks is about getting the cube solved without frustration, but many kids start to notice patterns after a few solves. When they're curious about the \"real\" method, our <a href=\"/beginners/\">beginner's guide</a> explains it in kid-friendly steps."],
  ],
  body: `
${cta()}
<h2>Built so kids can do it themselves</h2>
<ul>
  <li><b>Tap to color.</b> Pick a color, tap the squares. You can drag across several at once.</li>
  <li><b>Gray means "not yet."</b> Squares start gray with a "?" on them, so it's easy to see what's left.</li>
  <li><b>Color counts.</b> Each color shows how many you've used out of 9 (4 on a 2×2), so it's easy to spot a mistake.</li>
  <li><b>See every move.</b> A 3D cube does the turn first, then you copy it. You can replay it as many times as you need.</li>
  <li><b>No scary notation.</b> Turns say things like "Turn the right side up, away from you."</li>
  <li><b>Confetti at the end.</b> Because that's important.</li>
</ul>

<h2>Starting with a 2×2 mini cube?</h2>
<p>The 2×2 is great for small hands, and Whewbiks always solves it in 11 turns or fewer. Try the <a href="/2x2-solver/">2×2 solver</a>.</p>

<h2>Questions parents ask</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/rubiks-cube-for-parents/">For parents</a> · <a href="/reset-rubiks-cube/">Reset a cube</a> · <a href="/faq/">FAQ</a></p>
`,
},
{
  path: '/rubiks-cube-for-parents/', nav: 'For parents',
  title: "Rubik's Cube Help for Parents: Reset Your Kid's Cube | Whewbiks",
  desc: "For moms, dads and grandparents who can't solve a Rubik's cube: Whewbiks resets your kid's cube in minutes with easy, foolproof steps. Free, no algorithms.",
  h1: "Rubik's cube help for parents who can't solve one (yet)",
  q: "How can I fix my kid's Rubik's cube if I can't solve one?",
  answer: "Open Whewbiks on your phone, copy the cube's colors side by side, and follow the plain-English turns until it's solved. It takes about 20 turns and 5 to 10 minutes, with no algorithms, app or account.",
  faq: [
    ["Do I need to know anything about cubes?", "No. The page shows you how to hold the cube for every side and checks your colors before it solves, so all you do is follow instructions."],
    ["What if I get interrupted halfway?", "Your progress is saved on your device, so you can come back and pick up where you left off."],
    ["Which cube should I buy my kid?", "A smooth magnetic 3×3 such as the MoYu RS3 M V5 is the easiest first cube, and a 2×2 suits younger kids. See <a href=\"/best-rubiks-cube-for-beginners/\">the best cubes for beginners</a>."],
  ],
  lead: "Whewbiks exists because a parent was handed one too many scrambled cubes. If that's you, this is your shortcut to a solved cube and a happy kid.",
  body: `
${cta()}
<h2>The "can you fix it?" moment, solved</h2>
<p>Kids love cubes. Kids also scramble them in seconds and then hand them to you. Most solving guides expect you to learn notation and memorize move sequences, and most online solvers aren't clear about how to start. Whewbiks is made for exactly this moment: copy the colors, follow the turns, hand back a solved cube. <b>Whew.</b></p>

<h2>What makes it easy for parents</h2>
<ul>
  <li><b>No learning curve.</b> No algorithms or notation. Just plain-English turns.</li>
  <li><b>Clear starting point.</b> Hold the white center toward you, and the page guides you around the cube side by side.</li>
  <li><b>Hard to get wrong.</b> Gray "not yet" squares, live color counts and an automatic check that points to any mix-up.</li>
  <li><b>Short solutions.</b> Around 20 turns for a 3×3 and 11 or fewer for a 2×2, so you're done in minutes.</li>
  <li><b>Works on your phone.</b> No app, no account. Your progress is saved if you get interrupted.</li>
</ul>

<h2>Do it together</h2>
<p>Let your child read the colors while you tap, or the other way around, then take turns making the moves. It's a nice way to show that a "broken" cube isn't broken at all, just a few steps from solved.</p>

<h2>Parent questions</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/reset-rubiks-cube/">Reset a Rubik's cube</a> · <a href="/rubiks-cube-for-kids/">For kids</a> · <a href="/how-to-solve-a-rubiks-cube/">How to solve a Rubik's cube</a> · <a href="/best-rubiks-cube-for-beginners/">Best cube for beginners</a> · <a href="/faq/">FAQ</a></p>
`,
},
{
  path: '/beginners/', nav: 'Beginners',
  title: "Rubik's Cube for Beginners: First-Timer's Guide | Whewbiks",
  desc: "A gentle Rubik's cube guide for absolute beginners and first-timers: how the cube works, the easiest way to solve it now, and how the beginner method works.",
  h1: "Rubik's cube for beginners: a first-timer's guide",
  q: "How should an absolute beginner start with a Rubik's cube?",
  answer: "Learn three facts first: the center squares never move, the cube is made of centers, edges and corners, and any scramble can be solved in about 20 turns. Then get your first solve with Whewbiks, which shows one plain-English turn at a time, and learn the layer-by-layer method later if you want to.",
  faq: [
    ["How long does it take a beginner to learn to solve a Rubik's cube?", "With the layer-by-layer method, most people need a few evenings of practice. With Whewbiks, a first solve takes about 5 to 10 minutes and nothing to learn."],
    ["What's the easiest method to learn by heart?", "The layer-by-layer beginner method: white cross, white corners, middle layer, then the yellow cross, yellow edges and yellow corners. Stages 3 to 7 each use one short memorized sequence."],
    ["Should a beginner start with a 2×2?", "It's a nice warm-up, since a 2×2 has only corners and fewer pieces to track. The <a href=\"/2x2-solver/\">2×2 solver</a> solves any 2×2 in 11 turns or fewer."],
  ],
  lead: "Never solved a cube? Perfect. Here's how the cube works, the easiest way to solve it today, and what the classic beginner method involves if you want to learn it later.",
  body: `
${cta()}
<h2>Three things every beginner should know</h2>
<ol class="steps-list">
  <li><b>The center squares never move.</b> On a 3×3, the middle square of each side stays put, so it decides that side's color. "The red side" means the side with the red center, even when it's scrambled.</li>
  <li><b>There are three kinds of pieces.</b> 6 centers (one color), 12 edges (two colors) and 8 corners (three colors). Pieces move around, but an edge is always an edge and a corner is always a corner.</li>
  <li><b>Every scramble can be solved in about 20 turns.</b> Finding those turns by hand is hard, which is what a solver is for.</li>
</ol>

<h2>The easiest way to solve it today</h2>
<p>Use Whewbiks. Copy the colors of each side (we show you how to hold the cube), and then follow one plain-English turn at a time. No algorithms and no notation. It's the gentlest way to get a first solve and a feel for how the layers turn. Step-by-step details are in <a href="/how-to-solve-a-rubiks-cube/">how to solve a Rubik's cube</a>.</p>

<h2>How the classic beginner method works</h2>
<p>If you'd like to solve the cube from memory one day, most people learn the <b>layer-by-layer</b> method. In plain words, the stages are:</p>
<ol class="steps-list">
  <li><b>White cross:</b> line up the four white edges around the white center, matching the side colors.</li>
  <li><b>White corners:</b> finish the whole white layer.</li>
  <li><b>Middle layer:</b> slot the four edges that belong in the middle.</li>
  <li><b>Yellow cross:</b> make a yellow plus sign on top.</li>
  <li><b>Yellow edges:</b> line those edges up with their side colors.</li>
  <li><b>Yellow corners, position:</b> move each top corner to its correct spot.</li>
  <li><b>Yellow corners, twist:</b> turn them in place until the cube is solved.</li>
</ol>
<p>Stages 3 to 7 each use a short memorized sequence (an algorithm). It usually takes a few evenings of practice. Many beginners like to use Whewbiks to reset the cube between practice attempts.</p>

<h2>Beginner tips</h2>
<ul>
  <li>Start with a cube that turns smoothly. Stiff cubes make every move harder. See <a href="/best-rubiks-cube-for-beginners/">the best cubes for beginners</a>.</li>
  <li>A 2×2 is a nice warm-up. Try the <a href="/2x2-solver/">2×2 solver</a>.</li>
  <li>Don't worry about speed. Being smooth comes before being fast.</li>
</ul>

<h2>Beginner questions</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/rubiks-cube-solver-no-algorithms/">Why no algorithms</a> · <a href="/rubiks-cube-for-kids/">For kids</a> · <a href="/faq/">FAQ</a></p>
`,
},
{
  path: '/faq/', nav: 'FAQ',
  title: "Rubik's Cube Solver FAQ: Answers for Beginners | Whewbiks",
  desc: "Answers about solving a Rubik's cube with Whewbiks: no algorithms, free, 2x2 support, mistakes, privacy, how long it takes and more.",
  h1: "Whewbiks FAQ: solving a Rubik's cube, answered",
  q: "What is Whewbiks?",
  answer: "Whewbiks is a free online solver for 3×3 and 2×2 puzzle cubes, made for beginners, kids and parents. You scan or tap in your cube's colors, then follow animated, plain-English turns, with no algorithms, app or sign-up.",
  lead: "Everything people ask about using Whewbiks to solve a 3×3 or 2×2 cube.",
  faq: [...FAQ_CORE, ...FAQ_MORE],
  body: `__FAQ__
${cta()}
<h2>Still stuck?</h2>
<p>Try the step-by-step guide: <a href="/how-to-solve-a-rubiks-cube/">how to solve a Rubik's cube</a>, or read <a href="/beginners/">the beginner's guide</a>.</p>
`,
},
];

module.exports = { PAGES, FAQ_CORE, HOWTO_USE, SOLVE3, SOLVE2 };
