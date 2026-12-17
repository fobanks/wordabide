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
function plStatus(id,days){const st=PL.st[id],done=plDone(id).size,el=Math.min(days.length,today0()-st.s+1),k=el-done;
  if(done>=days.length)return"Finished — well done!";return k>0?`${k} day${k===1?"":"s"} behind`:k<0?`${-k} day${k===-1?"":"s"} ahead`:"On track"}
async function plPlay(id,day){const p=PLANS.find(x=>x.id===id);if(!p)return;const days=await planDays(p);const refs=days[day];if(!refs)return;
  if(!PL.st[id]){PL.st[id]={s:today0(),d:[]};plSave()}
  if(isApi(ver)){try{await ensureRefs(refs)}catch(e){return apiErr(e)}}
  PL.cur={id,day,q:JSON.stringify(refs)};setQueue(refs,true,"story",srcPath("Reading plans",p.n,"Day "+(day+1)))}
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
  el.querySelectorAll("[data-plp]").forEach(b=>b.onclick=()=>plPlay(b.dataset.plp,+b.dataset.pld));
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
    <div class="t scrip">${memMask(memWords(k),x.l)}</div><div class="acts"><button class="pri" data-mo="${esc(k)}">Practise</button></div></li>`}).join("")}</ul>`;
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
