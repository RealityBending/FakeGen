# FakeGen

General "Fakeness" Task. A behavioural task to measure **anti-AI bias** more directly than a questionnaire can: how much being told that a stimulus is AI-generated, rather than human-made, lowers its appraisal (attractiveness, beauty, arousal, quality…), across kinds of content (faces, art, text/chats, erotic, negative…). It is the behavioural counterpart of the self-report **BAIT** (Beliefs about AI Technology).

## Status

`old/experiment/` is an early, tentative pilot (jsPsych 8, two stimuli per category, AI-tool logos as labels). **Do not build on it**: the task and its implementation are to be re-thought from scratch. Read it only to see what was tried.

Planned as two tasks: **Task 1** (current focus), the AI-penalty: stimuli presented as AI-made or human-made, then rated; **Task 2**, discrimination: judging whether stimuli are real, for real content only or for real and AI-generated content.

Stimulus selection lives in `experiment/stimuli_selection/selection.qmd`, one section per kind of stimulus, each reading an earlier study's data, with shared helpers at the top. Its last section copies the selected files from the earlier studies' local repos into `experiment/stimuli/<kind>/`, deletes any file there that is no longer selected, and writes the stimuli, with the details their captions need, to `experiment/stimuli/stimuli.js` (read by the experiment), so don't edit those by hand. The Paintings section (from FakeArt) found that paintings barely differ in the size of their penalty, or in how much it varies between people, beyond how much they are valued. Stimuli are chosen to make people's penalties differ as much as possible (the task is meant to tell people apart), which for paintings means mostly the most beautiful of each style (mean Beauty, the rating Task 1 is likely to collect), plus a mid-ranked one per style for contrast: 20 paintings, five per style (the four most beautiful and the mid-ranked one), 5 per condition.

