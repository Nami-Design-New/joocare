import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AI_ENGINE_CELL_LOOP_SECONDS,
  AI_ENGINE_CYCLE_SECONDS,
  AI_ENGINE_STATUS,
} from '../constants/ai-engine';
import { createAiEngineCell } from '../utils/ai-engine-cell';

const CELL_SPEED = (Math.PI * 2) / AI_ENGINE_CELL_LOOP_SECONDS;
// How long after a step lights up the still frame is taken, when motion is reduced.
const STILL_OFFSET_SECONDS = 1.3;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (from: number, to: number, value: number) => {
  const x = clamp01((value - from) / (to - from));
  return x * x * (3 - 2 * x);
};
// Rises as a step lights up, then fades until the next one.
const pulse = (seconds: number) =>
  seconds < 0.28
    ? smooth(0, 0.28, seconds)
    : Math.exp(-(seconds - 0.28) / 0.85);

// The step the meteor passed last, and how many seconds ago.
function latestStep(time: number, stepAngles: readonly number[]) {
  const head = ((360 * time) / AI_ENGINE_CYCLE_SECONDS) % 360;
  let index = 0;
  let seconds = Infinity;
  stepAngles.forEach((angle, i) => {
    const since =
      (((((head - angle) % 360) + 360) % 360) / 360) * AI_ENGINE_CYCLE_SECONDS;
    if (since < seconds) {
      seconds = since;
      index = i;
    }
  });
  return { index, seconds };
}

// Seconds the meteor has been turning: the orbit's own CSS animation is the clock.
function readOrbitTime(orbit: SVGGElement | null) {
  const time = orbit?.getAnimations()[0]?.currentTime;
  return typeof time === 'number' ? time / 1000 : null;
}

export function useAiEngineCore(stepAngles: readonly number[]) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbitRef = useRef<SVGGElement>(null);
  const statusTextRef = useRef<SVGTextElement>(null);
  const statusDotRef = useRef<SVGGElement>(null);
  const [activeStep, setActiveStep] = useState(
    () => latestStep(0, stepAngles).index,
  );
  const activeStepRef = useRef(activeStep);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const style = getComputedStyle(canvas);
    const cell = createAiEngineCell(
      canvas,
      {
        green: style.getPropertyValue('--color-why-cell-green'),
        greenLight: style.getPropertyValue('--color-why-cell-green-light'),
        mint: style.getPropertyValue('--color-why-cell-mint'),
      },
      CELL_SPEED,
    );
    if (!cell) return;

    const stepSeconds = AI_ENGINE_CYCLE_SECONDS / stepAngles.length;
    const reducedMotion = readOrbitTime(orbitRef.current) === null;
    const stillTime =
      (stepAngles[0] / 360) * AI_ENGINE_CYCLE_SECONDS + STILL_OFFSET_SECONDS;
    let frame = 0;
    let visible = true;

    const render = (time: number) => {
      const { index, seconds } = latestStep(time, stepAngles);
      if (index !== activeStepRef.current) {
        activeStepRef.current = index;
        setActiveStep(index);
      }
      statusTextRef.current?.setAttribute(
        'opacity',
        clamp01(
          Math.min(seconds / 0.35, (stepSeconds - seconds) / 0.3),
        ).toFixed(2),
      );
      statusDotRef.current?.setAttribute(
        'opacity',
        (0.35 + 0.65 * (0.5 + 0.5 * Math.cos(13 * CELL_SPEED * time))).toFixed(
          2,
        ),
      );
      cell.draw(time, pulse(seconds), seconds);
    };

    const renderStill = () => {
      cell.resize();
      render(stillTime);
    };

    const tick = () => {
      const time = readOrbitTime(orbitRef.current);
      if (visible && time !== null) render(time);
      frame = requestAnimationFrame(tick);
    };

    cell.resize();
    const resizeObserver = new ResizeObserver(() => {
      if (reducedMotion) renderStill();
      else cell.resize();
    });
    resizeObserver.observe(canvas);

    // Pauses while the engine is off screen.
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    intersectionObserver.observe(canvas);

    frame = requestAnimationFrame(reducedMotion ? renderStill : tick);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [stepAngles]);

  // The status dot leads the text: on its left in LTR, on its right in RTL.
  useLayoutEffect(() => {
    const text = statusTextRef.current;
    const dot = statusDotRef.current;
    if (!text || !dot) return;

    const placeDot = () => {
      const half = text.getComputedTextLength() / 2 + AI_ENGINE_STATUS.dotGap;
      const rtl = getComputedStyle(text).direction === 'rtl';
      const x = AI_ENGINE_STATUS.x + (rtl ? half : -half);
      dot.setAttribute(
        'transform',
        `translate(${x.toFixed(2)} ${AI_ENGINE_STATUS.dotY}) scale(${AI_ENGINE_STATUS.dotScale})`,
      );
    };

    placeDot();
    // Text widths change once the web font has loaded.
    document.fonts?.ready.then(placeDot);
  }, [activeStep]);

  return { canvasRef, orbitRef, statusTextRef, statusDotRef, activeStep };
}
