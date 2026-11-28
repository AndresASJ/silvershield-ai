// In-page measurements for the app, adapted from docs/research/prototypes/refinement/measure.js.
// Inject with any browser driver (Playwright `addScriptTag({ path })`), then call
// window.__measure(). Used by the browser checks under docs/checks/.
//
// Limits: contrast composites semi-transparent backgrounds over their ancestors but ignores
// gradients, images, shadows and element opacity, so measure after transitions end. A text
// node over a disabled control (opacity) is reported at full opacity. It is not an axe run.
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

  // WCAG 2.2 SC 1.4.3: large text is at least 24 px, or at least 18.66 px and bold (700+).
  const isLarge = (px, weight) => px >= 24 || (px >= 18.66 && Number(weight) >= 700);

  function textContrast(rootSel) {
    const items = [];
    for (const root of document.querySelectorAll(rootSel)) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (t) => (t.data.trim() ? 1 : 2) });
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const el = t.parentElement;
        if (!visible(el) || el.closest("svg")) continue;
        const s = getComputedStyle(el);
        const bg = backgroundOf(el);
        const fg = over(parse(s.color), bg);
        const px = parseFloat(s.fontSize);
        const large = isLarge(px, s.fontWeight);
        const r = +ratio(fg, bg).toFixed(2);
        items.push({ text: t.data.trim().slice(0, 48), px, weight: s.fontWeight, large, need: large ? 3 : 4.5, ratio: r, pass: r >= (large ? 3 : 4.5), fg: hex(fg), bg: hex(bg) });
      }
    }
    return items;
  }

  // The logo's shapes against what they sit on. A logo is exempt from SC 1.4.11; informational.
  function logoParts() {
    const out = [];
    for (const shape of document.querySelectorAll(".logo svg [class]")) {
      if (!visible(shape)) continue;
      const s = getComputedStyle(shape);
      const bg = backgroundOf(shape.closest("svg").parentElement);
      const c = parse(s.fill !== "none" ? s.fill : s.stroke);
      if (!c) continue;
      out.push({ part: shape.getAttribute("class"), paint: hex(c), against: hex(bg), ratio: +ratio(over(c, bg), bg).toFixed(2) });
    }
    return out;
  }

  window.__contrast = (a, b) => +ratio(parse(a), parse(b)).toFixed(2);
  window.__hex = (c) => hex(parse(c));

  window.__measure = ({ rootSel = "main" } = {}) => {
    const text = textContrast(rootSel);
    const bySize = [...text].sort((a, b) => a.px - b.px);
    const byMargin = [...text].sort((a, b) => a.ratio - a.need - (b.ratio - b.need));
    const root = document.documentElement;
    return {
      dataTheme: root.dataset.theme ?? null,
      colorScheme: getComputedStyle(root).colorScheme,
      paper: hex(parse(getComputedStyle(document.body).backgroundColor)),
      viewport: `${innerWidth}x${innerHeight}`,
      rootFontPx: parseFloat(getComputedStyle(root).fontSize),
      textNodes: text.length,
      minTextPx: bySize[0]?.px,
      minTextSample: bySize[0]?.text,
      tightestContrast: byMargin[0],
      failingContrast: text.filter((x) => !x.pass),
      logoParts: logoParts(),
      horizontalOverflow: root.scrollWidth > root.clientWidth,
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
    };
  };
})();
