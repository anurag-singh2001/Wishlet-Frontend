"use client";
import React, { useId, useRef, useState } from "react";
import { DRAG_KEY } from "../../lib/theme-history";
import { createTouchGuard } from "../../lib/touch-guard";
import styles from "./range.module.css";

interface RangeFieldProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** What a screen reader says for a value. */
  spoken: (value: number) => string;
  ends?: [string, string];
  onChange: (value: number, key: string) => void;
  onEnd: () => void;
  style?: React.CSSProperties;
}

/** A labelled slider. One drag shares one key, so it is one undo step. */
export function RangeField({
  label,
  value,
  min = 1,
  max = 5,
  spoken,
  ends,
  onChange,
  onEnd,
  style,
}: RangeFieldProps): React.ReactElement {
  const id = useId();
  const [guard] = useState(createTouchGuard);
  const drags = useRef(0);
  const dragging = useRef(false);
  const apply = (next: number | null): void => {
    if (next === null) return;
    const key = dragging.current ? `${DRAG_KEY}${id}${drags.current}` : `key:${id}`;
    onChange(next, key);
  };
  const end = (): void => {
    if (!dragging.current) return;
    dragging.current = false;
    onEnd();
  };
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-bold text-ink">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={spoken(value)}
        className={`${styles.range} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`}
        style={style}
        onPointerDown={(e) => {
          drags.current += 1;
          dragging.current = true;
          if (e.pointerType === "touch") guard.down(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => apply(guard.move(e.clientX, e.clientY))}
        onPointerUp={() => {
          apply(guard.up());
          end();
        }}
        onPointerCancel={() => {
          guard.cancel();
          end();
        }}
        onBlur={end}
        onChange={(e) => apply(guard.input(Number(e.target.value)))}
      />
      {ends && (
        <div aria-hidden="true" className="-mt-1.5 flex justify-between text-[13px] text-muted">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      )}
    </div>
  );
}
