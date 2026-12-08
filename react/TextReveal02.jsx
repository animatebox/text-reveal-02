"use client";

/**
 * AnimateBox.dev — Text Reveal 02 (React)
 * https://animatebox.dev
 *
 * Scroll-scrubbed character reveal. Client component — mount on headings / copy.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

import { useEffect, useMemo, useRef } from "react";
import { createTextReveal02 } from "./text-reveal-02.js";
import "./TextReveal02.css";

function resolveCopy(text, children) {
  if (typeof text === "string") return text;
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    return children
      .map((child) =>
        typeof child === "string" || typeof child === "number" ? String(child) : ""
      )
      .join("")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "";
}

/**
 * @param {{
 *   children?: import("react").ReactNode,
 *   text?: string,
 *   duration?: number,
 *   stagger?: number,
 *   delay?: number,
 *   ease?: string,
 *   x?: number,
 *   fromOpacity?: number,
 *   start?: string,
 *   end?: string,
 *   scrub?: boolean | number,
 *   once?: boolean,
 *   color?: string,
 *   mutedColor?: string,
 *   background?: string,
 *   accent?: string,
 *   className?: string,
 *   as?: keyof HTMLElementTagNameMap,
 * }} props
 */
export function TextReveal02({
  children,
  text,
  duration = 0.7,
  stagger = 0.02,
  delay = 0,
  ease = "none",
  x = -7,
  fromOpacity = 0.12,
  start = "top 80%",
  end = "top 20%",
  scrub = 1,
  once = false,
  color,
  mutedColor,
  background,
  accent,
  className = "",
  as: Tag = "h2",
}) {
  const rootRef = useRef(null);
  const copy = useMemo(() => resolveCopy(text, children), [text, children]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !copy) return undefined;

    const instance = createTextReveal02(root, {
      text: copy,
      duration,
      stagger,
      delay,
      ease,
      x,
      fromOpacity,
      start,
      end,
      scrub,
      once,
      color,
      mutedColor,
      background,
      accent,
    });

    return () => instance.destroy();
  }, [
    copy,
    duration,
    stagger,
    delay,
    ease,
    x,
    fromOpacity,
    start,
    end,
    scrub,
    once,
    color,
    mutedColor,
    background,
    accent,
  ]);

  return (
    <Tag
      ref={rootRef}
      className={`ab-text-reveal-02 ${className}`.trim()}
      data-animatebox="text-reveal-02"
      data-ab-brand="AnimateBox.dev"
    >
      {copy}
    </Tag>
  );
}

export default TextReveal02;
