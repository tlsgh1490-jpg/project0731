import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const html = read('index.html');
const data = read('숙련자_노하우_DB.json');
const knowledge = read('src/knowledge.js').replaceAll('export ', '');
const app = read('src/app.js')
  .replace(/^import .*?;\r?\n/, '')
  .replace(/fetch\('\.\/숙련자_노하우_DB\.json'\)[\s\S]*?\}\);\s*$/, 'entries=OFFLINE_ENTRIES;render();');
const inline = `<script>const OFFLINE_ENTRIES=${data};</script><script>${knowledge}\n${app}</script>`;
mkdirSync(new URL('제출용_오프라인/', root), { recursive: true });
writeFileSync(new URL('제출용_오프라인/index.html', root), html.replace('<script type="module" src="src/app.js"></script>', inline));
writeFileSync(new URL('제출용_오프라인/styles.css', root), read('styles.css'));
