import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const docs = join(root, 'docs');
const dist = join(root, 'dist');
if (!existsSync(join(dist,'index.html'))) throw new Error('Build the source into dist first.');
rmSync(docs,{recursive:true,force:true}); cpSync(dist,docs,{recursive:true});
const walk = path => readdirSync(path,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(path,entry.name)):[join(path,entry.name)]);
for(const path of walk(docs)){
  if (!/\.(html|css|js)$/.test(path)) continue;
  let content = readFileSync(path,'utf8');
  // Vite's deployed project originally expected root-relative assets.
  content=content.replace(/\/assets\//g,path.endsWith('.css')?'./':'./assets/');
  if (path===join(docs,'index.html')) {
    content=content.replace(/<\/head>/i,'<script src="./pages-demo-i18n-v1.js"></script></head>');
    content=content.replace(/<body([^>]*)>/i,'<body$1><aside data-i18n="demoBanner" aria-label="Demo mode" style="display:block;text-align:center;background:#172b43;color:white;font:600 14px/1.4 system-ui;padding:10px 16px;margin:0">Portfolio demonstration · Sample catalog · No real orders are sent</aside>');
  }
  writeFileSync(path,content);
}
cpSync(join(root,'scripts','demo-preview.js'),join(docs,'pages-demo-i18n-v1.js'));
writeFileSync(join(docs,'.nojekyll'),'');
console.log('GitHub Pages demo prepared in docs/');
