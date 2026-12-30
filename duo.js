'use strict';
// ---------- 两个人慢慢玩的：藏东西、让猫跑腿、猜拳、头像会变、合画一幅。都不用同时在线 ----------
// set/hid-a|b 谁藏的 {k,i,x,y,t,got}；set/run-a|b 送给谁的 {i,by,t,got}；set/fist 猜拳；set/pic 正在画的，set/pics 画好的
const okPt=v=>Number.isFinite(v)&&v>=0&&v<=100;
const hidOf=w=>{const x=S.set['hid-'+w];return x&&okI(x.i)&&TP[x.k]&&okPt(x.x)&&okPt(x.y)?x:null},hidNow=w=>{const x=hidOf(w);return x&&!x.got?x:null};
const runOf=w=>{const x=S.set['run-'+w];return x&&okI(x.i)?x:null},runNow=()=>{const x=runOf(me);return x&&!x.got?x:null};
const DSEEN='our-home-duo',dSeen=k=>(ls.get(DSEEN)||{})[k]||0,dMark=(k,t)=>{if(dSeen(k)<t)ls.set(DSEEN,{...(ls.get(DSEEN)||{}),[k]:t})};
const outT=['hid-a','hid-b','run-a','run-b'],awayToys=()=>outT.map(k=>S.set[k]).filter(x=>x&&!x.got&&okI(x.i)).map(x=>x.i);
const inBag=i=>{const L=bagL();if(!L.includes(i))S.set.bag={L:[...L,i]}};
// 手里拿着的时候：藏在手停的地方，或者让猫送给对方
const duoBtns=(l,i,at,end)=>{const b=document.createElement('div');b.className='wb';b.innerHTML=`<button data-w="hide">藏起来</button><button data-w="send">给${h(N[other()])}</button>`;l.append(b);b.onclick=async e=>{const v=e.target.dataset.w;if(!v)return;const k=view,p=at();delete S.set.toy;S.set.bag={L:bagL().filter(x=>x!==i)};
if(v==='hide'){const old=hidNow(me);if(old&&old.i!==i)inBag(old.i);S.set['hid-'+me]={k,i,x:Math.round(Math.max(6,Math.min(94,p.x))),y:Math.round(Math.max(26,Math.min(96,p.y+4))),t:Date.now()};const ch=save();end();await wt(560);if(view===k)render();toast('藏好了',()=>revert(ch))}
else{const o=other(),old=runOf(o);if(old&&!old.got&&old.i!==i)inBag(old.i);S.set['run-'+o]={i,by:me,t:Date.now()};const ch=save();end();await wt(600);const c=view===k&&catIn(),s=stg();if(c&&s&&!calm()){busyCat(c);held(c,i);c.classList.add('walk');await go2(c,[{transform:'translate(-50%,-100%)'},{transform:`translate(-50%,-100%) translateX(${-s.clientWidth*.85}px)`}],1300,'ease-in');if(view===k){catRun={k:catAwayFrom(k),t:catHour()};render()}}toast(`${N.p}送去了`,()=>revert(ch))}}};
const catAwayFrom=k=>k==='living'?'kitchen':'living';
// 藏着的东西只露出一点，隔几秒动一下
const hidEl=k=>['a','b'].map(w=>{const x=hidNow(w);return x&&x.k===k?`<button class="hid ${w===me?'mine':''}" data-a="hid" data-v="${w}" aria-label="${w===me?'自己藏的'+TOYS[x.i][1]:'露出来一点的东西'}" style="left:${x.x}%;top:${x.y}%"><span>${toyIn(x.i)}</span></button>`:''}).join('');
const hidSniff=async()=>{const x=hidNow(other()),k=view;if(!x||k==='home'||!TP[k])return;if(!hidSniff.k||hidSniff.k!==k){hidSniff.k=k;await wt(2400);if(view!==k||$('dlg').open||playing)return;const b=catIn();if(b&&!b.dataset.off)murmur(b,pickNew('sniff',x.k===k?['就在这屋','我闻到了','往那边看看']:['不在这屋','这儿没有','去别的屋看看']))}};
// ---------- 对方送来的：猫从今天页底下叼着走过来，放下 ----------
let runB=false;const runGone=()=>document.querySelectorAll('.runc').forEach(e=>e.remove());
const runIn=async()=>{const x=runNow();if(!x||runB||document.querySelector('.runc'))return;runB=true;try{const e=document.createElement('div');e.className='runc';e.innerHTML=`<span class="rcat walk"><i class="cs"></i></span><button data-a="runget" aria-label="${h(N[x.by])}送来的${TOYS[x.i][1]}" hidden>${toyIn(x.i)}</button>`;document.body.append(e);const c=e.querySelector('.rcat'),g=e.querySelector('button'),W=innerWidth,cat={isConnected:true};const H_=held(c,x.i);
if(calm()){H_.remove();g.hidden=false;c.classList.remove('walk');return}
await go2(c,[{transform:`translateX(${W*.75}px)`},{transform:'none'}],2100,'linear');if(!e.isConnected)return;c.classList.remove('walk');catPose(c,10,0);await wt(240);H_.remove();g.hidden=false;g.animate([{transform:'translate(26px,-26px) rotate(-20deg)'},{transform:'translate(4px,0) rotate(8deg)',offset:.65},{transform:'none'}],{duration:420,easing:'ease-in'});await wt(380);if(!e.isConnected)return;murmur(c,`${N[x.by]}给你的`);catPose(c,0,0);for(let n=0;n<40&&e.isConnected&&!g.dataset.got;n++){await wt(1500);if(e.isConnected&&!g.dataset.got)catPose(c,n%4===2?8:0,n%4===2?1:n%2)}}finally{runB=false}};
setInterval(()=>{const ok=view==='home'&&root===0&&!document.hidden&&!$('dlg').open&&!playing&&!drop&&!writing;if(!ok)return void(document.querySelector('.runc')&&runGone());if(runNow())runIn();if(duoNote.k&&++noteN>6)dMark(duoNote.k,duoNote.t)},900);
let noteN=0;setInterval(()=>{const x=hidNow(other());if(x&&view==='home'&&root===2&&!document.hidden&&dSeen('hidn')<x.t){dMark('hidn',x.t);dots()}},1500);
// ---------- 猜拳：先出的盖着，对方出了一起翻开 ----------
const FIST=['✊','✌️','✋'],FISTN=['石头','剪刀','布'];
const fist=()=>{const f=S.set.fist;return f&&f.p&&typeof f.p==='object'?f:null},fThrew=(f,w)=>Number.isInteger(f?.p?.[w])&&f.p[w]>=0&&f.p[w]<3,fDone=f=>fThrew(f,'a')&&fThrew(f,'b');
const fWin=f=>f.p.a===f.p.b?'':(f.p.b-f.p.a+3)%3===1?'a':'b';
let fPick=false,fShow='';
const fistNote=()=>{const f=fist(),o=other();if(!f)return null;if(fDone(f))return f.by===me&&dSeen('fist')<f.t?{t:'跟你猜拳了，翻开看看',s:''}:null;return fThrew(f,o)&&!fThrew(f,me)?{t:'出好拳了，等你',s:f.bet?`输的人${f.bet}`:''}:null};
const fistDot=()=>!!fistNote();
const hands=()=>`<div class="fhs">${FIST.map((e,i)=>`<button data-a="fthrow" data-v="${i}" aria-label="${FISTN[i]}">${e}</button>`).join('')}</div>`;
const fistHtml=()=>{const f=fist(),o=other();if(!f)return fPick?`<section class="box k3 fst"><p class="fq">出哪个？${h(N[o])}看不到</p>${hands()}</section>`:'';
if(!fDone(f))return fThrew(f,me)?`<section class="box k3 fst"><div class="frow"><div><b>${FIST[f.p[me]]}</b><small>${h(N[me])}</small></div><div class="hidn"><b>❔</b><small>${h(N[o])}</small></div></div>${f.bet?`<p>输的人${h(f.bet)}</p>`:''}${btn('fback','收回来','','link')}</section>`:`<section class="box k3 fst"><p class="fq">${h(N[o])}出好了，该你了</p>${hands()}${f.bet?`<p>输的人${h(f.bet)}</p>`:''}</section>`;
const w=fWin(f),anim=dSeen('fist')<f.t&&fShow!==f.id;if(anim){fShow=f.id;setTimeout(fOpen,60)}
return`<section class="box k3 fst done ${anim?'pre':''}"><div class="frow"><div class="${w===me?'win':''}"><b data-f="${FIST[f.p[me]]}">${anim?'✊':FIST[f.p[me]]}</b><small>${h(N[me])}</small></div><div class="${w===o?'win':''} oth"><b data-f="${FIST[f.p[o]]}">${anim?'✊':FIST[f.p[o]]}</b><small>${h(N[o])}</small></div></div><p class="fsr">${w?`${w===me?'你赢了':h(N[o])+'赢了'}${f.bet?`，${h(w===me?N[o]:'你')}${h(f.bet)}`:''}`:'一样，再来'}</p>${btn(w?'fover':'fagain',w?'收起来':'再出一次','','btn alt')}</section>`};
const fOpen=async()=>{const f=fist(),e=document.querySelector('.fst.pre');if(!f||!e)return;const B=[...e.querySelectorAll('.frow b')];if(!calm()){await Promise.all(B.map((b,i)=>b.animate([{transform:'none'},{transform:`translateY(-26px) rotate(${i?14:-14}deg)`},{transform:'none'}],{duration:330,iterations:3,easing:'ease-in-out'}).finished.catch(()=>{})))}
dMark('fist',f.t);if(!e.isConnected)return;B.forEach(b=>{b.textContent=b.dataset.f;if(!calm())b.animate([{transform:'scale(.4)'},{transform:'scale(1.3)',offset:.6},{transform:'none'}],{duration:320,easing:'ease-out'})});e.classList.remove('pre');if(fWin(f)===me)puffs(e.querySelector('.win b')||e,['🎉','✨','🎉']);dots()};
// ---------- 头像跟着这个人的状态变 ----------
const DECO={
cap:'<g class="cap"><path d="M20 33C22 12 40 3 58 6c17 3 29 15 31 30l-8 3C66 24 40 22 24 38z" fill="#5a78b8"/><path d="M58 6c17 3 29 15 31 30l-7 2C78 24 70 14 58 6z" fill="#415c98"/><path d="M34 14l3 9M47 9l1 9M62 11l-3 9M74 19l-6 7" stroke="#f3e7c4" stroke-width="2.600" stroke-linecap="round"/><path d="M17 36c14-13 52-16 66 3 3 4-2 9-6 6-14-11-40-10-53 0-5 3-11-4-7-9z" fill="#fffaf0"/><circle cx="89" cy="40" r="6.500" fill="#fffaf0"/></g>',
zz:'<g class="dz" fill="#fffdf8" stroke="#5a78b8" stroke-width="1.200" font-weight="800" font-family="-apple-system,sans-serif"><text x="74" y="66" font-size="13">z</text><text x="82" y="55" font-size="17">z</text></g>',
scarf:'<g><path d="M8 83c22 10 62 10 84 0 5 5 5 12 1 17H7c-4-5-4-12 1-17z" fill="#c8384a"/><path d="M8 83c22 10 62 10 84 0l2 6c-24 10-64 10-88 0z" fill="#e2586a"/><path d="M62 88l13-2 5 15H65z" fill="#a92a3c"/><path d="M20 90l2 9M34 93l1 7M49 94v6M86 89l-2 9" stroke="#fff2" stroke-width="3"/></g>',
hat:'<g class="cap"><path d="M50 1L30 32c12 7 28 7 40 0z" fill="#f2b53c"/><path d="M43 12l17 5M37 21l30 6" stroke="#d8405e" stroke-width="4"/><circle cx="50" cy="3" r="5" fill="#d8405e"/><path d="M30 32c12 7 28 7 40 0" stroke="#fffaf0" stroke-width="4" fill="none" stroke-linecap="round"/></g>',
bub:'<g class="dbub"><circle cx="61" cy="66" r="9" fill="#cfeaffb8" stroke="#8fc3ea" stroke-width="1.400"/><path d="M56 62c1-3 3-4 5-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>'};
const decoOf=w=>{if(!DRESS())return'';const o=[],d=today(),f=festOf(dressDay());if(seasonOf(dressDay())==='winter')o.push('scarf');if(lampOut(w))o.push('cap','zz');else{if(['newyear','eve'].includes(f)||dates(d).some(x=>x.name.includes('生日')&&x.name.includes(N[w])))o.push('hat');if(S.acts.some(x=>x.k==='tired'&&x.by===w&&x.d===d))o.push('bub')}return o.length?`<svg class="deco" viewBox="0 0 100 100" aria-hidden="true">${o.map(k=>DECO[k]).join('')}</svg>`:''};
// ---------- 合画一幅：一人一笔，画好挂在阁楼 ----------
const PCOL=['#3b2f2f','#d8405e','#ef8f3a','#f2c23c','#4f9a5b','#3f86c8','#8a63c0'];
const pic1=()=>{const p=S.set.pic;return p&&Array.isArray(p.s)?p:null},picL=()=>(Array.isArray(S.set.pics?.L)?S.set.pics.L:[]).filter(p=>Array.isArray(p?.s));
const strk=s=>{const p=(Array.isArray(s?.p)?s.p:[]).map(Number).filter(Number.isFinite);if(p.length<2)return'';let d=`M${p[0]} ${p[1]}`;if(p.length<4)d+=`l.1 0`;for(let i=2;i<p.length-2;i+=2)d+=`Q${p[i]} ${p[i+1]} ${(p[i]+p[i+2])/2} ${(p[i+1]+p[i+3])/2}`;if(p.length>=4)d+=`L${p.at(-2)} ${p.at(-1)}`;return`<path d="${d}" stroke="${PCOL[s.c]||PCOL[0]}"/>`};
const picSvg=(p,c)=>`<svg class="pcv ${c||''}" viewBox="0 0 200 200" aria-hidden="true">${(p?.s||[]).slice(0,30).map(strk).join('')}</svg>`;
const picTurn=()=>{const p=pic1();return!p||!p.s.length||p.s.at(-1).by!==me};
const picNew=()=>{const p=pic1();return!!p&&p.s.length>0&&p.s.at(-1).by===other()&&dSeen('pic')<p.t};
const easel=()=>{const p=pic1()||picL()[0];return`<button class="easel ${picNew()?'dot':''}" data-a="paint" aria-label="一起画的画"><i></i><span>${p?picSvg(p):'<em>✏️</em>'}</span></button>`};
let pcol=1;
const picDlg=()=>{const p=pic1(),L=picL(),t=picTurn(),o=h(N[other()]),n=p?.s.length||0;if(p)dMark('pic',p.t);open=null;dlg(`<h2 id="dt">一人一笔</h2><div class="pbd ${t?'':'wait'}" id="pbd">${picSvg(p)}</div>${t?`<div class="pcs" role="group" aria-label="颜色">${PCOL.map((c,i)=>`<button data-a="pcol" data-v="${i}" aria-label="颜色 ${i+1}" aria-pressed="${i===pcol}" style="--c:${c}"></button>`).join('')}</div>`:`<p class="pw_t">等${o}添一笔</p>`}<div class="row two2">${!t?btn('pback','拿回这一笔','','link'):''}${n>=4?btn('phang','画好了，挂起来','','link'):''}</div>${L.length?`<div class="pgl">${L.map(q=>`<figure>${picSvg(q)}<figcaption>${dayS(q.d)}</figcaption></figure>`).join('')}</div>`:''}`);picBind()};
const picBind=()=>{const b=$('pbd');if(!b||b.classList.contains('wait'))return;const v=b.querySelector('svg');let P=null,e=null;const xy=q=>{const r=v.getBoundingClientRect();return[(q.clientX-r.left)/r.width*200,(q.clientY-r.top)/r.height*200].map(n=>Math.round(Math.max(2,Math.min(198,n))))};
for(const n of['touchstart','touchmove'])b.addEventListener(n,q=>q.stopPropagation(),{passive:true});
b.onpointerdown=q=>{if(P)return;q.preventDefault();q.stopPropagation();try{b.setPointerCapture(q.pointerId)}catch(_){}P=xy(q);e=document.createElementNS('http://www.w3.org/2000/svg','g');v.append(e)};
b.onpointermove=q=>{if(!P)return;q.stopPropagation();const[x,y]=xy(q),n=P.length;if(Math.hypot(x-P[n-2],y-P[n-1])<3)return;P.push(x,y);e.innerHTML=strk({p:P,c:pcol})};
b.onpointerup=b.onpointercancel=q=>{if(!P)return;q.stopPropagation();let p=P;P=null;if(p.length<4){e.remove();return}while(p.length>140)p=p.filter((_,i)=>i>=p.length-2||(i>>1)%2===0);const c=pic1();S.set.pic={id:c?.id||uid(),s:[...(c?.s||[]),{by:me,c:pcol,p}],t:Date.now()};save();render();setTimeout(()=>{if($('pbd')===b)picDlg()},calm()?0:420)}};
// ---------- 今天页那一行：对方刚做了什么 ----------
const duoNote=()=>{const o=other(),L=[],p=pic1(),mine=hidOf(me),its=hidNow(o),sent=runOf(o);
if(picNew())L.push([p.t,{t:'添了一笔',s:'阁楼那幅画，到你了',a:'data-a="go" data-v="attic"'}]);
if(its&&dSeen('hidn')<its.t)L.push([its.t,{t:`藏了${TOYS[its.i][1]}`,s:'看看在哪间屋',a:'data-a="tohouse"'}]);
if(mine?.got&&dSeen('hid')<mine.got&&Date.now()-mine.got<864e5)L.push([mine.got,{t:'找到了你藏的'+TOYS[mine.i][1].replace(/^一./,''),s:'',a:''},'hid']);
if(sent?.got&&sent.by===me&&dSeen('run')<sent.got&&Date.now()-sent.got<864e5)L.push([sent.got,{t:'收下了你送的'+TOYS[sent.i][1].replace(/^一./,''),s:'',a:''},'run']);
L.sort((a,b)=>b[0]-a[0]);const z=L[0];if(!z){duoNote.k='';return null}const k=z[2]||'';if(duoNote.k!==k||duoNote.t!==z[0])noteN=0;duoNote.k=k;duoNote.t=z[0];return z[1]};
// 找过还没找到的，没别的事时再提一句
const hidHint=()=>{const x=hidNow(other());return x?{t:`藏的${TOYS[x.i][1].replace(/^一./,'')}还没找到`,s:'',a:'data-a="tohouse"'}:null};
const hidDot=()=>{const x=hidNow(other());return!!x&&dSeen('hidn')<x.t};
Object.assign(A,{
async hid(b){const w=b.dataset.v,x=hidNow(w);if(!x||b.dataset.on)return;b.dataset.on=1;if(w===me)return act('拿回来了',()=>{delete S.set['hid-'+me];inBag(x.i)});
b.classList.add('found');if(!calm()){const s=stg().getBoundingClientRect();sparks(x.x,x.y,16);await go2(b,[{transform:'translate(-50%,-100%) scale(1)'},{transform:`translate(-50%,-100%) translate(${(50-x.x)/100*s.width}px,${(62-x.y)/100*s.height}px) scale(2.4) rotate(-8deg)`,offset:.35},{transform:`translate(-50%,-100%) translate(${(50-x.x)/100*s.width}px,${(62-x.y)/100*s.height}px) scale(2.2) rotate(6deg)`,offset:.8},{transform:`translate(-50%,-100%) translate(${(50-x.x)/100*s.width}px,${s.height*.6}px) scale(.6)`,opacity:0}],1700,'ease-out')}
S.set['hid-'+w]={...x,got:Date.now()};inBag(x.i);save();render();toast('找到了')},
tohouse(){setRoot(2)},
async runget(b){const x=runNow();if(!x||b.dataset.got)return;b.dataset.got=1;S.set['run-'+me]={...x,got:Date.now()};inBag(x.i);save();puffs(b,['❤️','✨']);const c=document.querySelector('.runc .rcat');if(!calm()&&c){await go2(b,[{transform:'none'},{transform:'translateY(-40px) scale(1.5)',offset:.5},{transform:'translateY(-70px) scale(.3)',opacity:0}],620);c.classList.add('walk');await go2(c,[{transform:'none'},{transform:`translateX(${-innerWidth*.6}px)`}],1300,'ease-in')}runGone();render()},
fistgo(){gBet=$('gbet')?.value.trim()??gBet;fPick=true;render();document.querySelector('.fst')?.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'})},
fthrow(b){const v=+b.dataset.v,f=fist(),o=other();if(f&&(fDone(f)||fThrew(f,me)))return;fPick=false;const n=f?{...f,p:{...f.p,[me]:v},t:Date.now()}:{id:uid(),bet:gBet,by:me,p:{[me]:v},t:Date.now()};S.set.fist=n;if(fDone(n)){const w=fWin(n);if(w&&n.bet&&!S.iou.some(x=>x.id==='f'+n.id))S.iou.unshift({id:'f'+n.id,by:w==='a'?'b':'a',to:w,text:n.bet,d:today(),done:''})}else gBet='';save();render()},
fback(){act('收回来了',()=>delete S.set.fist)},fover(){const f=fist();if(f)dMark('fist',f.t);delete S.set.fist;save();render()},
fagain(){const f=fist();if(!f)return;gBet=f.bet||'';delete S.set.fist;fPick=true;save();render()},
paint(){picDlg()},pcol(b){pcol=+b.dataset.v;document.querySelectorAll('.pcs button').forEach(e=>e.setAttribute('aria-pressed',e===b))},
pback(){const p=pic1();if(!p||p.s.at(-1)?.by!==me)return;const s=p.s.slice(0,-1);if(s.length)S.set.pic={...p,s,t:Date.now()};else delete S.set.pic;save();render();picDlg()},
phang(){const p=pic1();if(!p)return;S.set.pics={L:[{id:p.id,d:today(),s:p.s},...picL().filter(q=>q.id!==p.id)].slice(0,12)};delete S.set.pic;save();render();close();toast('挂好了')}});
