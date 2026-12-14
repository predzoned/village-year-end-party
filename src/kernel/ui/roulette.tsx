"use client";

import { cn } from "@/kernel/ui/utils";
import { useEffect, useEffectEvent, useRef, useState } from "react";

const FULL_TURN = 360;
const SPIN_TURNS = 7;
const SPIN_DURATION_MS = 6500;
const WHEEL_RADIUS = 440;
const LABEL_RADIUS = 418;
const RIM_RADIUS = 466;
const MAX_LABEL_SIZE = 110;
const MAX_ENTRIES_WITH_UPRIGHT_LABELS = 40;
const MAX_ENTRIES_WITH_DIVIDERS = 100;
const BULB_COUNT = 30;
const STAR_OUTER_RADIUS = 250;
const STAR_INNER_RADIUS = 132;
const STAR_CORNERS = 10;
const SLICE_COLORS = ["#b8142b", "#f3f8f4", "#14613f"];
const LAST_SLICE_COLOR = "#ffc23c";
const DARK_INK = "#10261d";
const LIGHT_INK = "#ffffff";

type Point = { x: number; y: number };

type RouletteProps = {
  entries: readonly number[];
  // Already decided and saved on the server. The wheel only travels to it (BR-GEN-2).
  result: number | null;
  onSettled: () => void;
  className?: string;
};

// Angle 0 is the top, where the pointer is; angles grow clockwise.
// Rounded so the server and the browser write exactly the same numbers.
function pointAt(angle: number, radius: number): Point {
  const radians = (angle * Math.PI) / (FULL_TURN / 2);
  return {
    x: Number((Math.sin(radians) * radius).toFixed(2)),
    y: Number((-Math.cos(radians) * radius).toFixed(2)),
  };
}

function slicePath(index: number, sliceAngle: number): string {
  const start = pointAt((index - 0.5) * sliceAngle, WHEEL_RADIUS);
  const end = pointAt((index + 0.5) * sliceAngle, WHEEL_RADIUS);
  const largeArc = sliceAngle > FULL_TURN / 2 ? 1 : 0;
  return `M0 0L${start.x} ${start.y}A${WHEEL_RADIUS} ${WHEEL_RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}Z`;
}

function sliceColor(index: number, count: number): string {
  const isLast = index === count - 1;
  const wouldMatchFirst = count > 1 && count % SLICE_COLORS.length === 1;
  return isLast && wouldMatchFirst
    ? LAST_SLICE_COLOR
    : SLICE_COLORS[index % SLICE_COLORS.length];
}

function inkOn(color: string): string {
  return color === SLICE_COLORS[1] || color === LAST_SLICE_COLOR
    ? DARK_INK
    : LIGHT_INK;
}

function starPoints(): string {
  return Array.from({ length: STAR_CORNERS }, (_, corner) => {
    const radius = corner % 2 === 0 ? STAR_OUTER_RADIUS : STAR_INNER_RADIUS;
    const { x, y } = pointAt((corner * FULL_TURN) / STAR_CORNERS, radius);
    return `${x},${y}`;
  }).join(" ");
}

function easeOutQuart(progress: number): number {
  return 1 - (1 - progress) ** 4;
}

function indexUnderPointer(rotation: number, count: number): number {
  const turnedBack = ((-rotation % FULL_TURN) + FULL_TURN) % FULL_TURN;
  return Math.round(turnedBack / (FULL_TURN / count)) % count;
}

