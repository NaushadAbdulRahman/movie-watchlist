import { seededRandom } from "../posters/motifs.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (from, to, value) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Soft random patches (value noise): real dust settles unevenly. */
function createNoise(seed) {
  const random = seededRandom(seed);
  const grid = Float32Array.from({ length: 1024 }, random);
  const at = (x, y) => grid[(x & 31) + (y & 31) * 32];
  const layer = (x, y) => {
    const left = Math.floor(x);
    const top = Math.floor(y);
    const u = smooth(0, 1, x - left);
    const v = smooth(0, 1, y - top);
    return mix(
      mix(at(left, top), at(left + 1, top), u),
      mix(at(left, top + 1), at(left + 1, top + 1), u),
      v,
    );
  };
  return (x, y) => layer(x, y) * 0.65 + layer(x * 2.1 + 7, y * 2.1) * 0.35;
}

/** How dusty a film is, from 0 (clean) to 1. Dust shows after 5 days and is thickest at about 190. */
export const dustLevel = (days) => clamp((days - 5) / 185, 0, 1) ** 0.72;

/** Paints haze, grains and lint onto the canvas. The same seed always gives the same dust. */
export function paintDust(canvas, level, seed) {
  const { width, height } = canvas;
  const context = canvas.getContext("2d");
  const random = seededRandom(seed);
  const patches = createNoise(seed);
  const detail = createNoise(seed + 5);

  // Haze: drawn small, then enlarged, because it is soft anyway and this is much faster.
  const haze = Object.assign(document.createElement("canvas"), { width: 100, height: 150 });
  const hazeContext = haze.getContext("2d");
  const pixels = hazeContext.createImageData(100, 150);
  for (let y = 0; y < 150; y++) {
    for (let x = 0; x < 100; x++) {
      const u = x / 100;
      const v = y / 150;
      const patch = smooth(0.22, 0.78, patches(u * 2.6, v * 3.9));
      const fine = detail(u * 15, v * 22);
      const edge =
        1 + 0.35 * smooth(0.16, 0, Math.min(u, 1 - u, v, 1 - v)) + 0.3 * smooth(0.7, 1, v);
      const shade = 128 + patch * 26 + fine * 44;
      const alpha = clamp(level * (0.2 + patch * 0.56 + fine * 0.3) * edge, 0, 0.88);
      pixels.data.set([shade + 12, shade + 2, shade - 18, alpha * 255], (y * 100 + x) * 4);
    }
  }
  hazeContext.putImageData(pixels, 0, 0);
  context.imageSmoothingQuality = "high";
  context.drawImage(haze, 0, 0, width, height);

  const scale = width / 300;
  const tones = ["#efe5d0", "#d2c7b0", "#8d8470", "#fbf5e6"];
  const tone = () => tones[Math.floor(random() * tones.length)];

  for (let i = 0; i < 9000 * level; i++) {
    const size = (random() > 0.985 ? 1.4 + random() * 1.6 : 0.45 + random() ** 2 * 1.15) * scale;
    context.globalAlpha = 0.14 + random() * 0.62;
    context.fillStyle = tone();
    context.fillRect(random() * width, random() * height, size, size);
  }

  context.lineCap = "round";
  for (let i = 0; i < 46 * level; i++) {
    const x = random() * width;
    const y = random() * height;
    const length = (10 + random() * 34) * scale;
    const start = random() * Math.PI * 2;
    const end = start + (random() - 0.5) * 2.4;
    context.globalAlpha = 0.35 + random() * 0.5;
    context.strokeStyle = tone();
    context.lineWidth = (0.55 + random() * 0.6) * scale;
    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(
      x + Math.cos(start) * length * 0.6,
      y + Math.sin(start) * length * 0.6,
      x + Math.cos(end) * length,
      y + Math.sin(end) * length,
    );
    context.stroke();
  }
  context.globalAlpha = 1;
}
