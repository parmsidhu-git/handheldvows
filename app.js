{
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- settings: fill these in when you go live (see docs/SETUP.md) ---------- */
const C={
  endpoint:'https://script.google.com/macros/s/AKfycbxcQTbpUfQpQRyfjsHAGE3BRHRmkMI7fSyRtYyK6kRfzmDW8-qvYO081W5VEu1A6I42sg/exec', // Google Apps Script web app (contact@amarifilms.com)
  posthogKey:'phc_qzoYnoqCeJeKAx6iYG6SdpRG5Zc5yiU4ayErwFFM3UKR', // PostHog project key (public by design)
  posthogHost:'https://us.i.posthog.com',
  minLeadDays:7,               // earliest bookable date, days from today
  maxDays:540,                 // how far ahead people can book
  shipLead:6,                  // kit leaves us this many days before the wedding
  returnTransit:5              // days from ship-back until the kit is ready again
};
function track(ev,props){try{if(window.posthog&&window.posthog.capture)window.posthog.capture(ev,props)}catch(e){}}
if(C.posthogKey){const ps=document.createElement('script');ps.async=true;ps.src=C.posthogHost.replace('.i.posthog','-assets.i.posthog')+'/static/array.js';
  ps.onload=()=>{try{window.posthog.init(C.posthogKey,{api_host:C.posthogHost,persistence:'memory',person_profiles:'identified_only',autocapture:false})}catch(e){}};document.head.appendChild(ps)}

/* ---------- hero: pass the camera ---------- */
const P=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle cx="0" cy="-30" r="11"/><path d="M-16 40q2-52 16-58q14 6 16 58z"/></g>`;
const scenes=[
 {who:'Auntie Jo',t:'4:12 PM',s:`<rect width="234" height="160" fill="#bfe2f3"/><circle cx="190" cy="34" r="20" fill="#ffe08a"/><rect y="112" width="234" height="48" fill="#b4c9a8"/><path d="M70 120v-60a47 47 0 0 1 94 0v60" fill="none" stroke="#fff" stroke-width="10"/>${[78,96,138,156].map((x,i)=>`<circle cx="${x}" cy="${62+i%2*10}" r="7" fill="${i%2?'#f7a1bd':'#ff8a5b'}"/>`).join('')}${P(104,108,1,'#141210')}${P(132,108,1,'#fff')}`},
 {who:'Grandpa Lou',t:'8:40 PM',wob:1,s:`<rect width="234" height="160" fill="#2a1620"/>${[...Array(12)].map((_,i)=>`<circle cx="${(i*41)%234}" cy="${20+(i*29)%70}" r="${4+i%3*3}" fill="${['#ffb627','#f7a1bd','#bfe2f3','#e2f26f'][i%4]}" opacity=".7"/>`).join('')}<circle cx="117" cy="26" r="14" fill="#d8d8d8"/><path d="M117 0v12" stroke="#d8d8d8" stroke-width="2"/><rect y="124" width="234" height="36" fill="#3d2230"/>${P(70,118,1.1,'#ffb627')}${P(160,118,1.1,'#f7a1bd')}${P(116,128,.8,'#bfe2f3')}`},
 {who:'Maya, age 6',t:'9:05 PM',s:`<rect width="234" height="160" fill="#f7a1bd"/><rect x="0" y="96" width="234" height="64" fill="#fff" opacity=".6"/><rect x="60" y="40" width="114" height="40" rx="6" fill="#fff"/><rect x="74" y="14" width="86" height="30" rx="6" fill="#fbf6ee"/><rect x="88" y="-4" width="58" height="22" rx="5" fill="#fff"/><rect x="30" y="70" width="24" height="90" rx="10" fill="#141210"/><rect x="180" y="70" width="24" height="90" rx="10" fill="#141210"/><rect x="0" y="80" width="234" height="6" fill="#141210" opacity=".2"/>`},
 {who:'Mom',t:'7:15 PM',s:`<rect width="234" height="160" fill="#ffb627"/>${[30,80,150,200].map((x,i)=>`<path d="M${x-8} ${50+i%2*10}h16l-3 26h-10z" fill="#fff" opacity=".85"/><path d="M${x} ${76+i%2*10}v40" stroke="#fff" stroke-width="3"/>`).join('')}${P(117,120,1.4,'#141210')}<rect x="128" y="64" width="6" height="26" rx="3" fill="#141210" transform="rotate(25 131 77)"/>`},
 {who:'The best man',t:'11:58 PM',s:`<rect width="234" height="160" fill="#141a2e"/>${[...Array(26)].map((_,i)=>`<path d="M${(i*53)%234} ${(i*37)%110} l${i%2?4:-4} ${i%3?5:-5}" stroke="#ffe08a" stroke-width="2" stroke-linecap="round"/>`).join('')}${P(96,126,1.1,'#fbf6ee')}${P(138,126,1.1,'#fbf6ee')}<circle cx="70" cy="84" r="8" fill="#ffe08a"/><circle cx="164" cy="84" r="8" fill="#ffe08a"/>`}];
let si=0,auto=null,sec=14*60+3;
function scene(i){si=i;const s=scenes[i],g=$('scn');
  g.style.opacity=0;
  setTimeout(()=>{g.innerHTML=s.s;g.classList.toggle('wob',!!s.wob&&!reduce);$('who').textContent=s.who+' · '+s.t;$('nowWho').textContent=s.who;g.style.opacity=1},reduce?0:180)}
function next(){scene((si+1)%scenes.length)}
scene(0);
let paused=false,hover=false;
if(!reduce)auto=setInterval(()=>{if(!paused&&!hover)next()},3600);
const hz=$('pass').closest('.pass').parentElement;
['pointerenter','focusin'].forEach(ev=>hz.addEventListener(ev,()=>hover=true));
['pointerleave','focusout'].forEach(ev=>hz.addEventListener(ev,()=>hover=false));
$('pass').addEventListener('click',()=>{clearInterval(auto);next()});
$('motion').addEventListener('click',e=>{paused=!paused;document.body.classList.toggle('paused',paused);e.currentTarget.setAttribute('aria-pressed',paused);e.currentTarget.textContent=paused?'Play motion':'Pause motion'});
setInterval(()=>{sec++;const h=String(Math.floor(sec/3600)).padStart(2,'0'),m=String(Math.floor(sec/60)%60).padStart(2,'0'),s=String(sec%60).padStart(2,'0');$('tc').textContent=`${h}:${m}:${s}`},1000);

/* ---------- mobile bar: hide while a CTA is already on screen ---------- */
const vis=new Set();
const mbObs=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));document.querySelector('.mbar').classList.toggle('show',!vis.size)});
['top','book'].forEach(id=>mbObs.observe($(id)));mbObs.observe(document.querySelector('.cta'));

/* ---------- ticker ---------- */
const tk=['Grandpa’s dance moves','The flower girl’s review of the cake','Speech, take two','The 1 a.m. pizza run','Your dad tearing up (he’ll deny it)','The sparkler exit','Getting-ready chaos','Every “say something to the couple!”'];
const tkh=tk.map(t=>`<span>${t}</span>`).join('');$('tick').innerHTML=tkh+tkh;

/* ---------- steps ---------- */

/* ---------- kit ---------- */

/* ---------- bingo ---------- */
const sq=['First kiss','Ring bearer goes rogue','Grandma on the dance floor','Dad tears up','Best man’s speech','Cutting the cake','Bouquet toss','Sparkler exit','A message to the couple','Getting-ready chaos','The first look','Conga line','Shoes come off','Late-night snack','Happy crying','Your grand entrance'];
const on=new Set([0,5]);
const lines=[];for(let r=0;r<4;r++){lines.push([0,1,2,3].map(c=>r*4+c));lines.push([0,1,2,3].map(c=>c*4+r))}lines.push([0,5,10,15],[3,6,9,12]);
let won=0;
function drawBingo(){
  const win=lines.filter(l=>l.every(i=>on.has(i))),w=new Set(win.flat());
  $('grid').innerHTML=sq.map((t,i)=>`<button type="button" class="sq${w.has(i)?' win':''}" data-i="${i}" aria-pressed="${on.has(i)}">${t}</button>`).join('');
  $('bres').textContent=win.length?`Bingo! ${win.length>1?win.length+' lines. ':''}Your guests are going to have a field day.`:`${on.size} of 16 marked. Keep going.`;
  if(win.length>won)confetti();won=win.length}
$('grid').addEventListener('click',e=>{const b=e.target.closest('.sq');if(!b)return;const i=+b.dataset.i;on.has(i)?on.delete(i):on.add(i);drawBingo();$('grid').querySelector(`[data-i="${i}"]`).focus()});
function confetti(){if(reduce)return;const c=$('conf'),cols=['#ffb627','#f7a1bd','#bfe2f3','#e2f26f','#ff8a5b'];
  c.innerHTML=[...Array(70)].map((_,i)=>`<i style="left:${Math.random()*100}%;background:${cols[i%cols.length]};--x:${(Math.random()*160-80).toFixed(0)}px;--r:${(Math.random()*720).toFixed(0)}deg;animation-delay:${(Math.random()*.4).toFixed(2)}s"></i>`).join('');
  setTimeout(()=>{c.innerHTML=''},2200)}
drawBingo();

/* ---------- booking ---------- */
const st={two:false,pre:false,status:'',sentTo:'',ad:new Set(),xd:0,d1:null,d3:null,which:'d1'};
const ADS=[
 {id:'snap',n:'Digital camera',d:'For stills between clips',p:105,s:'<rect x="4" y="12" width="36" height="24" rx="5" fill="#141210"/><rect x="10" y="8" width="10" height="6" rx="2" fill="#141210"/><circle cx="22" cy="24" r="8" fill="#bfe2f3" stroke="#fff" stroke-width="2"/>'},
 {id:'pod',n:'Tall tripod',d:'Locks in the whole ceremony',p:45,s:'<rect x="14" y="4" width="16" height="10" rx="3" fill="#141210"/><path d="M22 14v10M22 24l-12 16M22 24l12 16M22 24v16" stroke="#141210" stroke-width="3" stroke-linecap="round"/>'},
 {id:'mic',n:'Mini microphone',d:'Crystal-clear speeches',p:70,s:'<rect x="16" y="4" width="12" height="20" rx="6" fill="#141210"/><path d="M11 18a11 11 0 0 0 22 0M22 29v9M15 40h14" fill="none" stroke="#141210" stroke-width="3" stroke-linecap="round"/><path d="M18 10h8M18 15h8" stroke="#ffb627" stroke-width="2"/>'}];
$('ads').innerHTML=ADS.map(a=>`<button type="button" class="ad" id="ad-${a.id}" data-id="${a.id}" aria-pressed="false"><svg viewBox="0 0 44 44" aria-hidden="true">${a.s}</svg><b>${a.n}</b><small>${a.d}</small><span class="ap">+C$${a.p}</span></button>`).join('');
const adSum=()=>ADS.filter(a=>st.ad.has(a.id)).reduce((t,a)=>t+a.p,0);
const total=()=>(st.two?1409:1039)+(st.pre?370:0)+adSum()+st.xd*35;
const parse=v=>{if(!v)return null;const[y,m,d]=v.split('-').map(Number);return new Date(y,m-1,d)};
const add=(d,n)=>{const r=new Date(d);r.setDate(r.getDate()+n);return r};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fmt=d=>d.toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'});
const sh=d=>d.toLocaleDateString('en-CA',{month:'short',day:'numeric'});
const days=(a,b)=>Math.round((b-a)/864e5);
const today=new Date();today.setHours(0,0,0,0);
const earliest=()=>add(today,C.minLeadDays),latest=()=>add(today,C.maxDays);
const retOf=(d,xd)=>{let r=add(d,1+xd);while(r.getDay()===0||r.getDay()===6)r=add(r,1);return r};

/* availability: AV.used maps yyyy-mm-dd to cameras already out that day */
const AV={live:false,err:false,inv:0,used:{}};
function freeFor(d,need,xd){if(!AV.live)return true;const a=add(d,-C.shipLead),b=add(retOf(d,xd),C.returnTransit);
  for(let x=new Date(a);x<=b;x=add(x,1))if((AV.used[iso(x)]||0)+need>AV.inv)return false;return true}
function dayState(d){const need=st.two?2:1,xd=st.which==='d1'?st.xd:0;
  if(d<earliest()||d>latest())return'off';if(!freeFor(d,need,xd))return'full';if(AV.live&&!freeFor(d,need+1,xd))return'few';return'open'}

/* calendar */
let vm=new Date(earliest().getFullYear(),earliest().getMonth(),1);
function drawCal(){
  const y=vm.getFullYear(),m=vm.getMonth(),first=new Date(y,m,1),n=new Date(y,m+1,0).getDate(),lm=latest();
  $('calTitle').textContent=first.toLocaleDateString('en-CA',{month:'long',year:'numeric'});
  $('calPrev').disabled=y<today.getFullYear()||(y===today.getFullYear()&&m<=today.getMonth());
  $('calNext').disabled=y>lm.getFullYear()||(y===lm.getFullYear()&&m>=lm.getMonth());
  const sel=st[st.which],wa=st.d1&&add(st.d1,-3),wb=st.d1&&retOf(st.d1,st.xd);
  let h='';for(let i=0;i<first.getDay();i++)h+='<span class="dy blank"></span>';
  for(let i=1;i<=n;i++){const d=new Date(y,m,i),s=dayState(d),is1=st.d1&&+d===+st.d1,is3=st.d3&&+d===+st.d3;
    let c='dy'+(s==='open'?'':' '+s)+(wa&&d>=wa&&d<=wb&&!is1?' win':'')+(is1?' d1':'')+(is3?' d3':'');
    const lbl=d.toLocaleDateString('en-CA',{weekday:'long',month:'long',day:'numeric'})+({full:', booked',off:', not available',few:', last kit left'}[s]||'')+(is1?', your wedding':'')+(is3?', second event':'');
    h+=`<button type="button" class="${c}" data-d="${iso(d)}" aria-label="${lbl}" aria-pressed="${!!(sel&&+d===+sel)}"${s==='off'||s==='full'?' aria-disabled="true"':''} tabindex="-1">${i}</button>`}
  $('cal').innerHTML=h;
  const bs=[...$('cal').querySelectorAll('button')],t=bs.find(b=>b.getAttribute('aria-pressed')==='true')||bs.find(b=>!b.hasAttribute('aria-disabled'))||bs[0];
  if(t)t.tabIndex=0;
  $('calKey').querySelectorAll('.k-few,.k-full').forEach(i=>i.parentElement.hidden=!AV.live);
  $('calNote').textContent=!C.endpoint?'Every open date can be requested. We check availability and confirm by email.':AV.live?'Dates update live. Green shows the days the kit is with you.':AV.err?'We couldn’t load live availability just now. Request any date and we’ll confirm by email.':'Checking availability…';
}
function jump(d){vm=new Date(d.getFullYear(),d.getMonth(),1)}
$('calPrev').addEventListener('click',()=>{vm=new Date(vm.getFullYear(),vm.getMonth()-1,1);drawCal()});
$('calNext').addEventListener('click',()=>{vm=new Date(vm.getFullYear(),vm.getMonth()+1,1);drawCal()});
$('cal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.hasAttribute('aria-disabled'))return;
  const k=b.dataset.d,d=parse(k);st[st.which]=d;st.status='';
  track('date_selected',{which:st.which==='d1'?'wedding':'second_event',days_out:days(today,d),package:st.two?'double':'single'});
  if(st.which==='d1'&&st.pre&&!st.d3)st.which='d3';
  render();const nb=$('cal').querySelector(`[data-d="${k}"]`);if(nb){$('cal').querySelectorAll('button').forEach(x=>x.tabIndex=-1);nb.tabIndex=0;nb.focus()}});
$('cal').addEventListener('keydown',e=>{const mv={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!mv)return;
  const b=e.target.closest('button');if(!b)return;e.preventDefault();const d=add(parse(b.dataset.d),mv);
  if(d<new Date(today.getFullYear(),today.getMonth(),1)||d>latest())return;
  if(d.getMonth()!==vm.getMonth()||d.getFullYear()!==vm.getFullYear()){jump(d);drawCal()}
  const t=$('cal').querySelector(`[data-d="${iso(d)}"]`);if(t){$('cal').querySelectorAll('button').forEach(x=>x.tabIndex=-1);t.tabIndex=0;t.focus()}});
$('pw1').addEventListener('click',()=>{st.which='d1';if(st.d1)jump(st.d1);render()});
$('pw3').addEventListener('click',()=>{st.which='d3';if(st.d3)jump(st.d3);else if(st.d1)jump(st.d1);render()});

let shown=1039;
function anim(to){const out=v=>$('tot').textContent='C$'+v.toLocaleString('en-CA');
  if(reduce){out(to);shown=to;return}
  const from=shown,t0=performance.now();shown=to;
  const step=t=>{const k=Math.min(1,(t-t0)/450);out(Math.round(from+(to-from)*(1-(1-k)**3)));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function check(){
  const d1=st.d1,d3=st.d3,pc=$('pc').value.trim().toUpperCase().replace(/\s/g,''),need=st.two?2:1;
  if(!d1)return{info:'Pick your wedding date on the calendar to see when your kit arrives.'};
  const pick=add(d1,-3),ret=retOf(d1,st.xd),o={pick,ret,len:days(pick,ret)+1,d1};
  if(!freeFor(d1,need,st.xd))return{...o,err:st.two?'Two cameras aren’t free for that date. Try the Single Take or another date.':'That date is booked. Please pick another.'};
  if(st.pre&&!d3)return{...o,err:'Now pick your second event date on the calendar.'};
  if(st.pre&&d3>=pick&&d3<=ret)return{...o,err:'Your second event falls inside your wedding rental, so it’s already covered. Turn off the second event to save C$370.'};
  if(st.pre&&!freeFor(d3,need,0))return{...o,err:'Your second event date is booked. Please pick another.'};
  if(pc&&!/^[ABCEGHJ-NPRSTVXY]\d[A-Z]\d[A-Z]\d$/.test(pc))return{...o,err:'That doesn’t look like a Canadian postal code.'};
  return{...o,ok:true,remote:/^[XY]/.test(pc)};
}
function render(){
  $('c1').setAttribute('aria-pressed',!st.two);$('c2').setAttribute('aria-pressed',st.two);$('pre').setAttribute('aria-pressed',st.pre);
  $('pickWhich').hidden=!st.pre;$('pw1').setAttribute('aria-pressed',st.which==='d1');$('pw3').setAttribute('aria-pressed',st.which==='d3');
  $('pw1d').textContent=st.d1?sh(st.d1):'';$('pw3d').textContent=st.d3?sh(st.d3):'';
  $('calLab').textContent=st.pre?(st.which==='d1'?'Pick your wedding date':'Pick your second event date'):'Pick your wedding date';
  ADS.forEach(a=>$('ad-'+a.id).setAttribute('aria-pressed',st.ad.has(a.id)));
  $('xd').textContent=st.xd?`${st.xd} extra day${st.xd>1?'s':''}`:'No extra days';$('xm').disabled=!st.xd;$('xp').disabled=st.xd>=4;
  drawCal();anim(total());
  const r=check();
  let rows=`<dt>${st.two?'The Double Take':'The Single Take'}</dt><dd>C$${st.two?'1,409':'1,039'}</dd>`;
  if(st.pre)rows+=`<dt>Second event${st.d3?', '+sh(st.d3):''}</dt><dd>C$370</dd>`;
  ADS.filter(a=>st.ad.has(a.id)).forEach(a=>{rows+=`<dt>${a.n}</dt><dd>C$${a.p}</dd>`});
  if(st.xd)rows+=`<dt>${st.xd} extra day${st.xd>1?'s':''}</dt><dd>C$${st.xd*35}</dd>`;
  rows+=`<dt>Shipping, both ways</dt><dd>Free</dd><dt>Your films</dt><dd>${st.two?'5–7':'3–5'} min${st.pre?' + 2–4 min':''}</dd>`;
  if(r.pick)rows+=`<dt>Days with the kit</dt><dd>${r.len}</dd><dt>Days until your wedding</dt><dd>${days(today,r.d1)}</dd>`;
  $('dl').innerHTML=rows;
  const tl=$('tl');
  if(r.pick){tl.hidden=false;const w=days(r.pick,r.d1)/days(r.pick,r.ret)*100;
    tl.innerHTML=`<div class="ln"></div><span class="pt a" style="left:0"><i></i>Arrives ${sh(r.pick)}</span><span class="pt w" style="left:${w}%"><i></i>I do! ${sh(r.d1)}</span><span class="pt z" style="left:100%"><i></i>Ship back ${sh(r.ret)}</span>`}else tl.hidden=true;
  const m=$('msg'),b=$('req');
  b.disabled=st.status==='sending';b.textContent=st.status==='sending'?'Sending…':'Request this date';
  if(st.status==='sent'){m.className='msg';m.textContent=`Request received. We’ve emailed a copy to ${st.sentTo} and will confirm ${fmt(st.d1)} within one business day.`;return}
  if(st.status==='fail'){m.className='msg warn';m.textContent='Sorry, that didn’t send. Email contact@handheldvows.com with your date and we’ll take it from there.';return}
  if(st.status==='offline'){m.className='msg warn';m.textContent='This preview isn’t connected to our inbox, so nothing was sent. On handheldvows.com this button sends your request to us.';return}
  m.className=r.ok?'msg':'msg warn';
  m.textContent=r.err||r.info||(r.remote?'Some northern addresses can’t receive battery shipments. We’ll check yours and suggest options.':days(today,r.pick)<15?'Coming up fast! Request it now and we’ll reply as soon as we can.':'Looks good. Request it and we’ll confirm by email within one business day.');
}
const reset=()=>{if(st.status!=='sending')st.status=''};
$('c1').addEventListener('click',()=>{st.two=false;reset();track('package_selected',{package:'single'});render()});
$('c2').addEventListener('click',()=>{st.two=true;reset();track('package_selected',{package:'double'});render()});
$('pre').addEventListener('click',()=>{st.pre=!st.pre;if(!st.pre){st.d3=null;st.which='d1'}else if(st.d1&&!st.d3)st.which='d3';reset();render()});
$('ads').addEventListener('click',e=>{const b=e.target.closest('.ad');if(!b)return;const id=b.dataset.id;st.ad.has(id)?st.ad.delete(id):st.ad.add(id);reset();render()});
$('xm').addEventListener('click',()=>{st.xd=Math.max(0,st.xd-1);reset();render()});
$('xp').addEventListener('click',()=>{st.xd=Math.min(4,st.xd+1);reset();render()});
$('f').addEventListener('input',()=>{reset();render()});
$('f').addEventListener('submit',e=>e.preventDefault());

/* sending: posts JSON to the Apps Script web app; success is shown only when it answers ok */
async function post(payload){if(!C.endpoint)return'offline';
  try{const r=await fetch(C.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});const j=await r.json();return j&&j.ok?'sent':'fail'}catch(e){return'fail'}}
$('req').addEventListener('click',async()=>{const r=check(),em=$('em').value.trim(),nm=$('nm').value.trim();
  if(!r.ok){render();const t=st.d1?$('pc'):$('cal').querySelector('[tabindex="0"]');if(t)t.focus();return}
  if(!/^\S+@\S+\.\S+$/.test(em)){$('msg').className='msg warn';$('msg').textContent='Add your email so we can confirm your date.';$('em').focus();return}
  if($('co').value){st.status='sent';st.sentTo=em;render();return}
  st.status='sending';render();
  const res=await post({type:'booking',package:st.two?'The Double Take':'The Single Take',cameras:st.two?2:1,secondEvent:st.pre,
    addons:ADS.filter(a=>st.ad.has(a.id)).map(a=>a.n),extraDays:st.xd,weddingDate:iso(st.d1),secondDate:st.d3?iso(st.d3):'',
    kitArrives:iso(r.pick),shipBack:iso(r.ret),postal:$('pc').value.trim().toUpperCase(),company:$('co').value,name:nm,email:em,marketing:$('mk').checked,total:total(),page:location.href.slice(0,200)});
  st.status=res;st.sentTo=em;render();
  track(res==='sent'?'request_submitted':'request_failed',{package:st.two?'double':'single',total:total(),second_event:st.pre,addons:st.ad.size,extra_days:st.xd})});

/* reminder sign-up (CASL: express consent box must be ticked) */
$('remf').addEventListener('submit',async e=>{e.preventDefault();const em=$('rem').value.trim(),out=$('rmsg');
  if(!/^\S+@\S+\.\S+$/.test(em)){out.textContent='Add your email first.';$('rem').focus();return}
  if(!$('remc').checked){out.textContent='Tick the box so we’re allowed to email you.';$('remc').focus();return}
  $('remb').disabled=true;out.textContent='Sending…';
  const res=await post({type:'reminder',email:em,consent:true,page:location.href.slice(0,200)});
  $('remb').disabled=false;
  out.textContent=res==='sent'?'Done. We’ll send one reminder, and you can unsubscribe any time.':res==='offline'?'This preview isn’t connected, so nothing was sent.':'Sorry, that didn’t go through. Email contact@handheldvows.com instead.';
  if(res==='sent'){track('reminder_signup');$('remf').reset()}});

async function loadAvail(){if(!C.endpoint)return;
  try{const r=await fetch(C.endpoint+'?action=availability');const j=await r.json();
    if(j&&j.ok){AV.live=true;AV.inv=+j.inventory||0;AV.used=j.used||{}}else AV.err=true}catch(e){AV.err=true}
  render()}
render();loadAvail();
}
