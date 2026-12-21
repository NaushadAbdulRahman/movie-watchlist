/*
 * Printed posters. Each genre has its own pattern, and the title and year pick the variation,
 * so the same film always gets the same poster. Drawn in a 300 x 450 box.
 */

/** A stable number from a text, used to start the random numbers. */
export function hash(text) {
  let h = 2166136261;
  for (const char of text) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Random numbers from 0 to 1 that repeat for the same seed (mulberry32). */
export function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const poly = (pts, fill) =>
  `<polygon points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="${fill}"/>`;
const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const rect = (x, y, w, h, fill) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

const motifs = {
  "Sci-fi"(r, id) {
    const [paper, ring, spark, ink] =
      r() < 0.5
        ? ["#cfd2bd", "#1b4b45", "#e2711d", "#10241f"]
        : ["#8fb8c4", "#12324c", "#f5e7c6", "#0c2136"];
    const a = `${id}l`,
      b = `${id}r`,
      cy = 150 + r() * 24,
      step = 27,
      w = 13.5;
    let left = "",
      right = "";
    for (let i = 0; i < 12; i++) {
      left += `<circle cx="150" cy="${cy}" r="${27 + i * step}"/>`;
      right += `<circle cx="150" cy="${cy}" r="${13.5 + i * step}"/>`;
    }
    return {
      paper,
      ink,
      title: "bottom",
      art: `<defs><clipPath id="${a}"><rect width="150" height="322"/></clipPath><clipPath id="${b}"><rect x="150" width="150" height="322"/></clipPath></defs>
      <g fill="none" stroke="${ring}" stroke-width="${w}"><g clip-path="url(#${a})">${left}</g><g clip-path="url(#${b})">${right}</g></g>
      <path d="M150 ${cy - 20}a20 20 0 0 0 0 40z" fill="${spark}"/>`,
    };
  },
  Adventure(r) {
    const paper = "#d9c9a3",
      ink = "#e7dcc0";
    const ridge = (base, amp, n, fill) => {
      const pts = [[0, 450]];
      for (let i = 0; i <= n; i++)
        pts.push([(300 / n) * i, base - (i % 2 ? amp * (0.55 + r() * 0.6) : amp * 0.12 * r())]);
      return poly([...pts, [300, 450]], fill);
    };
    let spears = "";
    for (let i = 0; i < 7; i++) {
      const x = 36 + i * 38,
        h = 74 + r() * 46;
      spears += `<path d="M${x} 330V${330 - h}" stroke="#1d1a17" stroke-width="3"/><path d="M${x + 1} ${330 - h}h17l-5 10 5 10h-17z" fill="${i === 3 ? "#b8261b" : "#1d1a17"}"/>`;
    }
    return {
      paper,
      ink,
      title: "bottom",
      art:
        disc(206, 112, 66, "#b8261b") +
        ridge(268, 96, 4, "#a3916b") +
        ridge(304, 82, 6, "#6d5f46") +
        spears +
        ridge(338, 34, 8, "#1d1a17") +
        rect(0, 334, 300, 116, "#1d1a17"),
    };
  },
  Romance(r) {
    const shades = ["#5e0f22", "#8a1a31", "#b02a41", "#7a152b"],
      ink = "#f7dfb8",
      ph = r() * 3;
    const x = (i, y) =>
      i * 25 - 22 + Math.sin(y * 0.011 + ph + i * 0.16) * 15 + Math.sin(y * 0.0045 + i * 0.05) * 14;
    let folds = "";
    for (let i = 0; i < 15; i++) {
      const a = [],
        b = [];
      for (let y = -10; y <= 460; y += 14) {
        a.push([x(i, y), y]);
        b.unshift([x(i + 1, y) + 1, y]);
      }
      folds += poly([...a, ...b], shades[i % 4]);
    }
    return {
      paper: shades[0],
      ink,
      title: "bottom",
      art: folds + disc(212, 118, 50, "#f0a94e") + disc(212, 118, 36, "#f9d08a"),
    };
  },
  Drama(r) {
    const dusk = r() < 0.62;
    const [sky, band, sun, ground, road, ink] = dusk
      ? ["#ee9b52", "#e0743c", "#fdebc4", "#7b2b1b", "#a8452a", "#4a170d"]
      : ["#a9cbc7", "#8ab5b1", "#f7e8bd", "#254640", "#3d665d", "#16302b"];
    let poles = "";
    [
      [272, 168],
      [238, 108],
      [217, 70],
      [203, 46],
      [194, 30],
    ].forEach(([x, h], i) => {
      poles += `<path d="M${x} ${286 + (5 - i) * 2}v${-h}M${x - h * 0.13} ${300 - h}h${h * 0.26}" stroke="${ink}" stroke-width="${4 - i * 0.7}"/>`;
    });
    return {
      paper: sky,
      ink,
      title: "top",
      credit: "#f3dfc0",
      art:
        rect(0, 196, 300, 100, band) +
        disc(150, 286, 58, sun) +
        rect(0, 286, 300, 164, ground) +
        poly(
          [
            [158, 286],
            [164, 286],
            [196, 450],
            [62, 450],
          ],
          road,
        ) +
        poles,
    };
  },
  Horror(r) {
    const steps = ["#33203c", "#54294a", "#83364a", "#bd5a3c", "#f2cf8d"],
      cx = 150 + (r() * 30 - 15);
    let arches = "";
    steps.forEach((fill, i) => {
      const w = 268 - i * 58,
        top = 136 + i * 46;
      arches += `<path d="M${cx - w / 2} 450V${top + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V450z" fill="${fill}"/>`;
    });
    return {
      paper: "#1d1426",
      ink: "#f2cf8d",
      title: "top",
      credit: "#f2cf8d",
      art:
        arches +
        `<path d="M${cx - 5} 450v-52a5 5 0 0 1 10 0v52z" fill="#1d1426"/>` +
        disc(cx, 387, 5.5, "#1d1426"),
    };
  },
  Animation(r) {
    const c = ["#0f4f5c", "#f2b134", "#ed7161", "#f3e3c8"];
    let tiles = "";
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        const base = c[(r() * 4) | 0];
        let top = c[(r() * 4) | 0];
        if (top === base) top = c[(c.indexOf(base) + 1) % 4];
        const x = col * 75,
          y = row * 80,
          k = (r() * 4) | 0;
        const q = [
          `M${x} ${y}h75a75 80 0 0 1-75 80z`,
          `M${x + 75} ${y}v80a75 80 0 0 1-75-80z`,
          `M${x + 75} ${y + 80}h-75a75 80 0 0 1 75-80z`,
          `M${x} ${y + 80}v-80a75 80 0 0 1 75 80z`,
        ][k];
        tiles += rect(x, y, 75.5, 80.5, base) + `<path d="${q}" fill="${top}"/>`;
      }
    return {
      paper: "#f3e3c8",
      ink: "#0f4f5c",
      title: "bottom",
      art: tiles + rect(0, 290, 300, 160, "#f3e3c8"),
    };
  },
  Crime(r) {
    const drop = 30 + r() * 16;
    let win = "";
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 14; x++)
        if (r() < 0.36) win += rect(18 + x * 19.4, 20 + y * 15, 9, 6, "#4f74d8");
    return {
      paper: "#142c74",
      ink: "#f1e7d0",
      title: "bottom",
      art:
        win +
        `<path d="M144 44a92 92 0 0 0 0 184z" fill="#f2ae2e"/><path d="M156 ${44 + drop}a92 92 0 0 1 0 184z" fill="#f1e7d0"/>`,
    };
  },
  Thriller() {
    const pts = [[0, 92]];
    for (let i = 0; i < 7; i++)
      pts.push([(i + 1) * 43, 92 + i * 37], [(i + 1) * 43, 92 + (i + 1) * 37]);
    return {
      paper: "#c3d1b8",
      ink: "#c3d1b8",
      title: "bottom",
      credit: "#1a352b",
      art:
        poly([...pts, [301, 450], [0, 450]], "#1a352b") +
        rect(26, 222, 74, 24, "#e0492f") +
        `<path d="M50.500 222v24M75.500 222v24" stroke="#1a352b" stroke-width="3"/>`,
    };
  },
  Comedy() {
    const pink = "#eba9b4",
      wine = "#7a1f3d",
      cream = "#f9e7d2";
    const arch = (x, y, w, h, f) =>
      `<path d="M${x} ${y + h}v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z" fill="${f}"/>`;
    let a =
      rect(22, 214, 256, 236, cream) +
      poly(
        [
          [8, 214],
          [150, 160],
          [292, 214],
        ],
        wine,
      );
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 7; col++)
        if (!(row > 1 && col > 1 && col < 5))
          a += arch(34 + col * 34.6, 232 + row * 54, 24, 38, wine);
    return {
      paper: pink,
      ink: wine,
      title: "top",
      credit: wine,
      art: a + arch(112, 340, 76, 110, wine) + arch(126, 360, 48, 90, "#f2b134"),
      hideCredit: true,
    };
  },
  Mystery(r) {
    const n = 18,
      cx = 150,
      cy = 142,
      off = r();
    let w = "";
    for (let i = 0; i < n; i++) {
      const a = ((i + off) / n) * Math.PI * 2,
        b = a + Math.PI / n;
      w += poly(
        [
          [cx, cy],
          [cx + Math.cos(a) * 420, cy + Math.sin(a) * 420],
          [cx + Math.cos(b) * 420, cy + Math.sin(b) * 420],
        ],
        "#c99b3f",
      );
    }
    return {
      paper: "#1f3a2e",
      ink: "#ecdcb6",
      title: "bottom",
      art:
        w +
        disc(cx, cy, 58, "#1f3a2e") +
        disc(cx, cy - 10, 15, "#ecdcb6") +
        poly(
          [
            [cx - 9, cy - 4],
            [cx + 9, cy - 4],
            [cx + 17, cy + 32],
            [cx - 17, cy + 32],
          ],
          "#ecdcb6",
        ) +
        rect(0, 288, 300, 162, "#1f3a2e"),
    };
  },
  Music() {
    return {
      paper: "#dc8f1e",
      ink: "#1c1712",
      title: "bottom",
      art:
        disc(150, 168, 128, "#1c1712") +
        disc(150, 168, 108, "#f1e2c2") +
        disc(150, 168, 34, "#b92b1d") +
        `<path d="M-10 292L196 92" stroke="#1c1712" stroke-width="10"/><path d="M310 262L92 118" stroke="#1c1712" stroke-width="10"/>` +
        disc(199, 89, 10, "#1c1712") +
        disc(89, 116, 10, "#1c1712"),
    };
  },
  Action(r) {
    const n = 11,
      off = r() * 0.4;
    let w = "";
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.04 + (i + off) / n),
        b = a - Math.PI / (n * 2);
      w += poly(
        [
          [150, 286],
          [150 + Math.cos(a) * 460, 286 + Math.sin(a) * 460],
          [150 + Math.cos(b) * 460, 286 + Math.sin(b) * 460],
        ],
        i % 2 ? "#f3c14b" : "#c4301f",
      );
    }
    return {
      paper: "#e9782f",
      ink: "#f8ead0",
      title: "bottom",
      art: w + disc(150, 286, 50, "#f8ead0") + rect(0, 286, 300, 164, "#2a1613"),
    };
  },
  Documentary(r) {
    let dots = "";
    const cx = 90 + r() * 120,
      cy = 110 + r() * 60;
    for (let y = 0; y < 21; y++)
      for (let x = 0; x < 19; x++) {
        const px = 10 + x * 15.6,
          py = 10 + y * 15.6,
          d = Math.hypot(px - cx, py - cy);
        const s = Math.max(1, 7.4 - d / 30);
        dots += disc(px.toFixed(1), py.toFixed(1), s.toFixed(1), "#1d3b4a");
      }
    return {
      paper: "#d6d9cf",
      ink: "#1d3b4a",
      title: "bottom",
      art: dots + rect(0, 290, 300, 160, "#d6d9cf"),
    };
  },
  Fantasy(r) {
    let towers = "";
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 48 + r() * 10,
        h = 90 + r() * 130,
        w = 26 + r() * 10;
      towers +=
        rect(x, 296 - h, w, h, i % 2 ? "#3a2a6b" : "#2a1f52") +
        poly(
          [
            [x - 4, 296 - h],
            [x + w / 2, 296 - h - 34],
            [x + w + 4, 296 - h],
          ],
          "#e39a4c",
        );
    }
    return {
      paper: "#6d5fb0",
      ink: "#f6e6c4",
      title: "bottom",
      art:
        disc(214, 96, 52, "#f6e6c4") +
        disc(234, 84, 46, "#6d5fb0") +
        towers +
        rect(0, 292, 300, 158, "#1d163b"),
    };
  },
};

/** Everything needed to draw one film's poster. `id` keeps SVG clip names unique on the page. */
export function designPoster(movie, id) {
  const random = seededRandom(hash(`${movie.title}${movie.releaseYear ?? ""}`));
  return (motifs[movie.genre] ?? motifs.Drama)(random, id);
}
