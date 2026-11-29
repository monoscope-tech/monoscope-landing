import { createRequire } from 'module';
const require = createRequire('/Users/tonyalaribe/.nvm/versions/node/v25.2.1/lib/node_modules/');
const { chromium } = require('playwright');
const dir = new URL('.', import.meta.url).pathname;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['u1b','u1a','u2b','u2a','perf','cli','issue','pr','routine','slack','wa:1','wa:2','wa:3','wa:4'];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 800, height: 500 }, deviceScaleFactor: 1.5 });
for (const id of ids) { const [k,n] = id.split(':'); await p.goto(`file://${dir}scenes.html?s=${k}${n?'&n='+n:''}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); await p.screenshot({ path: `${dir}${k}${n?'-'+n:''}.png` }); }
await b.close();
