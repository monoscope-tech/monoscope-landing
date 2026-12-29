// Rewrites `{#id}` heading attributes whose id has characters Djot's #shorthand rejects into `{id="..."}`.
import { glob } from 'glob';
import { readFileSync, writeFileSync } from 'fs';
for (const f of await glob('docs/**/index.{es,pt,fr}.md')) {
  const s = readFileSync(f, 'utf8'), out = s.replace(/^\{#([^}\n]*[^\w\-:.}][^}\n]*)\}$/gm, (_, id) => `{id="${id}"}`);
  if (out !== s) { writeFileSync(f, out); console.log('fixed', f); }
}
