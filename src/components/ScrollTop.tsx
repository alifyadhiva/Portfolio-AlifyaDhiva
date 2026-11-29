"use client";
import { useLayoutEffect } from "react";

/** Always open a detail page at its first line, regardless of where the visitor was on the previous page. */
export default function ScrollTop() {
  useLayoutEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    const t = setTimeout(() => {
      window.scrollTo(0, 0);
      root.style.scrollBehavior = prev;
    }, 60);
    return () => clearTimeout(t);
  }, []);
  return null;
}
