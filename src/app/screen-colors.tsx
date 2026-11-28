"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { COLORS_KEY, isOverride, type ColorsPref } from "@/lib/screen-colors";

// One choice per visit, shared by every copy of the control. It starts from localStorage and,
// when storage is blocked, lives in memory only, so the control still works for the visit.
let current: ColorsPref | null = null;
const listeners = new Set<() => void>();

function readPref(): ColorsPref {
  if (current === null) {
    try {
      const stored = localStorage.getItem(COLORS_KEY);
      current = isOverride(stored) ? stored : "device";
    } catch {
      current = "device";
    }
  }
  return current;
}

function applyPref(pref: ColorsPref) {
  const root = document.documentElement;
  if (pref === "device") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", pref);
}

let easingTimer: ReturnType<typeof setTimeout> | undefined;

function choosePref(pref: ColorsPref) {
  current = pref;
  // A short color fade, only because someone tapped. globals.css drops it under reduced motion.
  const root = document.documentElement;
  root.classList.add("theme-easing");
  clearTimeout(easingTimer);
  easingTimer = setTimeout(() => root.classList.remove("theme-easing"), 340);
  applyPref(pref);
  try {
    if (pref === "device") localStorage.removeItem(COLORS_KEY);
    else localStorage.setItem(COLORS_KEY, pref);
  } catch {
    // Storage blocked: the choice holds until the page is closed.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const OPTIONS: { value: ColorsPref; label: string }[] = [
  { value: "device", label: "Device setting" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function ScreenColors() {
  // The server can't see storage, so it renders Device setting; React then re-renders with the
  // stored choice. The page colors are already right: the script in layout.tsx set them.
  const pref = useSyncExternalStore(subscribe, readPref, () => "device" as const);

  // In development, React's Strict Mode remount clears attributes on <html> that the inline
  // script set. Put the stored choice back before paint. In production this changes nothing.
  useLayoutEffect(() => applyPref(readPref()), []);

  return (
    <div className="colors">
      <fieldset>
        <legend>Screen colors</legend>
        <div className="seg">
          {OPTIONS.map((option) => (
            <label key={option.value}>
              <input
                type="radio"
                name="screen-colors"
                value={option.value}
                checked={pref === option.value}
                onChange={() => choosePref(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
