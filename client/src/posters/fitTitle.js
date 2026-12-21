/*
 * Fits a title to the poster width by changing the letters' WIDTH (the font's 75 to 125 axis),
 * not by stretching them. Sizes are in cqw (percent of the poster's own width), so one result
 * works for a thumbnail and a large poster.
 */
const ROOM = 88; // the title may use 88% of the poster's width
const LARGEST = 34;
const MAX_HEIGHT = 40;
const LINE_HEIGHT = 0.84;

let ruler;
const widths = new Map();

/** Width of a text in em, measured in the page with the real font. */
function measure(text, stretch) {
  const key = `${stretch}|${text}`;
  if (!widths.has(key)) {
    if (!ruler) {
      ruler = document.createElement("span");
      // Fixed and far left: a normal element here would make phones scroll sideways.
      ruler.style.cssText =
        "position:fixed;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font:800 100px 'Mona Sans Variable';letter-spacing:-0.01em;line-height:1";
      document.body.append(ruler);
    }
    ruler.style.fontStretch = `${stretch}%`;
    ruler.textContent = text;
    widths.set(key, ruler.getBoundingClientRect().width / 100);
  }
  return widths.get(key);
}

/** Every way to split the words into `count` lines, in order. */
function splitLines(words, count) {
  if (count === 1) return [[words.join(" ")]];
  const options = [];
  for (let i = 1; i <= words.length - count + 1; i++) {
    for (const rest of splitLines(words.slice(i), count - 1)) {
      options.push([words.slice(0, i).join(" "), ...rest]);
    }
  }
  return options;
}

export function fitTitle(title) {
  // Very long titles: keep the first 8 words, so splitting stays quick.
  const words = title.toUpperCase().split(/\s+/).slice(0, 8);
  let best = { size: 0, lines: [] };

  for (let count = 1; count <= Math.min(4, words.length); count++) {
    for (const lines of splitLines(words, count)) {
      const widest = Math.max(...lines.map((line) => measure(line, 75)));
      const size = Math.min(LARGEST, ROOM / widest, MAX_HEIGHT / (count * LINE_HEIGHT));
      if (size > best.size + 0.4) best = { size, lines };
    }
  }

  return best.lines.map((text) => {
    const target = ROOM / best.size;
    let low = 75;
    let high = 125;
    if (measure(text, 125) <= target) return { text, size: best.size, stretch: 125 };
    // Width does not grow evenly with the axis, so halve the gap until the line fits.
    for (let i = 0; i < 7; i++) {
      const middle = (low + high) / 2;
      if (measure(text, middle) > target) high = middle;
      else low = middle;
    }
    return { text, size: best.size, stretch: low };
  });
}
