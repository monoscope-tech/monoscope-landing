// Compares each built translation with its English page: same heading anchors and identical <pre> code blocks.
import { glob } from 'glob';
import { readFileSync, existsSync } from 'fs';
const pub = '_quickstatic/public';
const ids = h => [...h.matchAll(/<section id="([^"]*)"/g)].map(m => m[1]);
const pres = h => [...h.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)].map(m => m[1]).join('\n----\n');
let bad = 0, n = 0;
for (const f of await glob(`${pub}/{es,pt,fr}/docs/**/index.html`)) {
  const en = f.replace(/^_quickstatic\/public\/(es|pt|fr)\//, `${pub}/`);
  if (!existsSync(en)) continue;
  n++;
  const [a, b] = [readFileSync(en, 'utf8'), readFileSync(f, 'utf8')];
  const problems = [];
  if (ids(a).join() !== ids(b).join()) problems.push(`anchors differ: ${ids(a).filter(x => !ids(b).includes(x)).slice(0, 3)}`);
  if (pres(a) !== pres(b)) problems.push('code blocks differ');
  if (problems.length) { bad++; console.log(f.replace(pub, ''), problems.join('; ')); }
}
console.log(`${n} translated docs pages checked, ${bad} with problems`);
