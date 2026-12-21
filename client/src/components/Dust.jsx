import gsap from "gsap";
import { useEffect, useImperativeHandle, useRef } from "react";
import { dustLevel, paintDust } from "../dust/dustTexture.js";
import { hash } from "../posters/motifs.js";
import { prefersReducedMotion } from "../lib/motion.js";

const WIDTH = 360;
const HEIGHT = 540;
const BRUSH = 48;
const COLUMNS = 12;
const ROWS = 18;
const ENOUGH = 0.55; // wiping this much counts as clean

/**
 * A layer of dust over a poster. The longer the film waited, the thicker it is.
 * Drag to wipe it. `ref.current.blow()` clears it without dragging, for keyboard users.
 */
export default function Dust({ ref, days, seed, onClean }) {
  const canvasRef = useRef(null);
  const wiper = useRef(null);
  const animation = useRef(null);

  // Stop a running wipe if the page closes halfway.
  useEffect(() => () => animation.current?.kill(), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, WIDTH, HEIGHT);
    paintDust(canvas, dustLevel(days), hash(seed));
    wiper.current = { cells: new Set(), last: null, done: false };
  }, [days, seed]);

  /** Rubs out one round spot and remembers which part of the poster is clean. */
  function wipe(x, y, radius = BRUSH) {
    const context = canvasRef.current.getContext("2d");
    const spot = context.createRadialGradient(x, y, radius * 0.35, x, y, radius);
    spot.addColorStop(0, "#000");
    spot.addColorStop(1, "transparent");
    context.globalCompositeOperation = "destination-out";
    context.fillStyle = spot;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    context.globalCompositeOperation = "source-over";

    const cellWidth = WIDTH / COLUMNS;
    const cellHeight = HEIGHT / ROWS;
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const distance = Math.hypot((column + 0.5) * cellWidth - x, (row + 0.5) * cellHeight - y);
        if (distance < radius * 0.75) wiper.current.cells.add(row * COLUMNS + column);
      }
    }
  }

  function finish() {
    if (wiper.current.done) return;
    wiper.current.done = true;
    animation.current = gsap.to(canvasRef.current, {
      opacity: 0,
      duration: prefersReducedMotion() ? 0 : 0.5,
      ease: "power2.out",
      onComplete: onClean,
    });
  }

  function blow() {
    if (prefersReducedMotion()) return finish();
    const wind = { progress: 0 };
    animation.current = gsap.to(wind, {
      progress: 1,
      duration: 0.8,
      ease: "power2.inOut",
      onUpdate() {
        for (let i = 0; i <= 8; i++) {
          const wobble = Math.sin(i * 1.9) * 50;
          wipe(-80 + wind.progress * (WIDTH + 160) + wobble, (i / 8) * HEIGHT, 90);
        }
      },
      onComplete: finish,
    });
  }

  useImperativeHandle(ref, () => ({ blow }));

  function pointIn(event) {
    const box = canvasRef.current.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * WIDTH,
      y: ((event.clientY - box.top) / box.height) * HEIGHT,
    };
  }

  function handleDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointIn(event);
    wiper.current.last = point;
    wipe(point.x, point.y);
  }

  function handleMove(event) {
    const { last, done } = wiper.current;
    if (!last || done) return;
    const point = pointIn(event);
    // Fast drags jump, so fill in the points between.
    const steps = Math.max(1, Math.ceil(Math.hypot(point.x - last.x, point.y - last.y) / 14));
    for (let i = 1; i <= steps; i++) {
      wipe(last.x + ((point.x - last.x) * i) / steps, last.y + ((point.y - last.y) * i) / steps);
    }
    wiper.current.last = point;
    if (wiper.current.cells.size / (COLUMNS * ROWS) > ENOUGH) finish();
  }

  function handleUp() {
    wiper.current.last = null;
  }

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      onPointerDown={onClean && handleDown}
      onPointerMove={onClean && handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      // pan-y: on phones a sideways swipe wipes, an up-down swipe still scrolls the page.
      className={`absolute inset-0 size-full ${onClean ? "cursor-grab touch-pan-y active:cursor-grabbing" : "pointer-events-none"}`}
    />
  );
}
