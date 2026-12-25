/* Riesenärger als Windows-App: ein Fenster, das die Spieldateien zeigt.
   Beim Start fragt die App in update.json hinterlegte GitHub-Ablage nach einer neueren Spieldatei. Geladen wird sie erst auf Knopfdruck. */
const {app,BrowserWindow,protocol,ipcMain,shell,Menu,net}=require('electron'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const DA=path.join(__dirname,'spiel'),TYP={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.png':'image/png'},APPV=app.getVersion();
protocol.registerSchemesAsPrivileged([{scheme:'riese',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.setAppUserModelId('de.riesenaerger.spiel');

/* ── Spielversionen ── */
const json=p=>{try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch{return null}},U=()=>path.join(app.getPath('userData'),'update'),INFO=()=>path.join(U(),'info.json'),NEUD=()=>path.join(U(),'spiel.html');
const teile=v=>String(v||'0').split('.').map(n=>parseInt(n,10)||0),neuer=(a,b)=>{const x=teile(a),y=teile(b);for(let i=0;i<4;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false};
const QU=json(path.join(app.getPath('userData'),'update.json'))||json(path.join(__dirname,'update.json'))||{},REPO=/^[\w.-]+\/[\w.-]+$/.test(QU.repo||'')?QU.repo:'',BASIS=process.env.RIESEN_QUELLE||(REPO?`https://raw.githubusercontent.com/${REPO}/${/^[\w.\/-]+$/.test(QU.zweig||'')?QU.zweig:'main'}/`:'');
const SEITE=REPO?`https://github.com/${REPO}/releases`:'';
/* Die Spieldatei holt ihre Bausteine sonst aus dem Internet. Hier liegen sie bei, deshalb werden die Adressen ersetzt */
const TAUSCH=[['https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js','./three.module.js'],['https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js','./peerjs.min.js'],['https://fonts.googleapis.com/css2?family=Titan+One&family=Fredoka:wght@500;600&display=swap','./schrift.css']];
const umbauen=t=>{for(const [a,b] of TAUSCH)t=t.split(a).join(b);return/https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com)/.test(t)?null:t};
const eigen=json(path.join(DA,'version.json'))?.version||APPV;
/* Welche Fassung läuft? Eine geladene nur, wenn sie neuer ist, heil ist und schon einmal gestartet hat (oder noch höchstens zwei Versuche übrig sind) */
let laeuft=eigen;function spielDatei(start){const i=json(INFO());if(i&&neuer(i.version,eigen)&&fs.existsSync(NEUD())){const t=fs.readFileSync(NEUD());if(crypto.createHash('sha256').update(t).digest('hex')===i.fertig&&(i.ok||(i.versuche||0)<2)){if(start&&!i.ok){i.versuche=(i.versuche||0)+1;fs.writeFileSync(INFO(),JSON.stringify(i))}laeuft=i.version;return t}}laeuft=eigen;return fs.readFileSync(path.join(DA,'index.html'))}
async function hole(n,max,ms){const s=new AbortController(),t=setTimeout(()=>s.abort(),ms);try{const r=await net.fetch(BASIS+n+'?t='+Date.now(),{cache:'no-store',signal:s.signal});if(!r.ok)throw Error(r.status===404?'leer':'netz');const b=Buffer.from(await r.arrayBuffer());if(b.length>max)throw Error('gross');return b}finally{clearTimeout(t)}}
async function pruefe(){if(!BASIS)return{fehler:'keine'};let v;try{v=JSON.parse((await hole('version.json',2e4,6000)).toString('utf8').replace(/^\uFEFF/,''))}catch(e){return{fehler:e.message==='leer'?'leer':e instanceof SyntaxError?'kaputt':'netz'}}
 if(!/^\d+(\.\d+){1,3}$/.test(v?.version||'')||!/^[\w.-]+\.html$/.test(v.datei||'')||!/^[0-9a-f]{64}$/.test(v.sha256||''))return{fehler:'kaputt'};if(!neuer(v.version,laeuft))return{aktuell:laeuft};return{version:v.version,neu:(Array.isArray(v.neu)?v.neu:[]).slice(0,12).map(q=>String(q).slice(0,160)),app:neuer(v.app||'0',APPV)?String(v.app):'',v}}
async function lade(){const p=await pruefe();if(!p.version)return p;if(p.app)return{fehler:'app'};let b;try{b=await hole(p.v.datei,2e7,60000)}catch{return{fehler:'netz'}}if(crypto.createHash('sha256').update(b).digest('hex')!==p.v.sha256)return{fehler:'pruef'};const t=umbauen(b.toString('utf8'));if(!t||!/^\s*(<!doctype html|<html)/i.test(t))return{fehler:'app'};
 const f=Buffer.from(t,'utf8');fs.mkdirSync(U(),{recursive:true});fs.writeFileSync(NEUD()+'.tmp',f);fs.renameSync(NEUD()+'.tmp',NEUD());fs.writeFileSync(INFO(),JSON.stringify({version:p.version,fertig:crypto.createHash('sha256').update(f).digest('hex'),ok:0,versuche:0}));return{fertig:p.version}}

function fenster(){
 const w=new BrowserWindow({width:1360,height:820,minWidth:900,minHeight:560,backgroundColor:'#6fc7ea',title:'Riesenärger',icon:path.join(DA,'bild.png'),autoHideMenuBar:true,show:false,
  webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:false}});
 w.setMenu(null);w.once('ready-to-show',()=>{if(!process.env.RIESEN_KLEIN)w.maximize();w.show()});
 w.webContents.on('before-input-event',(e,i)=>{if(i.type!=='keyDown')return;if(i.key==='F11'||(i.alt&&i.key==='Enter')){w.setFullScreen(!w.isFullScreen());e.preventDefault()}else if(i.control&&['r','w','+','-','0'].includes(i.key.toLowerCase()))e.preventDefault()});
 /* Das Fenster zeigt nur das Spiel, Links gehen in den normalen Browser */
 w.webContents.setWindowOpenHandler(({url})=>{if(/^https:/.test(url))shell.openExternal(url);return{action:'deny'}});w.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('riese://'))e.preventDefault()});
 w.loadURL('riese://spiel/index.html');return w}
/* Beim zweiten Start geht ein zweites Fenster auf, praktisch zum Ausprobieren des Mehrspielers */
if(!app.requestSingleInstanceLock())app.quit();
else{app.on('second-instance',()=>fenster());
 app.whenReady().then(()=>{Menu.setApplicationMenu(null);protocol.handle('riese',r=>{const n=path.basename(decodeURIComponent(new URL(r.url).pathname))||'index.html',k={'content-type':TYP[path.extname(n)]||'application/octet-stream','cache-control':'no-store'};if(n==='index.html')return new Response(spielDatei(true),{headers:k});const p=path.join(DA,n);if(!fs.existsSync(p))return new Response('fehlt',{status:404});return new Response(fs.readFileSync(p),{headers:k})});
  const vomSpiel=e=>e.senderFrame?.url?.startsWith('riese://spiel/');
  ipcMain.on('vollbild',e=>{const w=BrowserWindow.fromWebContents(e.sender);w?.setFullScreen(!w.isFullScreen())});ipcMain.on('beenden',e=>BrowserWindow.fromWebContents(e.sender)?.close());
  /* Das Spiel meldet, dass es sauber gestartet ist */
  ipcMain.on('bereit',e=>{if(!vomSpiel(e))return;const i=json(INFO());if(i&&!i.ok&&i.version===laeuft){i.ok=1;fs.writeFileSync(INFO(),JSON.stringify(i))}});
  ipcMain.handle('version',()=>({app:APPV,spiel:laeuft,repo:REPO}));ipcMain.handle('pruefe',async e=>{if(!vomSpiel(e))return{fehler:'netz'};const p=await pruefe();delete p.v;return p});ipcMain.handle('lade',e=>vomSpiel(e)?lade():{fehler:'netz'});
  ipcMain.on('neustart',e=>{if(vomSpiel(e))BrowserWindow.fromWebContents(e.sender)?.webContents.reloadIgnoringCache()});ipcMain.on('seite',e=>{if(vomSpiel(e)&&SEITE)shell.openExternal(SEITE)});fenster()});
 app.on('window-all-closed',()=>app.quit())}
