
"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useState, useRef } from "react";

const W = 100;
const H = 80;

export function Folder({
  color = "#ff784f",
  size = 1,
  items,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  openOnHover = true,
  label = "Folder",
  className = "",
}) {
  const reduce = useReducedMotion() ?? false;

  const [pinned, setPinned] = useState(defaultOpen);
  const [hovered, setHovered] = useState(false);
  const [quiet, setQuiet] = useState(false);

  const open = controlled ?? (pinned || (openOnHover && hovered && !quiet));
  const papers = (items ?? [null, null, null]).slice(0, 3);
  const dark = `color-mix(in srgb, ${color} 72%, black)`;

  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const sx = useSpring(px, { stiffness: 300, damping: 10 });
  const sy = useSpring(py, { stiffness: 300, damping: 10 });

  const holdTimer = useRef(null);
  const longPressTriggered = useRef(false);

  function onClick() {
    if (longPressTriggered.current) {
      longPressTriggered.current = false;
      return;
    }

    const next = !open;
    onOpenChange?.(next);

    if (controlled !== undefined) return;

    setPinned(next);
    if (!next) setQuiet(true);
  }

  function onPointerDown(e) {
    if (reduce || e.pointerType !== "touch") return;

    longPressTriggered.current = false;

    holdTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      setHovered(true);
    }, 250);
  }

  function onPointerMove(e) {
    if (reduce) return;

    // Original desktop magnetic effect
    if (e.pointerType === "mouse") {
      const rect = e.currentTarget.getBoundingClientRect();

      px.set(
        ((e.clientX - (rect.left + rect.width / 2)) /
          (rect.width / 2)) * 7
      );

      py.set(
        ((e.clientY - (rect.top + rect.height / 2)) /
          (rect.height / 2)) * 5
      );

      return;
    }

    // Mobile magnetic effect during long press
    if (e.pointerType === "touch" && longPressTriggered.current) {
      const rect = e.currentTarget.getBoundingClientRect();

      px.set(
        ((e.clientX - (rect.left + rect.width / 2)) /
          (rect.width / 2)) * 7
      );

      py.set(
        ((e.clientY - (rect.top + rect.height / 2)) /
          (rect.height / 2)) * 5
      );
    }
  }

  function onPointerUp() {
    clearTimeout(holdTimer.current);

    if (longPressTriggered.current) {
      setHovered(false);
      px.set(0);
      py.set(0);
    }
  }

  function onPointerLeave() {
    clearTimeout(holdTimer.current);

    setHovered(false);
    setQuiet(false);
    px.set(0);
    py.set(0);
  }

  const spring = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 320, damping: 22 };

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`touch-manipulation active:scale-[0.97] transition-transform duration-200 relative inline-block shrink-0 rounded-2xl ${className}`}
      style={{ width: W * size, height: H * size }}
    >
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 block"
        style={{
          width: W,
          height: H,
          transform: `scale(${size})`,
          transformOrigin: "0 0",
          perspective: 600,
        }}
      >
        {/* Back panel and tab */}
        <span
          className="absolute left-0 top-0 h-5 w-[46px] rounded-t-[10px]"
          style={{ backgroundColor: dark }}
        />

        <span
          className="absolute inset-x-0 bottom-0 top-3 rounded-[14px] rounded-tl-none"
          style={{ backgroundColor: dark }}
        />

        {/* Papers */}
        {papers.map((content, i) => (
          <Paper
            key={i}
            index={i}
            total={papers.length}
            open={open}
            spring={spring}
            sx={sx}
            sy={sy}
          >
            {content}
          </Paper>
        ))}

        {/* Front flap */}
        <motion.span
          className="absolute inset-x-0 bottom-0 block h-[78%] rounded-[14px]"
          style={{
            zIndex: 10,
            transformOrigin: "50% 100%",
            backgroundColor: color,
            backgroundImage:
              "linear-gradient(to bottom, rgb(255 255 255 / 0.18), transparent 45%)",
            boxShadow: "0 -1px 0 rgb(255 255 255 / 0.25) inset",
          }}
          initial={false}
          animate={
            open
              ? { rotateX: -42, skewX: -4 }
              : { rotateX: 0, skewX: 0 }
          }
          transition={spring}
        />
      </span>
    </button>
  );
}

const paperColors = [
  "#F4C7AB",
  "#D6E8C5",
  "#C9DDF2",
  "#F5DFA5",
  "#E8CDE8",
  "#F2C6C6",
];

function Paper({ index, total, open, spring, sx, sy, children }) {
  const k = index - (total - 1) / 2;
  const depth = 0.6 + index * 0.25;

  const x = useTransform(sx, (v) => v * depth);
  const y = useTransform(sy, (v) => v * depth);

  const paperColor = paperColors[index % paperColors.length];

  return (
    <motion.span
      className="absolute bottom-2 left-1/2 block h-16 w-[84px] -translate-x-1/2"
      initial={false}
      animate={
        open
          ? {
              x: k * 26,
              y: -30 + Math.abs(k) * 7,
              rotate: k * 11,
            }
          : { x: k * 2, y: 0, rotate: 0 }
      }
      transition={{ ...spring, delay: open ? index * 0.04 : 0 }}
      style={{ zIndex: index }}
    >
      <motion.span
        className="grid size-full place-items-center overflow-hidden rounded-lg p-1.5 text-[10px] font-semibold leading-tight text-ink-950 shadow-[0_6px_14px_-6px_rgb(0_0_0/0.6)]"
        style={{ x, y, backgroundColor: paperColor }}
      >
        {children ?? (
          <span className="block w-full space-y-1">
            <span className="block h-1 w-3/4 rounded-full bg-ink-950/20" />
            <span className="block h-1 w-full rounded-full bg-ink-950/15" />
            <span className="block h-1 w-2/3 rounded-full bg-ink-950/15" />
          </span>
        )}
      </motion.span>
    </motion.span>
  );
}