function Slices({ entries }: { entries: readonly number[] }) {
  const sliceAngle = FULL_TURN / entries.length;
  const labelSize = Math.min(
    MAX_LABEL_SIZE,
    ((2 * Math.PI * LABEL_RADIUS) / entries.length) * 0.72,
  );
  const isUpright = entries.length <= MAX_ENTRIES_WITH_UPRIGHT_LABELS;

  return entries.map((entry, index) => {
    const color = sliceColor(index, entries.length);
    return (
      <g key={entry}>
        {entries.length === 1 ? (
          <circle r={WHEEL_RADIUS} fill={color} />
        ) : (
          <path
            d={slicePath(index, sliceAngle)}
            fill={color}
            stroke="#0b3527"
            strokeWidth={entries.length <= MAX_ENTRIES_WITH_DIVIDERS ? 3 : 0}
          />
        )}
        <text
          transform={`rotate(${index * sliceAngle}) translate(0 ${-LABEL_RADIUS})${isUpright ? "" : " rotate(90)"}`}
          textAnchor={isUpright ? "middle" : "start"}
          fill={inkOn(color)}
          fontSize={labelSize}
          dominantBaseline={isUpright ? "hanging" : "central"}
          className="font-heading"
        >
          {entry}
        </text>
      </g>
    );
  });
}

function Bulbs({ isLit }: { isLit: boolean }) {
  return Array.from({ length: BULB_COUNT }, (_, index) => {
    const angle = (index * FULL_TURN) / BULB_COUNT;
    const { x, y } = pointAt(angle, RIM_RADIUS);
    return (
      <circle
        key={angle}
        cx={x}
        cy={y}
        r={10}
        fill="#fff4d1"
        className={isLit ? "bulb-lit" : undefined}
        style={{ animationDelay: `${(index % 3) * 0.2}s` }}
      />
    );
  });
}

function Roulette({ entries, result, onSettled, className }: RouletteProps) {
  const wheelRef = useRef<SVGGElement>(null);
  const [pointedEntry, setPointedEntry] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const turnWheelTo = useEffectEvent((rotation: number) => {
    wheelRef.current?.setAttribute("transform", `rotate(${rotation})`);
    setPointedEntry(entries[indexUnderPointer(rotation, entries.length)]);
  });
  const settle = useEffectEvent(() => {
    setIsSpinning(false);
    onSettled();
  });
  const finalRotationFor = useEffectEvent((winner: number) => {
    const sliceAngle = FULL_TURN / entries.length;
    // Stops at a different spot inside the same slice each time. Looks only; the result is already saved.
    const offsetInSlice = (Math.random() - 0.5) * 0.7 * sliceAngle;
    return SPIN_TURNS * FULL_TURN - entries.indexOf(winner) * sliceAngle + offsetInSlice;
  });

  useEffect(() => {
    if (result === null) {
      setPointedEntry(null);
      return;
    }
    const finalRotation = finalRotationFor(result);
    const prefersNoMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const duration = prefersNoMotion ? 0 : SPIN_DURATION_MS;
    let frame = 0;
    let startedAt: number | null = null;
    setIsSpinning(true);

    function animate(now: number) {
      startedAt ??= now;
      const progress =
        duration === 0 ? 1 : Math.min((now - startedAt) / duration, 1);
      turnWheelTo(finalRotation * easeOutQuart(progress));
      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        settle();
      }
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [result]);

  return (
    <svg
      data-slot="roulette"
      viewBox="-500 -530 1000 1030"
      role="img"
      aria-label={`Roulette with ${entries.length} numbers`}
      className={cn("block h-auto w-full", className)}
    >
      <circle r={490} fill="#ffc23c" />
      <circle r={RIM_RADIUS + 14} fill="#8e0f21" />
      <Bulbs isLit={isSpinning} />
      <g ref={wheelRef}>
        <Slices entries={entries} />
      </g>
      <polygon
        points={starPoints()}
        fill="#ffc23c"
        stroke="#0b3527"
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <circle r={118} fill="#f3f8f4" stroke="#b8142b" strokeWidth={10} />
      <text
        y={6}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={118}
        fill="#b8142b"
        className="font-heading"
      >
        {pointedEntry ?? "?"}
      </text>
      <path
        d="M-40 -514H40L0 -420Z"
        fill="#f3f8f4"
        stroke="#0b3527"
        strokeWidth={8}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export { Roulette };
