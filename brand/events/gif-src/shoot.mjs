import { createRequire } from 'module';
const require = createRequire('/Users/tonyalaribe/.nvm/versions/node/v25.2.1/lib/node_modules/');
const { chromium } = require('playwright');
const dir = new URL('.', import.meta.url).pathname;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['p-ui','p-api','p-perf','p-cli','f-issue','f-pr','f-routine','a-slack','a-wa:1','a-wa:2','a-wa:3','a-wa:4'];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 750, height: 500 }, deviceScaleFactor: 1.6 });
for (const id of ids) { const [k,n] = id.split(':'); await p.goto(`file://${dir}scenes.html?s=${k}${n?'&n='+n:''}`); await p.waitForTimeout(300); await p.screenshot({ path: `${dir}${k}${n?'-'+n:''}.png` }); }
await b.close();
