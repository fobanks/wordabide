// Records WordAbide's shared voice with the owner's own Google key, in the owner's browser.
// The key is read from WordAbide on this device (or typed here) and is sent only to Google.
if(window.top!==window.self){document.documentElement.style.display="none";throw new Error("This page cannot run inside another page")}
(()=>{"use strict";
const VOICE="en-GB-Chirp3-HD-Iapetus",RATE=0.9,CAP=950000,PACK=18e6,PAR=3;
const $=s=>document.querySelector(s),nf=n=>n.toLocaleString("en-GB");
const get=(k,d)=>{try{const v=localStorage.getItem("abide."+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const month=()=>new Date().toISOString().slice(0,7);
const used=()=>{const m=month(),u=get("gUse",{m:"",n:0}),o=get("gOthers",{});let t=u.m===m?+u.n||0:0;for(const k in o)if(o[k]&&o[k].m===m)t+=+o[k].n||0;return t};
const count=n=>{const m=month();let u=get("gUse",{m:"",n:0});if(u.m!==m)u={m,n:0};u.n=(+u.n||0)+n;localStorage.setItem("abide.gUse",JSON.stringify(u))};
const saved=get("gkey","");if(!saved)$("#keyBox").hidden=false;
const key=()=>saved||$("#key").value.trim();
let DB;const db=()=>DB||(DB=new Promise((res,rej)=>{const r=indexedDB.open("wa-record",1);r.onupgradeneeded=()=>r.result.createObjectStore("c");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
const tx=async(mode,f)=>{const d=await db();return new Promise((res,rej)=>{const t=d.transaction("c",mode),q=f(t.objectStore("c"));t.oncomplete=()=>res(q.result);t.onerror=t.onabort=()=>rej(t.error||new Error("storage is full"))})};
class Stop extends Error{}
let run=false,jobs=[],total=0,done=0,fails=[],startAt=0,startN=0,lock=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function ask(text){
  for(let n=0;;n++){
    if(!key())throw new Stop("Paste your Google key first.");
    if(used()+text.length>CAP)throw new Stop(`This month's limit of ${nf(CAP)} characters is reached, so recording stopped to keep it free. Open this page again next month to carry on.`);
    let r;try{r=await fetch("https://texttospeech.googleapis.com/v1/text:synthesize",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":key()},body:JSON.stringify({input:{text},voice:{languageCode:"en-GB",name:VOICE},audioConfig:{audioEncoding:"MP3",speakingRate:RATE}})})}
    catch(e){if(n>=6)throw new Stop("No connection to Google. Check the internet, then tap Carry on.");await sleep(2000*(n+1));continue}
    const d=await r.json().catch(()=>({}));
    if(r.ok&&d.audioContent){count(text.length);const s=atob(d.audioContent),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
    if((r.status===429||r.status>=500)&&n<8){await sleep(Math.min(60000,3000*2**n));continue}
    const m=d.error&&d.error.message||"error "+r.status;
    if(r.status===401||r.status===403||/api key/i.test(m)||r.status===429)throw new Stop("Google said: "+m);
    throw new Error(m)}}
// Some King James sentences are too long for Google in one go: then record it in two halves and join them.
async function make(text){try{return await ask(text)}catch(e){
  if(e instanceof Stop||text.length<120)throw e;
  const mid=text.length/2,cuts=[...text.matchAll(/[;:.?!,] /g)].map(m=>m.index+1).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid));if(!cuts.length)throw e;
  const a=await make(text.slice(0,cuts[0]).trim().replace(/[;:,]$/,".")),b=await make(text.slice(cuts[0]).trim()),u=new Uint8Array(a.length+b.length);u.set(a);u.set(b,a.length);return u}}
function show(msg){$("#bar").value=total?done/total:0;
  let t=`${nf(done)} of ${nf(total)} recordings done.`;
  if(run&&done-startN>30){const left=(total-done)*(Date.now()-startAt)/(done-startN)/60000;t+=` About ${left<1.5?"a minute":Math.round(left)+" minutes"} left.`}
  if(fails.length)t+=` ${fails.length} couldn't be made; tap the button to try them again.`;
  $("#stat").textContent=(msg?msg+" ":"")+t;$("#use").textContent=`Sent to Google this month, as counted by WordAbide: ${nf(used())} characters. Recording stops at ${nf(CAP)}.`;
  $("#go").textContent=run?"Pause":done>=total&&total?"All recorded":done?"Carry on":"Start recording";$("#go").disabled=!total||(done>=total&&!run)}
async function awake(){try{if(run&&navigator.wakeLock)lock=await navigator.wakeLock.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")awake()});
async function start(){
  if(run){run=false;show("Pausing…");return}
  if(!key()){show("Paste your Google key first.");return}
  run=true;fails=[];startAt=Date.now();startN=done;awake();try{navigator.storage&&navigator.storage.persist()}catch(e){}show();
  const have=new Set(await tx("readonly",s=>s.getAllKeys())),todo=jobs.filter(j=>!have.has(j[0]));let i=0,msg="";
  await Promise.all(Array.from({length:PAR},async()=>{while(run&&i<todo.length){const j=todo[i++];
    try{const u=await make(j[1]);await tx("readwrite",s=>s.put(u,j[0]));done++}
    catch(e){if(e instanceof Stop||/storage|quota/i.test(e.message)){msg=e.message;run=false}else fails.push(j[0]+": "+e.message)}
    show(msg)}}));
  run=false;try{lock&&lock.release()}catch(e){}lock=null;show(msg||(done>=total?"Finished!":fails.length?fails[0]+".":"Paused."));packs()}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return~c>>>0};
function zip(files){const out=[],dir=[];let at=0;for(const[name,u]of files){const n=new TextEncoder().encode(name),c=crc(u),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,0x5d9c,true);h.setUint32(14,c,true);h.setUint32(18,u.length,true);h.setUint32(22,u.length,true);h.setUint16(26,n.length,true);
    const d=new DataView(new ArrayBuffer(46));d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(14,0x5d9c,true);d.setUint32(16,c,true);d.setUint32(20,u.length,true);d.setUint32(24,u.length,true);d.setUint16(28,n.length,true);d.setUint32(42,at,true);
    out.push(h.buffer,n,u);dir.push(d.buffer,n);at+=30+n.length+u.length}
  const size=dir.reduce((a,x)=>a+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,at,true);
  return new Blob([...out,...dir,e.buffer],{type:"application/zip"})}
async function packs(){if(!total||done<total)return;const box=$("#packs");box.textContent="Preparing the files…";
  const sets=[[]];let size=0;for(const[k]of jobs){const u=await tx("readonly",s=>s.get(k));if(size+u.length>PACK){sets.push([]);size=0}sets[sets.length-1].push(k);size+=u.length+120}
  $("#saveNote").textContent=`Save all ${sets.length} files, one at a time, then send them to Claude in your WordAbide chat.`;box.textContent="";
  sets.forEach((ks,i)=>{const b=document.createElement("button");b.textContent=`Save file ${i+1} of ${sets.length}`;b.onclick=async()=>{b.disabled=true;const f=[];for(const k of ks)f.push([k+".mp3",await tx("readonly",s=>s.get(k))]);
    const a=document.createElement("a"),url=URL.createObjectURL(zip(f));a.href=url;a.download=`wordabide-iapetus-${i+1}-of-${sets.length}.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);b.disabled=false;b.textContent=`File ${i+1} saved (tap to save again)`};box.append(b)})}
$("#go").onclick=()=>start().catch(e=>{run=false;show(e.message)});
$("#try").onclick=async()=>{const m=$("#tryMsg"),b=$("#try");b.disabled=true;m.textContent="Asking Google…";
  try{const j=jobs.find(x=>x[0]==="18.23.1");let u=await tx("readonly",s=>s.get(j[0]));if(!u){u=await ask(j[1]);await tx("readwrite",s=>s.put(u,j[0]));done++}
    const a=new Audio(URL.createObjectURL(new Blob([u],{type:"audio/mpeg"})));await a.play();m.textContent="Playing";a.onended=()=>{m.textContent=""}}
  catch(e){m.textContent=e.message}b.disabled=false;show()};
(async()=>{const L=await(await fetch("list.json?v=1")).json();for(const[k,t,r]of L)jobs.push([k,t],[k+".r",r]);total=jobs.length;
  const have=new Set(await tx("readonly",s=>s.getAllKeys()));done=jobs.filter(j=>have.has(j[0])).length;show();packs()})().catch(e=>{$("#stat").textContent="Couldn't load: "+e.message});
})();
