// Lists translations whose English source changed since they were translated (frontmatter `sourceHash`
// vs `git hash-object` of the English file), and translations without a sourceHash. Exits 1 if any are stale.
import matter from 'gray-matter';
import { glob } from 'glob';
import { readFileSync } from 'fs';
import { execFileSync } from 'child_process';

const { languages = {}, default_language = 'en' } = matter(`---\n${readFileSync('quickstatic.yaml', 'utf-8')}\n---`).data;
const codes = Object.keys(languages).filter(l => l !== default_language);
const files = await glob(`**/*.{${codes.join(',')}}.md`, { ignore: ['node_modules/**', '_quickstatic/**'] });
const hash = f => execFileSync('git', ['hash-object', f], { encoding: 'utf-8' }).trim();

let stale = 0;
for (const file of files.sort()) {
  const source = file.replace(new RegExp(`\\.(${codes.join('|')})\\.md$`), '.md');
  const { sourceHash } = matter(readFileSync(file, 'utf-8')).data;
  if (!sourceHash) console.log(`untracked  ${file}`);
  else if (sourceHash !== hash(source)) { stale++; console.log(`stale      ${file}  (see git log -p ${source})`); }
}
console.log(`${files.length} translations, ${stale} stale`);
process.exit(stale ? 1 : 0);
