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
// shows this page in a frame), the task tells that page each record as it is made (the ratings,
// then the wall's) and, at the end, hands it all of them, which that page saves with the rest of
// its run. Only a page on one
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
    phase: "rating",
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
  if (t < trials.length) show();
  else showWall();
});

// THE WALL (Phase 2). After the last rating, some of the paintings come back together, without
// their captions, and people choose a few of them for a museum. Whether the paintings captioned
// as copies or AI images are chosen less often, although nothing on screen says what they were,
// shows how far the captions stick.
//
// Which paintings: the WALL_RANKS best rated of each condition (on Beauty, then Meaning, then at
// random), so that every condition has as many paintings on the wall, of the same ranks. They
// are matched on their rank within their condition, not on the rating itself. Since paintings
// get their condition at random, the k-th best of one condition is on average as beautiful as
// the k-th best of another, whatever the captions did to the ratings (as long as a caption
// shifts all the paintings that carry it alike): if the captions are forgotten, every condition
// is chosen as often. Matched on the rating, a painting rated down for its AI caption would face
// a human-captioned one that looks worse, and would be chosen more often once its caption is
// forgotten, so there would be no clean chance level. The ratings can still be put in the
// analysis (chosen ~ condition + the person's own rating), which asks something else: whether
// the caption counts as much when choosing as it did when rating (0), less (it has faded) or
// more. Ratings are noisy, which biases that answer slightly towards "more": at the same
// rating, a painting of a condition rated lower on average is, in expectation, liked a little
// less.
//
// Each painting on the wall is one record (phase "wall"): whether it was chosen, in which order
// (`pick`, among the final choices), how many times it was clicked (`clicks`: 1 for a straight
// choice, 2 for one chosen and put back...), the time from the wall's appearing to its last
// choice (`rt_pick`), and its place on the wall (`position`, row by row from the top left, in a
// grid of `columns`: 4 on a wide screen, 2 on a tall one), for effects of position. Positions
// are drawn at random.
//
// Ideas for the wall, not implemented:
//
// - The museum brings in museum norms: originals belong in museums, forgeries do not, which may
//   count against the copies (remembered) beyond taste. "Prints for your own wall" would ask
//   about taste alone; a pilot could draw one or the other per person.
// - The instructions do not say that nobody would know where the paintings came from (the idea
//   in AGENTS.md): it would remind people of the captions, and tell them the right answer.
// - A recall check after the wall (each painting without its caption: "what did its caption
//   say?") would tell a caption forgotten from a painting discounted for one remembered.
// - On a phone the paintings are small (about 150 px a side): people saw each full size a
//   minute before. Enlarging one on a long press would compete with the tap that chooses it.
// - Making the choice count, e.g. the chosen paintings given at the end as high-resolution
//   wallpapers: the image is the same whatever its caption said, so choosing by the caption
//   costs the chooser something. But 7 of the 20 paintings are still in copyright.
const WALL_RANKS = 2; // paintings of each condition on the wall: its 2 best rated (8 in all)
const WALL_PICKS = 3; // paintings to choose

const wall = document.getElementById("wall");
const pieces = document.getElementById("pieces");
const count = document.getElementById("count");
const hang = document.getElementById("hang");
let shown; // the paintings on the wall, in the order of their places
let picked; // the places of the paintings chosen, in the order they were chosen
let wallStart;

function showWall() {
  main.hidden = true;
  // The paintings not rated, if the ratings were skipped in test mode (see TEST MODE), are ranked
  // with a random rating
  const unrated = trials.slice(t).map((trial) => ({ item: trial.file, condition: trial.condition, beauty: Math.random() * 100, meaning: 0 }));
  const ranked = shuffle(data.concat(unrated)).sort((a, b) => b.beauty - a.beauty || b.meaning - a.meaning);
  shown = [];
  for (const condition of conditions) {
    ranked
      .filter((record) => record.condition === condition)
      .slice(0, WALL_RANKS)
      .forEach((record, i) => shown.push({ item: record.item, condition, rank: i + 1, clicks: 0, rt_pick: null }));
  }
  shuffle(shown);
  pieces.replaceChildren(
    ...shown.map((painting, i) => {
      const piece = document.createElement("button");
      piece.className = "piece";
      piece.dataset.place = i;
      piece.setAttribute("aria-pressed", "false");
      piece.innerHTML = '<span><img alt="" src="stimuli/paintings/' + painting.item + '"></span>';
      return piece;
    }),
  );
  picked = [];
  document.getElementById("picks").textContent = WALL_PICKS;
  update();
  wall.hidden = false;
  window.scrollTo(0, 0);
  wallStart = performance.now();
}

function update() {
  pieces.querySelectorAll(".piece").forEach((piece) => {
    const on = picked.includes(Number(piece.dataset.place));
    piece.classList.toggle("chosen", on);
    piece.setAttribute("aria-pressed", on);
  });
  pieces.classList.toggle("full", picked.length === WALL_PICKS); // the others are dimmed
  count.textContent = picked.length + " of " + WALL_PICKS + " chosen";
  hang.disabled = picked.length !== WALL_PICKS;
}

// A click chooses a painting, or puts back one already chosen. Once enough are chosen, the
// others cannot be until one is put back.
pieces.addEventListener("click", (event) => {
  const piece = event.target.closest(".piece");
  if (!piece) return;
  const place = Number(piece.dataset.place);
  const at = picked.indexOf(place);
  if (at >= 0) {
    picked.splice(at, 1);
  } else if (picked.length < WALL_PICKS) {
    picked.push(place);
    shown[place].rt_pick = Math.round(performance.now() - wallStart);
  } else {
    return;
  }
  shown[place].clicks++;
  update();
});

hang.addEventListener("click", () => {
  const rt = Math.round(performance.now() - wallStart);
  const columns = getComputedStyle(pieces).gridTemplateColumns.split(" ").length;
  shown.forEach((painting, place) => {
    const pick = picked.indexOf(place) + 1;
    const record = {
      phase: "wall",
      item: painting.item,
      condition: painting.condition,
      rank: painting.rank, // within its condition, by the person's own ratings
      position: place + 1,
      columns,
      chosen: pick > 0,
      pick: pick || null,
      clicks: painting.clicks,
      rt_pick: pick ? painting.rt_pick : null,
      rt, // from the wall's appearing to Done
    };
    data.push(record);
    tell("trial", { trial: record });
  });
  finish();
});

function finish() {
  wall.hidden = true;
  skip.hidden = true;
  if (host) {
    tell("end", { trials: data }); // the page around the task takes over from here
  } else {
    document.getElementById("end").hidden = false;
    console.log(data);
  }
}

// TEST MODE (`?test`, which the Abyss passes on to its frame in its own test mode, or added by
// hand to this page's address): a button in a corner skips to the next part, from the ratings to
// the wall and from the wall to the end, so that a later part can be tried without going through
// the ones before. The paintings not rated are not saved (and are ranked for the wall at random);
// a wall skipped saves nothing. The Abyss marks a test run as one, and leaves it out of the data.
const testing = ["", "true", "1"].includes(new URLSearchParams(location.search).get("test"));
const skip = document.getElementById("skip");

skip.addEventListener("click", () => {
  if (wall.hidden) showWall();
  else finish();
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
  skip.hidden = !testing;
  show();
});
