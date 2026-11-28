// Screen colors override (plan D3): localStorage key "second-look-colors", value "light" or
// "dark". No key means Device setting, which globals.css follows with a media query.

export const COLORS_KEY = "second-look-colors";

export type ColorsPref = "device" | "light" | "dark";

export function isOverride(value: unknown): value is "light" | "dark" {
  return value === "light" || value === "dark";
}

// Runs in <head> before first paint. Storage can throw (private browsing, blocked storage);
// then the page follows the device. Plain ES5 so it parses in any browser.
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(COLORS_KEY)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
