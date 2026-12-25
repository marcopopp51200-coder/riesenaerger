/* Baut aus der Spieldatei die Windows-App: Spiel und Bausteine zusammenlegen, Electron dazu, Symbol setzen. Danach macht makensis daraus das Setup.
   Läuft auf GitHub von allein (.github/workflows/app.yml). Von Hand: npm ci && node version.mjs && node bauen.mjs && makensis -V2 -DVER=1.5.1 setup.nsi */
import fs from 'fs';import path from 'path';import crypto from 'crypto';import {execFileSync} from 'child_process';import {fileURLToPath} from 'url';import * as RE from 'resedit';
const B=path.dirname(fileURLToPath(import.meta.url)),A=path.resolve(B,'..'),W=path.resolve(A,'..'),N=B+'/node_modules',Z=B+'/win/Riesenaerger',APP=Z+'/resources/app',S=APP+'/spiel';
const EV='45.8.2',ESHA='995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3';
/* 1. Electron laden und Prüfsumme vergleichen */
let zip=process.env.ELECTRON_ZIP||B+'/electron.zip';
if(!fs.existsSync(zip)){console.log('Lade Electron',EV);const r=await fetch(`https://github.com/electron/electron/releases/download/v${EV}/electron-v${EV}-win32-x64.zip`);if(!r.ok)throw Error('Electron lässt sich nicht laden: '+r.status);fs.writeFileSync(zip,Buffer.from(await r.arrayBuffer()))}
if(crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex')!==ESHA)throw Error('Die Prüfsumme von Electron stimmt nicht');
fs.rmSync(B+'/win',{recursive:true,force:true});fs.mkdirSync(Z,{recursive:true});execFileSync('unzip',['-q',zip,'-d',Z]);fs.renameSync(Z+'/electron.exe',Z+'/Riesenaerger.exe');fs.rmSync(Z+'/resources/default_app.asar',{force:true});fs.rmSync(Z+'/version',{force:true});
for(const f of fs.readdirSync(Z+'/locales'))if(!['de.pak','en-US.pak'].includes(f))fs.rmSync(Z+'/locales/'+f);
/* 2. Spiel: Adressen aus dem Internet gegen beigelegte Dateien tauschen */
fs.mkdirSync(S,{recursive:true});for(const f of['main.js','preload.js','package.json','update.json'])fs.copyFileSync(A+'/'+f,APP+'/'+f);
/* Die App holt ihre Updates von der Ablage, in der sie gebaut wurde */
if(process.env.GITHUB_REPOSITORY)fs.writeFileSync(APP+'/update.json',JSON.stringify({repo:process.env.GITHUB_REPOSITORY,zweig:process.env.GITHUB_REF_NAME||'main'}));
let h=fs.readFileSync(W+'/riesenaerger.html','utf8');
for(const [a,b] of [['https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js','./three.module.js'],['https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js','./peerjs.min.js'],['https://fonts.googleapis.com/css2?family=Titan+One&family=Fredoka:wght@500;600&display=swap','./schrift.css']]){if(h.split(a).length!==2)throw Error('In der Spieldatei fehlt '+a);h=h.replace(a,b)}
fs.writeFileSync(S+'/index.html',h);fs.writeFileSync(S+'/version.json',JSON.stringify({version:/SPIELV='([\d.]+)'/.exec(h)[1]}));
for(const f of['three.module.js','three.core.js'])fs.copyFileSync(N+'/three/build/'+f,S+'/'+f);fs.copyFileSync(N+'/peerjs/dist/peerjs.min.js',S+'/peerjs.min.js');fs.copyFileSync(A+'/bild.png',S+'/bild.png');
let css='';for(const [fam,k,w] of [['Titan One','titan-one',400],['Fredoka','fredoka',500],['Fredoka','fredoka',600]])for(const t of['latin','latin-ext']){const n=`${k}-${t}-${w}-normal.woff2`,q=`${N}/@fontsource/${k}/files/${n}`;if(!fs.existsSync(q))continue;fs.copyFileSync(q,S+'/'+n);
 css+=`@font-face{font-family:'${fam}';font-weight:${w};font-display:swap;src:url(./${n}) format('woff2');unicode-range:${t==='latin-ext'?'U+0100-02BA,U+1E00-1E9F,U+20A0-20C0':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212'}}\n`}
fs.writeFileSync(S+'/schrift.css',css);
fs.writeFileSync(APP+'/LIZENZEN.txt',['three','peerjs','@fontsource/titan-one','@fontsource/fredoka'].map(m=>`== ${m} ==\n\n${fs.readFileSync(`${N}/${m}/LICENSE`,'utf8').trim()}\n`).join('\n\n'));
/* 3. Symbol und Namen in die exe schreiben */
const p=Z+'/Riesenaerger.exe',exe=RE.NtExecutable.from(fs.readFileSync(p)),res=RE.NtExecutableResource.from(exe),ico=RE.Data.IconFile.from(fs.readFileSync(A+'/riese.ico')),g=RE.Resource.IconGroupEntry.fromEntries(res.entries)[0];
RE.Resource.IconGroupEntry.replaceIconsForResource(res.entries,g.id,g.lang,ico.icons.map(i=>i.data));
const v=RE.Resource.VersionInfo.fromEntries(res.entries)[0],l=v.getAllLanguagesForStringValues()[0],av=JSON.parse(fs.readFileSync(A+'/package.json','utf8')).version.split('.').map(Number);v.setFileVersion(...av,0,l.lang);v.setProductVersion(...av,0,l.lang);
v.setStringValues(l,{ProductName:'Riesenärger',FileDescription:'Riesenärger',CompanyName:'Riesenärger',InternalName:'Riesenaerger',OriginalFilename:'Riesenaerger.exe',LegalCopyright:''});v.outputToResourceEntries(res.entries);res.outputResource(exe);fs.writeFileSync(p,Buffer.from(exe.generate()));
const dateien=fs.readdirSync(Z,{recursive:true}).length;console.log('App zusammengelegt,',dateien,'Dateien, Updates von',JSON.parse(fs.readFileSync(APP+'/update.json','utf8')).repo);
