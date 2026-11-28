// In-page measurements for the U5 refinement prototype. Inject into app.html with any browser
// driver, then call window.__measure({ actionSel }). Throwaway, like the prototype.
//
// Limits: contrast composites semi-transparent background colors over their ancestors but
// ignores gradients, images, shadows and element opacity, so measure after animations end.
// It is not an axe run.
(() => {
  const parse = (c) => {
    const m = /rgba?\(([^)]+)\)/.exec(c || "");
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (top, under) => ({
    r: top.r * top.a + under.r * (1 - top.a),
    g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a),
    a: 1,
  });
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const hex = ({ r, g, b }) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  function backgroundOf(el) {
    const layers = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0) layers.push(c);
      if (c && c.a === 1) break;
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return bg;
  }

  function visible(el) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const s = getComputedStyle(el);
    return s.visibility !== "hidden" && s.display !== "none";
  }

  function textContrast(rootSel) {
    const roots = [...document.querySelectorAll(rootSel)];
    const items = [];
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (t) => (t.data.trim() ? 1 : 2) });
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const el = t.parentElement;
        if (!visible(el) || el.closest("svg")) continue;
        const s = getComputedStyle(el);
        const bg = backgroundOf(el);
        const fg = over(parse(s.color), bg);
        items.push({ text: t.data.trim().slice(0, 48), px: parseFloat(s.fontSize), weight: s.fontWeight, ratio: +ratio(fg, bg).toFixed(2), fg: hex(fg), bg: hex(bg) });
      }
    }
    return items;
  }

  // Non-text contrast of the logo shapes against what they sit on (SC 1.4.11 asks 3:1 for
  // graphics needed to understand content; a logo is exempt, so this is informational).
  function logoParts() {
    const out = [];
    for (const shape of document.querySelectorAll("main .logo svg [class]")) {
      if (!visible(shape)) continue;
      const s = getComputedStyle(shape);
      const bg = backgroundOf(shape.closest("svg").parentElement);
      const paint = s.fill !== "none" ? s.fill : s.stroke;
      const c = parse(paint);
      if (!c) continue;
      out.push({ part: shape.getAttribute("class"), paint: hex(c), against: hex(bg), ratio: +ratio(over(c, bg), bg).toFixed(2) });
    }
    return out;
  }

  function targets() {
    const els = [...document.querySelectorAll("main button, main a, main input[type=text], main textarea, main .seg span")].filter(visible);
    return els.map((el) => {
      const r = el.getBoundingClientRect();
      return { label: (el.textContent || el.id || el.tagName).trim().slice(0, 32), w: Math.round(r.width), h: Math.round(r.height) };
    }).sort((a, b) => Math.min(a.w, a.h) - Math.min(b.w, b.h));
  }

  window.__measure = ({ actionSel, rootSel = "main, .demo-note" } = {}) => {
    const text = textContrast(rootSel);
    const action = actionSel ? document.querySelector(actionSel) : null;
    const ar = action?.getBoundingClientRect();
    const mainText = document.querySelector("main")?.innerText || "";
    const byRatio = [...text].sort((a, b) => a.ratio - b.ratio);
    const bySize = [...text].sort((a, b) => a.px - b.px);
    return {
      theme: document.documentElement.dataset.theme,
      logo: document.documentElement.dataset.logo,
      viewport: `${innerWidth}x${innerHeight}`,
      rootFontPx: parseFloat(getComputedStyle(document.documentElement).fontSize),
      minTextPx: bySize[0]?.px,
      minTextSample: bySize[0]?.text,
      minContrast: byRatio[0]?.ratio,
      minContrastSample: byRatio[0],
      lowContrast: byRatio.filter((x) => x.ratio < 4.5),
      logoParts: logoParts(),
      smallestTarget: targets()[0],
      horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      pageHeight: document.documentElement.scrollHeight,
      actionSel,
      actionBottom: ar ? Math.round(ar.bottom + scrollY) : null,
      actionAboveFold: ar ? ar.bottom + scrollY <= innerHeight : null,
      saysSafe: /\bsafe\b/i.test(mainText),
      exclamations: (mainText.match(/!/g) || []).length,
      riskLabel: (/\b(High|Medium|Low) risk\b/.exec(mainText) || [null])[0],
    };
  };

  // Contrast of a focus outline against the background it is drawn over (the parent's).
  window.__focusRing = () => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const ringEl = el.matches(".seg input") ? el.nextElementSibling : el;
    const s = getComputedStyle(ringEl);
    const c = parse(s.outlineColor);
    const bg = backgroundOf(ringEl.parentElement);
    return {
      tag: el.tagName.toLowerCase(), id: el.id || null, text: (el.textContent || el.value || "").trim().slice(0, 40),
      outline: `${s.outlineStyle} ${s.outlineWidth}`, ratio: c && s.outlineStyle !== "none" ? +ratio(over(c, bg), bg).toFixed(2) : null,
      connected: el.isConnected, visible: visible(ringEl),
    };
  };
})();
