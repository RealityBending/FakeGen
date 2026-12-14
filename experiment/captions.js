// The caption under which a painting is shown: two lines, the first saying what the image is,
// the second who made it and when. The caption is the manipulation: the same painting is
// presented as a human original, a human copy, an AI imitation of the artist or an AI original.
// Only the human-original caption is true. `painting` is an object of stimuli.paintings.
// captions.html lists every caption each painting can get.
const conditions = ["Human Original", "Human Copy", "AI Imitation", "AI Original"];

// Real models, each with a year in which it was the tool's current one (released that year, or
// late the year before), so that the effect of the model's age can be tested. Check the release
// dates before adding one: a version that does not exist, or does not match its year, would
// give the caption away.
const aiModels = [
  { name: "Midjourney V6", year: 2024, logo: "midjourney.png" }, // December 2023
  { name: "Midjourney V7", year: 2025, logo: "midjourney.png" }, // April 2025
  { name: "Midjourney V8", year: 2026, logo: "midjourney.png" }, // March 2026
  { name: "ChatGPT (DALL·E 3)", year: 2024, logo: "chatgpt.png" }, // in ChatGPT from October 2023 to March 2025
  { name: "ChatGPT (GPT-4o)", year: 2025, logo: "chatgpt.png" }, // March 2025
  { name: "ChatGPT Images 2.0", year: 2026, logo: "chatgpt.png" }, // April 2026
  { name: "Gemini (Nano Banana)", year: 2025, logo: "gemini.png" }, // August 2025
  { name: "Gemini (Nano Banana 2)", year: 2026, logo: "gemini.png" }, // February 2026
];

// The logo (in logos/) of the human captions: a museum pictogram, not a real museum's logo
const humanLogo = "museum.svg";

// Years a copy can date from: old as well as recent, and at least 15 years after the painting
const copyYears = [1720, 1810, 1890, 1925, 1960, 1985, 2005, 2015];

// First line
function captionWhat(painting, condition) {
  if (condition === "Human Original") return painting.title;
  if (condition === "Human Copy") return "A copy of " + painting.artist + "’s painting";
  if (condition === "AI Imitation") {
    return "Prompt: “A painting of " + painting.subject + ", in the style of " + painting.artist + "”";
  }
  return "Prompt: “An original and beautiful painting of " + painting.subject + "”";
}

// Second line: all the forms it can take
function captionWho(painting, condition) {
  if (condition === "Human Original") return [painting.artist + ", " + painting.year];
  if (condition === "Human Copy") {
    return copyYears.filter((year) => year >= painting.made + 15).map((year) => "Forgery by an unknown painter, " + year);
  }
  return aiModels.map((model) => "Generated with " + model.name + ", " + model.year);
}

// A caption for one trial, its second line drawn at random, with the logo that goes with it:
// the AI tool's (the second lines of an AI caption are in the order of aiModels)
function caption(painting, condition) {
  const who = captionWho(painting, condition);
  const i = Math.floor(Math.random() * who.length);
  const logo = condition.startsWith("AI") ? aiModels[i].logo : humanLogo;
  return { line1: captionWhat(painting, condition), line2: who[i], logo };
}
