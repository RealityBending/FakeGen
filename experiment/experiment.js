// Paintings selected in stimuli_selection/selection.qmd, which copies them to stimuli/paintings/
// and describes them in stimuli/stimuli.js. Their captions are written by captions.js.
const paintings = stimuli.paintings;

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Takes a condition from a deck, which is refilled with all the conditions, shuffled, when empty
function deal(deck) {
  if (deck.length === 0) deck.push(...shuffle([...conditions]));
  return deck.pop();
}

// Each painting gets a condition at random, per participant. Within a style, each condition gets
// the same number of paintings; the paintings left over (1 per style, with 5 paintings and 4
// conditions) take theirs from a deck shared by the styles, so that the conditions also get the
// same number of paintings overall (5 each, with 20 paintings). Then the order is shuffled.
const trials = [];
const spare = [];
for (const style of new Set(paintings.map((painting) => painting.style))) {
  const group = shuffle(paintings.filter((painting) => painting.style === style));
  const whole = group.length - (group.length % conditions.length);
  const deck = [];
  group.forEach((painting, i) => {
    const condition = deal(i < whole ? deck : spare);
    trials.push({ file: painting.file, condition, ...caption(painting, condition) });
  });
}
shuffle(trials);
trials.forEach((trial) => (new Image().src = "stimuli/paintings/" + trial.file)); // preload
trials.forEach((trial) => (new Image().src = "logos/" + trial.logo));

const what = document.getElementById("what");
const who = document.getElementById("who");
const logo = document.getElementById("logo");
const image = document.getElementById("image");
const main = document.querySelector("main");
const label = document.getElementById("label");
const slider = document.getElementById("slider");
const meaning = document.getElementById("meaning");
const next = document.getElementById("next");
const data = [];
let t = 0;

// Run inside another page, as a level of the Abyss (TestYourself, content/block_fakegen.js, which
// shows this page in a frame), the task tells that page each rating as it is given and, at the
// end, hands it all of them, which that page saves with the rest of its run. Only a page on one
// of these sites is told, so a page of anybody else's framing the task hears nothing. Run alone,
// it tells nobody (the data are only logged, at the end).
const HOSTS = [
  /^https:\/\/realitybendinglab\.com$/,
  /^https:\/\/realitybending\.github\.io$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, // a local copy of the Abyss, for testing
];
const host = (() => {
  if (window.parent === window || !document.referrer) return null;
  const origin = new URL(document.referrer).origin;
  return HOSTS.some((one) => one.test(origin)) ? origin : null;
})();

function tell(kind, body) {
  if (host) window.parent.postMessage({ task: "FakeGen", kind, ...body }, host);
}
let start;
let rtCaption;
let moved; // whether the Beauty slider was moved
let chosen; // the Meaning button chosen, if any

// Ideas for the trial, not implemented:
//
// - Blur the painting while the pointer is on the rating, and unblur it when the pointer goes
//   back to it. It would split the time of a trial into looking and rating (now one timer, `rt`,
//   from the click on the caption to Next), and viewing time is a measure of the penalty that
//   needs no scale. The number of returns to the painting is probably too low (0 or 1 per trial)
//   to be reliable on its own: log each entry and exit with its time, and derive the duration of
//   the first look, the total viewing time and the returns. Costs: the rating is then made from
//   memory of the painting (to pilot against the current version); touch screens have no hover,
//   so phones would need a tap to unblur (a different measure) or be left out. The blur must be
//   heavy enough that the painting cannot be rated through it, and the instructions must say
//   how it works.
//
// - Show the painting, heavily blurred, behind the caption while the caption is alone, and
//   unblur it on the click. It would teach the blur above, but even a heavy blur shows the
//   colours and the composition before the caption is read (more so for abstract paintings),
//   which defeats the caption coming first, and it competes with the caption for attention. An
//   empty frame at the painting's place would give the continuity without the leak.

// A trial starts with the caption alone, in the middle of the screen (style.css, "cue")
function show() {
  what.textContent = trials[t].line1;
  who.textContent = trials[t].line2;
  logo.src = "logos/" + trials[t].logo;
  image.src = "stimuli/paintings/" + trials[t].file;
  slider.value = 50;
  moved = false;
  if (chosen) chosen.classList.remove("chosen");
  chosen = null;
  next.disabled = true; // both ratings must be given before going on
  main.classList.add("cue");
  start = performance.now();
}

// Clicking the caption moves it to the top and reveals the painting and the rating
label.addEventListener("click", () => {
  if (!main.classList.contains("cue")) return;
  main.classList.remove("cue");
  rtCaption = Math.round(performance.now() - start); // time spent on the caption alone
  start = performance.now();
});

slider.addEventListener("input", () => {
  moved = true;
  next.disabled = !chosen;
});

meaning.addEventListener("click", (event) => {
  if (event.target.tagName !== "BUTTON") return;
  if (chosen) chosen.classList.remove("chosen");
  chosen = event.target;
  chosen.classList.add("chosen");
  next.disabled = !moved;
});

next.addEventListener("click", () => {
  const record = {
    item: trials[t].file,
    condition: trials[t].condition,
    line1: trials[t].line1,
    line2: trials[t].line2,
    logo: trials[t].logo,
    beauty: Number(slider.value),
    meaning: Number(chosen.value),
    rt_caption: rtCaption,
    rt: Math.round(performance.now() - start), // from the click on the caption
  };
  data.push(record);
  tell("trial", { trial: record, done: t + 1, of: trials.length });
  t++;
  if (t < trials.length) {
    show();
  } else if (host) {
    main.innerHTML = ""; // the page around the task takes over from here
    tell("end", { trials: data });
  } else {
    main.innerHTML = "<p>End of the prototype.</p>";
    console.log(data);
  }
});

// Information and consent come first (index.html, #consent), then the instructions (#intro); the
// first trial starts when they are left, so that its timing starts then too. Agreeing is told to
// the page around the task, which keeps and sends nothing before it. A page told that consent was
// already given (`?consent=given`: a run of the Abyss carried on after a reload) skips the form.
function toInstructions() {
  document.getElementById("consent").hidden = true;
  document.getElementById("intro").hidden = false;
  window.scrollTo(0, 0);
}

if (new URLSearchParams(location.search).get("consent") === "given") toInstructions();

document.getElementById("agree").addEventListener("click", () => {
  tell("consent", { time: new Date().toISOString() });
  toInstructions();
});

document.getElementById("begin").addEventListener("click", () => {
  document.getElementById("intro").hidden = true;
  main.hidden = false;
  show();
});
