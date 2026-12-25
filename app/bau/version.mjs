/* Schreibt version.json passend zur Spieldatei. So reicht es, für ein Update nur riesenaerger.html hochzuladen. */
import fs from 'fs';import path from 'path';import crypto from 'crypto';import {fileURLToPath} from 'url';
const W=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),h=fs.readFileSync(W+'/riesenaerger.html'),t=h.toString('utf8');
const v=/SPIELV='(\d+(?:\.\d+){1,3})'/.exec(t)?.[1];if(!v)throw Error('In riesenaerger.html steht keine Versionsnummer. Ist das die richtige Datei?');
const p=W+'/version.json',alt=fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')):{},sha256=crypto.createHash('sha256').update(h).digest('hex');
let neu=alt.neu||[];const m=/<script type="application\/json" id="neues">([\s\S]*?)<\/script>/.exec(t);if(m)neu=JSON.parse(m[1]);
const o={version:v,app:alt.app||'1.3.0',datei:'riesenaerger.html',sha256,neu};
if(alt.version===v&&alt.sha256===sha256)console.log('version.json passt schon:',v);else{fs.writeFileSync(p,JSON.stringify(o,null,1)+'\n');console.log('version.json geschrieben:',v)}
if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,`version=${v}\n`);
fs.writeFileSync(path.dirname(fileURLToPath(import.meta.url))+'/notizen.md',`**Zum Spielen:** \`Riesenaerger-Setup.exe\` herunterladen und starten. Meldet Windows „Der Computer wurde durch Windows geschützt“, auf **Weitere Informationen** und dann auf **Trotzdem ausführen** klicken.\n\nWer die App schon hat, braucht das nicht: Im Startmenü erscheint der Knopf **Update laden**.\n${neu.length?'\n**Neu in '+v+'**\n'+neu.map(q=>'- '+q).join('\n')+'\n':''}`);
