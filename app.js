if(window.top!==window.self){document.documentElement.style.display="none";throw new Error("WordAbide cannot run inside another page")}
{
const APP_VER="4.31",APP_DATE="2 Jan 2027";let APPREG=null;
const NAMES=["Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth","1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles","Ezra","Nehemiah","Esther","Job","Psalms","Proverbs","Ecclesiastes","Song of Songs","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi","Matthew","Mark","Luke","John","Acts","Romans","1 Corinthians","2 Corinthians","Galatians","Ephesians","Philippians","Colossians","1 Thessalonians","2 Thessalonians","1 Timothy","2 Timothy","Titus","Philemon","Hebrews","James","1 Peter","2 Peter","1 John","2 John","3 John","Jude","Revelation"];
const ALIAS={psalm:18,ps:18,song:21,"song of solomon":21,sos:21,jn:42,jhn:42,mt:39,mk:40,lk:41,phil:49,phm:56,philem:56,jas:58,rev:65,revelations:65,ezek:25,eze:25,judg:6,jdg:6,"1 cor":45,"2 cor":46};
const FEAT=["peace","fear","anxiety","worry","strength","comfort","healing","faith","trust","hope","love","forgiveness","grief","loneliness","depression","protection","provision","guidance","wisdom","patience","courage","joy","gratitude","rest","sleep","prayer","grace","mercy","salvation","victory","temptation","anger","marriage","family","children","work","money","success","new beginnings","holy spirit","spiritual warfare","perseverance","humility","encouragement","loss of a loved one","fear and anxiety"];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("abide."+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("abide."+k,JSON.stringify(v))}catch(e){}}};
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("show"),2200)};
const cache={};let B=null,TOP=null,XR=null;
/* ---------- licensed translations via API.Bible ---------- */
const APIV={msg:{abbr:"MSG",name:"The Message",audio:"live",match:/^the message/i,cite:"The Message, Copyright © 2018 by Eugene H. Peterson. Used by permission of NavPress. All rights reserved. Represented by Tyndale House Publishers.",url:"https://www.tyndale.com"},
  amp:{abbr:"AMP",name:"Amplified Bible",audio:"none",match:/^amplified bible$/i,cite:"Amplified® Bible, Copyright © 2015, The Lockman Foundation. All rights reserved.",url:"https://www.lockman.org"},
  nkjv:{abbr:"NKJV",name:"New King James Version",audio:"none",match:/^new king james/i,cite:"New King James Version®, Copyright © 1982, Thomas Nelson. All rights reserved.",url:"https://www.harpercollins.com"}};
const USFM="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
const isApi=v=>!!APIV[v];
const audioRule=()=>isApi(ver)?APIV[ver].audio:"full";
// PROXY: WordAbide's key keeper, which lets people without their own key read The Message, Amplified and NKJV.
const MONTH=30*864e5,APIROOT="https://rest.api.bible/v1",PROXY="https://wordabide-bible.fobanks.workers.dev/v1";
let apiKey=store.get("apikey",""),apiIds=store.get("apiIds",{}),apiCopy=store.get("apiCopy",{});
// API.Bible's usage count (FUMS), sent directly as their documentation describes, so none of their code runs inside WordAbide.
const FUMS={rid:()=>hexOf(crypto.getRandomValues(new Uint8Array(11))).slice(0,21),
  id(box,k){try{let v=box.getItem(k);if(!v||!/^[\w-]{8,64}$/.test(v)){v=FUMS.rid();box.setItem(k,v)}return v}catch(e){return FUMS.one||(FUMS.one=FUMS.rid())}},
  send(t,ts){return fetch(`https://fums.api.bible/f3?dId=${FUMS.id(localStorage,"fums.dId")}&sId=${FUMS.id(sessionStorage,"fums.sId")}${ts?"&ts="+ts:""}&t=${encodeURIComponent(t)}`,{mode:"no-cors"})},
  later(t){const q=store.get("fumsQ",[]);if(Array.isArray(q)&&q.length<500){q.push([t,Date.now()]);store.set("fumsQ",q)}},
  flush(){const q=store.get("fumsQ",[]);if(!Array.isArray(q)||!q.length)return;store.set("fumsQ",[]);q.forEach(x=>{if(Array.isArray(x)&&typeof x[0]==="string")FUMS.send(x[0],+x[1]||0).catch(()=>FUMS.later(x[0]))})}};
function trackView(tok){try{if(typeof tok!=="string"||!tok)return;if(!navigator.onLine)return FUMS.later(tok);FUMS.flush();FUMS.send(tok).catch(()=>FUMS.later(tok))}catch(e){}}
window.addEventListener("online",()=>FUMS.flush());
async function apiGet(path){
  if(!apiKey&&!PROXY)throw new Error("Add your API.Bible key in Playback settings first.");
  let r;try{r=apiKey?await fetch(APIROOT+path,{headers:{"api-key":apiKey}}):await fetch(PROXY+path)}catch(e){throw new Error("Couldn't reach API.Bible. Check your connection.")}
  if(r.status===401||r.status===403)throw new Error("API.Bible didn't accept the key or this translation ("+r.status+").");
  if(r.status===429)throw new Error("API.Bible's monthly limit has been reached.");
  if(!r.ok)throw new Error("API.Bible error "+r.status+".");
  return r.json();
}
async function apiBibleId(v){
  if(apiIds[v])return apiIds[v];
  const j=await apiGet("/bibles");const list=j.data||[];
  for(const k in APIV){const a=APIV[k].abbr;const m=list.find(b=>(b.abbreviation||"").toUpperCase()===a)||list.find(b=>(b.abbreviationLocal||"").toUpperCase()===a)||list.find(b=>APIV[k].match.test(b.name||""));if(m)apiIds[k]=m.id}
  store.set("apiIds",apiIds);
  if(!apiIds[v])throw new Error(APIV[v].name+" isn't enabled on your API.Bible app.");
  return apiIds[v];
}
async function apiCopyright(v){
  if(apiCopy[v]&&Date.now()-apiCopy[v].t<MONTH)return;
  try{const id=await apiBibleId(v);const j=await apiGet("/bibles/"+id);const c=String(j.data&&j.data.copyright||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();apiCopy[v]={t:Date.now(),c};store.set("apiCopy",apiCopy);renderCopyright()}catch(e){}
}
function renderCopyright(){
  $("#licCopy").innerHTML=Object.keys(APIV).map(k=>{const a=APIV[k];const extra=apiCopy[k]&&apiCopy[k].c&&apiCopy[k].c!==a.cite?` ${esc(apiCopy[k].c)}`:"";return `<p id="c-${k}">Scripture quotations marked (${a.abbr}) are taken from ${/^The /.test(a.name)?"":"the "}${esc(a.name)}. ${esc(a.cite)}${extra}</p>`}).join("");
}
function parseJsonContent(content){
  const out=[];let found=false;
  const walk=(n,vid)=>{if(Array.isArray(n)){n.forEach(x=>walk(x,vid));return}
    if(!n||typeof n!=="object")return;
    const id=(n.attrs&&n.attrs.verseId)||vid;
    if(typeof n.text==="string"&&id){const v=parseInt(String(id).split(".")[2],10);if(v){found=true;out[v-1]=(out[v-1]||"")+n.text}}
    if(n.items)walk(n.items,id)};
  walk(content,null);return found?out:null;
}
function parseText(t){const out=[];const re=/\[(\d+)(?:-\d+)?\]/g;let m,last=0,idx=0;while((m=re.exec(t))){if(last)out[last-1]=t.slice(idx,m.index);last=+m[1];idx=re.lastIndex}if(last)out[last-1]=t.slice(idx);return out}
const chapMem={};
function apiChapter(v,b,c){
  const key=`${v}|${b}|${c}`;if(chapMem[key])return chapMem[key];
  return chapMem[key]=(async()=>{
    let rec=await idbGet(key,"ch");
    if(!rec||Date.now()-rec.t>MONTH){
      const id=await apiBibleId(v);const q="include-notes=false&include-titles=false&include-chapter-numbers=false";
      const j=await apiGet(`/bibles/${id}/chapters/${USFM[b]}.${c}?content-type=json&include-verse-numbers=false&${q}`);
      let vs=parseJsonContent(j.data&&j.data.content),tok=j.meta&&j.meta.fumsToken;
      if(!vs){const k=await apiGet(`/bibles/${id}/chapters/${USFM[b]}.${c}?content-type=text&include-verse-numbers=true&${q}`);vs=parseText(String(k.data&&k.data.content||""));tok=(k.meta&&k.meta.fumsToken)||tok}
      rec={t:Date.now(),vs:Array.from(vs,x=>String(x||"").replace(/¶/g,"").replace(/\s+/g," ").trim()),tok};idbPut(key,rec,"ch");
    }
    trackView(rec.tok);return rec.vs;
  })().catch(e=>{delete chapMem[key];throw e});
}
async function ensureChapters(list){
  if(!isApi(ver))return;const v=ver;
  const need=[...new Set(list.map(([b,c])=>b+"."+c))].map(x=>x.split(".").map(Number)).filter(([b,c])=>B[b]&&B[b][c-1]&&!B[b][c-1].loaded);
  let i=0;const run=async()=>{while(i<need.length){const[b,c]=need[i++];const vs=await apiChapter(v,b,c);if(ver!==v)return;const arr=B[b][c-1];const n=Math.max(arr.length,vs.length);for(let k=0;k<n;k++)arr[k]=vs[k]||"";arr.loaded=true}};
  await Promise.all([run(),run(),run(),run()]);
}
const refChapters=refs=>{const ch=[];refs.forEach(r=>expand(r).forEach(([b,c])=>ch.push([b,c])));return ch};
const ensureRefs=refs=>ensureChapters(refChapters(refs));
const loadedRefs=refs=>!isApi(ver)||refChapters(refs).every(([b,c])=>B[b][c-1].loaded);
const loadingHTML='<p class="muted">Loading from API.Bible…</p>';
function apiErr(e,el){const m=e&&e.message||String(e);if(el)el.innerHTML=`<div class="empty">${esc(m)}</div>`;else toast(m)}
function citeHTML(){if(!isApi(ver))return "";const a=APIV[ver];return `<p class="cite">${a.abbr} · ${esc(a.cite)} <a href="#copyright">Full copyright</a> · Text via <a href="https://api.bible" target="_blank" rel="noopener">API.Bible</a></p>`}
document.addEventListener("copy",e=>{if(isApi(ver)){const sel=String(window.getSelection&&window.getSelection()||"");if(sel.trim()){e.preventDefault();toast("Copying is turned off for licensed translations")}}});
document.addEventListener("contextmenu",e=>{if(isApi(ver)&&e.target.closest("#verses,.res .t,#nowText"))e.preventDefault()});
let ver=store.get("ver","kjv");if(ver==="bsb"||ver==="webbe")ver="kjv";$("#ver").value=ver;

async function getJSON(name,label){
  if(cache[name])return cache[name];
  const r=await fetch("data/"+name+".json");if(!r.ok)throw new Error(r.status);
  const rd=r.body.getReader();let got=0,parts=[];
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;if(label)$("#verses").innerHTML=`<p class="muted">Loading ${esc(label)}… ${(got/1048576).toFixed(1)} MB</p>`}
  const txt=new TextDecoder().decode(await new Blob(parts).arrayBuffer());
  return cache[name]=JSON.parse(txt);
}
// refs: "b.c.v" or "b.c.v-b.c.v"
const P=s=>s.split(".").map(Number);
// Psalm titles: in this KJV text the title of a Psalm is joined to verse 1. PST gives, by chapter, how many
// characters of verse 1 are the title (taken from the \d markers of the eBible.org source).
const PST={"3":52,"4":52,"5":54,"6":67,"7":92,"8":53,"9":56,"11":40,"12":55,"13":40,"14":40,"15":17,"16":17,"17":18,"18":225,"19":40,"20":40,"21":40,"22":61,"23":17,"24":17,"25":17,"26":17,"27":17,"28":17,"29":17,"30":57,"31":40,"32":26,"34":102,"35":17,"36":64,"37":17,"38":42,"39":58,"40":40,"41":40,"42":54,"44":53,"45":87,"46":65,"47":53,"48":39,"49":53,"50":17,"51":115,"52":151,"53":63,"54":138,"55":61,"56":105,"57":89,"58":53,"59":109,"60":201,"61":53,"62":53,"63":57,"64":40,"65":49,"66":39,"67":51,"68":48,"69":56,"70":65,"72":20,"73":17,"74":17,"75":61,"76":60,"77":53,"78":17,"79":17,"80":62,"81":53,"82":17,"83":25,"84":66,"85":53,"86":18,"87":38,"88":115,"89":30,"90":33,"92":36,"98":8,"100":18,"101":17,"102":97,"103":17,"108":25,"109":40,"110":17,"120":18,"121":18,"122":27,"123":18,"124":27,"125":18,"126":18,"127":30,"128":18,"129":18,"130":18,"131":27,"132":18,"133":27,"134":18,"138":17,"139":40,"140":40,"141":17,"142":51,"143":17,"144":17,"145":24};
function psSplit(b,c,v,t){if(ver!=="kjv"||b!==18||v!==1||!t)return null;const n=PST[c];return n&&t.length>n+1?[t.slice(0,n),t.slice(n).trim()]:null}
// Verse text without the Psalm title, unless titles are to be read aloud.
const noTitle=(b,c,v,t)=>{const x=psSplit(b,c,v,t);return x&&opt.pst!=="1"?x[1]:t};
// Part of one verse: "b.c.v~first~last~ver", counting words in the translation it was chosen in.
const PART_RE=/~(\d{1,3})~(\d{1,3})~([a-z]{2,6})$/;
const baseRef=r=>String(r).replace(PART_RE,"");
const partOf=r=>{const m=PART_RE.exec(r);return m?{a:+m[1],z:+m[2],v:m[3]}:null};
const vWords=t=>String(t||"").trim().split(/\s+/).filter(Boolean);
// The words of a part, or the whole verse when the part was chosen in another translation.
function partText(t,part){if(!part||part.v!==ver||!t)return t;const w=vWords(t);const a=Math.max(1,Math.min(part.a,w.length)),z=Math.max(a,Math.min(part.z,w.length));return w.slice(a-1,z).join(" ")}
function expand(ref){
  if(cfTok(ref))return[];
  const [a,b]=baseRef(ref).split("-");const s=P(a),e=b?P(b):s;const out=[];
  let [bk,c,v]=s;
  for(let guard=0;guard<2000;guard++){
    if(B[bk]&&B[bk][c-1]&&B[bk][c-1][v-1]!=null)out.push([bk,c,v]);
    if(bk===e[0]&&c===e[1]&&v===e[2])break;
    v++;if(!B[bk]||!B[bk][c-1]||v>B[bk][c-1].length){v=1;c++;if(!B[bk]||c>B[bk].length){c=1;bk++;if(bk>65)break}}
  }
  return out;
}
function label(ref){
  if(cfTok(ref)){const c=cfOfTok(ref);return c?c.n:"Confession"}
  const part=partOf(ref);ref=baseRef(ref);
  const [a,b]=ref.split("-");const s=P(a);let t=`${NAMES[s[0]]} ${s[1]}:${s[2]}`;
  if(b){const e=P(b);t+=e[0]!==s[0]?` – ${NAMES[e[0]]} ${e[1]}:${e[2]}`:e[1]!==s[1]?`–${e[1]}:${e[2]}`:`–${e[2]}`}
  if(part){let w=[];try{if(part.v===ver)w=vWords(B[s[0]][s[1]-1][s[2]-1]).slice(part.a-1,part.z)}catch(e){}
    t+=w.length?` · “${w.length>8?w.slice(0,4).join(" ")+" … "+w.slice(-3).join(" "):w.join(" ")}”`:` (part, ${part.v.toUpperCase()})`}
  return t;
}
const textOf=ref=>{const part=partOf(ref);return expand(ref).map(([b,c,v])=>part?partText(B[b][c-1][v-1],part):(psSplit(b,c,v,B[b][c-1][v-1])||[,B[b][c-1][v-1]])[1]).join(" ")};
function parseRef(q){
  q=q.trim().toLowerCase().replace(/\s+/g," ");
  const m=q.match(/^([1-3]?\s?[a-z][a-z .]*?)\s*(\d+)?(?::(\d+))?(?:\s*[-–]\s*(?:(\d+):)?(\d+))?$/);if(!m)return null;
  let nm=m[1].replace(/\.$/,"").replace(/^([1-3])(\S)/,"$1 $2").trim();
  let bi=ALIAS[nm];
  if(bi==null)bi=NAMES.findIndex(n=>n.toLowerCase()===nm);
  if(bi<0)bi=NAMES.findIndex(n=>n.toLowerCase().startsWith(nm));
  if(bi<0||!B[bi])return null;
  const c=+(m[2]||1);if(!B[bi][c-1])return null;
  if(!m[3])return `${bi}.${c}.1-${bi}.${c}.${B[bi][c-1].length}`;
  const v=+m[3];const ec=m[4]?+m[4]:c;const ev=m[5]?+m[5]:v;
  return v===ev&&ec===c?`${bi}.${c}.${v}`:`${bi}.${c}.${v}-${bi}.${ec}.${ev}`;
}

/* ---------- player ---------- */
// ---- Android app: when WordAbide runs inside its Android app, the phone's own speech engine is used through
// window.WordAbideNative. It keeps reading with the screen off or another app open, which a web page can't.
const NATIVE=(()=>{try{return !!(window.WordAbideNative&&window.WordAbideNative.available())}catch(e){return false}})();
const NCB={};let NID=0;
class NUtter{constructor(t){this.text=t;this.rate=1;this.pitch=1;this.lang="en-GB";this.voice=null}}
const NS={live:{},cur:null,_v:null,onvoiceschanged:null,
  get speaking(){return !!this.cur},get pending(){return false},
  getVoices(){if(!this._v||!this._v.length){try{this._v=JSON.parse(WordAbideNative.voices()).map(v=>{const m=String(v.name).match(/-x-([a-z0-9]+)-(local|network)$/i);return{name:v.name,lang:v.lang,localService:!v.network,label:m?"Voice "+m[1].toUpperCase():/language$/i.test(v.name)?"Standard voice":v.name}})}catch(e){this._v=[]}}return this._v},
  speak(u){const id="u"+(++NID);this.live[id]=u;this.cur=id;try{WordAbideNative.speak(id,u.text,String(u.rate),String(u.pitch),u.voice?u.voice.name:"")}catch(e){delete this.live[id];this.cur=null;setTimeout(()=>u.onerror&&u.onerror({error:"synthesis-failed"}),0)}},
  cancel(){this.cur=null;this.live={};try{WordAbideNative.stopSpeech()}catch(e){}}};
const Utter=NATIVE?NUtter:window.SpeechSynthesisUtterance;
function nativeLater(cb,ms){const id="t"+(++NID);NCB[id]=cb;WordAbideNative.later(id,Math.round(ms));return id}
window.WordAbideNativeEvent=(type,data)=>{try{
  if(type==="later"){const f=NCB[data];delete NCB[data];if(f)f();return}
  if(type.startsWith("tts-")){const u=NS.live[data];if(!u)return;
    if(type==="tts-start"){u.onstart&&u.onstart();return}
    delete NS.live[data];if(NS.cur===data)NS.cur=null;
    if(type==="tts-end")u.onend&&u.onend({});else u.onerror&&u.onerror({error:type==="tts-stop"?"interrupted":"synthesis-failed"});return}
  if(type==="heard-part"){if(MEM.on&&$("#mmLive")){MEM.said=data;$("#mmLive").textContent="“"+data+"”"}return}
  if(type==="heard"){if(MEM.fin)MEM.fin(data||MEM.said,data?null:"none");return}
  if(type==="heard-err"){if(MEM.fin)MEM.fin(MEM.said,data);return}
  if(type==="car-done"){carPull();return}
  if(type==="voices-ready"){NS._v=null;if(typeof loadVoices==="function")loadVoices();return}
  if(type==="focus"){if(data==="gain")carryOn();else if(playing&&opt.focus!=="off")interrupted();return}
  if(type==="ctrl"){if(data==="pause"){if(playing||INT.on)stop()}else if(data==="play"){if(!playing)play()}else if(data==="next")$("#nextBtn").click();else if(data==="prev")$("#prevBtn").click();return}
}catch(e){console.warn(e)}};
let NTITLE="WordAbide";
const S=NATIVE?NS:window.speechSynthesis;
const opt=store.get("opt",{rep:"3",gap:"5",loop:"1",rate:"0.85",sleep:"0",say:"1",voice:""});
const AIV=[["bf_emma","Emma · British, female"],["bf_isabella","Isabella · British, female"],["bm_george","George · British, male"],["bm_fable","Fable · British, male"],["af_heart","Heart · American, female"],["af_bella","Bella · American, female"],["am_michael","Michael · American, male"],["am_fenrir","Fenrir · American, male"]];
opt.focus=opt.focus||"pause";
if(opt.pst==null)opt.pst="0";
const om={focus:"#oFocus",gap:"#oGap",loop:"#oLoop",rate:"#oRate",sleep:"#oSleep",say:"#oSay",pst:"#oPst"};
for(const k in om){$(om[k]).value=opt[k];$(om[k]).onchange=e=>{opt[k]=e.target.value;store.set("opt",opt);if(k==="sleep")armSleep();if(k==="focus"){if(opt.focus==="off")keepStop();else if(playing)keepStart()}}}
let voices=[];
const REG={GB:"United Kingdom",US:"United States",AU:"Australia",IN:"India",NG:"Nigeria",IE:"Ireland",ZA:"South Africa",CA:"Canada",NZ:"New Zealand",GH:"Ghana",KE:"Kenya",SG:"Singapore",PH:"Philippines",JM:"Jamaica"};
function region(l){l=l.replace("_","-");const c=(l.split("-")[1]||"").toUpperCase();if(/^en/i.test(l))return "English – "+(REG[c]||c||"other");try{return new Intl.DisplayNames(["en-GB"],{type:"language"}).of(l)}catch(e){return l}}
function loadVoices(){
  if(!S)return;const all=S.getVoices();
  voices=all.filter(v=>opt.langs==="all"||/^en/i.test(v.lang));
  const groups={};voices.forEach(v=>(groups[region(v.lang)]=groups[region(v.lang)]||[]).push(v));
  const order=Object.keys(groups).sort((a,b)=>(b.includes("United Kingdom")-a.includes("United Kingdom"))||(b.includes("Nigeria")-a.includes("Nigeria"))||a.localeCompare(b));
  if(opt.eng==="ai"){renderAIVoices();return}if(opt.eng==="cloud"){Promise.resolve().then(()=>renderCloudVoices());return}if(opt.eng==="ng"){Promise.resolve().then(()=>azVoices());return}if(opt.eng==="wa"){Promise.resolve().then(()=>svVoices());return}
  const nice=v=>v.label?v.label+(v.localService?"":" · online"):v.name.replace(/^(Google|Microsoft|Samsung)\s*/i,"").replace(/\s*\(.*\)$/,"")+(v.localService?"":" · online");
  $("#oVoice").innerHTML="<option value=''>Phone default</option>"+order.map(g=>`<optgroup label="${esc(g)}">${groups[g].map(v=>`<option value="${esc(v.name)}">${esc(nice(v))}</option>`).join("")}</optgroup>`).join("");
  if(opt.voice&&voices.some(v=>v.name===opt.voice))$("#oVoice").value=opt.voice;
  $("#vNote").textContent=(voices.length?`${voices.length} voice${voices.length>1?"s":""} found on this phone. `:"No voices reported yet. ")+"On Samsung phones, set Settings → General management → Text-to-speech → Preferred engine to Google, because Samsung's own voices aren't available to apps like this. Then tap the gear beside it → Install voice data to add accents. Voices marked online need a connection. Android stops phone voices when you leave the app; if natural voices are downloaded, one carries on in the background.";
}
if(S){loadVoices();if(!NATIVE)S.onvoiceschanged=loadVoices;let tries=0;const iv=setInterval(()=>{loadVoices();if(++tries>10||voices.length)clearInterval(iv)},500)}
$("#oVoice").onchange=e=>{if(opt.eng==="ai")opt.aiv=e.target.value;else if(opt.eng==="cloud")opt.gv=e.target.value;else if(opt.eng==="ng")opt.av=e.target.value;else if(opt.eng==="wa")opt.sv=e.target.value;else opt.voice=e.target.value;store.set("opt",opt)};
/* ---------- natural voices (Kokoro, runs on the phone) ---------- */
opt.eng=opt.eng==="rec"?"cloud":(opt.eng||"phone");opt.by=opt.by||"verse";
// Prayers and stories play straight through once; everything else follows the Repeat line.
let playMode=null,collView=false;
const eff=k=>playMode?playMode[k]:opt[k];
function showMode(){$("#oBy").value=eff("by");$("#oRep").value=eff("rep")}
showMode();
for(const k of["by","rep"])$(k==="by"?"#oBy":"#oRep").onchange=e=>{if(playMode){opt.by=playMode.by;opt.rep=playMode.rep;playMode=null}opt[k]=e.target.value;store.set("opt",opt);showMode();showNow()};opt.aiv=opt.aiv||"bf_emma";Promise.resolve().then(()=>{svOption();$("#oEng").value=opt.eng});$("#oEng").value=opt.eng;
const AI={have:false,ready:false,loading:null,worker:null,cache:new Map(),jobs:[],pend:{},busy:null,id:0};
const BASE=location.href.replace(/[#?].*$/,"").replace(/[^/]*$/,"");
const MODEL_CHARS=92361116,WASM_SIZE=21596019,VOICES_CHARS=5570694;
let ctx=null,src=null;
function ensureCtx(){try{if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)(),ctx.addEventListener("statechange",()=>{const x=ctx.state;if(INT.on&&INT.ctx==="interrupted"&&x==="running")setTimeout(keepBack,300);INT.ctx=x});if(ctx.state!=="running")ctx.resume()}catch(e){}}
function renderAIVoices(){
  $("#oVoice").innerHTML=AIV.map(([id,n])=>`<option value="${id}">${esc(n)}</option>`).join("");$("#oVoice").value=opt.aiv;
  $("#vNote").textContent="Natural voices are generated on your phone, so they work offline once downloaded. Emma and Heart sound the most natural. The first reading of each verse can take a few seconds; repeats play instantly.";
}
function engUI(){try{nrNote();const t=$("#eNew");if(t)t.hidden=!SV.list.length||store.get("waTried",false)}catch(e){}
  const ai=opt.eng==="ai",ng=opt.eng==="ng",wa=opt.eng==="wa",cl=opt.eng==="cloud";$("#aBox").style.display=ng?"":"none";
  $("#gBox").style.display=cl?"":"none";$("#aiBox").style.display=ai?"":"none";$("#lblPitch").style.display=ai||cl||ng||wa?"none":"";$("#lblLangs").style.display=ai||cl||ng||wa?"none":"";
  if(cl){renderCloudVoices();gStatus()}
  else if(ng){azVoices();azStatus()}
  else if(wa)svVoices();
  else if(ai){renderAIVoices();if(AI.ready)aiStatus("Natural voices ready.");else if(!AI.loading)aiStatus(AI.have?"Natural voices are on this phone. Starting…":"Natural voices need a one-time download of about 115 MB. Use Wi-Fi if you can.")}else loadVoices();
  $("#aiGet").style.display=ai&&!AI.ready&&!AI.loading?"":"none";$("#bgBox").style.display=ai&&AI.ready?"":"none";
}
function aiStatus(m){$("#aiStat").textContent=m}
$("#oEng").onchange=async e=>{opt.eng=e.target.value;store.set("opt",opt);if(opt.eng==="wa")store.set("waTried",true);stop();engUI();if(opt.eng==="narr"){await nrIndex();store.set("narrTried",true);nrNote()}
  if((opt.eng==="ai"||isHD()||opt.eng==="narr")&&!AI.ready&&!AI.loading&&(AI.have||await idbGet("kokoro-q8"))){AI.have=true;loadAI()}};
function nrNote(){const el=$("#nrNote");if(!el)return;el.style.display=opt.eng==="narr"?"":"none";if(opt.eng!=="narr")return;
  const n=NR.ix?Object.keys(NR.ix.s).length:0;el.innerHTML=`Michael Armenta reads the King James Bible (LibriVox, public domain). It plays online; download books for offline in <a href="#" id="nrOff">Saved › Offline</a>.${n&&n<127?" Some books are still being added.":""} Other translations, Play part and books not yet available use the natural voice if it is on this phone, otherwise the phone voice.`;
  const a=$("#nrOff");if(a)a.onclick=ev=>{ev.preventDefault();savedView="off";store.set("savedView","off");tab("lists");renderLists()}}
// ---- Google HD voices (Chirp 3 HD). KJV only: each verse is fetched once, then kept on this phone. ----
const CL={key:store.get("gkey",""),voices:null,jobs:[],active:0,use:store.get("gUse",{m:"",n:0}),warnAt:0};
opt.gv=opt.gv||"en-GB-Chirp3-HD-Charon";
// Confessions are your own words, so any voice may read them whichever translation is open.
const CFP={on:false};
const useG=()=>opt.eng==="cloud"&&!!CL.key&&(ver==="kjv"||CFP.on);
// ---- Nigerian English voices (Microsoft Azure Speech), with your own key. KJV only, and each verse is kept on this device, like Google HD. ----
const isHD=()=>opt.eng==="cloud"||opt.eng==="ng"||opt.eng==="wa";
const AZV=[["en-NG-AbeoNeural","Abeo · Nigerian, male"],["en-NG-EzinneNeural","Ezinne · Nigerian, female"]],AZR=["uksouth","westeurope","northeurope","eastus","southafricanorth"],AZCAP=480000;
const AZ={key:store.get("azKey",""),use:store.get("azUse",{m:"",n:0}),others:store.get("azOthers",{}),sent:[],told:0,wait:null};
const azReg=()=>{const x=store.get("azReg","uksouth");return AZR.includes(x)?x:"uksouth"};
const azVoice=()=>AZV.some(v=>v[0]===opt.av)?opt.av:AZV[0][0];
const useAz=()=>opt.eng==="ng"&&!!AZ.key&&(ver==="kjv"||CFP.on);
const useSv=()=>opt.eng==="wa"&&ver==="kjv"&&!!B&&!CFP.on;
const useCloud=()=>useG()||useAz()||useSv();
// ---- HD voices from WordAbide's own voice server: no key needed. KJV only; each verse is asked for by number and kept on this device. ----
const SV={url:"https://wordabide-voice.fobanks.workers.dev",list:store.get("svList",[]),at:0,map:null,ref:new Map(),told:0};
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&store.get("svUrlTest",""))SV.url=store.get("svUrlTest","");
const svClean=l=>(Array.isArray(l)?l:[]).filter(x=>Array.isArray(x)&&/^[a-z]{2,20}$/.test(x[0])&&typeof x[1]==="string").map(x=>[x[0],x[1].slice(0,60)]).slice(0,20);SV.list=svClean(SV.list);
const svVoice=()=>SV.list.some(v=>v[0]===opt.sv)?opt.sv:SV.list.length?SV.list[0][0]:"iapetus";
const svLabel=()=>{const x=SV.list.find(v=>v[0]===svVoice());return x?x[1].split(" · ")[0]:"HD"};
const svRate=()=>["0.7","0.85","1","1.15"].includes(String(opt.rate))?String(opt.rate):"0.85";
// The voice type appears only once the server says it has voices to offer.
function svOption(){const sel=$("#oEng"),had=sel.querySelector('option[value="wa"]'),want=SV.list.length>0||opt.eng==="wa";if(want&&!had){const o=document.createElement("option");o.value="wa";o.textContent="HD voices, no key needed · New";$("#oEngTop").prepend(o)}else if(!want&&had)had.remove();const t=$("#eNew");if(t)t.hidden=!SV.list.length||store.get("waTried",false)}
async function svCheck(){if(Date.now()-SV.at<6e5||!navigator.onLine)return;SV.at=Date.now();try{const r=await fetch(SV.url+"/ready");if(!r.ok)return;const j=await r.json();SV.list=svClean(j.voices);store.set("svList",SV.list);svOption();if(opt.eng==="wa")svVoices()}catch(e){}}
function svVoices(){const sel=$("#oVoice");sel.innerHTML=SV.list.map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join("")||"<option value=''>Not available just now</option>";sel.value=SV.list.length?svVoice():"";
  $("#vNote").textContent="Very natural computer voices for the KJV, shared by everyone who uses WordAbide. A verse needs the internet the first time; after that it's kept on this device and works offline. New verses are added up to a monthly limit; if one isn't available yet, the human narrator or your phone's voice reads it."+(ver!=="kjv"?` You're reading the ${ver.toUpperCase()}, so the ${AI.ready?"natural":"phone"} voice reads it instead.`:"")}
// Which recording holds these words? Verses are found by their text, references by their wording.
function svIndex(){if(SV.map)return SV.map;const m=new Map();B.forEach((bk,b)=>bk.forEach((ch,c)=>ch.forEach((t,v)=>{const x=psSplit(b,c+1,v+1,t),p=b+"."+(c+1)+"."+(v+1);m.set(sayable(x?x[1]:t),p);if(x)m.set(sayable(t),p)})));return SV.map=m}
const svBooks=new Map(NAMES.map((n,b)=>[n.replace(/^Psalms$/,"Psalm").replace(/^1 /,"First ").replace(/^2 /,"Second ").replace(/^3 /,"Third "),b]));
function svRef(t){const m=t.match(/^([A-Za-z ]+) (\d+), verses? (\d+)(?: to (\d+)|, to chapter (\d+), verse (\d+))?\.$/);if(!m||!svBooks.has(m[1]))return "";const b=svBooks.get(m[1]);return `r${b}.${m[2]}.${m[3]}`+(m[4]?`-${m[2]}.${m[4]}`:m[5]?`-${m[5]}.${m[6]}`:"")}
const svPath=t=>svIndex().get(t)||svRef(t);
function svSplit(t){if(svIndex().has(t))return[t];const m=t.match(/^(.+? \d+, verses? \d+[^.]*\.) (.+)$/s);return m?[m[1],m[2]]:[t]}
async function svFetch(j){const p=svPath(j.text);if(!p){const e=new Error("only whole KJV verses can be read by this voice");e.quiet=true;throw e}
  for(let n=0;;n++){let r;try{r=await fetch(`${SV.url}/v1/${j.voice}/${j.svr}/${p}.mp3${j.pri<2?"?saved=1":""}`)}catch(e){throw new Error(navigator.onLine?"the voice server didn't answer":"no internet for verses not yet saved")}
    if(r.ok){const u=new Uint8Array(await r.arrayBuffer());if(!u.length)throw new Error("no sound came back");return u}
    const d=await r.json().catch(()=>({}));if(d.error==="busy"&&n<2){await new Promise(x=>setTimeout(x,1500*(n+1)));continue}
    const e=new Error(d.error==="limit"?"this month's new verses are used up":d.error==="not made yet"?"not recorded yet":d.error==="busy"||d.error==="slow"?"it's busy just now":"the voice server didn't answer");e.code=d.error||"";throw e}}
const hdName=()=>opt.eng==="wa"?svLabel()+"'s voice":opt.eng==="ng"?"Nigerian voice":"Google voice";
const hdKey=t=>opt.eng==="wa"?"w|"+svVoice()+"|"+svRate()+"|"+t:opt.eng==="ng"?"m|"+azVoice()+"|"+opt.rate+"|"+t:"g|"+opt.gv+"|"+opt.rate+"|"+t;
const azCap=()=>{const c=+store.get("azCap",AZCAP);return c>0?c:Infinity};
const azTotal=()=>{const m=gMonth();let t=AZ.use.m===m?+AZ.use.n||0:0;for(const k in AZ.others){const o=AZ.others[k];if(o&&o.m===m)t+=+o.n||0}return t};
const azSsml=(text,rate)=>`<prosody rate="${(+rate||1).toFixed(2)}">${esc(text)}</prosody>`; // Microsoft counts this wrapper too
async function azAsk(key,reg,voice,rate,text){const r=await fetch(`https://${reg}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:"POST",headers:{"Ocp-Apim-Subscription-Key":key,"Content-Type":"application/ssml+xml","X-Microsoft-OutputFormat":"audio-24khz-48kbitrate-mono-mp3"},body:`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-NG"><voice name="${voice}">${azSsml(text,rate)}</voice></speak>`});
  if(!r.ok){const e=new Error(r.status===401||r.status===403?"the key wasn't accepted, or the month's free allowance is used up":r.status===429?"too many requests just now":"error "+r.status);e.status=r.status;throw e}
  const u=new Uint8Array(await r.arrayBuffer());if(!u.length)throw new Error("no sound came back");azCount(azSsml(text,rate).length);return u}
function azCount(n){const m=gMonth();if(AZ.use.m!==m)AZ.use={m,n:0};AZ.use.n=(+AZ.use.n||0)+n;store.set("azUse",AZ.use);azStatus()}
async function azFetch(j){if(azTotal()+azSsml(j.text,j.rate).length>azCap()){if(!AZ.told){AZ.told=1;toast(`Nigerian voice paused: this month's limit of ${azCap().toLocaleString("en-GB")} characters is reached. Verses already saved still play; others use another voice until next month.`)}throw new Error("monthly limit reached")}
  for(let n=0;;n++){try{return await azAsk(AZ.key,azReg(),j.voice,j.rate,j.text)}catch(e){if(e.status!==429||n>=3)throw e;await new Promise(r=>setTimeout(r,4000*(n+1)))}}}
// The free plan allows 20 requests a minute: returns how long to wait before the next one.
function azGate(){const t=Date.now();AZ.sent=AZ.sent.filter(x=>t-x<61000);return AZ.sent.length<19?0:61000-(t-AZ.sent[0])}
function azVoices(){const sel=$("#oVoice");sel.innerHTML=AZV.map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join("");sel.value=azVoice();
  $("#vNote").textContent="Nigerian English voices from Microsoft. The first time a verse is read it needs the internet; after that it's kept on this phone, so repeats are instant, free and work offline."}
function azStatus(){const el=$("#aStat");if(!el)return;const syn=store.get("azSync",false),n=azTotal(),cap=azCap();
  $("#aSync").checked=syn;$("#aSyncRow").style.display=AZ.key||syn?"":"none";$("#aDel").style.display=AZ.key?"":"none";$("#aKey").placeholder=AZ.key?"Key saved (paste a new one to replace it)":"Paste your Microsoft Speech key";$("#aReg").value=azReg();$("#aCap").value=String(store.get("azCap",AZCAP));
  el.textContent=AZ.key?`Sent to Microsoft this month${syOn()?" from all your signed-in devices":" from this device"}: ${n.toLocaleString("en-GB")} characters${cap<Infinity?` of your ${cap.toLocaleString("en-GB")} limit`:""} (the free plan gives 500,000 a month).${cap<Infinity&&n>=cap?" Limit reached: the Nigerian voices are paused until next month.":""}`+(ver!=="kjv"?` You're reading the ${ver.toUpperCase()}, which can't be sent to Microsoft, so the ${AI.ready?"natural":"phone"} voice reads it instead.`:""):"Add your Microsoft Speech key to use these voices."}
const gMonth=()=>new Date().toISOString().slice(0,7);
function gCount(n){const m=gMonth();if(CL.use.m!==m)CL.use={m,n:0};CL.use.n+=n;store.set("gUse",CL.use);gStatus()}
// Monthly limit on Google characters, counted across all your signed-in devices (each device's count syncs).
if(!store.get("devId",""))store.set("devId",Math.random().toString(36).slice(2,10)+Date.now().toString(36));
CL.dev=store.get("devId","");CL.others=store.get("gOthers",{});
function syOn(){try{return!!SY.token}catch(e){return false}}
// The limit can wait until a date (for example the end of Google's free trial, when usage comes out of the trial credit).
const gCapFrom=()=>{const d=store.get("gCapFrom","");return /^\d{4}-\d{2}-\d{2}$/.test(d)?d:""};
const gCapWaiting=()=>{const d=gCapFrom();return !!d&&new Date().toISOString().slice(0,10)<d};
const gCap=()=>{const c=+store.get("gCap",950000);return c>0&&!gCapWaiting()?c:Infinity};
const gTotal=()=>{const m=gMonth();let t=CL.use.m===m?CL.use.n:0;for(const k in CL.others){const o=CL.others[k];if(o&&o.m===m)t+=+o.n||0}return t};
function gStatus(){const el=$("#gStat");if(!el)return;if($("#gSync")){$("#gSync").checked=store.get("gsync",false);$("#gSyncRow").style.display=CL.key||store.get("gsync",false)?"":"none"}$("#gDel").style.display=CL.key?"":"none";$("#gKey").placeholder=CL.key?"Key saved (paste a new one to replace it)":"Paste your Google Cloud API key";
  const n=gTotal(),cap=gCap();if($("#gCap"))$("#gCap").value=String(store.get("gCap",950000));if($("#gCapFrom"))$("#gCapFrom").value=gCapFrom();
  const waitTxt=gCapWaiting()&&+store.get("gCap",950000)>0?` No limit until ${new Date(gCapFrom()+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}; after that, ${(+store.get("gCap",950000)).toLocaleString("en-GB")} a month.`:"";
  el.textContent=CL.key?`Sent to Google this month${syOn()?" from all your signed-in devices":" from this device"}: ${n.toLocaleString("en-GB")} characters${cap<Infinity?` of your ${cap.toLocaleString("en-GB")} limit`:""} (the first 1,000,000 a month are free).${waitTxt}${cap<Infinity&&n>=cap?" Limit reached: Google voice is paused until next month.":""}`+(ver!=="kjv"?` You're reading the ${ver.toUpperCase()}, which can't be sent to Google, so the ${AI.ready?"natural":"phone"} voice reads it instead.`:""):"Add your Google Cloud API key to use these voices."}
function gLabel(v){const nm=v.name.split("-").pop(),loc=v.name.startsWith("en-GB")?"British":v.name.startsWith("en-US")?"American":v.name.slice(0,5),g=(v.ssmlGender||"").toLowerCase();return`${nm} · ${loc}${g&&g!=="ssml_voice_gender_unspecified"?", "+g:""}`}
async function gVoices(key){const out=[];for(const lc of["en-GB","en-US"]){const r=await fetch(`https://texttospeech.googleapis.com/v1/voices?languageCode=${lc}`,{headers:{"X-Goog-Api-Key":key}});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error&&j.error.message||("error "+r.status));(j.voices||[]).filter(v=>/Chirp3-HD/.test(v.name)&&v.name.startsWith(lc)).forEach(v=>out.push(v))}
  return out.sort((a,b)=>a.name.localeCompare(b.name))}
async function renderCloudVoices(){const sel=$("#oVoice");
  const fill=()=>{const L=CL.voices||[{name:opt.gv}];sel.innerHTML=L.map(v=>`<option value="${esc(v.name)}">${esc(gLabel(v))}</option>`).join("");sel.value=opt.gv;if(sel.value!==opt.gv&&L.length){opt.gv=L[0].name;store.set("opt",opt);sel.value=opt.gv}};
  $("#vNote").textContent="Google HD voices sound the most human. The first time a verse is read it needs the internet; after that it's kept on this phone, so repeats are instant, free and work offline.";
  fill();if(CL.voices||!CL.key)return;
  try{CL.voices=await gVoices(CL.key);if(opt.eng==="cloud")fill()}catch(e){$("#gStat").textContent="Google said: "+e.message}}
async function gFetch(j){
  if(gTotal()+j.text.length>gCap()){if(!CL.capTold){CL.capTold=1;toast(`Google voice paused: this month's limit of ${gCap().toLocaleString("en-GB")} characters is reached. Verses already saved still play; others use another voice until next month.`)}throw new Error("monthly limit reached")}
  const r=await fetch("https://texttospeech.googleapis.com/v1/text:synthesize",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":CL.key},body:JSON.stringify({input:{text:j.text},voice:{languageCode:j.voice.slice(0,5),name:j.voice},audioConfig:{audioEncoding:"MP3",speakingRate:j.rate}})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error&&d.error.message||("error "+r.status));
  gCount(j.text.length);const s=atob(d.audioContent||"");const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function decodeMp3(u){ensureCtx();return await ctx.decodeAudioData(u.slice().buffer)}
function gPump(){while(CL.active<3&&CL.jobs.length){CL.jobs.sort((a,b)=>b.pri-a.pri);if(CL.jobs[0].az){const w=azGate();if(w>0){if(!AZ.wait)AZ.wait=setTimeout(()=>{AZ.wait=null;gPump()},w+50);const g=CL.jobs.findIndex(x=>!x.az);if(g<0)return;CL.jobs.unshift(CL.jobs.splice(g,1)[0])}else AZ.sent.push(Date.now())}const j=CL.jobs.shift();CL.active++;
  (j.svr?svFetch(j):j.az?azFetch(j):gFetch(j)).then(async mp3=>{idbPut(j.key,{mp3},"a");j.res(await decodeMp3(mp3))}).catch(e=>j.rej(e)).finally(()=>{CL.active--;gPump()})}}
function cloudGen(text,pri=1){
  const key=hdKey(text),az=opt.eng==="ng";let p=AI.cache.get(key);
  if(p){if(p.job&&p.job.pri<pri)p.job.pri=pri;return p}
  const job={text,key,pri,az,voice:az?azVoice():opt.eng==="wa"?svVoice():opt.gv,svr:opt.eng==="wa"?svRate():"",rate:+opt.rate};p=new Promise((res,rej)=>{job.res=res;job.rej=rej});p.job=job;
  p.then(()=>{p.done=true;p.job=null},()=>{AI.cache.delete(key)});AI.cache.set(key,p);
  if(AI.cache.size>300)for(const[k,v]of AI.cache){if(v.done){AI.cache.delete(k);if(AI.cache.size<=250)break}}
  idbGet(key,"a").then(async a=>{if(a&&a.mp3){try{job.res(await decodeMp3(a.mp3));return}catch(e){}}CL.jobs.push(job);gPump()});
  return p}
$("#gSave").onclick=async()=>{const v=$("#gKey").value.trim();if(!v){toast("Paste your key first");return}
  $("#gStat").textContent="Checking the key with Google…";
  try{const vs=await gVoices(v);if(!vs.length)throw new Error("no Chirp 3 HD voices were offered for this key");CL.key=v;CL.voices=vs;store.set("gkey",v);$("#gKey").value="";renderCloudVoices();gStatus();toast("Google key saved")}
  catch(e){$("#gStat").textContent="That key didn't work. Google said: "+e.message}};
$("#aSave").onclick=async()=>{const v=$("#aKey").value.trim(),reg=$("#aReg").value;if(!v){toast("Paste your key first");return}if(!/^[\w-]{20,200}$/.test(v)){$("#aStat").textContent="That doesn't look like a Microsoft Speech key. Copy KEY 1 from your Speech resource.";return}
  $("#aStat").textContent="Checking the key with Microsoft…";
  try{await azAsk(v,reg,azVoice(),1,"Amen.");AZ.key=v;AZ.told=0;store.set("azKey",v);store.set("azReg",reg);$("#aKey").value="";azStatus();toast("Microsoft key saved");syLater(500)}
  catch(e){$("#aStat").textContent="That key didn't work: "+(e.status?e.message+(e.status===401||e.status===403?". Check that the region matches your Speech resource.":""):navigator.onLine?"Microsoft couldn't be reached":"no internet")}};
$("#aReg").onchange=e=>{if(AZ.key&&!$("#aKey").value.trim()){store.set("azReg",e.target.value);azStatus();syLater(500)}};
$("#aDel").onclick=()=>{if(!confirm(store.get("azSync",false)?"Remove your Microsoft key from this device and your other synced devices? Verses already read stay saved.":"Remove your Microsoft key from this device? Verses already read stay saved."))return;AZ.key="";store.set("azKey","");azStatus()};
$("#aCap").onchange=e=>{store.set("azCap",+e.target.value);AZ.told=0;azStatus()};
$("#aSync").onchange=e=>{if(e.target.checked&&!SY.token){e.target.checked=false;toast("Sign in to your WordAbide account first (Settings › Account)");return}
  store.set("azSync",e.target.checked);toast(e.target.checked?"Your Microsoft key will sync to your other devices":"Stopped syncing the Microsoft key. Each device keeps the key it has.");azStatus();syLater(500)};
$("#gDel").onclick=()=>{if(!confirm(store.get("gsync",false)?"Remove your Google key from this device and your other synced devices? Verses already read stay saved.":"Remove your Google key from this device? Verses already read stay saved."))return;CL.key="";CL.voices=null;store.set("gkey","");gStatus();renderCloudVoices()};
// Optional: share the key with your other devices through your account (end-to-end encrypted).
$("#gCapFrom").onchange=e=>{const v=e.target.value;store.set("gCapFrom",/^\d{4}-\d{2}-\d{2}$/.test(v)?v:"");CL.capTold=0;gStatus();toast(gCapFrom()?"The limit starts on "+new Date(gCapFrom()+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):"The limit applies from now")};
$("#gCap").onchange=e=>{store.set("gCap",+e.target.value);CL.capTold=0;gStatus();toast(+e.target.value?"Google voice limit set to "+(+e.target.value).toLocaleString("en-GB")+" characters a month":"No limit: Google may charge beyond the free 1,000,000")};
$("#gSync").onchange=e=>{if(e.target.checked&&!SY.token){e.target.checked=false;toast("Sign in to your WordAbide account first (Settings › Account)");return}
  store.set("gsync",e.target.checked);toast(e.target.checked?"Your Google key will sync to your other devices":"Stopped syncing the Google key. Each device keeps the key it has.");gStatus();syLater(500)};
window.__q=(r,m)=>setQueue(r,true,m);
// The Bible Experience recording was removed in 1.8: free the space it used on the phone.
async function idbClear(st){try{const d=await idb();await new Promise(r=>{const t=d.transaction(st,"readwrite");t.objectStore(st).clear();t.oncomplete=r;t.onerror=r})}catch(e){}}
if(!store.get("recGone",false)){(async()=>{try{await idbClear("aud");await idbClear("vt");const d=await idb();await new Promise(r=>{const t=d.transaction("f","readwrite"),os=t.objectStore("f");const c=os.openCursor();c.onsuccess=()=>{const cur=c.result;if(!cur)return;if(/^asr/.test(String(cur.key)))cur.delete();cur.continue()};t.oncomplete=r;t.onerror=r})}catch(e){}
  ["recMap","recApprox","recMiss","vtHave","vtOk"].forEach(k=>{try{localStorage.removeItem("abide."+k)}catch(e){}});store.set("recGone",true)})()}
$("#aiGet").onclick=()=>{ensureCtx();loadAI()};
function apiStatus(){$("#apiStat").textContent=apiKey?"Key saved on this device. "+Object.keys(APIV).map(k=>APIV[k].abbr+(apiIds[k]?" ✓":"")).join(" · "):PROXY?"No key needed: The Message, Amplified and NKJV come through WordAbide. You can still add your own key.":"No key saved yet."}
$("#apiSave").onclick=async()=>{const k=$("#apiKeyIn").value.trim();if(!k){toast("Paste your key first");return}
  apiKey=k;store.set("apikey",k);apiIds={};store.set("apiIds",{});$("#apiKeyIn").value="";$("#apiStat").textContent="Checking your key…";
  try{await apiBibleId("msg").catch(()=>{});await apiBibleId("amp").catch(()=>{});await apiBibleId("nkjv");apiStatus();toast("Key works. Choose a licensed translation at the top.")}
  catch(e){apiStatus();$("#apiStat").textContent+=" "+e.message}};
$("#apiDel").onclick=()=>{apiKey="";apiIds={};store.set("apikey","");store.set("apiIds",{});apiStatus();if(isApi(ver))loadVersion("kjv");toast("Key removed from this device")};
$("#bgAll").onclick=()=>{const refs=[];COLL.forEach(g=>g.items.forEach(([,r])=>{const x=parseRef(r);if(x)refs.push(x)}));try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  prepareRefs(refs,true,0,"#bgStat");$("#bgAll").style.display="none";toast("Preparing in the background while WordAbide is open")};
let IDBP=null;
function idb(){if(IDBP)return IDBP;IDBP=new Promise((res,rej)=>{try{const r=indexedDB.open("abide-ai",6);r.onupgradeneeded=()=>{const d=r.result;for(const n of["f","a","ch","aud","vt","mv"])if(!d.objectStoreNames.contains(n))d.createObjectStore(n)};r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();IDBP=null};d.onclose=()=>{IDBP=null};res(d)};r.onerror=()=>rej(r.error)}catch(e){rej(e)}});IDBP.catch(()=>{IDBP=null});return IDBP}
async function idbGet(k,st="f"){try{const d=await idb();return await new Promise(r=>{const q=d.transaction(st).objectStore(st).get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(undefined)})}catch(e){return undefined}}
async function idbKeys(st="f"){try{const d=await idb();return await new Promise(r=>{const q=d.transaction(st).objectStore(st).getAllKeys();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])})}catch(e){return[]}}
async function idbPut(k,v,st="f"){try{const d=await idb();await new Promise(r=>{const t=d.transaction(st,"readwrite");t.objectStore(st).put(v,k);t.oncomplete=r;t.onerror=r;t.onabort=r})}catch(e){}}
function b64(s){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
async function fetchB64Parts(urls,onp){const out=[];let got=0;for(const u of urls){const b=await fetchBytes([u],g=>onp(got+g));got+=b.size;out.push(b64(await b.text()))}return new Blob(out)}
async function fetchBytes(urls,onp){const parts=[];let got=0;for(const u of urls){const r=await fetch(u);if(!r.ok)throw new Error("download failed ("+r.status+")");const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onp(got)}}return new Blob(parts)}
// Downloads (once) everything the natural voice needs into IndexedDB, so it also starts offline. onp(percent, bytes needed).
async function aiFiles(onp=()=>{}){
  let wasm=await idbGet("ort-wasm-1.22"),model=await idbGet("kokoro-q8"),vo=await idbGet("kokoro-voices");
  const need=(wasm?0:WASM_SIZE)+(model?0:MODEL_CHARS)+(vo?0:VOICES_CHARS);let base=0;
  const prog=got=>onp(need?Math.min(99,Math.round((base+got)/need*100)):100,need);
  if(!wasm){wasm=await fetchBytes([BASE+"kk/ort/ort-wasm-simd-threaded.jsep.wasm"],prog);base+=WASM_SIZE;await idbPut("ort-wasm-1.22",wasm)}
  if(!vo){const t=await fetchBytes([BASE+"kk/voices.json"],prog);base+=VOICES_CHARS;vo=JSON.parse(await t.text());await idbPut("kokoro-voices",vo)}
  if(!model){model=await fetchBytes([BASE+"kk/kokoro/onnx/model_quantized.onnx"],prog);await idbPut("kokoro-q8",model)}
  // The small engine files are saved alongside the model so natural voices also start offline.
  let eng=await idbGet("engine-v1");
  if(!eng){const get=async f=>{const r=await fetch(BASE+"kk/"+f);if(!r.ok)throw new Error("download failed ("+r.status+")");return r.text()};
    eng={worker:await get("aiworker.js"),kokoro:await get("kokoro.web.js"),mjs:await get("ort/ort-wasm-simd-threaded.jsep.mjs"),cfg:await get("kokoro/config.json"),tok:await get("kokoro/tokenizer.json"),tokcfg:await get("kokoro/tokenizer_config.json")};
    await idbPut("engine-v1",eng)}
  onp(100,0);return{wasm,model,vo,eng}}
function loadAI(){
  if(AI.loading)return AI.loading;
  AI.loading=(async()=>{
    $("#aiGet").style.display="none";
    const{wasm,model,vo,eng}=await aiFiles((pct,need)=>aiStatus(`Downloading natural voices… ${pct}% of ${Math.round(need/1048576)} MB`));
    aiStatus("Starting natural voices…");
    const w=new Worker(URL.createObjectURL(new Blob([eng.worker],{type:"text/javascript"})),{type:"module"});AI.worker=w;
    await new Promise((res,rej)=>{
      w.onmessage=e=>{const m=e.data;
        if(m.type==="ready")return res();
        const j=AI.pend[m.id];delete AI.pend[m.id];AI.busy=null;
        if(m.type==="audio"&&j){try{ensureCtx();const buf=ctx.createBuffer(1,m.audio.length,m.sr);buf.copyToChannel(m.audio,0);if(j.save)saveClip(j.key,m.audio,m.sr);j.res(buf)}catch(err){j.rej(err)}}
        else if(m.type==="error"){if(j)j.rej(new Error(m.msg));else return rej(new Error(m.msg))}
        pump();
      };
      w.onerror=e=>rej(new Error(e.message||"worker failed"));
      Promise.all([model.arrayBuffer(),wasm.arrayBuffer()]).then(([mb,wb])=>w.postMessage({type:"init",base:BASE,model:mb,wasm:wb,voices:vo,voice:opt.aiv,eng},[mb,wb]));
    });
    AI.ready=true;AI.have=true;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}aiStatus("Natural voices ready. They now work offline on this phone.");engUI();pump();
  })().catch(e=>{AI.loading=null;AI.have=false;AI.jobs.splice(0).forEach(j=>j.rej(new Error("natural voices failed to start")));aiStatus("Couldn't load natural voices ("+(e&&e.message||e)+"). Phone voices will be used for now.");$("#aiGet").style.display="";$("#aiGet").textContent="Try again"});
  return AI.loading;
}
// Jobs needed right now (pri 2) go ahead of verses being prepared in advance (pri 1).
// Priorities: 3 = verse being read now, 2 = rest of what's playing, 1 = list on screen, 0 = background.
// Every voice clip made is kept on the phone, so anything heard or prepared once plays instantly afterwards.
function toBuf(a){ensureCtx();const f=new Float32Array(a.pcm.length);for(let i=0;i<f.length;i++)f[i]=a.pcm[i]/32767;const b=ctx.createBuffer(1,f.length,a.sr);b.copyToChannel(f,0);return b}
function saveClip(key,f,sr){const pcm=new Int16Array(f.length);for(let i=0;i<f.length;i++){const v=Math.max(-1,Math.min(1,f[i]));pcm[i]=v*32767}idbPut(key,{sr,pcm},"a")}
function aiGen(text,pri=1){
  if(useCloud())return cloudGen(text,pri);
  const key=opt.aiv+"|"+opt.rate+"|"+text;let p=AI.cache.get(key);
  if(p){if(p.job&&p.job.pri<pri){p.job.pri=pri;pump()}return p}
  const job={text,key,voice:opt.aiv,speed:+opt.rate,pri,save:audioRule()==="full"||CFP.on};
  p=new Promise((res,rej)=>{job.res=res;job.rej=rej});p.job=job;
  p.then(()=>{p.done=true;p.job=null},()=>{AI.cache.delete(key)});
  AI.cache.set(key,p);
  if(AI.cache.size>300)for(const[k,v]of AI.cache){if(v.done){AI.cache.delete(k);if(AI.cache.size<=250)break}}
  (job.save?idbGet(key,"a"):Promise.resolve()).then(a=>{if(a&&a.pcm){try{job.res(toBuf(a));return}catch(e){}}AI.jobs.push(job);pump()});
  return p;
}
function pump(){if(AI.busy||!AI.jobs.length||!AI.worker||!AI.ready)return;AI.jobs.sort((a,b)=>b.pri-a.pri);const j=AI.jobs.shift();AI.busy=j;const id=++AI.id;AI.pend[id]=j;AI.worker.postMessage({type:"gen",id,text:j.text,voice:j.voice,speed:j.speed})}
// The exact words that will be spoken for each verse of a passage.
function refTexts(ref,story){const ps=expand(ref),part=partOf(ref);return ps.map(([b,c,v],i)=>{let t=part?partText(B[b][c-1][v-1],part):noTitle(b,c,v,B[b][c-1][v-1]);if(opt.say==="1"){if(story)t=(i===0?spokenRef(ref)+" ":"")+t;else t=`${spokenBook(b)} ${c}, verse ${v}. `+t}return sayable(t)})}
function prepareRefs(refs,story,pri,statSel){
  if(!aiWarm()||audioRule()!=="full")return;
  if(useCloud()&&pri<2)return; // only fetch from Google what is actually being played
  if(pri===1)AI.jobs.forEach(j=>{if(j.pri===1)j.pri=0});
  const verses=[];refs.forEach(r=>refTexts(r,story).forEach(t=>verses.push(Promise.all(aiChunks(t).map(c=>aiGen(c,pri))))));
  verses.forEach(p=>p.catch(()=>{}));
  if(!statSel)return;let done=0;const tot=verses.length;
  const show=()=>{const el=$(statSel);if(!el)return;el.textContent=done>=tot?"Natural voice ready — plays instantly.":`Preparing the natural voice: ${done} of ${tot} verses ready. You can press Play now.`};
  show();verses.forEach(p=>p.then(()=>{done++;show()},()=>{}));
}
const silences={};
function silence(sec){ensureCtx();return silences[sec]||(silences[sec]=ctx.createBuffer(1,Math.max(1,Math.round(24000*sec)),24000))}
function playBuf(buf,my){return new Promise(res=>{if(my!==token||!ctx)return res();const s=ctx.createBufferSource();s.buffer=buf;s.connect(ctx.destination);s.onended=()=>{if(src===s)src=null;res()};src=s;s.start()})}
function stopBuf(){if(src){try{src.onended=null;src.stop()}catch(e){}src=null}}
// Android stops phone voices when you leave the app, so a natural voice takes over in the background (BGV).
const BGV={on:false,missed:false,told:store.get("bgvTold",false)};
const aiOn=()=>((opt.eng==="ai"||isHD()||opt.eng==="narr"||BGV.on)&&(AI.ready||AI.have)||useCloud())&&ctx;
async function aiSpeak(text,done){
  const my=++token;SV.nr=-1;const list=aiChunks(text);
  try{
    const ps=list.map(t=>aiGen(t,3));
    for(const p of ps){
      if(my!==token)return;
      if(!p.done)$("#nowMeta").textContent="Preparing the natural voice…";
      const buf=await p;if(my!==token)return;showNow();
      await playBuf(buf,my);
    }
    if(my===token)done();
  }catch(e){if(my!==token)return;console.warn(e);
    if(useSv()){const f=playing?flat[pos]:null;try{if(f&&!f.part&&!mvFor(f)){await nrIndex();if(my!==token)return;const x=nrFor(f);if(x&&(navigator.onLine||NR.have.has(String(x[0])))){if(Date.now()-SV.told>3e5){SV.told=Date.now();toast(`The human narrator is reading: ${e.message}`)}SV.nr=pos;showNow();nrPlay.sv=1;return nrPlay(x,text,done)}}}catch(z){}if(my!==token)return}
    if(useCloud()){if(Date.now()-CL.warnAt>60000){CL.warnAt=Date.now();toast(hdName()+" unavailable ("+(navigator.onLine?e.message:"no internet")+"), so the phone voice is reading")}}else toast("Natural voice had a problem, so the phone voice is reading");phoneSpeak(text,done)}
}
function pauseFor(sec,cb){
  const my=token;
  if(sec>0&&aiOn()&&ctx.state==="running")playBuf(silence(sec),my).then(()=>{if(my===token&&playing)cb()});
  else if(NATIVE){timer=null;nativeLater(()=>{if(my===token&&playing)cb()},sec*1000)}
  else timer=setTimeout(cb,sec*1000);
}
const spokenBook=b=>NAMES[b].replace(/^Psalms$/,"Psalm").replace(/^1 /,"First ").replace(/^2 /,"Second ").replace(/^3 /,"Third ");
// "Luke 15, verses 8 to 10." for a passage; "Luke 15, verse 8." for one verse.
function spokenRef(ref){const ps=expand(ref);if(!ps.length)return "";const a=ps[0],z=ps[ps.length-1],bk=spokenBook(a[0]);
  if(ps.length===1)return `${bk} ${a[1]}, verse ${a[2]}.`;
  if(a[0]!==z[0])return `${bk} ${a[1]}, verse ${a[2]}, to ${spokenBook(z[0])} ${z[1]}, verse ${z[2]}.`;
  if(a[1]!==z[1])return `${bk} ${a[1]}, verse ${a[2]}, to chapter ${z[1]}, verse ${z[2]}.`;
  return `${bk} ${a[1]}, verses ${a[2]} to ${z[2]}.`}
function verseSpeech(f,withRef,byP){if(f.cf)return f.x;let t=f.part?partText(B[f.b][f.c-1][f.v-1],f.part):noTitle(f.b,f.c,f.v,B[f.b][f.c-1][f.v-1]);if(withRef&&opt.say==="1")t=(byP?spokenRef(queue[f.qi]):`${spokenBook(f.b)} ${f.c}, verse ${f.v}.`)+" "+t;return t}
function textAt(i,r){const f=flat[i];if(!f)return "";const byP=eff("by")==="passage";return sayable(verseSpeech(f,byP?r===0&&f.first:r===0,byP))}
const aiWarm=()=>(opt.eng==="ai"||isHD()||BGV.on)&&(AI.ready||AI.have)||useCloud();
function prefetchNext(){if(!aiWarm())return;const byP=eff("by")==="passage";if(!byP&&eff("rep")!=="1"&&flat[pos])aiChunks(textAt(pos,1)).forEach(c=>aiGen(c,2));for(let k=1;k<=Math.min(4,flat.length-1);k++){const i=(pos+k)%flat.length;if(flat[i])aiChunks(textAt(i,byP?rep:0)).forEach(c=>aiGen(c,2))}}
// Prepare the opening words of a passage before Play is pressed.
function warmRef(ref,story){if(!aiWarm()||!ref||audioRule()!=="full")return;const ps=expand(ref);if(!ps.length)return;const[b,c,v]=ps[0];const pt0=partOf(ref);let t=pt0?partText(B[b][c-1][v-1],pt0):noTitle(b,c,v,B[b][c-1][v-1]);
  if(opt.say==="1")t=((story||opt.by==="passage")?spokenRef(ref):`${spokenBook(b)} ${c}, verse ${v}.`)+" "+t;aiChunks(sayable(t)).slice(0,3).forEach(aiGen)}
// Shorter first pieces so the natural voice can start sooner.
function aiChunks(text){if(useSv())return svSplit(text);if(useCloud())return[text];const out=[];chunks(text).forEach((c,i)=>{if(i<3&&c.length>90){const k=c.indexOf(", ",30);if(k>0&&k<c.length-20){out.push(c.slice(0,k+1));out.push(c.slice(k+2));return}}out.push(c)});return out}
function mediaSession(f){const ttl=f.cf?f.n:`${NAMES[f.b]} ${f.c}:${f.v}`;try{if(NATIVE){NTITLE=`${ttl}${f.part&&f.part.v===ver?" (part)":""}`;WordAbideNative.playing(true,NTITLE,(f.cf?"My confessions":ver.toUpperCase())+" · WordAbide")}}catch(e){}try{if(!("mediaSession"in navigator))return;navigator.mediaSession.metadata=new MediaMetadata({title:ttl,artist:"WordAbide",album:f.cf?"My confessions":ver.toUpperCase()});
  const ms=navigator.mediaSession;ms.setActionHandler("play",()=>play());ms.setActionHandler("pause",()=>stop());ms.setActionHandler("nexttrack",()=>$("#nextBtn").click());ms.setActionHandler("previoustrack",()=>$("#prevBtn").click())}catch(e){}}

$("#oPitch").value=opt.pitch||"1";$("#oPitch").onchange=e=>{opt.pitch=e.target.value;store.set("opt",opt)};
$("#oLangs").value=opt.langs||"en";$("#oLangs").onchange=e=>{opt.langs=e.target.value;store.set("opt",opt);loadVoices()};
$("#vPrev").onclick=()=>{
  if(!S){toast("This browser can't read aloud");return}
  if(playing)stop();if(S)S.cancel();
  if(isHD()){ensureCtx();if(opt.eng!=="wa"&&!(opt.eng==="ng"?AZ.key:CL.key)){toast(`Save your ${opt.eng==="ng"?"Microsoft":"Google"} key first`);return}const my=++token;$("#vPrev").textContent="Preparing…";
    cloudGen("The Lord is my shepherd; I shall not want.",3).then(async b=>{$("#vPrev").textContent="Preview";await playBuf(b,my)}).catch(e=>{$("#vPrev").textContent="Preview";toast("Couldn't preview: "+e.message)});return}
  if(opt.eng==="ai"){ensureCtx();if(!AI.ready){toast(AI.loading?"Natural voices are still loading":"Download the natural voices first");return}
    const my=++token;const t=sayable(B&&B[18]&&B[18][22]?B[18][22][0]:"The Lord is my shepherd; I shall not want.");
    $("#vPrev").textContent="Preparing…";Promise.all(aiChunks(t).map(x=>aiGen(x,3))).then(async bs=>{$("#vPrev").textContent="Preview";for(const b of bs)await playBuf(b,my)}).catch(()=>{$("#vPrev").textContent="Preview";toast("Couldn't preview that voice")});return}
  const t=sayable(B&&B[18]&&B[18][22]?B[18][22][0]:"The Lord is my shepherd; I shall not want.");
  const u=new Utter(t);u.rate=+opt.rate;u.pitch=+(opt.pitch||1);u.lang="en-GB";
  const v=voices.find(x=>x.name===opt.voice);if(v){try{u.voice=v;u.lang=v.lang}catch(e){}}S.speak(u);
};

let queue=store.get("queue",[]),flat=[],pos=0,rep=0,playing=false,timer=null,watch=null,sleepAt=0,wake=null,token=0;
function buildFlat(){flat=[];CFP.on=queue.some(cfTok);queue.forEach((r,qi)=>{const m=cfTok(r);
  if(m){const c=cfOfTok(r);if(c)c.l.forEach((x,i)=>{if(m[2]==null||+m[2]===i)flat.push({cf:1,x:x.x,r:x.r,n:c.n,b:-1,c:0,v:0,qi,first:m[2]!=null||i===0,part:null})});return}
  const part=partOf(r);expand(r).forEach((x,j)=>flat.push({b:x[0],c:x[1],v:x[2],qi,first:j===0,part}))})}
function renderQueue(){
  $("#qCount").textContent=queue.length;$("#stage").classList.toggle("hasq",queue.length>0);if(!queue.length&&CP.on)cpSet(false);
  $("#qList").innerHTML=queue.map((r,i)=>`<li><span>${esc(label(r))}</span><button data-qd="${i}" aria-label="Remove">Remove</button></li>`).join("")||"<li class='muted'>Empty</li>";
}
$("#qList").onclick=e=>{const i=e.target.dataset.qd;if(i==null)return;queue.splice(+i,1);store.set("queue",queue);stop();buildFlat();renderQueue();showNow()};
// Where the current queue came from (e.g. "Teachings of Jesus › Parables of Jesus"), shown while playing.
let qSrc=store.get("qsrc",""),ctxTop="";
const srcPath=(...a)=>a.filter((x,i)=>x&&a.indexOf(x)===i).join(" › ");
const secOf=g=>{const x=SECT.find(y=>(y.g||[]).includes(g));return x?x.n:""};
function srcOfEl(b){if(b.closest(".promday"))return "Promise for today";const sub=b.closest(".promsub");if(sub&&b.closest("#topBody"))return srcPath(ctxTop,sub.querySelector("h3").textContent);
  if(b.closest("#topBody"))return ctxTop;if(b.closest("#sBody"))return "Search";if(b.closest("#lBody"))return $("#lBody h2")?srcPath("Playlist",$("#lBody h2").textContent):"Saved";return ""}
async function setQueue(refs,start=true,mode=null,src=""){qSrc=src||"";store.set("qsrc",qSrc);if(isApi(ver)&&!refs.some(cfTok)){if(start&&audioRule()==="none"){noAudio();return}try{await ensureRefs(refs)}catch(e){apiErr(e);return}}playMode=mode==="story"?{by:"passage",rep:"1"}:mode&&typeof mode==="object"?mode:null;showMode();CFP.on=refs.some(cfTok);try{AI.jobs.forEach(j=>{if(j.pri===2)j.pri=1});prepareRefs(refs,eff("by")==="passage",2)}catch(e){}queue=refs.slice();store.set("queue",queue);buildFlat();pos=0;rep=0;renderQueue();if(start)play();else showNow();window.scrollTo({top:0,behavior:"smooth"})}
function voiceOf(f){if(f.cf&&!aiOn())return "Phone voice";if(mvFor(f))return "My voice";if(nrOn()&&nrFor(f))return "Human narrator";
  if(useSv()&&SV.nr===pos&&!f.part)return "Human narrator";return aiOn()?(useSv()?"HD voice ("+svLabel()+")":useAz()?"Nigerian voice ("+(azVoice().includes("Abeo")?"Abeo":"Ezinne")+")":useG()?"Google HD voice":"Natural voice"):"Phone voice"}
// Compact view: the player fills the screen with just the verse and its buttons. Back, Esc or "Full view" leaves it.
const CP={on:false};
function cpFit(){if(!CP.on)return;const t=$("#nowText");for(const s of [42,37,33,29,26,23,20]){t.style.setProperty("--cps",s+"px");if(t.scrollHeight<=t.clientHeight+1)break}t.scrollTop=0}
function cpSet(on,fromBack){if(on===CP.on||(on&&!queue.length))return;CP.on=on;const st=$("#stage"),b=$("#cpBtn");
  document.body.classList.toggle("compact",on);b.textContent=on?"Full view":"Compact";b.setAttribute("aria-label",on?"Full view: show everything again":"Compact view: just the verse and the player");
  // Everything behind it is out of reach for keyboards and screen readers while it's open.
  for(let e=st;e&&e!==document.body;e=e.parentElement)for(const s of e.parentElement.children)if(s!==e&&!["sheet","toast"].includes(s.id)&&!/^(SCRIPT|STYLE)$/.test(s.tagName))s.inert=on;
  if(on){try{history.pushState({compact:1},"")}catch(e){}cpFit()}else{if(!fromBack)try{if(history.state&&history.state.compact)history.back()}catch(e){}window.scrollTo(0,CP.y||0)}}
$("#cpBtn").onclick=()=>{if(!CP.on)CP.y=window.scrollY;cpSet(!CP.on)};
window.addEventListener("popstate",()=>{if(CP.on)cpSet(false,true)});
window.addEventListener("resize",()=>cpFit());
function showNow(){
  const f=flat[pos];
  if(!f){if($("#nowSrc"))$("#nowSrc").innerHTML="";$("#nowRefT").textContent="Nothing playing yet";$("#nowText").textContent="Choose a passage, promise or topic, then press Play.";$("#nowMeta").textContent="";return}
  if(playing)histNote(f);
  const pt=f.part&&f.part.v===ver;
  $("#nowRefT").textContent=f.cf?f.n+(f.r?" · "+label(f.r):""):`${NAMES[f.b]} ${f.c}:${f.v}${pt?" (part)":""} · ${ver.toUpperCase()}${mvFor(f)?" · your voice":""}`;
  $("#nowText").textContent=f.cf?f.x:f.part?partText(B[f.b][f.c-1][f.v-1],f.part):(psSplit(f.b,f.c,f.v,B[f.b][f.c-1][f.v-1])||[,B[f.b][f.c-1][f.v-1]])[1];
  const need=+eff("rep");
  $("#nowMeta").textContent=`${f.cf?"Line":"Verse"} ${pos+1} of ${flat.length}`+(playing?` · ${eff("by")==="passage"?(f.cf?"confession":"passage"):f.cf?"line":"verse"} reading ${rep+1}${need?` of ${need}`:""}`:INT.on?" · paused, will carry on by itself":"");
  const ns=$("#nowSrc");if(ns){ns.innerHTML=(qSrc?`<span><b>From:</b> ${esc(qSrc)}</span>`:"")+`<span><b>Voice:</b> ${esc(voiceOf(f))}</span>`}
  if(CP.on&&CP.last!==$("#nowText").textContent){CP.last=$("#nowText").textContent;cpFit()}
}
// Split a verse into short pieces: long single utterances get cut off on some phones.
function chunks(t){
  const parts=t.match(/[^.!?;:]+[.!?;:]+["'”’)]*\s*|[^.!?;:]+$/g)||[t];const out=[];
  for(let p of parts){p=p.trim();if(!p)continue;
    while(p.length>180){let i=p.lastIndexOf(", ",180);if(i<60)i=p.lastIndexOf(" ",180);if(i<1)i=180;out.push(p.slice(0,i+1).trim());p=p.slice(i+1).trim()}
    if(p)out.push(p)}
  return out;
}
let liveU=[];// keep utterances referenced so the browser doesn't drop their end event
// Join short clauses into pieces of up to ~220 characters: fewer restarts of the phone's speech engine.
function phoneChunks(t){const out=[];for(const c of chunks(t)){const last=out[out.length-1];if(last&&last.length+c.length<220)out[out.length-1]=last+" "+c;else out.push(c)}return out}
const PV={at:0,len:0,my:0,i:0,ended:true};
function phoneSpeak(text,done){
  KEEP.ttsAt=Date.now();
  if(!S){toast("This browser can't read aloud");stop();return}
  const my=++token;const list=phoneChunks(text);let i=0;PV.text=text;
  const v=voices.find(x=>x.name===opt.voice);
  const next=()=>{
    if(my!==token)return;
    if(i>=list.length){liveU=[];done();return}
    // Left the app part-way through a long verse: the natural voice reads the rest.
    if(i>0&&BGV.on&&aiOn()){const rest=list.slice(i).join(" ");liveU=[];aiSpeak(rest,done);return}
    const piece=list[i++];PV.at=Date.now();PV.len=piece.length;PV.my=my;PV.i=i;PV.ended=false;const u=new Utter(piece);liveU.push(u);
    u.rate=+opt.rate;u.pitch=+(opt.pitch||1);u.lang="en-GB";if(v){try{u.voice=v;u.lang=v.lang}catch(e){}}
    let fin=false;const end=()=>{if(fin||my!==token)return;fin=true;PV.ended=true;clearTimeout(watch);next()};
    u.onend=end;u.onerror=e=>{if(e.error!=="interrupted"&&e.error!=="canceled")end()};
    // Safety net only: if no end event arrives, move on once the phone has gone quiet.
    const est=(piece.length/6/+opt.rate+4)*1000;
    const check=()=>{if(fin||my!==token)return;if(S.speaking||S.pending)watch=setTimeout(check,1500);else end()};
    clearTimeout(watch);watch=setTimeout(check,est);
    S.speak(u);
  };
  next();
}
// Words in capitals (LORD, GOD) are read letter by letter by some voices, so say them as normal words.
const sayable=t=>t.replace(/\b([A-Z])([A-Z]+)\b/g,(m,a,b)=>a+b.toLowerCase());
function speak(text,done){
  text=sayable(text);
  if(opt.eng==="narr"&&aiOn()){aiSpeak(text,done);return}
  if(opt.eng==="ai"||isHD()||BGV.on){if(aiOn()){aiSpeak(text,done);prefetchNext();return}if(!speak.warned){speak.warned=1;toast(opt.eng==="ng"&&!AZ.key?"Add your Microsoft key in Playback settings, using the phone voice for now":opt.eng==="cloud"&&!CL.key?"Add your Google key in Playback settings, using the phone voice for now":AI.loading?"Natural voices still loading, using the phone voice for now":isHD()?"Using the phone voice for this translation":"Download the natural voices in Playback settings first")}}
  phoneSpeak(text,done);
}
function step(){
  if(!playing)return;
  if(sleepAt&&Date.now()>sleepAt){MU.out=8;stop();toast("Sleep timer finished");return}
  const f=flat[pos];if(!f){stop();return}
  showNow();
  const byP=eff("by")==="passage";
  const t=verseSpeech(f,byP?rep===0&&f.first:rep===0,byP);mediaSession(f);
  // After each line of a confession, leave time to say it aloud.
  const turn=next=>f.cf&&opt.cfs!=="0"?()=>{if(!playing)return;muDuck(false);$("#nowMeta").textContent="Your turn: say it aloud";pauseFor(cfTurnSec(t),next)}:next;
  muDuck(true);sayOrPlay(f,t,turn(()=>{
    if(!playing)return;muDuck(false);const need=+eff("rep");
    if(byP){
      const nx=pos+1,end=nx>=flat.length||flat[nx].qi!==f.qi;
      if(!end){pos=nx;store.set("pos",pos);pauseFor(0.3,step);return}
      rep++;
      if(need===0||rep<need){pos=flat.findIndex(x=>x.qi===f.qi);pauseFor(+opt.gap,step);return}
      rep=0;pos=nx;
    }else{
      rep++;
      if(need===0||rep<need){pauseFor(+opt.gap,step);return}
      rep=0;pos++;
    }
    if(pos>=flat.length){if((playMode&&playMode.loop!=null?playMode.loop:opt.loop)==="1")pos=0;else{try{plFinished()}catch(e){}MU.out=6;stop();pos=0;showNow();return}}
    store.set("pos",pos);pauseFor(0.5,step);
  }));
}
/* ---------- Background music: original pieces (tools/make_music.py), mixed under whichever voice is reading ---------- */
const MUS=[["still-waters","Still waters","Soft piano"],["psalm-harp","Psalm harp","Gentle harp"],["morning-light","Morning light","Warm strings and flute"],["night-watch","Night watch","Deep, slow sounds, with no tune"]];
const MU={buf:null,name:"",src:null,g:null,at:{},t0:0,pv:0,out:0,my:0,LEN:128,A:.25};
const muOk=n=>MUS.some(m=>m[0]===n),muName=()=>muOk(opt.mus)?opt.mus:"";
const muVol=()=>{const v=Math.max(0,Math.min(100,opt.musv==null?50:+opt.musv||0))/100;return .6*v*v};
// The file is kept on the device after its first download, so it plays offline from then on.
async function muLoad(n){if(MU.buf&&MU.buf.n===n)return MU.buf.b;
  let ab=await idbGet("mus1:"+n);if(!ab){const r=await fetch("data/music/"+n+".mp3");if(!r.ok)throw new Error("music");ab=await r.arrayBuffer();await idbPut("mus1:"+n,ab)}
  const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;let b;const copy=ab.slice(0);
  try{b=await new OC(2,1,32000).decodeAudioData(copy)}catch(e){b=await ctx.decodeAudioData(ab.slice(0))}
  MU.buf={n,b};return b}
const muWanted=()=>playing||MU.pv>Date.now();
function muGain(sec){if(!MU.g||!ctx)return;const p=MU.g.gain,t=ctx.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(muVol()*(MU.duck?.72:1),t,Math.max(.02,sec/3))}
async function muStart(){const n=muName();if(!n){muStop(.8);return}
  if(MU.src&&MU.name===n){muGain(1.5);return}
  const my=++MU.my;try{ensureCtx();if(!ctx)return;const b=await muLoad(n);if(my!==MU.my||!muWanted()||muName()!==n)return;
    if(MU.src)muEnd(1);
    const g=ctx.createGain();g.gain.value=0;g.connect(ctx.destination);const x=ctx.createBufferSource();x.buffer=b;x.loop=true;x.loopStart=MU.A;x.loopEnd=MU.A+MU.LEN;x.connect(g);
    const at=MU.at[n]||0;x.start(0,MU.A+at);MU.src=x;MU.g=g;MU.name=n;MU.t0=ctx.currentTime-at;muGain(3)}
  catch(e){console.warn("music",e);if(my===MU.my&&!muStart.warned){muStart.warned=1;toast(navigator.onLine?"Couldn't load the music":"Offline: this music needs the internet the first time")}}}
function muEnd(sec){const x=MU.src,g=MU.g;if(!x)return;MU.at[MU.name]=((ctx.currentTime-MU.t0)%MU.LEN+MU.LEN)%MU.LEN;MU.src=MU.g=null;
  const t=ctx.currentTime;try{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,sec/4);x.stop(t+sec*1.3)}catch(e){try{x.stop()}catch(e2){}}}
function muStop(sec){MU.my++;MU.pv=0;muEnd(sec||.8)}
function muDuck(on){MU.duck=on;muGain(on?.8:2.5)}
function muLabel(){const m=MUS.find(x=>x[0]===muName());$("#musBtn").textContent="Music: "+(m?m[1]:"off")}
// Hear it for a moment when nothing is being read.
function muPreview(){if(playing||!muName())return;MU.pv=Date.now()+15000;MU.duck=false;muStart();clearInterval(MU.pt);
  MU.pt=setInterval(()=>{if(playing){clearInterval(MU.pt);MU.pv=0;return}if(Date.now()>MU.pv||!$("#sheet").classList.contains("show")||!$("#musVol")){clearInterval(MU.pt);muStop(1.5)}},400)}
function musSheet(){store.set("seenMus",true);$("#musNew").hidden=true;const cur=muName(),v=opt.musv==null?50:+opt.musv;
  sheet(`<div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Background music</h2><button data-close>Close</button></div>
   <p class="muted" style="margin:6px 0 10px">Soft music under the reading, with any voice. It gets a little quieter while the voice speaks.</p>
   <div class="muslist" role="radiogroup" aria-label="Background music">${[["","Off","No music"],...MUS].map(([k,n,d])=>`<button role="radio" data-mus="${k}" aria-checked="${k===cur}"><b>${esc(n)}</b><span class="muted">${esc(d)}</span></button>`).join("")}</div>
   <label style="display:block;margin:14px 0 0">Music volume <input type="range" id="musVol" min="5" max="100" step="5" value="${v}" style="width:100%"></label>
   <p class="muted" style="font-size:13px">Tap a piece to hear it. Each one is about 1.3 MB, downloaded once and then kept for offline use. All the music was made for WordAbide.</p>`);
  $("#sheetIn").querySelectorAll("[data-mus]").forEach(b=>b.onclick=()=>{ensureCtx();opt.mus=b.dataset.mus;store.set("opt",opt);muLabel();
    $("#sheetIn").querySelectorAll("[data-mus]").forEach(x=>x.setAttribute("aria-checked",x===b));if(!opt.mus)muStop(.8);else if(playing)muStart();else muPreview()});
  $("#musVol").oninput=e=>{opt.musv=+e.target.value;muGain(.2);if(!playing&&MU.pv<Date.now()+3000)muPreview()};$("#musVol").onchange=()=>store.set("opt",opt)}
$("#musBtn").onclick=musSheet;$("#musOpen").onclick=musSheet;$("#musNew").hidden=store.get("seenMus",false);muLabel();
async function lockOn(){try{if(navigator.wakeLock)wake=await navigator.wakeLock.request("screen")}catch(e){}}
function armSleep(){sleepAt=+opt.sleep&&playing?Date.now()+opt.sleep*60000:0}
function noAudio(){toast("Reading aloud isn't permitted for "+APIV[ver].name+". Switch to the KJV or The Message to listen.")}
// ---- Pause for phone calls and other apps ----
// Android gives sound to one app at a time. A near-silent track plays while WordAbide reads, so when a call
// comes in or another app starts playing, Android pauses it, and that tells WordAbide to pause too.
const KEEP={el:null,ours:false,at:0,ttsAt:0};
// An interruption remembers where the sleep timer was, and carryOn() starts again from the same verse when the
// call or other sound ends. Pressing Play or Stop meanwhile cancels the wait.
const INT={on:false,at:0,left:0};
const INT_MAX=60*60e3;
function interrupted(){
  const left=sleepAt?Math.max(1000,sleepAt-Date.now()):0,wait=opt.focus==="pause";let can=wait;
  if(NATIVE&&wait){can=typeof WordAbideNative.interrupted==="function";if(can)INT.native=true}
  MU.out=.3;stop();INT.native=false;
  if(!can){toast("Paused for a call or another sound. Tap Play to carry on.");return}
  INT.on=true;INT.at=Date.now();INT.left=left;showNow();
  // let go of the sound completely, so the phone can tell when the other sound has stopped
  if(NATIVE)setTimeout(()=>{if(INT.on&&ctx&&ctx.state==="running")ctx.suspend().catch(()=>{})},600);
  toast("Paused for a call or another sound. WordAbide will carry on when it ends.")}
function carryOn(){if(!INT.on||playing)return;
  if(!flat.length||MEM.on||(!NATIVE&&Date.now()-INT.at>INT_MAX)){stop();return}
  const left=INT.left;play();if(playing)sleepAt=left?Date.now()+left:0}
// In a browser: ask for the sound back. It is refused while a call is still going on.
function keepBack(){if(NATIVE||!INT.on||playing||!KEEP.el)return;if(!KEEP.el.paused){carryOn();return}KEEP.ours=false;KEEP.el.play().catch(()=>{})}
function keepStart(){if(opt.focus==="off"||NATIVE)return;try{if(!KEEP.el){const a=new Audio("data/keep.mp3");a.loop=true;
  a.addEventListener("pause",()=>{if(KEEP.ours){KEEP.ours=false;return}if(!playing)return;
    // the phone's own reading voice can briefly take the sound as it starts; that isn't an interruption
    if(Date.now()-KEEP.ttsAt<900&&Date.now()-(KEEP.retry||0)>10000){KEEP.retry=Date.now();setTimeout(()=>{if(playing)a.play().catch(()=>{})},300);return}
    interrupted()});
  a.addEventListener("playing",()=>{if(playing)return;if(INT.on)carryOn();else if(!a.paused){KEEP.ours=true;a.pause()}});
  KEEP.el=a}
  KEEP.ours=false;if(KEEP.el.paused)KEEP.el.play().catch(()=>{})}catch(e){}}
function keepStop(){if(KEEP.el&&!KEEP.el.paused){KEEP.ours=true;KEEP.el.pause()}}
function play(){
  INT.on=false;
  // With phone voices, get the natural voice engine ready in case you leave the app while listening.
  if(opt.eng==="phone"&&AI.have&&!AI.ready&&!AI.loading)try{loadAI()}catch(e){}
  if(audioRule()==="none"&&!CFP.on){noAudio();return}
  if(!flat.length){toast("Choose some verses first");return}
  ensureCtx();AI.jobs.forEach(j=>{if(j.pri>2)j.pri=2});if(S)S.cancel();stopBuf();clearTimeout(timer);playing=true;MU.pv=0;keepStart();muStart();armSleep();lockOn();
  setPlayUI(true);$("#stage").classList.add("on");if(aiOn())step();else timer=setTimeout(step,80);
}
function stop(){
  const was=INT.on;INT.on=false;
  keepStop();if(NATIVE&&(playing||was))try{if(INT.native)WordAbideNative.interrupted(NTITLE);else WordAbideNative.playing(false,NTITLE,"")}catch(e){}playing=false;token++;clearTimeout(timer);clearTimeout(watch);if(S)S.cancel();stopBuf();nrStop();muStop(MU.out||.8);MU.out=0;
  setPlayUI(false);$("#stage").classList.remove("on");try{wake&&wake.release()}catch(e){}wake=null;showNow();
}
function setPlayUI(on){$("#playLbl").textContent=on?"Pause":"Play";$("#playBtn").setAttribute("aria-label",on?"Pause":"Play");$("#playIco").innerHTML=on?'<path d="M6 5h4.5v14H6zM13.5 5H18v14h-4.5z"/>':'<path d="M7 4.5v15L20 12z"/>'}
$("#playBtn").onclick=()=>playing?stop():play();
$("#stopBtn").onclick=()=>{stop();if(NATIVE)try{WordAbideNative.idle()}catch(e){}pos=0;rep=0;showNow()};
$("#nextBtn").onclick=()=>{if(!flat.length)return;pos=(pos+1)%flat.length;rep=0;playing?play():showNow()};
$("#prevBtn").onclick=()=>{if(!flat.length)return;pos=(pos-1+flat.length)%flat.length;rep=0;playing?play():showNow()};
document.addEventListener("visibilitychange",()=>{if(playing&&document.visibilityState==="visible")lockOn();if(INT.on&&document.visibilityState==="visible")setTimeout(keepBack,400)});
// iPhone and iPad say when a call ends through the page's audio session
try{if(navigator.audioSession)navigator.audioSession.addEventListener("statechange",()=>{if(INT.on&&navigator.audioSession.state==="active")setTimeout(keepBack,300)})}catch(e){}

/* ---------- playlists ---------- */
let lists=store.get("lists",[]);
const saveLists=()=>{store.set("lists",lists);try{carPush()}catch(e){}};
function sheet(html){$("#sheetIn").innerHTML=html;$("#sheet").classList.add("show")}
const closeSheet=()=>{$("#sheet").classList.remove("show");mvRelease()};
$("#sheet").onclick=e=>{if(e.target.id==="sheet"||e.target.dataset.close!=null)closeSheet()};
function pickList(refs){
  sheet(`<h2>Add to playlist</h2><p class="muted">${esc(refs.length===1?label(refs[0]):refs.length+" passages")}</p>
  <div class="row"><input id="nlName" placeholder="New playlist name" aria-label="New playlist name"><button class="pri" id="nlMake">Create</button></div>
  <ul class="res">${lists.map((l,i)=>`<li><button data-li="${i}" style="width:100%;text-align:left">${esc(l.name)} <span class="muted">· ${l.refs.length}</span></button></li>`).join("")}</ul>
  <div class="row" style="margin-top:12px"><button data-close>Cancel</button></div>`);
  $("#nlMake").onclick=()=>{const n=$("#nlName").value.trim()||"My verses";lists.push({name:n,refs:refs.slice()});saveLists();closeSheet();toast(`Saved to “${n}”`);renderLists()};
  $("#sheetIn").querySelectorAll("[data-li]").forEach(b=>b.onclick=()=>{const l=lists[+b.dataset.li];refs.forEach(r=>{if(!l.refs.includes(r))l.refs.push(r)});saveLists();closeSheet();toast(`Added to “${l.name}”`);renderLists()});
}
$("#reflectBtn").onclick=()=>editJournal();
$("#saveQ").onclick=()=>CFP.on?toast("This is already saved, under Saved › Confessions"):queue.length?pickList(queue):toast("Nothing in the list yet");
let openList=-1;
function renderPlaylists(){
  const el=$("#lBody");
  if(openList>=0&&lists[openList]){
    const l=lists[openList];
    if(isApi(ver)&&!loadedRefs(l.refs)){el.innerHTML=loadingHTML;ensureRefs(l.refs).then(renderLists).catch(e=>apiErr(e,el));return}
    el.innerHTML=`<div class="row"><button id="lBack">‹ All playlists</button></div><h2>${esc(l.name)}</h2>
    <p id="prepStat" class="muted" style="font-size:13px"></p><div class="row"><button class="pri" id="lPlay">Play all</button><button id="lRen">Rename</button><button id="lDel">Delete</button></div>
    ${l.refs.length?`<ul class="res">${l.refs.map((r,i)=>`<li><div class="r">${esc(label(r))}</div><div class="t scrip">${esc(textOf(r))}</div><div class="acts"><button data-a="play" data-i="${i}">Play</button><button data-a="up" data-i="${i}" aria-label="Move up">↑</button><button data-a="down" data-i="${i}" aria-label="Move down">↓</button><button data-a="rm" data-i="${i}">Remove</button></div></li>`).join("")}</ul>`:`<div class="empty muted">This playlist is empty. Add verses from Read, Topics or Search.</div>`}`;
    $("#lBack").onclick=()=>{openList=-1;renderLists()};
    if(l.refs.length&&!$("#p-lists").hidden)prepareRefs(l.refs,true,1,"#prepStat");
    $("#lPlay").onclick=()=>l.refs.length&&setQueue(l.refs,true,"story",srcPath("Playlist",l.name));
    $("#lRen").onclick=()=>{sheet(`<h2>Rename</h2><div class="row"><input id="rn" value="${esc(l.name)}" aria-label="Name"><button class="pri" id="rnOk">Save</button><button data-close>Cancel</button></div>`);$("#rnOk").onclick=()=>{l.name=$("#rn").value.trim()||l.name;saveLists();closeSheet();renderLists()}};
    $("#lDel").onclick=()=>{sheet(`<h2>Delete “${esc(l.name)}”?</h2><p class="muted">This can't be undone.</p><div class="row"><button class="pri" id="dOk">Delete</button><button data-close>Keep it</button></div>`);$("#dOk").onclick=()=>{lists.splice(openList,1);openList=-1;saveLists();closeSheet();renderLists()}};
    el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,a=b.dataset.a;
      if(a==="play")setQueue([l.refs[i]],true,"story",srcPath("Playlist",l.name));
      if(a==="rm")l.refs.splice(i,1);
      if(a==="up"&&i>0)[l.refs[i-1],l.refs[i]]=[l.refs[i],l.refs[i-1]];
      if(a==="down"&&i<l.refs.length-1)[l.refs[i+1],l.refs[i]]=[l.refs[i],l.refs[i+1]];
      saveLists();if(a!=="play")renderLists()});
    return;
  }
  el.innerHTML=`<h2>Your playlists</h2>`+(lists.length?`<ul class="res">${lists.map((l,i)=>`<li style="display:flex;gap:8px;align-items:center;justify-content:space-between"><button data-o="${i}" style="flex:1;text-align:left;border:0;background:none;padding:0"><b>${esc(l.name)}</b><br><span class="muted" style="font-size:14px">${l.refs.length} passages</span></button><button class="pri" data-p="${i}">Play</button></li>`).join("")}</ul>`:`<div class="empty"><p style="margin-top:0">No playlists yet.</p><p class="muted" style="margin-bottom:0">Open a topic and press “Save as playlist”, or choose verses in Read and add them. Playlists stay on this phone.</p></div>`);
  el.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{openList=+b.dataset.o;renderLists()});
  el.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{const l=lists[+b.dataset.p];l.refs.length?setQueue(l.refs,true,"story",srcPath("Playlist",l.name)):toast("That playlist is empty")});
}

/* ---------- results list (topics, search, related) ---------- */
function resultList(refs,hl,titles){
  return `<ul class="res">${refs.map((r,i)=>{let t=esc(textOf(r));if(hl)t=hl(t);return `<li><div class="r">${titles&&titles[i]?esc(titles[i])+" · ":""}${esc(label(r))}</div><div class="t scrip">${t}</div><div class="acts"><button data-a="play" data-r="${r}">Play</button><button data-a="add" data-r="${r}">Add to playlist</button><button data-a="rel" data-r="${r}">Related</button><button data-a="read" data-r="${r}">Open chapter</button></div></li>`}).join("")}</ul>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-r]");if(!b)return;const r=b.dataset.r,a=b.dataset.a;
  if(a==="play"){const sr=srcOfEl(b);closeSheet();setQueue([r],true,"story",sr)}
  if(a==="add")pickList([r]);
  if(a==="rel")related(r);
  if(a==="read"){closeSheet();const s=P(startOf(r));tab("read");showChapter(s[0],s[1],s[2])}
});
async function related(r){
  sheet(`<p class="muted">Loading related verses…</p>`);
  try{XR=XR||await getJSON("xref")}catch(e){sheet(`<p>Couldn't load related verses.</p><button data-close>Close</button>`);return}
  const first=r.split("-")[0];const refs=(XR[first]||[]).filter(x=>expand(x).length);
  if(isApi(ver)){try{await ensureRefs([first,...refs])}catch(e){sheet(`<p>${esc(e.message)}</p><button data-close>Close</button>`);return}}
  sheet(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Related to ${esc(label(first))}</h2><button data-close>Close</button></div>`+(refs.length?`<div class="row"><button class="pri" id="relPlay">Play all</button><button id="relSave">Save as playlist</button></div>`+resultList(refs):`<div class="empty muted">No related verses listed for this one.</div>`));
  if(refs.length){$("#relPlay").onclick=()=>{closeSheet();setQueue([first,...refs],true,"story",srcPath("Related to "+label(first)))};$("#relSave").onclick=()=>pickList([first,...refs])}
}

/* ---------- topics ---------- */
const COLL=[
{g:"The Lord is…",k:"",ph:["the lord is", "lord is", "the lord god is", "the lord thy god is", "who is the lord"],items:[
["The Lord is my strength and song","Exodus 15:2"],["The Lord is a man of war","Exodus 15:3"],["The Lord is greater than all gods","Exodus 18:11"],["The Lord is with us: fear them not","Numbers 14:9"],["The Lord is longsuffering, and of great mercy","Numbers 14:18"],["The Lord our God is one Lord","Deuteronomy 6:4"],["The Lord thy God is among you, a mighty God","Deuteronomy 7:21"],["The Lord your God is God of gods","Deuteronomy 10:17"],["The Lord your God is he that goeth with you","Deuteronomy 20:4"],["The Lord thy God is with thee whithersoever thou goest","Joshua 1:9"],["The Lord is with thee, thou mighty man of valour","Judges 6:12"],["The Lord is a God of knowledge","1 Samuel 2:3"],["The Lord is my rock, and my fortress","2 Samuel 22:2-3"],["The Lord is with you, while ye be with him","2 Chronicles 15:2"],["The Lord is able to give thee much more than this","2 Chronicles 25:9"],["The Lord is King for ever and ever","Psalm 10:16"],["The Lord is in his holy temple","Psalm 11:4"],["The Lord is the portion of mine inheritance","Psalm 16:5"],["The Lord is my rock, my deliverer, my buckler","Psalm 18:2"],["The Lord is my shepherd","Psalm 23:1"],["The Lord is my light and my salvation","Psalm 27:1"],["The Lord is my strength and my shield","Psalm 28:7"],["The Lord is good: taste and see","Psalm 34:8"],["The Lord is nigh unto them that are of a broken heart","Psalm 34:18"],["The Lord is with them that uphold my soul","Psalm 54:4"],["The Lord God is a sun and shield","Psalm 84:11"],["The Lord is our defence","Psalm 89:18"],["The Lord is upright: he is my rock","Psalm 92:15"],["The Lord is my defence","Psalm 94:22"],["The Lord is a great God, and a great King","Psalm 95:3"],["The Lord is great, and greatly to be praised","Psalm 96:4"],["The Lord our God is holy","Psalm 99:9"],["The Lord is good; his mercy is everlasting","Psalm 100:5"],["The Lord is merciful and gracious","Psalm 103:8"],["The Lord is high above all nations","Psalm 113:4"],["The Lord is on my side; I will not fear","Psalm 118:6"],["The Lord is thy keeper","Psalm 121:5-8"],["The Lord is round about his people","Psalm 125:2"],["The Lord is gracious, and full of compassion","Psalm 145:8"],["The Lord is good to all","Psalm 145:9"],["The Lord is righteous in all his ways","Psalm 145:17"],["The Lord is nigh unto all them that call upon him","Psalm 145:18"],["The name of the Lord is a strong tower","Proverbs 18:10"],["The Lord is our judge, our lawgiver, our king","Isaiah 33:22"],["The Lord is the true God, he is the living God","Jeremiah 10:10"],["The Lord is with me as a mighty terrible one","Jeremiah 20:11"],["The Lord is my portion, saith my soul","Lamentations 3:24"],["The Lord is good unto them that wait for him","Lamentations 3:25"],["The Lord is there","Ezekiel 48:35"],["The Lord is slow to anger, and great in power","Nahum 1:3"],["The Lord is good, a strong hold in the day of trouble","Nahum 1:7"],["The Lord is in his holy temple: let all the earth keep silence","Habakkuk 2:20"],["The Lord God is my strength","Habakkuk 3:19"],["The Lord is that Spirit","2 Corinthians 3:17"],["The Lord is at hand","Philippians 4:5"],["The Lord is faithful, who shall stablish you","2 Thessalonians 3:3"],["The Lord is my helper","Hebrews 13:6"],["The Lord is very pitiful, and of tender mercy","James 5:11"],["The Lord is not slack concerning his promise","2 Peter 3:9"]]},
{g:"God is…",k:"",ph:["god is", "our god is", "who is god", "who god is"],items:[
["God is not a man, that he should lie","Numbers 23:19"],["The eternal God is thy refuge","Deuteronomy 33:27"],["The Lord thy God is a merciful God","Deuteronomy 4:31"],["God is my strength and power","2 Samuel 22:33"],["God is mighty, and despiseth not any","Job 36:5"],["God is great, and we know him not","Job 36:26"],["God is our refuge and strength","Psalm 46:1"],["God is in the midst of her; she shall not be moved","Psalm 46:5"],["God is the King of all the earth","Psalm 47:7"],["This God is our God for ever and ever","Psalm 48:14"],["God is mine helper","Psalm 54:4"],["God is for me","Psalm 56:9"],["God is my defence, and the God of my mercy","Psalm 59:17"],["God is a refuge for us","Psalm 62:8"],["He that is our God is the God of salvation","Psalm 68:20"],["Truly God is good to Israel","Psalm 73:1"],["God is the strength of my heart","Psalm 73:26"],["God is the judge","Psalm 75:7"],["Our God is in the heavens","Psalm 115:3"],["Our God is merciful","Psalm 116:5"],["God is my salvation; I will trust","Isaiah 12:2"],["God is a Spirit","John 4:24"],["God is no respecter of persons","Acts 10:34-35"],["God is faithful, by whom ye were called","1 Corinthians 1:9"],["God is faithful, who will not suffer you to be tempted above that ye are able","1 Corinthians 10:13"],["God is not the author of confusion, but of peace","1 Corinthians 14:33"],["God is not unrighteous to forget your work","Hebrews 6:10"],["Our God is a consuming fire","Hebrews 12:29"],["God is light, and in him is no darkness at all","1 John 1:5"],["God is greater than our heart","1 John 3:20"],["God is love","1 John 4:8"],["God is love; and he that dwelleth in love","1 John 4:16"]]},
{g:"He is able",k:"",ph:["he is able", "god is able", "is able", "able to", "he is able to"],items:[
["God is able to deliver us from the burning fiery furnace","Daniel 3:17"],["Believe ye that I am able to do this?","Matthew 9:28-29"],["He was able also to perform","Romans 4:20-21"],["God is able to make him stand","Romans 14:4"],["God is able to make all grace abound toward you","2 Corinthians 9:8"],["Able to do exceeding abundantly","Ephesians 3:20-21"],["He is able even to subdue all things unto himself","Philippians 3:21"],["He is able to keep that which I have committed","2 Timothy 1:12"],["He is able to succour them that are tempted","Hebrews 2:18"],["He is able also to save them to the uttermost","Hebrews 7:25"],["God was able to raise him up, even from the dead","Hebrews 11:19"],["Able to keep you from falling","Jude 1:24-25"],["The Lord is able to give thee much more than this","2 Chronicles 25:9"]]},
{g:"What Jesus has done for me",k:"",ph:["what jesus has done for me", "what jesus did for me", "what christ has done for me", "what jesus has done", "what jesus did", "what he has done for me", "jesus has done for me", "done for me", "for me", "for us", "finished work", "finished work of christ", "it is finished", "in him", "through him", "by him", "with him"],items:[
["With his stripes we are healed","Isaiah 53:4-6"],["To give his life a ransom for many","Mark 10:45"],["I am come that they might have life","John 10:10-11"],["It is finished","John 19:30"],["Delivered for our offences, and raised again for our justification","Romans 4:25"],["While we were yet sinners, Christ died for us","Romans 5:8"],["Who also maketh intercession for us","Romans 8:34"],["Christ died for our sins according to the scriptures","1 Corinthians 15:3-4"],["He became poor, that ye might be rich","2 Corinthians 8:9"],["He hath made him to be sin for us","2 Corinthians 5:21"],["Who gave himself for our sins","Galatians 1:4"],["Who loved me, and gave himself for me","Galatians 2:20"],["Christ hath redeemed us from the curse of the law","Galatians 3:13-14"],["To redeem them, that we might receive the adoption of sons","Galatians 4:4-5"],["Christ hath made us free","Galatians 5:1"],["Christ also hath loved us, and hath given himself for us","Ephesians 5:2"],["Delivered us from the power of darkness","Colossians 1:12-14"],["Nailing it to his cross","Colossians 2:13-15"],["Jesus, which delivered us from the wrath to come","1 Thessalonians 1:10"],["Christ Jesus came into the world to save sinners","1 Timothy 1:15"],["Who gave himself a ransom for all","1 Timothy 2:5-6"],["Who hath abolished death","2 Timothy 1:10"],["Who gave himself for us, that he might redeem us","Titus 2:14"],["Should taste death for every man","Hebrews 2:9"],["Deliver them who through fear of death were in bondage","Hebrews 2:14-15"],["To appear in the presence of God for us","Hebrews 9:24"],["To put away sin by the sacrifice of himself","Hebrews 9:26"],["Redeemed with the precious blood of Christ","1 Peter 1:18-19"],["Who his own self bare our sins","1 Peter 2:24"],["That he might bring us to God","1 Peter 3:18"],["The blood of Jesus Christ cleanseth us from all sin","1 John 1:7"],["We have an advocate with the Father","1 John 2:1-2"],["That he might destroy the works of the devil","1 John 3:8"],["The propitiation for our sins","1 John 4:9-10"],["Washed us from our sins, and hath made us kings and priests","Revelation 1:5-6"],["Hast redeemed us to God by thy blood","Revelation 5:9-10"]]},
{g:"In Him: what Jesus has done for me",k:"",ph:["in him", "in christ", "in christ jesus", "in jesus", "in whom", "in the lord", "in me", "who i am in christ", "identity in christ", "my identity in christ"],items:[
["In him was life","John 1:4"],["Whosoever believeth in him should not perish","John 3:15-16"],["He that believeth in me, though he were dead, yet shall he live","John 11:25-26"],["Ye in me, and I in you","John 14:20"],["In me ye might have peace","John 16:33"],["The redemption that is in Christ Jesus","Romans 3:24"],["No condemnation to them which are in Christ Jesus","Romans 8:1-2"],["The love of God, which is in Christ Jesus our Lord","Romans 8:38-39"],["One body in Christ","Romans 12:5"],["Ye are in Christ Jesus: wisdom, righteousness, sanctification, redemption","1 Corinthians 1:30"],["In Christ shall all be made alive","1 Corinthians 15:22"],["All the promises of God in him are yea","2 Corinthians 1:20"],["Stablisheth us in Christ, and hath anointed us","2 Corinthians 1:21-22"],["Always causeth us to triumph in Christ","2 Corinthians 2:14"],["If any man be in Christ, he is a new creature","2 Corinthians 5:17"],["The righteousness of God in him","2 Corinthians 5:21"],["Our liberty which we have in Christ Jesus","Galatians 2:4"],["Children of God by faith in Christ Jesus","Galatians 3:26"],["Ye are all one in Christ Jesus","Galatians 3:28"],["All spiritual blessings in heavenly places in Christ","Ephesians 1:3"],["He hath chosen us in him","Ephesians 1:4"],["In whom we have redemption through his blood","Ephesians 1:7"],["In whom also we have obtained an inheritance","Ephesians 1:11"],["In whom ye were sealed with that holy Spirit of promise","Ephesians 1:13"],["Sit together in heavenly places in Christ Jesus","Ephesians 2:6"],["His workmanship, created in Christ Jesus unto good works","Ephesians 2:10"],["Now in Christ Jesus ye are made nigh","Ephesians 2:13"],["In whom ye also are builded together","Ephesians 2:21-22"],["In whom we have boldness and access","Ephesians 3:12"],["Now are ye light in the Lord","Ephesians 5:8"],["Be found in him","Philippians 3:9"],["In whom we have redemption, even the forgiveness of sins","Colossians 1:14"],["Ye are complete in him","Colossians 2:9-10"],["The dead in Christ shall rise first","1 Thessalonians 4:16"],["Grace given us in Christ Jesus before the world began","2 Timothy 1:9"],["We dwell in him, and he in us","1 John 4:13"],["This is the confidence that we have in him","1 John 5:14-15"],["We are in him that is true","1 John 5:20"]]},
{g:"Through Him: what Jesus has done for me",k:"",ph:["through his blood", "through him", "through christ", "through jesus", "through jesus christ", "through our lord jesus christ", "through god"],items:[
["That the world through him might be saved","John 3:17"],["Through his name: remission of sins","Acts 10:43"],["Peace with God through our Lord Jesus Christ","Romans 5:1"],["Saved from wrath through him","Romans 5:9"],["We also joy in God through our Lord Jesus Christ","Romans 5:11"],["Alive unto God through Jesus Christ our Lord","Romans 6:11"],["Eternal life through Jesus Christ our Lord","Romans 6:23"],["I thank God through Jesus Christ our Lord","Romans 7:25"],["More than conquerors through him that loved us","Romans 8:37"],["The victory through our Lord Jesus Christ","1 Corinthians 15:57"],["Such trust have we through Christ to God-ward","2 Corinthians 3:4-5"],["The blessing of Abraham through Jesus Christ","Galatians 3:14"],["An heir of God through Christ","Galatians 4:7"],["His kindness toward us through Christ Jesus","Ephesians 2:7"],["Through him we both have access","Ephesians 2:18"],["Keep your hearts and minds through Christ Jesus","Philippians 4:7"],["I can do all things through Christ","Philippians 4:13"],["Shed on us abundantly through Jesus Christ our Saviour","Titus 3:5-6"],["That we might live through him","1 John 4:9"],["A propitiation through faith in his blood","Romans 3:24-25"],["Through his poverty ye might be rich","2 Corinthians 8:9"],["Redemption through his blood","Ephesians 1:7"],["Peace through the blood of his cross","Colossians 1:20"],["Through death he might destroy him that had the power of death","Hebrews 2:14-15"],["Sanctified through the offering of the body of Jesus Christ once for all","Hebrews 10:10"]]},
{g:"With Him: what Jesus has done for me",k:"",ph:["with him", "with christ", "together with him", "with jesus"],items:[
["Buried with him by baptism into death","Romans 6:4"],["Our old man is crucified with him","Romans 6:6"],["We shall also live with him","Romans 6:8"],["Joint-heirs with Christ","Romans 8:16-17"],["How shall he not with him also freely give us all things?","Romans 8:32"],["We shall live with him by the power of God","2 Corinthians 13:4"],["I am crucified with Christ","Galatians 2:20"],["Quickened us together with Christ","Ephesians 2:4-6"],["To be with Christ; which is far better","Philippians 1:21-23"],["Buried with him, risen with him","Colossians 2:12"],["Quickened together with him, having forgiven you all trespasses","Colossians 2:13"],["If ye then be risen with Christ","Colossians 3:1-2"],["Your life is hid with Christ in God","Colossians 3:3"],["Ye also shall appear with him in glory","Colossians 3:4"],["Them which sleep in Jesus will God bring with him","1 Thessalonians 4:14"],["We should live together with him","1 Thessalonians 5:9-10"],["If we suffer, we shall also reign with him","2 Timothy 2:11-12"]]},
{g:"By Him: what Jesus has done for me",k:"",ph:["by his blood", "by his stripes", "by him", "by christ", "by jesus christ", "by christ jesus", "by whom"],items:[
["Grace and truth came by Jesus Christ","John 1:17"],["No man cometh unto the Father, but by me","John 14:6"],["The faith which is by him","Acts 3:16"],["By him all that believe are justified","Acts 13:38-39"],["By whom we have access by faith into this grace","Romans 5:2"],["Eternal life by Jesus Christ our Lord","Romans 5:21"],["In every thing ye are enriched by him","1 Corinthians 1:4-5"],["Our consolation also aboundeth by Christ","2 Corinthians 1:5"],["Reconciled us to himself by Jesus Christ","2 Corinthians 5:18"],["The adoption of children by Jesus Christ","Ephesians 1:5"],["All your need, according to his riches in glory by Christ Jesus","Philippians 4:19"],["Them that come unto God by him","Hebrews 7:25"],["Who by him do believe in God","1 Peter 1:21"],["Called us unto his eternal glory by Christ Jesus","1 Peter 5:10"],["By the obedience of one shall many be made righteous","Romans 5:19"],["Being now justified by his blood","Romans 5:9"],["Made nigh by the blood of Christ","Ephesians 2:13"],["By his own blood, having obtained eternal redemption for us","Hebrews 9:12"],["By one offering he hath perfected for ever","Hebrews 10:14"],["By whose stripes ye were healed","1 Peter 2:24"]]},
{g:"Living in Him",k:"",ph:["living in him", "in him", "in the lord", "abide in him", "abide in me", "abiding in him"],items:[
["Abide in me, and I in you","John 15:4-7"],["In him we live, and move, and have our being","Acts 17:28"],["Your labour is not in vain in the Lord","1 Corinthians 15:58"],["Be strong in the Lord","Ephesians 6:10"],["Rejoice in the Lord alway","Philippians 4:4"],["The high calling of God in Christ Jesus","Philippians 3:14"],["Walk ye in him: rooted and built up in him","Colossians 2:6-7"],["The will of God in Christ Jesus concerning you","1 Thessalonians 5:18"],["Be strong in the grace that is in Christ Jesus","2 Timothy 2:1"],["Abide in him","1 John 2:27-28"],["Every man that hath this hope in him","1 John 3:3"],["Whosoever abideth in him sinneth not","1 John 3:5-6"]]},
{g:"Christ in you",k:"",ph:["christ in you", "christ in me", "he in us", "he in me", "in you", "he liveth in me"],items:[
["Christ in you, the hope of glory","Colossians 1:27"],["Christ liveth in me","Galatians 2:20"],["If Christ be in you, the Spirit is life","Romans 8:9-11"],["The Spirit of truth shall be in you","John 14:16-17"],["We will make our abode with him","John 14:23"],["He that abideth in me, and I in him","John 15:5"],["I in them, and thou in me","John 17:22-23"],["The Spirit of God dwelleth in you","1 Corinthians 3:16"],["I will dwell in them, and walk in them","2 Corinthians 6:16"],["Jesus Christ is in you","2 Corinthians 13:5"],["Until Christ be formed in you","Galatians 4:19"],["That Christ may dwell in your hearts by faith","Ephesians 3:16-17"],["The power that worketh in us","Ephesians 3:20"],["He which hath begun a good work in you","Philippians 1:6"],["It is God which worketh in you","Philippians 2:13"],["Greater is he that is in you","1 John 4:4"]]},
{g:"But God",k:"",ph:["but god", "but the lord", "but thou o lord"],items:[
["God meant it unto good","Genesis 50:20"],["But thou, O Lord, art a shield for me","Psalm 3:3"],["But God will redeem my soul from the power of the grave","Psalm 49:15"],["But God is the strength of my heart","Psalm 73:26"],["But God is the judge","Psalm 75:7"],["But with God all things are possible","Matthew 19:26"],["But God raised him from the dead","Acts 13:30"],["But God was with him","Acts 7:9-10"],["But God commendeth his love toward us","Romans 5:8"],["But God hath chosen the foolish things","1 Corinthians 1:27"],["But God hath revealed them unto us by his Spirit","1 Corinthians 2:9-10"],["But God gave the increase","1 Corinthians 3:6-7"],["But God is faithful","1 Corinthians 10:13"],["But thanks be to God, which giveth us the victory","1 Corinthians 15:57"],["But God, who is rich in mercy","Ephesians 2:4-5"],["But God had mercy on him","Philippians 2:27"],["But the Lord is faithful","2 Thessalonians 3:3"]]},
{g:"Warnings",k:"warning warn warned beware take heed caution admonition admonish rebuke judgment judgement consequences sin repent repentance deceived",items:[
["Sin lieth at the door","Genesis 4:6-7"],["Beware that thou forget not the Lord","Deuteronomy 8:11-14"],["Be sure your sin will find you out","Numbers 32:23"],["The way of the ungodly shall perish","Psalm 1:4-6"],["Because I have called, and ye refused","Proverbs 1:24-31"],["Six things doth the Lord hate","Proverbs 6:16-19"],["There is a way which seemeth right","Proverbs 14:12"],["Pride goeth before destruction","Proverbs 16:18"],["He, that being often reproved hardeneth his neck","Proverbs 29:1"],["Woe unto them that call evil good","Isaiah 5:20-21"],["Your iniquities have separated between you and your God","Isaiah 59:1-2"],["The heart is deceitful above all things","Jeremiah 17:9-10"],["The watchman's warning","Ezekiel 33:7-9"],["Turn ye, turn ye from your evil ways","Ezekiel 33:11"],["Consider your ways","Haggai 1:5-7"],["Wide is the gate that leadeth to destruction","Matthew 7:13-14"],["Beware of false prophets","Matthew 7:15-20"],["Not every one that saith unto me, Lord, Lord","Matthew 7:21-23"],["The house built upon the sand","Matthew 7:26-27"],["Every idle word","Matthew 12:36-37"],["What is a man profited?","Matthew 16:26"],["Take heed that no man deceive you","Matthew 24:4-13"],["Watch therefore","Matthew 24:42-44"],["Beware of covetousness: the rich fool","Luke 12:15-21"],["Except ye repent, ye shall all likewise perish","Luke 13:3-5"],["Remember Lot's wife","Luke 17:32-33"],["The wages of sin is death","Romans 6:23"],["Be not deceived","1 Corinthians 6:9-11"],["Written for our admonition","1 Corinthians 10:11-12"],["God is not mocked","Galatians 6:7-8"],["The love of money is the root of all evil","1 Timothy 6:9-10"],["Perilous times shall come","2 Timothy 3:1-5"],["They will not endure sound doctrine","2 Timothy 4:3-4"],["How shall we escape, if we neglect so great salvation?","Hebrews 2:1-3"],["To day if ye will hear his voice, harden not your hearts","Hebrews 3:12-15"],["If we sin wilfully","Hebrews 10:26-31"],["Friendship of the world is enmity with God","James 4:4"],["False teachers among you","2 Peter 2:1-3"],["Love not the world","1 John 2:15-17"],["Try the spirits","1 John 4:1-3"],["Repent, and do the first works","Revelation 2:4-5"],["Thou art neither cold nor hot","Revelation 3:15-19"],["If any man shall add, or take away","Revelation 22:18-19"]]},
{g:"Instruction in righteousness",k:"instruction instructions instruct righteousness righteous right living holiness holy godly godliness reproof correction correct discipline doctrine teaching obedience upright conduct",items:[
["All scripture is profitable for instruction in righteousness","2 Timothy 3:16-17"],["The ten commandments","Exodus 20:1-17"],["Ye shall be holy","Leviticus 19:1-2"],["What doth the Lord require of thee?","Micah 6:8"],["Who shall abide in thy tabernacle?","Psalm 15:1-5"],["Clean hands, and a pure heart","Psalm 24:3-5"],["Depart from evil, and do good","Psalm 34:12-16"],["Wherewithal shall a young man cleanse his way?","Psalm 119:9-11"],["Teach me, O Lord, the way of thy statutes","Psalm 119:33-37"],["The instruction of wisdom, justice, and judgment","Proverbs 1:2-7"],["Keep thy heart with all diligence","Proverbs 4:23-27"],["Take fast hold of instruction","Proverbs 4:13-15"],["The path of the just is as the shining light","Proverbs 4:18"],["He is in the way of life that keepeth instruction","Proverbs 10:17"],["Whoso loveth instruction loveth knowledge","Proverbs 12:1"],["Righteousness exalteth a nation","Proverbs 14:34"],["Learn to do well","Isaiah 1:16-20"],["Sow to yourselves in righteousness","Hosea 10:12"],["Blessed are they which hunger and thirst after righteousness","Matthew 5:6"],["Except your righteousness shall exceed","Matthew 5:20"],["Seek ye first the kingdom of God, and his righteousness","Matthew 6:33"],["All things whatsoever ye would that men should do to you","Matthew 7:12"],["The righteousness of God by faith","Romans 3:21-24"],["Instruments of righteousness unto God","Romans 6:12-14"],["A living sacrifice, holy, acceptable","Romans 12:1-2"],["Let us walk honestly, as in the day","Romans 13:12-14"],["Awake to righteousness, and sin not","1 Corinthians 15:33-34"],["Made the righteousness of God in him","2 Corinthians 5:21"],["Put on the new man","Ephesians 4:22-32"],["Walk as children of light","Ephesians 5:8-11"],["Filled with the fruits of righteousness","Philippians 1:9-11"],["Whatsoever things are true","Philippians 4:8"],["Put on therefore bowels of mercies","Colossians 3:12-14"],["This is the will of God, even your sanctification","1 Thessalonians 4:3-7"],["Prove all things; abstain from all appearance of evil","1 Thessalonians 5:14-22"],["Follow after righteousness","1 Timothy 6:11-12"],["Teaching us to live soberly, righteously, and godly","Titus 2:11-14"],["The peaceable fruit of righteousness","Hebrews 12:11"],["Pure religion and undefiled","James 1:27"],["Be ye holy; for I am holy","1 Peter 1:14-16"],["Add to your faith virtue","2 Peter 1:5-8"],["He that doeth righteousness is righteous","1 John 3:7"]]},
{g:"The goodness of God",k:"goodness good god is good kindness bountiful generous gifts blessings taste and see",items:[
["God saw that it was very good","Genesis 1:31"],["I will make all my goodness pass before thee","Exodus 33:18-19"],["Abundant in goodness and truth","Exodus 34:6-7"],["O give thanks unto the Lord; for he is good","1 Chronicles 16:34"],["Goodness and mercy shall follow me","Psalm 23:6"],["Good and upright is the Lord","Psalm 25:7-8"],["To see the goodness of the Lord in the land of the living","Psalm 27:13-14"],["Oh how great is thy goodness","Psalm 31:19"],["The earth is full of the goodness of the Lord","Psalm 33:5"],["O taste and see that the Lord is good","Psalm 34:8-10"],["The goodness of God endureth continually","Psalm 52:1"],["Thou crownest the year with thy goodness","Psalm 65:9-11"],["No good thing will he withhold","Psalm 84:11-12"],["Thou, Lord, art good, and ready to forgive","Psalm 86:5"],["The Lord is good; his mercy is everlasting","Psalm 100:4-5"],["Who satisfieth thy mouth with good things","Psalm 103:2-5"],["Oh that men would praise the Lord for his goodness","Psalm 107:8-9"],["Thou art good, and doest good","Psalm 119:68"],["O give thanks, for he is good","Psalm 136:1"],["The Lord is good to all","Psalm 145:7-9"],["The great goodness toward the house of Israel","Isaiah 63:7"],["They shall be satisfied with my goodness","Jeremiah 31:12-14"],["Praise the Lord of hosts: for the Lord is good","Jeremiah 33:11"],["The Lord is good unto them that wait for him","Lamentations 3:25"],["Fear the Lord and his goodness","Hosea 3:5"],["The Lord is good, a strong hold in the day of trouble","Nahum 1:7"],["How great is his goodness","Zechariah 9:17"],["How much more shall your Father give good things","Matthew 7:9-11"],["There is none good but one, that is, God","Mark 10:18"],["The goodness of God leadeth thee to repentance","Romans 2:4"],["All things work together for good","Romans 8:28"],["He that spared not his own Son","Romans 8:32"],["Every good gift and every perfect gift","James 1:17"],["Ye have tasted that the Lord is gracious","1 Peter 2:2-3"]]},
{g:"The grace of God",k:"grace gracious unmerited favour saved by grace",items:[
["By grace are ye saved","Ephesians 2:8-9"],["My grace is sufficient for thee","2 Corinthians 12:9"],["Grace for grace","John 1:14-17"],["Where sin abounded, grace did much more abound","Romans 5:20-21"],["Justified freely by his grace","Romans 3:23-24"],["The grace of God that bringeth salvation","Titus 2:11-14"],["Come boldly unto the throne of grace","Hebrews 4:16"],["By the grace of God I am what I am","1 Corinthians 15:10"],["God giveth grace unto the humble","James 4:6"],["Ye know the grace of our Lord Jesus Christ","2 Corinthians 8:9"],["God is able to make all grace abound","2 Corinthians 9:8"],["Grow in grace","2 Peter 3:18"],["The God of all grace","1 Peter 5:10"],["Not under the law, but under grace","Romans 6:14"],["The riches of his grace","Ephesians 1:6-7"],["The Lord is gracious and full of compassion","Psalm 145:8-9"]]},
{g:"The faithfulness of God",k:"faithful faithfulness unchanging promises keeps his word trustworthy",items:[
["Great is thy faithfulness","Lamentations 3:22-23"],["A faithful God, which keepeth covenant","Deuteronomy 7:9"],["Thy faithfulness reacheth unto the clouds","Psalm 36:5"],["Thy faithfulness is unto all generations","Psalm 119:89-90"],["God is not a man, that he should lie","Numbers 23:19"],["There hath not failed one word","1 Kings 8:56"],["He is faithful that promised","Hebrews 10:23"],["If we believe not, yet he abideth faithful","2 Timothy 2:13"],["Faithful is he that calleth you","1 Thessalonians 5:23-24"],["God is faithful, by whom ye were called","1 Corinthians 1:9"],["He which hath begun a good work in you","Philippians 1:6"],["I am the Lord, I change not","Malachi 3:6"],["All the promises of God in him are yea","2 Corinthians 1:20"],["He will not suffer thy foot to be moved","Psalm 121:3-4"],["Not one thing hath failed","Joshua 23:14"]]},
{g:"The mercy of God",k:"mercy merciful mercies compassion pity forgiveness lovingkindness",items:[
["His mercy endureth for ever","Psalm 136:1"],["The Lord is merciful and gracious","Psalm 103:8-12"],["Goodness and mercy shall follow me","Psalm 23:6"],["According to his mercy he saved us","Titus 3:5"],["God, who is rich in mercy","Ephesians 2:4-5"],["His tender mercies are over all his works","Psalm 145:9"],["Have mercy upon me, O God","Psalm 51:1-2"],["He delighteth in mercy","Micah 7:18-19"],["Blessed are the merciful","Matthew 5:7"],["Be ye therefore merciful","Luke 6:36"],["Obtain mercy, and find grace to help","Hebrews 4:16"],["God be merciful to me a sinner","Luke 18:13-14"],["Through the Lord's mercies we are not consumed","Lamentations 3:22"],["Let us now fall into the hand of the Lord","2 Samuel 24:14"],["Mercy rejoiceth against judgment","James 2:13"],["His mercy is on them that fear him","Luke 1:50"]]},
{g:"The blood of Jesus",k:"blood of jesus blood of christ blood of the lamb cross redemption atonement covenant communion",items:[
["When I see the blood, I will pass over you","Exodus 12:13"],["It is the blood that maketh an atonement","Leviticus 17:11"],["My blood of the new testament","Matthew 26:26-28"],["Redeemed with the precious blood of Christ","1 Peter 1:18-19"],["Redemption through his blood","Ephesians 1:7"],["Made nigh by the blood of Christ","Ephesians 2:13"],["Peace through the blood of his cross","Colossians 1:20"],["Justified by his blood","Romans 5:9"],["The blood of Jesus cleanseth us from all sin","1 John 1:7"],["Washed us from our sins in his own blood","Revelation 1:5"],["By his own blood he entered in once","Hebrews 9:12-14"],["Without shedding of blood is no remission","Hebrews 9:22"],["Boldness to enter by the blood of Jesus","Hebrews 10:19-22"],["The blood of sprinkling","Hebrews 12:24"],["They overcame by the blood of the Lamb","Revelation 12:11"],["Thou hast redeemed us to God by thy blood","Revelation 5:9"],["Washed their robes in the blood of the Lamb","Revelation 7:14"]]},
{g:"The name of Jesus",k:"name of jesus name of the lord in jesus name his name power of the name",items:[
["Thou shalt call his name Jesus","Matthew 1:21"],["His name shall be called Wonderful","Isaiah 9:6"],["The name of the Lord is a strong tower","Proverbs 18:10"],["Whatsoever ye shall ask in my name","John 14:13-14"],["Ask, and ye shall receive","John 16:23-24"],["In the name of Jesus Christ of Nazareth rise up","Acts 3:6"],["None other name under heaven","Acts 4:10-12"],["A name which is above every name","Philippians 2:9-11"],["In my name shall they cast out devils","Mark 16:17-18"],["Where two or three are gathered in my name","Matthew 18:20"],["Whosoever shall call upon the name of the Lord","Romans 10:13"],["Do all in the name of the Lord Jesus","Colossians 3:17"],["Some trust in chariots, but we will remember the name of the Lord","Psalm 20:7"],["They that know thy name will put their trust in thee","Psalm 9:10"],["Hallowed be thy name","Matthew 6:9"],["Even the devils are subject unto us through thy name","Luke 10:17"]]},
{g:"The Holy Spirit",k:"holy spirit holy ghost spirit of god comforter anointing baptism of the spirit gifts of the spirit pentecost",items:[
["I will pour out my spirit upon all flesh","Joel 2:28-29"],["Another Comforter, the Spirit of truth","John 14:16-17"],["He shall teach you all things","John 14:26"],["He will guide you into all truth","John 16:13-14"],["Rivers of living water","John 7:37-39"],["Ye shall receive power","Acts 1:8"],["They were all filled with the Holy Ghost","Acts 2:1-4"],["The promise is unto you, and to your children","Acts 2:38-39"],["How much more shall your heavenly Father give","Luke 11:13"],["The Spirit itself beareth witness","Romans 8:14-16"],["The Spirit helpeth our infirmities","Romans 8:26-27"],["Your body is the temple of the Holy Ghost","1 Corinthians 6:19"],["The gifts of the Spirit","1 Corinthians 12:4-11"],["The fruit of the Spirit","Galatians 5:22-25"],["Be filled with the Spirit","Ephesians 5:18-20"],["Sealed with that holy Spirit of promise","Ephesians 1:13-14"],["Grieve not the holy Spirit of God","Ephesians 4:30"],["Where the Spirit of the Lord is, there is liberty","2 Corinthians 3:17-18"]]},
{g:"The favour of God",k:"favour favor favoured grace blessing goodness open doors",items:[
["For thou, Lord, wilt bless the righteous; with favour","Psalm 5:12"],["In his favour is life","Psalm 30:5"],["No good thing will he withhold","Psalm 84:11"],["Let the beauty of the Lord our God be upon us","Psalm 90:17"],["The set time to favour her is come","Psalm 102:13"],["Whoso findeth me findeth life, and shall obtain favour","Proverbs 8:35"],["So shalt thou find favour","Proverbs 3:3-4"],["A good man obtaineth favour","Proverbs 12:2"],["Noah found grace in the eyes of the Lord","Genesis 6:8"],["The Lord was with Joseph, and gave him favour","Genesis 39:21-23"],["I will give this people favour","Exodus 3:21"],["Esther obtained favour","Esther 2:17"],["God brought Daniel into favour","Daniel 1:9"],["Thou art highly favoured","Luke 1:28-30"],["Jesus increased in favour with God and man","Luke 2:52"],["Having favour with all the people","Acts 2:46-47"],["The acceptable year of the Lord","Luke 4:18-19"]]},
{g:"The word of God",k:"word of god scripture scriptures bible his word the word truth meditate",items:[
["In the beginning was the Word","John 1:1-5"],["Thy word is a lamp unto my feet","Psalm 119:105"],["Thy word have I hid in mine heart","Psalm 119:11"],["Man shall not live by bread alone","Matthew 4:4"],["The word of our God shall stand for ever","Isaiah 40:8"],["My word shall not return unto me void","Isaiah 55:10-11"],["The word of God is quick, and powerful","Hebrews 4:12"],["All scripture is given by inspiration of God","2 Timothy 3:16-17"],["Faith cometh by hearing","Romans 10:17"],["Heaven and earth shall pass away, but my words shall not","Matthew 24:35"],["He sent his word, and healed them","Psalm 107:20"],["This book of the law shall not depart out of thy mouth","Joshua 1:8"],["Be ye doers of the word","James 1:22-25"],["Holy men spake as moved by the Holy Ghost","2 Peter 1:19-21"],["The words that I speak unto you, they are spirit","John 6:63"],["Sanctify them through thy truth: thy word is truth","John 17:17"],["Let the word of Christ dwell in you richly","Colossians 3:16"],["The sword of the Spirit, which is the word of God","Ephesians 6:17"]]},
{g:"Faith",k:"faith believe believing trust trusting doubt unbelief mountain moving",items:[
["Now faith is the substance of things hoped for","Hebrews 11:1-3"],["Without faith it is impossible to please him","Hebrews 11:6"],["The just shall live by his faith","Habakkuk 2:4"],["Faith as a grain of mustard seed","Matthew 17:20"],["Have faith in God","Mark 11:22-24"],["Lord, I believe; help thou mine unbelief","Mark 9:23-24"],["Abraham staggered not at the promise","Romans 4:18-21"],["Justified by faith, we have peace with God","Romans 5:1-2"],["We walk by faith, not by sight","2 Corinthians 5:7"],["The shield of faith","Ephesians 6:16"],["Fight the good fight of faith","1 Timothy 6:12"],["The trial of your faith","1 Peter 1:6-7"],["This is the victory that overcometh the world, even our faith","1 John 5:4"],["Faith without works is dead","James 2:17-18"],["Jesus the author and finisher of our faith","Hebrews 12:2"],["Great faith: the centurion","Matthew 8:8-10"],["O ye of little faith","Matthew 14:28-31"],["Blessed are they that have not seen, and yet have believed","John 20:29"]]},
{g:"Peace",k:"peace peaceful calm rest quiet tranquillity anxious troubled",items:[
["Peace I leave with you","John 14:27"],["In me ye might have peace","John 16:33"],["The peace of God, which passeth all understanding","Philippians 4:6-7"],["Thou wilt keep him in perfect peace","Isaiah 26:3"],["The Prince of Peace","Isaiah 9:6-7"],["The Lord will bless his people with peace","Psalm 29:11"],["I will both lay me down in peace, and sleep","Psalm 4:8"],["Great peace have they which love thy law","Psalm 119:165"],["Being justified by faith, we have peace with God","Romans 5:1"],["He is our peace","Ephesians 2:14"],["Let the peace of God rule in your hearts","Colossians 3:15"],["The Lord of peace give you peace always","2 Thessalonians 3:16"],["Blessed are the peacemakers","Matthew 5:9"],["Follow peace with all men","Hebrews 12:14"],["The chastisement of our peace was upon him","Isaiah 53:5"],["Peace, be still","Mark 4:39"],["To be spiritually minded is life and peace","Romans 8:6"]]},
{g:"Joy",k:"joy rejoice rejoicing glad gladness happy happiness delight cheerful",items:[
["The joy of the Lord is your strength","Nehemiah 8:10"],["In thy presence is fulness of joy","Psalm 16:11"],["Weeping may endure for a night, but joy cometh","Psalm 30:5"],["Thou hast turned my mourning into dancing","Psalm 30:11-12"],["Restore unto me the joy of thy salvation","Psalm 51:12"],["They that sow in tears shall reap in joy","Psalm 126:5-6"],["This is the day which the Lord hath made","Psalm 118:24"],["With joy shall ye draw water out of the wells of salvation","Isaiah 12:2-3"],["Everlasting joy upon their heads","Isaiah 35:10"],["That your joy might be full","John 15:11"],["Your joy no man taketh from you","John 16:22-24"],["Rejoice in the Lord alway","Philippians 4:4"],["Count it all joy","James 1:2-4"],["Joy unspeakable and full of glory","1 Peter 1:8"],["The kingdom of God is righteousness, peace, and joy","Romans 14:17"],["For the joy that was set before him","Hebrews 12:2"],["Although the fig tree shall not blossom, yet I will rejoice","Habakkuk 3:17-18"],["A merry heart doeth good like a medicine","Proverbs 17:22"]]},
{g:"Hope",k:"hope hopeful hopeless future expectation encouragement",items:[
["I know the thoughts that I think toward you","Jeremiah 29:11"],["Hope thou in God","Psalm 42:11"],["My hope is in thee","Psalm 39:7"],["They that wait upon the Lord shall renew their strength","Isaiah 40:31"],["This I recall to my mind, therefore have I hope","Lamentations 3:21-24"],["Turn you to the strong hold, ye prisoners of hope","Zechariah 9:12"],["Hope maketh not ashamed","Romans 5:3-5"],["The God of hope fill you with all joy","Romans 15:13"],["Through patience and comfort of the scriptures might have hope","Romans 15:4"],["Christ in you, the hope of glory","Colossians 1:27"],["Which hope we have as an anchor of the soul","Hebrews 6:18-19"],["Begotten us again unto a lively hope","1 Peter 1:3-4"],["Looking for that blessed hope","Titus 2:13"],["Every man that hath this hope purifieth himself","1 John 3:2-3"],["Surely there is an end; thine expectation shall not be cut off","Proverbs 23:18"],["Abraham, who against hope believed in hope","Romans 4:18"]]},
{g:"The fear of the Lord",k:"fear of the lord fear of god reverence awe godly fear wisdom",items:[
["The fear of the Lord is the beginning of wisdom","Proverbs 9:10"],["The fear of the Lord is the beginning of knowledge","Proverbs 1:7"],["The fear of the Lord is to hate evil","Proverbs 8:13"],["The fear of the Lord prolongeth days","Proverbs 10:27"],["In the fear of the Lord is strong confidence","Proverbs 14:26-27"],["By the fear of the Lord are riches, and honour, and life","Proverbs 22:4"],["The secret of the Lord is with them that fear him","Psalm 25:14"],["The angel of the Lord encampeth round about them that fear him","Psalm 34:7-9"],["He will fulfil the desire of them that fear him","Psalm 145:19"],["The eye of the Lord is upon them that fear him","Psalm 33:18-19"],["Fear God, and keep his commandments","Ecclesiastes 12:13-14"],["What doth the Lord thy God require of thee?","Deuteronomy 10:12-13"],["Work out your own salvation with fear and trembling","Philippians 2:12-13"],["Serve God acceptably with reverence and godly fear","Hebrews 12:28-29"],["Walking in the fear of the Lord, and in the comfort of the Holy Ghost","Acts 9:31"],["Fear God. Honour the king","1 Peter 2:17"]]},
{g:"The glory of God",k:"glory glorious majesty presence shekinah glorify",items:[
["Shew me thy glory","Exodus 33:18-23"],["The glory of the Lord filled the house","2 Chronicles 7:1-3"],["The heavens declare the glory of God","Psalm 19:1"],["Lift up your heads, O ye gates","Psalm 24:7-10"],["Holy, holy, holy: the whole earth is full of his glory","Isaiah 6:1-3"],["Arise, shine; for thy light is come","Isaiah 60:1-3"],["The earth shall be filled with the knowledge of the glory","Habakkuk 2:14"],["We beheld his glory","John 1:14"],["The light of the knowledge of the glory of God","2 Corinthians 4:6"],["Changed into the same image from glory to glory","2 Corinthians 3:18"],["A far more exceeding and eternal weight of glory","2 Corinthians 4:17"],["All have sinned, and come short of the glory of God","Romans 3:23"],["The sufferings of this present time are not worthy to be compared","Romans 8:18"],["Do all to the glory of God","1 Corinthians 10:31"],["Glorify God in your body","1 Corinthians 6:20"],["Let your light so shine","Matthew 5:16"],["The city had no need of the sun","Revelation 21:23"]]},
{g:"Victory and overcoming",k:"victory victorious overcome overcomer overcoming triumph win conquerors breakthrough",items:[
["Thanks be to God, which giveth us the victory","1 Corinthians 15:57"],["More than conquerors through him that loved us","Romans 8:37"],["God always causeth us to triumph in Christ","2 Corinthians 2:14"],["Be of good cheer; I have overcome the world","John 16:33"],["Whatsoever is born of God overcometh the world","1 John 5:4-5"],["Greater is he that is in you","1 John 4:4"],["The battle is not yours, but God's","2 Chronicles 20:15-17"],["They began to sing, and the Lord set ambushments","2 Chronicles 20:21-22"],["The Lord shall fight for you","Exodus 14:13-14"],["The Lord your God goeth with you, to fight for you","Deuteronomy 20:4"],["Through God we shall do valiantly","Psalm 60:12"],["Having spoiled principalities and powers","Colossians 2:15"],["David and Goliath: the battle is the Lord's","1 Samuel 17:45-47"],["To him that overcometh will I grant to sit with me","Revelation 3:21"],["He that overcometh shall inherit all things","Revelation 21:7"],["Be not overcome of evil, but overcome evil with good","Romans 12:21"],["The breaker is come up before them","Micah 2:13"]]},
{g:"Eternal life and heaven",k:"eternal life everlasting life heaven paradise resurrection afterlife new jerusalem heavenly home",items:[
["Whosoever believeth in him should have everlasting life","John 3:16"],["He that heareth my word hath everlasting life","John 5:24"],["I give unto them eternal life","John 10:27-29"],["This is life eternal, that they might know thee","John 17:3"],["The gift of God is eternal life","Romans 6:23"],["He that hath the Son hath life","1 John 5:11-13"],["I go to prepare a place for you","John 14:2-3"],["I am the resurrection, and the life","John 11:25-26"],["Our conversation is in heaven","Philippians 3:20-21"],["A building of God, eternal in the heavens","2 Corinthians 5:1"],["To day shalt thou be with me in paradise","Luke 23:42-43"],["So shall we ever be with the Lord","1 Thessalonians 4:16-17"],["An inheritance incorruptible, reserved in heaven","1 Peter 1:3-4"],["Eye hath not seen, nor ear heard","1 Corinthians 2:9"],["A new heaven and a new earth","Revelation 21:1-5"],["They shall see his face","Revelation 22:1-5"],["Many that sleep in the dust shall awake","Daniel 12:2-3"],["I know that my redeemer liveth","Job 19:25-27"]]},
{g:"Fasting",k:"fast fasting fasted prayer and fasting humble yourselves",items:[
["Is not this the fast that I have chosen?","Isaiah 58:6-11"],["When ye fast, be not as the hypocrites","Matthew 6:16-18"],["This kind goeth not out but by prayer and fasting","Matthew 17:20-21"],["Turn ye even to me with all your heart, and with fasting","Joel 2:12-13"],["Jesus fasted forty days and forty nights","Matthew 4:1-4"],["When the bridegroom shall be taken from them, then shall they fast","Matthew 9:14-15"],["Esther: fast ye for me","Esther 4:15-16"],["Daniel set his face unto the Lord by prayer and fasting","Daniel 9:3"],["Daniel's three weeks of fasting","Daniel 10:2-12"],["Ezra proclaimed a fast","Ezra 8:21-23"],["Nehemiah fasted and prayed","Nehemiah 1:4"],["Nineveh proclaimed a fast","Jonah 3:5-10"],["Jehoshaphat proclaimed a fast","2 Chronicles 20:3-4"],["As they ministered to the Lord, and fasted","Acts 13:2-3"],["Prayed with fasting, they commended them to the Lord","Acts 14:23"],["Anna served God with fastings and prayers","Luke 2:36-37"]]},
{g:"The love of God: His love for us",k:"love of god loves loved loving lovingkindness charity mercy beloved grace compassion father",items:[
["God so loved the world","John 3:16-17"],["While we were yet sinners","Romans 5:5-8"],["Nothing shall separate us from the love of God","Romans 8:35-39"],["God is love","1 John 4:7-10"],["Behold, what manner of love","1 John 3:1"],["We love him, because he first loved us","1 John 4:16-19"],["Rich in mercy, for his great love","Ephesians 2:4-7"],["The breadth, and length, and depth, and height","Ephesians 3:17-19"],["He will rejoice over thee with singing","Zephaniah 3:17"],["I have loved thee with an everlasting love","Jeremiah 31:3"],["I have graven thee upon the palms of my hands","Isaiah 49:15-16"],["My kindness shall not depart from thee","Isaiah 54:10"],["His mercy endureth for ever","Psalm 136:1-3"],["As the heaven is high above the earth","Psalm 103:8-13"],["Thy lovingkindness is better than life","Psalm 63:3"],["How excellent is thy lovingkindness","Psalm 36:5-7"],["His compassions fail not","Lamentations 3:22-23"],["The Lord did set his love upon you","Deuteronomy 7:7-9"],["I drew them with bands of love","Hosea 11:1-4"],["I will love them freely","Hosea 14:4"],["His banner over me was love","Song of Songs 2:4"],["The Father himself loveth you","John 16:27"],["As the Father hath loved me, so have I loved you","John 15:9-11"],["Thou hast loved them, as thou hast loved me","John 17:23-26"],["The prodigal son","Luke 15:11-24"],["The good shepherd giveth his life","John 10:11-15"],["Who loved me, and gave himself for me","Galatians 2:20"],["The kindness and love of God our Saviour","Titus 3:4-7"],["Everlasting consolation and good hope","2 Thessalonians 2:16-17"],["Unto him that loved us","Revelation 1:5-6"],["Keep yourselves in the love of God","Jude 1:20-21"]]},
{g:"The love of God: loving Him and others",k:"love of god loves loved loving lovingkindness charity mercy beloved love one another neighbour enemies commandment",items:[
["Thou shalt love the Lord thy God","Deuteronomy 6:4-5"],["The great commandment","Matthew 22:36-40"],["If a man love me, he will keep my words","John 14:21-23"],["Lovest thou me? Feed my sheep","John 21:15-17"],["Love one another, as I have loved you","John 13:34-35"],["Greater love hath no man than this","John 15:12-14"],["Charity never faileth","1 Corinthians 13:1-13"],["Love your enemies","Matthew 5:43-48"],["If God so loved us, we ought also to love","1 John 4:11-12"],["He that loveth God love his brother also","1 John 4:20-21"],["Love in deed and in truth","1 John 3:16-18"],["Love is the fulfilling of the law","Romans 13:8-10"],["Let love be without dissimulation","Romans 12:9-10"],["Above all these things put on charity","Colossians 3:14"],["Charity shall cover the multitude of sins","1 Peter 4:8"],["Walk in love, as Christ hath loved us","Ephesians 5:1-2"],["By love serve one another","Galatians 5:13-14"],["The fruit of the Spirit is love","Galatians 5:22-23"],["The good Samaritan","Luke 10:25-37"],["In him verily is the love of God perfected","1 John 2:5"],["I love the Lord, because he hath heard my voice","Psalm 116:1-2"],["I will love thee, O Lord, my strength","Psalm 18:1-2"],["All things work together for good to them that love God","Romans 8:28"],["Prepared for them that love him","1 Corinthians 2:9"],["Direct your hearts into the love of God","2 Thessalonians 3:5"],["Love ye therefore the stranger","Deuteronomy 10:18-19"],["Let all your things be done with charity","1 Corinthians 16:14"]]},
{g:"The power of God: who He is",k:"power of god mighty might almighty omnipotent strength strong miracles miracle wonders impossible dunamis creation sovereign",items:[
["Is any thing too hard for the Lord?","Genesis 18:14"],["Ah Lord God! There is nothing too hard for thee","Jeremiah 32:17"],["I am the God of all flesh","Jeremiah 32:27"],["I know that thou canst do every thing","Job 42:2"],["He spake, and it was done","Psalm 33:6-9"],["He hath made the earth by his power","Jeremiah 10:12"],["Thine is the greatness, and the power","1 Chronicles 29:11-12"],["Power belongeth unto God","Psalm 62:11"],["Great is our Lord, and of great power","Psalm 147:5"],["The Lord strong and mighty","Psalm 24:8"],["The God that doest wonders","Psalm 77:14"],["Thy right hand, O Lord, is glorious in power","Exodus 15:6-11"],["The sea divided","Exodus 14:21-22"],["The fire of the Lord fell","1 Kings 18:36-39"],["The everlasting arms","Deuteronomy 33:26-27"],["His hand is not shortened","Isaiah 59:1"],["None can stay his hand","Daniel 4:34-35"],["Slow to anger, and great in power","Nahum 1:3"],["He calleth them all by names","Isaiah 40:26"],["With God all things are possible","Matthew 19:26"],["With God nothing shall be impossible","Luke 1:35-37"],["Even the wind and the sea obey him","Mark 4:39-41"],["All power is given unto me","Matthew 28:18"],["The power of the Lord was present to heal","Luke 5:17"],["By the word of his power","Hebrews 1:3"],["The Lord God omnipotent reigneth","Revelation 19:6"],["Thou art worthy to receive power","Revelation 4:11"]]},
{g:"The power of God: at work in you",k:"power of god mighty might almighty omnipotent strength strong miracles miracle wonders impossible dunamis holy spirit holy ghost anointing gospel resurrection",items:[
["He giveth power to the faint","Isaiah 40:29-31"],["Not by might, nor by power, but by my Spirit","Zechariah 4:6"],["Ye shall receive power","Acts 1:8"],["With great power gave the apostles witness","Acts 4:33"],["Full of power by the Spirit of the Lord","Micah 3:8"],["The power of God unto salvation","Romans 1:16"],["Christ the power of God","1 Corinthians 1:18-25"],["In demonstration of the Spirit and of power","1 Corinthians 2:4-5"],["The kingdom of God is in power","1 Corinthians 4:20"],["The exceeding greatness of his power","Ephesians 1:18-21"],["Exceeding abundantly above all we ask","Ephesians 3:16-21"],["My strength is made perfect in weakness","2 Corinthians 12:9-10"],["Treasure in earthen vessels","2 Corinthians 4:7"],["He liveth by the power of God","2 Corinthians 13:4"],["The Spirit that raised up Jesus","Romans 8:11"],["The power of his resurrection","Philippians 3:10"],["I can do all things through Christ","Philippians 4:13"],["Strengthened with all might","Colossians 1:10-11"],["Power, love and a sound mind","2 Timothy 1:7"],["Kept by the power of God","1 Peter 1:5"],["His divine power hath given us all things","2 Peter 1:3"],["Power over all the power of the enemy","Luke 10:19"],["These signs shall follow them that believe","Mark 16:17-20"]]},
{g:"The blessings of the law",k:"blessings blessing law laws obedience obey commandments statutes covenant moses deuteronomy 28 leviticus 26 blessed",items:[
["The blessings of Deuteronomy 28","Deuteronomy 28:1-14"],["The blessings of Leviticus 26","Leviticus 26:3-13"],["If ye hearken to these judgments","Deuteronomy 7:12-15"],["Rain in his due season","Deuteronomy 11:13-15"],["A blessing and a curse set before you","Deuteronomy 11:26-28"],["The Lord will rejoice over thee for good","Deuteronomy 30:8-10"],["Choose life","Deuteronomy 30:15-20"],["That it might be well with them","Deuteronomy 5:29-33"],["For our good always","Deuteronomy 6:24-25"],["That thou mayest prolong thy days","Deuteronomy 4:39-40"],["Ye shall dwell in the land in safety","Leviticus 25:18-19"],["He will take sickness away","Exodus 23:25-26"],["The Lord that healeth thee","Exodus 15:26"],["Then thou shalt have good success","Joshua 1:7-8"],["Blessed is the man","Psalm 1"],["The law of the Lord is perfect","Psalm 19:7-11"],["Blessed are the undefiled","Psalm 119:1-6"],["Great peace have they which love thy law","Psalm 119:165"],["Length of days, long life, and peace","Proverbs 3:1-4"],["Blessed is the man that feareth the Lord","Psalm 112:1-3"],["He that keepeth the law, happy is he","Proverbs 29:18"],["Not to destroy, but to fulfil","Matthew 5:17-19"],["The blessing of Abraham through Christ","Galatians 3:13-14"],["The law of the Spirit of life","Romans 8:1-4"],["A doer of the work shall be blessed","James 1:25"],["Blessed are they that do His commandments","Revelation 22:14"]]},
{g:"Silence and stillness before God",k:"keep silence silent stillness still quiet quietness quietly hush solitude solitary alone waiting on god meditation",items:[
["Be still, and know that I am God","Psalm 46:10"],["The Lord is in his holy temple: let all the earth keep silence","Habakkuk 2:20"],["Be silent, O all flesh, before the Lord","Zechariah 2:13"],["Truly my soul waiteth upon God","Psalm 62:1-2"],["My soul, wait thou only upon God","Psalm 62:5-6"],["Rest in the Lord, and wait patiently for him","Psalm 37:7"],["Quietly wait for the salvation of the Lord","Lamentations 3:25-28"],["A still small voice","1 Kings 19:11-13"],["Commune with your own heart upon your bed, and be still","Psalm 4:4"],["I have behaved and quieted myself","Psalm 131:2"],["In quietness and in confidence shall be your strength","Isaiah 30:15"],["Quietness and assurance for ever","Isaiah 32:17"],["He will rest in his love","Zephaniah 3:17"],["Keep silence before me, O islands","Isaiah 41:1"],["Hold thy peace at the presence of the Lord God","Zephaniah 1:7"],["Silence in heaven","Revelation 8:1"],["The Lord shall fight for you, and ye shall hold your peace","Exodus 14:13-14"],["Stand ye still, and see the salvation of the Lord","2 Chronicles 20:17"],["Stand thou still a while","1 Samuel 9:27"],["Stand still, and consider the wondrous works of God","Job 37:14"],["Better is a dry morsel, and quietness therewith","Proverbs 17:1"],["Better is an handful with quietness","Ecclesiastes 4:6"],["Study to be quiet","1 Thessalonians 4:11"],["A quiet and peaceable life","1 Timothy 2:1-2"],["A meek and quiet spirit","1 Peter 3:4"],["Peace, be still","Mark 4:39"],["Come ye yourselves apart, and rest a while","Mark 6:31"],["He went out into a solitary place, and there prayed","Mark 1:35"],["Pray to thy Father which is in secret","Matthew 6:6"]]},
{g:"Silence: holding your peace",k:"keep silence silent quiet hold my tongue mouth speech speaking words listening jesus was silent before his accusers",items:[
["A time to keep silence, and a time to speak","Ecclesiastes 3:7"],["Even a fool, when he holdeth his peace, is counted wise","Proverbs 17:27-28"],["He that refraineth his lips is wise","Proverbs 10:19"],["A man of understanding holdeth his peace","Proverbs 11:12"],["Whoso keepeth his mouth and his tongue","Proverbs 21:23"],["He that keepeth his mouth keepeth his life","Proverbs 13:3"],["Set a watch, O Lord, before my mouth","Psalm 141:3"],["I will keep my mouth with a bridle","Psalm 39:1-2"],["Swift to hear, slow to speak","James 1:19"],["Let thy words be few","Ecclesiastes 5:2"],["Teach me, and I will hold my tongue","Job 6:24"],["The prudent shall keep silence in that time","Amos 5:13"],["As a sheep before her shearers is dumb","Isaiah 53:7"],["Jesus held his peace","Matthew 26:62-63"],["He answered him to never a word","Matthew 27:12-14"],["When he was reviled, reviled not again","1 Peter 2:23"],["He answered him nothing","Luke 23:9"]]},
{g:"Silence: crying out and speaking up",k:"keep silence silent god seems silent unanswered prayer speak up do not be silent praise",items:[
["Be not silent to me","Psalm 28:1-2"],["Keep not thou silence, O God","Psalm 83:1"],["Keep not silence: O Lord, be not far from me","Psalm 35:22"],["Hold not thy peace at my tears","Psalm 39:12"],["Our God shall come, and shall not keep silence","Psalm 50:3"],["When I kept silence, my bones waxed old","Psalm 32:3-5"],["That my glory may sing praise to thee, and not be silent","Psalm 30:11-12"],["Ye that make mention of the Lord, keep not silence","Isaiah 62:6-7"],["Be not afraid, but speak, and hold not thy peace","Acts 18:9-10"],["The stones would immediately cry out","Luke 19:39-40"]]},
{g:"Life: anxiety and worry",k:"anxiety anxious worry worried worrying stress stressed overwhelmed panic nervous peace of mind",items:[
["Be careful for nothing","Philippians 4:6-7"],["Cast all your care upon Him","1 Peter 5:6-7"],["Take no thought for tomorrow","Matthew 6:31-34"],["Thy comforts delight my soul","Psalm 94:19"],["Perfect peace","Isaiah 26:3-4"],["Let not your heart be troubled","John 14:1"],["What time I am afraid, I will trust","Psalm 56:3-4"],["Heaviness in the heart","Proverbs 12:25"],["Which of you can add one cubit?","Luke 12:22-26"],["Pour out your heart before Him","Psalm 62:5-8"],["Be strong, fear not","Isaiah 35:3-4"],["I will lay me down in peace","Psalm 4:8"]]},
{g:"Life: fear",k:"fear afraid scared terror terrified courage brave dread frightened",items:[
["Fear thou not; I am with thee","Isaiah 41:10"],["Be strong and of a good courage","Joshua 1:9"],["The Lord is my light; whom shall I fear?","Psalm 27:1-3"],["I will fear no evil","Psalm 23:4"],["Not the spirit of fear","2 Timothy 1:7"],["He will not fail thee","Deuteronomy 31:6"],["The Lord is on my side","Psalm 118:6"],["I have called thee by thy name","Isaiah 43:1-2"],["Not the spirit of bondage again to fear","Romans 8:15"],["I will not fear what man shall do","Hebrews 13:5-6"],["Perfect love casteth out fear","1 John 4:18"],["Not afraid of evil tidings","Psalm 112:7"],["Peace, be still","Mark 4:37-40"],["Not afraid of the terror by night","Psalm 91:5-6"]]},
{g:"Life: grief and loss",k:"grief grieving loss death bereavement bereaved mourning funeral died dying widow widower sorrow heaven",items:[
["Nigh unto them of a broken heart","Psalm 34:18"],["Blessed are they that mourn","Matthew 5:4"],["I am the resurrection and the life","John 11:25-26"],["Sorrow not as others which have no hope","1 Thessalonians 4:13-18"],["No more death, neither sorrow","Revelation 21:4"],["The God of all comfort","2 Corinthians 1:3-4"],["Joy cometh in the morning","Psalm 30:5"],["Jesus wept","John 11:33-36"],["He will swallow up death in victory","Isaiah 25:8"],["Precious in the sight of the Lord","Psalm 116:15"],["Though He cause grief, yet will He have compassion","Lamentations 3:31-33"],["Neither death nor life shall separate us","Romans 8:38-39"],["In my Father's house are many mansions","John 14:1-3"],["Absent from the body, present with the Lord","2 Corinthians 5:1-8"],["O death, where is thy sting?","1 Corinthians 15:51-57"]]},
{g:"Life: when you feel low",k:"depressed depression sad sadness discouraged discouragement downcast hopeless despair low lonely loneliness alone tired weary",items:[
["Why art thou cast down, O my soul?","Psalm 42:5-11"],["He brought me up out of an horrible pit","Psalm 40:1-3"],["The Lord heareth and delivereth","Psalm 34:17-18"],["Elijah under the juniper tree","1 Kings 19:4-8"],["Cause me to hear thy lovingkindness in the morning","Psalm 143:7-8"],["His compassions fail not","Lamentations 3:21-26"],["The garment of praise for the spirit of heaviness","Isaiah 61:3"],["The lifter up of mine head","Psalm 3:3"],["He will not forsake thee","Deuteronomy 31:8"],["Turn thee unto me, for I am desolate","Psalm 25:16-17"],["God setteth the solitary in families","Psalm 68:5-6"],["I am with you alway","Matthew 28:20"],["The God of hope fill you with all joy","Romans 15:13"],["Come unto me, all ye that labour","Matthew 11:28-30"]]},
{g:"Life: temptation",k:"temptation tempted sin addiction lust purity struggle overcome pornography drinking",items:[
["A way to escape","1 Corinthians 10:13"],["Blessed is the man that endureth temptation","James 1:12-15"],["Tempted like as we are, yet without sin","Hebrews 4:15-16"],["Watch and pray","Matthew 26:41"],["Walk in the Spirit","Galatians 5:16-17"],["Let not sin reign","Romans 6:11-14"],["If we confess our sins","1 John 1:9"],["Thy word have I hid in mine heart","Psalm 119:9-11"],["Resist the devil, and he will flee","James 4:7-8"],["Flee youthful lusts","2 Timothy 2:22"],["Whoso confesseth and forsaketh","Proverbs 28:13"],["Who shall deliver me?","Romans 7:24-8:2"],["Jesus tempted in the wilderness","Matthew 4:1-11"],["Be sober, be vigilant","1 Peter 5:8-9"]]},
{g:"Life: anger",k:"anger angry temper rage wrath patience self-control bitterness",items:[
["Be ye angry, and sin not","Ephesians 4:26-32"],["Slow to speak, slow to wrath","James 1:19-20"],["A soft answer turneth away wrath","Proverbs 15:1"],["He that is slow to anger is better than the mighty","Proverbs 16:32"],["A fool uttereth all his mind","Proverbs 29:11"],["Put off anger, wrath, malice","Colossians 3:8"],["Cease from anger","Psalm 37:8"],["Be not hasty in thy spirit","Ecclesiastes 7:9"],["Great understanding","Proverbs 14:29"],["Overcome evil with good","Romans 12:17-21"]]},
{g:"Life: forgiving others",k:"forgive forgiveness forgiving offence offended hurt resentment reconcile reconciliation enemies",items:[
["If ye forgive men their trespasses","Matthew 6:14-15"],["The unforgiving servant","Matthew 18:21-35"],["Forbearing one another, forgiving one another","Colossians 3:12-13"],["Even as God for Christ's sake hath forgiven you","Ephesians 4:32"],["When ye stand praying, forgive","Mark 11:25"],["Love your enemies","Luke 6:27-36"],["Father, forgive them","Luke 23:34"],["Joseph forgives his brothers","Genesis 50:15-21"],["First be reconciled to thy brother","Matthew 5:23-24"],["Vengeance is mine","Romans 12:19"]]},
{g:"Life: marriage",k:"marriage married husband wife wedding spouse couple love relationship engaged",items:[
["It is not good that the man should be alone","Genesis 2:18-24"],["Husbands, love your wives","Ephesians 5:21-33"],["Charity suffereth long","1 Corinthians 13:4-8"],["A threefold cord","Ecclesiastes 4:9-12"],["Whoso findeth a wife","Proverbs 18:22"],["A virtuous woman","Proverbs 31:10-31"],["Heirs together of the grace of life","1 Peter 3:1-7"],["Wives, husbands","Colossians 3:18-19"],["Love is strong as death","Song of Songs 8:6-7"],["What God hath joined together","Mark 10:6-9"],["Marriage is honourable","Hebrews 13:4"],["Whither thou goest, I will go","Ruth 1:16-17"]]},
{g:"Life: children and parenting",k:"children child kids parenting parents mother father mum dad son daughter family raising teenager teenagers baby",items:[
["Train up a child","Proverbs 22:6"],["Teach them diligently unto thy children","Deuteronomy 6:5-9"],["Children, obey; fathers, provoke not","Ephesians 6:1-4"],["Children are an heritage of the Lord","Psalm 127:3-5"],["Fathers, provoke not your children","Colossians 3:20-21"],["Suffer the little children","Mark 10:13-16"],["Great shall be the peace of thy children","Isaiah 54:13"],["Whom the Lord loveth He correcteth","Proverbs 3:11-12"],["From a child thou hast known the scriptures","2 Timothy 3:14-15"],["Like as a father pitieth his children","Psalm 103:13"],["Jesus increased in wisdom","Luke 2:52"],["My spirit upon thy seed","Isaiah 44:3-4"]]},
{g:"Life: work and money",k:"work job career business money finance finances financial debt provision employment unemployed interview salary rent bills wealth",items:[
["Do it heartily, as to the Lord","Colossians 3:23-24"],["Commit thy works unto the Lord","Proverbs 16:3"],["My God shall supply all your need","Philippians 4:19"],["He giveth thee power to get wealth","Deuteronomy 8:18"],["Honour the Lord with thy substance","Proverbs 3:9-10"],["Prove me now herewith","Malachi 3:10"],["Treasures in heaven","Matthew 6:19-24"],["Godliness with contentment is great gain","1 Timothy 6:6-10"],["Be content with such things as ye have","Hebrews 13:5"],["The borrower is servant to the lender","Proverbs 22:7"],["Owe no man any thing, but to love","Romans 13:8"],["The hand of the diligent maketh rich","Proverbs 10:4"],["Whatsoever thy hand findeth to do","Ecclesiastes 9:10"],["I have not seen the righteous forsaken","Psalm 37:25"],["Faithful in that which is least","Luke 16:10-11"],["Wealth gotten by labour shall increase","Proverbs 13:11"]]},
{g:"Life: decisions and wisdom",k:"decision decisions choice choices wisdom guidance direction exams exam study studies school university will of god career",items:[
["Trust in the Lord with all thine heart","Proverbs 3:5-6"],["If any of you lack wisdom","James 1:5-6"],["I will instruct thee and teach thee","Psalm 32:8"],["This is the way, walk ye in it","Isaiah 30:21"],["A man's heart deviseth his way","Proverbs 16:9"],["A lamp unto my feet","Psalm 119:105"],["In the multitude of counsellors","Proverbs 11:14"],["Prove what is that good will of God","Romans 12:2"],["The steps of a good man","Psalm 37:23-24"],["God gave them knowledge and skill","Daniel 1:17-20"],["If thou seekest her as silver","Proverbs 2:1-6"],["Let the peace of God rule","Colossians 3:15"],["To every thing there is a season","Ecclesiastes 3:1-8"]]},
{g:"Life: I am more than this",k:"i'm i’m im i am more than this more than that more than what i am going through my situation circumstances my past mistakes identity who i am in christ who god says i am self worth value potential purpose destiny greatness greater better not my end story bigger more than enough",items:[
["The Lord is able to give thee much more than this","2 Chronicles 25:9"],["We are more than conquerors through him that loved us","Romans 8:35-37"],["Greater is he that is in you","1 John 4:4"],["I can do all things through Christ","Philippians 4:13"],["Exceeding abundantly above all that we ask or think","Ephesians 3:20"],["Eye hath not seen what God hath prepared","1 Corinthians 2:9-10"],["If any man be in Christ, he is a new creature","2 Corinthians 5:17"],["A chosen generation, a royal priesthood","1 Peter 2:9-10"],["Now are we the sons of God, and it doth not yet appear what we shall be","1 John 3:1-2"],["Heirs of God, and joint-heirs with Christ","Romans 8:16-18"],["We are his workmanship","Ephesians 2:10"],["I am fearfully and wonderfully made","Psalm 139:13-16"],["Let us make man in our image","Genesis 1:26-28"],["Crowned with glory and honour","Psalm 8:4-6"],["Before I formed thee in the belly I knew thee","Jeremiah 1:5-8"],["The Lord looketh on the heart","1 Samuel 16:7"],["Thou mighty man of valour","Judges 6:12-16"],["Christ in you, the hope of glory","Colossians 1:27"],["As he is, so are we in this world","1 John 4:17"],["Ye are the light of the world","Matthew 5:14-16"],["Ye are complete in him","Colossians 2:10"],["Raised up, and made to sit together in heavenly places","Ephesians 2:4-6"],["Changed into the same image from glory to glory","2 Corinthians 3:18"],["Greater works than these shall he do","John 14:12"],["The head, and not the tail","Deuteronomy 28:13"],["They shall reign in life","Romans 5:17"],["He hath made us kings and priests","Revelation 1:5-6"],["Always causeth us to triumph in Christ","2 Corinthians 2:14"],["The victory that overcometh the world","1 John 5:4-5"],["Our light affliction is but for a moment","2 Corinthians 4:16-18"],["He which hath begun a good work in you will perform it","Philippians 1:6"],["Forgetting those things which are behind","Philippians 3:12-14"],["Behold, I will do a new thing","Isaiah 43:18-19"],["Thoughts of peace, to give you an expected end","Jeremiah 29:11"],["Though thy beginning was small","Job 8:7"],["Who hath despised the day of small things","Zechariah 4:10"],["God hath chosen the weak things of the world","1 Corinthians 1:26-29"],["When my father and my mother forsake me","Psalm 27:10"],["He raiseth up the poor out of the dust","1 Samuel 2:8"],["The stone which the builders refused","Psalm 118:22-23"],["God meant it unto good","Genesis 50:20"],["God hath made me forget all my toil","Genesis 41:51-52"],["Jabez called on the God of Israel","1 Chronicles 4:9-10"],["Rejoice not against me, O mine enemy: when I fall, I shall arise","Micah 7:8"],["The glory of this latter house shall be greater","Haggai 2:9"],["Enlarge the place of thy tent","Isaiah 54:2-4"],["Arise, shine; for thy light is come","Isaiah 60:1-3"],["A crown of glory in the hand of the Lord","Isaiah 62:3-4"],["The path of the just is as the shining light","Proverbs 4:18"]]},
{g:"Life: sleep and rest",k:"sleep sleeping asleep slept sleepless sleeplessness insomnia bed bedtime night nights nighttime tonight goodnight tired weary restless nightmare nightmares bad dreams awake cant can't trouble struggling peaceful sleep for scriptures",items:[
["I will both lay me down in peace, and sleep","Psalm 4:8"],["I laid me down and slept; the Lord sustained me","Psalm 3:5-6"],["He giveth his beloved sleep","Psalm 127:1-2"],["Thy sleep shall be sweet","Proverbs 3:24-26"],["He that keepeth thee will not slumber","Psalm 121:3-4"],["Ye shall lie down, and none shall make you afraid","Leviticus 26:6"],["Thou shalt take thy rest in safety","Job 11:18-19"],["When thou sleepest, it shall keep thee","Proverbs 6:22"],["My sleep was sweet unto me","Jeremiah 31:25-26"],["The sleep of a labouring man is sweet","Ecclesiastes 5:12"],["Dwell safely, and sleep in the woods","Ezekiel 34:25"],["I will make them to lie down safely","Hosea 2:18"],["He maketh me to lie down in green pastures","Psalm 23:1-3"],["Under the shadow of the Almighty; not afraid of the terror by night","Psalm 91:1-6"],["I meditate on thee in the night watches","Psalm 63:5-7"],["In the night his song shall be with me","Psalm 42:8"],["Commune with your own heart upon your bed, and be still","Psalm 4:4"],["My flesh also shall rest in hope","Psalm 16:7-9"],["The angel of the Lord encampeth round about them","Psalm 34:7"],["Return unto thy rest, O my soul","Psalm 116:7"],["I have quieted myself, as a child","Psalm 131:1-3"],["The night shineth as the day","Psalm 139:11-12"],["When I awake, I am still with thee","Psalm 139:17-18"],["Let them sing aloud upon their beds","Psalm 149:5"],["Be still, and know that I am God","Psalm 46:10"],["My soul waiteth upon God","Psalm 62:1-2"],["Perfect peace, whose mind is stayed on thee","Isaiah 26:3"],["In returning and rest shall ye be saved","Isaiah 30:15"],["Quiet resting places","Isaiah 32:17-18"],["The beloved of the Lord shall dwell in safety","Deuteronomy 33:12"],["My presence shall go with thee, and I will give thee rest","Exodus 33:14"],["Jacob slept, and the Lord was in that place","Genesis 28:11-16"],["Elijah slept, and an angel touched him","1 Kings 19:5-6"],["Jesus was asleep in the storm","Mark 4:37-40"],["Peter was sleeping between two soldiers","Acts 12:5-7"],["I will give you rest","Matthew 11:28-30"],["Peace I leave with you","John 14:27"],["The peace of God shall keep your hearts and minds","Philippians 4:6-7"],["Casting all your care upon him","1 Peter 5:7"],["There remaineth a rest to the people of God","Hebrews 4:9-11"],["Joy cometh in the morning","Psalm 30:5"],["New every morning","Lamentations 3:22-23"]]},
{g:"Life: travel and safety",k:"travel travelling journey trip safety safe flight flying driving drive road protection holiday",items:[
["The Lord shall preserve thy going out","Psalm 121"],["He shall give His angels charge over thee","Psalm 91:9-12"],["I will keep thee in all places","Genesis 28:15"],["My presence shall go with thee","Exodus 33:14"],["When thou passest through the waters","Isaiah 43:2"],["Thou shalt walk in thy way safely","Proverbs 3:23-24"],["The wings of the morning","Psalm 139:9-10"],["The Lord, He it is that doth go before thee","Deuteronomy 31:8"],["The Lord bless thee, and keep thee","Numbers 6:24-26"],["Thou art my hiding place","Psalm 32:7"],["Ezra prays for a right way","Ezra 8:21-23"]]},
{g:"Life: waiting on God",k:"waiting wait patience patient delay timing trust",items:[
["They that wait upon the Lord","Isaiah 40:31"],["Wait on the Lord: be of good courage","Psalm 27:14"],["Rest in the Lord, and wait patiently","Psalm 37:7"],["The Lord is good unto them that wait","Lamentations 3:25-26"],["Though it tarry, wait for it","Habakkuk 2:3"],["My soul waiteth for the Lord","Psalm 130:5-6"],["If we hope for that we see not","Romans 8:24-25"],["Be patient, as the husbandman","James 5:7-8"],["In due season we shall reap","Galatians 6:9"],["He hath made every thing beautiful in His time","Ecclesiastes 3:11"],["I waited patiently for the Lord","Psalm 40:1"],["What He hath prepared for him that waiteth","Isaiah 64:4"],["The Lord is not slack concerning His promise","2 Peter 3:8-9"]]},
{g:"Life: thanksgiving and contentment",k:"thankful thanks thanksgiving gratitude grateful content contentment",items:[
["In every thing give thanks","1 Thessalonians 5:16-18"],["I have learned to be content","Philippians 4:11-13"],["Enter into His gates with thanksgiving","Psalm 100"],["O give thanks unto the Lord","Psalm 107:1"],["Be ye thankful","Colossians 3:15-17"],["The sacrifice of praise","Hebrews 13:15"],["Forget not all His benefits","Psalm 103:1-5"],["Having food and raiment","1 Timothy 6:6-8"],["Every good gift and every perfect gift","James 1:17"],["Giving thanks always for all things","Ephesians 5:20"]]},
{g:"Life: new in the faith",k:"new believer christian saved salvation born again baptism baptised gospel start basics beginner",items:[
["For God so loved the world","John 3:16-17"],["All have sinned","Romans 3:23-24"],["The gift of God is eternal life","Romans 6:23"],["If thou shalt confess with thy mouth","Romans 10:9-10"],["By grace are ye saved through faith","Ephesians 2:8-10"],["A new creature","2 Corinthians 5:17"],["Power to become the sons of God","John 1:12"],["Repent and be baptized","Acts 2:38-42"],["That ye may know that ye have eternal life","1 John 5:11-13"],["While we were yet sinners","Romans 5:8"],["Not by works of righteousness","Titus 3:5"],["Go ye therefore, and teach all nations","Matthew 28:18-20"],["A living sacrifice","Romans 12:1-2"]]},
{g:"Life: spiritual warfare",k:"spiritual warfare enemy enemies devil satan attack attacks demons battle witchcraft evil",items:[
["The whole armour of God","Ephesians 6:10-18"],["The weapons of our warfare","2 Corinthians 10:3-5"],["Resist the devil","James 4:7"],["Your adversary the devil","1 Peter 5:8-9"],["Power over all the power of the enemy","Luke 10:19"],["Greater is He that is in you","1 John 4:4"],["No weapon formed against thee shall prosper","Isaiah 54:17"],["The God of peace shall bruise Satan","Romans 16:20"],["They overcame by the blood of the Lamb","Revelation 12:11"],["He teacheth my hands to war","Psalm 144:1"],["The Lord your God goeth with you to fight","Deuteronomy 20:4"],["He shall stablish you, and keep you from evil","2 Thessalonians 3:3"]]},
{g:"Healing: God's promise to heal",k:"healing heal health sick sickness disease illness cure well jehovah rapha lord that healeth",items:[
["The Lord who heals you","Exodus 15:26"],["He will take sickness away","Exodus 23:25"],["No evil diseases","Deuteronomy 7:15"],["Who heals all your diseases","Psalm 103:2-4"],["He sent His word and healed them","Psalm 107:19-20"],["I cried and You healed me","Psalm 30:2"],["Heal me, O Lord","Jeremiah 17:14"],["I will restore health to you","Jeremiah 30:17"],["I will bring health and cure","Jeremiah 33:6"],["Healing in His wings","Malachi 4:2"],["Your health shall spring forth","Isaiah 58:8"],["I have heard your prayer: I will heal you","2 Kings 20:5"],["I kill and I make alive; I wound and I heal","Deuteronomy 32:39"]]},
{g:"Healing: by His stripes",k:"healing heal stripes cross atonement isaiah 53 bore our sicknesses",items:[
["He bore our griefs; by His stripes we are healed","Isaiah 53:4-5"],["He took our infirmities","Matthew 8:16-17"],["By whose stripes ye were healed","1 Peter 2:24"],["Look and live","Numbers 21:8-9"]]},
{g:"Healing: Jesus the healer",k:"healing heal miracles jesus heals sick blind lame leper",items:[
["Healing all manner of sickness","Matthew 4:23-24"],["“I will; be thou clean”","Matthew 8:2-3"],["The centurion's servant","Matthew 8:5-13"],["Peter's mother-in-law","Matthew 8:14-15"],["Moved with compassion, He healed","Matthew 14:14"],["The lame walked, the blind saw","Matthew 15:30-31"],["The woman who touched His garment","Mark 5:25-34"],["Jairus' daughter","Mark 5:35-43"],["Blind Bartimaeus","Mark 10:46-52"],["Power went out from Him and healed them all","Luke 6:19"],["The woman bent over for eighteen years","Luke 13:10-13"],["Ten lepers","Luke 17:11-19"],["The man at the pool of Bethesda","John 5:2-9"],["The man born blind","John 9:1-7"],["He went about healing all","Acts 10:38"],["The same yesterday, today and for ever","Hebrews 13:8"]]},
{g:"Healing: faith and healing",k:"healing heal faith believe thy faith hath made thee whole",items:[
["According to your faith be it unto you","Matthew 9:27-30"],["All things are possible to him that believeth","Mark 9:23-24"],["Have faith in God","Mark 11:22-24"],["Thy faith hath made thee whole","Luke 17:19"],["Faith in His name made this man strong","Acts 3:6-8"],["He had faith to be healed","Acts 14:8-10"],["Whatsoever ye ask in prayer, believing","Matthew 21:21-22"],["O woman, great is thy faith","Matthew 15:22-28"]]},
{g:"Healing: prayers for healing",k:"healing heal prayer pray for the sick anoint elders",items:[
["Call for the elders, pray, anoint","James 5:14-16"],["Have mercy upon me, for I am weak","Psalm 6:2-4"],["Heal my soul","Psalm 41:4"],["I wish above all things that thou mayest prosper and be in health","3 John 1:2"],["They shall lay hands on the sick","Mark 16:17-18"],["Heal the sick, freely give","Matthew 10:7-8"],["They anointed with oil many that were sick","Mark 6:12-13"],["Hezekiah's prayer","Isaiah 38:1-5"],["Abraham prayed, and God healed","Genesis 20:17"],["If My people pray, I will heal their land","2 Chronicles 7:14"]]},
{g:"Healing: strength and comfort in sickness",k:"healing sick sickness weak strength comfort suffering pain illness",items:[
["He gives power to the faint","Isaiah 40:28-31"],["Fear not, I am with thee","Isaiah 41:10"],["My grace is sufficient","2 Corinthians 12:7-10"],["God is the strength of my heart","Psalm 73:26"],["A very present help in trouble","Psalm 46:1-3"],["The Lord will strengthen him upon the bed","Psalm 41:1-3"],["The inward man is renewed day by day","2 Corinthians 4:16-18"],["Through the waters, I will be with thee","Isaiah 43:2"],["He shall cover thee with His feathers","Psalm 91:1-11"],["The peace of God shall keep your hearts","Philippians 4:6-7"],["All things work together for good","Romans 8:28"]]},
{g:"Healing: for the broken-hearted",k:"healing emotional inner healing broken heart grief sorrow mind peace",items:[
["He healeth the broken in heart","Psalm 147:3"],["Sent to heal the brokenhearted","Luke 4:18-19"],["Near to the broken-hearted","Psalm 34:17-19"],["Beauty for ashes","Isaiah 61:1-3"],["Come unto me, and I will give you rest","Matthew 11:28-30"],["My peace I give unto you","John 14:27"],["Cast thy burden upon the Lord","Psalm 55:22"],["He restoreth my soul","Psalm 23:1-4"],["God shall wipe away all tears","Revelation 21:4"],["Not a spirit of fear, but of a sound mind","2 Timothy 1:7"]]},
{g:"Healing: health and long life",k:"healing health long life wellbeing medicine merry heart",items:[
["With long life will I satisfy him","Psalm 91:14-16"],["Health to thy navel, marrow to thy bones","Proverbs 3:7-8"],["Life and health to all their flesh","Proverbs 4:20-22"],["A merry heart doeth good like a medicine","Proverbs 17:22"],["Pleasant words: health to the bones","Proverbs 16:24"],["I shall not die, but live","Psalm 118:17"],["Even to your old age I am He","Isaiah 46:4"],["Your youth is renewed like the eagle's","Psalm 103:5"],["Bodily exercise and godliness","1 Timothy 4:8"],["Your body is the temple of the Holy Ghost","1 Corinthians 6:19-20"]]},
{g:"Prayers of Paul",k:"pauline prayers paul's prayers apostle paul epistles",items:[
["For wisdom and revelation","Ephesians 1:15-23"],["To know the love of Christ","Ephesians 3:14-21"],["For love that abounds","Philippians 1:9-11"],["To be filled with knowledge of His will","Colossians 1:9-14"],["For love and holiness","1 Thessalonians 3:11-13"],["To be sanctified completely","1 Thessalonians 5:23-24"],["To be worthy of His calling","2 Thessalonians 1:11-12"],["For comfort and strength","2 Thessalonians 2:16-17"],["For the Lord's peace","2 Thessalonians 3:16"],["For unity and praise","Romans 15:5-6"],["For hope and joy","Romans 15:13"],["Thanksgiving for the church","1 Corinthians 1:4-9"],["For Israel's salvation","Romans 10:1"],["For partnership in the faith","Philemon 1:4-7"],["Grace, love and fellowship","2 Corinthians 13:14"]]},
{g:"Prayers of Jesus",k:"jesus christ prayers lord's prayer our father",items:[
["The Lord's Prayer","Matthew 6:9-13"],["Thanks to the Father","Matthew 11:25-26"],["The High Priestly Prayer","John 17:1-26"],["In Gethsemane","Matthew 26:36-46"],["At Lazarus' tomb","John 11:41-42"],["Prayers from the cross","Luke 23:34-46"],["Early in the morning, a solitary place","Mark 1:35"],["All night in prayer before choosing the twelve","Luke 6:12-13"],["Father, glorify thy name","John 12:27-28"],["I have prayed for thee","Luke 22:31-32"]]},
{g:"Prayers in the Old Testament",k:"old testament prayers intercession repentance",items:[
["Moses pleads for Israel","Exodus 32:11-14"],["Hannah's prayer","1 Samuel 2:1-10"],["Solomon asks for wisdom","1 Kings 3:5-14"],["Solomon dedicates the temple","1 Kings 8:22-30"],["Elijah on Mount Carmel","1 Kings 18:36-39"],["Hezekiah's prayer for deliverance","2 Kings 19:14-19"],["The prayer of Jabez","1 Chronicles 4:10"],["David's prayer of praise","1 Chronicles 29:10-13"],["Jehoshaphat's prayer","2 Chronicles 20:5-12"],["Nehemiah's prayer","Nehemiah 1:4-11"],["David's prayer of repentance","Psalm 51:1-17"],["Daniel's prayer of confession","Daniel 9:3-19"],["Jonah's prayer from the fish","Jonah 2:1-10"],["Habakkuk's prayer","Habakkuk 3:17-19"]]},
{g:"Prayers of the early church",k:"acts church prayers boldness",items:[
["Prayer for boldness","Acts 4:24-31"],["Stephen's last prayer","Acts 7:59-60"],["Prayer for Peter in prison","Acts 12:5-12"],["Choosing Matthias","Acts 1:14-26"],["Continuing in prayer","Acts 2:42-47"],["Sending out the seven","Acts 6:3-7"],["Peter raises Tabitha","Acts 9:36-42"],["Sending Paul and Barnabas","Acts 13:1-3"],["Paul and Silas sing at midnight","Acts 16:25-26"],["Paul prays with the Ephesian elders","Acts 20:32-38"]]},
{g:"Blessings and songs",k:"benediction blessing doxology song canticle magnificat",items:[
["The priestly blessing","Numbers 6:24-26"],["The song of Moses","Exodus 15:1-18"],["Mary's song (Magnificat)","Luke 1:46-55"],["Zechariah's song","Luke 1:68-79"],["Simeon's song","Luke 2:29-32"],["The God of peace equip you","Hebrews 13:20-21"],["To Him who is able","Jude 1:24-25"],["Glory in the church","Ephesians 3:20-21"]]},
{g:"Stories: beginnings and patriarchs",k:"stories old testament genesis",items:[
["Creation","Genesis 1:1-2:3"],["The fall","Genesis 3:1-24"],["Noah and the flood","Genesis 6:9-8:22"],["God's covenant rainbow","Genesis 9:8-17"],["The tower of Babel","Genesis 11:1-9"],["The call of Abram","Genesis 12:1-9"],["Abraham offers Isaac","Genesis 22:1-19"],["Jacob's ladder","Genesis 28:10-22"],["Jacob wrestles with God","Genesis 32:22-32"],["Joseph sold by his brothers","Genesis 37:1-36"],["Joseph forgives his brothers","Genesis 45:1-15"]]},
{g:"Stories: Moses to the kings",k:"stories old testament exodus judges kings",items:[
["The burning bush","Exodus 3:1-15"],["The Passover","Exodus 12:1-32"],["Crossing the Red Sea","Exodus 14:10-31"],["The Ten Commandments","Exodus 20:1-17"],["The walls of Jericho","Joshua 6:1-27"],["Gideon's call","Judges 6:11-24"],["Samson and Delilah","Judges 16:4-31"],["Ruth and Naomi","Ruth 1:1-22"],["God calls Samuel","1 Samuel 3:1-21"],["David and Goliath","1 Samuel 17:1-54"],["David and Bathsheba","2 Samuel 11:1-12:13"],["Elijah and the prophets of Baal","1 Kings 18:16-39"],["Elijah hears the gentle whisper","1 Kings 19:1-18"],["Naaman is healed","2 Kings 5:1-15"],["Esther's courage","Esther 4:1-17"]]},
{g:"Stories: prophets and exile",k:"stories old testament prophets daniel jonah",items:[
["Isaiah sees the Lord","Isaiah 6:1-8"],["The suffering servant","Isaiah 52:13-53:12"],["The fiery furnace","Daniel 3:1-30"],["Daniel in the lions' den","Daniel 6:1-28"],["Jonah runs from God","Jonah 1:1-17"],["The valley of dry bones","Ezekiel 37:1-14"],["Elijah fed by ravens","1 Kings 17:1-16"],["The widow's son raised","1 Kings 17:17-24"],["Elijah taken up to heaven","2 Kings 2:1-14"],["The widow's oil","2 Kings 4:1-7"],["Jeremiah at the potter's house","Jeremiah 18:1-6"],["The writing on the wall","Daniel 5:1-31"],["Nineveh repents","Jonah 3:1-10"],["Nehemiah rebuilds the wall","Nehemiah 2:11-20"],["Ezra reads the law","Nehemiah 8:1-12"]]},
{g:"Stories: the life of Jesus",k:"stories gospels jesus miracles",items:[
["The birth of Jesus","Luke 2:1-20"],["The wise men","Matthew 2:1-12"],["The boy Jesus in the temple","Luke 2:41-52"],["The baptism of Jesus","Matthew 3:13-17"],["The temptation in the wilderness","Matthew 4:1-11"],["Water into wine","John 2:1-11"],["Nicodemus","John 3:1-21"],["The woman at the well","John 4:1-42"],["The Beatitudes","Matthew 5:1-12"],["Jesus calms the storm","Mark 4:35-41"],["Feeding the five thousand","John 6:1-14"],["Walking on water","Matthew 14:22-33"],["The transfiguration","Matthew 17:1-13"],["Lazarus raised from the dead","John 11:1-44"],["Zacchaeus","Luke 19:1-10"],["The triumphal entry","Matthew 21:1-11"],["Jesus washes the disciples' feet","John 13:1-17"],["The Last Supper","Luke 22:7-23"],["The crucifixion","Luke 23:26-49"],["The resurrection","John 20:1-18"],["The road to Emmaus","Luke 24:13-35"],["Thomas believes","John 20:24-29"],["Breakfast by the sea","John 21:1-19"],["The Great Commission","Matthew 28:16-20"]]},
{g:"Parables of Jesus",k:"stories parables teachings of jesus",items:[
["The sower","Matthew 13:1-23"],["The good Samaritan","Luke 10:25-37"],["The lost sheep","Luke 15:1-7"],["The lost coin","Luke 15:8-10"],["The prodigal son","Luke 15:11-32"],["The wise and foolish builders","Matthew 7:24-27"],["The mustard seed","Matthew 13:31-32"],["The persistent widow","Luke 18:1-8"],["The Pharisee and the tax collector","Luke 18:9-14"],["The talents","Matthew 25:14-30"],["The ten virgins","Matthew 25:1-13"],["The unforgiving servant","Matthew 18:21-35"],["The wheat and the tares","Matthew 13:24-30"],["The hidden treasure and the pearl","Matthew 13:44-46"],["The workers in the vineyard","Matthew 20:1-16"],["The rich fool","Luke 12:13-21"],["The great supper","Luke 14:15-24"],["The rich man and Lazarus","Luke 16:19-31"],["The sheep and the goats","Matthew 25:31-46"]]},
{g:"The Sermon on the Mount",k:"teachings of jesus sermon on the mount beatitudes matthew 5 6 7",items:[
["The Beatitudes","Matthew 5:1-12"],["Salt and light","Matthew 5:13-16"],["Fulfilling the law","Matthew 5:17-20"],["Anger and making peace","Matthew 5:21-26"],["Turn the other cheek","Matthew 5:38-42"],["Love your enemies","Matthew 5:43-48"],["Giving in secret","Matthew 6:1-4"],["How to pray","Matthew 6:5-15"],["Fasting","Matthew 6:16-18"],["Treasures in heaven","Matthew 6:19-24"],["Do not worry","Matthew 6:25-34"],["Do not judge","Matthew 7:1-6"],["Ask, seek, knock","Matthew 7:7-12"],["The narrow gate","Matthew 7:13-14"],["Known by their fruits","Matthew 7:15-23"],["The wise and foolish builders","Matthew 7:24-29"]]},
{g:"The “I am” sayings",k:"teachings of jesus i am sayings john bread light door shepherd resurrection way vine",items:[
["I am the bread of life","John 6:35-40"],["I am the light of the world","John 8:12"],["Before Abraham was, I am","John 8:56-59"],["I am the door","John 10:7-10"],["I am the good shepherd","John 10:11-18"],["I am the resurrection and the life","John 11:25-27"],["I am the way, the truth and the life","John 14:6-7"],["I am the true vine","John 15:1-8"]]},
{g:"Key teachings of Jesus",k:"teachings of jesus commandments love forgive serve discipleship born again",items:[
["You must be born again","John 3:3-8"],["God so loved the world","John 3:16-21"],["Living water","John 4:13-14"],["The greatest commandment","Matthew 22:35-40"],["A new commandment: love one another","John 13:34-35"],["Love as I have loved you","John 15:9-17"],["Forgive seventy times seven","Matthew 18:21-22"],["The greatest is the servant","Mark 10:42-45"],["Take up your cross","Luke 9:23-26"],["Receive the kingdom like a child","Mark 10:13-16"],["Faith as a grain of mustard seed","Matthew 17:19-20"],["Count the cost","Luke 14:25-33"],["Render unto Caesar","Matthew 22:15-22"],["Watch and pray","Matthew 26:41"],["The Comforter will come","John 16:7-15"],["Peace I leave with you","John 14:25-27"]]},
{g:"Stories: the early church",k:"stories acts apostles",items:[
["The ascension","Acts 1:6-11"],["Pentecost","Acts 2:1-41"],["The lame man healed","Acts 3:1-10"],["Saul meets Jesus","Acts 9:1-19"],["Peter and Cornelius","Acts 10:1-48"],["Peter freed from prison","Acts 12:1-19"],["Paul and Silas in prison","Acts 16:16-34"],["Shipwreck","Acts 27:13-44"]]},
{g:"Prophecies about Jesus",k:"prophecy prophecies prophetic prophets messianic messiah fulfilled fulfilment fulfillment christ old testament",items:[
["The offspring of the woman · fulfilled in Galatians 4:4", "Genesis 3:15"],["A prophet like Moses · fulfilled in Acts 3:20-22", "Deuteronomy 18:15"],["Born of a virgin · fulfilled in Matthew 1:22-23", "Isaiah 7:14"],["A great light in Galilee · fulfilled in Matthew 4:12-16", "Isaiah 9:1-2"],["Wonderful Counsellor, Prince of Peace · fulfilled in Luke 1:31-33", "Isaiah 9:6-7"],["A Branch from Jesse · fulfilled in Luke 1:32-33", "Isaiah 11:1-5"],["A voice in the wilderness · fulfilled in Matthew 3:1-3", "Isaiah 40:3-5"],["The suffering servant · fulfilled in 1 Peter 2:21-25", "Isaiah 53:3-12"],["Anointed to preach good news · fulfilled in Luke 4:16-21", "Isaiah 61:1-2"],["The righteous Branch of David · fulfilled in Luke 1:68-71", "Jeremiah 23:5-6"],["A new covenant · fulfilled in Hebrews 8:6-13", "Jeremiah 31:31-34"],["The Son of man with the clouds · fulfilled in Matthew 26:63-64", "Daniel 7:13-14"],["The Spirit poured out · fulfilled in Acts 2:14-21", "Joel 2:28-32"],["Born in Bethlehem · fulfilled in Matthew 2:1-6", "Micah 5:2"],["The King on a donkey · fulfilled in Matthew 21:1-11", "Zechariah 9:9"],["Thirty pieces of silver · fulfilled in Matthew 27:3-10", "Zechariah 11:12-13"],["Him whom they pierced · fulfilled in John 19:31-37", "Zechariah 12:10"],["The messenger before Him · fulfilled in Mark 1:1-4", "Malachi 3:1"],["Betrayed by a friend · fulfilled in John 13:18-21", "Psalm 41:9"],["Forsaken, mocked and pierced · fulfilled in Matthew 27:35-46", "Psalm 22:1-18"],["Vinegar to drink · fulfilled in John 19:28-30", "Psalm 69:21"],["Not a bone broken · fulfilled in John 19:33-36", "Psalm 34:20"],["Not left in the grave · fulfilled in Acts 2:24-32", "Psalm 16:8-11"],["The stone the builders rejected · fulfilled in Matthew 21:42-44", "Psalm 118:22-23"],["Seated at God's right hand, a priest for ever · fulfilled in Hebrews 5:5-10", "Psalm 110:1-4"]]},
{g:"Prophecies fulfilled in Jesus",k:"prophecy prophecies fulfilled fulfilment fulfillment messiah christ gospels new testament",items:[
["The woman's offspring sent", "Galatians 4:4-5"],["Born of a virgin", "Matthew 1:18-23"],["Born in Bethlehem", "Matthew 2:1-6"],["The voice in the wilderness", "Matthew 3:1-3"],["Light dawns in Galilee", "Matthew 4:12-16"],["Good news to the poor", "Luke 4:16-21"],["The King comes on a donkey", "Matthew 21:1-11"],["The rejected stone", "Matthew 21:42-44"],["Betrayed by a friend", "John 13:18-21"],["Thirty pieces of silver", "Matthew 27:3-10"],["Silent before His accusers", "Matthew 27:11-14"],["Garments divided, forsaken", "Matthew 27:35-46"],["It is finished", "John 19:28-30"],["Not a bone broken, pierced", "John 19:31-37"],["Buried in a rich man's tomb", "Matthew 27:57-60"],["Raised from the dead", "Acts 2:22-32"],["The Spirit poured out", "Acts 2:14-21"],["Seated at God's right hand", "Hebrews 1:1-4"],["The prophet like Moses", "Acts 3:18-26"],["The new covenant", "Hebrews 8:6-13"]]},
{g:"Prophecies of Christ's return and the end",k:"prophecy prophecies end times last days second coming return rapture new heaven new earth eschatology",items:[
["Signs of His coming", "Matthew 24:29-31"],["Coming back the same way", "Acts 1:9-11"],["The dead in Christ rise", "1 Thessalonians 4:13-18"],["Changed in a moment", "1 Corinthians 15:51-57"],["New heavens and a new earth", "2 Peter 3:8-13"],["Awaking to everlasting life", "Daniel 12:1-3"],["The wolf and the lamb", "Isaiah 11:6-9"],["Swords into ploughshares", "Isaiah 2:2-4"],["Every knee shall bow", "Philippians 2:9-11"],["I come quickly", "Revelation 22:12-13"],["All things new", "Revelation 21:1-7"],["The river of life", "Revelation 22:1-5"]]},
{g:"Psalms of praise",k:"praise psalms psalm worship hallelujah adoration",items:[
["O Lord, how excellent is Thy name", "Psalm 8"],["The heavens declare the glory of God", "Psalm 19:1-6"],["Rejoice in the Lord, O ye righteous", "Psalm 33"],["I will bless the Lord at all times", "Psalm 34:1-10"],["Clap your hands, all ye people", "Psalm 47"],["Great is the Lord", "Psalm 48:1-3"],["Make a joyful noise unto God", "Psalm 66:1-12"],["Thy lovingkindness is better than life", "Psalm 63:1-8"],["It is a good thing to give thanks", "Psalm 92:1-5"],["O come, let us sing unto the Lord", "Psalm 95:1-7"],["Sing unto the Lord a new song", "Psalm 96"],["The Lord reigneth", "Psalm 97:1-6"],["Make a joyful noise, all the earth", "Psalm 98"],["Enter His gates with thanksgiving", "Psalm 100"],["Bless the Lord, O my soul", "Psalm 103"],["O Lord my God, Thou art very great", "Psalm 104:1-24"],["Praise ye the Lord, O ye servants", "Psalm 113"],["O praise the Lord, all ye nations", "Psalm 117"],["This is the day the Lord hath made", "Psalm 118:19-29"],["His mercy endureth for ever", "Psalm 136:1-9"],["I will praise Thee with my whole heart", "Psalm 138"],["Great is the Lord, greatly to be praised", "Psalm 145"],["Praise the Lord, O my soul", "Psalm 146"],["He healeth the broken in heart", "Psalm 147:1-11"],["Praise Him, all His angels", "Psalm 148"],["Sing a new song, let Israel rejoice", "Psalm 149:1-5"],["Let everything that hath breath praise the Lord", "Psalm 150"]]},
{g:"Psalms of thanksgiving",k:"thanksgiving thanks thankful gratitude psalms psalm praise",items:[
["Weeping for a night, joy in the morning", "Psalm 30"],["Thou crownest the year with Thy goodness", "Psalm 65"],["O give thanks, for He is good", "Psalm 107:1-9"],["Bless the Lord, and forget not", "Psalm 103:1-5"],["I will offer the sacrifice of thanksgiving", "Psalm 116:12-19"],["I love the Lord, because He hath heard", "Psalm 116:1-9"],["Our help is in the name of the Lord", "Psalm 124"],["The Lord hath done great things for us", "Psalm 126"],["I will be glad and rejoice in Thee", "Psalm 9:1-2"],["I waited patiently for the Lord", "Psalm 40:1-5"]]},
{g:"Well-known passages",k:"famous favourite passages chapters comfort",items:[
["The Lord is my shepherd","Psalm 23"],["Under His wings","Psalm 91"],["My help comes from the Lord","Psalm 121"],["You have searched me and known me","Psalm 139"],["Trust in the Lord","Proverbs 3:5-6"],["They will soar on wings like eagles","Isaiah 40:28-31"],["Fear not, I am with you","Isaiah 41:10"],["Plans to give you hope","Jeremiah 29:11-13"],["His mercies are new every morning","Lamentations 3:22-26"],["Be strong and courageous","Joshua 1:9"],["Come to Me, all who are weary","Matthew 11:28-30"],["Do not worry","Matthew 6:25-34"],["I am the way","John 14:1-6"],["Nothing can separate us","Romans 8:28-39"],["The love chapter","1 Corinthians 13"],["The fruit of the Spirit","Galatians 5:22-23"],["The armour of God","Ephesians 6:10-18"],["Rejoice and do not be anxious","Philippians 4:4-9"],["The hall of faith","Hebrews 11"],["Run the race","Hebrews 12:1-3"],["A new heaven and a new earth","Revelation 21:1-7"]]}
];

const STOPW=new Set(["of","the","a","an","in","on","for","to","and","about","with","verses","verse","scripture","scriptures","bible","passages","what","says"]);
const words=q=>{const w=q.toLowerCase().replace(/[’]/g,"'").replace(/'s\b/g,"").replace(/[^a-z0-9' ]/g," ").split(/\s+/).filter(Boolean),k=w.filter(x=>!STOPW.has(x));return k.length?k:w};
// Phrases such as "the Lord is…", "in Him", "through Him": their little words matter, so they're matched whole.
const phNorm=q=>q.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim();
const phIn=(t,p)=>(" "+phNorm(t)+" ").includes(" "+p+" ");
const phGroups=q=>{const p=phNorm(q),o=[];if(p)COLL.forEach((g,gi)=>{if(g.ph&&(phNorm(g.g)===p||g.ph.includes(p)))o.push(gi)});
  const lead=gi=>(phNorm(COLL[gi].g)+" ").startsWith(p+" ")?0:1;return o.sort((a,b)=>lead(a)-lead(b)||a-b)};
// Is this wording anywhere in the text on this device? (stops at the first verse; other translations: assume yes)
const phInText=q=>{if(isApi(ver)||!B)return true;const re=new RegExp("(^|[^a-z0-9])"+phNorm(q).split(" ").join("[^a-z0-9]+")+"([^a-z0-9]|$)","i");return B.some(bk=>bk.some(ch=>ch.some(t=>re.test(t))))};
const phAsked=q=>/(\.\.+|…)\s*$/.test(q)||phGroups(q).length>0;
function collMatches(q){
  const pg=phGroups(q);if(pg.length){const p=phNorm(q),groups=[...pg],items=[],seen=new Set(pg.flatMap(gi=>COLL[gi].items.map(i=>i[1])));
    COLL.forEach((g,gi)=>{if(pg.includes(gi))return;if(phIn(g.g,p))groups.push(gi);g.items.forEach(([t,r],ii)=>{if(!seen.has(r)&&phIn(t,p)){seen.add(r);items.push([gi,ii])}})});
    return{groups,items}}
  const w=words(q);if(!w.length)return{groups:[],items:[]};
  const has=(hay,ww)=>ww.every(x=>hay.includes(x.replace(/s$/,"")));
  const groups=[],items=[];
  COLL.forEach((g,gi)=>{if(has((g.g+" "+g.k).toLowerCase(),w))groups.push(gi);g.items.forEach(([t,r],ii)=>{if(has((t+" "+r).toLowerCase(),w))items.push([gi,ii])})});
  // collections whose name says what was searched come first ("favour" → The favour of God)
  const rank=gi=>{const n=groupName(COLL[gi].g).toLowerCase(),nw=new Set(words(n).map(x=>x.replace(/s$/,"")));return w.every(x=>nw.has(x.replace(/s$/,"")))?0:has(n,w)?1:2};
  groups.sort((a,b)=>rank(a)-rank(b)||a-b);
  return{groups,items};
}
const collChips=m=>m.groups.map(gi=>`<button data-grp="${gi}">${esc(COLL[gi].g)} <span class="muted">· ${COLL[gi].items.length}</span></button>`).join("")+m.items.slice(0,40).map(([gi,ii])=>`<button data-item="${gi}.${ii}">${esc(COLL[gi].items[ii][0])} <span class="muted">· ${esc(COLL[gi].items[ii][1])}</span></button>`).join("");
/* ---------- Promises of God: data/promises.json, by category and subject (built by tools/build_promises.py) ---------- */
let PROM=null;
async function promLoad(){if(!PROM)PROM=await getJSON("promises");return PROM}
const promCount=c=>c.s.reduce((n,x)=>n+x.r.length,0);
function promToday(){const all=[];PROM.forEach((c,ci)=>c.s.forEach((x,si)=>x.r.forEach(r=>all.push([ci,si,r]))));
  const d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);return all[(day*7919)%all.length]}
const promHero=()=>`<button class="promhero" data-prom="home"><b>Promises of God</b><span>${PROM?PROM.reduce((a,c)=>a+promCount(c),0)+" promises in "+PROM.length+" groups, such as provision, protection, healing and peace":"Promises from Scripture, by subject"}</span></button>`;
async function renderPromises(){collView=true;ctxTop="Promises";const el=$("#topBody");el.innerHTML='<p class="muted">Loading the promises…</p>';
  try{await promLoad()}catch(e){el.innerHTML='<div class="row"><button id="tBack">‹ Explore</button></div><div class="empty muted">Couldn\'t load the promises. Check your connection and try again.</div>';$("#tBack").onclick=()=>renderTopicHome($("#topIn").value);return}
  const n=PROM.reduce((a,c)=>a+promCount(c),0),[tci,,tr]=promToday();
  if(isApi(ver)&&!loadedRefs([tr]))try{await ensureRefs([tr])}catch(e){}
  el.innerHTML=`<div class="row"><button id="tBack">‹ Explore</button></div><h2>Promises of God</h2>
  <p class="muted" style="margin-top:0">${n} promises from Scripture, in ${PROM.length} groups. Open a group to hear its promises, or play one subject on repeat. “For all the promises of God in him are yea, and in him Amen.” (2 Corinthians 1:20)</p>
  <div class="promday"><div class="muted" style="font-size:13px">Promise for today · ${esc(PROM[tci].c)}</div><div class="r">${esc(label(tr))}</div><div class="t scrip">${esc(textOf(tr))}</div><div class="acts"><button class="pri" data-a="play" data-r="${tr}">Play</button><button data-a="add" data-r="${tr}">Add to playlist</button><button data-pc="${tci}">More on ${esc(PROM[tci].c.toLowerCase())}</button></div></div>
  <div class="promgrid">${PROM.map((c,ci)=>`<button class="promcat" data-pc="${ci}"><b>${esc(c.c)}</b><span>${esc(c.d)}</span><span class="muted">${promCount(c)} promises · ${c.s.map(x=>esc(x.t)).join(" · ")}</span></button>`).join("")}</div>`;
  $("#tBack").onclick=()=>renderTopicHome($("#topIn").value);window.scrollTo({top:$("#topBody").offsetTop-80})}
async function openPromCat(ci,si){await promLoad();const c=PROM[ci];if(!c)return;collView=true;const all=c.s.flatMap(x=>x.r),el=$("#topBody");
  if(isApi(ver)&&!loadedRefs(all)){el.innerHTML=loadingHTML;try{await ensureRefs(all)}catch(e){return apiErr(e,el)}}
  el.innerHTML=`<div class="row"><button id="pBack">‹ Promises</button></div><h2>${esc(c.c)}</h2><p class="muted" style="margin-top:0">${esc(c.d)} · ${all.length} promises</p><p id="prepStat" class="muted" style="font-size:13px"></p>
  <div class="row"><button class="pri" id="pcPlay">Play all</button><button id="pcSave">Save as playlist</button></div>
  <div class="chips">${c.s.map((x,i)=>`<button data-psj="${i}">${esc(x.t)} <span class="muted">· ${x.r.length}</span></button>`).join("")}</div>`+
  c.s.map((x,i)=>`<section class="promsub" id="ps${i}"><h3>${esc(x.t)}</h3><div class="row"><button data-psp="${i}">Play these</button><button data-pss="${i}">Save as playlist</button></div>${resultList(x.r)}</section>`).join("")+
  (PROM[ci+1]?`<div class="row" style="margin-top:18px"><button data-pc="${ci+1}">Next: ${esc(PROM[ci+1].c)} ›</button></div>`:"");
  const save=(name,refs)=>{lists.push({name,refs:refs.slice()});saveLists();renderLists();toast(`Saved “${name}” to your playlists`)};
  $("#pBack").onclick=()=>renderPromises();
  ctxTop=srcPath("Promises",c.c);$("#pcPlay").onclick=()=>setQueue(all,true,null,ctxTop);$("#pcSave").onclick=()=>save("Promises: "+c.c,all);
  el.querySelectorAll("[data-psj]").forEach(b=>b.onclick=()=>{const t=$("#ps"+b.dataset.psj);t&&window.scrollTo({top:t.offsetTop-80,behavior:"smooth"})});
  el.querySelectorAll("[data-psp]").forEach(b=>b.onclick=()=>setQueue(c.s[+b.dataset.psp].r,true,null,srcPath("Promises",c.c,c.s[+b.dataset.psp].t)));
  el.querySelectorAll("[data-pss]").forEach(b=>b.onclick=()=>save("Promises: "+c.s[+b.dataset.pss].t,c.s[+b.dataset.pss].r));
  warmRef(all[0],true);prepareRefs(all,true,1,"#prepStat");
  const t=si!=null&&$("#ps"+si);window.scrollTo({top:(t?t.offsetTop:$("#topBody").offsetTop)-80})}
// Explore search: matching promise groups and subjects
function promChips(q){if(!PROM||!q)return"";const w=q.split(/\s+/).filter(Boolean),has=h=>w.every(x=>h.includes(x.replace(/s$/,"")));const out=[];
  PROM.forEach((c,ci)=>{if(has(("promises "+c.c+" "+c.d).toLowerCase()))out.push(`<button data-pc="${ci}">${esc(c.c)} <span class="muted">· ${promCount(c)}</span></button>`);
    c.s.forEach((x,si)=>{if(has(("promise "+x.t).toLowerCase()))out.push(`<button data-pc="${ci}" data-ps="${si}">${esc(x.t)} <span class="muted">· ${esc(c.c)}</span></button>`)})});
  return out.length?`<h2>Promises of God</h2><div class="chips">${out.slice(0,30).join("")}</div>`:""}
// Explore home: eight sections. Each lists its groups from COLL (by name); Promises and Popular topics are special.
const SECT=[
 {id:"promises",n:"Promises",d:"What God has promised, by subject"},
 {id:"healing",n:"Healing",d:"God's promises to heal, Jesus the healer, prayer and comfort in sickness",k:"heal healing health sick sickness illness disease cure whole",all:true,g:["Healing: God's promise to heal", "Healing: by His stripes", "Healing: Jesus the healer", "Healing: faith and healing", "Healing: prayers for healing", "Healing: strength and comfort in sickness", "Healing: for the broken-hearted", "Healing: health and long life"]},
 {id:"life",n:"Scriptures for life",d:"Anxiety, fear, sleep, grief, temptation, marriage, children, work, decisions and more",g:["Life: anxiety and worry", "Life: fear", "Life: I am more than this", "Life: sleep and rest", "Life: grief and loss", "Life: when you feel low", "Life: temptation", "Life: anger", "Life: forgiving others", "Life: marriage", "Life: children and parenting", "Life: work and money", "Life: decisions and wisdom", "Life: travel and safety", "Life: waiting on God", "Life: thanksgiving and contentment", "Life: new in the faith", "Life: spiritual warfare"]},
 {id:"themes",n:"Bible themes",d:"The love, grace, mercy and power of God, the name and blood of Jesus, the Holy Spirit, faith, peace and more",g:["The love of God: His love for us", "The love of God: loving Him and others", "The goodness of God", "The grace of God", "The mercy of God", "The faithfulness of God", "The power of God: who He is", "The power of God: at work in you", "The glory of God", "The favour of God", "The fear of the Lord", "Instruction in righteousness", "Warnings", "The name of Jesus", "The blood of Jesus", "The Holy Spirit", "The word of God", "Faith", "Hope", "Peace", "Joy", "Victory and overcoming", "The blessings of the law", "Fasting", "Eternal life and heaven", "Silence and stillness before God", "Silence: holding your peace", "Silence: crying out and speaking up"]},
 {id:"phrases",n:"Bible phrases",d:"What Jesus has done for me: “In Him”, “Through Him”, “With Him”. Also “The Lord is…”, “God is…”, “But God” and more",g:["The Lord is…", "God is…", "He is able", "What Jesus has done for me", "In Him: what Jesus has done for me", "Through Him: what Jesus has done for me", "With Him: what Jesus has done for me", "By Him: what Jesus has done for me", "Living in Him", "Christ in you", "But God", "The “I am” sayings"]},
 {id:"plans",n:"Reading plans",d:"Bible in a year and more, read aloud day by day"},
 {id:"prayers",n:"Prayers",d:"Prayers of Jesus, Paul, the Old Testament and the early church",g:["Prayers of Jesus","Prayers of Paul","Prayers in the Old Testament","Prayers of the early church"]},
 {id:"stories",n:"Stories",d:"From creation to the early church",g:["Stories: beginnings and patriarchs","Stories: Moses to the kings","Stories: prophets and exile","Stories: the life of Jesus","Stories: the early church"]},
 {id:"teachings",n:"Teachings of Jesus",d:"The Sermon on the Mount, parables, the “I am” sayings and more",g:["The Sermon on the Mount","Parables of Jesus","The “I am” sayings","Key teachings of Jesus"]},
 {id:"prophecy",n:"Prophecies",d:"About Jesus, fulfilled in Him, and of His return",g:["Prophecies about Jesus","Prophecies fulfilled in Jesus","Prophecies of Christ's return and the end"]},
 {id:"worship",n:"Praise and worship",d:"Psalms of praise and thanksgiving, blessings and songs",g:["Psalms of praise","Psalms of thanksgiving","Blessings and songs"]},
 {id:"known",n:"Well-known passages",d:"Psalm 23, the love chapter, the armour of God and more",g:["Well-known passages"]},
 {id:"topics",n:"Popular topics",d:"Peace, fear, healing, guidance and thousands more"}];
const sectGroups=x=>(x.g||[]).map(n=>COLL.findIndex(c=>c.g===n)).filter(i=>i>=0);
const groupName=g=>{const t=g.replace(/^(Stories|Healing|Life): /,"");return t[0].toUpperCase()+t.slice(1)};
let EXSEC=null;
function sectCount(x){if(x.id==="plans")return PLANS.length+" plans";if(x.id==="promises")return PROM?PROM.reduce((a,c)=>a+promCount(c),0)+" promises":"";if(x.id==="topics")return TOP?Object.keys(TOP).length.toLocaleString("en-GB")+" topics":"";
  const n=sectGroups(x).reduce((a,gi)=>a+COLL[gi].items.length,0);return n+" passages"}
function exBack(){const q=$("#topIn").value.trim();if(EXSEC)renderSection(EXSEC);else renderTopicHome(q)}
function renderSection(id){const x=SECT.find(y=>y.id===id);if(!x)return renderTopicHome("");
  if(id==="promises"){EXSEC=null;return renderPromises()}
  if(id==="plans")return renderPlans();
  const gs=sectGroups(x);if(gs.length===1){EXSEC=null;openGroup(gs[0]);return}
  EXSEC=id;collView=true;ctxTop="";const el=$("#topBody");if(id==="healing")store.set("seenHealing",true);if(id==="life")store.set("seenLife",true);if(id==="themes")store.set("seenThemes",true);if(id==="phrases")store.set("seenPhrases",true);
  if(id==="topics"){el.innerHTML=`<div class="row"><button id="sxBack">‹ Explore</button></div><h2>Popular topics</h2><p class="muted" style="margin-top:0">${TOP?`Tap a topic, or type any subject in the box above to search all ${Object.keys(TOP).length.toLocaleString("en-GB")} topics.`:"Loading topics…"}</p><div class="chips">${FEAT.filter(t=>!TOP||TOP[t]).map(t=>`<button data-top="${esc(t)}">${esc(t)}</button>`).join("")}</div>`}
  else el.innerHTML=`<div class="row"><button id="sxBack">‹ Explore</button></div><h2>${esc(x.n)}</h2><p class="muted" style="margin-top:0">${esc(x.d)}</p>${x.all?`<div class="row"><button class="pri" id="sxAll">Play all ${gs.reduce((a,gi)=>a+COLL[gi].items.length,0)}</button><button id="sxSave">Save as playlist</button></div>`:""}<div class="promgrid">${gs.map(gi=>{const g=COLL[gi];return `<button class="promcat" data-grp="${gi}"><b>${esc(groupName(g.g))}</b><span class="muted">${g.items.length} passages · ${g.items.slice(0,4).map(i=>esc(i[0])).join(" · ")}${g.items.length>4?" …":""}</span></button>`}).join("")}</div>`;
  $("#sxBack").onclick=()=>{EXSEC=null;renderTopicHome("")};
  if($("#sxAll")){const refs=gs.flatMap(gi=>COLL[gi].items.map(i=>parseRef(i[1]))).filter(Boolean);
    $("#sxAll").onclick=async()=>{if(isApi(ver)){try{await ensureRefs(refs)}catch(e){return apiErr(e)}}setQueue(refs,true,"story",x.n)};
    $("#sxSave").onclick=()=>{lists.push({name:x.n+" scriptures",refs});saveLists();toast("Saved to Playlists")}}
  window.scrollTo({top:$("#topBody").offsetTop-80})}
function promDayHTML(){if(!PROM)return"";const[tci,,tr]=promToday();if(isApi(ver)&&!loadedRefs([tr]))return"";
  return `<div class="promday small"><div class="muted" style="font-size:13px">Promise for today · ${esc(PROM[tci].c)}</div><div class="r">${esc(label(tr))}</div><div class="t scrip">${esc(textOf(tr))}</div><div class="acts"><button class="pri" data-a="play" data-r="${tr}">Play</button><button data-prom="home">All promises</button></div></div>`}
function renderTopicHome(q){collView=false;EXSEC=null;ctxTop="";if(!PROM)promLoad().then(()=>{if(!collView)renderTopicHome($("#topIn").value)}).catch(()=>{});
  const el=$("#topBody");q=(q||"").trim().toLowerCase();
  if(!q){el.innerHTML=planHomeHTML()+promDayHTML()+`<div class="exgrid">${cfOn()?`<button class="extile" data-cfgo="1"><b>My confessions</b><span>Build them from a scripture, subject or topic</span><span class="muted">${CF.st.length} saved</span></button>`:""}${SECT.map(x=>`<button class="extile" data-sec="${x.id}"><b>${esc(x.n)}${x.id==="phrases"&&!store.get("seenPhrases",false)||x.id==="themes"&&!store.get("seenThemes",false)||x.id==="life"&&!store.get("seenLife",false)||x.id==="healing"&&!store.get("seenHealing",false)||x.id==="plans"&&!store.get("seenPlans",false)?' <span class="newtag">New</span>':""}</b><span>${esc(x.d)}</span><span class="muted">${sectCount(x)}</span></button>`).join("")}</div><p class="muted" style="font-size:14px">Or type above to search every promise, prayer, story and topic.</p>`;if(!TOP)getJSON("topics").then(t=>{TOP=t;if(!collView&&!$("#topIn").value.trim())renderTopicHome("")}).catch(()=>{});return}
  const m=collMatches(q);
  const keys=TOP?Object.keys(TOP):[];const hit=keys.filter(k=>k.includes(q)).sort((a,b)=>(b.startsWith(q)-a.startsWith(q))||a.length-b.length).slice(0,60);
  let h="";
  const sx=q.length>=3?SECT.filter(x=>x.n.toLowerCase().includes(q)||(x.k||"").split(" ").some(w=>w.startsWith(q))):[];
  if(sx.length)h+=`<div class="exgrid">${sx.map(x=>`<button class="extile" data-sec="${x.id}"><b>${esc(x.n)}</b><span>${esc(x.d)}</span><span class="muted">${sectCount(x)}</span></button>`).join("")}</div>`;
  if(!phGroups(q).length)h+=promChips(q);
  if(m.groups.length||m.items.length)h+=`<h2>Scripture collections</h2><div class="chips">${collChips(m)}</div>`;
  if(hit.length)h+=`<h2>Topics</h2><div class="chips">${hit.map(t=>`<button data-top="${esc(t)}">${esc(t)}</button>`).join("")}</div>`;
  if(phNorm(q).includes(" ")&&phInText(q))h+=`<h2>In the Bible text</h2><div class="chips"><button data-fph="${esc(q)}">Every verse with “${esc(phNorm(q))}”</button></div>`;
  el.innerHTML=h||`<div class="empty muted">Nothing matches “${esc(q)}”. Try a shorter word, or use Search to find it in the text.</div>`;
}
async function openRefs(title,sub,refs,titles){
  refs=refs.filter(r=>r&&expand(r).length);
  if(isApi(ver)&&!loadedRefs(refs)){$("#topBody").innerHTML=loadingHTML;try{await ensureRefs(refs)}catch(e){return apiErr(e,$("#topBody"))}}
  $("#topBody").innerHTML=`<div class="row"><button id="tBack">‹ Explore</button></div><h2>${esc(title)}</h2><p class="muted" style="margin-top:0">${esc(sub)}</p><p id="prepStat" class="muted" style="font-size:13px"></p><div class="row"><button class="pri" id="tPlay">Play all</button><button id="tSave">Save as playlist</button>${cfOn()?`<button id="tCf">Make a confession</button>`:""}</div>`+resultList(refs,null,titles);if($("#tCf"))$("#tCf").onclick=()=>cfPick("",refs,title);
  $("#tBack").onclick=exBack;if(EXSEC)$("#tBack").textContent="‹ "+SECT.find(y=>y.id===EXSEC).n;
  ctxTop=/ passages$/.test(sub)?srcPath(secOf(title)||(EXSEC&&SECT.find(y=>y.id===EXSEC).n),title):srcPath(secOf(sub),sub,title);
  $("#tPlay").onclick=()=>setQueue(refs,true,"story",ctxTop);
  $("#tSave").onclick=()=>{lists.push({name:title,refs});saveLists();renderLists();toast("Saved as a playlist")};
  collView=true;warmRef(refs[0],true);prepareRefs(refs,true,1,"#prepStat");window.scrollTo({top:$("#topBody").offsetTop-80});
}
function openGroup(gi){const g=COLL[gi];const it=g.items.map(([t,r])=>[t,parseRef(r)]).filter(x=>x[1]);openRefs(EXSEC?groupName(g.g):g.g,`${it.length} passages`,it.map(x=>x[1]),it.map(x=>x[0]))}
function openItem(gi,ii){const[t,r]=COLL[gi].items[ii];const ref=parseRef(r);if(ref)openRefs(t,COLL[gi].g,[ref],[t])}
async function openTopic(t){collView=true;
  const refs=(TOP[t]||[]).filter(r=>expand(r).length);
  if(isApi(ver)&&!loadedRefs(refs)){$("#topBody").innerHTML=loadingHTML;try{await ensureRefs(refs)}catch(e){return apiErr(e,$("#topBody"))}}window.scrollTo({top:$("#topBody").offsetTop-80});
  $("#topBody").innerHTML=`<div class="row"><button id="tBack">‹ Topics</button></div><h2>${esc(t[0].toUpperCase()+t.slice(1))}</h2><p class="muted" style="margin-top:0">${refs.length} passages, most helpful first.</p><p id="prepStat" class="muted" style="font-size:13px"></p><div class="row"><button class="pri" id="tPlay">Play all</button><button id="tSave">Save as playlist</button>${cfOn()?`<button id="tCf">Make a confession</button>`:""}</div>`+resultList(refs);if($("#tCf"))$("#tCf").onclick=()=>cfPick("",refs,t[0].toUpperCase()+t.slice(1));
  $("#tBack").onclick=exBack;if(EXSEC)$("#tBack").textContent="‹ "+SECT.find(y=>y.id===EXSEC).n;
  ctxTop=srcPath("Popular topics",t[0].toUpperCase()+t.slice(1));$("#tPlay").onclick=()=>setQueue(refs,true,"story",ctxTop);
  $("#tSave").onclick=()=>{lists.push({name:t[0].toUpperCase()+t.slice(1),refs});saveLists();renderLists();toast("Saved as a playlist")};
  prepareRefs(refs,true,1,"#prepStat");
}
$("#topBody").onclick=e=>{const b=e.target.closest("[data-top],[data-grp],[data-item],[data-prom],[data-pc],[data-sec],[data-plp],[data-fph],[data-cfgo]");if(!b)return;if(b.dataset.cfgo){CF.pick=null;CF.open="";cfGo();return}if(b.dataset.fph){$("#sIn").value=b.dataset.fph;$("#sMode").value="phrase";$("nav.tabs button[data-t=search]").click();$("#sForm").requestSubmit();return}if(b.dataset.plp){plPlay(b.dataset.plp,+b.dataset.pld);return}if(b.dataset.sec){renderSection(b.dataset.sec);return}if(b.dataset.prom){renderPromises();return}if(b.dataset.pc!=null){openPromCat(+b.dataset.pc,b.dataset.ps!=null?+b.dataset.ps:null);return}if(b.dataset.top)openTopic(b.dataset.top);else if(b.dataset.grp!=null)openGroup(+b.dataset.grp);else{const[g,i]=b.dataset.item.split(".");openItem(+g,+i)}};
$("#sBody").addEventListener("click",e=>{const b=e.target.closest("[data-grp],[data-item]");if(!b)return;tab("topics");if(b.dataset.grp!=null)openGroup(+b.dataset.grp);else{const[g,i]=b.dataset.item.split(".");openItem(+g,+i)}});
$("#topIn").oninput=e=>renderTopicHome(e.target.value);

/* ---------- search ---------- */
$("#sForm").onsubmit=async e=>{
  e.preventDefault();const q=$("#sIn").value.trim().toLowerCase();if(!q)return;if(await cfCode(q))return;
  const mode=phAsked(q)?"phrase":$("#sMode").value;if(mode==="mean"){semSearch(q);return}const words=q.split(/\s+/).filter(Boolean);const out=[];
  const api=isApi(ver);let SB=B;if(api){$("#sBody").innerHTML=loadingHTML;try{SB=await getJSON("kjv")}catch(err){return apiErr(err,$("#sBody"))}}
  const pq=phNorm(q),whole=pq.includes(" ");for(let b=0;b<66;b++)SB[b].forEach((ch,ci)=>ch.forEach((t,vi)=>{const l=t.toLowerCase();if(mode==="phrase"?(whole?phIn(t,pq):l.includes(q)):words.every(w=>l.includes(w)))out.push(`${b}.${ci+1}.${vi+1}`)}));
  const shown=out.slice(0,api?20:150);
  if(api&&shown.length){try{await ensureRefs(shown)}catch(err){return apiErr(err,$("#sBody"))}}
  const terms=mode==="phrase"&&whole?["\\b"+pq.split(" ").join("[^a-z0-9<>]+")+"\\b"]:(mode==="phrase"?[q]:words).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).map(w=>esc(w));
  const re=new RegExp("("+terms.join("|")+")","gi");
  const cm=collMatches(q);const cmH=cm.groups.length||cm.items.length?`<h2>Scripture collections</h2><div class="chips">${collChips(cm)}</div><h2>Verses</h2>`:"";
  let ph=[];if(!out.length){try{ph=await phraseFind(q);if(api&&ph.length)await ensureRefs(ph)}catch(err){ph=[]}}
  $("#sBody").innerHTML=(ph.length?cmH.replace("<h2>Verses</h2>",""):cmH)+phraseHTML(ph)+(ph.length&&cmH?"<h2>Verses</h2>":"")+(out.length?`<p class="muted">${api?`Searched the KJV wording; showing the first ${shown.length} of ${out.length.toLocaleString("en-GB")} matching verses in the ${ver.toUpperCase()}.`:`${out.length.toLocaleString("en-GB")} verses${out.length>150?", first 150 shown":""}.`}</p><div class="row"><button class="pri" id="sPlay">Play these</button><button id="sSave">Save as playlist</button></div>`+resultList(shown,t=>t.replace(re,"<mark>$1</mark>")):`<div class="empty muted">No verses contain that in the ${ver.toUpperCase()}. Different translations word things differently, so try another translation or fewer words.<p><button data-smean>Search by meaning instead</button></p></div>`);
  if(out.length){$("#sPlay").onclick=()=>setQueue(shown,true,"story",srcPath("Search","“"+q+"”"));$("#sSave").onclick=()=>pickList(shown)}
};

// ---- Closest wording: finds a well-known Bible phrase even when it's quoted from memory or a modern translation ----
const PMAP={thee:"you",thou:"you",ye:"you",thy:"your",thine:"your",mine:"my",unto:"to",hath:"has",hast:"have",doth:"does",dost:"do",saith:"says",shalt:"shall",wilt:"will",art:"are",spake:"spoke",our:"my",us:"me",we:"i",your:"my",you:"me",his:"my",him:"me",he:"i",whosoever:"whoever",nought:"nothing",naught:"nothing"};
const pStem=w=>{w=w.toLowerCase().replace(/[’']s$/,"").replace(/[^a-z0-9]/g,"");if(!w)return"";w=PMAP[w]||w;if(w.length>4)w=w.replace(/(eth|est)$/,"").replace(/ies$/,"y").replace(/(ing|ed|es|s)$/,"");return w};
// Popular modern wordings that the KJV puts differently. Only references are kept here.
const PCOMMON=[["i know the plans i have for you plans to prosper you and not to harm you give you hope and a future","23.29.11"],["do not be anxious about anything","49.4.6"],["cast all your anxiety on him because he cares for you","59.5.7"],["he will make your paths straight","19.3.6"],["his mercies are new every morning great is your faithfulness","24.3.22-24.3.23"],["love is patient love is kind","45.13.4"],["faith is confidence in what we hope for assurance about what we do not see","57.11.1"],["come to me all you who are weary and burdened and i will give you rest","39.11.28"],["even though i walk through the darkest valley i will fear no evil","18.23.4"],["those who hope in the lord will renew their strength soar on wings like eagles","22.40.31"],["the lord is close to the brokenhearted saves those crushed in spirit","18.34.18"],["there is a time for everything a season for every activity","20.3.1"],["nothing can separate us from the love of god","44.8.38-44.8.39"],["god is our refuge and strength an ever present help in trouble","18.46.1"],["my grace is sufficient for you my power is made perfect in weakness","46.12.9"],["the lord will fight for you you need only to be still","1.14.14"],["take heart i have overcome the world","42.16.33"],["whatever you do work at it with all your heart","50.3.23"],["do not conform to the pattern of this world","44.12.2"],["no eye has seen no ear has heard no mind has conceived","45.2.9"],["where two or three gather in my name","39.18.20"],["the name of the lord is a fortified tower the righteous run to it and are safe","19.18.10"],["he who began a good work in you will carry it on to completion","49.1.6"],["the thief comes only to steal and kill and destroy i have come that they may have life to the full","42.10.10"],["surely your goodness and love will follow me all the days of my life","18.23.6"],["the lord is my light and my salvation whom shall i fear","18.27.1"],["god is my strength and my shield","18.28.7"],["for i know whom i have believed","54.1.12"],["he gives strength to the weary","22.40.29"]];
const PH={};
async function phraseIndex(){if(PH.V)return PH;const kjv=await getJSON("kjv","King James Version");const V=[],R=[],df=new Map();
  for(let b=0;b<66;b++)kjv[b].forEach((ch,c)=>ch.forEach((t,v)=>{const w=t.split(/\s+/).map(pStem).filter(Boolean);V.push(w);R.push(`${b}.${c+1}.${v+1}`);new Set(w).forEach(x=>df.set(x,(df.get(x)||0)+1))}));
  PH.df=df;PH.R=R;PH.C=PCOMMON.map(([p,r])=>[p.split(/\s+/).map(pStem).filter(Boolean),r]);PH.V=V;return PH}
function pScore(qw,vw,idf,tot){const set=new Set(vw);let s=0;for(const w of qw)if(set.has(w))s+=idf(w);if(s<tot*0.45)return 0;
  const L=Array.from({length:qw.length+1},()=>new Int16Array(vw.length+1));
  for(let a=1;a<=qw.length;a++)for(let z=1;z<=vw.length;z++)L[a][z]=qw[a-1]===vw[z-1]?L[a-1][z-1]+1:Math.max(L[a-1][z],L[a][z-1]);
  const pos=new Map();vw.forEach((w,k)=>{if(!pos.has(w))pos.set(w,[]);pos.get(w).push(k)});let adj=0;
  for(let k=0;k+1<qw.length;k++){const a=pos.get(qw[k]),z=pos.get(qw[k+1]);if(a&&z&&a.some(x=>z.some(y=>y>x&&y-x<=2)))adj++}
  // longest stretch of the phrase that appears word for word
  let run=0;for(let a=0;a<qw.length;a++)for(const x of pos.get(qw[a])||[]){let k=0;while(a+k<qw.length&&vw[x+k]===qw[a+k])k++;if(k>run)run=k}
  return 0.4*s/tot+0.25*L[qw.length][vw.length]/qw.length+0.15*(qw.length>1?adj/(qw.length-1):1)+0.15*run/qw.length+0.05*Math.min(1,qw.length/vw.length)}
async function phraseFind(q){const P=await phraseIndex(),qw=q.split(/\s+/).map(pStem).filter(Boolean);if(qw.length<3)return[];
  const N=P.V.length,idf=w=>Math.log(1+N/((P.df.get(w)||0)+1)),tot=qw.reduce((a,w)=>a+idf(w),0),out=new Map();
  for(let i=0;i<N;i++){const s=pScore(qw,P.V[i],idf,tot);if(s>=0.6)out.set(P.R[i],s)}
  // a remembered modern wording counts if most of it is there; the score is scaled to its share of the full saying
  for(const[cw,r]of P.C){const s=pScore(qw,cw,idf,tot);if(s>=0.7&&(out.get(r)||0)<s+0.02)out.set(r,s+0.02)}
  return[...out].sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0])}
function phraseHTML(refs){return refs.length?`<h2>Closest wording</h2><p class="muted">Verses that read most like what you typed.</p>`+resultList(refs):""}
// ---- Meaning search: finds verses about an idea, even when the Bible words it differently ----
const SEM={files:["config.json","tokenizer.json","tokenizer_config.json","special_tokens_map.json","model_quantized.onnx"],size:34014426+711396+683+366+125+11943168+2577408,ok:store.get("semOk",false),ready:null,w:null,pend:{},n:0};
// Downloads (once) the meaning-search model and verse index into IndexedDB. onp(percent, bytes needed).
async function semFiles(onp=()=>{}){
  let wasm=await idbGet("ort-wasm-1.22");const got={};for(const n of SEM.files)got[n]=await idbGet("sem:"+n);let Eb=await idbGet("sem:E"),TEb=await idbGet("sem:TE");
  const miss=SEM.files.filter(n=>!got[n]),need=(wasm?0:WASM_SIZE)+(miss.length||!Eb||!TEb?SEM.size:0);let base=0;
  const prog=g=>onp(need?Math.min(99,Math.round((base+g)/need*100)):100,need);
  if(!wasm){wasm=await fetchBytes([BASE+"kk/ort/ort-wasm-simd-threaded.jsep.wasm"],prog);base+=WASM_SIZE;await idbPut("ort-wasm-1.22",wasm)}
  for(const n of miss){const b=await fetchBytes([BASE+"kk/sem/"+(n.endsWith(".onnx")?"onnx/":"")+n],prog);base+=b.size;await idbPut("sem:"+n,b);got[n]=b}
  if(!Eb){Eb=await fetchBytes([BASE+"data/meaning.bin"],prog);base+=Eb.size;await idbPut("sem:E",Eb)}
  if(!TEb){TEb=await fetchBytes([BASE+"data/topicmeaning.bin"],prog);base+=TEb.size;await idbPut("sem:TE",TEb)}
  let eng=await idbGet("sem-eng-1");
  if(!eng){const get=async f=>{const r=await fetch(BASE+"kk/"+f);if(!r.ok)throw new Error("download failed ("+r.status+")");return r.text()};
    eng={worker:await get("semworker.js"),tf:await get("transformers.min.js"),mjs:await get("ort/ort-wasm-simd-threaded.jsep.mjs")};await idbPut("sem-eng-1",eng)}
  SEM.ok=true;store.set("semOk",true);try{navigator.storage.persist()}catch(e){}
  onp(100,0);return{wasm,got,Eb,TEb,eng}}
function semLoad(onp=()=>{}){
  if(SEM.ready)return SEM.ready;
  SEM.ready=(async()=>{
    const{wasm,got,Eb,TEb,eng}=await semFiles(onp);
    const kjv=await getJSON("kjv","King James Version"),refs=[];for(let b=0;b<66;b++)kjv[b].forEach((ch,c)=>ch.forEach((t,v)=>refs.push(`${b}.${c+1}.${v+1}`)));
    if(!TOP)TOP=await getJSON("topics");
    const w=new Worker(URL.createObjectURL(new Blob([eng.worker],{type:"text/javascript"})),{type:"module"});SEM.w=w;
    const files={};for(const n of SEM.files)files[n]=await got[n].arrayBuffer();
    const [wb,E,TE]=await Promise.all([wasm.arrayBuffer(),Eb.arrayBuffer(),TEb.arrayBuffer()]);
    await new Promise((res,rej)=>{
      w.onmessage=e=>{const m=e.data;if(m.type==="ready")return res();const j=SEM.pend[m.id];delete SEM.pend[m.id];if(m.type==="done"&&j)j.res(m);else if(m.type==="error"){if(j)j.rej(new Error(m.msg));else rej(new Error(m.msg))}};
      w.onerror=e=>rej(new Error(e.message||"meaning search failed to start"));
      w.postMessage({type:"init",base:BASE,wasm:wb,files,eng,E,TE,names:Object.keys(TOP),topics:TOP,refs},[wb,E,TE]);
    });
    return true;
  })();
  SEM.ready.catch(()=>{SEM.ready=null});return SEM.ready;
}
function semAsk(q){const id=++SEM.n;return new Promise((res,rej)=>{SEM.pend[id]={res,rej};SEM.w.postMessage({type:"run",id,q})})}
async function semSearch(q,go){
  const el=$("#sBody");let ph=[];try{ph=await phraseFind(q)}catch(e){}
  if(isApi(ver)&&ph.length){try{await ensureRefs(ph)}catch(e){ph=[]}}const phH=phraseHTML(ph);
  if(!SEM.ok&&!SEM.ready){const mb=Math.round((SEM.size+(SEM.wasm?0:WASM_SIZE))/1048576);
    el.innerHTML=phH+`<div class="empty"><p>Meaning search finds verses about an idea, such as “God is my source” or “strength when I'm weak”, even when the Bible words it differently.</p><p class="muted">It needs a one-time download of about ${mb} MB, then works offline. Use Wi-Fi if you can.</p><button class="pri" id="semGet">Download and search</button></div>`;
    if(!go){$("#semGet").onclick=()=>semSearch(q,true);return}}
  el.innerHTML=phH+`<p class="muted" id="semStat">${SEM.ok?"Searching by meaning…":"Downloading meaning search…"}</p>`;
  try{await semLoad((p,need)=>{const s=$("#semStat");if(s)s.textContent=need?`Downloading meaning search… ${p}%`:"Starting meaning search…"})}catch(e){el.innerHTML=`<div class="empty muted">Download stopped: ${esc(e.message)}. Check the connection and search again.</div>`;return}
  const s=$("#semStat");if(s)s.textContent="Searching by meaning…";
  let r;try{r=await semAsk(q)}catch(e){el.innerHTML=`<div class="empty muted">Meaning search had a problem: ${esc(e.message)}</div>`;return}
  if($("#sIn").value.trim().toLowerCase()!==q)return;
  const api=isApi(ver),shown=r.refs.filter(x=>!ph.includes(x)).slice(0,api?20:40);
  if(api){try{await ensureRefs(shown)}catch(err){return apiErr(err,el)}}
  const cm=collMatches(q);
  el.innerHTML=(cm.groups.length||cm.items.length?`<h2>Prayers and stories</h2><div class="chips">${collChips(cm)}</div>`:"")+phH
    +(r.topics.length?`<h2>Related topics</h2><div class="chips">${r.topics.map(t=>`<button data-stop="${esc(t)}">${esc(t[0].toUpperCase()+t.slice(1))}</button>`).join("")}</div>`:"")
    +`<h2>${ph.length?"Similar in meaning":"Verses"}</h2><p class="muted">The ${shown.length} verses closest in meaning, best first.</p><div class="row"><button class="pri" id="sPlay">Play these</button><button id="sSave">Save as playlist</button></div>`+resultList(shown);
  $("#sPlay").onclick=()=>setQueue(shown,true,"story",srcPath("Search by meaning","“"+q+"”"));$("#sSave").onclick=()=>pickList(shown,q[0].toUpperCase()+q.slice(1));
}
idbGet("ort-wasm-1.22").then(w=>{SEM.wasm=!!w});
$("#sBody").addEventListener("click",e=>{const b=e.target.closest("[data-stop],[data-smean]");if(!b)return;if(b.dataset.smean!=null){$("#sMode").value="mean";$("#sForm").requestSubmit();return}tab("topics");openTopic(b.dataset.stop)});

/* ---------- reader ---------- */
let cur=store.get("where",[42,3]),selA=null,selB=null;
$("#bookSel").innerHTML=NAMES.map((n,i)=>`<option value="${i}">${n}</option>`).join("");
function fillCh(b){$("#chSel").innerHTML=B[b].map((_,i)=>`<option value="${i+1}">Chapter ${i+1}</option>`).join("")}
function showChapter(b,c,focusV){
  if(!B[b]||!B[b][c-1])return;cur=[b,c];store.set("where",cur);
  $("#bookSel").value=b;fillCh(b);$("#chSel").value=c;
  if(isApi(ver)&&!B[b][c-1].loaded){$("#verses").innerHTML=loadingHTML;const v=ver;ensureChapters([[b,c]]).then(()=>{if(ver===v&&cur[0]===b&&cur[1]===c)showChapter(b,c,focusV)}).catch(e=>apiErr(e,$("#verses")));return}
  wsUI();const bmS=new Set(chapRefs(marks.bm,b,c).map(r=>P(startOf(r))[2])),ntS={};chapRefs(marks.nt,b,c).forEach(r=>{ntS[P(startOf(r))[2]]=r});
  $("#verses").innerHTML=B[b][c-1].map((t,i)=>{const v=i+1,hl=marks.hl[vkey(b,c,v)];const pt=!(ST.on&&ST.kjvs)&&psSplit(b,c,v,t);return t?`${pt?`<p class="pstitle">${esc(pt[0])}</p>`:""}<p data-v="${v}"${hl?` class="hl-${hl}"`:""}><sup>${v}</sup>${pt?esc(pt[1]):stVerseHTML(b,c,v,t)}${bmS.has(v)?'<span class="mk" title="Bookmarked" aria-label="Bookmarked"> 🔖</span>':""}${MV.keys.has(mvKey(vkey(b,c,v)))?'<span class="mk" title="Your recording" aria-label="Your recording"> 🎙</span>':""}${ntS[v]?`<button type="button" class="ntb" data-note="${ntS[v]}" aria-label="Read your note">✎ note</button>`:""}</p>`:""}).join("")+citeHTML();
  renderChapNotes();
  selA=selB=null;paintSel();
  if(focusV){selA=focusV;paintSel();const p=$(`#verses [data-v="${focusV}"]`);p&&p.scrollIntoView({block:"center"})}
}
function warmSel(){try{warmRef(selRef(),false)}catch(e){}}
function selRef(){if(!selA)return null;const[b,c]=cur;const a=Math.min(selA,selB||selA),z=Math.max(selA,selB||selA);return a===z?`${b}.${c}.${a}`:`${b}.${c}.${a}-${b}.${c}.${z}`}
function paintSel(){
  const a=selA&&Math.min(selA,selB||selA),z=selA&&Math.max(selA,selB||selA);
  document.querySelectorAll("#verses p[data-v]").forEach(p=>p.classList.toggle("sel",!!selA&&+p.dataset.v>=a&&+p.dataset.v<=z));
  $("#selBar").classList.toggle("show",!!selA);if(selA)$("#selLbl").textContent=label(selRef());
  $("#selPart").style.display=$("#selRec").style.display=selA&&(!selB||selB===selA)?"":"none";
}
$("#verses").onclick=e=>{const nb=e.target.closest("[data-note]");if(nb){e.stopPropagation();editNote(nb.dataset.note);return}const p=e.target.closest("p[data-v]");if(!p)return;const v=+p.dataset.v;
  if(!selA||selB)selA=v,selB=null;else if(v===selA)selA=null;else selB=v;paintSel();clearTimeout(warmSel.t);warmSel.t=setTimeout(warmSel,600)};
$("#selPlay").onclick=()=>setQueue([selRef()],true,null,"Read");
if($("#selCf"))$("#selCf").onclick=()=>cfPick("",[selRef()]);
$("#selPart").onclick=()=>partSheet(selRef());
$("#selRec").onclick=()=>mvSheet(selRef());
$("#offOpen").onclick=()=>{savedView="off";store.set("savedView","off");tab("lists");renderLists()};
// Play part of a verse: tap the first and last word (or a suggested phrase), then play it on repeat.
function partSheet(ref,pre){
  const base=baseRef(ref);if(base.includes("-"))return;const[b,c,v]=P(base);const t=B[b]&&B[b][c-1]&&B[b][c-1][v-1];if(!t){toast("This verse isn't loaded yet");return}
  if(audioRule()==="none"){noAudio();return}
  const sp=psSplit(b,c,v,t),off=sp?vWords(sp[0]).length:0;// a Psalm title is left out of the picker; word numbers still count it
  const w=vWords(sp?sp[1]:t);let a=pre&&pre.v===ver?Math.max(0,pre.a-off):0,z=pre&&pre.v===ver?Math.max(0,pre.z-off):0,picking=false;
  // Suggested parts: the verse's own phrases, split at punctuation, with very short bits joined to the next.
  const sug=[];let st=1;
  w.forEach((x,i)=>{const n=i+1;if(/[,;:.?!)]["'”’)]*$/.test(x)||n===w.length){if(n-st+1<3&&n<w.length)return;sug.push([st,n]);st=n+1}});
  if(sug.length>1&&sug[sug.length-1][1]-sug[sug.length-1][0]<2){const l=sug.pop();sug[sug.length-1][1]=l[1]}
  const repNow=store.get("partRep","0");
  sheet(`<h2>Play part of ${esc(label(base))}</h2><p class="muted" style="margin-top:0">Tap the first word, then the last word${sug.length>1?", or choose a phrase":""}.</p>
  ${sug.length>1?`<div class="chips ptsug">${sug.map(([x,y])=>`<button data-pa="${x}" data-pz="${y}">${esc(w.slice(x-1,y).join(" "))}</button>`).join("")}</div>`:""}
  <div class="ptw" id="ptW">${w.map((x,i)=>`<button type="button" data-w="${i+1}">${esc(x)}</button>`).join("")}</div>
  <p id="ptSel" class="muted" style="min-height:1.4em"></p>
  <div class="row"><label class="muted" style="display:grid;gap:4px;font-size:13px">Repeat<select id="ptRep">${[["1","Once"],["3","3 times"],["5","5 times"],["10","10 times"],["0","Until I stop"]].map(([k,n])=>`<option value="${k}"${k===repNow?" selected":""}>${n}</option>`).join("")}</select></label></div>
  <div class="row"><button class="pri" id="ptPlay">Play</button><button id="ptAdd">Add to playlist</button><button id="ptAll">Whole verse</button><button id="ptRec">Record in my voice</button><button data-close>Cancel</button></div>`);
  const paint=()=>{$("#ptW").querySelectorAll("[data-w]").forEach(el=>{const i=+el.dataset.w;el.classList.toggle("on",!!a&&i>=a&&i<=z);el.classList.toggle("end",picking&&i===a)});
    $("#ptSel").textContent=!a?"Nothing chosen yet.":picking?"Now tap the last word.":`${z-a+1} word${z>a?"s":""}: “${w.slice(a-1,z).join(" ")}”`;
    $("#ptPlay").disabled=!a;$("#ptAdd").disabled=!a;$("#ptRec").disabled=!a};
  $("#ptW").onclick=e=>{const el=e.target.closest("[data-w]");if(!el)return;const i=+el.dataset.w;
    if(!picking){a=z=i;picking=true}else{if(i<a){z=a;a=i}else z=i;picking=false}paint()};
  $("#sheetIn").querySelectorAll("[data-pa]").forEach(el=>el.onclick=()=>{a=+el.dataset.pa;z=+el.dataset.pz;picking=false;paint()});
  const pref=()=>a===1&&z===w.length?base:`${base}~${a+off}~${z+off}~${ver}`;
  $("#ptRep").onchange=e=>store.set("partRep",e.target.value);
  $("#ptPlay").onclick=()=>{if(!a)return;const r=pref(),rp=$("#ptRep").value;store.set("partRep",rp);closeSheet();setQueue([r],true,{by:"verse",rep:rp,loop:"0"},"Play part")};
  $("#ptAdd").onclick=()=>{if(!a)return;pickList([pref()])};
  $("#ptAll").onclick=()=>{closeSheet();setQueue([base],true,null,"Read")};
  $("#ptRec").onclick=()=>{if(!a){toast("Choose the words first");return}mvSheet(pref())};
  paint()}
$("#selAdd").onclick=()=>pickList([selRef()]);
$("#selRel").onclick=()=>related(selRef());
$("#selMem").onclick=()=>{const r=selRef();if(r)memAdd(r)};$("#selHL").onclick=()=>markHL(selRef());$("#selBM").onclick=()=>{markBM(selRef())};$("#selNote").onclick=()=>editNote(selRef());
$("#selClear").onclick=()=>{selA=selB=null;paintSel()};
// "Copyright" links open the folded copyright section
document.addEventListener("click",e=>{const a=e.target.closest('a[href="#copyright"]');if(a){const d=$("#copyDet");if(d)d.open=true}});
if(location.hash==="#copyright"&&$("#copyDet"))$("#copyDet").open=true;
// On wide screens the Now playing list is open by default
if(matchMedia("(min-width:760px)").matches&&$("#queue"))$("#queue").open=true;
// Keyboard on computers: Space play/pause, arrows previous/next, Esc closes a sheet or clears the selection
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,typing=t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);
  if(e.key==="Escape"){if($("#sheet").classList.contains("show"))closeSheet();else if(CP.on)cpSet(false);else if(selA){selA=selB=null;paintSel()}return}
  if(typing||$("#sheet").classList.contains("show"))return;
  if(e.key===" "&&!(t&&t.tagName==="BUTTON")){e.preventDefault();$("#playBtn").click()}
  else if(e.key==="ArrowRight"){e.preventDefault();$("#nextBtn").click()}else if(e.key==="ArrowLeft"){e.preventDefault();$("#prevBtn").click()}});
$("#bookSel").onchange=e=>showChapter(+e.target.value,1);
$("#chSel").onchange=e=>showChapter(cur[0],+e.target.value);
$("#chNext").onclick=()=>{const[b,c]=cur;if(c<B[b].length)showChapter(b,c+1);else if(b<65)showChapter(b+1,1)};
$("#chPrev").onclick=()=>{const[b,c]=cur;if(c>1)showChapter(b,c-1);else if(b>0)showChapter(b-1,B[b-1].length)};
$("#goForm").onsubmit=async e=>{e.preventDefault();const r=parseRef($("#goIn").value);if(!r){toast("I couldn't read that reference");return}
  const s=P(r.split("-")[0]);if(isApi(ver)){$("#verses").innerHTML=loadingHTML;try{await ensureRefs([r])}catch(err){return apiErr(err,$("#verses"))}}showChapter(s[0],s[1]);
  if(r.includes("-")||$("#goIn").value.includes(":")){const e2=P((r.split("-")[1]||r.split("-")[0]));selA=s[2];selB=e2[1]===s[1]&&e2[2]!==s[2]?e2[2]:null;paintSel();const p=$(`#verses [data-v="${s[2]}"]`);p&&p.scrollIntoView({block:"center"})}};

/* ---------- highlights, bookmarks, notes and journal (kept on this phone) ---------- */
let marks=store.get("marks",{hl:{},bm:{},nt:{}}),journal=store.get("journal",[]),savedView=store.get("savedView","lists");
marks.hl=marks.hl||{};marks.bm=marks.bm||{};marks.nt=marks.nt||{};
const saveMarks=()=>store.set("marks",marks),saveJournal=()=>store.set("journal",journal);
const HLC={y:"Yellow",g:"Green",b:"Blue",p:"Pink"};
const fmtDate=t=>new Date(t).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
const vkey=(b,c,v)=>`${b}.${c}.${v}`;
const startOf=r=>baseRef(r).split("-")[0];
function chapRefs(o,b,c){return Object.keys(o).filter(r=>{const s=P(startOf(r));return s[0]===b&&s[1]===c})}
function markHL(ref){sheet(`<h2>Highlight ${esc(label(ref))}</h2><div class="row">${Object.keys(HLC).map(k=>`<button class="hlb hl-${k}" data-hl="${k}">${HLC[k]}</button>`).join("")}<button data-hl="">Remove</button></div><div class="row"><button data-close>Cancel</button></div>`);
  $("#sheetIn").querySelectorAll("[data-hl]").forEach(b=>b.onclick=()=>{const k=b.dataset.hl;expand(ref).forEach(([bb,c,v])=>{if(k)marks.hl[vkey(bb,c,v)]=k;else delete marks.hl[vkey(bb,c,v)]});saveMarks();closeSheet();showChapter(cur[0],cur[1]);toast(k?"Highlighted":"Highlight removed")})}
function markBM(ref){if(marks.bm[ref]){delete marks.bm[ref];toast("Bookmark removed")}else{marks.bm[ref]={t:Date.now()};toast("Bookmarked")}saveMarks();showChapter(cur[0],cur[1])}
function editNote(ref){const n=marks.nt[ref];
  sheet(`<h2>Note on ${esc(label(ref))}</h2><textarea id="ntX" rows="6" style="width:100%;font:16px/1.5 Figtree,sans-serif;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink)" placeholder="What is this verse saying to you?">${esc(n?n.x:"")}</textarea><div class="row" style="margin-top:10px"><button class="pri" id="ntOk">Save note</button>${n?'<button id="ntDel">Delete note</button>':""}<button data-close>Cancel</button></div>`);
  setTimeout(()=>$("#ntX").focus(),50);
  $("#ntOk").onclick=()=>{const x=$("#ntX").value.trim();if(x)marks.nt[ref]={x,t:Date.now()};else delete marks.nt[ref];saveMarks();closeSheet();showChapter(cur[0],cur[1]);renderChapNotes();toast(x?"Note saved":"Note removed")};
  if(n)$("#ntDel").onclick=()=>{delete marks.nt[ref];saveMarks();closeSheet();showChapter(cur[0],cur[1]);renderChapNotes();toast("Note deleted")}}
function editJournal(id,preset){const e=journal.find(j=>j.id===id),cr=preset?preset:flat[pos]?label(queue[flat[pos].qi]||vkey(flat[pos].b,flat[pos].c,flat[pos].v)):"";
  sheet(`<h2>${e?"Edit reflection":"Write a reflection"}</h2><label class="muted" style="display:grid;gap:4px;font-size:13px">About (optional)<input id="jRef" value="${esc(e?e.about||"":cr)}" placeholder="e.g. Psalm 23"></label><textarea id="jX" rows="8" style="width:100%;margin-top:10px;font:16px/1.5 Figtree,sans-serif;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink)" placeholder="What did God speak to you today?">${esc(e?e.x:"")}</textarea><div class="row" style="margin-top:10px"><button class="pri" id="jOk">Save</button>${e?'<button id="jDel">Delete</button>':""}<button data-close>Cancel</button></div>`);
  setTimeout(()=>$("#jX").focus(),50);
  $("#jOk").onclick=()=>{const x=$("#jX").value.trim();if(!x){toast("Write something first");return}const about=$("#jRef").value.trim();if(e){e.x=x;e.about=about;e.e=Date.now()}else journal.unshift({id:"j"+Date.now().toString(36),t:Date.now(),about,x});saveJournal();closeSheet();toast("Saved in your journal");if(savedView==="journal")renderLists()};
  if(e)$("#jDel").onclick=()=>{journal=journal.filter(j=>j.id!==id);saveJournal();closeSheet();renderLists();toast("Reflection deleted")}}
// Notes and bookmarks for the chapter on screen, shown beside the player on a wide (unfolded) screen.
function renderChapNotes(){const el=$("#chapNotes");if(!el)return;const[b,c]=cur;const nt=chapRefs(marks.nt,b,c),bm=chapRefs(marks.bm,b,c);
  el.innerHTML=`<h3 style="margin:0 0 6px;font-size:15px">In ${esc(NAMES[b])} ${c}</h3>`+(nt.length||bm.length?`<ul class="res">`+[...new Set([...nt,...bm])].sort((x,y)=>P(startOf(x))[2]-P(startOf(y))[2]).map(r=>`<li><div class="r">${esc(label(r))}${marks.bm[r]?" · bookmarked":""}</div>${marks.nt[r]?`<div style="font-size:15px;white-space:pre-wrap">${esc(marks.nt[r].x)}</div>`:""}<div class="acts">${marks.nt[r]?`<button data-en="${r}">Edit note</button>`:""}</div></li>`).join("")+`</ul>`:`<p class="muted" style="font-size:14px;margin:0">Tap a verse, then Note or Bookmark, and it will show here.</p>`);
  el.querySelectorAll("[data-en]").forEach(x=>x.onclick=()=>editNote(x.dataset.en))}

/* ---------- Saved tab: playlists, bookmarks, highlights, notes, journal, backup ---------- */
// ---- History: what has been played, kept on this phone ----
let hist=store.get("hist",[]);
function histNote(f){if(f.cf||store.get("histOff",false))return;const ref=queue[f.qi];if(!ref)return;const t=Date.now(),last=hist[0];
  if(last&&last.ref===ref&&t-last.t<6*36e5){last.t=t}else{hist.unshift({ref,t,v:ver});if(hist.length>500)hist.length=500}
  store.set("hist",hist);if(savedView==="hist"&&!$("#p-lists").hidden&&(!last||last.ref!==ref))renderLists()}
function dayLabel(t){const d=new Date(t),n=new Date(),k=x=>x.toDateString();if(k(d)===k(n))return"Today";const y=new Date(n);y.setDate(n.getDate()-1);if(k(d)===k(y))return"Yesterday";return d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:d.getFullYear()===n.getFullYear()?undefined:"numeric"})}
function renderHistory(el){const off=store.get("histOff",false);
  const top=`<h2>History</h2><div class="row"><button id="hClear"${hist.length?"":" disabled"}>Clear history</button><label style="display:flex;gap:8px;align-items:center;font-size:15px"><input type="checkbox" id="hOff" style="min-height:0;width:20px;height:20px"${off?" checked":""}> Pause history</label></div>`;
  const wire=()=>{$("#hOff").onchange=e=>{store.set("histOff",e.target.checked);toast(e.target.checked?"History paused: nothing new will be added":"History is on again")};
    if(hist.length)$("#hClear").onclick=()=>{sheet(`<h2>Clear your history?</h2><p>This removes the list of everything you've played on this phone. Your playlists, bookmarks, notes and journal are kept.</p><div class="row"><button class="pri" id="hcOk">Clear history</button><button data-close>Cancel</button></div>`);$("#hcOk").onclick=()=>{hist=[];store.set("hist",hist);closeSheet();renderLists();toast("History cleared")}};
    el.querySelectorAll("[data-hx]").forEach(b=>b.onclick=()=>{hist.splice(+b.dataset.hx,1);store.set("hist",hist);renderLists()})};
  if(!hist.length){el.innerHTML=top+`<div class="empty muted">${off?"History is paused.":"Passages you play will appear here, newest first."}</div>`;wire();return}
  const refs=[...new Set(hist.map(x=>x.ref))];
  if(isApi(ver)&&!loadedRefs(refs)){el.innerHTML=loadingHTML;ensureRefs(refs).then(renderLists).catch(e=>apiErr(e,el));return}
  let html=top,day="";
  hist.forEach((x,i)=>{const dl=dayLabel(x.t);if(dl!==day){html+=(day?"</ul>":"")+`<h3 style="margin:14px 0 2px;font-size:15px;color:var(--mut)">${esc(dl)}</h3><ul class="res">`;day=dl}
    const tx=textOf(x.ref);html+=`<li><div class="r">${esc(label(x.ref))} · ${esc(new Date(x.t).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}))}</div><div class="t scrip">${esc(tx.length>180?tx.slice(0,180)+"…":tx)}</div><div class="acts"><button data-a="play" data-r="${x.ref}">Play again</button><button data-a="read" data-r="${x.ref}">Open chapter</button><button data-hx="${i}" aria-label="Remove from history">Remove</button></div></li>`});
  el.innerHTML=html+"</ul>";wire()}
const SAVED=[["lists","Playlists"],["mem","Memorise"],["cf","Confessions"],["hist","History"],["bm","Bookmarks"],["hl","Highlights"],["nt","Notes"],["journal","Journal"],["mv","My voice"],["off","Offline"],["backup","Backup"],["acct","Account"]];
function renderLists(){
  if(savedView==="cf"&&!cfOn())savedView="lists";
  $("#savedNav").innerHTML=SAVED.filter(x=>x[0]!=="cf"||cfOn()).map(([k,n])=>`<button data-sv="${k}" aria-pressed="${savedView===k}">${n}${k==="mem"&&memDueN()?` · ${memDueN()}`:""}</button>`).join("");
  $("#savedNav").querySelectorAll("[data-sv]").forEach(b=>b.onclick=()=>{savedView=b.dataset.sv;store.set("savedView",savedView);openList=-1;renderLists()});
  if(savedView==="lists")return renderPlaylists();
  const el=$("#lBody");
  if(savedView==="mem")return memRender(el);
  if(savedView==="cf")return cfRender(el);
  if(savedView==="hist")return renderHistory(el);
  if(savedView==="acct")return syRender(el);
  if(savedView==="mv")return mvRender(el);
  if(savedView==="off")return offRender(el);
  if(savedView==="backup"){
    const n=`${lists.length} playlist${lists.length===1?"":"s"}, ${Object.keys(marks.bm).length} bookmark${Object.keys(marks.bm).length===1?"":"s"}, ${hlGroups().length} highlight${hlGroups().length===1?"":"s"}, ${Object.keys(marks.nt).length} note${Object.keys(marks.nt).length===1?"":"s"}, your history and ${journal.length} journal entr${journal.length===1?"y":"ies"}`;
    el.innerHTML=`<h2>Backup and restore</h2><p>Save a backup file of your ${n}, plus your settings. Keep it somewhere safe, such as Google Drive or email it to yourself. You can restore it on a new phone, or if this one's storage is cleared.</p><p class="muted" style="font-size:14px">Your API.Bible, Google and Microsoft keys are not included, for safety. Your own recordings (My voice) are included. Computer voice readings aren't; they're made again as you listen.</p><div class="row"><button class="pri" id="bkSave">Save a backup</button><button id="bkLoad">Restore from a backup</button></div><input type="file" id="bkIn" accept=".json,application/json" hidden><p class="muted" style="font-size:14px">${store.get("lastBackup",0)?"Last backup: "+fmtDate(store.get("lastBackup",0)):"No backup saved on this phone yet."}</p>`;
    $("#bkSave").onclick=backupSave;$("#bkLoad").onclick=()=>$("#bkIn").click();$("#bkIn").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)backupLoad(f)};return}
  if(savedView==="journal"){
    el.innerHTML=`<h2>Journal</h2><div class="row"><button class="pri" id="jNew">Write a reflection</button></div>`+(journal.length?`<ul class="res">${journal.map(j=>`<li><div class="r">${esc(fmtDate(j.t))}${j.about?" · "+esc(j.about):""}</div><div style="white-space:pre-wrap;margin:4px 0 6px">${esc(j.x)}</div><div class="acts"><button data-je="${j.id}">Edit</button></div></li>`).join("")}</ul>`:`<div class="empty muted">Your reflections will appear here. After you meditate on a passage, write what stood out to you.</div>`);
    $("#jNew").onclick=()=>editJournal();el.querySelectorAll("[data-je]").forEach(b=>b.onclick=()=>editJournal(b.dataset.je));return}
  const refs=savedView==="bm"?Object.keys(marks.bm).sort((a,b)=>marks.bm[b].t-marks.bm[a].t):savedView==="nt"?Object.keys(marks.nt).sort((a,b)=>marks.nt[b].t-marks.nt[a].t):hlGroups().map(g=>g.ref);
  const title={bm:"Bookmarks",nt:"Notes",hl:"Highlights"}[savedView];
  if(!refs.length){el.innerHTML=`<h2>${title}</h2><div class="empty muted">Nothing here yet. In the Read tab, tap a verse, then choose ${savedView==="bm"?"Bookmark":savedView==="nt"?"Note":"Highlight"}.</div>`;return}
  if(isApi(ver)&&!loadedRefs(refs)){el.innerHTML=loadingHTML;ensureRefs(refs).then(renderLists).catch(e=>apiErr(e,el));return}
  const hg=savedView==="hl"?hlGroups():null;
  el.innerHTML=`<h2>${title}</h2><div class="row"><button class="pri" id="mPlay">Play all</button><button id="mSave">Save as playlist</button></div><ul class="res">${refs.map((r,i)=>`<li${hg?` class="hl-${hg[i].k}" style="padding-left:10px;border-radius:10px"`:""}><div class="r">${esc(label(r))}${savedView!=="hl"?" · "+esc(fmtDate((marks[savedView][r]||{}).t||0)):""}</div>${savedView==="nt"?`<div style="white-space:pre-wrap;margin:4px 0">${esc(marks.nt[r].x)}</div>`:""}<div class="t scrip">${esc(textOf(r))}</div><div class="acts"><button data-a="play" data-r="${r}">Play</button><button data-a="read" data-r="${r}">Open chapter</button>${savedView==="nt"?`<button data-ne="${r}">Edit note</button>`:`<button data-mx="${r}">Remove</button>`}</div></li>`).join("")}</ul>`;
  $("#mPlay").onclick=()=>setQueue(refs,true,"story",srcPath("Saved",title));$("#mSave").onclick=()=>pickList(refs);
  el.querySelectorAll("[data-ne]").forEach(b=>b.onclick=()=>editNote(b.dataset.ne));
  el.querySelectorAll("[data-mx]").forEach(b=>b.onclick=()=>{const r=b.dataset.mx;if(savedView==="bm")delete marks.bm[r];else expand(r).forEach(([bb,c,v])=>delete marks.hl[vkey(bb,c,v)]);saveMarks();renderLists();showChapter(cur[0],cur[1])});
}
// Highlights are kept per verse; neighbouring verses of the same colour are shown as one passage.
function hlGroups(){const ks=Object.keys(marks.hl).map(k=>P(k)).sort((x,y)=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);const out=[];
  for(const k of ks){const col=marks.hl[k.join(".")],g=out[out.length-1];if(g&&g.k===col&&g.e[0]===k[0]&&g.e[1]===k[1]&&g.e[2]===k[2]-1)g.e=k;else out.push({s:k,e:k,k:col})}
  return out.map(g=>({k:g.k,ref:g.s.join(".")+(g.e[2]!==g.s[2]?"-"+g.e.join("."):"")}))}

/* ---------- backup and restore ---------- */
async function backupSave(){const keep=Object.assign({},opt);const data={app:"WordAbide",format:1,version:APP_VER,saved:new Date().toISOString(),lists,marks,journal,history:hist,plans:PL.st,memorise:MEM.st,...(cfOn()?{confessions:CF.st}:{}),settings:keep,translation:ver,where:cur,recordings:await mvExport()};
  const blob=new Blob([JSON.stringify(data,null,1)],{type:"application/json"}),name=`WordAbide backup ${new Date().toISOString().slice(0,10)}.json`;
  const done=()=>{store.set("lastBackup",Date.now());if(savedView==="backup")renderLists()};
  if(NATIVE){let u="";try{u=WordAbideNative.saveFile(name,"application/json",JSON.stringify(data,null,1))}catch(e){}if(u){done();toast("Backup saved to your Downloads folder")}else toast("Couldn't save the backup");return}
  const file=new File([blob],name,{type:"application/json"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:name}).then(()=>{done();toast("Backup saved")}).catch(e=>{if(e&&e.name!=="AbortError")dl()});return}
  dl();function dl(){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);done();toast("Backup saved to your Downloads")}}
async function backupLoad(f){let d;try{d=JSON.parse(await f.text())}catch(e){toast("That file isn't a WordAbide backup");return}
  if(!d||d.app!=="WordAbide"){toast("That file isn't a WordAbide backup");return}
  const nl=(d.lists||[]).length,nj=(d.journal||[]).length,nr=Array.isArray(d.recordings)?d.recordings.length:0;
  sheet(`<h2>Restore this backup?</h2><p>Saved ${esc(d.saved?fmtDate(Date.parse(d.saved)):"")}: ${nl} playlist${nl===1?"":"s"} and ${nj} journal entr${nj===1?"y":"ies"}${nr?`, ${nr} recording${nr===1?"":"s"} in your voice`:""}, plus bookmarks, highlights, notes and settings.</p><p class="muted" style="font-size:14px">It's added to what's already on this phone. Nothing here is deleted; where both have the same item, the backup's version is kept.</p><div class="row"><button class="pri" id="rsOk">Restore</button><button data-close>Cancel</button></div>`);
  $("#rsOk").onclick=async()=>{if(Array.isArray(d.recordings))await mvImport(d.recordings);
    for(const l of d.lists||[]){if(!l||!Array.isArray(l.refs))continue;const ex=lists.find(x=>x.name===l.name);if(ex)l.refs.forEach(r=>{if(!ex.refs.includes(r))ex.refs.push(r)});else lists.push({name:String(l.name||"Playlist"),refs:l.refs.slice()})}
    if(d.plans&&typeof d.plans==="object")for(const k in d.plans)if(!PL.st[k])PL.st[k]=d.plans[k];if(d.memorise&&typeof d.memorise==="object")for(const k in d.memorise)if(!MEM.st[k])MEM.st[k]=d.memorise[k];
    if(cfOn()&&Array.isArray(d.confessions)){const ids=new Set(CF.st.map(c=>c.id));CF.st=CF.st.concat(cfClean(d.confessions).filter(c=>!ids.has(c.id)));cfSave()}
    const m=d.marks||{};Object.assign(marks.hl,m.hl||{});Object.assign(marks.bm,m.bm||{});Object.assign(marks.nt,m.nt||{});
    const ids=new Set(journal.map(j=>j.id));const hk=new Set(hist.map(x=>x.ref+"|"+x.t));for(const x of d.history||[])if(x&&x.ref&&!hk.has(x.ref+"|"+x.t))hist.push(x);hist.sort((a,b)=>b.t-a.t);hist=hist.slice(0,500);store.set("hist",hist);for(const j of d.journal||[])if(j&&j.id&&!ids.has(j.id))journal.push(j);journal.sort((a,b)=>b.t-a.t);
    if(d.settings&&typeof d.settings==="object"){for(const k of Object.keys(opt))if(d.settings[k]!=null&&typeof d.settings[k]===typeof opt[k])opt[k]=d.settings[k];store.set("opt",opt)}
    cleanData();store.set("hist",hist);store.set("stRecent",ST.recent);store.set("plans",PL.st);store.set("mem",MEM.st);saveLists();saveMarks();saveJournal();closeSheet();toast("Backup restored");setTimeout(()=>location.reload(),900)}}

/* ---------- verse of the day and reminder ---------- */
let DAILY=null;
const dayIndex=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,1))/864e5)};
async function renderToday(){const el=$("#today");if(!el)return;
  try{DAILY=DAILY||await getJSON("daily")}catch(e){el.innerHTML="";return}
  const ref=DAILY[((dayIndex()%DAILY.length)+DAILY.length)%DAILY.length];
  if(isApi(ver)&&!loadedRefs([ref])){el.innerHTML=`<div class="tcard"><div class="r">Today</div><p class="muted">Loading…</p></div>`;try{await ensureRefs([ref])}catch(e){el.innerHTML="";return}}
  const f=flat[pos],cont=f&&queue.length?(queue[f.qi]?label(queue[f.qi]):""):"";
  el.innerHTML=`<div class="tcard"><div class="r">Today · ${esc(new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}))}</div><div class="tref">${esc(label(ref))}</div><p class="scrip tt">${esc(textOf(ref))}</p><div class="row" style="margin:0"><button class="pri" id="tdPlay">Play today's verse</button><button id="tdRem">Daily reminder</button>${cont?`<button id="tdCont">Carry on: ${esc(cont)}</button>`:""}</div></div>`;
  $("#tdPlay").onclick=()=>setQueue([ref],true,null,"Verse for today");$("#tdRem").onclick=reminderSheet;if(cont)$("#tdCont").onclick=()=>play();}
function reminderSheet(){const t=store.get("remTime","07:00");
  sheet(`<h2>Daily reminder</h2><p>Choose a time and WordAbide will add a daily reminder to your Google Calendar. Tapping the reminder opens WordAbide on today's verse.</p><div class="row"><label class="muted" style="display:grid;gap:4px;font-size:13px">Time<input type="time" id="remT" value="${esc(t)}"></label></div><div class="row"><button class="pri" id="remG">Add to Google Calendar</button><button id="remI">Other calendar app</button><button data-close>Cancel</button></div><p class="muted" style="font-size:13px">Your calendar app then sends the reminder, even when WordAbide is closed. To change or stop it, edit the “WordAbide” event in your calendar.</p>`);
  const parts=()=>{const v=$("#remT").value||"07:00";store.set("remTime",v);const[h,m]=v.split(":").map(Number);const d=new Date();d.setHours(h,m,0,0);if(d<new Date())d.setDate(d.getDate()+1);const e=new Date(d.getTime()+10*6e4);const f=x=>`${x.getFullYear()}${String(x.getMonth()+1).padStart(2,"0")}${String(x.getDate()).padStart(2,"0")}T${String(x.getHours()).padStart(2,"0")}${String(x.getMinutes()).padStart(2,"0")}00`;return{s:f(d),e:f(e)}};
  const url="https://fobanks.github.io/wordabide/?today",title="WordAbide: today's verse",det=`Time to meditate on today's verse. Open WordAbide: ${url}`;
  $("#remG").onclick=()=>{const p=parts(),tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/London";(NATIVE?u=>WordAbideNative.openUrl(u):u=>window.open(u,"_blank","noopener"))(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(det)}&dates=${p.s}/${p.e}&ctz=${encodeURIComponent(tz)}&recur=${encodeURIComponent("RRULE:FREQ=DAILY")}`);closeSheet()};
  $("#remI").onclick=()=>{const p=parts(),ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//WordAbide//EN","BEGIN:VEVENT",`UID:wordabide-daily-${Date.now()}@fobanks.github.io`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,"").slice(0,15)}Z`,`DTSTART:${p.s}`,`DTEND:${p.e}`,"RRULE:FREQ=DAILY",`SUMMARY:${title}`,`DESCRIPTION:${det}`,`URL:${url}`,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Today's verse","TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
    if(NATIVE){let u="";try{u=WordAbideNative.saveFile("WordAbide daily reminder.ics","text/calendar",ics)}catch(e){}if(u){WordAbideNative.openFile(u,"text/calendar");closeSheet()}else toast("Couldn't create the reminder file");return}
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="WordAbide daily reminder.ics";document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),2000);closeSheet();toast("Open the downloaded file to add it to your calendar")}}

/* ---------- welcome and privacy ---------- */
let installEvt=null;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e});
const isInstalled=()=>NATIVE||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function welcome(){
  sheet(`<h2>Welcome to WordAbide</h2><p>A quiet place to read and listen to Scripture, one verse at a time, on repeat. Three quick steps:</p>
  <ol class="steps"><li><b>Install it.</b> ${isInstalled()?"Done: WordAbide is on your home screen.":`Put WordAbide on your home screen so it opens like an app and works offline. ${installEvt?'<br><button class="pri" id="wInst">Install WordAbide</button>':/iphone|ipad/i.test(navigator.userAgent)?"In Safari, tap the Share button, then <b>Add to Home Screen</b>.":"In Chrome, tap the ⋮ menu, then <b>Install app</b> or <b>Add to Home screen</b>."}`}</li>
  ${!NATIVE&&/android/i.test(navigator.userAgent)?'<li><b>Optional: get the Android app.</b> With it, phone voices keep reading when you leave the app or turn the screen off. <a href="app/">Get the Android app</a></li>':""}
  <li><b>Choose a voice.</b> Phone voices work straight away. Pick one and its speed in <b>Playback settings</b>.<br><button id="wOpt">Open Playback settings</button></li>
  <li><b>Get natural voices (recommended).</b> They sound far more human, and verses you've heard replay instantly, even offline. One-time download of about 115 MB; use Wi-Fi if you can.<br><button id="wAI">${AI.ready||AI.have?"Natural voices are ready":"Download natural voices"}</button></li></ol>
  <p style="font-size:15px"><a href="manual.html">Read the full user manual</a></p>
  <p class="muted" style="font-size:14px">Everything you save stays on this phone. <a href="#" id="wPriv">How WordAbide handles your data</a></p>
  <div class="row"><button class="pri" data-close>Start</button></div>`);
  store.set("welcomed",true);
  const ib=$("#wInst");if(ib)ib.onclick=async()=>{installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;welcome()};
  $("#wOpt").onclick=()=>{closeSheet();$("#optBox").open=true;$("#optBox").scrollIntoView({block:"start"})};
  $("#wAI").onclick=()=>{if(AI.ready||AI.have){closeSheet();return}opt.eng="ai";store.set("opt",opt);$("#oEng").value="ai";engUI();ensureCtx();loadAI();closeSheet();$("#optBox").open=true;toast("Downloading natural voices. You can keep using the app.")};
  $("#wPriv").onclick=e=>{e.preventDefault();privacy()};
}
function privacy(){sheet(`<h2>Your privacy</h2>
  <h3>Stays on your phone</h3><p>Your playlists, history, bookmarks, highlights, notes, journal, settings, saved voice readings and any keys you add. There are no adverts, WordAbide doesn't track what you read or do, and none of this is sent anywhere unless you sign in to an account or share a backup yourself.</p>
  <h3>If you sign in (optional)</h3><p>Your saved things and settings are encrypted on your phone with a key made from your password, then stored on WordAbide's server on Cloudflare so they can sync to your other devices. Your password and recovery code never leave your phone, and no one else can read what's stored, including WordAbide's owner. The server keeps your username, the encrypted copy, and when it was last changed. Deleting your account (Saved › Account) removes all of it immediately.</p>
  ${USE_LIVE?`<h3>Usage count</h3><p>Once a day, on a day you use it, WordAbide tells its own server that a device used the app. This is only to know how many people use WordAbide, so it can be improved. It sends a random number made on your device, the kind of device (such as Android or iPhone) and the app version. It never sends your name, account, searches, verses or location. The server doesn't link the number to an account, and forgets a device 13 months after its last use. Like any server, it sees your internet address when your device connects; it keeps only a scrambled form of it for a short while, to stop misuse.</p>
  <label class="chk"><input type="checkbox" id="useOn"${useOn()?" checked":""}> Count this device</label><p class="muted" style="font-size:14px">Turning this off also deletes this device from the count.</p>`:""}
  <h3>Goes online</h3><ul>
  <li><b>The app itself</b> loads from GitHub Pages, and its fonts from Google Fonts.</li>
  <li><b>The Message, Amplified and NKJV</b> are fetched from API.Bible, through WordAbide's own small server on Cloudflare when you haven't added a key. Only the chapter being opened is sent. Cloudflare keeps basic request records (such as time and internet address) for a short while, which only WordAbide's owner can see.</li>
  <li><b>API.Bible usage counts:</b> the publishers of those translations require an anonymous count of verses viewed, sent to API.Bible.</li>
  <li><b>Natural voices and meaning search</b> are downloaded once, then run entirely on your phone. What you search for or listen to isn't sent anywhere.</li>
  <li><b>Phone voices</b> are made by your phone. Some phone voices marked “online” use Google's or Samsung's servers.</li>
  <li><b>HD voices with no key</b> (only if you choose them) ask WordAbide's own voice server, on Cloudflare, for each verse by its number. It isn't told who you are. Your internet address is kept in scrambled form for a short while when a new verse is recorded, to stop misuse.</li>
  <li><b>Google HD voices</b> (only if you add your own Google key) send the KJV verses being read to Google.</li>
  <li><b>Nigerian English voices</b> (only if you add your own Microsoft key) send the KJV verses being read to Microsoft.</li>
  <li><b>The human narrator</b> plays recordings from the Internet Archive (archive.org), which hosts LibriVox. Like any website, it sees your connection when it sends them; nothing about you is sent with them. Downloaded books play from your phone.</li></ul>
  <p class="muted" style="font-size:14px">Questions? Ask whoever shared WordAbide with you.</p><div class="row"><button class="pri" data-close>Close</button></div>`);if($("#useOn"))$("#useOn").onchange=e=>{const b=$("#useBar");if(b)b.remove();useSet(e.target.checked)}}

/* ---------- Anonymous usage count: once a day, "a device used WordAbide today". Nothing is sent before the notice has been shown. ---------- */
const USE_LIVE=false; // the whole feature is switched off: no notice, no signal, no mention in Privacy. The manual's sentence needs adding back too.
const USE_KIND={a:"Android app",b:"Android browser",i:"iPhone or iPad",c:"Computer"};
const useKind=()=>NATIVE?"a":/android/i.test(navigator.userAgent)?"b":/iphone|ipad|ipod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)?"i":"c";
const useOn=()=>USE_LIVE&&store.get("useOn",true);
const useSend=(path,b)=>fetch(SY.url+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});
let useBusy=false;
async function usePing(){if(useBusy||!useOn()||!store.get("useTold",false)||!navigator.onLine||(LOCALDEV&&!store.get("syUrlTest","")))return;
  const d=new Date().toISOString().slice(0,10);if(store.get("useDay","")===d)return;useBusy=true;
  let id=store.get("useId","");if(!/^[0-9a-f]{32}$/.test(id)){id=hexOf(crypto.getRandomValues(new Uint8Array(16)));store.set("useId",id)}
  try{const r=await useSend("/use",{id,p:useKind(),v:APP_VER});if(r.ok&&useOn())store.set("useDay",d)}catch(e){}finally{useBusy=false}}
// Turning it off also asks the server to forget this device.
async function useSet(on){store.set("useOn",on);store.set("useTold",true);const t=$("#useOn");if(t)t.checked=on;
  if(on)return usePing();
  const id=store.get("useId","");store.set("useDay","");if(!id)return;
  try{const r=await useSend("/unuse",{id});if(r.ok&&!useOn())store.set("useId","")}catch(e){}}
// Shown until answered; after it has been on screen on two visits with no answer, counting starts on the next one.
function useNote(){if(store.get("useTold",false)||$("#useBar"))return;const seen=store.get("useSeen",0);if(seen>=2){store.set("useTold",true);return}store.set("useSeen",seen+1);const d=document.createElement("div");d.id="useBar";d.setAttribute("role","region");d.setAttribute("aria-label","Usage count");
  d.innerHTML='<p>WordAbide now counts how many devices use it, to help improve it. No names, searches or verses are sent.</p><div class="row"><button class="pri" id="useOk">OK</button><button id="useNo">Turn off</button><button id="useMore">Learn more</button></div>';
  $(".wrap #p-read").before(d);const done=()=>d.remove();
  $("#useOk").onclick=()=>{done();useSet(true)};$("#useNo").onclick=()=>{done();useSet(false);toast("Usage count turned off")};$("#useMore").onclick=()=>privacy()}
async function useSheet(){sheet('<h2>App usage</h2><p class="muted">Loading…</p>');let u;
  try{u=await syCall("/usage",{token:SY.token})}catch(e){$("#sheetIn").innerHTML=`<h2>App usage</h2><p>${esc(e.message)}</p><div class="row"><button class="pri" data-close>Close</button></div>`;return}
  const n=x=>(+x||0).toLocaleString("en-GB"),day=d=>new Date(d*864e5).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  const by=Object.fromEntries((u.days||[]).map(x=>[x.day,+x.n])),days=Array.from({length:30},(_,i)=>u.day-29+i),max=Math.max(1,...days.map(d=>by[d]||0));
  const rows=(l,f)=>l.length?`<table class="useT">${l.map(x=>`<tr><td>${esc(f(x.k))}</td><td>${n(x.n)}</td></tr>`).join("")}</table>`:'<p class="muted">Nothing counted yet.</p>';
  $("#sheetIn").innerHTML=`<h2>App usage</h2>
  <div class="useG">${[["Today",u.today],["Last 7 days",u.week],["Last 30 days",u.month],["New in 30 days",u.newMonth],["All devices so far",u.ever],["Accounts",u.accounts]].map(([l,x])=>`<div><b>${n(x)}</b><span>${l}</span></div>`).join("")}</div>
  <h3>Devices each day, last 30 days</h3><div class="useB" role="img" aria-label="Devices each day for the last 30 days. Busiest day: ${max>1||u.today?n(max):0}">${days.map(d=>`<i style="height:${Math.round((by[d]||0)/max*100)}%" title="${day(d)}: ${n(by[d])}"></i>`).join("")}</div>
  <p class="muted useX"><span>${day(days[0])}</span><span>${day(u.day)}</span></p>
  <h3>Kind of device</h3>${rows(u.kinds,k=>USE_KIND[k]||"Other")}<h3>App version</h3>${rows(u.versions,k=>"Version "+k)}
  <p class="muted" style="font-size:14px">These are devices, not people: someone with a phone and a laptop counts twice. ${u.since?`Counting began on ${day(u.since)}. `:""}People who turned the count off, or haven't opened the new version online, aren't included. Only your account can see this page.</p>
  <div class="row"><button class="pri" data-close>Close</button></div>`}

/* ---------- Bible study: Strong's concordance (KJV with Strong's numbers, eBible.org; Strong's dictionaries, Open Scriptures) ---------- */
const ST={kjvs:null,dict:null,idx:null,eng:null,loading:null,on:store.get("wordStudy",false),recent:store.get("stRecent",[]),view:null};
function stLoad(){if(ST.dict&&ST.kjvs)return Promise.resolve();if(ST.loading)return ST.loading;
  ST.loading=Promise.all([getJSON("kjvs"),getJSON("strongs")]).then(([a,d])=>{ST.kjvs=a;ST.dict=d});ST.loading.catch(()=>{ST.loading=null});return ST.loading}
const stKey=(b,n)=>(b<39?"H":"G")+n;
const TAG=/([^\s{}]+)\{(\d+)\}/g;
// Every place each Strong's number is used, and which English words translate it.
function stIndex(){if(ST.idx)return;const idx={},forms={},eng={};
  ST.kjvs.forEach((bk,b)=>bk.forEach((ch,c)=>ch.forEach((t,v)=>{let m;TAG.lastIndex=0;const seen=new Set();
    while((m=TAG.exec(t))){const k=stKey(b,m[2]),w=m[1].toLowerCase().replace(/[^a-z’'-]/g,"").replace(/[’']s$/,"");
      if(!seen.has(k)){seen.add(k);(idx[k]=idx[k]||[]).push(`${b}.${c+1}.${v+1}`)}
      if(w){const f=forms[k]=forms[k]||{};f[w]=(f[w]||0)+1;const g=eng[w]=eng[w]||{};g[k]=(g[k]||0)+1}}})));
  ST.idx=idx;ST.forms=forms;ST.eng=eng}
function stTop(k,n=6){const f=ST.forms[k]||{};return Object.entries(f).sort((a,b)=>b[1]-a[1]).slice(0,n)}
const stLinks=s=>esc(s).replace(/\b([GH])0*(\d+)\b/g,(m,l,n)=>ST.dict[l+n]?`<button type="button" class="sk" data-sk="${l+n}">${l+n}</button>`:m);
function stEntryHTML(k){const e=ST.dict[k];if(!e)return`<p>No entry for ${esc(k)}.</p>`;const[lem,tr,pr,def,kd,der]=e;stIndex();const n=(ST.idx[k]||[]).length;
  return`<div class="stE"><div class="stK">${esc(k)} · ${k[0]==="H"?"Hebrew":"Greek"}</div><div class="orig" lang="${k[0]==="H"?"he":"el"}" dir="auto">${esc(lem)}</div><div class="muted">${esc(tr)}${pr?" · say it: "+esc(pr):""}</div>
  ${def?`<p><b>Meaning:</b> ${stLinks(def)}</p>`:""}${kd?`<p><b>The KJV translates it:</b> ${esc(kd)}</p>`:""}${der?`<p class="muted" style="font-size:15px"><b>Origin:</b> ${stLinks(der)}</p>`:""}
  <p><b>Used in ${n} verse${n===1?"":"s"}</b>${n?", most often as "+stTop(k).map(([w,c])=>`“${esc(w)}” (${c})`).join(", "):""}.</p></div>`}
function stRemember(k){ST.recent=[k,...ST.recent.filter(x=>x!==k)].slice(0,12);store.set("stRecent",ST.recent)}
async function stCard(k){sheet(`<p class="muted">Loading Strong's…</p>`);try{await stLoad()}catch(e){sheet(`<p>Couldn't load the Strong's data. Check the connection and try again.</p><div class="row"><button data-close>Close</button></div>`);return}
  stRemember(k);sheet(stEntryHTML(k)+`<div class="row"><button class="pri" id="stAll">Show every verse</button><button id="stNote">Write a study note</button><button data-close>Close</button></div>`);
  $("#stAll").onclick=()=>{closeSheet();tab("study");stShow(k)};$("#stNote").onclick=()=>stNote(k)}
function stNote(k){const e=ST.dict[k]||[];closeSheet();editJournal(null,`Word study: ${k} ${e[0]||""} (${e[1]||""})`)}
// Mark the words that translate this Strong's number in a KJV verse.
function stMark(ref,k){const[b,c,v]=P(ref),t=ST.kjvs[b][c-1][v-1],n=k.slice(1);let out="",last=0,m;TAG.lastIndex=0;
  while((m=TAG.exec(t))){out+=esc(t.slice(last,m.index));out+=stKey(b,m[2])===k&&m[2]===n?`<mark>${esc(m[1])}</mark>`:esc(m[1]);last=m.index+m[0].length}
  return out+esc(t.slice(last))}
async function stShow(k,more){const el=$("#stBody");el.innerHTML=`<p class="muted">Loading Strong's…</p>`;try{await stLoad()}catch(e){el.innerHTML=`<div class="empty muted">Couldn't load the Strong's data. Check the connection and try again.</div>`;return}
  stIndex();if(!ST.dict[k]){el.innerHTML=`<div class="empty muted">There's no Strong's entry ${esc(k)}. Hebrew numbers run H1 to H8674 and Greek G1 to G5624.</div>`;return}
  stRemember(k);ST.view=k;$("#stIn").value=k;const refs=ST.idx[k]||[],lim=more||60;
  el.innerHTML=stEntryHTML(k)+`<div class="row"><button class="pri" id="stPlay">Play all ${refs.length}</button><button id="stSave">Save as playlist</button><button id="stNote2">Write a study note</button></div><p class="muted" style="font-size:14px">Verses are shown in the KJV, with the word that translates ${esc(k)} highlighted.</p><ul class="res">${refs.slice(0,lim).map(r=>`<li><div class="r">${esc(label(r))}</div><div class="t scrip">${stMark(r,k)}</div><div class="acts"><button data-a="play" data-r="${r}">Play</button><button data-a="add" data-r="${r}">Add to playlist</button><button data-a="read" data-r="${r}">Open chapter</button></div></li>`).join("")}</ul>`+(refs.length>lim?`<div class="row"><button id="stMore">Show more (${refs.length-lim} left)</button></div>`:"");
  $("#stPlay").onclick=()=>setQueue(refs,true,"story",srcPath("Word study",k));$("#stSave").onclick=()=>pickList(refs);$("#stNote2").onclick=()=>stNote(k);
  const mb=$("#stMore");if(mb)mb.onclick=()=>stShow(k,lim+100);window.scrollTo({top:$("#p-study").offsetTop-60})}
async function stSearch(q){q=q.trim();const el=$("#stBody");if(!q){stHome();return}
  const num=q.replace(/\s+/g,"").match(/^([GgHh])0*(\d{1,4})$/);if(num){stShow(num[1].toUpperCase()+num[2]);return}
  el.innerHTML=`<p class="muted">Loading Strong's…</p>`;try{await stLoad()}catch(e){el.innerHTML=`<div class="empty muted">Couldn't load the Strong's data. Check the connection and try again.</div>`;return}
  stIndex();const w=q.toLowerCase().split(/\s+/)[0].replace(/[^a-z’'-]/g,"");const cands=[w,w.replace(/s$/,""),w.replace(/es$/,""),w.replace(/eth$/,""),w.replace(/ed$/,""),w.replace(/ing$/,""),w+"s"];
  const tot={};for(const x of new Set(cands))for(const[k,c]of Object.entries(ST.eng[x]||{}))tot[k]=(tot[k]||0)+c;
  const L=Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,30);
  if(!L.length){el.innerHTML=`<div class="empty muted">The KJV doesn't use “${esc(w)}”. Try another word, such as an older form (e.g. “charity” for love), or a Strong's number like G26.</div>`;return}
  el.innerHTML=`<h2>“${esc(w)}” in the original languages</h2><p class="muted" style="font-size:14px">The KJV's “${esc(w)}” translates these Hebrew and Greek words. Tap one to study it and see every verse that uses it.</p><ul class="res">${L.map(([k,c])=>{const e=ST.dict[k]||["","","","","",""];return`<li><div class="r">${esc(k)} · <span class="orig" style="font-size:20px" dir="auto">${esc(e[0])}</span> · ${esc(e[1])}</div><div class="t">${esc((e[3]||e[4]||"").slice(0,160))}</div><div class="acts"><button data-sv2="${k}">Study ${esc(k)} · “${esc(w)}” ${c}×</button></div></li>`}).join("")}</ul>`;
  el.querySelectorAll("[data-sv2]").forEach(b=>b.onclick=()=>stShow(b.dataset.sv2))}
function stHome(){ST.view=null;const ex=["grace","love","faith","peace","mercy","hope","G26","H2617","H7965"];
  $("#stBody").innerHTML=`<h2>Bible study with Strong's</h2><p>Look up any word to see the Hebrew or Greek behind it in the KJV, what it means, and <b>every verse</b> where the same original word is used.</p><ul><li>Type an English word, such as <i>grace</i>, or a Strong's number, such as <i>G26</i>.</li><li>In the <b>Read</b> tab, turn on <b>Word study</b>, then tap any word in a KJV chapter.</li><li>Or choose a verse and tap <b>Study</b> to see every word in it.</li></ul><div class="chips">${ex.map(x=>`<button data-stq="${x}">${x}</button>`).join("")}</div>`+(ST.recent.length?`<h2>Recently studied</h2><div class="chips">${ST.recent.map(k=>`<button data-stq="${esc(k)}">${esc(k)}</button>`).join("")}</div>`:"")+`<p class="muted" style="font-size:13px;margin-top:18px">Strong's numbers: King James Version with Strong's numbers, public domain (eBible.org). Dictionaries: James Strong, Exhaustive Concordance (1890), digital edition by Open Scriptures (CC BY-SA).</p>`;
  $("#stBody").querySelectorAll("[data-stq]").forEach(b=>b.onclick=()=>{$("#stIn").value=b.dataset.stq;stSearch(b.dataset.stq)})}
// Every word of one verse, with its Strong's number.
async function stVerse(ref){sheet(`<p class="muted">Loading Strong's…</p>`);try{await stLoad()}catch(e){sheet(`<p>Couldn't load the Strong's data.</p><div class="row"><button data-close>Close</button></div>`);return}
  const[b,c,v]=P(ref.split("-")[0]),t=ST.kjvs[b][c-1][v-1];const items=[];let m;TAG.lastIndex=0;while((m=TAG.exec(t)))items.push([m[1].replace(/^[^A-Za-z]+/,""),stKey(b,m[2])]);
  sheet(`<h2>Word study: ${esc(label(`${b}.${c}.${v}`))}</h2><p class="scrip" style="font-size:18px">${esc(t.replace(/\{\d+\}/g,""))}</p><ul class="res">${items.map(([w,k])=>{const e=ST.dict[k]||[];return`<li><div class="r">${esc(w)} → ${esc(k)} · <span class="orig" style="font-size:19px" dir="auto">${esc(e[0]||"")}</span> ${esc(e[1]||"")}</div><div class="t" style="font-size:15px">${esc((e[3]||"").slice(0,120))}</div><div class="acts"><button data-sk="${k}">Study ${esc(k)}</button></div></li>`}).join("")}</ul><div class="row"><button data-close>Close</button></div>`)}
// Word study in the Read tab: KJV words become tappable.
function stVerseHTML(b,c,v,t){if(!(ST.on&&ver==="kjv"&&ST.kjvs))return esc(t);const s=ST.kjvs[b]&&ST.kjvs[b][c-1]&&ST.kjvs[b][c-1][v-1];if(!s)return esc(t);
  let out="",last=0,m;TAG.lastIndex=0;while((m=TAG.exec(s))){out+=esc(s.slice(last,m.index));const pre=m[1].match(/^[^A-Za-z]*/)[0];out+=esc(pre)+`<span class="sw" data-sk="${stKey(b,m[2])}">${esc(m[1].slice(pre.length))}</span>`;last=m.index+m[0].length}
  return out+esc(s.slice(last))}
function wsUI(){const b=$("#wsBtn");if(!b)return;b.setAttribute("aria-pressed",ST.on);b.textContent=ST.on?"Word study: on":"Word study";$("#readHint").textContent=ST.on&&ver==="kjv"?"Tap a word to study it in the Hebrew or Greek. Tap a verse number to choose the verse.":"Tap a verse to choose it. Tap a second verse to choose everything between."}
$("#wsBtn").onclick=async()=>{if(!ST.on&&ver!=="kjv"){toast("Word study uses the KJV. Switch the translation to KJV first.");return}
  ST.on=!ST.on;store.set("wordStudy",ST.on);if(ST.on&&!ST.kjvs){toast("Loading Strong's (about 2.5 MB, once)…");try{await stLoad()}catch(e){ST.on=false;store.set("wordStudy",false);toast("Couldn't load Strong's. Check the connection.")}}wsUI();showChapter(cur[0],cur[1])};
document.addEventListener("click",e=>{const b=e.target.closest("[data-sk]");if(!b)return;e.preventDefault();e.stopPropagation();stCard(b.dataset.sk)},true);
$("#stForm").onsubmit=e=>{e.preventDefault();stSearch($("#stIn").value)};
$("#selStudy").onclick=()=>{if(ver!=="kjv"){toast("Word study uses the KJV. Switch the translation to KJV first.");return}stVerse(selRef())};

/* ---------- Optional account: sync across devices (end-to-end encrypted) ---------- */
// The password never leaves the phone. It's turned into two keys: one proves who you are to the server,
// the other (which stays here) unlocks your data. Everything is encrypted on the phone before upload.
const SYNC_URL="https://wordabide-sync.fobanks.workers.dev";
const LOCALDEV=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const SY={url:(LOCALDEV&&store.get("syUrlTest",""))||SYNC_URL,user:store.get("syUser",""),token:store.get("syToken",""),dek:null,ver:store.get("syVer",0),base:store.get("syBase",null),busy:false,again:false,t:0,last:store.get("syLast",0),err:"",applying:false};
const SY_OPT=["rep","by","gap","loop","rate","sleep","say","pitch","focus","aiv","gv","av","sv","pst","mus","musv","cfs"];
const SY_KEYS=new Set(["azKey","azReg","azCap","azUse","azSync","gCap","gCapFrom","gUse","gkey","gsync","plans","mem","lists","marks","journal","hist","histOff","opt","stRecent","remTime","queue","cf","cfOn"]);
const ENC=new TextEncoder();
const hexOf=u=>[...u].map(b=>b.toString(16).padStart(2,"0")).join("");
function b64(u){let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const syNorm=n=>String(n||"").trim().toLowerCase();
async function syDerive(secret,name,iter){const k=await crypto.subtle.importKey("raw",ENC.encode(String(secret).normalize("NFKC")),"PBKDF2",false,["deriveBits"]);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:ENC.encode("wordabide:v1:"+name),iterations:iter},k,512));
  return{auth:hexOf(bits.slice(0,32)),key:await crypto.subtle.importKey("raw",bits.slice(32),"AES-GCM",false,["encrypt","decrypt"])}}
const PW_ITER=600000,RC_ITER=100000;
async function syWrap(key,raw){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,raw));const o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return b64(o)}
async function syUnwrap(key,s){const u=unb64(s);return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},key,u.slice(12)))}
const syKey=raw=>crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]);
async function syZip(u,way){if(typeof CompressionStream==="undefined")return null;const s=new Blob([u]).stream().pipeThrough(way?new CompressionStream("gzip"):new DecompressionStream("gzip"));return new Uint8Array(await new Response(s).arrayBuffer())}
async function sySeal(map){const raw=ENC.encode(JSON.stringify(map)),z=await syZip(raw,true),body=new Uint8Array(1+(z||raw).length);body[0]=z?1:0;body.set(z||raw,1);return syWrap(await syKey(SY.dek),body)}
async function syOpen(s){const u=await syUnwrap(await syKey(SY.dek),s),raw=u[0]===1?await syZip(u.slice(1),false):u.slice(1);return JSON.parse(new TextDecoder().decode(raw))}
function syCode(){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",r=crypto.getRandomValues(new Uint8Array(25));let s="";r.forEach((x,i)=>{s+=A[x&31];if(i%5===4&&i<24)s+="-"});return s}
const syCodeNorm=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/(.{5})(?=.)/g,"$1-");
async function syCall(path,body){if(!SY.url)throw new Error("Accounts aren't available yet");let r;
  try{r=await fetch(SY.url+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})}catch(e){const x=new Error("No connection. Try again when you're online.");x.offline=true;throw x}
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||("Something went wrong ("+r.status+")"));e.status=r.status;throw e}return j}
// Your saved things as a flat list of items, so two devices' changes can be combined item by item.
// The Google key from your account: present only while "Sync this key" is on for the account.
function gkApply(v){
  if(v===undefined){if(store.get("gsync",false)){store.set("gsync",false);gStatus()}return}
  let g;try{g=JSON.parse(v)}catch(e){return}if(!g||typeof g.k!=="string"||g.k.length>200||/[^\w\-]/.test(g.k))return;
  store.set("gsync",true);
  if(g.k!==CL.key){CL.key=g.k;CL.voices=null;store.set("gkey",g.k);
    if(g.k&&g.e&&opt.eng!=="cloud"&&opt.eng!=="narr"){opt.eng="cloud";$("#oEng").value="cloud";store.set("opt",opt);try{engUI()}catch(e){}}
    if(g.k)toast("Your Google key arrived from your other device");try{renderCloudVoices()}catch(e){}}
  gStatus()}
function akApply(v){
  if(v===undefined){if(store.get("azSync",false)){store.set("azSync",false);azStatus()}return}
  let g;try{g=JSON.parse(v)}catch(e){return}if(!g||typeof g.k!=="string"||g.k.length>200||/[^\w\-]/.test(g.k))return;
  store.set("azSync",true);if(AZR.includes(g.r))store.set("azReg",g.r);
  if(g.k!==AZ.key){AZ.key=g.k;AZ.told=0;store.set("azKey",g.k);
    if(g.k&&g.e&&!isHD()&&opt.eng!=="narr"){opt.eng="ng";$("#oEng").value="ng";store.set("opt",opt);try{engUI()}catch(e){}}
    if(g.k)toast("Your Microsoft key arrived from your other device")}
  azStatus()}
function syFlat(){const m={};
  lists.forEach(l=>{m["l:"+l.name]=JSON.stringify(l.refs)});m.lo=JSON.stringify(lists.map(l=>l.name));
  for(const k in marks.hl)m["hl:"+k]=marks.hl[k];for(const k in marks.bm)m["bm:"+k]=JSON.stringify(marks.bm[k]);for(const k in marks.nt)m["nt:"+k]=JSON.stringify(marks.nt[k]);
  journal.forEach(j=>{m["j:"+j.id]=JSON.stringify(j)});hist.forEach(h=>{m["h:"+h.t+"|"+h.ref]=JSON.stringify(h)});
  for(const k of SY_OPT)if(opt[k]!==undefined)m["o:"+k]=JSON.stringify(opt[k]);
  m.histOff=JSON.stringify(store.get("histOff",false));m.stRecent=JSON.stringify(ST.recent);m.remTime=JSON.stringify(store.get("remTime","07:00"));
  for(const k in PL.st)m["pl:"+k]=JSON.stringify(PL.st[k]);for(const k in MEM.st)m["mm:"+k]=JSON.stringify(MEM.st[k]);
  if(CL.use.n>0)m["gu:"+CL.dev]=JSON.stringify(CL.use);
  m.gcap=JSON.stringify({c:+store.get("gCap",950000),f:gCapFrom()});
  if(store.get("gsync",false))m.gk=JSON.stringify({k:CL.key,e:opt.eng==="cloud"});
  if(AZ.use.n>0)m["au:"+CL.dev]=JSON.stringify(AZ.use);if(store.get("azCap",null)!=null)m.acap=JSON.stringify(+store.get("azCap",AZCAP));
  if(store.get("azSync",false))m.ak=JSON.stringify({k:AZ.key,r:azReg(),e:opt.eng==="ng"});
  if(cfOn()){m["ft:cf"]="1";CF.st.forEach(c=>m["cf:"+c.id]=JSON.stringify(c))}
  if(queue.length)m.pos=JSON.stringify({q:queue,p:pos});return m}
// Combines this device's changes and the account's, using the last synced copy to tell additions from deletions.
function syMerge(base,loc,rem){const first=!Object.keys(base).length,out={};for(const k of new Set([...Object.keys(base),...Object.keys(loc),...Object.keys(rem)])){const b=base[k],l=loc[k],r=rem[k];
  // On a device's first sync, the account's settings and reading place win; saved items from both are kept.
  const pref=first&&(k.startsWith("o:")||k==="pos")&&r!==undefined?r:(l!==undefined?l:r);
  const v=l===r?l:l===b?r:r===b?l:pref;if(v!==undefined)out[k]=v}return out}
const syEq=(a,b)=>{const ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(k=>a[k]===b[k])};
function syApply(m){SY.applying=true;try{
  const order=JSON.parse(m.lo||"[]"),names=Object.keys(m).filter(k=>k.startsWith("l:")).map(k=>k.slice(2));
  lists=[...order.filter(n=>m["l:"+n]!==undefined),...names.filter(n=>!order.includes(n))].map(n=>({name:n,refs:JSON.parse(m["l:"+n])}));
  marks={hl:{},bm:{},nt:{}};journal=[];hist=[];PL.st={};MEM.st={};
  for(const k in m){const v=m[k];if(k.startsWith("hl:"))marks.hl[k.slice(3)]=v;else if(k.startsWith("bm:"))marks.bm[k.slice(3)]=JSON.parse(v);else if(k.startsWith("nt:"))marks.nt[k.slice(3)]=JSON.parse(v);
    else if(k.startsWith("j:"))journal.push(JSON.parse(v));else if(k.startsWith("h:"))hist.push(JSON.parse(v));else if(k.startsWith("pl:"))PL.st[k.slice(3)]=JSON.parse(v);else if(k.startsWith("mm:"))MEM.st[k.slice(3)]=JSON.parse(v);else if(k.startsWith("o:")&&SY_OPT.includes(k.slice(2)))opt[k.slice(2)]=JSON.parse(v)}
  journal.sort((a,b)=>b.t-a.t);hist.sort((a,b)=>b.t-a.t);hist=hist.slice(0,500);
  if(m.stRecent)ST.recent=JSON.parse(m.stRecent);
  {const on=m["ft:cf"]==="1",was=cfOn();if(on||was){CF.st=on?cfClean(Object.keys(m).filter(k=>k.startsWith("cf:")).map(k=>{try{return JSON.parse(m[k])}catch(e){return null}})):[];store.set("cf",CF.st);store.set("cfOn",on?SY.user:"");if(on!==was)setTimeout(cfUI,0)}}
  cleanData();
  try{gkApply(m.gk)}catch(e){}
  try{akApply(m.ak);if(m.acap&&[0,250000,480000].includes(+JSON.parse(m.acap)))store.set("azCap",+JSON.parse(m.acap));
    const o={};for(const k in m)if(k.startsWith("au:")&&k.slice(3)!==CL.dev){const v=JSON.parse(m[k]);if(v&&typeof v.m==="string"&&Number.isFinite(+v.n))o[k.slice(3)]={m:v.m.slice(0,7),n:Math.max(0,+v.n)}}AZ.others=o;store.set("azOthers",o);azStatus()}catch(e){}
  try{if(m.gcap){const g=JSON.parse(m.gcap);if([0,250000,500000,950000,1000000].includes(+g.c))store.set("gCap",+g.c);store.set("gCapFrom",/^\d{4}-\d{2}-\d{2}$/.test(g.f||"")?g.f:"")}}catch(e){}
  try{const o={};for(const k in m)if(k.startsWith("gu:")&&k.slice(3)!==CL.dev){const v=JSON.parse(m[k]);if(v&&typeof v.m==="string"&&Number.isFinite(+v.n))o[k.slice(3)]={m:v.m.slice(0,7),n:Math.max(0,+v.n)}}CL.others=o;store.set("gOthers",o);gStatus()}catch(e){}
  store.set("lists",lists);store.set("marks",marks);store.set("journal",journal);store.set("hist",hist);store.set("opt",opt);store.set("stRecent",ST.recent);store.set("plans",PL.st);store.set("mem",MEM.st);try{carPush()}catch(e){}
  if(m.histOff)store.set("histOff",JSON.parse(m.histOff));if(m.remTime){const rt=JSON.parse(m.remTime);if(typeof rt==="string"&&/^\d{2}:\d{2}$/.test(rt))store.set("remTime",rt)}
  if(m.pos&&!playing){const p=JSON.parse(m.pos);p.q=(Array.isArray(p.q)?p.q:[]).filter(okQ);p.p=Math.max(0,cNum(p.p)|0);if(JSON.stringify(p.q)!==JSON.stringify(queue)||p.p!==pos){queue=p.q;store.set("queue",queue);buildFlat();pos=Math.min(p.p,Math.max(0,flat.length-1));store.set("pos",pos);renderQueue();showNow()}}
  for(const k in om)if(opt[k]!==undefined&&$(om[k]))$(om[k]).value=opt[k];if(opt.rep&&$("#oRep"))$("#oRep").value=opt.rep;if(opt.by&&$("#oBy"))$("#oBy").value=opt.by;
  if(!$("#p-lists").hidden)renderLists();showChapter(cur[0],cur[1]);renderToday();
}finally{SY.applying=false}}
function syStatus(){if(savedView==="acct"&&!$("#p-lists").hidden&&!$("#syForm"))renderLists()}
async function sySync(){if(!SY.token||!SY.dek)return;if(SY.busy){SY.again=true;return}if(!navigator.onLine){SY.err="offline";return}
  SY.busy=true;
  try{for(let tries=0;tries<4;tries++){
    let base=SY.base||{};const loc=syFlat(),isCf=k=>k==="ft:cf"||k.startsWith("cf:"),noCf=o=>Object.fromEntries(Object.entries(o).filter(([k])=>!isCf(k)));
    // A copy of WordAbide too old to know about confessions drops them when it syncs. That isn't a deletion, so
    // whichever side still has them wins.
    const heal=!loc["ft:cf"]&&!!base["ft:cf"];if(heal)base=noCf(base);
    const pr=await syCall("/pull",{token:SY.token,since:heal?0:SY.ver});SY.own=!!pr.own;
    let merged=loc,server=base;
    if(pr.blob){server=await syOpen(pr.blob);if(loc["ft:cf"]&&!server["ft:cf"])base=noCf(base);merged=syMerge(base,loc,server);if(!syEq(merged,loc))syApply(merged)}
    else if(pr.ver<SY.ver)server={};
    if(syEq(merged,server)&&(pr.ver>0||!Object.keys(merged).length)){SY.ver=pr.ver;SY.base=merged;break}
    try{const ps=await syCall("/push",{token:SY.token,base:pr.ver,blob:await sySeal(merged)});SY.ver=ps.ver;SY.base=merged;break}
    catch(e){if(e.status===409)continue;throw e}}
    SY.last=Date.now();SY.err="";store.set("syVer",SY.ver);store.set("syBase",SY.base);store.set("syLast",SY.last)}
  catch(e){SY.err=e.offline?"offline":e.message;if(e.status===401){syForget();toast("Please sign in again to keep syncing")}}
  finally{SY.busy=false;syStatus();if(SY.again){SY.again=false;syLater(1500)}}}
function syLater(ms=4000){if(!SY.token)return;clearTimeout(SY.t);SY.t=setTimeout(sySync,ms)}
{const set0=store.set;store.set=(k,v)=>{set0(k,v);if(SY_KEYS.has(k)&&!SY.applying)syLater()}}
async function syStart(name,token,dek){setTimeout(()=>{try{cfUI()}catch(e){}},0);SY.user=name;SY.token=token;SY.dek=dek;store.set("syUser",name);store.set("syToken",token);store.set("syDek",b64(dek))}
function syForget(){SY.token="";SY.dek=null;SY.base=null;SY.ver=0;["syToken","syDek","syBase","syVer","syLast"].forEach(k=>{try{localStorage.removeItem("abide."+k)}catch(e){}});try{CF.pick=CF.ed=null;CF.open="";cfDraftSave();cfUI()}catch(e){}}
async function syRestore(){const d=store.get("syDek","");if(SY.token&&d){try{SY.dek=unb64(d)}catch(e){syForget()}}}
const agoTxt=t=>{if(!t)return"not yet";const s=(Date.now()-t)/1000;return s<60?"just now":s<3600?Math.round(s/60)+" min ago":s<86400?Math.round(s/3600)+" h ago":new Date(t).toLocaleDateString("en-GB")};
function syRender(el){
  if(!SY.url){el.innerHTML=`<h2>Account</h2><div class="empty muted">Accounts are being set up. WordAbide works fully without one.</div>`;return}
  if(SY.token&&SY.dek){el.innerHTML=`<h2>Your account</h2><p>Signed in as <b>${esc(SY.user)}</b>. Your playlists, history, bookmarks, highlights, notes, journal, settings and place in the reading sync automatically to every device you sign in on.</p>
    <p class="muted" style="font-size:15px">Last synced: ${SY.busy?"syncing now…":agoTxt(SY.last)}${SY.err&&!SY.busy?` · ${SY.err==="offline"?"offline, will sync when you're back online":esc(SY.err)}`:""}</p>
    <div class="row"><button class="pri" id="syNow">Sync now</button><button id="syPw">Change password</button><button id="syRc">New recovery code</button></div>
    <div class="row"><button id="syOut">Sign out</button><button id="syDel">Delete account</button></div>${SY.own?'<div class="row"><button id="syUse">App usage</button></div>':""}
    <p class="muted" style="font-size:13px">Everything is encrypted on your phone with your password before it's uploaded, so no one else can read it, including whoever runs WordAbide.</p>`;
    $("#syNow").onclick=()=>{SY.err="";sySync();renderLists()};$("#syPw").onclick=syChangePw;$("#syRc").onclick=syNewCode;$("#syOut").onclick=sySignOut;$("#syDel").onclick=syDelete;if($("#syUse"))$("#syUse").onclick=useSheet;return}
  const mode=SY.mode||"in";
  el.innerHTML=`<h2>Account (optional)</h2><p>Sign in to keep your playlists, history, bookmarks, highlights, notes, journal and settings on all your devices. WordAbide works fully without an account.</p>
  <div class="chips seg">${[["in","Sign in"],["up","Create account"],["rc","Forgot password"]].map(([k,n])=>`<button data-sym="${k}" aria-pressed="${mode===k}">${n}</button>`).join("")}</div>
  <form id="syForm" class="stack" autocomplete="on">
   <label>Username or email<input id="syName" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(SY.user)}" required></label>
   ${mode==="rc"?`<label>Recovery code<input id="syCode" autocomplete="off" autocapitalize="characters" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" required></label>`:""}
   <label>${mode==="rc"?"New password":"Password"}<input id="syPw1" type="password" name="password" autocomplete="${mode==="in"?"current-password":"new-password"}" required minlength="${mode==="in"?1:8}"></label>
   ${mode!=="in"?`<label>Type the password again<input id="syPw2" type="password" autocomplete="new-password" required></label>`:""}
   <button class="pri" id="syGo">${mode==="in"?"Sign in":mode==="up"?"Create account":"Reset password"}</button>
   <p id="syMsg" class="muted" style="font-size:15px;margin:0"></p>
  </form>
  <p class="muted" style="font-size:13px">${mode==="up"?"Use any username, or your email address (it's only used as your username; WordAbide never sends emails). You'll get a recovery code to keep safe: it's the only way back in if you forget your password. ":""}Your password never leaves this phone, and everything is encrypted before upload.</p>`;
  el.querySelectorAll("[data-sym]").forEach(b=>b.onclick=()=>{SY.mode=b.dataset.sym;renderLists()});
  $("#syForm").onsubmit=async e=>{e.preventDefault();const msg=$("#syMsg"),go=$("#syGo");const name=syNorm($("#syName").value),pw=$("#syPw1").value;
    if(!/^[a-z0-9._@+-]{3,64}$/.test(name)){msg.textContent="Usernames are 3 to 64 letters or numbers (and . _ - @ +), with no spaces.";return}
    if(mode!=="in"){if(pw.length<8){msg.textContent="Use at least 8 characters for your password.";return}if(pw!==$("#syPw2").value){msg.textContent="The two passwords don't match.";return}}
    go.disabled=true;msg.textContent=mode==="in"?"Signing in…":mode==="up"?"Creating your account…":"Checking your recovery code…";
    try{if(mode==="in")await sySignIn(name,pw);else if(mode==="up")await sySignUp(name,pw);else await syRecover(name,$("#syCode").value,pw)}
    catch(err){msg.textContent=err.message;go.disabled=false}};
}
async function sySignUp(name,pw){const p=await syDerive(pw,name,PW_ITER),code=syCode(),r=await syDerive(syCodeNorm(code),name,RC_ITER),dek=crypto.getRandomValues(new Uint8Array(32));
  const res=await syCall("/signup",{name,auth:p.auth,rec:r.auth,wrapPwd:await syWrap(p.key,dek),wrapRec:await syWrap(r.key,dek),kdf:"pbkdf2-sha256:"+PW_ITER});
  await syStart(name,res.token,dek);SY.ver=0;SY.base={};renderLists();sySync();syShowCode(code,true)}
async function sySignIn(name,pw){const p=await syDerive(pw,name,PW_ITER),res=await syCall("/login",{name,auth:p.auth});let dek;
  try{dek=await syUnwrap(p.key,res.wrapPwd)}catch(e){throw new Error("Couldn't unlock this account's data")}
  await syStart(name,res.token,dek);SY.ver=0;SY.base={};renderLists();toast("Signed in. Syncing your things…");await sySync();toast("Signed in as "+name)}
async function syRecover(name,code,pw){const rc=syCodeNorm(code);if(rc.replace(/-/g,"").length!==25)throw new Error("Recovery codes have 25 letters and numbers, like XXXXX-XXXXX-XXXXX-XXXXX-XXXXX.");
  const r=await syDerive(rc,name,RC_ITER),first=await syCall("/recover",{name,rec:r.auth});let dek;try{dek=await syUnwrap(r.key,first.wrapRec)}catch(e){throw new Error("Couldn't unlock this account's data")}
  const p=await syDerive(pw,name,PW_ITER),res=await syCall("/recover",{name,rec:r.auth,newAuth:p.auth,wrapPwd:await syWrap(p.key,dek)});
  await syStart(name,res.token,dek);SY.ver=0;SY.base={};renderLists();await sySync();toast("Password changed and signed in")}
function syShowCode(code,isNew){sheet(`<h2>${isNew?"Your account is ready":"Your new recovery code"}</h2><p><b>Save this recovery code.</b> It's the only way back into your account if you forget your password; WordAbide can't reset it for you.</p>
  <p style="font:700 22px/1.4 ui-monospace,Menlo,monospace;letter-spacing:1px;background:var(--pan);padding:12px;border-radius:12px;text-align:center;word-break:break-all">${esc(code)}</p>
  <div class="row"><button id="rcCopy">Copy</button><button id="rcSave">Save as a file</button></div>
  <label style="display:flex;gap:10px;align-items:center;font-size:16px;margin:10px 0"><input type="checkbox" id="rcOk" style="width:22px;height:22px;min-height:0"> I've saved my recovery code somewhere safe</label>
  <div class="row"><button class="pri" id="rcDone" disabled>Done</button></div>`);
  $("#rcOk").onchange=e=>$("#rcDone").disabled=!e.target.checked;$("#rcDone").onclick=closeSheet;
  $("#rcCopy").onclick=async()=>{try{await navigator.clipboard.writeText(code);toast("Copied")}catch(e){toast("Couldn't copy; please write it down")}};
  $("#rcSave").onclick=()=>{const txt=`WordAbide recovery code\nUsername: ${SY.user}\nRecovery code: ${code}\n\nKeep this safe. It lets you set a new password if you forget yours.\n`,name=`WordAbide recovery code ${SY.user}.txt`;
    if(NATIVE){const u=WordAbideNative.saveFile(name,"text/plain",txt);toast(u?"Saved to your Downloads folder":"Couldn't save the file");return}
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1500);toast("Saved to your Downloads")}}
function syAsk(title,body,btn,fields,go){sheet(`<h2>${title}</h2>${body}<form id="saF" class="stack">${fields}<button class="pri">${btn}</button><p id="saM" class="muted" style="margin:0"></p></form><div class="row"><button data-close>Cancel</button></div>`);
  $("#saF").onsubmit=async e=>{e.preventDefault();const m=$("#saM"),b=$("#saF button.pri");b.disabled=true;m.textContent="Working…";try{await go();}catch(err){m.textContent=err.message;b.disabled=false}}}
function syChangePw(){syAsk("Change password","","Change password",`<label>Current password<input type="password" id="cp0" autocomplete="current-password" required></label><label>New password<input type="password" id="cp1" autocomplete="new-password" minlength="8" required></label><label>Type the new password again<input type="password" id="cp2" autocomplete="new-password" required></label>`,async()=>{
  if($("#cp1").value!==$("#cp2").value)throw new Error("The new passwords don't match.");if($("#cp1").value.length<8)throw new Error("Use at least 8 characters.");
  const o=await syDerive($("#cp0").value,SY.user,PW_ITER),n=await syDerive($("#cp1").value,SY.user,PW_ITER);
  const r=await syCall("/password",{token:SY.token,auth:o.auth,newAuth:n.auth,wrapPwd:await syWrap(n.key,SY.dek)});SY.token=r.token;store.set("syToken",r.token);closeSheet();toast("Password changed. Other devices will ask you to sign in again.")})}
function syNewCode(){syAsk("New recovery code","<p>This replaces your old recovery code, which will stop working.</p>","Make a new code",`<label>Your password<input type="password" id="nc0" autocomplete="current-password" required></label>`,async()=>{
  const o=await syDerive($("#nc0").value,SY.user,PW_ITER),code=syCode(),r=await syDerive(syCodeNorm(code),SY.user,RC_ITER);
  await syCall("/newcode",{token:SY.token,auth:o.auth,rec:r.auth,wrapRec:await syWrap(r.key,SY.dek)});syShowCode(code,false)})}
function sySignOut(){sheet(`<h2>Sign out?</h2><p>Your things stay saved in your account. On this phone:</p><div class="row"><button class="pri" id="soKeep">Sign out, keep them on this phone</button><button id="soWipe">Sign out and remove them from this phone</button></div><div class="row"><button data-close>Cancel</button></div>`);
  const out=async wipe=>{try{await syCall("/logout",{token:SY.token})}catch(e){}syForget();if(wipe){SY.applying=true;lists=[];marks={hl:{},bm:{},nt:{}};journal=[];hist=[];["lists","marks","journal","hist","cf"].forEach(k=>store.set(k,k==="marks"?marks:[]));CF.st=[];store.set("cfOn","");SY.applying=false}closeSheet();renderLists();showChapter(cur[0],cur[1]);toast("Signed out")};
  $("#soKeep").onclick=()=>out(false);$("#soWipe").onclick=()=>out(true)}
function syDelete(){syAsk("Delete your account?","<p>This permanently deletes your account and everything saved in it online. It can't be undone. The copy on this phone stays until you remove it.</p>","Delete my account",`<label>Your password<input type="password" id="da0" autocomplete="current-password" required></label>`,async()=>{
  const o=await syDerive($("#da0").value,SY.user,PW_ITER);await syCall("/delete",{token:SY.token,auth:o.auth});syForget();SY.user="";store.set("syUser","");closeSheet();renderLists();toast("Account deleted")})}
syRestore();
if(LOCALDEV&&store.get("syUrlTest",""))window.__wa=c=>eval(c); // local testing only, never on the live site
document.addEventListener("visibilitychange",()=>{if(SY.token)sySync()});
setInterval(()=>{if(SY.token&&document.visibilityState==="visible")sySync()},120000);
window.addEventListener("online",()=>{if(SY.token)sySync()});

/* ---------- My voice: your own recordings play instead of a computer voice ---------- */
// Recordings stay on this phone (IndexedDB store "mv"), keyed "translation|reference". They are KJV only,
// because the licensed translations may not be kept as audio.
const MV={keys:new Set(),cache:new Map(),rec:null,stream:null,parts:[],timer:null,t0:0,blob:null,dur:0,audio:null};
const mvKey=r=>ver+"|"+r;
const mvOn=()=>opt.mv!=="off";
async function mvLoad(){try{const d=await idb();await new Promise(res=>{const q=d.transaction("mv").objectStore("mv").getAllKeys();q.onsuccess=()=>{MV.keys=new Set(q.result);res()};q.onerror=res})}catch(e){}}
async function mvDel(k){try{const d=await idb();await new Promise(r=>{const t=d.transaction("mv","readwrite");t.objectStore("mv").delete(k);t.oncomplete=r;t.onerror=r})}catch(e){}MV.keys.delete(k);MV.cache.delete(k)}
async function mvAll(){try{const d=await idb();return await new Promise(res=>{const out=[];const q=d.transaction("mv").objectStore("mv").openCursor();q.onsuccess=()=>{const c=q.result;if(c){out.push([c.key,c.value]);c.continue()}else res(out)};q.onerror=()=>res(out)})}catch(e){return[]}}
// The recording to use for this verse: an exact part first, then the whole verse.
function mvFor(f){if(!f||f.cf||!mvOn()||audioRule()!=="full"||!MV.keys.size)return null;const qr=queue[f.qi];
  if(qr&&partOf(qr)&&MV.keys.has(mvKey(qr)))return mvKey(qr);const k=mvKey(vkey(f.b,f.c,f.v));return MV.keys.has(k)?k:null}
function sayOrPlay(f,t,done){const k=mvFor(f);if(k)return mvPlay(k,t,done);if(nrOn()){const x=nrFor(f);if(x){nrPlay.sv=0;return nrPlay(x,t,done)}}speak(t,done)}
async function mvBuf(k){if(MV.cache.has(k))return MV.cache.get(k);const r=await idbGet(k,"mv");if(!r||!r.blob)throw new Error("recording missing");ensureCtx();
  const buf=await ctx.decodeAudioData(await r.blob.arrayBuffer());MV.cache.set(k,buf);if(MV.cache.size>40)MV.cache.delete(MV.cache.keys().next().value);return buf}
async function mvPlay(k,t,done){const my=++token;KEEP.ttsAt=Date.now();
  try{ensureCtx();const buf=await mvBuf(k);if(my!==token)return;if(ctx.state!=="running")try{await ctx.resume()}catch(e){}
    await playBuf(buf,my);if(my===token)done()}
  catch(e){if(my!==token)return;console.warn(e);speak(t,done)}}
function mvRelease(){try{if(MV.rec&&MV.rec.state!=="inactive"){MV.rec.onstop=null;MV.rec.stop()}}catch(e){}clearInterval(MV.timer);
  try{MV.stream&&MV.stream.getTracks().forEach(x=>x.stop())}catch(e){}MV.stream=null;MV.rec=null;try{MV.audio&&MV.audio.pause()}catch(e){}}
function nativeVer(){try{return WordAbideNative.version()}catch(e){return "1.0"}}
function mvSheet(ref){
  if(audioRule()!=="full"){toast("Recordings are for the KJV. Switch the translation to KJV to record.");return}
  if(NATIVE&&nativeVer()<"1.2"){sheet(`<h2>Update the Android app</h2><p>Recording your voice needs WordAbide for Android version 1.2. Download it and tap Install; it replaces this version and keeps everything on your phone.</p><div class="row"><button class="pri" id="apkGo2">Download update</button><button data-close>Later</button></div>`);$("#apkGo2").onclick=()=>{WordAbideNative.openUrl("https://fobanks.github.io/wordabide/app/WordAbide.apk");closeSheet()};return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){toast("This browser can't record sound");return}
  if(playing)stop();
  const k=mvKey(ref),had=MV.keys.has(k),isPart=!!partOf(ref);MV.blob=null;
  sheet(`<h2>Record ${esc(label(ref))}</h2><p class="muted" style="margin-top:0">Read this aloud in a quiet place, holding the phone near you. Your recording then plays instead of the computer voice whenever this ${isPart?"part":"verse"} is played.</p>
  <p class="scrip" style="font-size:20px;line-height:1.55;margin:12px 0">${esc(textOf(ref))}</p>
  <p id="mvStat" class="muted" style="min-height:1.4em">${had?"You've already recorded this. Record again to replace it.":"Tap Record, read, then tap Stop."}</p>
  <div class="row"><button class="pri" id="mvRec">● Record</button><button id="mvListen"${had?"":" disabled"}>▶ Listen</button><button id="mvSave" disabled>Save</button>${had?'<button id="mvDelB">Delete</button>':""}<button data-close>Close</button></div>`);
  const stat=m=>{const el=$("#mvStat");if(el)el.textContent=m};
  $("#mvRec").onclick=async()=>{
    if(MV.rec&&MV.rec.state==="recording"){MV.rec.stop();return}
    try{MV.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
    catch(e){stat(e&&e.name==="NotAllowedError"?"WordAbide isn't allowed to use the microphone. Allow it in your phone's settings for "+(NATIVE?"the WordAbide app":"Chrome")+", then try again.":"Couldn't start the microphone.");return}
    const mime=["audio/webm;codecs=opus","audio/ogg;codecs=opus","audio/mp4","audio/webm"].find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})||"";
    MV.parts=[];MV.rec=new MediaRecorder(MV.stream,mime?{mimeType:mime,audioBitsPerSecond:48000}:{});
    MV.rec.ondataavailable=e=>{if(e.data&&e.data.size)MV.parts.push(e.data)};
    MV.rec.onstop=()=>{clearInterval(MV.timer);MV.dur=(Date.now()-MV.t0)/1000;try{MV.stream.getTracks().forEach(x=>x.stop())}catch(e){}MV.stream=null;
      MV.blob=new Blob(MV.parts,{type:(MV.rec&&MV.rec.mimeType)||mime||"audio/webm"});MV.rec=null;
      const b=$("#mvRec");if(!b)return;b.textContent="● Record again";$("#mvListen").disabled=false;$("#mvSave").disabled=MV.dur<0.8;
      stat(MV.dur<0.8?"That was too short. Try again.":`Recorded ${MV.dur.toFixed(1)} seconds. Listen, then Save.`)};
    MV.t0=Date.now();MV.rec.start(250);$("#mvRec").textContent="■ Stop";$("#mvListen").disabled=true;$("#mvSave").disabled=true;
    MV.timer=setInterval(()=>{const s=(Date.now()-MV.t0)/1000;stat(`Recording… ${Math.floor(s)} s`);if(s>=180){MV.rec&&MV.rec.stop()}},250)};
  $("#mvListen").onclick=async()=>{try{MV.audio&&MV.audio.pause()}catch(e){}let src=MV.blob;if(!src){const r=await idbGet(k,"mv");src=r&&r.blob}if(!src)return;
    MV.audio=new Audio(URL.createObjectURL(src));MV.audio.onended=()=>URL.revokeObjectURL(MV.audio.src);MV.audio.play().catch(()=>stat("Couldn't play it back."))};
  $("#mvSave").onclick=async()=>{if(!MV.blob)return;await idbPut(k,{ref,ver,mime:MV.blob.type,dur:Math.round(MV.dur*10)/10,t:Date.now(),blob:MV.blob},"mv");MV.keys.add(k);MV.cache.delete(k);
    closeSheet();toast("Saved. It plays in your voice from now on.");showChapter(cur[0],cur[1]);if(savedView==="mv"&&!$("#p-lists").hidden)renderLists();buildFlat();showNow()};
  if(had)$("#mvDelB").onclick=async()=>{await mvDel(k);closeSheet();toast("Recording deleted");showChapter(cur[0],cur[1]);if(savedView==="mv")renderLists();showNow()};
}
async function mvRender(el){
  const all=(await mvAll()).filter(([k,v])=>v&&v.ref).sort((x,y)=>(y[1].t||0)-(x[1].t||0));
  el.innerHTML=`<h2>My voice</h2><p>Record yourself reading verses, or parts of verses, and WordAbide plays your own voice instead of a computer voice, with the same repeat settings. In Read, tap a verse and choose <b>Record</b>, or record a part from <b>Play part</b>.</p>
  <label class="row" style="align-items:center;gap:10px"><input type="checkbox" id="mvUse"${mvOn()?" checked":""} style="width:22px;height:22px"> Use my recordings when they're available</label>
  <p class="muted" style="font-size:14px">Recordings stay on this phone. They aren't synced to your account, but they are included in a backup file. They're for the KJV only.</p>`+
  (all.length?`<ul class="res">${all.map(([k,v])=>`<li><div class="r">${esc(label(v.ref))} · ${esc(String(v.ver||"").toUpperCase())} · ${esc((+v.dur||0).toFixed(1))} s</div><div class="acts"><button data-mvp="${esc(k)}">▶ Listen</button><button data-mvq="${esc(v.ref)}">Play on repeat</button><button data-mvr="${esc(v.ref)}">Record again</button><button data-mvd="${esc(k)}">Delete</button></div></li>`).join("")}</ul>`:`<div class="empty muted">No recordings yet.</div>`);
  $("#mvUse").onchange=e=>{opt.mv=e.target.checked?"on":"off";store.set("opt",opt);showChapter(cur[0],cur[1])};
  el.querySelectorAll("[data-mvp]").forEach(b=>b.onclick=async()=>{const r=await idbGet(b.dataset.mvp,"mv");if(!r||!r.blob)return;try{MV.audio&&MV.audio.pause()}catch(e){}MV.audio=new Audio(URL.createObjectURL(r.blob));MV.audio.play().catch(()=>{})});
  el.querySelectorAll("[data-mvq]").forEach(b=>b.onclick=()=>setQueue([b.dataset.mvq],true,{by:"verse",rep:"0",loop:"0"},"My voice recordings"));
  el.querySelectorAll("[data-mvr]").forEach(b=>b.onclick=()=>mvSheet(b.dataset.mvr));
  el.querySelectorAll("[data-mvd]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this recording?"))return;await mvDel(b.dataset.mvd);renderLists();showChapter(cur[0],cur[1])});
}
const toB64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(",")[1]||"");r.onerror=rej;r.readAsDataURL(blob)});
async function mvExport(){const out=[];for(const[k,v]of await mvAll()){if(!v||!v.blob)continue;try{out.push({k,ref:v.ref,ver:v.ver,mime:v.mime||v.blob.type,dur:v.dur,t:v.t,data:await toB64(v.blob)})}catch(e){}}return out}
async function mvImport(list){let n=0;if(!Array.isArray(list))return 0;
  for(const x of list){if(!x||typeof x!=="object")continue;const ver2=String(x.ver||"");if(!/^[a-z]{2,6}$/.test(ver2)||!okRef(x.ref)||x.k!==ver2+"|"+x.ref)continue;
    const mime=typeof x.mime==="string"&&/^audio\/[a-z0-9.+-]+(;[ a-z0-9=.,+-]*)?$/i.test(x.mime)&&x.mime.length<80?x.mime:"audio/webm";
    if(typeof x.data!=="string"||x.data.length>8e6||!/^[A-Za-z0-9+/=]+$/.test(x.data))continue;
    try{const bin=atob(x.data),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      await idbPut(x.k,{ref:x.ref,ver:ver2,mime,dur:Math.max(0,Math.min(600,+x.dur||0)),t:+x.t||Date.now(),blob:new Blob([u],{type:mime})},"mv");MV.keys.add(x.k);n++}catch(e){}}
  return n}
/* ---------- Human narrator: the LibriVox KJV read by Michael Armenta (public domain) ----------
   data/narrator.json (tools/narrator_index.py) says where each verse starts and ends in each recording.
   Recordings stream from archive.org, or play from the phone once a book is downloaded (IndexedDB "nr:<section>"). */
/* ---------- Reading plans: a passage a day, read aloud, ticked off when it finishes ---------- */
const PLANS=[
 {id:"year",n:"Bible in a year",d:"Genesis to Revelation in 365 days",days:365,b:[0,65]},
 {id:"nt90",n:"New Testament in 90 days",d:"Matthew to Revelation in three months",days:90,b:[39,65]},
 {id:"gos30",n:"The Gospels in 30 days",d:"Matthew, Mark, Luke and John",days:30,b:[39,42]},
 {id:"pp31",n:"Psalms and Proverbs in a month",d:"A few psalms and a chapter of Proverbs each day",days:31,pp:true}];
const MIN_PER_V=100.75*60/31102; // the narrator reads the whole Bible in about 100 hours
const PL={st:store.get("plans",{}),cache:{},cur:null};
const today0=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
// Splits whole chapters into days of about the same length.
function plChunk(chs,days){const tot=chs.reduce((a,x)=>a+x[2],0),out=[];let i=0,acc=0;
  for(let d=0;d<days;d++){const day=[];if(d===days-1){while(i<chs.length){acc+=chs[i][2];day.push(chs[i++])}out.push(day);break}
    const goal=tot*(d+1)/days;
    while(i<chs.length&&(!day.length||acc+chs[i][2]/2<=goal)&&chs.length-i-1>=days-d-1){acc+=chs[i][2];day.push(chs[i++])}
    out.push(day)}
  return out}
const chRef=([b,c,n])=>`${b}.${c}.1-${b}.${c}.${n}`;
async function planDays(p){if(PL.cache[p.id])return PL.cache[p.id];const K=await getJSON("kjv");
  const chs=(a,z)=>{const o=[];for(let b=a;b<=z;b++)K[b].forEach((ch,ci)=>o.push([b,ci+1,ch.length]));return o};
  let days;
  if(p.pp){const ps=plChunk(chs(18,18),31);days=ps.map((d,i)=>[...d,[19,i+1,K[19][i].length]])}
  else days=plChunk(chs(p.b[0],p.b[1]),p.days);
  return PL.cache[p.id]=days.map(d=>d.map(chRef))}
// "Genesis 1–3", "Genesis 50; Exodus 1–2"
function plLabel(refs){const g=[];refs.forEach(r=>{const[b,c]=P(r.split("-")[0]);const l=g[g.length-1];if(l&&l.b===b&&l.z===c-1)l.z=c;else g.push({b,a:c,z:c})});
  return g.map(x=>`${NAMES[x.b]} ${x.a}${x.z>x.a?"–"+x.z:""}`).join("; ")}
const plMin=refs=>Math.max(1,Math.round(refs.reduce((a,r)=>a+expand(r).length,0)*MIN_PER_V));
const plDone=id=>new Set((PL.st[id]||{}).d||[]);
function plNext(id,days){const d=plDone(id);for(let i=0;i<days.length;i++)if(!d.has(i))return i;return null}
function plSave(){store.set("plans",PL.st);carPush()}
function plMark(id,day,on){const st=PL.st[id];if(!st)return;const d=new Set(st.d);if(on)d.add(day);else d.delete(day);st.d=[...d].sort((a,b)=>a-b);plSave()}
function plStatus(id,days){const st=PL.st[id],done=plDone(id).size,el=Math.min(days.length,today0()-st.s+1),k=el-1-done;
  if(done>=days.length)return"Finished — well done!";return k>0?`${k} day${k===1?"":"s"} behind`:done>el?`${done-el} day${done-el===1?"":"s"} ahead`:"On track"}
async function plPlay(id,day){const p=PLANS.find(x=>x.id===id);if(!p)return;const days=await planDays(p);const refs=days[day];if(!refs)return;
  if(!PL.st[id]){PL.st[id]={s:today0(),d:[]};plSave()}
  if(isApi(ver)){try{await ensureRefs(refs)}catch(e){return apiErr(e)}}
  PL.cur={id,day,q:JSON.stringify(refs)};setQueue(refs,true,{by:"passage",rep:"1",loop:"0"},srcPath("Reading plans",p.n,"Day "+(day+1)))}
// Called when the list being read comes to its end.
function plFinished(){const c=PL.cur;if(!c||JSON.stringify(queue)!==c.q)return;PL.cur=null;plMark(c.id,c.day,true);
  toast(`Day ${c.day+1} done ✓`);if(!$("#p-topics").hidden&&EXSEC==="plans")renderPlans()}
async function renderPlans(){EXSEC="plans";collView=true;ctxTop="Reading plans";store.set("seenPlans",true);const el=$("#topBody");
  el.innerHTML=loadingHTML;let all;try{all=await Promise.all(PLANS.map(planDays))}catch(e){return apiErr(e,el)}
  const act=PLANS.map((p,i)=>[p,all[i]]).filter(([p])=>PL.st[p.id]),rest=PLANS.map((p,i)=>[p,all[i]]).filter(([p])=>!PL.st[p.id]);
  el.innerHTML=`<div class="row"><button id="sxBack">‹ Explore</button></div><h2>Reading plans</h2><p class="muted" style="margin-top:0">A passage a day, read aloud. It's ticked off when it finishes playing, or tap Mark as read.</p>`+
   act.map(([p,days])=>{const nx=plNext(p.id,days),done=plDone(p.id).size;return`<div class="tcard plcard"><div class="r">${esc(p.n)}</div>
    <div class="muted" style="font-size:13px">${done} of ${days.length} days · ${esc(plStatus(p.id,days))}</div><progress max="${days.length}" value="${done}"></progress>
    ${nx!=null?`<div class="tref">Day ${nx+1}: ${esc(plLabel(days[nx]))}</div><div class="muted" style="font-size:13px">About ${plMin(days[nx])} min</div>
    <div class="row" style="margin:6px 0 0"><button class="pri" data-plp="${p.id}" data-pld="${nx}">Play day ${nx+1}</button><button data-plm="${p.id}" data-pld="${nx}">Mark as read</button><button data-plo="${p.id}">All days</button></div>`
    :`<div class="row" style="margin:6px 0 0"><button data-plo="${p.id}">All days</button><button data-plr="${p.id}">Start again</button></div>`}</div>`}).join("")+
   (rest.length?`<h3>${act.length?"More plans":"Choose a plan"}</h3><div class="promgrid">${rest.map(([p,days])=>{const v=days.reduce((a,d)=>a+d.reduce((x,r)=>x+expand(r).length,0),0);
    return`<button class="promcat" data-pls="${p.id}"><b>${esc(p.n)}</b><span class="muted">${esc(p.d)} · ${days.length} days · about ${Math.round(v*MIN_PER_V/days.length)} min a day</span></button>`}).join("")}</div>`:"");
  $("#sxBack").onclick=()=>{EXSEC=null;renderTopicHome("")};plBind(el);window.scrollTo({top:$("#topBody").offsetTop-80})}
function plBind(el){
  el.querySelectorAll("[data-plm]").forEach(b=>b.onclick=()=>{plMark(b.dataset.plm,+b.dataset.pld,true);toast("Marked as read");renderPlans()});
  el.querySelectorAll("[data-plo]").forEach(b=>b.onclick=()=>openPlan(b.dataset.plo));
  el.querySelectorAll("[data-pls]").forEach(b=>b.onclick=()=>{PL.st[b.dataset.pls]={s:today0(),d:[]};plSave();toast("Plan started. Day 1 is ready.");renderPlans()});
  el.querySelectorAll("[data-plr]").forEach(b=>b.onclick=()=>{PL.st[b.dataset.plr]={s:today0(),d:[]};plSave();renderPlans()})}
async function openPlan(id){const p=PLANS.find(x=>x.id===id);if(!p)return;const days=await planDays(p),done=plDone(id),el=$("#topBody");ctxTop=srcPath("Reading plans",p.n);
  const st=PL.st[id],nx=plNext(id,days);
  el.innerHTML=`<div class="row"><button id="plBack">‹ Reading plans</button></div><h2>${esc(p.n)}</h2><p class="muted" style="margin-top:0">${esc(p.d)}${st?` · started ${esc(fmtDate(st.s*864e5))} · ${esc(plStatus(id,days))}`:""}</p>
   <ul class="res pldays">${days.map((d,i)=>`<li id="pld${i}"${done.has(i)?' class="done"':""}><div class="r">Day ${i+1}${done.has(i)?" ✓":""}</div><div>${esc(plLabel(d))} <span class="muted">· ${plMin(d)} min</span></div>
    <div class="acts"><button data-plp="${id}" data-pld="${i}">Play</button><button data-plt="${i}">${done.has(i)?"Mark as not read":"Mark as read"}</button></div></li>`).join("")}</ul>
   ${st?`<div class="row"><button id="plStop">Stop this plan</button></div>`:""}`;
  $("#plBack").onclick=renderPlans;plBind(el);
  el.querySelectorAll("[data-plt]").forEach(b=>b.onclick=()=>{const i=+b.dataset.plt;if(!PL.st[id])PL.st[id]={s:today0(),d:[]};plMark(id,i,!plDone(id).has(i));openPlan(id)});
  if($("#plStop"))$("#plStop").onclick=()=>{sheet(`<h2>Stop “${esc(p.n)}”?</h2><p>Your progress in this plan is removed.</p><div class="row"><button class="pri" id="plStopOk">Stop the plan</button><button data-close>Keep it</button></div>`);
    $("#plStopOk").onclick=()=>{delete PL.st[id];plSave();closeSheet();renderPlans()}};
  const t=nx!=null&&$("#pld"+nx);window.scrollTo({top:t?t.offsetTop-120:$("#topBody").offsetTop-80})}
// A small card on the Explore page for the next reading of your plan.
function planHomeHTML(){const p=PLANS.find(x=>PL.st[x.id]&&PL.cache[x.id]&&plNext(x.id,PL.cache[x.id])!=null);
  if(!p){if(Object.keys(PL.st).length&&!PL.warm){PL.warm=1;Promise.all(PLANS.filter(x=>PL.st[x.id]).map(planDays)).then(()=>{if(!collView)renderTopicHome($("#topIn").value)}).catch(()=>{})}return""}
  const days=PL.cache[p.id],nx=plNext(p.id,days);
  return`<div class="promday small"><div class="muted" style="font-size:13px">Today's reading · ${esc(p.n)} · day ${nx+1}</div><div class="r">${esc(plLabel(days[nx]))}</div>
   <div class="acts"><button class="pri" data-plp="${p.id}" data-pld="${nx}">Play</button><button data-sec="plans">Reading plans</button></div></div>`}

/* ---------- Memorise a verse ---------- */
const MEM={st:store.get("mem",{}),ref:null,said:""};
const MEM_IV=[1,2,4,7,14,30,60];
const MEM_LV=["Show all","Hide some","Hide most","First letters","Hide all"];
function memSave(){store.set("mem",MEM.st)}
const memWords=ref=>vWords(textOf(ref));
const memNorm=w=>w.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]/g,"");
function memMask(w,l){return w.map((x,i)=>{const hide=l===4||l===2&&i%3!==0||l===1&&i%3===1;
  if(l===3)return`<span class="mw">${esc(x.match(/^\W*\w/)?x.match(/^\W*\w/)[0]:x)}<span class="mh">${"·".repeat(Math.max(1,Math.min(6,x.length-1)))}</span></span>`;
  return hide?`<span class="mw mh">${"_".repeat(Math.max(2,Math.min(8,x.replace(/\W/g,"").length)))}</span>`:`<span class="mw">${esc(x)}</span>`}).join(" ")}
// Lines up what you said with the verse: which of its words you got.
function memMatch(w,said){const a=w.map(memNorm),b=vWords(said).map(memNorm).filter(Boolean),n=a.length,m=b.length;
  const L=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a[i]&&a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const ok=new Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(a[i]&&a[i]===b[j]){ok[i]=true;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
  a.forEach((x,k)=>{if(!x)ok[k]=true});return ok}
const memDueN=()=>Object.values(MEM.st).filter(x=>x.due<=today0()).length;
function memAdd(ref){ref=baseRef(ref);if(!MEM.st[ref]){MEM.st[ref]={l:0,due:today0(),s:0,t:Date.now()};memSave();toast("Added to Memorise")}memOpen(ref)}
function memWhen(x){const k=x.due-today0();return k<=0?"Due today":k===1?"Next: tomorrow":`Next: in ${k} days`}
async function memOpen(ref){const x=MEM.st[ref];if(!x)return;MEM.ref=ref;MEM.said="";
  if(isApi(ver)&&!loadedRefs([ref])){try{await ensureRefs([ref])}catch(e){return apiErr(e)}}
  sheet(`<div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Memorise</h2><button data-close>Close</button></div>
   <div class="r" style="margin-top:6px">${esc(label(ref))} <span class="muted" style="font-size:13px">· ${esc(memWhen(x))}</span></div>
   <div class="memlv" role="group" aria-label="How much to hide">${MEM_LV.map((n,i)=>`<button data-ml="${i}" aria-pressed="${x.l===i}">${n}</button>`).join("")}</div>
   <p class="scrip memtxt" id="mmTxt"></p>
   <div class="row"><button class="pri" id="mmSay">Say it</button><button id="mmType">Type it</button><button id="mmListen">Listen</button></div>
   <p class="muted" id="mmLive" style="font-size:14px;min-height:1.2em"></p><div id="mmOut"></div>
   <div class="row" style="margin-top:10px"><button id="mmDel">Remove from Memorise</button></div>`);
  const draw=()=>{$("#mmTxt").innerHTML=memMask(memWords(ref),x.l);$("#sheetIn").querySelectorAll("[data-ml]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.ml===x.l))};draw();
  $("#sheetIn").querySelectorAll("[data-ml]").forEach(b=>b.onclick=()=>{x.l=+b.dataset.ml;memSave();draw()});
  $("#mmListen").onclick=()=>{memListenStop();setQueue([ref],true,{by:"verse",rep:"1",loop:"0"},"Memorise")};
  $("#mmType").onclick=()=>{memListenStop();$("#mmOut").innerHTML=`<textarea id="mmTA" rows="4" style="width:100%" placeholder="Type the verse from memory"></textarea><div class="row"><button class="pri" id="mmTOk">Check</button></div>`;
    $("#mmTA").focus();$("#mmTOk").onclick=()=>memCheck(ref,$("#mmTA").value)};
  $("#mmSay").onclick=()=>{if(MEM.on){memListenStop();return}memSay(ref)};
  $("#mmDel").onclick=()=>{delete MEM.st[ref];memSave();closeSheet();toast("Removed from Memorise");if(savedView==="mem"&&!$("#p-lists").hidden)renderLists()}}
function memCheck(ref,said){const x=MEM.st[ref];if(!x||!said.trim()){$("#mmOut").innerHTML=`<p class="muted">Nothing heard. Try again.</p>`;return}
  const w=memWords(ref),ok=memMatch(w,said),got=ok.filter(Boolean).length,sc=got/w.length,pc=Math.round(sc*100);let msg;
  if(sc>=0.9){x.s=(x.s||0)+1;const iv=MEM_IV[Math.min(x.s-1,MEM_IV.length-1)];x.due=today0()+iv;const up=x.l<4;if(up)x.l++;
    msg=`<b>${pc}% — well done!</b> Next review ${iv===1?"tomorrow":"in "+iv+" days"}.${up?` Now try “${MEM_LV[x.l]}”.`:""}`}
  else{x.s=0;x.due=today0();msg=`<b>${pc}%.</b> The words in red were missed. Have another go${x.l>0?", or show more words":""}.`}
  x.last=pc;x.r=Date.now();memSave();
  $("#mmOut").innerHTML=`<p>${msg}</p><p class="scrip memres">${w.map((t,i)=>`<span class="${ok[i]?"mok":"mmiss"}">${esc(t)}</span>`).join(" ")}</p>`;
  $("#mmTxt").innerHTML=memMask(w,x.l);$("#sheetIn").querySelectorAll("[data-ml]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.ml===x.l));
  if(savedView==="mem"&&!$("#p-lists").hidden)renderLists()}
// Speech recognition: the phone's own (Android app 1.3), or the browser's.
const SRec=window.SpeechRecognition||window.webkitSpeechRecognition;
const memCanHear=()=>NATIVE?typeof WordAbideNative.listen==="function":!!SRec;
function memSay(ref){
  if(NATIVE&&typeof WordAbideNative.listen!=="function"){sheet(`<h2>Update the Android app</h2><p>Saying a verse aloud needs WordAbide for Android version 1.3. Download it and tap Install; it replaces this version and keeps everything on your phone. Until then, use Type it.</p><div class="row"><button class="pri" id="apkGo3">Download update</button><button data-close>Later</button></div>`);$("#apkGo3").onclick=()=>{WordAbideNative.openUrl("https://fobanks.github.io/wordabide/app/WordAbide.apk");closeSheet()};return}
  if(!memCanHear()){toast("This browser can't listen. Use Type it instead.");return}
  if(playing)stop();MEM.on=true;MEM.said="";$("#mmSay").textContent="Done";$("#mmLive").textContent="Listening… say the verse, then tap Done.";
  const fin=(t,err)=>{if(!MEM.on)return;MEM.on=false;if($("#mmSay"))$("#mmSay").textContent="Say it";
    if(err&&!t){if($("#mmLive"))$("#mmLive").textContent=err==="not-allowed"||err==="perm"?"WordAbide needs permission to use the microphone.":"Didn't catch that. Try again, or use Type it.";return}
    if($("#mmLive"))$("#mmLive").textContent="You said: “"+t+"”";if(MEM.ref===ref)memCheck(ref,t)};
  MEM.fin=fin;
  if(NATIVE){try{WordAbideNative.listen()}catch(e){fin("","err")}return}
  try{const r=new SRec();MEM.rec=r;r.lang="en-GB";r.continuous=true;r.interimResults=true;
    r.onresult=e=>{let t="";for(const x of e.results)t+=x[0].transcript+" ";MEM.said=t.trim();if($("#mmLive"))$("#mmLive").textContent="“"+MEM.said+"”"};
    r.onerror=e=>{MEM.err=e.error};r.onend=()=>{MEM.rec=null;fin(MEM.said,MEM.err);MEM.err=null};r.start()}catch(e){fin("","err")}}
function memListenStop(){if(!MEM.on)return;if(NATIVE){try{WordAbideNative.stopListen()}catch(e){}}else if(MEM.rec){try{MEM.rec.stop()}catch(e){}}}
function memRender(el){const ks=Object.keys(MEM.st).sort((a,b)=>MEM.st[a].due-MEM.st[b].due||MEM.st[b].t-MEM.st[a].t),due=ks.filter(k=>MEM.st[k].due<=today0());
  if(!ks.length){el.innerHTML=`<h2>Memorise</h2><div class="empty muted">Nothing here yet. In the Read tab, tap a verse, then choose Memorise. Words fade step by step, then you say it from memory and WordAbide checks it.</div>`;return}
  el.innerHTML=`<h2>Memorise</h2><p class="muted" style="margin-top:0">${due.length?`${due.length} due today.`:"Nothing due today."} Verses come back after 1, 2, 4, 7, 14, 30 and 60 days as you get them right.</p>
   ${due.length?`<div class="row"><button class="pri" id="memGo">Practise the first one due</button></div>`:""}
   <ul class="res">${ks.map(k=>{const x=MEM.st[k];return`<li><div class="r">${esc(label(k))} <span class="muted" style="font-size:13px">· ${esc(memWhen(x))}${x.last!=null?` · last ${x.last}%`:""}</span></div>
    <div class="t scrip">${memMask(memWords(k),Math.min(x.l,3))}</div><div class="acts"><button class="pri" data-mo="${esc(k)}">Practise</button></div></li>`}).join("")}</ul>`;
  if($("#memGo"))$("#memGo").onclick=()=>memOpen(due[0]);el.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>memOpen(b.dataset.mo))}

/* ---------- Car mode: what Android Auto shows comes from here (Android app 1.3) ---------- */
function carPush(){if(!NATIVE||typeof WordAbideNative.carData!=="function")return;clearTimeout(PL.ct);PL.ct=setTimeout(async()=>{try{
  const plans=[];for(const p of PLANS){if(!PL.st[p.id])continue;const days=await planDays(p),nx=plNext(p.id,days);if(nx==null)continue;
    plans.push({id:p.id,n:p.n,items:[nx,nx+1,nx+2].filter(d=>d<days.length).map(d=>({day:d,label:`Day ${d+1}: ${plLabel(days[d])}`,refs:days[d]}))})}
  let pr=null;try{if(!PROM)await promLoad();const t=promToday();pr={label:label(t[2]),ref:baseRef(t[2])}}catch(e){}
  WordAbideNative.carData(JSON.stringify({v:1,names:NAMES,plans,lists:lists.map(l=>({name:l.name,refs:l.refs.map(baseRef)})),promise:pr}))}catch(e){}},400)}
// Readings finished in the car are ticked off here too.
function carPull(){if(!NATIVE||typeof WordAbideNative.carDone!=="function")return;try{const a=JSON.parse(WordAbideNative.carDone()||"[]");
  let n=0;for(const x of a)if(x&&PLANS.some(p=>p.id===x.p)&&Number.isInteger(x.d)&&PL.st[x.p]){plMark(x.p,x.d,true);n++}
  if(n){toast(n===1?"A reading you finished in the car was ticked off":`${n} readings you finished in the car were ticked off`);if(EXSEC==="plans")renderPlans()}}catch(e){}}

const NR={ix:null,el:null,url:null,sec:null,have:new Set(),timer:null};
async function nrIndex(){if(!NR.ix)try{NR.ix=await getJSON("narrator")}catch(e){}return NR.ix}
const nrOn=()=>opt.eng==="narr";
function nrFor(f){if(!f||f.cf||!NR.ix||ver!=="kjv"||f.part)return null;const c=NR.ix.v[f.b]&&NR.ix.v[f.b][f.c];return (c&&c[f.v-1])||null}
async function nrLoadHave(){try{const d=await idb();const keys=await new Promise(r=>{const q=d.transaction("f").objectStore("f").getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])});NR.have=new Set(keys.filter(k=>typeof k==="string"&&k.startsWith("nr:")).map(k=>k.slice(3)))}catch(e){}}
async function nrSrc(sec){if(NR.sec===sec&&NR.url)return NR.url;
  if(NR.url&&NR.url.startsWith("blob:"))URL.revokeObjectURL(NR.url);
  const blob=NR.have.has(sec)?await idbGet("nr:"+sec):null;
  NR.url=blob?URL.createObjectURL(blob):NR.ix.base+NR.ix.s[sec][0];NR.sec=sec;return NR.url}
// The human reading at the chosen speed, a little brisker or gentler than the recording.
const nrRate=()=>Math.max(.8,Math.min(1.3,1+((+opt.rate||.85)-.85)*.8));
async function nrPlay(x,t,done){const my=++token;KEEP.ttsAt=Date.now();
  try{const sec=String(x[0]),s=x[1],e=x[2],a=NR.el||(NR.el=new Audio());a.preload="auto";
    const u=await nrSrc(sec);if(my!==token)return;
    if(a.src!==u){a.src=u;await new Promise((res,rej)=>{const cl=()=>{a.removeEventListener("loadedmetadata",ok);a.removeEventListener("error",bad)},ok=()=>{cl();res()},bad=()=>{cl();rej(new Error("narrator audio"))};a.addEventListener("loadedmetadata",ok);a.addEventListener("error",bad);setTimeout(()=>{cl();rej(new Error("narrator timeout"))},25000)})}
    if(my!==token)return;
    a.playbackRate=nrRate();a.currentTime=Math.max(0,s-.08);await a.play();if(my!==token){a.pause();return}
    clearInterval(NR.timer);NR.timer=setInterval(()=>{if(my!==token){clearInterval(NR.timer);a.pause();return}
      if(a.currentTime>=e+.12||a.ended){clearInterval(NR.timer);a.pause();done()}},30)}
  catch(err){if(my!==token)return;console.warn(err);
    if(!nrPlay.warned){nrPlay.warned=1;toast(navigator.onLine?"Couldn't play the narrator, using another voice":"Offline: download this book's narration in Saved › Offline")}
    if(nrPlay.sv){nrPlay.sv=0;phoneSpeak(sayable(t),done);return}speak(t,done)}}
function nrStop(){clearInterval(NR.timer);try{NR.el&&NR.el.pause()}catch(e){}}
// Books with narration, each with its recordings (sections) and download size.
function nrBooks(){const m=new Map();if(!NR.ix)return[];for(const[sec,x]of Object.entries(NR.ix.s)){const b=x[3];if(!m.has(b))m.set(b,{b,secs:[],bytes:0});const o=m.get(b);o.secs.push(sec);o.bytes+=x[1]}return[...m.values()].sort((a,b)=>a.b-b.b)}
async function nrDownload(books,stat){let total=books.reduce((a,o)=>a+o.secs.filter(s=>!NR.have.has(s)).reduce((n,s)=>n+NR.ix.s[s][1],0),0)||1,done=0;
  try{navigator.storage&&navigator.storage.persist&&await navigator.storage.persist()}catch(e){}
  for(const o of books)for(const sec of o.secs){if(NR.have.has(sec))continue;const size=NR.ix.s[sec][1];
    const blob=await fetchBytes([NR.ix.base+NR.ix.s[sec][0]],g=>stat(Math.min(99,Math.round((done+g)/total*100)),NAMES[o.b]));
    await idbPut("nr:"+sec,blob);NR.have.add(sec);done+=size}
  stat(100,"")}
async function nrDelete(o){try{const d=await idb();await new Promise(r=>{const t=d.transaction("f","readwrite");o.secs.forEach(s=>t.objectStore("f").delete("nr:"+s));t.oncomplete=r;t.onerror=r})}catch(e){}o.secs.forEach(s=>NR.have.delete(s));if(o.secs.includes(NR.sec)){NR.sec=null}}
function nrHTML(){const bs=nrBooks();if(!bs.length)return"";const gb=n=>n>=1073741824?(n/1073741824).toFixed(1)+" GB":Math.round(n/1048576)+" MB";
  const left=bs.filter(o=>!o.secs.every(s=>NR.have.has(s)));
  return `<h3 id="nrH">Human narrator <span class="newtag">New</span></h3>
  <p class="muted" style="font-size:14px;margin-top:0">The King James Bible read by Michael Armenta for LibriVox (public domain). Choose <b>Human narrator</b> as the voice type in Playback settings. It plays online straight away; download a book to hear it offline.${Object.keys(NR.ix.s).length<127?" More books are being added.":""}</p>
  ${left.length?`<div class="row"><button id="nrAll">Download all ${bs.length===66?"":"available "}(${gb(left.reduce((a,o)=>a+o.bytes,0))})</button></div>`:""}
  <progress id="nrBar" max="100" value="0" style="width:100%;display:none"></progress><p id="nrStat" class="muted" style="min-height:1.2em;font-size:14px"></p>
  <ul class="res nrlist">${bs.map(o=>{const has=o.secs.every(s=>NR.have.has(s));return `<li><div class="r">${has?"✓ ":""}${esc(NAMES[o.b])} <span class="muted">· ${gb(o.bytes)}</span></div><div class="acts">${has?`<button data-nrdel="${o.b}">Remove</button>`:`<button data-nrget="${o.b}">Download</button>`}</div></li>`}).join("")}</ul>`}
function nrBind(el){const bar=$("#nrBar"),st=$("#nrStat");if(!bar)return;
  const run=async list=>{el.querySelectorAll("[data-nrget],#nrAll").forEach(b=>b.disabled=true);bar.style.display="block";
    try{OFF.lock=OFF.lock||(navigator.wakeLock&&await navigator.wakeLock.request("screen"))}catch(e){}
    try{await nrDownload(list,(p,name)=>{bar.value=p;st.textContent=p<100?`Downloading ${name}… ${p}%`:"Done. The narrator plays offline for these books."})}
    catch(e){st.textContent=`Stopped: ${navigator.onLine?"the download failed":"you're offline"}. Tap Download again to carry on.`}
    try{OFF.lock&&OFF.lock.release()}catch(e){}OFF.lock=null;const keep=st.textContent;await offRender($("#lBody"));const s2=$("#nrStat");if(s2)s2.textContent=keep};
  const all=$("#nrAll");if(all)all.onclick=()=>run(nrBooks());
  el.querySelectorAll("[data-nrget]").forEach(b=>b.onclick=()=>run(nrBooks().filter(o=>o.b===+b.dataset.nrget)));
  el.querySelectorAll("[data-nrdel]").forEach(b=>b.onclick=async()=>{if(!confirm(`Remove the narration of ${NAMES[+b.dataset.nrdel]} from this phone?`))return;await nrDelete(nrBooks().find(o=>o.b===+b.dataset.nrdel));offRender($("#lBody"))})}
/* ---------- Offline use: one download for everything that otherwise loads on first use ---------- */
const OFF={busy:false,lock:null,SEMB:34014426+711396+683+366+125+11943168+2577408,ST:6255098+2378630,XR:1378472};
async function offStatus(){let keys=new Set();try{const d=await idb();keys=await new Promise(r=>{const q=d.transaction("f").objectStore("f").getAllKeys();q.onsuccess=()=>r(new Set(q.result));q.onerror=()=>r(new Set())})}catch(e){}
  const has=async n=>{try{return !!(await caches.match(new URL("data/"+n+".json",location.href).href,{ignoreSearch:true}))}catch(e){return false}};
  const wasm=keys.has("ort-wasm-1.22");
  const ai=wasm&&keys.has("kokoro-q8")&&keys.has("kokoro-voices")&&keys.has("engine-v1");
  const sem=wasm&&SEM.files.every(n=>keys.has("sem:"+n))&&keys.has("sem:E")&&keys.has("sem:TE")&&keys.has("sem-eng-1");
  const st=await has("kjvs")&&await has("strongs"),xr=await has("xref");
  // what is still to download, counting the shared engine file only once
  let left=(ai?0:MODEL_CHARS+VOICES_CHARS)+(sem?0:OFF.SEMB)+(wasm?0:WASM_SIZE)+(st?0:OFF.ST)+(xr?0:OFF.XR);
  return{ai,sem,st,xr,wasm,left}}
const mb=n=>Math.max(1,Math.round(n/1048576))+" MB";
async function offRender(el){
  await nrIndex();const x=await offStatus();let est="";try{const e=await navigator.storage.estimate();const per=navigator.storage.persisted?await navigator.storage.persisted():false;est=`WordAbide is using ${mb(e.usage||0)} on this phone${per?", kept safe from automatic clean-up":""}.`}catch(e){}
  const row=(ok,name,what,size)=>`<li><div class="r">${ok?"✓":"○"} ${esc(name)}${ok?"":` <span class="muted">· ${size}</span>`}</div><div class="muted" style="font-size:14px">${esc(what)}</div></li>`;
  const cell=navigator.connection&&/cellular/.test(navigator.connection.type||"");
  el.innerHTML=`<h2>Offline use</h2><p>Download everything once, and WordAbide works with no internet: reading, listening in a natural voice, searching and word study.</p>
  <ul class="res offl">${row(true,"The app and the KJV Bible","With Promises, Explore, topics, Today's verse, the manual and everything in Saved","")}
  ${row(x.ai,"Natural voice","Reads any KJV verse aloud on this phone, even with no signal",mb(MODEL_CHARS+VOICES_CHARS+(x.wasm?0:WASM_SIZE)))}
  ${row(x.sem,"Search by meaning","Finds verses about an idea, such as “God is my source”",mb(OFF.SEMB))}
  ${row(x.st,"Word study (Strong's)","Hebrew and Greek meanings in the Study tab",mb(OFF.ST))}
  ${row(x.xr,"Related verses","The Related button on any verse",mb(OFF.XR))}</ul>
  ${x.left?`<div class="row"><button class="pri" id="offGo"${OFF.busy?" disabled":""}>Download everything (about ${mb(x.left)})</button></div>${cell?'<p class="muted" style="font-size:14px">You seem to be on mobile data. Wi-Fi is best for a download this size.</p>':'<p class="muted" style="font-size:14px">Best on Wi-Fi. Keep WordAbide open until it finishes; anything already downloaded is kept if it stops.</p>'}`:`<p><b>Everything is downloaded. WordAbide is ready to use offline. ✓</b></p>`}
  <progress id="offBar" max="100" value="0" style="width:100%;display:${OFF.busy?"block":"none"}"></progress><p id="offStat" class="muted" style="min-height:1.2em"></p>
  <h3>Prepare voices in advance (optional)</h3>
  <p class="muted" style="font-size:14px">${useCloud()?opt.eng==="wa"?"You're using a shared HD voice. Every verse it has read here is already saved on this device and plays offline. Preparing also saves the others that have been recorded so far.":"You're using "+(opt.eng==="ng"?"a Nigerian English voice":"a Google HD voice")+". Every verse it has read is already saved on this device and plays offline. Preparing fetches these "+(opt.eng==="ng"?"from Microsoft now (about 20 verses a minute on the free plan)":"from Google now")+", so they're ready offline too. It uses your free monthly allowance; WordAbide tells you how much before it starts.":"The natural voice can read any verse offline, but the first time takes a few seconds. Preparing makes these play instantly. It works on the phone itself and uses battery, so it's best while charging. It uses your current voice and speed."}</p>
  <div class="row" style="gap:14px;flex-wrap:wrap"><label><input type="checkbox" id="opP" checked> Promises</label><label><input type="checkbox" id="opC" checked> Explore collections</label><label><input type="checkbox" id="opL"> My playlists</label></div>
  <div class="row"><button id="offPrep"${x.ai||useCloud()?"":" disabled"}>Prepare voices</button></div><p id="offPrepStat" class="muted">${x.ai||useCloud()?"":"Download the natural voice first."}</p>
  ${nrHTML()}
  <p class="muted" style="font-size:14px">${est}</p>
  <p class="muted" style="font-size:14px">Still need the internet: The Message, Amplified and NKJV (their licences don't allow keeping copies), new verses in any HD or Nigerian voice, and account sync, which catches up when you're back online.</p>`;
  const g=$("#offGo");if(g)g.onclick=offDownload;
  $("#offPrep").onclick=offPrepare;nrBind(el);
}
async function offDownload(){if(OFF.busy)return;OFF.busy=true;
  try{navigator.storage&&navigator.storage.persist&&await navigator.storage.persist()}catch(e){}
  try{OFF.lock=navigator.wakeLock&&await navigator.wakeLock.request("screen")}catch(e){}
  const x=await offStatus(),bar=()=>$("#offBar"),stat=m=>{const el=$("#offStat");if(el)el.textContent=m};
  const g=$("#offGo");if(g)g.disabled=true;if(bar())bar().style.display="block";
  const steps=[];
  if(!x.ai)steps.push(["the natural voice",MODEL_CHARS+VOICES_CHARS+(x.wasm?0:WASM_SIZE),p=>aiFiles(p)]);
  if(!x.sem)steps.push(["search by meaning",OFF.SEMB,p=>semFiles(p)]);
  if(!x.st)steps.push(["word study",OFF.ST,p=>offData(["kjvs","strongs"],OFF.ST,p)]);
  if(!x.xr)steps.push(["related verses",OFF.XR,p=>offData(["xref"],OFF.XR,p)]);
  const total=steps.reduce((a,s2)=>a+s2[1],0)||1;let done=0;
  try{for(const[name,size,fn]of steps){
      await fn(pct=>{const all=Math.min(99,Math.round((done+size*pct/100)/total*100));if(bar())bar().value=all;stat(`Downloading ${name}… ${all}% of ${mb(total)}`)});
      done+=size}
    if(bar())bar().value=100;stat("Done. WordAbide is ready to use offline.");toast("WordAbide is ready to use offline");
    AI.have=true;if((opt.eng==="ai"||isHD())&&!AI.ready&&!AI.loading)loadAI()}
  catch(e){stat(`Stopped: ${navigator.onLine?"the download failed":"you're offline"}. Tap Download again to carry on; what's done is kept.`)}
  finally{OFF.busy=false;try{OFF.lock&&OFF.lock.release()}catch(e){}OFF.lock=null;if(savedView==="off"&&!$("#p-lists").hidden){const keep=$("#offStat")?$("#offStat").textContent:"";await offRender($("#lBody"));const el=$("#offStat");if(el)el.textContent=keep}}}
// Data files go through the service worker, which keeps them in its long-lived data cache.
async function offData(names,size,onp){let got=0;for(const n of names){await fetchBytes([BASE+"data/"+n+".json"],g=>onp(Math.min(99,Math.round((got+g)/size*100))));got+=(n==="kjvs"?6255098:n==="strongs"?2378630:OFF.XR)}onp(100)}
async function offPrepare(){
  if(audioRule()!=="full"){toast("Switch the translation to KJV to prepare voices");return}
  const refs=[];
  if($("#opP").checked){await promLoad();PROM.forEach(c=>c.s.forEach(x=>refs.push(...x.r)))}
  if($("#opC").checked)COLL.forEach(g=>g.items.forEach(([,r])=>{const x=parseRef(r);if(x)refs.push(x)}));
  if($("#opL").checked)lists.forEach(l=>refs.push(...l.refs));
  if(!refs.length){toast("Choose what to prepare");return}
  const st=$("#offPrepStat");
  if(useCloud()){
    // Google HD: say how much of the free allowance this uses before sending anything
    const texts=[...new Set([...new Set(refs)].flatMap(r=>refTexts(r,false)).flatMap(t=>aiChunks(t)))];
    const have=new Set(await idbKeys("a").catch(()=>[])),todo=texts.filter(t=>!have.has(hdKey(t)));
    if(!todo.length){st.textContent="All of these are already saved for this voice. They play offline.";return}
    if(opt.eng==="wa"){if(!confirm(`This saves these readings on this device (${todo.length.toLocaleString("en-GB")} pieces), so they play offline. Only verses this voice has already recorded can be saved; the rest are recorded as people listen to them. Continue?`))return}else{
    const ng=opt.eng==="ng",ch=todo.reduce((a,t)=>a+(ng?azSsml(t,opt.rate).length:t.length),0),tot=ng?azTotal():gTotal(),cap=ng?azCap():gCap(),free=ng?5e5:1e6,n=x=>x.toLocaleString("en-GB");
    if(tot+ch>cap){alert(`That's about ${n(ch)} characters, which would go past your monthly limit (${n(tot)} of ${n(cap)} used). Untick some items, or prepare again next month.`);return}
    if(!confirm(`This sends about ${n(ch)} characters to ${ng?"Microsoft":"Google"} (${n(todo.length)} pieces not yet saved). You've used ${n(tot)} of the free ${n(free)} this month${tot+ch>free?"; this would go over it"+(ng?"":", and Google would charge for the rest"):""}.${ng?` It takes ${todo.length<=19?"under a minute":"about "+Math.ceil(todo.length/19)+" minutes"}, because Microsoft's free plan allows 20 a minute.`:""} Continue?`))return}
  }else{
  st.textContent="Starting the natural voice…";$("#offPrep").disabled=true;
  try{await loadAI()}catch(e){}
  if(!AI.ready){st.textContent="The natural voice couldn't start.";$("#offPrep").disabled=false;return}}
  $("#offPrep").disabled=true;
  try{OFF.lock=OFF.lock||(navigator.wakeLock&&await navigator.wakeLock.request("screen"))}catch(e){}
  // Make each verse's natural-voice reading now (saved on the phone), whichever voice is currently selected.
  const verses=[];[...new Set(refs)].forEach(r=>refTexts(r,false).forEach(t=>verses.push(Promise.all(aiChunks(t).map(c=>aiGen(c,0))))));
  let done=0,miss=0;const tot=verses.length,show=()=>{const el=$("#offPrepStat");if(el)el.textContent=done>=tot?(miss?`${tot-miss} of ${tot} verses prepared. ${miss} aren't available in this voice yet, or couldn't be fetched.`:`All ${tot} verses prepared. They play instantly, even offline.`):`Preparing: ${done} of ${tot} verses ready. Keep WordAbide open; you can still listen meanwhile.`};
  show();verses.forEach(p=>p.then(()=>{done++;show();if(done>=tot){try{OFF.lock&&OFF.lock.release()}catch(e){}OFF.lock=null;$("#offPrep")&&($("#offPrep").disabled=false)}},()=>{done++;miss++;show();if(done>=tot){try{OFF.lock&&OFF.lock.release()}catch(e){}OFF.lock=null;$("#offPrep")&&($("#offPrep").disabled=false)}}));
  toast("Preparing while WordAbide is open")}
/* ---------- data hygiene: everything restored from a backup, synced, or already stored is checked before use ---------- */
const REF_RE=/^\d{1,2}\.\d{1,3}\.\d{1,3}(-\d{1,2}\.\d{1,3}\.\d{1,3})?$/;
const okRef=r=>{if(typeof r!=="string")return false;const pt=partOf(r);r=baseRef(r);if(pt&&(r.includes("-")||pt.a<1||pt.z<pt.a))return false;return REF_RE.test(r)&&r.split("-").every(x=>{const[b,c,v]=P(x);return b<66&&c>0&&v>0})};
const cStr=(s,n)=>typeof s==="string"?s.slice(0,n):"",cNum=t=>Number.isFinite(+t)?+t:0;
const cObj=o=>o&&typeof o==="object"&&!Array.isArray(o)?o:{};
function cleanData(){
  try{const ps={};for(const p of PLANS){const v=cObj(PL.st[p.id]);if(!PL.st[p.id])continue;ps[p.id]={s:Math.floor(cNum(v.s))||today0(),d:(Array.isArray(v.d)?v.d:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<400).slice(0,400)}}PL.st=ps;
    const ms={};for(const k of Object.keys(cObj(MEM.st))){const v=cObj(MEM.st[k]);if(!okRef(k)||k.includes("~"))continue;ms[k]={l:Math.min(4,Math.max(0,cNum(v.l)|0)),due:Math.floor(cNum(v.due))||today0(),s:Math.max(0,cNum(v.s)|0),t:cNum(v.t)};if(v.last!=null)ms[k].last=Math.min(100,Math.max(0,cNum(v.last)|0));if(v.r!=null)ms[k].r=cNum(v.r)}MEM.st=ms}catch(e){}
  lists=(Array.isArray(lists)?lists:[]).filter(l=>l&&typeof l==="object").map(l=>({name:cStr(l.name,120)||"Playlist",refs:(Array.isArray(l.refs)?l.refs:[]).filter(okRef).slice(0,5000)}));
  const m=cObj(marks),hl={},bm={},nt={};
  for(const k of Object.keys(cObj(m.hl)))if(okRef(k)&&Object.hasOwn(HLC,m.hl[k]))hl[k]=m.hl[k];
  for(const k of Object.keys(cObj(m.bm)))if(okRef(k))bm[k]={t:cNum(cObj(m.bm[k]).t)};
  for(const k of Object.keys(cObj(m.nt))){const v=cObj(m.nt[k]);if(okRef(k)&&typeof v.x==="string")nt[k]={x:cStr(v.x,20000),t:cNum(v.t)}}
  marks={hl,bm,nt};
  const seen=new Set();journal=(Array.isArray(journal)?journal:[]).filter(j=>j&&typeof j==="object"&&typeof j.id==="string"&&/^[\w-]{1,40}$/.test(j.id)&&!seen.has(j.id)&&seen.add(j.id)).map(j=>({id:j.id,t:cNum(j.t),about:cStr(j.about,200),x:cStr(j.x,50000)}));
  hist=(Array.isArray(hist)?hist:[]).filter(x=>x&&okRef(x.ref)).map(x=>({ref:x.ref,t:cNum(x.t),v:cStr(x.v,12)})).slice(0,500);
  queue=(Array.isArray(queue)?queue:[]).filter(okQ);
  ST.recent=(Array.isArray(ST.recent)?ST.recent:[]).filter(k=>typeof k==="string"&&/^[HG]\d{1,4}$/.test(k)).slice(0,12);
  for(const k of Object.keys(opt))if(!["string","number","boolean"].includes(typeof opt[k]))delete opt[k];
  const rt=store.get("remTime","07:00");if(typeof rt!=="string"||!/^\d{2}:\d{2}$/.test(rt))set0Store("remTime","07:00");
}
function set0Store(k,v){try{localStorage.setItem("abide."+k,JSON.stringify(v))}catch(e){}}
/* ---------- Confessions: first-person statements built from a scripture, subject or topic ----------
   Shown only for accounts that have the feature switched on. The switch and the confessions live in the
   account's encrypted data, so they follow the person to every device and nobody else sees them. */
const CF={st:store.get("cf",[]),ed:store.get("cfDraft",null),open:"",pick:null,data:null};
const cfOn=()=>{try{return !!SY.token&&!!SY.user&&store.get("cfOn","")===SY.user}catch(e){return false}};
const CF_TOK=/^cf!([\w-]{1,40})(?:!(\d{1,3}))?$/;
const cfTok=r=>typeof r==="string"&&r.startsWith("cf!")?CF_TOK.exec(r):null;
const cfGet=id=>CF.st.find(c=>c.id===id);
const cfOfTok=r=>{const m=cfTok(r);return m&&cfOn()?cfGet(m[1]):null};
const okQ=r=>okRef(r)||!!cfOfTok(r);
function cfClean(a){const seen=new Set();return (Array.isArray(a)?a:[]).filter(c=>c&&typeof c==="object"&&typeof c.id==="string"&&/^[\w-]{1,40}$/.test(c.id)&&!seen.has(c.id)&&seen.add(c.id)).map(c=>({id:c.id,n:cStr(c.n,120)||"My confession",t:cNum(c.t),l:(Array.isArray(c.l)?c.l:[]).filter(x=>x&&typeof x.x==="string"&&x.x.trim()).map(x=>({x:x.x.trim().slice(0,1000),r:okRef(x.r)?x.r:""})).slice(0,200)})).filter(c=>c.l.length).sort((x,y)=>y.t-x.t).slice(0,500)}
function cfSave(){CF.st=cfClean(CF.st);store.set("cf",CF.st)}
function cfDraftSave(){if(CF.ed)store.set("cfDraft",CF.ed);else try{localStorage.removeItem("abide.cfDraft")}catch(e){}}
// The buttons outside Saved that belong to this feature.
function cfUI(){const on=cfOn();if($("#selCf"))$("#selCf").hidden=!on;if(!on&&queue.some(cfTok)){if(playing&&CFP.on)stop();queue=queue.filter(r=>!cfTok(r));store.set("queue",queue);if(B){buildFlat();pos=Math.min(pos,Math.max(0,flat.length-1));renderQueue();showNow()}}
  if(!collView&&!$("#topIn").value.trim())renderTopicHome("")}
// After an edit, what's in the player follows the new words.
function cfTouch(){if(!queue.some(cfTok))return;if(playing)stop();queue=queue.filter(okQ);store.set("queue",queue);buildFlat();pos=Math.min(pos,Math.max(0,flat.length-1));rep=0;renderQueue();showNow()}
// Typing the code in Search switches the feature on for the account that is signed in.
const CF_CODE=/^confess-[a-z0-9]{4}-[a-z0-9]{4}$/,CF_HASH="4b3b20c549ccbff066db8cfa02f804c7c9d4d586be83784ff1362f121dd7f02f";
async function cfCode(q){if(!CF_CODE.test(q))return false;const h=hexOf(new Uint8Array(await crypto.subtle.digest("SHA-256",ENC.encode("wordabide:"+q))));if(h!==CF_HASH)return false;
  $("#sIn").value="";if(!SY.token||!SY.dek){toast("Sign in first (Saved › Account), then enter the code again");return true}
  store.set("cfOn",SY.user);cfUI();cfGo();toast("Confessions are on for your account");return true}
function cfGo(){savedView="cf";store.set("savedView","cf");tab("lists");renderLists();window.scrollTo({top:$("#p-lists").offsetTop-80})}
async function cfData(){if(!CF.data)CF.data=await getJSON("confessed");if(!CF.alt){CF.alt=new Map();CF.old=new Map();const all=CF.data.flatMap(g=>g.l);all.forEach(([x,,...o])=>{const w=[x,...o.filter(y=>y[0]!=="~")];if(w.length>1)w.forEach((y,i)=>{if(!CF.alt.has(y))CF.alt.set(y,w[(i+1)%w.length])})});const now=new Set(all.map(l=>l[0]));all.forEach(([x,,...o])=>o.forEach(y=>{y=y.replace(/^~/,"");if(!now.has(y)&&!CF.old.has(y))CF.old.set(y,x)}))}if(!PROM)try{await promLoad()}catch(e){}if(!TOP)try{TOP=await getJSON("topics")}catch(e){}CF.kjv=await getJSON("kjv");
  if(!CF.by){CF.by=new Map();CF.data.forEach(g=>g.l.forEach(([x,r])=>{const k=r.split("-")[0];if(!CF.by.has(k))CF.by.set(k,[]);if(!CF.by.get(k).some(y=>y[0]===x))CF.by.get(k).push([x,r])}))}return CF.data}
// ---- turning a KJV verse into a first-person draft. Only when the grammar is clear; otherwise the verse is left as written. ----
const CF_NO=/\b(curse[ds]?|cursing|perish\w*|slay|slain|sl[ae]w|smit\w*|smote|hypocrit\w*|woe|whor\w*|harlot\w*|adulter\w*|fornicat\w*|wrath|dead|die[sd]?|dieth|damn\w*|damnation|hell|desolat\w*|destroy\w*|destruction|consum\w*|plague\w*|murder\w*|kill\w*|abomination\w*|vengeance|torment\w*|captivity|naked\w*|dung|fool\w*|liar\w*|wicked\w*|unclean|blood|sword|pestilence|famine|hate[dsth]*|shame|rebuk\w*|backslid\w*|reprobate|judgment|devour\w*|cast out|cut off|punish\w*|evil|sinners?|iniquit\w*|grave|mourn|weep|backbit\w*|strife|lust\w*|tribulation|persecut\w*|condemn\w*|sorrow|rebel\w*|believe not|deny|denied|forget\w*|egypt|bondage|strangers?|tents|false|beware|know not|not know|(him|me|it|us|you|them) not)\b/i;
const CF_SAY=/\b(said|saith|saying|answered|spake|asked|told|replied)\b/i;
// "¤" stands for "I" meaning you, kept apart from an "I" that is God or Jesus speaking.
const CF_V="trust|commit|cast|delight|rest|wait|rejoice|submit|resist|seek|ask|pray|walk|stand|hold fast|put on|give thanks|praise|bless|love|serve|follow|draw nigh|set|lift up|keep|hearken|acknowledge|honour|sing|make|abide|come|watch|remember|look|call|forgive|cease|take|lay hold|fight|repent|bring|continue|turn|know|believe|hear|consider|prove|receive|learn|go|give|exalt|worship|wash|stir up|let go|knock|grow|humble|ponder|sow|desire|lean not";
const cfStem=s=>/^(com|giv|lov|tak|mak|hav|believ|liv|receiv|serv|ris|driv|writ|us|los|forgiv|desir|prepar|observ|li|di)$/.test(s)?s+"e":/(.)\1$/.test(s)&&!/(ll|ss|ff)$/.test(s)?s.slice(0,-1):s;
function cfLead(t){ // commands become statements: "Fear not" and "Trust in the LORD"
  t=t.replace(/\b(neither |nor )?fear (thou |ye )?not\b/gi,(m,n)=>(n||"")+"¤ will not fear").replace(/\b(be|be thou|be ye) not (therefore )?(afraid|dismayed|weary|discouraged|troubled|conformed|overcome)\b/gi,"¤ am not $3").replace(/\bneither be (thou |ye )?(afraid|dismayed|discouraged|troubled)\b/gi,"neither am ¤ $2")
   .replace(/(^|[.;:,] )(and |but |therefore |wherefore )?be (thou |ye )?(also |therefore )?(strong|still|glad|of good cheer|of good courage|thankful|patient|sober|holy|kind|filled|transformed|renewed|perfect|merciful|content|stedfast)\b/gi,(m,p,c,a,b,w)=>`${p}${c||""}¤ am ${w}`);
  t=t.replace(new RegExp(`\\b(${CF_V}) (ye|thou|we)\\b( therefore)?`,"gi"),(m,v,p,f)=>`¤ ${v.toLowerCase()}${f||""}`);
  return t.replace(new RegExp(`(^|[.;:] )(and |but |therefore |wherefore )?(${CF_V})( therefore)?\\b(?! (I|¤|me|is|are|was|were|shall|hath)\\b)`,"gi"),(m,p,c,v,f)=>`${p}${c?c.toLowerCase():""}¤ ${v.toLowerCase()}${f||""}`)}
function cfMe(t){const I="¤",R=(a,b)=>{t=t.replace(a,b)};
  R(/\bmore than conquerors\b/g,"more than a conqueror");R(/\bjoint-heirs\b/g,"a joint-heir");R(/\bheirs of God\b/g,"an heir of God");R(/\b(your|our) sakes\b/g,"$1 sake");
  R(/\b(shalt|shall) (thou|ye|we)\b/gi,`shall ${I}`);R(/\b(art thou|are ye|are we)\b/gi,`am ${I}`);R(/\b(hast thou|have ye|have we)\b/gi,`have ${I}`);R(/\bwilt thou\b/gi,`will ${I}`);
  R(/\b(thou|ye) (shalt|shall)\b/gi,`${I} shall`);R(/\b(thou art|ye are|we are)\b/gi,`${I} am`);R(/\b(thou hast|ye have)\b/gi,`${I} have`);R(/\bthou wilt\b/gi,`${I} will`);R(/\b(thou wast|ye were|we were)\b/gi,`${I} was`);R(/\bthou mayest\b/gi,`${I} may`);R(/\bthou canst\b/gi,`${I} can`);R(/\bthou (doest|dost)\b/gi,`${I} do`);R(/\bthou be\b/gi,`${I} be`);
  R(/\bthou (also |always |ever )?([a-z]+?)(?:e)?st\b/gi,(m,a,s)=>`${I} ${a||""}${cfStem(s)}`);
  R(/\b(thyself|yourselves|yourself|ourselves)\b/gi,"myself");R(/\b(thine|your|our) own\b/gi,"my own");R(/\b(is|are|be) thine\b/gi,"$1 mine");R(/\b(yours|ours)\b/gi,"mine");R(/\b(thy|thine|your|our)\b/gi,"my");
  R(/\b(thou|ye|we)\b/gi,I);R(/\b(thee|you|us)\b/gi,"me");R(/\bshalt\b/g,"shall");
  R(/\bmy hearts and minds\b/g,"my heart and mind");for(const[a,b]of[["hearts","heart"],["minds","mind"],["bodies","body"],["souls","soul"],["spirits","spirit"]])R(new RegExp(`\\bmy (mortal |own )?${a}\\b`,"g"),`my $1${b}`);
  R(/(¤ am|am ¤|am ¤ now|now am ¤|¤ am all|called|become|be) (all )?(the )?(sons|children) of God\b/g,(m,a)=>a.replace(" all","")+" a child of God");
  R(/\b(then|so|there|thus) shall ¤/gi,"$1 ¤ shall");
  R(/\bwill not ¤/gi,"¤ will not");
  return t}
function cfGod(t,who){ // God or Jesus speaking: "I will uphold thee" becomes "God will uphold me". Null when a verb would need guessing.
  let n=0;const fix={am:"is",have:"has",do:"does"},N=()=>n++?"he":who;
  t=t.replace(/\b(am|will|have|shall|do|was|did) I\b/g,(m,v)=>(fix[v]||v)+" §").replace(/\bI (also |even )?(am|will|have|shall|do|was|did|had|would)\b/g,(m,a,v)=>`§ ${a||""}${fix[v]||v}`);
  if(/\bI\b/.test(t))return null;return t.replace(/\b(mine own|my own)\b/gi,"his own").replace(/\b(my|mine)\b/gi,"his").replace(/\bmyself\b/gi,"himself").replace(/\bme\b/g,"him").replace(/§/g,N)}
// Places where "thou" is God being spoken to, or a person other than God says "I".
const CF_PRAY={1:[15,32,33],3:[11,14],8:[2],9:[7,22],10:[8],12:[17,29],13:[6,14,20],15:[1,9],22:[12,25,26,37,38,53,63,64],23:[1,10,12,15,17,18,20,32],28:[1],32:[7],39:[6],41:[1,2,11],42:[17],43:[4],65:[4,5,11,15,16]};
function cfDraft(b,c,v,t){
  t=String(t||"").replace(/[()\[\]]/g,"").replace(/’/g,"'").replace(/æ/g,"ae").replace(/Æ/g,"Ae").replace(/, saith the LORD( of hosts| God| thy God)?/gi,"").replace(/\bverily\b,? ?/gi,"").trim();
  const you=/\b(thou|thee|thy|thine|ye|you|your|yours)\b/i.test(t),we=/\b(we|us|our|ours)\b/i.test(t),me=/\b(I|me|my|mine)\b/.test(t);
  if(b===56||b===43&&!you||/\bcanst\b|\bson of david\b|^(Children|Little children|Servants|Wives|Husbands|Israel|Hear)\b|, little children/i.test(t))return null;
  if(CF_NO.test(t.replace(/\b(from (all |the )?evil|no evil|from (the )?destruction)\b/gi,""))||CF_SAY.test(t)||/\?/.test(t))return null;
  if(!you&&!we)return b===18&&me?cfPsalm(c,t):null;
  if(you){if((CF_PRAY[b]||[]).includes(c)||[24,26,31,34].includes(b)||b===17||b===18&&![37,91,121,128].includes(c)||/\bO (LORD|God|Lord|my God)\b|\bthou, LORD\b|\bAh,? Lord\b/.test(t))return null;
    if(!me&&b<39&&![4,5,18,19].includes(b)&&!/\b(LORD|God)\b/.test(t))return null}
  if(/\bO [A-Z]?[a-z]+\b/.test(t)||/\b(any|some|one|all|each|every one|many|both|certain) of (you|us)\b|\b(you|us|ye|we) (all|both)\b|\bye (men|sons|children|prisoners|people|saints|servants|rulers|kings|heavens|which|that)\b|\bthou worm\b|\bwe which\b/i.test(t))return null;
  if(you&&/\b(we|us|our)\b/i.test(t.replace(/\bour (Lord|God|Saviour|Father)\b/g,"")))return null; // someone speaking to others, not about them
  let x=cfLead(t.replace(/^In all thy ways acknowledge/,"In all thy ways ¤ acknowledge").replace(/^In every thing give thanks/,"In every thing ¤ give thanks"));
  if(me){if(!you)return null;const god=b>=22&&b<=38,jes=b>=39&&b<=42;if(!god&&!jes)return null;x=cfGod(x,jes?"Jesus":"God");if(!x)return null}
  x=cfMe(x);
  if(/\b(thou|thee|thy|thine|ye|you|your|hast|hadst|art|wilt|didst|dost|wast|beloved|brethren)\b/i.test(x)||/¤ (is|are|were|hath|has)\b|¤[^.;:]{0,30}\bare\b|¤ (give|make|forgive|bless|keep) me\b|\bbetween me\b|\bwill (say|arise)\b/.test(x)||/\b(one another|one to another|among me|together in one|reason together|wives|husbands|fathers|masters|servants|sons and)\b/i.test(x))return null;
  if(/\b(?!(?:and|but|that|as|if|when|then|which|for|whom|what|so|before|after|though|because|until|till|where|than|or|whether|while|therefore|whatsoever|whithersoever|wheresoever|whosoever|am|shall|will|have|may|can|do|was|did|nor|neither|since|yet|now|also|must|should|would|could|might|lest|the|by|in|of|whereby|wherein|whereunto|how|soever|things|thing|truth|him|there|thus|God|Lord|LORD|faith|nevertheless|hereby|here|inasmuch|henceforth|not|only|even|him|her|it|them)\b)[A-Za-z]+ ¤/.test(x))return null;
  if(/^That\b/.test(x))return null;
  x=x.replace(/^(For|And|But|Wherefore|Therefore|Nay|Yea|Finally|Because|Behold|Howbeit|Nevertheless|Likewise)[, ]+/,"").replace(/^(for|and|but|yea|behold|lo),? /i,"").replace(/^(Then|So|Now|then|so|now),? (?!(shall|will|am|have|is|are|may|be)\b)/,"");
  x=x.replace(/^(Who|Which|who|which) (also )?(hath|is the|was delivered|shall|gave|have)\b/,(m,a,b2,d)=>`He ${b2||""}${d==="have"?"hath":d}`).replace(/^hath\b/i,"He hath").replace(/^In whom\b/i,"In him").replace(/^By whom\b/i,"By him").replace(/^According as /i,"").replace(/^unto him that is able\b/i,"God is able").replace(/^Casting\b/i,"¤ cast").replace(/^Giving thanks\b/i,"¤ give thanks").replace(/^Looking for\b/i,"¤ look for").replace(/^Knowing\b/i,"¤ know").replace(/^Forgetting\b/i,"¤ forget");
  if(/^(be|arise|comfort|judge|leave|grieve|whom|whose|which|who|to|unto|nor|only|even|is|blotting|rooted|teaching|being|let them|after|if|as for|not|such|this then|ever|have|having|that|what|how|o)\b/i.test(x)&&!/^Being\b.*, ¤/.test(x)&&!/^If ¤ (abide|ask|confess|know|be willing)/i.test(x)&&!/^Having\b.*, ¤/.test(x))return null;
  x=x.replace(/¤/g,"I").replace(/\s+/g," ").trim();x=x[0].toUpperCase()+x.slice(1);x=x.replace(/[,;:]$/,".");if(!/[.!]$/.test(x))x+=".";
  return x.length>420||x.split(" ").length<4?null:x}
// ---- saying it as already done: "shall supply" and "supplieth" become "has supplied". Null when the tense can't be changed safely. ----
const CF_IRR=Object.fromEntries("be been,become become,come come,give given,bring brought,make made,sing sung,keep kept,go gone,see seen,do done,know known,speak spoken,eat eaten,take taken,have had,hear heard,shew shewn,show shown,set set,dwell dwelt,stand stood,say said,break broken,teach taught,fall fallen,cut cut,send sent,choose chosen,cast cast,leave left,tread trodden,uphold upheld,put put,find found,seek sought,build built,bear borne,bring brought,tell told,lend lent,meditate meditated,hold held,lead led,hide hidden,hid hidden,rest rested,lie lain,lay laid,let let,abide abided,drink drunk,draw drawn,grow grown,run run,arise arisen,rise risen,awake awaked,overcome overcome,understand understood,fight fought,flee fled,win won,strike stricken,sow sown,spring sprung,forgive forgiven,forget forgotten,forsake forsaken,forbear forborne,withhold withheld,think thought,shine shone,feed fed,meet met,lose lost,get got,catch caught,sleep slept,sit sat,write written,wear worn,begin begun,behold beheld,bind bound,clothe clothed,swear sworn,stick stuck,spread spread,drive driven,ride ridden,fly flown,deal dealt,sell sold,buy bought,pay paid,read read,sweep swept,hurt hurt,wax waxed,light lighted,abound abounded,beat beaten,overtake overtaken,worship worshipped,die died,burst burst,wring wrung,shed shed".split(",").map(x=>x.split(" ")));
const CF_REG=new Set("bless fear rejoice offer call deliver declare walk receive judge save trust cause turn remember serve gather cover live inherit lift preserve perish establish possess hearken depart strengthen guide answer love destroy appear return pass observe help fail continue flourish suffer fill utter glorify enter endure compass cry reign plant prepare remain open plead raise want wait bow prosper divide ask pray talk testify laugh delight consume redeem burn work proclaim scatter consider cleave spare borrow shout subdue yield slumber regard change carry minister visit multiply increase follow extol exalt satisfy triumph repent rule desire seem approach trample gallant comfort recompense settle sanctify cleanse accept finish loose believe confirm submit fade confess instruct sustain please hope lick withdraw perform reap hunt maintain fulfil beautify supply need add direct renew restore heal quicken resist claim labour profit dash acknowledge honour trouble move crown load lodge fashion order concern perfect commit faint weary stablish defend shelter protect provide look care teach reward enlarge anoint refresh revive nourish cherish command appoint dedicate consecrate humble ponder knock learn watch hope utter order hallow magnify praise thank dismay enjoy reach touch wash purge purify guard shew justify reconcile adopt seal present stir fasten root ground abstain hasten trust conquer silence pardon pour bruise grant search joy lean mete graft labour increase encamp compass shew extend enrich quench bind watch water knit knock pull stretch gird mark design weigh assure answer heap delight stay purpose ordain avenge plead wash bathe cheer spoil bow kneel magnify rejoice haste flow anchor".split(" "));
const cfPP=v=>{v=v.toLowerCase();if(CF_IRR[v])return CF_IRR[v];if(!CF_REG.has(v))return "";return v.endsWith("e")?v+"d":/[^aeiou]y$/.test(v)?v.slice(0,-1)+"ied":/^(stir|commit|submit|compel|expel|abhor)$/.test(v)?v+v.slice(-1)+"ed":v+"ed"};
const cfBase=s=>{for(const x of[s,s+"e",s.replace(/i$/,"y"),s.replace(/(.)\1$/,"$1")])if(cfPP(x))return x;return ""};
// Words that are as often a thing as an action: changed only where what follows shows they are an action.
const CF_NOUN=new Set("fear love trust praise work rest cause judge hope light increase profit need labour watch call cover shelter pardon present command deal fight guard trouble honour desire rule burn pity comfort delight joy water answer charge reward plant increase purpose concern reach touch silence grant design".split(" "));
const CF_PPS=new Set(Object.values(CF_IRR));
function cfPast(t){
  let x=String(t).trim().replace(/’/g,"'");if(!x)return null;
  x=x.replace(/\bI'm\b/g,"I am").replace(/\b(I|he|she|it|they|we|He|She|It|They|We)'ll\b/g,"$1 will").replace(/\b(do|does|did|is|are|has|have|could|would|should)n't\b/g,"$1 not").replace(/\bwon't\b/g,"will not").replace(/\bcan't\b/g,"cannot").replace(/\bI can (also |now )?([a-z]+)\b/g,(m,a,v)=>cfPP(v)?`I have ${a||""}${cfPP(v)}`:m).replace(/\b(who|what|where) I am\b/g,"$1 I §am");
  // What is still to come, such as the Lord's return, is never said as past.
  if(/\b(coming of the lord|at hand|son of man|bridegroom|till he come|draweth nigh|times of refreshing|vile body|what (doth|does))\b/i.test(x))return null;
  if(/\b(shall|will)\b/i.test(x)&&/\b(appear|appeareth|his coming|second time|caught up|that day|day of|resurrection|raise me up|last day|from heaven|new heavens?|meet the lord|hereafter|world to come|end of the world|crown of)\b/i.test(x))return null;
  const own=" (?:my|his|the|own|good|thy|a|our|free) ";
  let bad=false;const ADV="(?:not |also |even |surely |therefore |always |never |ever |greatly |daily |only |still |yet |continually |abundantly |freely |likewise |now )*";
  // has or have, from the words before it
  const H=(s,before="")=>{const last=/\b(and|but|yea),?$/.test(String(s||"").trim())&&((String(before)+" "+s).split(/[.;:]/).filter(y=>!/^\s*(and|but|yea)?,?\s*$/.test(y)).pop()||"").match(/\b(I|he|she|it|they|God|LORD|Lord|Jesus)\b/i);if(last)return /^(I|they)$/i.test(last[0])?"have":"has";const w=String(s||"").trim().split(/\s+/),l=(w[w.length-1]||"").replace(/,$/,""),sub=w.slice(-14).join(" ");if(/^(I|we|they|these|those)$/i.test(l)||/^(children|men|people|feet|sheep)$/i.test(l))return "have";if(/^(he|she|it|God|LORD|Lord|Jesus|Christ|him|her|me|that|which|who)$/.test(l))return "has";
    if(/\b(goodness and mercy|(people|nations|men|those|they|[a-z]+[^s'i]s) (of|that) [^,;:.]*)$/i.test(sub)&&!/\b(righteousness|goodness|his|this) of\b/i.test(sub))return "have";return /[^s'iu]s$/.test(l)&&!/^(Jesus|this|thus|always|was|James|Moses)$/i.test(l)?"have":"has"};
  // put "not" where English wants it: "I enter not", "he regardeth not", "I am not"
  x=x.replace(/\bI (?!(?:am|have|had|do|did|was|shall|will|may|might|can|could|should|would|must)\b)([a-z]+) not\b/g,(m,v)=>cfPP(v)?"I not "+v:m).replace(/\b([a-z]+eth) not\b/g,(m,v)=>{const b=cfBase(v.replace(/e?th$/,""));if(!b){bad=true;return m}return "has not "+cfPP(b)}).replace(/\blest I ([a-z]+)\b/g,"lest I should $1").replace(/\b(that|lest) I not ([a-z]+)\b/g,"$1 I should not $2").replace(/\b(?:doth|does) ((?:not |also )?)([a-z]+)\b/g,(m,n,v)=>{const p=cfPP(v);if(!p){bad=true;return m}return "has "+n+p});
  // "God is able to keep me" is said as "God has kept me"
  x=x.replace(/^God is able to ((?:[a-z]+ )?)([a-z]+)\b/,(m,a,v)=>{const p=cfPP(v)||(a&&cfPP(a.trim())?"":"");if(p&&!a)return "God has "+p;const q=a&&cfPP(a.trim());return q?`God has ${q} ${v}`:m});
  if(/^God has /.test(x))x=x.replace(/\band to ([a-z]+) me\b/g,(m,v)=>cfPP(v)?`and ${cfPP(v)} me`:m);
  // "so shall my barns be filled" and "in him will I trust": the helper comes first
  x=x.replace(new RegExp(`\\b(shall|will) (not )?((?:I|he|it|they|God|Jesus|men)|(?:my|his|the) [a-z]+(?: of [a-z ]+?)?|[A-Z][a-z]+) (${ADV})([a-z]+)\\b`,"g"),(m,a,n,s,ad,v,off,all)=>{if(new RegExp(own+"$").test(" "+all.slice(Math.max(0,off-8),off)))return m;const p=cfPP(v);if(!p){bad=true;return m}return `${H(s)} ${n||""}${s} ${ad||""}${p}`});
  x=x.replace(new RegExp(`((?:^|[\\s(])(?:[^\\s,;:.]+\\s+){0,6}?[^\\s,;:.]+) (shall|will) (${ADV})([a-z]+)\\b`,"g"),(m,s,a,ad,v,off,all)=>{if(a==="will"&&/\b(my|his|own|good|the|free|a)$/.test(s))return m;const p=cfPP(v);if(!p){bad=true;return m}return `${s} ${H(all.slice(0,off).split(/[,;:.]/).pop()+s,all.slice(0,off))} ${ad}${p}`});
  // leftovers such as "He shall" after a comma-only start
  x=x.replace(new RegExp(`\\b(shall|will) (${ADV})(be|[a-z]+)\\b`,"g"),(m,a,ad,v,off,all)=>{const s=all.slice(0,off).trim();if(a==="will"&&/\b(my|his|own|good|the|free|a)$/.test(s))return m;const p=cfPP(v);if(!p){bad=true;return m}return `${H(s,s)} ${ad}${p}`});
  // "supplieth", "careth"
  x=x.replace(/\b([A-Za-z]+?)(e?)th\b/g,(m,s,e,off,all)=>{if(!/eth$/.test(m)&&!/^(hath|doth|saith)$/.test(m)||/^(teeth|nazareth|elisabeth|beneath|death)$/i.test(m))return m;if(m==="hath")return "has";if(m==="doth")return "has";if(/^passeth$/.test(m)&&/^ (all|knowledge)/.test(all.slice(off+m.length)))return "passes";const b=cfBase(s.toLowerCase());if(!b){bad=true;return m}return "has "+cfPP(b)});
  // "God supplies my need", in everyday English
  x=x.replace(/\b(he|she|it|who|God|LORD|Lord|Jesus|Christ|Spirit|Ghost|word|life|family|business|husband|wife|favour|grace|mercy|peace|body|mind|house|home|job|work) (also |always |never |only |daily )?([a-z]+?)(es|s)\b(?!')/gi,(m,a,ad,v,e)=>{if(/^(i|ha|wa|thi|hi|a|u|it|doe)$/.test(v)||/^(always|perhaps|sometimes)$/.test(v+e))return m;const b=e==="es"?cfBase(v+"e")&&cfPP(v+"e")?v+"e":cfBase(v):cfBase(v);return b&&(b+"s"===v+e||b+"es"===v+e||b.replace(/y$/,"ies")===v+e)?`${a} has ${ad||""}${cfPP(b)}`:m});
  // "I trust", "I am"
  x=x.replace(/\bI am (come|become|risen|escaped|gone)\b/g,"I have $1").replace(/\b(is|are) (come|become|risen|gone|passed|fallen)\b/g,(m,a,b)=>(a==="is"?"has ":"have ")+b).replace(/\bam I\b/g,"have I been").replace(/\bI am (not |also )?/g,"I have $1been ").replace(/\bI do not ([a-z]+)\b/g,(m,v)=>{const p=cfPP(v);if(!p){bad=true;return m}return "I have not "+p}).replace(/\bI do\b/g,"I have done");
  x=x.replace(new RegExp(`\\bI (${ADV})([a-z]+)( fast| on| nigh| thanks)?\\b`,"g"),(m,ad,v,f,off,all)=>{if(/\b(did|have|has) $/.test(all.slice(Math.max(0,off-5),off)))return m;if(/^(have|had|was|did|may|might|can|could|must|should|would|ought|who|which|being|in|when|and|to|cannot|shall|will|were|been)$/.test(v)||CF_PPS.has(v)&&!cfPP(v)||/ed$/.test(v)&&!cfPP(v))return m;const p=cfPP(v);if(!p){bad=true;return m}return `I have ${ad||""}${p}${f||""}`});
  const isPP=w=>CF_PPS.has(w)||/ed$/.test(w)&&!/^(need|seed|indeed|bed|bread|deed)$/.test(w)||/^(wrought|begotten|graven|done|been|had|got|hid|shined|known)$/.test(w);
  x=x.replace(/\bI have ((?:not |also |always |even |never |now |therefore |surely |still |greatly |daily |continually |only |thus |yet |much |fully )*)([a-z]+)\b/g,(m,ad,w)=>isPP(w)?m:`I have ${ad}had ${w}`).replace(/\bI have had (?!my being)(?=(a|an|the|my|all|every|more|divine|good)\b)/g,"I have received ");
  // "The LORD is my keeper". What simply describes God, or sits inside a longer thought, stays as it is.
  x=x.replace(/(^|[;:,] (?:and |but |yea, |for )?)((?!(?:this|it|there|that|which|who|as|what|if|when|for this|he it|herein|wherein)\b)(?:[A-Za-z']+ ){1,7}?)(is|are) ((?:not )?)(?=(?:[a-z]+ ){0,5}(?:my|me|mine)\b)/gi,(m,p,sub,v,n)=>/\b(that|which|who|whom|as|what|this|it|there|if|when)\b/i.test(sub)?m:`${p}${sub}${v==="is"?"has":"have"} ${n}been `)
   .replace(/(^|[;:,] (?:and |but |yea, |for )?)((?:all )?my (?!God\b|Lord\b|Father\b|conversation\b)(?:[a-z']+ ){1,3})(is|are) (not )?(?!in the heavens)/gi,(m,p,sub,v,n)=>/\b(that|which|who|whom|as)\b/i.test(sub)?m:`${p}${sub}${v==="is"?"has":"have"} ${n||""}been `);
  x=x.replace(/\bmay\b/g,"might").replace(/\bcan\b(?! not)/g,"could").replace(/\bcan not\b|\bcannot\b/g,"could not");
  // "Let my light shine" and blessings such as "The LORD bless me, and keep me"
  x=x.replace(/(^|[;:,.] (?:and |but |therefore )?|\btherefore )let me (therefore |now )?([a-z]+)/gi,(m,p,t2,v)=>{const q=cfPP(v);if(!q){bad=true;return m}return `${p}I have ${t2||""}${q}`}).replace(/(^|[;:,.] (?:and |but |therefore |neither |neither )?)let (not |no )?(?=(my|the|no|his|all|mercy|patience|every|it|them)\b)/gi,(m,p,n)=>`${p}I have ${n==="no "?"let no ":n?"not let ":"let "}`);
  x=x.replace(/^((?:And |Now )?(?:The LORD|The Lord|God|The God of [a-z]+(?: and [a-z]+)?(?:, who hath[^,]+,)?|My Lord Jesus Christ)) ([a-z]+)( up)? (me|my|his)\b/,(m,s,v,u,o)=>{const p=cfPP(v);return p?`${s} has ${p}${u||""} ${o}`:m}).replace(/\b(grace of my Lord Jesus Christ|peace of God|Lord|God of peace) be with (me|my spirit)\b/g,"$1 has been with $2");
  // second verbs: "has guided me, and satisfy my soul"
  const act=(v,next)=>{const p=cfPP(v);if(!p||p===v||/^(have|let)$/.test(v)||v==="do"&&!/^ (them|it|all)\b/.test(next))return "";if(CF_NOUN.has(v)&&!/^ (me|my|him|his|it|them|upon me|over me|in (the|him))\b/.test(next))return "";return p};
  x=x.replace(/\b(and|or|nor|neither|but) ((?:not |also |yet |greatly )?)([a-z]+)(?=[ ,.;:]|$)/g,(m,c,n,v,off,all)=>{const pre=all.slice(0,off).split(/[.;:]/).pop();if(!/\b(has|have)\b/.test(pre)||/\b(that|to|might|could|should|would|did|was|must|lest|them that) (?:[a-z',]+ ){0,10}$/.test(pre))return m;const p=act(v,all.slice(off+m.length));return p?`${c} ${n}${p}`:m});
  x=x.replace(/\b(and) ([a-z]+?)(es|s)\b(?=[ ,.;:]|$)/g,(m,c,v,e,off,all)=>{const pre=all.slice(0,off).split(/[.;:]/).pop();if(!/\b(has|have)\b/.test(pre)||/^(i|ha|wa|thi|hi|a|u|it|doe)$/.test(v))return m;const b=e==="es"&&cfPP(v+"e")?v+"e":cfBase(v),next=all.slice(off+m.length);return b&&(b+"s"===v+e||b+"es"===v+e||b.replace(/y$/,"ies")===v+e)&&/^ (me|my|him|his|it|them|no|the|for|in|over)\b/.test(next)?`${c} ${cfPP(b)}`:m});
  // a new command part-way through: "...; bind them about my neck"
  x=x.replace(/([;:] (?:and |but )?)([a-z]+)(?= (?:them|me|my|him|his|it|up|the|unto|in)\b)/g,(m,p,v)=>{const q=act(v," my");return q&&!/^(let|put|set|cast|be|come|have|do)$/.test(v)||/^(put|set|cast)$/.test(v)?`${p}I have ${q||v}`:m}).replace(/(\bhave [^.;:]*, )(sing|give|bow) /g,(m,a,v)=>a+cfPP(v)+" ");
  if(bad||/\b(shall|shalt|wilt)\b/.test(x)||/\b(I|he|it|they|God|LORD|Lord|Jesus|which|that|who) will\b/.test(x)||/\b(has|have) (has|have)\b/.test(x))return null;
  x=x.replace(/§/g,"").replace(/\s+/g," ").trim();return x[0].toUpperCase()+x.slice(1)}
// Which parts to say as done. What God gives or does for me ("he shall give me") becomes "has given"; who he is, who I am,
// what I can do, my own walk and promises that nothing shall harm me stay as the verse has them. Worked out part by part.
const CF_GIFT="give|supply|bless|heal|deliver|open|establish|make|help|strengthen|save|pour|restore|redeem|forgive|answer|hear|fill|put|grant|comfort|prosper|multiply|lift|raise|bring|command|uphold|satisfy|anoint|lay|enrich|crown|cause|plant|build|perfect|stablish|settle|bestow|subdue|renew|exalt|increase|add|choose|love|wash|cleanse|sanctify|justify|quicken|set|fight|turn|gird|enlarge|beautify|arise|shine|pray|take away";
const CF_GETH=new RegExp("\\b(he|God|(?:the |my )?LORD|(?:the |my )?Lord|Jesus|Christ|which|who|my God) (?:also |always |freely )?(?:(?:shall|will) (?:also |surely |even |freely )?(?:"+CF_GIFT+")|(?:giv|heal|forgiv|redeem|restor)eth)\\b","i");
function cfSay(t){const out=String(t).split(/(?<=[.:;!])\s+|(?<=,)\s+(?=(?:and |but |for |yea, |that )*(?:I|he|it|they|God|the LORD|the Lord|Jesus|my [a-z]+) (?:shall|will|am|is|are|have|hath|can|do|trust)\b)|(?<=,)\s+(?=(?:and|but) [^,;:.]*\b(?:shall|will) I\b)/).map(p=>{
    const gift=(CF_GETH.test(p)||/\b(shall|will) (I|he|God|Jesus|men) (?:also )?(give|put|pour|bless|comfort|do)\b/i.test(p)&&!/\b(shall|will) I\b/i.test(p)||/\b(it|they|these things|blessings|promise) shall (?:also )?(be (given|added|opened|done|established|supplied)|come (on|upon) me)\b/i.test(p)||/^(?:and |now )?(The LORD|The Lord|God|The God of [a-z]+(?: and [a-z]+)?|My Lord Jesus Christ) (bless|make|lift|fill|grant|direct|comfort|give|keep)\b/i.test(p));
    if(!gift||/\b(not|no|never|neither|nor|none|nothing|lest|if|when|whatsoever|able)\b/i.test(p))return p;
    const q=cfPast(p);if(!q)return p;return /^[a-z]/.test(p)?q[0].toLowerCase()+q.slice(1):q}).join(" ");
  return out.replace(/\bhath\b/g,"has")}
// A psalm already speaks as "I", so only its tense changes. In some psalms, "I" is God.
const CF_GODPS=[2,32,46,50,75,81,82,87,89,91,95,105,108,110,132];
function cfPsalm(c,t){if(CF_GODPS.includes(c)||/\bO (LORD|God|Lord|my God|my soul)\b|\b(weak|vexed|pained|pelican|owl|alien|grief|lions?|gall|complaint|sore|stranger|cried|enem\w+|heathen|bones|loins|reproach\w*|fled|poor|needy|troubled|mourning|weary|slander|ashes|pit|wounded|shechem|for war|dissemblers|writer|decline\w*)\b/i.test(t)||!/\bI (will|shall|have|trust|love|am|delight|rejoice)\b|\b(the LORD|he|God) (is|will|shall|hath|[a-z]+eth)\b|^my (help|soul|heart|mouth|tongue|cup)\b/i.test(t)||!/^(I |The LORD|He |God|In |Surely|My |But |For |Yet |Therefore|Blessed|As for me|So |Through|Because|With)/.test(t))return null;
  const p=t.replace(/’/g,"'").replace(/^(For|But|Yet|Therefore|So),? /,"").replace(/^[a-z]/,m=>m.toUpperCase()).replace(/[,;:]$/,".").replace(/([^.!])$/,"$1.");return cfPast(p)?p:null}
const cfVerse=(b,c,v)=>{const t=((CF.kjv[b]||[])[c-1]||[])[v-1]||"";const n=b===18&&v===1?PST[c]:0;return n&&t.length>n+1?t.slice(n).trim():t};
// One row to choose from: the words, the verse, and how the words were made.
function cfRowsOf(ref,subject){const out=[],[a,z]=baseRef(ref).split("-");const s=P(a),e=z?P(z):s;let[b,c,v]=s;
  for(let g=0;g<200&&CF.kjv[b]&&CF.kjv[b][c-1];g++){const r=`${b}.${c}.${v}`,t=cfVerse(b,c,v);
    if(t){const rd=(CF.by.get(r)||[]);if(rd.length)rd.forEach(([x,rr])=>out.push({x,r:rr,k:"r"}));
      else{const d=cfDraft(b,c,v,t);if(d){const x=cfSay(d);out.push({x,r,k:x===t.replace(/’/g,"'")?"v":"d",a:x!==d.replace(/\bhath\b/g,"has")?d:cfPast(d)})}else if(!subject)out.push({x:t.replace(/’/g,"'"),r,k:"v"});
        else if(!CF_NO.test(t)&&!CF_SAY.test(t)&&!/\?/.test(t)&&t.length<260&&(b===18&&/\b(I|my)\b/.test(t)||/^(The LORD|God|Jesus|Christ|Blessed is|Surely)\b/.test(t)&&/\b(is|shall|will|hath|[a-z]+eth)\b/.test(t)))out.push({x:t.replace(/’/g,"'"),r,k:"v"})}}
    if(b===e[0]&&c===e[1]&&v>=e[2])break;v++;if(v>CF.kjv[b][c-1].length){v=1;c++;if(c>CF.kjv[b].length){c=1;b++}}}
  return out}
const CF_STOP=new Set("a an the of for and or to in on my me i is am are over with about from god lord confession confessions scripture scriptures topic subject being be have has who what need needs want help problem problems".split(" "));
// Word families: heal, healing and healed; faith and faithful; protect and protection.
const cfFam=w=>{for(let i=0;i<2&&w.length>4;i++)w=w.replace(/(ings?|ness|ful|less|ers?|ions?|ity|ous|ed|es|ly|s|e)$/,"");return w};
function cfFind(q){const full=phNorm(q),p=full.replace(/^(confessions?|scriptures?) (for|on|about|of) /,"");const ws=p.split(" ").filter(w=>w&&!CF_STOP.has(w));if(!ws.length&&p)ws.push(p);
  const hit=(h,w)=>{const s=cfFam(w);return h.some(k=>k===w||s.length>2&&cfFam(k)===s)};
  const score=g=>{const n=phNorm(g.n),k=(n+" "+phNorm(g.k)).split(" ");if((" "+phNorm(g.k)+" ").includes(" "+p+" ")||n===p)return 10+(n.startsWith(p)?5:0);const m=ws.filter(w=>hit(k,w)).length;return m===ws.length?5+m+(ws.some(w=>hit(n.split(" "),w))?3:0):m};
  const gs=CF.data.map(g=>[score(g),g]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);const top=gs.length?gs[0][0]:0;
  const ready=[],seen=new Set();gs.filter(x=>top>=5?x[0]>=Math.max(5,top-3):true).slice(0,3).forEach(([,g])=>g.l.forEach(([x,r])=>{if(!seen.has(x)){seen.add(x);ready.push({x,r,k:"r"})}}));
  // More from the scriptures on this subject: promises first, then collections, then topics, then the text itself.
  const refs=[];const has=h=>ws.every(w=>hit(phNorm(h).split(" "),w));
  (PROM||[]).forEach(c=>{const all=has(c.c);c.s.forEach(x=>{if(all||has(x.t))refs.push(...x.r)})});
  if(ws.length){const m=collMatches(p);m.groups.slice(0,3).forEach(gi=>COLL[gi].items.forEach(i=>{const r=parseRef(i[1]);if(r)refs.push(r)}));m.items.slice(0,20).forEach(([gi,ii])=>{const r=parseRef(COLL[gi].items[ii][1]);if(r)refs.push(r)})}
  if(TOP){const ks=Object.keys(TOP).filter(k=>k===p||ws.length&&has(k)).sort((a,b)=>(b===p)-(a===p)||a.length-b.length).slice(0,3);ks.forEach(k=>refs.push(...TOP[k].slice(0,25)))}
  if(!ready.length&&refs.length<5&&p.length>2)for(let b=0;b<66&&refs.length<60;b++)CF.kjv[b].forEach((ch,ci)=>ch.forEach((t,vi)=>{if(refs.length<60&&phIn(t,p))refs.push(`${b}.${ci+1}.${vi+1}`)}));
  const more=cfMore(refs,seen,40,true);return{ready,more}}
function cfMore(refs,seen,max,subject){const d=[],w=[],got=new Set();for(const r of refs){const[a,z]=baseRef(r).split("-");if(got.has(a))continue;got.add(a);if(subject&&z){const s=P(a),e=P(z);if(s[1]!==e[1]||e[2]-s[2]>3)continue}
    for(const x of cfRowsOf(r,subject)){if(seen.has(x.x))continue;seen.add(x.x);(x.k==="v"&&subject?w:d).push(x)}if(d.length+w.length>max*2)break}
  return d.concat(subject?w.slice(0,12):w).slice(0,max)}
// ---- screens, under Saved › Confessions ----
async function cfPick(q,refs,title){const el=$("#lBody");if(!CF.ed)CF.open="";
  if(!refs&&!q.trim()){toast("Type a scripture, a subject or a topic");return}
  if(!$("#p-lists").hidden&&savedView==="cf")el.innerHTML='<p class="muted">Looking through the scriptures…</p>';
  try{await cfData()}catch(e){toast("Couldn't load the confessions. Check your connection and try again.");CF.pick=null;cfGo();return}
  let ready=[],more=[],name=title||"";
  if(!refs){const r=parseRef(q)||parseRef(q.trim().replace(/(\d+)[ .,]+(\d+)(?=$|\s*[-–])/,"$1:$2")),exact=NAMES.some(n=>n.toLowerCase().replace(/^psalms$/,"psalm")===q.trim().toLowerCase().replace(/^psalms$/,"psalm"));const w=" "+phNorm(q)+" ";if(r&&(/\d/.test(q.trim().slice(1))||exact&&!CF.data.some(g=>(" "+phNorm(g.n+" "+g.k)+" ").includes(w))))refs=[r]}
  if(refs){const all=cfMore(refs,new Set(),120,false);ready=all.filter(x=>x.k==="r");more=all.filter(x=>x.k!=="r");name=name||(refs.length===1?label(refs[0]):"My confession")}
  else{const f=cfFind(q);ready=f.ready;more=f.more;name=q.trim()[0].toUpperCase()+q.trim().slice(1)}
  CF.pick={q:q||"",name,ready,more,on:new Set(ready.length?ready.map((x,i)=>"r"+i):refs&&more.length<=12?more.map((x,i)=>"m"+i):[])};cfGo()}
const CF_TAG={d:"Drafted from the verse. Check the wording.",v:"The verse as written"};
function cfRow(x,id){const on=CF.pick.on.has(id);const[b,c,v]=P(x.r.split("-")[0]);return `<li><label class="cfrow"><input type="checkbox" data-cfk="${id}"${on?" checked":""}><span><span class="t scrip" style="display:block">${esc(x.x)}</span><span class="muted" style="font-size:13px">${esc(label(x.r))}${CF_TAG[x.k]?" · "+CF_TAG[x.k]:""}</span></span></label>${x.k!=="v"?`<details class="cfver"><summary>See the verse (KJV)</summary><p class="scrip">${esc(cfWhole(x.r))}</p></details>`:""}</li>`}
function cfWhole(r){const[a,z]=r.split("-"),s=P(a),e=z?P(z):s;const o=[];if(s[0]===e[0]&&s[1]===e[1])for(let v=s[2];v<=e[2];v++)o.push(cfVerse(s[0],s[1],v));return o.join(" ")}
const cfForm=(q,ph)=>`<form class="row" id="cfForm"><input id="cfIn" value="${esc(q)}" placeholder="${esc(ph)}" aria-label="Scripture, subject or topic" autocomplete="off"><button class="pri">Find</button></form>`;
function cfWire(){const f=$("#cfForm");if(f)f.onsubmit=e=>{e.preventDefault();cfPick($("#cfIn").value)}}
function cfRender(el){if(CF.pick)return cfPickView(el);if(CF.ed)return cfEditView(el);const c=CF.open&&cfGet(CF.open);if(c)return cfOpenView(el,c);CF.open="";
  el.innerHTML=`<h2>My confessions</h2><p class="muted" style="margin-top:0">Start with a scripture, a subject or a topic. WordAbide suggests confessions from the Word; you choose, edit and save them.</p>${cfForm("","e.g. Psalm 91:1-4, healing or favour at work")}<div class="row"><button id="cfOwn">Write my own</button></div>`
  +(CF.st.length?`<h2>Saved</h2><ul class="res">${CF.st.map(c=>`<li style="display:flex;gap:8px;align-items:center;justify-content:space-between"><button data-cfo="${esc(c.id)}" style="flex:1;text-align:left;border:0;background:none;padding:0"><b>${esc(c.n)}</b><br><span class="muted" style="font-size:14px">${c.l.length} line${c.l.length===1?"":"s"}</span></button><button class="pri" data-cfp="${esc(c.id)}">Play</button></li>`).join("")}</ul>`:`<div class="empty muted">Confessions you save appear here, and on every device where you sign in.</div>`)+`<h2 style="margin-top:18px">Start from a subject</h2><div class="chips" id="cfSub"></div>`;
  cfWire();$("#cfOwn").onclick=()=>{CF.ed={id:"",n:"",l:[{x:"",r:""}]};cfDraftSave();renderLists();$("#cfName").focus()};
  el.querySelectorAll("[data-cfo]").forEach(b=>b.onclick=()=>{CF.open=b.dataset.cfo;renderLists()});el.querySelectorAll("[data-cfp]").forEach(b=>b.onclick=()=>cfPlay(b.dataset.cfp));
  getJSON("confessed").then(d=>{const s=$("#cfSub");if(s){s.innerHTML=d.map((g,i)=>`<button data-cfs="${i}">${esc(g.n)}</button>`).join("");s.querySelectorAll("button").forEach(b=>b.onclick=()=>cfPick(d[+b.dataset.cfs].n))}}).catch(()=>{})}
function cfPickView(el){const k=CF.pick,add=CF.ed,n=()=>`${add?"Add":"Use"} ${k.on.size} ticked`;
  el.innerHTML=`<div class="row"><button id="cfBack">‹ ${add?"Back to my confession":"My confessions"}</button></div><h2>${esc(k.name)}</h2>${cfForm(k.q,"Scripture, subject or topic")}`
  +(k.ready.length||k.more.length?`<p class="muted" style="margin-top:0">Tick the ones you want. You can change the words next.</p>${k.ready.length?`<h3>Ready-made</h3><ul class="res">${k.ready.map((x,i)=>cfRow(x,"r"+i)).join("")}</ul>`:""}${k.more.length?`<h3>${k.ready.length?"More from the scriptures":"From the scriptures"}</h3><ul class="res">${k.more.map((x,i)=>cfRow(x,"m"+i)).join("")}</ul>`:""}<div class="cfbar"><button class="pri" id="cfUse">${n()}</button><button id="cfAll">${k.on.size===k.ready.length+k.more.length?"Untick all":"Tick all"}</button>${add?"":'<button id="cfOwn">Write my own</button>'}</div>`
  :`<div class="empty muted">Nothing found for “${esc(k.q)}”. Try a shorter word, or a reference such as Isaiah 53:5.</div><div class="row" style="margin-top:12px"><button id="cfOwn">Write my own</button></div>`);
  cfWire();$("#cfBack").onclick=()=>{CF.pick=null;renderLists()};
  if($("#cfOwn"))$("#cfOwn").onclick=()=>{CF.pick=null;CF.ed={id:"",n:k.name,l:[{x:"",r:""}]};cfDraftSave();renderLists()};
  el.querySelectorAll("[data-cfk]").forEach(b=>b.onchange=()=>{b.checked?k.on.add(b.dataset.cfk):k.on.delete(b.dataset.cfk);$("#cfUse").textContent=n()});
  if($("#cfAll"))$("#cfAll").onclick=()=>{const all=k.on.size<k.ready.length+k.more.length;k.on.clear();el.querySelectorAll("[data-cfk]").forEach(b=>{b.checked=all;if(all)k.on.add(b.dataset.cfk)});$("#cfUse").textContent=n();$("#cfAll").textContent=all?"Untick all":"Tick all"};
  if($("#cfUse"))$("#cfUse").onclick=()=>{const got=[...k.ready.map((x,i)=>["r"+i,x]),...k.more.map((x,i)=>["m"+i,x])].filter(([id])=>k.on.has(id)).map(([,x])=>x.a?{x:x.x,r:x.r,a:x.a}:{x:x.x,r:x.r});if(!got.length){toast("Tick at least one first");return}
    if(add)CF.ed.l=CF.ed.l.filter(x=>x.x.trim()).concat(got);else CF.ed={id:"",n:k.name,l:got};CF.pick=null;cfDraftSave();renderLists();window.scrollTo({top:$("#p-lists").offsetTop-80})}}
function cfEditView(el){const d=CF.ed;
  el.innerHTML=`<h2>${d.id?"Edit confession":"New confession"}</h2><label class="cflab">Name<input id="cfName" value="${esc(d.n)}" maxlength="120" placeholder="e.g. Healing, or My morning confession"></label>
  <ul class="res cfed">${d.l.map((x,i)=>`<li><textarea data-cfx="${i}" rows="2" maxlength="1000" aria-label="Line ${i+1}" placeholder="I am… I can… God has…">${esc(x.x)}</textarea><div class="acts">${x.r?`<span class="muted" style="font-size:13px;flex:1;align-self:center">${esc(label(x.r))}</span>`:'<span style="flex:1"></span>'}<button data-cft="${i}" hidden>Change tense</button><button data-cfm="${i}" data-by="-1" aria-label="Move line ${i+1} up"${i?"":" disabled"}>↑</button><button data-cfm="${i}" data-by="1" aria-label="Move line ${i+1} down"${i<d.l.length-1?"":" disabled"}>↓</button><button data-cfr="${i}">Remove</button></div></li>`).join("")}</ul>
  <div class="row"><button id="cfAdd">Add a line</button><button id="cfMoreB">Add from scripture</button><button id="cfSug" hidden>Use the suggested wording</button></div><div class="cfbar"><button class="pri" id="cfSaveB">Save</button><button id="cfSaveP">Save and play</button><button id="cfCancel">Cancel</button></div>`;
  const fit=t=>{t.style.height="auto";t.style.height=Math.max(56,t.scrollHeight+2)+"px"};
  el.querySelectorAll("textarea").forEach(t=>{fit(t);t.oninput=()=>{const x=d.l[+t.dataset.cfx];x.x=t.value;delete x.a;fit(t);cfDraftSave();if(CF.alt)tense()}});$("#cfName").oninput=e=>{d.n=e.target.value;cfDraftSave()};
  const again=()=>{cfDraftSave();renderLists()};
  el.querySelectorAll("[data-cfm]").forEach(b=>b.onclick=()=>{const i=+b.dataset.cfm,j=i+ +b.dataset.by;if(!d.l[j])return;[d.l[i],d.l[j]]=[d.l[j],d.l[i]];again()});
  el.querySelectorAll("[data-cfr]").forEach(b=>b.onclick=()=>{d.l.splice(+b.dataset.cfr,1);if(!d.l.length)d.l.push({x:"",r:""});again()});
  $("#cfAdd").onclick=()=>{d.l.push({x:"",r:""});again();const t=$("#lBody").querySelectorAll("textarea");t[t.length-1].focus()};
  $("#cfMoreB").onclick=()=>{sheet(`<h2>Add from scripture</h2><form class="row" id="cfForm2"><input id="cfIn2" placeholder="Scripture, subject or topic" aria-label="Scripture, subject or topic" autocomplete="off"><button class="pri">Find</button><button type="button" data-close>Cancel</button></form>`);$("#cfIn2").focus();$("#cfForm2").onsubmit=e=>{e.preventDefault();const q=$("#cfIn2").value;if(!q.trim())return;closeSheet();cfPick(q)}};
  // "Change tense" swaps a line between the wording of the verse and the same thing said as done.
  const tense=()=>{el.querySelectorAll("[data-cft]").forEach(b=>{b.hidden=!cfOther(d.l[+b.dataset.cft])});$("#cfSug").hidden=!d.l.some(x=>CF.old.has(x.x.trim()))};
  el.querySelectorAll("[data-cft]").forEach(b=>b.onclick=()=>{const x=d.l[+b.dataset.cft],o=cfOther(x);if(!o)return;const was=x.x.trim();x.x=o;if(CF.alt.has(o))delete x.a;else x.a=was;const t=el.querySelector(`[data-cfx="${b.dataset.cft}"]`);t.value=o;fit(t);cfDraftSave();tense()});
  $("#cfSug").onclick=()=>{let n=0;d.l.forEach(x=>{const y=CF.old.get(x.x.trim());if(y){x.x=y;delete x.a;n++}});again();toast(`${n} line${n===1?"":"s"} changed. Check the wording, then save.`)};
  cfData().then(()=>{if($("#cfSug"))tense()}).catch(()=>{});
  const save=()=>{const l=d.l.filter(x=>x.x.trim());if(!l.length){toast("Write at least one line first");return null}const id=d.id&&cfGet(d.id)?d.id:"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),c={id,n:d.n.trim()||"My confession",t:Date.now(),l};CF.st=[c,...CF.st.filter(x=>x.id!==id)];cfSave();CF.ed=null;cfDraftSave();CF.open=id;cfTouch();renderLists();window.scrollTo({top:$("#p-lists").offsetTop-80});return id};
  $("#cfSaveB").onclick=()=>{if(save())toast("Saved")};$("#cfSaveP").onclick=()=>{const id=save();if(id)cfPlay(id)};
  $("#cfCancel").onclick=()=>{const was=d.id&&cfGet(d.id),same=was?JSON.stringify([was.n,was.l])===JSON.stringify([d.n,d.l]):!d.l.some(x=>x.x.trim());const go=()=>{CF.ed=null;cfDraftSave();closeSheet();renderLists()};if(same)return go();
    sheet(`<h2>Leave without saving?</h2><p class="muted">Your changes to this confession will be lost.</p><div class="row"><button class="pri" data-close>Keep editing</button><button id="cfLose">Leave</button></div>`);$("#cfLose").onclick=go}}
// The other way to say a line, or "" when there isn't one.
function cfOther(x){const t=x.x.trim();if(!t||!CF.alt)return "";if(x.a&&x.a!==t)return x.a;if(CF.alt.has(t))return CF.alt.get(t);const y=cfPast(t);return y&&y!==t&&y.replace(/\bhas\b/g,"hath")!==t?y:""}
function cfVoiceNote(){if(useG0()==="cloud")return"Google reads these in the voice you chose, so the words are sent to Google the first time.";if(useG0()==="ng")return"Microsoft reads these in the Nigerian voice you chose, so the words are sent to Microsoft the first time.";
  return (opt.eng==="wa"||opt.eng==="narr")?`The voice you chose reads only Bible verses, so the ${AI.ready||AI.have?"natural":"phone"} voice reads your confessions.`:""}
const useG0=()=>opt.eng==="cloud"&&CL.key?"cloud":opt.eng==="ng"&&AZ.key?"ng":"";
function cfOpenView(el,c){const vn=cfVoiceNote();
  el.innerHTML=`<div class="row"><button id="cfBack">‹ My confessions</button></div><h2>${esc(c.n)}</h2><div class="row"><button class="pri" id="cfPl">Play</button><button id="cfEd">Edit</button><button id="cfDel">Delete</button></div>
  <label class="chk"><input type="checkbox" id="cfTurn"${opt.cfs!=="0"?" checked":""}> Leave me time to say each line aloud</label>${vn?`<p class="muted" style="font-size:13px;margin:4px 0 8px">${esc(vn)}</p>`:""}
  <ul class="res">${c.l.map((x,i)=>`<li><div class="t scrip">${esc(x.x)}</div><div class="acts">${x.r?`<button data-a="read" data-r="${esc(x.r)}">${esc(label(x.r))}</button>`:""}<button data-cfl="${i}">Play this line</button></div></li>`).join("")}</ul>`;
  $("#cfBack").onclick=()=>{CF.open="";renderLists()};$("#cfPl").onclick=()=>cfPlay(c.id);$("#cfEd").onclick=()=>{CF.ed=JSON.parse(JSON.stringify({id:c.id,n:c.n,l:c.l}));cfDraftSave();renderLists()};
  $("#cfTurn").onchange=e=>{opt.cfs=e.target.checked?"1":"0";store.set("opt",opt)};el.querySelectorAll("[data-cfl]").forEach(b=>b.onclick=()=>cfPlay(c.id,+b.dataset.cfl));
  $("#cfDel").onclick=()=>{sheet(`<h2>Delete “${esc(c.n)}”?</h2><p class="muted">This can't be undone. It goes from your other devices too.</p><div class="row"><button class="pri" id="dOk">Delete</button><button data-close>Keep it</button></div>`);$("#dOk").onclick=()=>{CF.st=CF.st.filter(x=>x.id!==c.id);CF.open="";cfSave();cfTouch();closeSheet();renderLists()}}}
function cfPlay(id,i){const c=cfGet(id);if(c)setQueue([`cf!${id}`+(i==null?"":"!"+i)],true,"story","My confessions")}
// Time to repeat a line aloud: about two words a second, plus a breath.
const cfTurnSec=t=>Math.max(3,Math.round(vWords(t).length/2+1.5));
/* ---------- tabs & boot ---------- */
function tab(t){document.querySelectorAll("nav.tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));["read","topics","search","lists","study"].forEach(x=>$("#p-"+x).hidden=x!==t);store.set("tab",t);if(t==="study"&&!$("#stBody").innerHTML)stHome()}
document.querySelectorAll("nav.tabs button").forEach(b=>b.onclick=()=>tab(b.dataset.t));
async function loadVersion(v){
  stop();
  if(isApi(v)&&!apiKey&&!PROXY){toast("Add your API.Bible key in Playback settings to use "+APIV[v].name);$("#ver").value=ver;$("#optBox").open=true;$("#apiKeyIn").focus();if(B)return;v="kjv"}
  try{if(isApi(v)){const base=await getJSON("kjv","King James Version");B=base.map(bk=>bk.map(ch=>ch.map(()=>"")))}else B=await getJSON(v,{kjv:"King James Version"}[v]||"Bible")}
  catch(e){$("#verses").innerHTML=`<p>Couldn't load the text. Check your connection and reload.</p>`;return}
  ver=v;store.set("ver",v);$("#ver").value=v;document.body.classList.toggle("lic",isApi(v));$("#apiLine").style.display=isApi(v)?"":"none";
  if(isApi(v)){apiCopyright(v);try{await ensureRefs(queue.filter(r=>!cfTok(r)))}catch(e){apiErr(e)}}
  buildFlat();pos=Math.min(store.get("pos",0),Math.max(flat.length-1,0));renderQueue();showNow();
  showChapter(cur[0],cur[1]);renderLists();
  if($("#sIn").value&&$("#sBody .res"))$("#sForm").requestSubmit();
}
$("#ver").onchange=e=>loadVersion(e.target.value);
try{if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").then(r=>{APPREG=r})}catch(e){}
// Phones keep the app open in the background, so check for a newer version whenever it's brought back.
async function checkUpdate(manual){try{const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const v=(await r.json()).v;if(!v||v===APP_VER){if(manual)toast(`You have the latest version (${APP_VER}, ${APP_DATE})`);return}
  try{await APPREG&&APPREG.update()}catch(e){}
  if(playing||INT.on){if(!$("#updBar")){const d=document.createElement("div");d.id="updBar";d.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:50;background:#6e1d5a;color:#fff;padding:12px 14px;border-radius:12px;display:flex;gap:10px;align-items:center;justify-content:space-between";d.innerHTML='<span>A new version of WordAbide is ready.</span><button type="button" style="background:#fff;color:#6e1d5a;border:0;border-radius:8px;padding:8px 12px">Update</button>';d.querySelector("button").onclick=()=>location.reload();document.body.appendChild(d)}}
  else location.reload()}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")checkUpdate()});
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden"){
    if(!playing||opt.eng!=="phone"||NATIVE)return;
    if(AI.have||AI.ready){BGV.on=true;ensureCtx();try{prefetchNext()}catch(e){}
      // Let the phone voice finish what it's saying, so the two voices never overlap; the next verse uses the natural voice.
      // Only if Android has frozen the phone voice part-way does the natural voice restart that verse.
      // Android may pause the phone voice without saying so, so if the verse hasn't finished by when it should have, take over.
      if(!PV.ended&&PV.my===token){const my=PV.my,ii=PV.i,left=PV.len/(13*+opt.rate)*1000+1500-(Date.now()-PV.at);
        const take=()=>{if(!playing||!BGV.on||token!==my||PV.i!==ii||PV.ended)return;token++;try{S.cancel()}catch(e){}clearTimeout(timer);clearTimeout(watch);step()};
        setTimeout(()=>{if(S&&!S.speaking&&!S.pending)take()},1200); // the phone voice went quiet without finishing
        setTimeout(take,Math.max(800,left))}}
    else BGV.missed=true;
  }else{
    if(BGV.on){BGV.on=false;if(!BGV.told){BGV.told=true;store.set("bgvTold",true);toast("A natural voice read while you were away, because Android stops phone voices outside the app. The phone voice is back now.")}}
    else if(BGV.missed){BGV.missed=false;sheet(`<h2>Phone voices stop outside the app</h2><p>Android stops phone voices when you switch to another app or turn the screen off. To keep listening in the background, download the natural voices (about 115 MB, one time). Then, whenever you leave the app, a natural voice carries on where the phone voice stopped.</p><p>Or install the <a href="app/">WordAbide Android app</a>, which keeps phone voices reading in the background.</p><div class="row"><button class="pri" id="bgGet">Download natural voices</button><button data-close>Not now</button></div>`);$("#bgGet").onclick=()=>{closeSheet();ensureCtx();loadAI();$("#optBox").open=true;toast("Downloading natural voices. You can keep using the app.")}}
  }
});setTimeout(checkUpdate,3000);
$("#shareBtn").onclick=async()=>{const url="https://fobanks.github.io/wordabide/",text="WordAbide: a Bible meditation app that reads Scripture aloud on repeat. Open the link, then tap Install or Add to Home screen.";
  if(NATIVE){try{WordAbideNative.share(text+" "+url)}catch(e){}return}
  try{if(navigator.share){await navigator.share({title:"WordAbide",text,url});return}}catch(e){if(e&&e.name==="AbortError")return}
  try{await navigator.clipboard.writeText(text+" "+url);toast("Link copied. Paste it into a message to share.")}catch(e){prompt("Copy this link to share WordAbide:",url)}};
$("#verNote").textContent=`WordAbide version ${APP_VER} · ${APP_DATE}`;$("#verBtn").textContent=`Version ${APP_VER}`+(NATIVE?" · Android app":"");$("#verBtn").onclick=()=>{toast("Checking for updates…");checkUpdate(true)};
renderCopyright();apiStatus();engUI();idbGet("kokoro-q8").then(m=>{if(m){AI.have=true;if(opt.eng==="ai"||isHD())loadAI()}});
$("#helpBtn").onclick=welcome;$("#privLink").onclick=e=>{e.preventDefault();privacy()};
mvLoad().then(()=>{if(MV.keys.size&&B){showChapter(cur[0],cur[1]);showNow()}});
if(USE_LIVE)setTimeout(()=>{if(!useOn()&&store.get("useId",""))useSet(false);else{useNote();usePing()}},4000);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")usePing()});
$("#optBox").addEventListener("toggle",()=>{if($("#optBox").open)svCheck()});if(opt.eng==="wa")setTimeout(svCheck,2500);
nrLoadHave();if(opt.eng==="narr")nrIndex().then(nrNote);
carPull();carPush();document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")carPull()});
// What's new: shown once to people who already used WordAbide before the narrator arrived
if(store.get("welcomed",false)&&!store.get("seenNarr",false)&&!store.get("narrTried",false))setTimeout(async()=>{if($("#sheet").classList.contains("show"))return;store.set("seenNarr",true);await nrIndex();if(!NR.ix)return;
  sheet(`<h2>New: a human narrator <span class="newtag">New</span></h2><p>You can now hear the King James Bible read by a real person: Michael Armenta, for LibriVox (public domain). Verse repeat, playlists and Promises all work with it. It plays online, and you can download books to listen offline.</p><p class="muted" style="font-size:14px">Your other voices are all still there. New voices are marked <span class="newtag">New</span> in Playback settings.</p><div class="row"><button class="pri" id="nrTry">Try it with Psalm 23</button><button data-close>Later</button></div>`);
  $("#nrTry").onclick=()=>{closeSheet();opt.eng="narr";store.set("opt",opt);store.set("narrTried",true);$("#oEng").value="narr";engUI();nrNote();if(ver!=="kjv"){toast("The narrator reads the KJV");}setQueue([parseRef("Psalm 23")],true)}},3500);
if(NATIVE){let nv="1.0";try{nv=WordAbideNative.version()}catch(e){}if(nv<"1.4"&&!store.get("apkNote14",false))setTimeout(()=>{if($("#sheet").classList.contains("show"))return;store.set("apkNote14",true);sheet(`<h2>Android app update <span class="newtag">New</span></h2><p>WordAbide for Android version 1.4 is ready. Reading now <b>carries on by itself after a phone call or another sound ends</b>, from the verse you were on. Download it and tap Install; it replaces this version and keeps everything on your phone.</p><div class="row"><button class="pri" id="apkGo">Download update</button><button data-close>Later</button></div>`);$("#apkGo").onclick=()=>{WordAbideNative.openUrl("https://fobanks.github.io/wordabide/app/WordAbide.apk");closeSheet()}},4500)}
CF.st=cfClean(CF.st);if(!cfOn())CF.ed=null;else if(!CF.ed||!Array.isArray(CF.ed.l)||typeof CF.ed.n!=="string"||CF.ed.l.some(x=>!x||typeof x.x!=="string"))CF.ed=null;
{const before=JSON.stringify([lists,marks,journal,hist,queue,ST.recent]);cleanData();if(JSON.stringify([lists,marks,journal,hist,queue,ST.recent])!==before){set0Store("lists",lists);set0Store("marks",marks);set0Store("journal",journal);set0Store("hist",hist);set0Store("queue",queue);set0Store("stRecent",ST.recent)}}
tab(/[?&]today/.test(location.search)?"read":store.get("tab","read"));
cfUI();
loadVersion(ver).then(async()=>{renderToday();if(SY.token)setTimeout(sySync,1500);wsUI();if(ST.on&&ver==="kjv")stLoad().then(()=>showChapter(cur[0],cur[1])).catch(()=>{});if(!store.get("welcomed",false))welcome();if(/[?&]today/.test(location.search)){history.replaceState(null,"",location.pathname);$("#today").scrollIntoView({block:"start"})}try{TOP=await getJSON("topics")}catch(e){$("#topBody").innerHTML="<p>Couldn't load topics.</p>";return}renderTopicHome($("#topIn").value)});
renderTopicHome("");
}
