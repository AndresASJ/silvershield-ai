#!/bin/sh
# Compares maskForModel with the U7 spike's independent mask() on every fixture. No network.
# Run from the repo root: sh docs/checks/b4/mask-vs-spike.sh
set -e
d=$(mktemp -d)
sed -n '1,48p' docs/research/u7/contact-spike.mjs | sed 's#new URL("../../../", import.meta.url).pathname#process.cwd() + "/"#' > "$d/spike-mask.mjs"
echo 'export { mask };' >> "$d/spike-mask.mjs"
cat > "$d/cmp.ts" <<TS
import { maskForModel } from "$PWD/src/lib/contact-like.ts";
import { mask } from "$d/spike-mask.mjs";
import fx from "$PWD/fixtures/messages.json" with { type: "json" };
let diff = 0, changed = 0;
for (const f of fx.messages) {
  const a = maskForModel(f.message);
  if (a !== mask(f.message)) { diff++; console.log("DIFF", f.id); }
  if (a !== f.message) { changed++; console.log("masked", f.id); }
}
console.log(\`fixtures \${fx.messages.length}; masked \${changed}; differences from spike \${diff}\`);
TS
node "$d/cmp.ts"