A first prototype of Task 1 is in `experiment/` (`index.html`, `style.css`, `experiment.js`, `captions.js`; plain JavaScript, kept deliberately simple): on each trial the caption appears first, alone in the middle of the screen, in a box like the notice next to a painting in a museum; when people click it, it moves to the top and the painting and the two ratings fade in below it: a Beauty slider, then Meaning as seven buttons (0–6, "Not at all" to "Very much", FakeArt's format). In FakeArt, Meaning carried a larger penalty than Beauty (10.1% of the scale against 6.2%) and spread people more (SD 8.6% against 5.0%), but its wording there ("This artwork expresses something meaningful and deep...") asks about what the work or its maker expresses, which may follow from the belief that an AI expresses nothing more than from the experience of the painting. Task 1 words it as the viewer's own judgement, "I find this painting meaningful": it keeps "meaningful" but drops "expresses" and "deep" (a high bar, so a risk of floor effects). Expect a smaller penalty than FakeArt's, and no direct comparison with it. The time spent on the caption alone and the time from the click to the rating are both recorded. The caption comes first so that it is read before the painting is seen, and stays on screen so that nothing has to be remembered. Keep the caption and the rating at fixed positions on screen, whatever the painting's size or shape: webcam eye-tracking may be added later, to tell periods spent looking at the caption from periods spent rating.

### Captions

The manipulation is implicit: no "AI-generated" label, but a two-line caption as in a catalogue, line 1 saying what the image is and line 2 who made it and when, with the same two slots in every condition. Four conditions, which replicate FakeArt's three labels and split its AI label in two:

- Human Original: the true title, then the true artist and year (from VAPS; never invented).
- Human Copy: "A copy of Annibale Carracci’s painting", then "Forgery by an unknown painter, <year>". The year can be old as well as recent.
- AI Imitation: "Prompt: “A painting of <subject>, in the style of <artist>”", then "Generated with <tool>, <year>".
- AI Original: "Prompt: “An original and beautiful painting of <subject>”", then the same second line.

To the left of its two lines, the caption carries a logo (`experiment/logos/`): the AI tool's for the AI captions, and for the two human ones a generic museum pictogram, as a stand-in (real museum logos would need each painting's museum, which VAPS does not give, would add the museum's prestige to the Human Original caption, and have no obvious counterpart for a forgery). All logos are black marks of the same size, so that none stands out by its colour. The AI logos are derived from those of the old pilot (`old/experiment/labels/`).

`captions.js` writes them from the details of each painting in `stimuli.js` (the artist's name in reading order and the subject are written by hand in the Captions section of `selection.qmd`, with corrections to VAPS). The prompt must describe the image for an AI origin to be believable. The AI captions name a real model with its version and a year consistent with it (Midjourney, ChatGPT and Gemini only; the list is in `captions.js`, with release dates checked in December 2026), so that the effect of the model's age can be tested; a version that does not exist or does not match its year would give the caption away. `captions.html` lists every caption each painting can get: read it after any change to the paintings or the wording, and check that the longest caption still fits the caption box on a phone. Conditions are drawn at random per participant, 5 paintings each, balanced within styles as far as 5 paintings per style allow.

With 5 paintings per condition, a person's Original-vs-AI penalty rests on 5 originals against 10 AI-labelled paintings: less reliable than 10 against 10.

To do later:

- A Phase 2 in which people recall the category of each image, as a manipulation check (implicit captions are easier to ignore). How is open.
- Idea for a Phase 2: people pick their N favourite paintings, the ones they find the most beautiful and would display if they were the director of a museum. The instructions could say that nobody would know that the paintings were AI-generated or copies, so that the choice is to be made on beauty alone (and probably reflects a more general sense of value).
- Age is confounded with the maker (an old human original against a recent AI image).
- Idea: a larger pool of paintings (say 40, 10 per style), of which each participant rates 20 drawn at random (5 per style, to keep the conditions balanced within styles). At no cost in duration, it would give data on more paintings, to refine the task later by dropping the unreliable ones. Costs: each painting is seen by half as many people (an eighth of the sample per painting and condition, against a quarter); people's scores rest on different paintings, so they need a model with paintings as a random effect, or draws matched on beauty; and the Paintings section suggests that paintings differ little in their penalty beyond how much they are valued, so there may be little to select on.

Ideas about how a trial is displayed, timed or logged go in comments in `experiment/experiment.js`, next to the trial's code, not here.

In the Abyss: being prototyped (December 2026) as a level of TestYourself (`C:\Users\domma\Dropbox\Software\TestYourself`) that keeps the task here. The Abyss shows this repo's own page, served at `realitybendinglab.com/FakeGen/experiment/` (the same domain as the Abyss), in a frame over the whole window (the Abyss's banner and gauge hidden under it), so that the task looks like this page rather than a part of the Abyss; nothing of the task is copied there. `experiment.js` tells the page around it each trial as it is done and, at the end, all of them (`tell`, `postMessage`), but only a page on the lab's own sites or localhost (`HOSTS`); run alone, it tells nobody. The Abyss saves the trials in its own file, under its participant code. On its side: `content/block_fakegen.js` (the briefing, the frame, and the screen after it with the credit and a draft debrief) and the `fakegen` project (`?project=fakegen`): the task, then the demographics, then that screen, then the rest of the Abyss, optional. So a change to `experiment.js` is live in the Abyss as soon as it is pushed: freeze it while data are being collected. To try a local change of it inside a local Abyss, serve both from one port (the Abyss at `/`, this repo at `/FakeGen/`) and add `&frame=http://localhost:<port>/FakeGen/experiment/` to the Abyss's link. Whether the study is finally run this way is still to be decided: don't commit to it without asking.

## Why

- `C:\Users\domma\Dropbox\Software\TestYourself\content\block_bait.js`: the current BAIT, with the evidence and the plan in its header comments. This task is its idea 5 (the "AI-penalty") and maybe idea 6 (judging real vs AI, with confidence and accuracy); whether 6 belongs here is open.
- No validated measure of bias against AI-made content exists; the field uses labelling experiments. The BAIT's Bias/Value items are beliefs, and the best of them (ArtAIBest) correlates only −0.19 with the behavioural penalty. Self-rated detection ability predicts nothing about actual accuracy.

## Related projects

- `C:\Users\domma\Dropbox\RECHERCHE\Studies\BAIT\`: the pooled BAIT validation (`study1/analysis.qmd`). Its *Data Preparation* section defines the indices of the earlier tasks (`AI_Bias` = appraisal when cued real minus when cued AI; `Tendency_Real`; `Confidence_Real`) and their caveats. `ideas.txt` has a first sketch of this task.
- Earlier studies that manipulated or measured beliefs about AI (on GitHub as `RealityBending/<name>`; most are also local under `RECHERCHE\Studies\<name>`): FakeFace 1–3 (faces, attractiveness), FictionEro 1–2 (erotic images, arousal), FakeArt (paintings, beauty), FakeChat (chat partners, trust), FictionFilm (film clips), FakeVideo (real vs AI videos, the only one that measured accuracy), FakeNewsValidation, TestYourself.

## Lessons to design around

- Randomise the label per participant and item. FictionFilm assigned it by list position, which confounded the label with content and left its penalty unusable.
- Each earlier task used its own scales, cue wording and outcome, which made pooling hard. Choose these on purpose and record them.
- Scale midpoints soak up responses (up to 16% of trials), and attention-check failures are centre-responders.
- FakeChat (trust in a chat partner) showed no penalty while image appraisals did: the penalty may depend on domain and outcome.
