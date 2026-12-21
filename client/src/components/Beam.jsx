import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib/motion.js";

const MOST_SPECKS = 1500;
const between = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** One round, soft speck, drawn once and reused for all of them. */
function drawSpeck() {
  const speck = Object.assign(document.createElement("canvas"), { width: 32, height: 32 });
  const context = speck.getContext("2d");
  const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, "rgba(255,250,238,1)");
  glow.addColorStop(0.35, "rgba(246,240,226,.75)");
  glow.addColorStop(1, "rgba(240,234,220,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 32, 32);
  return speck;
}

/**
 * A projector beam that shines from the corner onto the poster (`target`).
 * Every speck of dust in it is one real day a film has been waiting.
 */
export default function Beam({ days, target }) {
  const canvasRef = useRef(null);
  const light = useRef({ power: 0, specks: 0 });

  // The lamp flickers on once, then the dust appears. Later changes only add or remove dust.
  useGSAP(
    () => {
      const specks = Math.min(days, MOST_SPECKS);
      if (prefersReducedMotion()) {
        light.current = { power: 1, specks };
        return;
      }
      const timeline = gsap.timeline();
      if (light.current.power === 0) {
        timeline
          .to(light.current, { power: 0.5, duration: 0.07, delay: 0.15 })
          .to(light.current, { power: 0.1, duration: 0.09 })
          .to(light.current, { power: 0.7, duration: 0.06 })
          .to(light.current, { power: 1, duration: 0.7, ease: "power2.out" });
      }
      timeline.to(light.current, { specks, duration: 1.2, ease: "power2.out" });
    },
    { dependencies: [days] },
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const speck = drawSpeck();
    const still = prefersReducedMotion();
    let dust = [];
    let visible = true;
    let pointer = null;
    let shape;

    function place(mote) {
      // sqrt spreads the specks evenly over the triangle of light.
      const reach = Math.sqrt(0.015 + Math.random() * 0.955);
      const depth = Math.random();
      const { x, y } = between(shape.lens, between(shape.a, shape.b, Math.random()), reach);
      const blurred = depth > 0.95;
      return Object.assign(mote, {
        x,
        y,
        vx: 0,
        vy: 0,
        depth,
        size: blurred ? 6 + Math.random() * 7 : 1.4 + depth ** 2 * 3,
        alpha: blurred ? 0.13 : 0.35 + Math.random() * 0.6,
        phase: Math.random() * 6.3,
        age: 0,
      });
    }

    function measure() {
      const box = canvas.getBoundingClientRect();
      const poster = target.current.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = box.width * ratio;
      canvas.height = box.height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const left = poster.left - box.left;
      const top = poster.top - box.top;
      // Phone: the poster is below the text, so the light comes from the top right instead.
      const stacked = left < box.width * 0.45;
      const topRight = { x: left + poster.width, y: top };
      const bottomLeft = { x: left, y: top + poster.height };
      shape = {
        width: box.width,
        height: box.height,
        lens: stacked ? { x: box.width * 0.96, y: -70 } : { x: -70, y: 10 },
        a: stacked ? { x: left, y: top } : topRight,
        b: stacked ? { x: left + poster.width, y: top + poster.height } : bottomLeft,
      };
      const angles = [shape.a, shape.b].map((p) =>
        Math.atan2(p.y - shape.lens.y, p.x - shape.lens.x),
      );
      shape.low = Math.min(...angles);
      shape.high = Math.max(...angles);
      shape.glow = drawGlow();
      dust.forEach(place);
    }

    /** The light itself never changes, so it is drawn once and copied each frame. */
    function drawGlow() {
      const glow = Object.assign(document.createElement("canvas"), {
        width: Math.ceil(shape.width / 2),
        height: Math.ceil(shape.height / 2),
      });
      const paint = glow.getContext("2d");
      paint.scale(0.5, 0.5);
      const { lens, a, b } = shape;
      const reach = Math.hypot(b.x - lens.x, b.y - lens.y);
      const ray = (from, to, alpha, blur) => {
        const fade = paint.createRadialGradient(lens.x, lens.y, 0, lens.x, lens.y, reach);
        fade.addColorStop(0, `rgba(214,227,255,${alpha * 2.4})`);
        fade.addColorStop(0.3, `rgba(206,221,255,${alpha * 1.15})`);
        fade.addColorStop(1, `rgba(196,212,250,${alpha * 0.62})`);
        const p = between(a, b, from);
        const q = between(a, b, to);
        paint.filter = `blur(${blur}px)`;
        paint.fillStyle = fade;
        paint.beginPath();
        paint.moveTo(lens.x, lens.y);
        paint.lineTo(p.x, p.y);
        paint.lineTo(q.x, q.y);
        paint.fill();
      };
      ray(0, 1, 0.17, 5);
      for (let i = 0; i < 14; i++) {
        const from = (i * 0.618) % 0.92;
        ray(from, from + 0.02 + (i % 4) * 0.018, 0.018 + (i % 3) * 0.014, 2.5);
      }
      return glow;
    }

    /** 1 inside the beam, fading to 0 at its edges. */
    function brightness(x, y) {
      const angle = Math.atan2(y - shape.lens.y, x - shape.lens.x);
      const inside = Math.min(angle - shape.low, shape.high - angle);
      return Math.min(1, Math.max(0, inside / ((shape.high - shape.low) * 0.08)));
    }

    function draw(time) {
      if (!visible) return;
      const { power, specks } = light.current;
      const count = Math.round(specks);
      context.clearRect(0, 0, shape.width, shape.height);
      context.globalCompositeOperation = "source-over";
      context.globalAlpha =
        power * (still ? 1 : 0.965 + 0.035 * Math.sin(time * 31) * Math.sin(time * 7));
      context.drawImage(shape.glow, 0, 0, shape.width, shape.height);
      context.globalCompositeOperation = "lighter";

      while (dust.length < count) dust.push(place({}));
      if (dust.length > count) dust.length = count;

      for (const mote of dust) {
        if (!still) {
          const flow =
            Math.sin(mote.x * 0.006 + time * 0.21) + Math.cos(mote.y * 0.008 - time * 0.17);
          mote.vx += Math.cos(flow * 2.2) * 0.0045 * (0.4 + mote.depth);
          mote.vy += Math.sin(flow * 2.2) * 0.0045 * (0.4 + mote.depth);
          if (pointer) {
            const distance = Math.hypot(mote.x - pointer.x, mote.y - pointer.y);
            if (distance < 130) {
              const push = (1 - distance / 130) ** 2 * 0.055;
              mote.vx += pointer.vx * push;
              mote.vy += pointer.vy * push;
            }
          }
          mote.x += mote.vx *= 0.975;
          mote.y += mote.vy *= 0.975;
        }
        const lit = brightness(mote.x, mote.y);
        if (lit === 0) place(mote);
        mote.age = Math.min(1, mote.age + 0.02);
        const twinkle = 0.62 + 0.38 * Math.sin(time + mote.phase);
        context.globalAlpha = lit * mote.alpha * power * twinkle * (still ? 1 : mote.age);
        context.drawImage(
          speck,
          mote.x - mote.size / 2,
          mote.y - mote.size / 2,
          mote.size,
          mote.size,
        );
      }
      if (pointer) {
        pointer.vx *= 0.8;
        pointer.vy *= 0.8;
      }
    }

    const area = canvas.parentElement;
    const limit = (speed) => Math.max(-26, Math.min(26, speed));
    const stir = (event) => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      pointer = {
        x,
        y,
        vx: pointer ? limit(x - pointer.x) : 0,
        vy: pointer ? limit(y - pointer.y) : 0,
      };
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(area);
    // Do no work while the beam is scrolled out of view.
    const watch = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    watch.observe(canvas);
    area.addEventListener("pointermove", stir);
    gsap.ticker.add(draw);

    return () => {
      gsap.ticker.remove(draw);
      resize.disconnect();
      watch.disconnect();
      area.removeEventListener("pointermove", stir);
    };
  }, [target]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
}
