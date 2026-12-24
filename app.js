'use strict';
// ---------- 界面状态 ----------
// 三个主页：今天、回忆、我们家。其余都是从主页里展开的“房间”，关上就收回点开的地方
const ROOT=['今天','回忆','我们家'];
const TITLE={eat:'吃饭',cal:'日历',spend:'花销',care:'家里的清单',days:'我们的日子',things:'东西在哪',wishes:'一起做的事',notes:'悄悄话',tags:'标签'};
const TAB={eat:['菜谱','点餐','吃过的'],cat:['每天','余粮','健康','相册'],care:['要买的','家务','到期'],days:['纪念日','日记','体重']};
const MOOD={开心:'很开心',幸福:'觉得很幸福',平静:'心里很平静',累了:'有点累',难过:'有点难过',生气:'有点生气'},CATMOOD={开心:'很开心',粘人:'特别粘人',平静:'很安静',犯困:'一直犯困',生气:'在生气',不舒服:'好像不太舒服'},WX=['晴','多云','阴','雨','雪','大风'];
let root=0,view='home',path=[],sub={eat:0,cat:0,care:0,days:0},find='',cat='全部',undo=null,tt,open=null,more=60,day=today(),month=day.slice(0,7),tip=ls.get('our-home-tip'),slot=null,roll=0,pad={},scale=0,tapped=null,fresh=null,drop=false,tagNow='cat';
const other=()=>me==='a'?'b':'a',one=(c,id)=>S[c].find(x=>x.id===id);
const setOne=(c,id,o)=>{const x=one(c,id);if(x)Object.assign(x,o);else S[c].push({id,...o})};
const toast=(m,u)=>{const t=$('toast');undo=u;t.innerHTML=`<span>${h(m)}</span>${u?'<button data-a="undo">撤销</button>':''}`;t.style.paddingRight=u?'':'16px';t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,4500)};
const act=(msg,f,from)=>{fresh=null;f();const ch=save();render(from);toast(msg,()=>revert(ch))};

// 心情和天气：每人每天早、中、晚各记一次
const SLOT=['早上','中午','晚上'],nowSlot=()=>{const x=new Date().getHours();return x<11?0:x<17?1:2};
const felt=(d,w)=>[0,1,2].map(i=>one('mood',`${d}-${w}-${i}`)),last=(d,w,k)=>felt(d,w).reduce((p,x)=>x?.[k]||p,'');
// ---------- 小零件 ----------
const pill=()=>`<button class="sync ${st}${(ls.get(PEND)||[]).length>2?' up':''}" id="sync" data-a="cfg" aria-label="设置和同步"><i></i><span>${label()}</span></button>`;
const btn=(a,t,d='',c='mini')=>`<button class="${c}" data-a="${a}" ${d}>${t}</button>`,D_=(o)=>Object.entries(o).map(([k,v])=>`data-${k}="${h(v)}"`).join(' ');
const li=(col,x,left,small,right,name)=>`<li data-k="${col}/${h(x.id)}" class="${x.done?'done':''}">${left||''}<button class="t" data-a="edit" ${D_({c:col,id:x.id})}><span>${h(name??x.name)}</span>${small?`<small>${small}</small>`:''}</button>${right||''}</li>`;
const ck=(a,id,l,c='')=>`<button class="ck" data-a="${a}" ${D_({id,c})} aria-label="${h(l)}"><i></i></button>`;
const none=t=>`<p class="none">${t}</p>`,addb=(c,t,d='')=>btn('add',t,`data-c="${c}" ${d}`,'btn wide');
const tag=(n,lim)=>`<span class="tag ${n<=lim?'hot':''}">${when(n)}</span>`;
const thumb=x=>pics(x)[0]?img(pics(x)[0],1).replace('<img','<img class="pic"'):'';
const shots=x=>{const c=Object.keys(F).find(c=>S[c]?.includes(x));return pics(x).length?`<div class="shots">${pics(x).map((k,i)=>`<button data-a="see" ${D_({c,id:x.id,i})} aria-label="看大图">${img(k,0,'照片')}</button>`).join('')}</div>`:''};
const chips=(L,a='chip')=>`<div class="chips">${['全部',...L].map(c=>btn(a,c,`data-v="${c}" aria-pressed="${c===cat}"`,'')).join('')}</div>`;
const ul=a=>a.length?`<ul>${a.join('')}</ul>`:'';
const stepper=(a,t,next)=>`<div class="step">${btn(a,'‹','data-v="-1" aria-label="往前"','')}<b>${t}</b>${btn(a,'›',`data-v="1" aria-label="往后" ${next?'':'disabled'}`,'')}</div>`;
const money=n=>(+n||0).toLocaleString('zh-CN',{maximumFractionDigits:2});
const cook=r=>S.orders.filter(o=>o.rid===r.id&&o.done).length;
const cn=c=>diff(plus(c.last,+c.every||1));
const left=s=>Math.max(0,s.left-(+s.daily||0)*Math.max(0,-diff(s.at))),lasts=s=>+s.daily>0?Math.floor(left(s)/s.daily):null;
const kg=w=>S.weight.filter(x=>x.who===w).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.id<b.id?-1:1);
const logs=(d,k)=>S.catlog.filter(x=>x.d===d&&(!k||x.kind===k)).sort((a,b)=>a.t<b.t?1:-1);
const dates=d=>S.days.filter(x=>x.date===d||isYear(x)&&x.date<=d&&inYear(x,pd(d).getFullYear())===d);
// 体重一个月内变化超过 5% 就提醒
const swing=()=>{const L=kg('c'),b=L.at(-1);if(!b||diff(b.d)<-14)return 0;const a=L.find(x=>x.d>=plus(b.d,-31));return a&&a!==b?(b.kg-a.kg)/a.kg*100:0};
const alerts=()=>{const t=today(),A=[],w=swing();
if(new Date().getHours()>=18&&logs(plus(t,-1),'撒尿').length&&!logs(t,'撒尿').length)A.push([N.p+'今天还没有撒尿记录',0,'cat',0]);
if(Math.abs(w)>=5)A.push([`${N.p}近一个月体重${w>0?'涨':'掉'}了 ${Math.abs(w).toFixed(1)}%`,0,'cat',2]);
S.stock.forEach(s=>{const n=lasts(s);if(n!==null&&n<=7)A.push([s.name+(n<=0?'应该用完了':'快用完了'),n,'cat',1])});
S.vet.forEach(v=>{if(v.next&&diff(v.next)<=14&&!S.vet.some(x=>x.name===v.name&&x.d>v.d))A.push([N.p+v.name,diff(v.next),'cat',2])});
S.bills.forEach(b=>diff(b.due)<=7&&A.push([b.name,diff(b.due),'care',2]));S.chores.forEach(c=>cn(c)<=0&&A.push([`${c.name}（${nm(c.who)}）`,cn(c),'care',1]));
S.things.forEach(x=>x.exp&&diff(x.exp)<=14&&A.push([x.name+(diff(x.exp)<0?'过期了':'快过期'),diff(x.exp),'things']));
S.days.forEach(d=>{const n=diff(nextOf(d));if(n>=0&&n<=30)A.push([d.name,n,'days',0])});
return A.sort((a,b)=>a[1]-b[1])};
// 单条折线：点一下某个点看日期和数值
const line=L=>{if(L.length<2)return'';const W=340,H=170,v=L.map(x=>+x.kg),lo=Math.min(...v),hi=Math.max(...v),sp=hi-lo||1,t0=+pd(L[0].d),t1=+pd(L.at(-1).d)||1,X=x=>14+(t1===t0?1:(+pd(x.d)-t0)/(t1-t0))*(W-28),Y=k=>H-34-(k-lo)/sp*(H-60),pts=L.map(x=>X(x).toFixed(1)+' '+Y(+x.kg).toFixed(1)),z=L.at(-1);
return`<svg class="line" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="体重变化，从 ${v[0]} 到 ${v.at(-1)} 公斤"><path d="M14 ${H-34}H${W-14}" stroke="var(--line)"/><path d="M${pts.join('L')}" fill="none" stroke="var(--acc)" stroke-width="2.500" stroke-linejoin="round"/>${L.map((x,i)=>`<g data-a="pt" data-v="${h(full(x.d)+'，'+x.kg+' 公斤')}" style="cursor:pointer"><circle cx="${X(x).toFixed(1)}" cy="${Y(+x.kg).toFixed(1)}" r="16" fill="transparent"/><circle cx="${X(x).toFixed(1)}" cy="${Y(+x.kg).toFixed(1)}" r="${i===L.length-1||L.length<25?4.5:0}" fill="var(--acc)" stroke="var(--bg)" stroke-width="2"/></g>`).join('')}<text x="14" y="${H-12}">${md(L[0].d)}</text><text x="${W-14}" y="${H-12}" text-anchor="end">${md(z.d)}</text></svg>`};
const weights=(w,t)=>{const L=kg(w);return`<div class="row between"><h2 class="s">${h(t)}</h2>${btn('add','记体重',D_({c:'weight',who:w}))}</div>${L.length?line(L)+ul([...L].reverse().slice(0,6).map((x,i,A)=>{const p=A[i+1]||L[L.indexOf(x)-1],k=p?x.kg-p.kg:0;return li('weight',x,'',full(x.d),k?`<span class="tag">${k>0?'多了':'少了'} ${Math.abs(k).toFixed(2).replace(/0$/,'')}</span>`:'',+(+x.kg).toFixed(2)+' 公斤')})):`<p class="dim">还没有记录。</p>`}`};
const mealRow=o=>li('orders',o,ck('ate',o.id,(o.done?'取消':'吃过了')+o.name),h([o.meal,o.by&&nm(o.by)+(o.done?'记的':'点的'),o.note].filter(Boolean).join('，')),thumb(o)||(o.rid&&one('recipes',o.rid)?btn('recipe','看做法',D_({id:o.rid})):''));

// 从日子里认出猫咪的生日和到家的日子
const catFacts=()=>{const t=today(),P=S.days.filter(d=>d.date<=t&&d.name.includes(N.p)),b=P.find(d=>/生日|出生/.test(d.name)),g=P.find(d=>/到家|回家|接回/.test(d.name)),o=[];if(b){const x=pd(b.date),y=pd(t);let m=(y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth();if(y.getDate()<x.getDate())m--;o.push([m>=12?Math.floor(m/12)+' 岁':'',m%12||m<12?m%12+' 个月':''].filter(Boolean).join(' '))}if(g)o.push(`来我们家第 ${1-diff(g.date)} 天`);return o.join(' · ')};
// 数的是哪个日子：自己选过的优先，不然从相识、在一起、领证里挑最早的
const MET=/相识|认识|在一起|恋爱/,since=()=>{const L=S.days.filter(d=>d.date<=today()).sort((a,b)=>a.date<b.date?-1:1);return L.find(d=>d.id===S.set.t)||L.find(d=>MET.test(d.name))||L.find(d=>/领证|结婚|婚礼/.test(d.name))};
const cheer=x=>{const y=pd(today()).getFullYear()-pd(x.date).getFullYear();return'今天是'+x.name+(!isYear(x)||y<1?'':/生日/.test(x.name)?`，${y} 岁啦`:` ${y} 周年`)};
const older=n=>n>more?btn('more','看更早的','','btn alt wide'):'';

const dayNo=d=>Math.round((Date.UTC(...d.split('-').map((x,i)=>i===1?x-1:+x)))/864e5);
const dishOf=d=>{const L=S.recipes.filter(r=>r.cat!=='甜点'&&!S.orders.some(o=>o.rid===r.id&&o.done&&diff(o.d)>-4));return L.length?L[(dayNo(d)*7+roll)%L.length]:null};
// ---------- 动画：全软件只有这一套 ----------
// 展开：从点的地方长出来，关上收回原处；走到一半反悔，就从那一刻往回走。
const EASE='cubic-bezier(.22,.9,.24,1)',calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,DUR=()=>calm()?1:420;
const selOf=b=>['a','v','s','c','id'].filter(k=>b.dataset[k]!==undefined).map(k=>`[data-${k}="${CSS.escape(b.dataset[k])}"]`).join('');
const scope=()=>view!=='home'?$('room'):drop?$('drop'):$('p'+root);
const spot=o=>{if(!o)return null;const e=o.el.isConnected?o.el:[...document.querySelectorAll('#pages .page:not(.l):not(.r) '+o.sel+',#room '+o.sel+',#drop '+o.sel+',#dock '+o.sel)][0],r=e?.getBoundingClientRect();return r&&r.width?{e,r}:null};
const OPEN='inset(0px 0px 0px 0px round 28px)';
const path0=(p,s,wide)=>{const w=p.offsetWidth,H=p.offsetHeight,x=p.offsetLeft,y=p.offsetTop;if(wide&&s){const k=s.r.width/w;return[{transform:`translate(${s.r.left-x}px,${s.r.top-y}px) scale(${k})`,clipPath:`inset(0px 0px ${Math.max(0,H-s.r.height/k)}px 0px round ${22/k}px)`},{transform:'translate(0px,0px) scale(1)',clipPath:OPEN}]}
const r=s?.r||{left:x+w/2-30,right:x+w/2+30,top:y+H-40,bottom:y+H},c=(v,m)=>Math.max(-1200,Math.min(v,m)),f=`inset(${c(r.top-y,H-10)}px ${c(x+w-r.right,w-10)}px ${c(y+H-r.bottom,H-10)}px ${c(r.left-x,w-10)}px round 20px)`;return[{clipPath:f,opacity:0},{opacity:1,offset:.22},{clipPath:OPEN,opacity:1}]};
const layer=(p,shade)=>({p,shade,A:[],on:false,closing:false,
// back 时从眼前这一刻的样子开始，慢慢落回原处
go(back){const s=spot(this.org),wide=!shade&&s&&s.r.width>innerWidth*.6,o={duration:DUR(),easing:EASE,fill:'both'},b=p.querySelector('.body'),now=e=>{const c=getComputedStyle(e);return{transform:c.transform,clipPath:c.clipPath,opacity:c.opacity}},K=path0(p,s,wide),end=K.at(-1);
if(wide&&!this.g){const g=s.e.cloneNode(true),w=s.e.offsetWidth;['a','v','s','c','id','k'].forEach(k=>delete g.dataset[k]);g.inert=true;g.className+=' ghost';g.style.cssText=`width:${w}px;opacity:0;transform:scale(${p.offsetWidth/w})`;p.append(g);this.g=g}
const L=[[p,K,back&&{...now(p),...(this.A.length?{}:end)}]];if(b)L.push([b,[{opacity:0},{opacity:1}],back&&{opacity:now(b).opacity}]);if(shade)L.push([shade,[{opacity:0},{opacity:1}],back&&{opacity:now(shade).opacity}]);if(this.g)L.push([this.g,[{opacity:1},{opacity:0,offset:.6},{opacity:0}],back&&{opacity:now(this.g).opacity}]);
this.A.forEach(a=>a.cancel());return this.A=L.map(([e,k,cur])=>e.animate(back?[cur,...(e===p&&!wide?[{opacity:1,offset:.35}]:[]),k[0]]:k,o))},
clear(){this.A.forEach(a=>a.cancel());this.A=[];this.g?.remove();this.g=null;p.style.pointerEvents=''},
show(org){this.clear();this.org=org;this.on=true;this.closing=false;if(shade)shade.hidden=false;const A=this.go();A[0].finished.then(()=>{if(this.A===A&&!this.closing)this.clear()},()=>{})},
hide(then){if(!this.on||this.closing)return;this.closing=true;p.style.pointerEvents='none';const A=this.go(true);A[0].finished.then(()=>{if(this.A!==A)return;this.on=this.closing=false;then();this.clear();if(shade)shade.hidden=true},()=>{})}});
// 列表：旧的让位，新的从手指点过的地方落进来
const live=new Map();
const flow=(box,change,from)=>{const old=new Map([...box.querySelectorAll('[data-k]')].map(e=>[e.dataset.k,e.getBoundingClientRect()]));change();for(const a of live.values())a.cancel();live.clear();if(!old.size&&!from)return;const H=innerHeight;
for(const e of box.querySelectorAll('[data-k]')){const b=e.getBoundingClientRect();if(b.bottom<-H||b.top>2*H)continue;const o=old.get(e.dataset.k),me=e.classList.contains('me');let dx=0,dy=0,op=1;if(o){dy=o.top-b.top;dx=me?o.right-b.right:o.left-b.left}else if(from){dx=me?Math.min(0,from.right-b.right):Math.max(0,from.left-b.left);dy=from.top-b.top;op=.35}else{dy=14;op=0}
if(Math.abs(dx)+Math.abs(dy)<1&&op===1)continue;live.set(e.dataset.k,e.animate([{transform:`translate(${dx}px,${dy}px)`,opacity:op},{opacity:1,offset:.45},{transform:'none',opacity:1}],{duration:DUR(),easing:EASE}))}};

// ---------- 说话的方式 ----------
const CNN=['零','一','两','三','四','五','六','七','八','九','十'],cnn=n=>CNN[n]||n;
const soonSay=(name,n)=>{const x=/[日节天]$|周年$|生日/.test(name)?name:name+'的日子';return n===0?'今天就是'+x:n===1?'明天就是'+x:`再过${n>10?` ${n} `:cnn(n)}天，就是${x}`};
const ago=y=>y===1?'去年':y===2?'前年':y+' 年前';
const hello=()=>{const x=new Date().getHours();return x<5?'还没睡呀':x<11?'早上好':x<14?'中午好':x<18?'下午好':'晚上好'};
// 首页的提醒，最多说三件
const whisper=home=>{const t=today(),o=[],pm=months(t.slice(0,7)+'-01',-1).slice(0,7),nw=S.notes.filter(n=>n.by!==me&&!n.read).length;if(nw)o.push([`${N[other()]}给你留了${nw>1?` ${nw} 张`:'一张'}纸条`,'notes','']);
dates(t).forEach(x=>o.push([cheer(x),'days',0]));if(+t.slice(8)<=7&&mCount()[pm])o.push([`${+pm.slice(5)}月的那一页拼好了`,'mpage','']);for(const[w,n,v,s]of alerts()){if(v==='days'){if(n>0&&n<=7)o.push([soonSay(w,n),v,0]);continue}if(v==='care'&&s===1){o.push(['该做家务了：'+w,v,s]);continue}if(v==='cat'&&s!==1){o.push([w+(n>0?`，再过${cnn(n)}天就到了`:n<0?`，过了 ${-n} 天了`:''),v,s]);continue}if(v==='cat'){o.push([w,v,s]);continue}o.push([w+(v==='things'?'':n<0?`，过了 ${-n} 天了`:n===0?'，今天到期':`，还有${cnn(n)}天到期`),v,s??''])}return o.filter(x=>['notes','days','mpage'].includes(x[1])===home)};
const CATDO={撒尿:'尿尿了',便便:'便便了',罐罐:'吃了一个罐罐',猫粮:'吃了猫粮',零食:'吃了零食',喝水:'喝水了',呕吐:'吐了',吃药:'吃药了'};
const clockOf=x=>/^\d\d?:\d\d$/.test(x.t||'')?x.t.padStart(5,'0'):born(x.id)&&x.id[0]!=='0'&&!/^\d{4}-/.test(x.id)?(d=>p2(d.getHours())+':'+p2(d.getMinutes()))(new Date(parseInt(x.id.slice(0,8),36))):'';
// 某一天两个人记下的所有事，按时间排成一条
const feedOf=d=>{const L=[],add=(c,x,w,b,s,o={})=>L.push({c,id:x.id,k:c+'/'+x.id,w,t:o.t??clockOf(x),b,s:s||'',ph:pics(x)[0],go:o.go||'edit'}),c1=(L2,x)=>[...L2].reverse().indexOf(x)+1;
S.catlog.filter(x=>x.d===d).forEach(x=>add('catlog',x,x.by,N.p+(x.n>1&&x.kind==='罐罐'?`吃了${cnn(x.n)}个罐罐`:(CATDO[x.kind]||x.kind)+(x.n>1?`，${cnn(x.n)}次`:'')),x.note||(n=>n>1?`这天第 ${n} 次`.replace('这天',d===today()?'今天':'这天'):'')(c1(logs(d,x.kind),x))));
const own=x=>!(x.from&&one('diary',x.from));S.spend.filter(x=>x.d===d&&own(x)).forEach(x=>add('spend',x,x.by||x.who,`${x.note||lab(x.cat)}，${money(x.amt)} 元`,x.who!==(x.by||x.who)?nm(x.who)+'付的':x.note?lab(x.cat):''));
S.orders.filter(x=>x.d===d).forEach(x=>add('orders',x,x.by,x.done?`${x.meal}吃了${x.name}`:`${x.meal}想吃${x.name}`,x.note||(x.done?'':'等着开饭')));
['a','b'].forEach(w=>felt(d,w).forEach((x,i)=>{if(x?.v||x?.wx||x?.say)add('mood',x,w,x.say||(x.v?MOOD[x.v]||x.v:'外面'+wxSay(x.wx)),(x.v||x.say)&&x.wx?SLOT[i]+'，外面'+wxSay(x.wx):SLOT[i],{t:x.t||['09:00','14:00','20:00'][i],go:w===me?'feel':'noop'})}));
{const x=one('catmood',d);if(x?.v)add('catmood',x,x.by||me,N.p+(CATMOOD[x.v]||x.v),'',{t:x.t||'12:00',go:'feelcat'})}
S.notes.filter(x=>x.d===d).forEach(x=>add('notes',x,x.by,x.by===me?`给${N[other()]}留了一张纸条`:'给你留了一张纸条',x.by===me?(x.read?'看过了':'还没看'):x.read?'':'点开看看',{go:'tonotes'}));
S.diary.filter(x=>x.d===d&&!x.old&&!hid(x)).forEach(x=>add('diary',x,x.by,x.text,''));
S.catphoto.filter(x=>x.d===d&&!hid(x)).forEach(x=>add('catphoto',x,x.by,x.note||N.p+'的照片','',{go:'see'}));
S.weight.filter(x=>x.d===d&&own(x)).forEach(x=>{const K=kg(x.who),p=K[K.indexOf(x)-1],k=p?x.kg-p.kg:0;add('weight',x,x.who==='c'?x.by||me:x.who,(x.who==='c'?N.p+' ':'体重 ')+ +(+x.kg).toFixed(2)+' 公斤',p?Math.abs(k)<.05?'和上次一样，稳稳的':`比上次${k>0?'重':'轻'}了 ${Math.abs(k).toFixed(1)} 公斤`:'')});
S.vet.filter(x=>x.d===d).forEach(x=>add('vet',x,x.by||me,N.p+x.name,x.note));
S.wishes.filter(x=>x.done&&x.on===d).forEach(x=>add('wishes',x,x.by||me,'一起做到了：'+x.name,'',{t:'23:59'}));
if(d===today())for(const w of['a','b']){const B=S.shop.filter(x=>x.by===w&&!x.done&&x.id[0]!=='0'&&ymd(new Date(parseInt(x.id.slice(0,8),36)))===d);if(B.length)L.push({c:'shop',id:w,k:'shop/'+w,w,t:clockOf(B[0]),b:'要买'+[...B].reverse().map(x=>x.name).join('、'),s:'',go:'toshop'})}
return L.sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:a.id<b.id?-1:1)};
const wxSay=w=>({晴:'是晴天',多云:'多云',阴:'阴天',雨:'在下雨',雪:'在下雪',大风:'风很大'})[w]||w;
const talk=(d,ok)=>{let pw='';const L=ok?feedOf(d).filter(ok):feedOf(d);return`<div class="talk">${L.map(x=>{const mine=x.w===me||x.w==='ab',who=!mine&&pw!==x.w?`<span class="who">${h(nm(x.w)||'TA')}</span>`:'';pw=x.w;return`<div class="it ${mine?'me':''}" data-k="${h(x.k)}">${who}<button class="bub ${x.ph?'ph':''}" data-a="${x.go}" ${D_({c:x.c,id:x.id})}>${x.ph?img(x.ph,x.c!=='catphoto','照片'):''}${x.b?`<b>${h(x.b)}</b>`:''}${x.s||x.c!=='mood'?`<small>${h([x.s,x.c==='mood'?'':x.t].filter(Boolean).join('，'))}</small>`:''}</button>${x.c==='diary'?taped(one('diary',x.id)):''}</div>`}).join('')}</div>`};
// ---------- 标签 ----------
// 写的话原样存进 diary 的 text，一个字都不动；标签只是贴在旁边的记号，花销和体重另存一条带 from 的记录
const TAG0=[['cat',''],['food','吃的'],['mood','心情'],['wx','天气'],['spend','花销'],['kg','体重'],['buy','要买']];
const myTags=()=>Array.isArray(S.set.tg)?S.set.tg.filter(t=>t&&typeof t.k==='string'&&typeof t.n==='string'):[];
const tagName=k=>k==='cat'?N.p:myTags().find(t=>t.k===k)?.n||TAG0.find(t=>t[0]===k)?.[1]||'';
const allTags=()=>[...TAG0.map(t=>t[0]),...myTags().map(t=>t.k).filter(k=>!TAG0.some(t=>t[0]===k))];
const tagsOf=x=>(Array.isArray(x.tags)?x.tags:[]).filter(k=>tagName(k));
const linked=(c,id)=>S[c].find(y=>y.from===id);
const tagText=(x,k)=>{const y=k==='spend'?linked('spend',x.id):k==='kg'?linked('weight',x.id):null;return tagName(k)+(y?k==='spend'?` ${money(y.amt)} 元`:` ${y.who==='c'?N.p+' ':y.who===x.by?'':nm(y.who)+' '}${+(+y.kg).toFixed(2)} 公斤`:'')};
// 贴标签的状态：say 是首页输入框，form 是修改时的面板
const TG={say:null,form:null},newTG=x=>{const a=x&&linked('spend',x.id),w=x&&linked('weight',x.id);return{on:x?tagsOf(x):[],amt:a?String(a.amt):'',cat:a?.cat||'',kg:w?String(w.kg):'',who:w?.who||''}};
const textIn=w=>(w==='say'?$('q'):$('f-text'))?.value||'';
// 话里正好有明确的数字时先填上，小两口看过再发，不会自己记
const numIn=(t,k)=>{const m=k==='kg'?/(\d+(?:\.\d+)?)\s*(公斤|千克|kg|斤)/i.exec(t):/(\d+(?:\.\d+)?)\s*(?:元|块)/.exec(t);if(m)return k==='kg'&&m[2]==='斤'?String(m[1]/2):m[1];const a=t.match(/\d+(\.\d+)?/g)||[];return a.length===1&&!/\d\s*(点|号|月|日|岁|个|次|天|分|小时|:|：)/.test(t)?a[0]:''};
const tagRow=w=>{const g=TG[w];return`<div class="tagline">${allTags().map(k=>`<button type="button" class="chip ${g.on.includes(k)?'on':''}" data-a="tagon" data-w="${w}" data-v="${h(k)}" aria-pressed="${g.on.includes(k)}">${h(tagName(k))}</button>`).join('')}<button type="button" class="chip more" data-a="newtag" data-w="${w}" aria-label="加一个标签">＋</button></div>${g.on.includes('spend')?`<div class="numline"><label>${h(tagName('spend'))}<input id="${w}-amt" data-w="${w}" data-n="amt" inputmode="decimal" placeholder="多少" value="${h(g.amt)}" autocomplete="off">元</label><div class="tagline sm">${byUse(F.spend[1][1][2].split('|'),S.spend.slice(0,200).map(x=>x.cat)).map(c=>`<button type="button" class="chip ${g.cat===c?'on':''}" data-a="tagcat" data-w="${w}" data-v="${c}">${h(lab(c))}</button>`).join('')}</div></div>`:''}${g.on.includes('kg')?`<div class="numline"><label>${h(tagName('kg'))}<input id="${w}-kg" data-w="${w}" data-n="kg" inputmode="decimal" placeholder="多少" value="${h(g.kg)}" autocomplete="off">公斤</label><div class="toggle">${[me,other(),'c'].map(x=>`<button type="button" data-a="tagwho" data-w="${w}" data-v="${x}" aria-pressed="${g.who===x}">${h(x==='c'?N.p:nm(x))}</button>`).join('')}</div></div>`:''}<p class="hot tagerr" id="${w}-err" role="alert"></p>`};
const tagPaint=w=>{const e=$(w+'-tags');if(!e)return;const x=e.querySelector('.tagline')?.scrollLeft||0;e.innerHTML=tagRow(w);e.querySelector('.tagline').scrollLeft=x};
const tagBad=w=>{const g=TG[w],n=v=>/^\d+(\.\d+)?$/.test(v)&&+v>0&&+v<1e8;const m=g.on.includes('spend')&&!n(g.amt)?['amt','花了多少？填个数，或者把标签点掉。']:g.on.includes('kg')&&(!n(g.kg)||+g.kg>400)?['kg','多少公斤？填个数，或者把标签点掉。']:null;if(!m)return false;$(w+'-err').textContent=m[1];$(w+'-'+m[0]).focus();return true};
const tagSave=(x,g)=>{x.tags=[...g.on];for(const[k,c,o]of[['spend','spend',()=>({amt:+g.amt,cat:g.cat||'其他',note:x.text.replace(/\s+/g,' ').trim().slice(0,40)})],['kg','weight',()=>({kg:+g.kg,who:g.who||me})]]){const y=linked(c,x.id);if(!g.on.includes(k)){if(y)S[c]=S[c].filter(z=>z!==y)}else if(y)Object.assign(y,o(),{d:x.d});else S[c].unshift({id:uid(),done:false,by:x.by||me,who:me,t:x.t||'',d:x.d,from:x.id,...o()})}};
const sayBar=()=>`<form id="say"><div id="say-tags"></div><div class="saybox"><button type="button" class="plus" data-a="moretap" aria-label="记别的">${PLUS}</button><textarea id="q" rows="1" aria-label="写一句今天的事" placeholder="写点什么" maxlength="5000"></textarea><button class="send" aria-label="记下"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5"/></svg></button></div></form>`;
const taped=x=>{const L=tagsOf(x),f=view==='home'&&!drop&&fresh===x.id&&!L.length;return L.length||f?`<div class="tgs">${L.map(k=>`<button data-a="seetag" data-v="${h(k)}">${h(tagText(x,k))}</button>`).join('')}${f?`<button data-a="edit" data-c="diary" data-id="${h(x.id)}">贴个标签</button>`:''}</div>`:''};
const TAPS=()=>[...['cat','spend','mood','food','buy'].map(k=>[k,tagName(k)]),['else','别的']];
const tapBar=()=>`<div class="taps">${TAPS().map(([k,n])=>`<button data-a="tap" data-v="${k}">${h(n)}</button>`).join('')}</div>`;
// 常用的排前面
const oft=(L,n)=>{const c=new Map();L.forEach(x=>x&&c.set(x,(c.get(x)||0)+1));return[...c].sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0])},byUse=(base,used)=>{const c=used.reduce((o,x)=>(o[x]=(o[x]||0)+1,o),{});return[...base].sort((a,b)=>(c[b]||0)-(c[a]||0))};
const opt=(a,v,t,on)=>`<button class="chip ${on?'on':''}" data-a="${a}" data-v="${h(v)}" aria-pressed="${!!on}">${h(t)}</button>`;
const mealNow=()=>{const x=new Date().getHours();return x<10?'早饭':x<15?'午饭':x>=17&&x<21?'晚饭':'点心夜宵'};
const dayWord=()=>day===today()?'今天':md(day);
const QUICK={
cat(){const K=['罐罐','撒尿','便便','猫粮','零食','喝水','呕吐','吃药'];return`<h2 id="dt">${h(N.p)}怎么啦？</h2><div class="opts">${byUse(K,S.catlog.slice(0,200).map(x=>x.kind)).map(k=>opt('log',k,({罐罐:'吃了罐罐',撒尿:'尿尿了',便便:'便便了',猫粮:'吃了猫粮',零食:'吃了零食',喝水:'喝水了',呕吐:'吐了',吃药:'吃药了'})[k])).join('')}</div><p class="lab">${dayWord()}心情</p><div class="opts">${Object.keys(CATMOOD).map(k=>opt('catmood',k,k,one('catmood',day)?.v===k)).join('')}</div><p class="lab">顺便称一下</p>${scale?`<div class="stepper"><button data-a="kg" data-v="-0.1" aria-label="轻一点">−</button><span class="amt"><span id="kgv">${scale.toFixed(1)}</span><small>公斤</small></span><button data-a="kg" data-v="0.1" aria-label="重一点">＋</button></div><button class="btn" data-a="kgok">就是这么重</button>`:btn('add','记第一次体重',D_({c:'weight',who:'c'}),'btn alt')}${btn('add','放一张照片','data-c="catphoto"','btn alt')}`},
spend(){const R=[],seen_=new Set();for(const x of S.spend.slice(0,80)){const k=[x.cat,x.amt,x.note].join('|');if(seen_.has(k))continue;seen_.add(k);R.push([x,S.spend.filter(y=>y.cat===x.cat&&y.amt===x.amt&&(y.note||'')===(x.note||'')).length])}R.sort((a,b)=>b[1]-a[1]);const C_=F.spend[1][1][2].split('|');
return`<h2 id="dt">花了多少？</h2>${R.length?`<div class="opts">${R.slice(0,3).map(([x])=>`<button class="chip" data-a="again" data-id="${h(x.id)}">${h((x.note||lab(x.cat)).slice(0,8))} ${money(x.amt)}</button>`).join('')}</div>`:''}<div class="between row"><p class="amt"><span id="am">${pad.s||0}</span><small>元</small></p><div class="toggle">${[me,other(),'ab'].map(w=>btn('payer',h(w==='ab'?'一起':nm(w)),`data-v="${w}" aria-pressed="${pad.who===w}"`,'')).join('')}</div></div><div class="keys">${[1,2,3,4,5,6,7,8,9,'.',0,'⌫'].map(k=>`<button data-a="key" data-v="${k}" ${k==='⌫'?'aria-label="删一位"':''}>${k}</button>`).join('')}</div><p class="lab" id="khint">${pad.s>0?'点一个分类就记好':'先按金额，再点分类就记好'}</p><div class="opts kinds">${byUse(C_,S.spend.slice(0,200).map(x=>x.cat)).map(k=>opt('pay',k,lab(k))).join('')}</div>`},
mood(){const i=slot??nowSlot(),m=felt(day,me)[i];return`<h2 id="dt">${day===today()&&i===nowSlot()?'这会儿':dayWord()+SLOT[i]}感觉怎么样？</h2><div class="opts">${Object.keys(MOOD).map(k=>opt('mood',k,k,m?.v===k)).join('')}</div><p class="lab">外面天气</p><div class="opts">${WX.map(k=>opt('sky',k,k,m?.wx===k)).join('')}</div><p class="lab">记在什么时候</p><div class="toggle full">${SLOT.map((s,k)=>btn('slot',s,`data-v="${k}" aria-pressed="${k===i}"`,'')).join('')}</div>${m?.say?`<p class="dim">你写的是“${h(m.say)}”</p>${btn('del','不要这条了',D_({c:'mood',id:m.id}),'link')}`:''}`},
food(){const wait_=S.orders.filter(o=>o.d===day&&!o.done),L=[...new Set([...oft(S.orders.filter(o=>o.done).slice(0,120).map(o=>o.name),6),...S.recipes.filter(r=>r.cat!=='甜点').slice(-6).map(r=>r.name)])].slice(0,8);return`<h2 id="dt">${day===today()?'':md(day)}吃了什么好吃的？</h2><div class="toggle full">${F.orders[1][2][2].split('|').map(m=>btn('meal',m,`data-v="${m}" aria-pressed="${pad.meal===m}"`,'')).join('')}</div>${wait_.length?`<p class="lab">点好的，吃过了就点一下</p><div class="opts">${wait_.map(o=>`<button class="chip" data-a="ate" data-id="${h(o.id)}">${h(o.name)}</button>`).join('')}</div>`:''}<p class="lab">点一样就记好</p><div class="opts">${L.map(n=>opt('dish',n,n)).join('')}${opt('dish','外卖','外卖')}</div><div class="row">${btn('writefood','自己写','','btn alt')}${btn('go','翻菜谱','data-v="eat" data-s="0"','btn alt')}</div>`},
buy(){const have=new Set(S.shop.filter(x=>!x.done).map(x=>x.name)),L=[...new Set([...S.stock.filter(x=>(lasts(x)??99)<=7).map(x=>x.name),...oft(S.shop.filter(x=>x.done).map(x=>x.name),8),'鸡蛋','牛奶','纸巾','水果','青菜','酱油','猫砂','垃圾袋'])].filter(n=>!have.has(n)).slice(0,10);return`<h2 id="dt">家里缺什么？</h2><div class="opts">${L.map(n=>opt('want',n,n)).join('')}</div><form class="row in" id="quick"><input id="qi" aria-label="别的东西" placeholder="别的，写在这里" autocomplete="off" enterkeyhint="done" required maxlength="40"><button class="btn">加上</button></form>`},
else(){return`<h2 id="dt">还想记点什么？</h2><div class="picks">${[['notes','给'+h(N[other()])+'留张纸条'],['diary','写写'+dayWord()],['catphoto','放一张'+h(N.p)+'的照片'],['weight','我的体重','data-who="'+me+'"'],['days','加一个纪念日'],['wishes','想一起做的事'],['bills','要按时办的事'],['things','东西放在哪了']].map(([c,t,d])=>`<button data-a="add" data-c="${c}" ${d||''}>${t}</button>`).join('')}</div>`}};
// 首页图片露出哪一块：左右、上下（百分比）和放大倍数
const cropOf=t=>{const[a,b,z]=String(t||'').split(' ').map(Number),k=(v,lo,hi,d)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d;return[k(a,0,100,50),k(b,0,100,30),k(z,1,4,1)]};
const cropCss=([x,y,z])=>`object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;transform:scale(${z})`;
const framed=k=>img(k,0,'首页图片').replace('<img','<img draggable="false" style="'+cropCss(cropOf(S.set.hp))+'"');
// 月历：红点是纪念日，小横线是那天记过东西
const lunText=d=>{const f=fest(d)[0],t=lunar(d).t;return f&&f.length<=3?f:t.endsWith('初一')?t.slice(0,-2):t.slice(-2)};
const calGrid=()=>{const t=today(),f=pd(month+'-01'),n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate(),lead=(f.getDay()+6)%7,z=(7-(lead+n)%7)%7,has=new Set(['spend','orders','diary','catlog','catphoto','mood','notes','weight'].flatMap(c=>S[c].map(x=>x.d)));
const TH=new Map(album().filter(y=>!y.x.dp).map(y=>[y.d,pics(y.x)[0]]).reverse());const cell=c=>{const r=rest(c,me),mk=HOL[c]||MAKEUP.includes(c)||one('work',c+'-'+me);return`<button data-a="day" data-v="${c}" class="${r?'off':''} ${c===t?'now':''} ${c.startsWith(month)?'':'nx'} ${TH.has(c)?'pc':''}" aria-pressed="${c===day}" aria-label="${md(c)}${r?'休息':'上班'}${dates(c).length?'，'+h(dates(c)[0].name):''}">${TH.has(c)?img(TH.get(c),1):''}<b>${+c.slice(8)}</b><small>${h(lunText(c))}</small>${mk?`<em class="${r?'':'w'}">${r?'休':'班'}</em>`:''}${dates(c).length?'<u></u>':has.has(c)?'<u class="q"></u>':''}</button>`};
return`${stepper('mon',`${f.getFullYear()}年${f.getMonth()+1}月`,true)}<div class="cal">${'一二三四五六日'.split('').map(w=>`<span>${w}</span>`).join('')}${'<span></span>'.repeat(lead)}${Array.from({length:n+z},(_,i)=>cell(plus(month+'-01',i))).join('')}</div>`};
const go_=(v,s,t,small,c='line')=>`<button class="${c}" data-a="go" data-v="${v}" ${s===''?'':`data-s="${s}"`}><b>${t}</b><small>${small||''}</small></button>`;
// 往年的今天：日记、照片、一起做过的事
const past=()=>{const t=today(),o=[];for(const c of['diary','catphoto','orders','wishes'])for(const x of S[c]){const d=x.d||x.on||'';if(!x.dp&&d<t&&d.slice(5)===t.slice(5)&&(c!=='orders'||x.done))o.push([c,d,x])}return o.sort((a,b)=>!!pics(b[2])[0]-!!pics(a[2])[0]||(a[1]<b[1]?1:-1))};
// ---------- 三个主页 ----------
const CHEV='<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5l4 4 4-4"/></svg>';
const toHol=d=>{const k=Object.keys(HOL).sort().find(x=>x>d&&HOL[x]!==HOL[d]);return k?`离${HOL[k]}放假还有 ${Math.round((pd(k)-pd(d))/864e5)} 天`:''};
const ROOTS=[
()=>{const t=today(),s=since(),W=whisper(true),L=talk(t,x=>!carded(x));return`<div class="bar1"><button class="date" data-a="drop" aria-expanded="${drop}">${md(t)} 星期${wk(t)[1]}${CHEV}</button>${pill()}</div><h1>${hello()}</h1><button class="sub" data-a="${s?'since':'add'}" data-c="days">${s?`${MET.test(s.name)?'在一起':h(s.name)}第 ${1-diff(s.date)} 天`:'记下你们相识的日子，这里会一天天数着'}</button>${heroHtml()}<div class="two">${todayCard(me)}${todayCard(other())}</div>${W.length?`<div class="wh">${W.slice(0,3).map(([w,v,p])=>`<button data-a="go" data-v="${v}" ${p===''?'':`data-s="${p}"`}>${h(w)}</button>`).join('')}</div>`:''}${L}`},
()=>{const t=today(),s=since(),pic=okPid(S.set.h)&&S.set.h,O=past(),n=1-(s?diff(s.date):0),nx=S.days.map(d=>[d,diff(nextOf(d))]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1])[0],AL=album(),w=kg('c').at(-1),ty=x=>pd(t).getFullYear()-pd(x).getFullYear();
return`<h1>攒下来的日子</h1>${pic?`<button class="pic cover" data-a="homepic"><span class="frame">${framed(pic)}</span><span><b>${s?`${MET.test(s.name)?'在一起':h(s.name)}第 ${n} 天`:'我们的照片'}</b><small>${s?'从 '+full(s.date)+'开始':'点一下可以换一张'}</small></span></button>`:s?`<button class="days" data-a="since"><small>${MET.test(s.name)?'在一起':h(s.name)}</small><b>${n}</b><small>天，从 ${full(s.date)}开始</small></button>`:''}
${O.slice(0,2).map(([c,d,x])=>`<button class="pic" data-a="look" data-v="${d}">${pics(x)[0]?`<span class="ph">${img(pics(x)[0],0)}</span>`:''}<span><b>${ago(ty(d))}的今天</b><small>${h((c==='orders'?`${x.meal}吃了${x.name}`:c==='wishes'?'一起做到了：'+x.name:x.text||x.note||N.p+'的照片').slice(0,60))}</small></span></button>`).join('')}
${AL.length?`<div class="album top">${AL.slice(0,6).map(y=>tile(y,'pics')).join('')}</div>`:''}<div class="row">${AL.length?btn('go','看全部照片','data-v="pics"','btn alt'):''}${btn('imp','放老照片进来','','btn alt')}</div>
<div class="lines">${go_('mpage','','每月一页',AL.length?'照片和写过的话，自动拼好':'放过照片就会有')}${go_('days',0,'纪念日',nx?h(soonSay(nx[0].name,nx[1])):'把重要的日子放进来')}${go_('cal','','日历','翻翻哪天做了什么')}${go_('days',1,'日记',S.diary.some(x=>!x.old)?`写了 ${S.diary.filter(x=>!x.old).length} 篇`:'想到什么就写什么')}${go_('cat',3,h(N.p)+'相册',catPics().length?`${catPics().length} 张`:'慢慢看它长大')}${go_('cat',2,h(N.p)+'的成长',w?`现在 ${w.kg} 公斤`:'称一次就有了')}${go_('days',2,'我们的体重','')}</div>`},
()=>{const t=today(),od=S.orders.filter(o=>!o.done&&o.d===t),b=S.shop.filter(x=>!x.done).length+S.diary.filter(x=>!x.got&&tagsOf(x).includes('buy')).length,m=S.spend.filter(s=>s.d.startsWith(t.slice(0,7))).reduce((a,s)=>a+ +s.amt,0),ch=S.chores.filter(c=>cn(c)<=0),nw=S.notes.filter(n=>n.by!==me&&!n.read).length,low=S.stock.filter(x=>(lasts(x)??99)<=7),bl=[...S.bills].sort((a,b)=>diff(a.due)-diff(b.due))[0],dn=S.wishes.filter(w=>w.done).length;
const W=whisper(false);return`<h1>家里的事</h1><p class="sub">想记的时候记一下，不记也没关系。</p>${tapBar()}${W.length?`<div class="wh">${W.slice(0,3).map(([w,v,p])=>`<button data-a="go" data-v="${v}" ${p===''?'':`data-s="${p}"`}>${h(w)}</button>`).join('')}${W.length>3?`<button data-a="todo">另外还有${cnn(W.length-3)}件事</button>`:''}</div>`:''}<div class="lines">${go_('eat',0,'菜谱',S.recipes.length?`收了 ${S.recipes.length} 道菜`:'把拿手菜记下来')}${go_('eat',1,'点餐',od.length?h(od.map(o=>o.name).join('、')):'想吃什么，点给对方看')}${go_('care',0,'要买的',b?`还差 ${b} 样`:'都买齐了')}${go_('spend','','花销',`这个月 ${money(m)} 元`)}${go_('cat',0,h(N.p),low.length?h(low[0].name)+'快没了':'吃喝拉撒都在这')}${go_('care',1,'家务',ch.length?h(ch[0].name)+(ch.length>1?`等 ${ch.length} 件`:''):'今天可以歇歇')}${go_('notes','','悄悄话',nw?`有 ${nw} 张没看`:`写给${h(N[other()])}`)}${go_('wishes','','一起做的事',dn?`做到了 ${dn} 件`:'挑一件这周做')}${go_('tags','','标签','按标签翻看')}${go_('things','','东西在哪','找不到就来问')}${go_('care',2,'到期提醒',bl?h(`${bl.name}，${md(bl.due)}`):'水电、保险、证件')}<button class="line" data-a="cfg"><b>设置和备份</b><small>${label()}</small></button></div>`}];
// ---------- 房间 ----------
const P={
eat(){const t=today();if(sub.eat===0){const q=find.trim().toLowerCase(),L=S.recipes.filter(r=>(cat==='全部'||r.cat===cat)&&(r.name+(r.ing||'')).toLowerCase().includes(q)),p=dishOf(t);return`<input id="find" type="search" aria-label="找菜谱" placeholder="找菜名或食材" value="${h(find)}">${chips(['荤菜','素菜','汤','主食','甜点','其他'])}${p&&!q&&cat==='全部'?`<div class="card tryit"><button class="t" data-a="recipe" ${D_({id:p.id})}><small>拿不准的话，今天试试</small><b>${h(p.name)}</b></button>${btn('reroll','换一个')}</div>`:''}${ul(L.map(r=>`<li data-k="recipes/${h(r.id)}"><button class="t" data-a="recipe" ${D_({id:r.id})}><span>${h(r.name)}</span><small>${[r.mins&&h(r.mins)+' 分钟',cook(r)?`吃过 ${cook(r)} 次`:''].filter(Boolean).join('，')}</small></button>${thumb(r)}</li>`))||none(S.recipes.length?'没找到这道菜，换个词试试。':'把做过的好菜一道道记下来，以后想吃就点。')}${addb('recipes','记一道菜')}`}
if(sub.eat===1){const L=S.orders.filter(o=>!o.done&&o.d>=plus(t,-1)).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),ds=[...new Set(L.map(o=>o.d))];return`${ds.map(d=>`<h2 class="s">${d===t?'今天':md(d)+' '+wk(d)}</h2>${ul(L.filter(o=>o.d===d).map(mealRow))}`).join('')||none('今天想吃什么？去“菜谱”里挑一道吧。')}${L.length?'<p class="dim" style="margin-top:12px">吃完点一下圆圈，就记进“每天吃的”了。</p>':''}${addb('orders','想吃点别的')}`}
const L=S.orders.filter(o=>o.done).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0),all=[...new Set(L.map(o=>o.d))],ds=all.slice(0,more);return`${addb('orders','记下吃了什么',`data-done="1"`).replace('btn wide','btn wide')}${ds.map(d=>`<h2 class="s">${d===t?'今天':md(d)+' '+wk(d)}</h2>${ul(L.filter(o=>o.d===d).map(mealRow))}`).join('')||none('今天吃了什么？写一句，或者拍张照。')}${older(all.length)}`},
cat(){const t=today(),s=sub.cat;if(s===1)return`${ul([...S.stock].sort((a,b)=>(lasts(a)??999)-(lasts(b)??999)).map(x=>{const n=lasts(x);return li('stock',x,'',h(`大约剩 ${+left(x).toFixed(1)} ${x.unit}`+(+x.daily>0?`，每天用 ${x.daily} ${x.unit}`:'')),`${n!==null?`<span class="tag ${n<=7?'hot':''}">${n?`还够 ${n} 天`:'该买了'}</span>`:''}${btn('refill','加货',D_({id:x.id}))}`)}))||none('猫粮、猫砂、罐罐都能记，会帮你算还够用几天。')}${S.stock.some(x=>(lasts(x)??99)<=7)?btn('tobuy','快用完的，都加进购物清单','','btn alt wide'):''}${addb('stock','加一样吃的用的')}`;
if(s===2){const w=swing(),L=[...S.vet].sort((a,b)=>a.d<b.d?1:-1);return`${Math.abs(w)>=5?`<section class="ago"><h2>近一个月体重${w>0?'涨':'掉'}了 ${Math.abs(w).toFixed(1)}%</h2><p>变化有点大，多留意它吃饭和精神好不好，不放心就问问医生。</p></section>`:''}${weights('c',N.p+'的体重')}<h2 class="s">疫苗、驱虫、看病</h2>${ul(L.map(v=>li('vet',v,'',h([full(v.d),v.note].filter(Boolean).join('，')),thumb(v)+(v.next&&!L.some(x=>x.name===v.name&&x.d>v.d)?tag(diff(v.next),7):''))))||'<p class="dim">还没有记录。</p>'}${addb('vet','记一次')}<p class="dim" style="margin-top:14px">猫咪频繁蹲盆却尿很少或尿不出来，是急症，要马上去医院。</p>`}
if(s===3)return btn('imp','放老照片进来','','btn alt wide')+(albumHtml(catPics(),'cat')||none(h(N.p)+'的照片都会收在这里，一个月一页。'));
const d=day,ph=catPics(d),mo=one('catmood',d)?.v,L=logs(d),w=kg('c').at(-1),st_=[...S.stock].filter(x=>lasts(x)!==null).sort((a,b)=>lasts(a)-lasts(b)).slice(0,3),c=k=>logs(d,k).reduce((n,x)=>n+(+x.n||1),0);
return`${stepper('daystep',d===t?'今天':md(d)+' '+wk(d),d<t)}<p class="said">${L.length||mo?h([c('罐罐')&&`吃了${cnn(c('罐罐'))}个罐罐`,c('撒尿')&&`尿尿${cnn(c('撒尿'))}次`,c('便便')&&`便便${cnn(c('便便'))}次`,mo&&'心情'+CATMOOD[mo]].filter(Boolean).join('，')||'记了几件小事')+'。':`${d===t?'今天':'这天'}还没有${h(N.p)}的消息。`}</p>
<button class="btn wide" data-a="tap" data-v="cat">记一下${h(N.p)}</button>
${ph.map(({c,x})=>`<button class="hero" data-k="${c}/${h(x.id)}" data-a="see" ${D_({c,id:x.id})}>${img(pics(x)[0],0,N.p)}${x.note||x.text?`<span>${h(x.note||x.text)}</span>`:''}</button>`).join('')||addb('catphoto',`放一张${d===t?'今天':'那天'}的照片`).replace('btn wide','btn alt wide')}
${ul(L.map(x=>li('catlog',x,`<span class="dim">${h(x.t)}</span>`,h(x.note||''),`<button class="mini" data-a="del" ${D_({c:'catlog',id:x.id})}>去掉</button>`,(CATDO[x.kind]||x.kind)+(x.n>1?`，${cnn(x.n)}${x.kind==='罐罐'?'个':'次'}`:''))))}
${st_.length?`<h2 class="s">还够吃多久</h2>${st_.map(x=>{const n=lasts(x);return`<div class="br"><span>${h(x.name)}</span><div><i class="${n<=7?'low':''}" style="width:${Math.max(4,Math.min(100,n/30*100))}%"></i></div><small>${n?`${n} 天`:'该买了'}</small></div>`}).join('')}`:''}`},
cal(){const t=today(),d=day,f=pd(month+'-01'),T=talk(d),nm_=[...new Set([HOL[d],MAKEUP.includes(d)?'调休上班':'',...fest(d)].filter(Boolean))];
return`${calGrid()}${f.getFullYear()===2027?'':'<p class="dim">法定节假日目前只有 2027 年的，其他年份按周末算。</p>'}<h2 class="s" id="page">${md(d)} ${wk(d)}</h2><p class="dim">${[lunar(d).t&&'农历'+lunar(d).t,...nm_,toHol(d)].filter(Boolean).map(h).join('，')}</p>
${dates(d).map(e=>`<p class="said">${h(e.name)}${isYear(e)&&pd(d).getFullYear()>pd(e.date).getFullYear()?`，第 ${pd(d).getFullYear()-pd(e.date).getFullYear()} 年`:''}</p>`).join('')}
<div class="works">${['a','b'].map(w=>`<div><span>${h(N[w])}</span><div class="toggle">${['上班','休'].map(v=>btn('work',v==='休'?'休息':v,`${D_({w,v:v==='休'?'休':'班'})} aria-pressed="${rest(d,w)===(v==='休')}"`,'')).join('')}</div></div>`).join('')}</div>
${(a=>a.length?`<div class="album top">${a.map(y=>tile(y,'pics')).join('')}</div>`:'')(album().filter(y=>y.x.old&&!y.x.dp&&y.d===d))}${T.includes('data-k')||album().some(y=>y.x.old&&!y.x.dp&&y.d===d)?T:`<p class="none">${d>t?'这天还没到，可以先排个班，或者点个菜。':'这天没有留下什么，想起来了可以补上。'}</p><div class="talk"></div>`}
${d<=t?tapBar():`<div class="row">${btn('add','加个纪念日','data-c="days"','btn alt')}${btn('add','点个菜','data-c="orders"','btn alt')}</div>`}`},
spend(){const m=month,L=S.spend.filter(s=>s.d.startsWith(m)).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.id<b.id?1:-1),tot=a=>a.reduce((x,s)=>x+ +s.amt,0),T=tot(L),pm=months(m+'-01',-1).slice(0,7),pt=tot(S.spend.filter(s=>s.d.startsWith(pm))),cs=Object.entries(L.reduce((o,s)=>(o[s.cat]=(o[s.cat]||0)+ +s.amt,o),{})).sort((a,b)=>b[1]-a[1]),yr=tot(S.spend.filter(s=>s.d.startsWith(m.slice(0,4))));
return`${stepper('mon',`${m.slice(0,4)}年${+m.slice(5)}月`,m<today().slice(0,7))}<p class="sum">${money(T)} 元</p><p class="dim">${pt?`上个月 ${money(pt)} 元，`:''}今年一共 ${money(yr)} 元</p><button class="btn wide" data-a="tap" data-v="spend">记一笔</button>${cs.length?`<div class="bars">${cs.map(([c,v])=>`<div><span>${h(c==='猫咪'?N.p:c)}</span><i style="width:${Math.max(1,v/cs[0][1]*100)}%"></i><span>${money(v)}</span></div>`).join('')}</div><p class="dim">${['a','b','ab'].map(w=>[w,tot(L.filter(s=>s.who===w))]).filter(x=>x[1]).map(x=>`${h(nm(x[0]))}付了 ${money(x[1])} 元`).join('，')}</p>`:''}${ul(L.map(spendRow))||none('这个月还没花钱，真棒。')}`},
care(){const s=sub.care;if(s===0){const L=[...S.shop].sort((a,b)=>!!a.done-!!b.done);return`<form class="row in" id="quick2"><input id="q2" aria-label="要买什么" placeholder="要买什么" autocomplete="off" enterkeyhint="done" required><button class="btn" style="flex:none">加上</button></form><div style="height:8px"></div>${ul(L.map(x=>li('shop',x,ck('tick',x.id,(x.done?'取消勾选':'买到了')+x.name),h(nm(x.by))+'加的')))||(S.diary.some(x=>tagsOf(x).includes('buy'))?'':none('家里什么都不缺。'))}${ul(S.diary.filter(x=>tagsOf(x).includes('buy')&&(!x.got||x.d>=plus(today(),-3))).map(x=>`<li data-k="diary/${h(x.id)}" class="${x.got?'done':''}">${ck('gotit',x.id,'买到了')}<button class="t" data-a="edit" ${D_({c:'diary',id:x.id})}><span>${h(x.text)}</span><small>${h(nm(x.by))}写的，${md(x.d)}</small></button></li>`))}${L.some(x=>x.done)?btn('sweep','清掉已买的','','link'):''}`}
if(s===1)return`${ul([...S.chores].sort((a,b)=>cn(a)-cn(b)).map(c=>li('chores',c,ck('did',c.id,'做完了'+c.name),`${h(nm(c.who))}，每 ${h(c.every)} 天一次`,`<span class="tag ${cn(c)<=0?'hot':''}">${cn(c)<0?`晚了 ${-cn(c)} 天`:cn(c)?when(cn(c)):'今天做'}</span>`)))}${S.chores.length?'<p class="dim" style="margin-top:12px">做完点一下圆圈，会自动排好下一次。</p>':none('倒垃圾、拖地、洗床单，都可以排进来。')}${addb('chores','加一件家务')}`;
return`${ul([...S.bills].sort((a,b)=>diff(a.due)-diff(b.due)).map(b=>li('bills',b,ck('paid',b.id,'办好了'+b.name),h([full(b.due),b.rep,b.note].filter(x=>x&&x!=='不重复').join('，')),tag(diff(b.due),7))))}${S.bills.length?'<p class="dim" style="margin-top:12px">办好点一下圆圈，每月、每年的会自动排到下一期。</p>':none('水电费、保险、证件，到期前会在“我们家”里告诉你们。')}${addb('bills','加一个到期提醒')}`},
days(){if(sub.days===2)return weights(me,N[me]+'的体重')+'<div style="height:16px"></div>'+weights(other(),N[other()]+'的体重');
if(sub.days===0){const L=S.days.map(d=>[d,nextOf(d)]).sort((a,b)=>{const x=diff(a[1]),y=diff(b[1]);return(x<0)-(y<0)||x-y});return`${ul(L.map(([d,n])=>{const k=diff(n),y=pd(n).getFullYear()-pd(d.date).getFullYear(),all=-diff(d.date);return`<li data-k="days/${h(d.id)}"><button class="t" data-a="edit" ${D_({c:'days',id:d.id})}><b>${h(d.name)}</b><small>${full(n)}${isYear(d)&&y>0?`，第 ${y} 年`:''}${isYear(d)&&all>0?`，已经 ${all} 天`:''}${d.note?'<br>'+h(d.note):''}</small></button><span class="big">${k===0?'<b>今天</b>':`${k<0?'过了':'还有'}<b>${Math.abs(k)}</b>天`}</span></li>`}))||none('在一起、结婚、生日、第一次旅行，都值得记住。')}${addb('days','加一个日子')}`}
const t=today(),DI=S.diary.filter(x=>!x.old&&!hid(x)),old=DI.filter(e=>e.d<t&&e.d.slice(5)===t.slice(5));return`${old.map(e=>`<section class="ago"><h2>${pd(t).getFullYear()-pd(e.d).getFullYear()===1?'去年':pd(e.d).getFullYear()+'年'}的今天</h2><p>${h(e.text)}</p>${shots(e)}</section>`).join('')}${addb('diary','写写今天')}${[...DI].sort((a,b)=>a.d<b.d?1:-1).slice(0,more).map(entry).join('')||none('今天有什么想记住的？')}${older(DI.length)}`},
tags(){const T=[...allTags(),'none'];if(!T.includes(tagNow))tagNow='cat';const k=tagNow,C_={cat:['catlog','catmood','catphoto','vet'],food:['orders'],spend:['spend'],kg:['weight'],buy:['shop'],mood:['mood'],wx:['mood']}[k]||[],has=x=>!x.old&&(k==='none'?!tagsOf(x).length:tagsOf(x).includes(k)),fit_=x=>x.c==='diary'?has(one('diary',x.id)):x.c==='mood'?C_.includes('mood')&&!!(k==='wx'?one('mood',x.id)?.wx:one('mood',x.id)?.v||one('mood',x.id)?.say):x.c==='weight'?k==='kg'||k==='cat'&&one('weight',x.id)?.who==='c':C_.includes(x.c);
const ds=[...new Set([...S.diary.filter(has).map(x=>x.d),...C_.filter(c=>c!=='shop').flatMap(c=>S[c].map(x=>x.d)),...(k==='cat'?S.weight.filter(x=>x.who==='c').map(x=>x.d):[]),...(k==='buy'?[today()]:[])])].filter(Boolean).sort().reverse(),L=ds.slice(0,more).map(d=>[d,talk(d,fit_)]).filter(x=>x[1].includes('data-k'));
return`<div class="opts">${T.map(x=>`<button class="chip ${x===k?'on':''}" data-a="seetag" data-v="${h(x)}" aria-pressed="${x===k}">${h(x==='none'?'没贴标签的':tagName(x))}</button>`).join('')}<button class="chip" data-a="newtag">＋ 新标签</button></div>${k==='cat'||k==='none'?'':`<div class="row between" style="margin-top:14px"><span class="dim"></span>${btn('rentag',myTags().some(t=>t.k===k)&&!TAG0.some(t=>t[0]===k)?'改名或去掉':'改个名字')}</div>`}${L.map(([d,t])=>`<h2 class="s">${d===today()?'今天':(d.slice(0,4)===today().slice(0,4)?'':d.slice(0,4)+'年')+md(d)}</h2>${t}`).join('')||none('这个标签下面还没有东西。')}${older(ds.length)}`},
things(){return`<input id="find" type="search" aria-label="找东西" placeholder="找什么？比如 感冒灵、抽屉" value="${h(find)}">${chips(['药品','食品','证件','杂物'])}${ul(S.things.filter(t=>(cat==='全部'||t.cat===cat)&&(t.name+t.place+t.cat).toLowerCase().includes(find.trim().toLowerCase())).sort((a,b)=>(a.exp||'9')<(b.exp||'9')?-1:1).map(t=>li('things',t,thumb(t),h(t.place),t.exp?(diff(t.exp)<=30?tag(diff(t.exp),14):`<span class="tag dim">${pd(t.exp).getFullYear()}年${pd(t.exp).getMonth()+1}月到期</span>`):'')))||none(S.things.length?'没找到，换个词试试。':'东西放在哪、什么时候过期，记下来就不用翻箱倒柜。')}${addb('things','记一样东西')}`},
wishes(){const L=S.wishes.filter(w=>cat==='全部'||w.cat===cat).sort((a,b)=>!!a.done-!!b.done),dn=S.wishes.filter(w=>w.done).length;const td=today(),pw=S.wishes.find(w=>w.plan===td);return`<section class="card plan ${pw?'ok':''}">${ck('plan',td,'做到了')}<div><small>今天的小事</small><b>${h(PLAN[dayNo(td)%PLAN.length])}</b></div></section>${S.wishes.length?`<p class="sum">${dn} / ${S.wishes.length}</p><p class="dim">件事，我们一起做到了</p>`:''}${chips(['想做','想去','想看','想买'])}${ul(L.map(w=>{const g=+w.goal||0,s=+w.saved||0;return`<li data-k="wishes/${h(w.id)}" class="${w.done?'done':''}">${ck('wish',w.id,(w.done?'取消打卡':'打卡')+w.name)}<button class="t" data-a="edit" ${D_({c:'wishes',id:w.id})}><span>${h(w.name)}</span><small style="text-decoration:none">${w.done&&w.on?full(w.on)+'打卡':h(w.cat)+(g?`，攒了 ${money(s)} / ${money(g)} 元`:'')}</small>${g&&!w.done?`<div class="bar" style="width:100%"><i style="width:${Math.min(100,s/g*100)}%"></i></div>`:''}</button>${w.done?(pics(w).length?thumb(w):btn('edit','放照片',D_({c:'wishes',id:w.id}))):g?btn('coin','存一笔',D_({id:w.id})):''}</li>`}))||none('想一起做的事，一件件写下来，做到了就打个钩。')}${addb('wishes','加一件想一起做的事')}`},
notes(){return`${addb('notes','给'+h(N[other()])+'写一张').replace('btn wide','btn wide')}${S.notes.map(n=>`<div class="entry" data-k="notes/${h(n.id)}"><button style="text-align:left;width:100%" data-a="${n.by===me?'edit':'noop'}" ${D_({c:'notes',id:n.id})}><small class="dim">${md(n.d)} ${h(n.t)}，${h(nm(n.by))}写的${n.by===me?(n.read?'，看过了':'，还没看'):''}</small><br>${h(n.text)}</button>${shots(n)}</div>`).join('')||none('有什么想说的？写下来，对方一打开就能看到。')}`}};
const spendRow=s=>li('spend',s,'',h([md(s.d),nm(s.who)+'付',s.note].filter(Boolean).join('，')),`<b>${money(s.amt)}</b>`,s.cat==='猫咪'?N.p:s.cat);
const entry=e=>`<div class="entry" data-k="diary/${h(e.id)}"><button class="t" style="text-align:left;width:100%" data-a="edit" ${D_({c:'diary',id:e.id})}><small class="dim">${full(e.d)}，${h(nm(e.by))}</small><br>${h(e.text)}</button>${taped(e)}${shots(e)}</div>`;
const tips=()=>/MicroMessenger/i.test(navigator.userAgent)?'<div class="tip"><span>请点右上角的“…”，选“在 Safari 中打开”。</span></div>':/iPhone/.test(navigator.userAgent)&&!navigator.standalone&&C&&!tip?'<div class="tip"><span>点 Safari 的分享按钮，选“添加到主屏幕”，以后像软件一样打开。</span><button data-a="tip">知道了</button></div>':'';
const paint=(e,t)=>{if(e._t===t)return false;e._t=t;e.innerHTML=t;return true};
const ARROW='<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.500 4.500L7 11l6.500 6.500"/></svg>',CROSS='<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14"/></svg>';
const roomHtml=()=>`<div class="body"><header><button class="back" data-a="back" aria-label="返回">${ARROW}</button><h1>${h(view==='cat'?N.p:TITLE[view])}</h1></header>${view==='cat'&&catFacts()?`<p class="sub">${h(catFacts())}</p>`:''}${TAB[view]?`<div class="tabs">${TAB[view].map((t,i)=>btn('tab',t,`data-v="${i}" aria-pressed="${sub[view]===i}"`,'')).join('')}</div>`:''}<main>${P[view]()}</main></div>`;
const render=from=>{const box=scope(),n=box.querySelectorAll('[data-k]').length;flow(box,()=>{ROOTS.forEach((f,i)=>paint($('p'+i),f()));if(view!=='home')paint($('room'),roomHtml());if(drop)paint($('drop'),dropHtml());dock();hydrate();if(from&&view==='home'&&root===0&&(fresh||box.querySelectorAll('[data-k]').length>n)){const e=fresh&&$('p0').querySelector(`[data-k="${CSS.escape('diary/'+fresh)}"]`);if(e)e.scrollIntoView({block:'nearest'});else $('p0').scrollTop=1e6}},from);if(!document.querySelector('.tipbox')._t)paint(document.querySelector('.tipbox'),tips()||' ')};
const dock=()=>{const v=$('q')?.value||'',t=sayBar()+tapBar()+`<!--${allTags().map(tagName).join()}-->`;if(paint($('dock'),t)){if(v)$('q').value=v;TG.say=TG.say||newTG();tagPaint('say');typed();$('dock').classList.toggle('open',!!ls.get('our-home-more'))}};
const redraw=()=>{const a=document.activeElement?.id,q=$('q2')?.value,b=scope(),y=b.scrollTop,p=$('find')?.selectionStart;render();if(q&&$('q2')&&$('q2').value!==q)$('q2').value=q;if(a==='q2'||a==='find'){const e=$(a);if(e&&e!==document.activeElement){e.focus();if(a==='find')e.setSelectionRange(p,p)}}b.scrollTop=y};
const setRoot=n=>{root=n;for(let i=0;i<3;i++){const c=$('p'+i);c.classList.toggle('l',i<n);c.classList.toggle('r',i>n);c.inert=i!==n}document.querySelectorAll('nav button').forEach((b,i)=>i===n?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));$('app').classList.toggle('away',n>0);hydrate()};
let RM,DL,DR;
// 下拉的日历：点日期，或者在“今天”顶上往下拉
const dropHtml=()=>`<div class="body">${P.cal()}</div><button class="grab" data-a="drop" aria-label="收起日历"><i></i></button>`;
const openDrop=org=>{fresh=null;drop=true;fresh0();$('drop').hidden=false;$('drop')._t='';render();$('drop').scrollTop=0;$('p0').inert=true;DR.show(org)};
const shutDrop=()=>{if(!drop)return;drop=false;fresh0();$('p0').inert=root!==0;render();DR.hide(()=>{$('drop').hidden=true;$('drop').innerHTML='';$('drop')._t=''})};
const fresh0=()=>{day=today();month=day.slice(0,7);slot=null;more=60;find='';cat='全部'};
const fade=()=>$('room').querySelector('.body').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:DUR(),easing:EASE});
const enter=(v,s,keepDay)=>{const org=$('dlg').open&&!DL.closing?DL.org:drop?DR.org:tapped;if($('dlg').open)close();const was=view!=='home'&&!RM.closing;if(drop)shutDrop();if(!keepDay)fresh0();if(was)path.push([view,sub[view]]);else path=[];view=v;if(s!==undefined)sub[v]=+s;roll=0;$('room').hidden=false;$('room')._t='';render();$('room').scrollTop=0;$('app').classList.add('in');if(was)fade();else RM.show(org);if(v==='notes')readNotes()};
const leave_=()=>{const b=path.pop();if(b){fresh0();[view,sub[b[0]]]=b;render();$('room').scrollTop=0;return fade()}view='home';fresh0();$('app').classList.remove('in');RM.hide(()=>{$('room').hidden=true;$('room').innerHTML='';$('room')._t=''});render()};
// ---------- 填写表单 ----------
// [字段, 名称, 选项, 类型, 可不填]
const NAME=['name','名字'],PH=['photos','照片','','photos',1],DAY=['d','日期','','date'],NOTE=['note','备注','','text',1],WHO=['who','谁','a|b|ab'],MEAL=['meal','哪一顿','早饭|午饭|晚饭|点心夜宵'];
const F={recipes:['菜谱',[NAME,PH,['cat','分类','荤菜|素菜|汤|主食|甜点|其他'],['ing','食材，用顿号隔开','','text',1],['steps','流程，一步写一行','','area',1],['mins','要做多少分钟','','number',1],['note','心得，比如“下次少放盐”','','text',1]]],
orders:['一顿',[['name','吃什么'],DAY,MEAL,PH,NOTE]],
catphoto:['照片',[['photos','照片','','photos'],DAY,['note','写一句','','text',1]]],
catlog:['记录',[['kind','什么','撒尿|便便|罐罐|猫粮|零食|喝水|呕吐|吃药'],DAY,['t','时间','','time'],['note','备注，比如口味、多少','','text',1]]],
stock:['存货',[NAME,['left','现在还剩多少','','num'],['unit','单位','公斤|克|罐|袋|升|个'],['daily','大约每天用多少','','num',1]]],refill:['加货',[['amt','新买了多少','','num']]],
vet:['健康记录',[['name','什么','疫苗|体内驱虫|体外驱虫|看病|体检|用药'],DAY,['next','下次日期','','date',1],['note','备注，比如医院、花费','','text',1],PH]],
weight:['体重',[['who','谁','a|b|c'],['kg','体重（公斤）','','num'],DAY]],
spend:['支出',[['amt','金额（元）','','num'],['cat','分类','吃饭|买菜|日用|猫咪|交通|房子|衣服|娱乐|人情|医疗|其他'],DAY,['who','谁付的','a|b|ab'],NOTE]],
notes:['悄悄话',[['text','想说的话','','area'],PH]],
shop:['要买的',[NAME]],chores:['家务',[['name','做什么'],['who','谁来做','a|b|ab'],['every','几天一次','','number'],['last','上次做的日子','','date']]],
bills:['到期提醒',[['name','什么事'],['due','到期日子','','date'],['rep','重复','不重复|每月|每年'],NOTE]],
days:['日子',[NAME,['date','日期','','date'],['rep','重复','每年|只有一次'],NOTE]],diary:['日记',[['text','写点什么','','area',1],DAY,PH]],
things:['东西',[NAME,['place','放在哪'],['cat','分类','药品|食品|证件|杂物'],['exp','过期日子','','date',1],PH]],
wishes:['想一起做的事',[['name','什么事'],['cat','分类','想做|想去|想看|想买'],['goal','要攒多少钱（元）','','num',1],['saved','已经攒了（元）','','num',1],PH]],coin:['存一笔',[['amt','这次存多少（元）','','num']]]};
const ADD={recipes:'记一道菜',orders:'吃什么',catphoto:'放一张照片',catlog:'记一下',stock:'加一样吃的用的',refill:'加货',vet:'健康记录',weight:'记体重',spend:'记一笔',notes:'写张纸条',shop:'要买什么',chores:'加一件家务',bills:'加一个到期提醒',days:'加一个日子',diary:'写写今天',things:'记一样东西',wishes:'想一起做什么',coin:'存一笔'};
const lab=o=>o==='撒尿'?'尿尿':o==='c'||o==='猫咪'?N.p:['a','b','ab'].includes(o)?nm(o):o;
const dlg=t=>{const d=$('dlg'),on=d.open&&!DL.closing;if(on){const b=d.querySelector('.body');b.innerHTML=t;b.animate([{opacity:.2},{opacity:1}],{duration:DUR(),easing:EASE})}else{DL.clear();d.innerHTML=`<button class="x" type="button" data-a="close" aria-label="收起">${CROSS}</button><div class="body">${t}</div>`;if(!d.open){d.showModal();d.focus()}DL.show(tapped)}d.scrollTop=0;hydrate()};
const phs=()=>open.ph.map((k,i)=>`<div>${img(k,1,'照片')}<button type="button" data-a="unph" data-v="${i}" aria-label="去掉这张"><i>×</i></button></div>`).join('');
const sheet=(col,id,pre={})=>{const[t,fs]=F[col],x=id&&S[col]?one(col,id):null,gone=day<=today()?day:today(),v=x||{every:7,last:today(),d:['cat','cal','home'].includes(view)?gone:today(),date:view==='cal'||view==='home'?day:today(),due:today(),who:me,at:today(),t:clock(),cat:fs.some(f=>f[0]==='cat'&&f[2].split('|').includes(cat))?cat:undefined,...pre};
open={col,id,pre,ph:[...pics(v)]};if(col==='orders'&&!pre.done&&!x&&view==='cal')v.d=day;
dlg(`<form id="sf"><h2 id="dt">${x?'改一改'+(t.length<4?'这条'+t:t):ADD[col]}</h2>${fs.map(([k,l,opt,ty,free])=>{const a=`id="f-${k}" ${free?'':'required'}`,val=v[k]??'';if(ty==='photos')return`<div><label for="f-${k}">${l}${free?'（可不填）':''}</label><div class="edit" id="phs" style="margin:6px 0">${phs()}</div><input type="file" accept="image/*" ${col==='catphoto'?'':'multiple'} id="f-${k}"></div>`;
return`<label>${l}${free?'（可不填）':''}${opt?`<select ${a}>${opt.split('|').map(o=>`<option value="${o}" ${o===val?'selected':''}>${h(lab(o))}</option>`).join('')}</select>`:ty==='area'?`<textarea ${a}>${h(val)}</textarea>`:`<input ${a} type="${ty==='num'?'number':ty||'text'}" ${ty==='number'?'inputmode="numeric" min="1" step="1" max="99999"':ty==='num'?'inputmode="decimal" min="0" step="any" max="99999999"':''} value="${h(val)}" autocomplete="off">`}</label>`}).join('')}${col==='diary'?'<div><p class="lab">贴个标签</p><div id="form-tags"></div></div>':''}<p id="serr" class="hot" role="alert"></p><button class="btn">${x?'改好了':'记下'}</button>${x?btn('del','不要这条了',`type="button" ${D_({c:col,id})}`,'link'):''}</form>`);if(col==='diary'){TG.form=newTG(x);tagPaint('form')}};
const close=()=>{open=null;if($('dlg').open)DL.hide(()=>{$('dlg').close();$('dlg').innerHTML='';if(view==='home'&&!drop)day=today();slot=null})};
$('dlg').addEventListener('cancel',e=>{e.preventDefault();close()});
document.addEventListener('change',async e=>{if(e.target.id!=='f-photos'||!open)return;const o=open,fs=[...e.target.files],one1=o.col==='catphoto',E=$('serr');E.textContent='正在处理照片…';let badn=0;o.wait=(o.wait||0)+1;
for(const f of fs.slice(0,9)){try{const k=await addPhoto(f);if(one1)o.ph=[k];else o.ph.push(k)}catch(_){badn++}}o.wait--;if(open!==o)return;e.target.value='';E.textContent=badn?`有 ${badn} 张照片打不开，换一张试试。`:'';$('phs').innerHTML=phs();hydrate()});
// 选好图以后拖动、放大，决定首页露出哪一块
let crop=null;const cropDlg=(k,v)=>{crop={k,v};const b=document.querySelector('.cover .frame')?.getBoundingClientRect(),r=b&&b.height>80?b.width/b.height:4/3;dlg(`<div class="pad"><h2 id="dt">拖一拖，放到喜欢的位置</h2><div id="cropbox" tabindex="0" role="group" aria-label="拖动图片，也可以用方向键" style="aspect-ratio:${r.toFixed(3)}">${img(k,0,'要放的图片')}</div><label>放大<input type="range" id="cz" min="1" max="4" step=".05" value="${v[2]}"></label><div class="row">${btn('homepic','重新选','','btn alt')}${btn('cropok','就这样','','btn')}</div></div>`);cropShow()};
const cropShow=()=>{const i=document.querySelector('#cropbox img');if(i&&crop)i.style.cssText=cropCss(crop.v)};
const cropMove=(dx,dy)=>{const b=$('cropbox'),i=b?.querySelector('img');if(!crop||!i?.naturalWidth)return;const w=b.clientWidth,H=b.clientHeight,k=Math.max(w/i.naturalWidth,H/i.naturalHeight)*crop.v[2],f=(v,d,o)=>o<1?v:Math.min(100,Math.max(0,v-d/o*100));crop.v[0]=f(crop.v[0],dx,i.naturalWidth*k-w);crop.v[1]=f(crop.v[1],dy,i.naturalHeight*k-H);cropShow()};
let grab=null;document.addEventListener('pointerdown',e=>{const b=e.target.closest('#cropbox');if(b){grab=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)}});
document.addEventListener('pointermove',e=>{if(!grab)return;cropMove(e.clientX-grab[0],e.clientY-grab[1]);grab=[e.clientX,e.clientY]});for(const t of['pointerup','pointercancel'])document.addEventListener(t,()=>grab=null);
document.addEventListener('keydown',e=>{const d={ArrowLeft:[12,0],ArrowRight:[-12,0],ArrowUp:[0,12],ArrowDown:[0,-12]}[e.key];if(d&&e.target.id==='cropbox'){e.preventDefault();cropMove(...d)}});
document.addEventListener('input',e=>{if(e.target.id==='cz'&&crop){crop.v[2]=+e.target.value;cropShow()}});
document.addEventListener('change',async e=>{const f=e.target.id==='hp'&&e.target.files[0];if(!f)return;const E=$('hpe');E.textContent='正在处理图片…';try{cropDlg(await addPhoto(f),[50,30,1])}catch(_){E.textContent='这张图打不开，换一张试试。'}});
document.addEventListener('submit',async e=>{e.preventDefault();const id0=e.target.id;
if(id0==='quick'||id0==='quick2'){const q=$(id0==='quick'?'qi':'q2'),n=q.value.trim(),r=q.getBoundingClientRect();if(!n)return;if(id0==='quick')close();else q.value='';act('记下啦',()=>S.shop.unshift({id:uid(),name:n,by:me,done:false}),r);if(id0==='quick2')$('q2').focus();return}
if(id0==='say'){const q=$('q'),v=q.value,g=TG.say;if(!v.trim())return;if(tagBad('say'))return;const x={id:uid(),done:false,by:me,d:today(),t:clock(),text:v,photos:[]},r=$('say').getBoundingClientRect();q.value='';TG.say=newTG();tagPaint('say');typed();if(document.activeElement!==q&&typing())q.focus();act('记下啦',()=>{S.diary.unshift(x);tagSave(x,g);fresh=x.id},r);return}
if(id0==='tf'){const k=e.target.dataset.k,w=e.target.dataset.w,n=$('tn').value.trim();if(!n)return;if(allTags().some(x=>x!==k&&tagName(x)===n)){$('terr').textContent='已经有这个标签了。';return}const b=tagBack,nk=k||'t'+uid();tagBack=null;const save_=()=>{S.set.tg=[...myTags().filter(t=>t.k!==nk),{k:nk,n}]};if(b){save_();save();b.g.on.push(nk);sheet('diary',b.o.id,b.o.pre);open.ph=b.o.ph;$('phs').innerHTML=phs();hydrate();TG.form=b.g;$('f-text').value=b.t;$('f-d').value=b.d;tagPaint('form');render()}else{close();act(k?'改好啦':'标签加好了',save_);if(w==='say'){TG.say.on.push(nk);tagPaint('say')}else if(!k){tagNow=nk;render()}}return}
if(id0==='nf'){const o={[me]:$('n-me').value.trim(),[other()]:$('n-ta').value.trim(),p:$('n-p').value.trim()};close();act('记住啦',()=>{Object.assign(S.set,o);N[me]=o[me]||'我';N[other()]=o[other()]||'TA';N.p=o.p||'猫咪'});return}
if(id0==='kf'){const v=$('key').value.trim(),l=fromLink(v),k=l?l[0]:v,E=$('kerr'),B=$('kgo');if(!/^\w{20,255}$/.test(k)){E.textContent='这不像一把钥匙，请检查有没有复制完整。';return}B.disabled=true;B.textContent='正在连接';E.textContent='';
try{const r=await api('',{key:k});if(!r.ok)throw bad(r);if((await r.json()).private!==true)throw new Stop('存数据的仓库是公开的，任何人都能看到。请先把它改成私密（Private）再连接。');connect(k,l?l[1]:'a');A.cfg()}catch(x){E.textContent=x instanceof Stop?x.message:'连不上 GitHub，换个网络再试试。';B.disabled=false;B.textContent='连接'}return}
if(id0!=='sf'||!open)return;const{col,id,pre,ph}=open,o={},E=$('serr');if(open.wait){E.textContent='照片还在处理，稍等一下再保存。';return}
for(const[k,,,ty,free]of F[col][1]){if(ty==='photos'){if(!free&&!ph.length){E.textContent='先选一张照片。';return}o.photos=ph;continue}const el=$('f-'+k);o[k]=k==='text'?el.value:el.value.trim();if((ty==='number'||ty==='num')&&o[k]!=='')o[k]=+o[k];if(String(o[k]).trim()===''&&!free){el.focus();return}}
if(col==='diary'){if(!o.text.trim()&&!ph.length){E.textContent='写一句，或者放张照片。';return}if(tagBad('form'))return}const tg=TG.form,x=S[col]&&one(col,id),added=ph.filter(k=>!(x&&pics(x).includes(k))),from=e.submitter?.getBoundingClientRect();if(added.length)queue(added);close();
if(col==='coin')return act(`存了 ${o.amt} 元`,()=>{const w=one('wishes',id);if(w)w.saved=(+w.saved||0)+o.amt});
if(col==='refill')return act('加好了',()=>{const s=one('stock',id);if(s){s.left=+(left(s)+o.amt).toFixed(2);s.at=today()}});
if(col==='stock')o.at=today();
if(col==='recipes'&&x)S.orders.forEach(r=>{if(r.rid===id&&!r.done)r.name=o.name});
act(x?'改好啦':'记下啦',()=>{if(x){if(x.dp&&o.d&&o.d!==x.d)delete x.dp;Object.assign(x,o)}else S[col].unshift({id:uid(),done:false,by:me,...pre,d:today(),t:clock(),...o});if(col==='diary')tagSave(x||S.diary[0],tg)},from)});

// ---------- 点按 ----------
const stepsOf=r=>String(r.steps||'').split('\n').map(s=>s.trim().replace(/^\d+[.、)）]\s*/,'')).filter(Boolean),ings=r=>String(r.ing||'').split(/[、,，;；\n]+/).map(s=>s.trim()).filter(Boolean);
const toShop=L=>{const have=new Set(S.shop.filter(x=>!x.done).map(x=>x.name)),need=[...new Set(L)].filter(n=>!have.has(n));S.shop.unshift(...need.map(name=>({id:uid(),name,by:me,done:false})));return need.length};
const readNotes=()=>{let k=0;S.notes.forEach(n=>{if(n.by!==me&&!n.read){n.read=true;k++}});if(k)save()};
const viewer=(L,i)=>{const x=L[i];open=null;dlg(`<div class="view"><div class="big1">${img(x.k,0,'照片')}</div><p>${h(x.t)}</p><div class="row">${L.length>1?btn('turn','‹',`data-v="-1" aria-label="上一张" ${i?'':'disabled'}`)+btn('turn','›',`data-v="1" aria-label="下一张" ${i<L.length-1?'':'disabled'}`):''}${btn('savepic','存到手机')}${btn('sheetany','修改',D_({c:x.c,id:x.id}))}</div></div>`);seeing={L,i}};
let seeing=null;const lookAt=()=>requestAnimationFrame(()=>$('page')?.scrollIntoView({behavior:calm()?'auto':'smooth',block:'nearest'}));
// 新增和改名；从修改面板里来的，加完回到那个面板
const tagDlg=(k,w='')=>{const back=w==='form'&&open?{o:open,g:TG.form,t:$('f-text').value,d:$('f-d').value}:null;if(!back)open=null;const own=myTags().some(t=>t.k===k)&&!TAG0.some(t=>t[0]===k);tagBack=back;dlg(`<form id="tf" data-k="${h(k)}" data-w="${w}"><h2 id="dt">${k?'给标签改个名':'加一个自己的标签'}</h2><input id="tn" maxlength="8" required autocomplete="off" placeholder="比如 旅行、看病、惊喜" value="${h(k?tagName(k):'')}"><p id="terr" class="hot" role="alert"></p><button class="btn">${k?'改好了':'加上'}</button>${own?btn('deltag','去掉这个标签','type="button"','link'):''}</form>`)};let tagBack=null;
const act2=(msg,f)=>{const o=tapped?.r;close();act(msg,f,o)};
const saveMeal=(name,by)=>{const r=S.recipes.find(x=>x.name===name);S.orders.unshift({id:uid(),done:true,by:me,d:day,t:clock(),name,meal:pad.meal,note:'',photos:[],...(r?{rid:r.id}:{})})};
const paySave=(x)=>S.spend.unshift({id:uid(),done:false,by:me,t:clock(),amt:x.amt,cat:x.cat,d:day,who:x.who,note:x.note||''});
const A={
tagon(b){const w=b.dataset.w,k=b.dataset.v,g=TG[w],t=textIn(w);if(g.on.includes(k))g.on=g.on.filter(x=>x!==k);else{g.on.push(k);if(k==='spend'&&!g.amt)g.amt=numIn(t,'spend');if(k==='kg'){if(!g.kg)g.kg=numIn(t,'kg');if(!g.who)g.who=t.includes(N.p)||g.on.includes('cat')?'c':me}}tagPaint(w);if(g.on.includes(k)&&(k==='spend'&&!g.amt||k==='kg'&&!g.kg))$(w+(k==='spend'?'-amt':'-kg')).focus()},
tagcat(b){const g=TG[b.dataset.w];g.cat=g.cat===b.dataset.v?'':b.dataset.v;const L=b.parentNode;L.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===g.cat))},
tagwho(b){TG[b.dataset.w].who=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))},
seetag(b){const k=b.dataset.v;if(view==='tags'){tagNow=k;more=60;render();$('room').scrollTop=0;return}tagNow=k;enter('tags')},
newtag(b){tagDlg('',b.dataset.w||'')},rentag(){tagDlg(tagNow)},
deltag(){const k=tagNow;close();tagNow='cat';act('标签去掉了，写过的话都还在',()=>S.set.tg=myTags().filter(t=>t.k!==k))},
gotit(b){const x=one('diary',b.dataset.id);act(x.got?'放回去了':'买到啦',()=>x.got=!x.got)},
drop(){drop?shutDrop():openDrop({el:document.querySelector('#p0 .date'),sel:'.date',r:null})},
root(b){if(drop)shutDrop();setRoot(+b.dataset.v)},back(){leave_()},
tap(b){const k=b.dataset.v;if(!$('dlg').open||DL.closing){pad={s:'',who:me,meal:mealNow()};scale=kg('c').at(-1)?.kg||0;scale=+(+scale).toFixed(1)}dlg(`<div class="pad quick" data-q="${k}">${QUICK[k]()}</div>`)},
log(b){const v=b.dataset.v;act2('记下啦',()=>S.catlog.unshift({id:uid(),d:day,t:clock(),kind:v,by:me,note:''}))},
catmood(b){const v=b.dataset.v;act2('记下啦',()=>setOne('catmood',day,{v:one('catmood',day)?.v===v?'':v,by:me,t:clock()}))},
kg(b){scale=Math.min(20,Math.max(.5,+(scale+ +b.dataset.v).toFixed(1)));$('kgv').textContent=scale.toFixed(1)},
kgok(){act2('记下啦',()=>S.weight.unshift({id:uid(),done:false,by:me,t:clock(),who:'c',kg:scale,d:day}))},
key(b){const k=b.dataset.v;let s=pad.s;if(k==='⌫')s=s.slice(0,-1);else if(k==='.'){if(!s.includes('.'))s=(s||'0')+'.'}else if(!/\.\d\d$/.test(s)&&s.replace('.','').length<7)s=s==='0'?k:s+k;pad.s=s;$('am').textContent=s||'0';$('khint').textContent=+s>0?'点一个分类就记好':'先按金额，再点分类就记好';document.querySelector('.kinds').classList.toggle('ready',+s>0)},
payer(b){pad.who=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))},
pay(b){if(!(+pad.s>0)){$('am').parentNode.animate([{transform:'none'},{transform:'translateX(8px)',offset:.4},{transform:'none'}],{duration:DUR(),easing:EASE});return}act2('记下啦',()=>paySave({amt:+pad.s,cat:b.dataset.v,who:pad.who}))},
again(b){const x=one('spend',b.dataset.id);if(x)act2('记下啦',()=>paySave({...x,amt:+x.amt,who:x.who==='ab'?'ab':me}))},
mood(b){const i=slot??nowSlot(),id=`${day}-${me}-${i}`,v=b.dataset.v;act2('记下啦',()=>setOne('mood',id,{d:day,v:one('mood',id)?.v===v?'':v,...(day===today()&&i===nowSlot()&&!one('mood',id)?{t:clock()}:{})}));slot=null},
sky(b){const i=slot??nowSlot(),id=`${day}-${me}-${i}`,v=b.dataset.v;act('天气记下啦',()=>setOne('mood',id,{d:day,wx:one('mood',id)?.wx===v?'':v}));A.tap({dataset:{v:'mood'}})},
slot(b){slot=+b.dataset.v;A.tap({dataset:{v:'mood'}})},
feel(b){const[y,m,d,,i]=b.dataset.id.split('-');day=[y,m,d].join('-');slot=+i;A.tap({dataset:{v:'mood'}})},feelcat(b){day=b.dataset.id;A.tap({dataset:{v:'cat'}})},
meal(b){pad.meal=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))},
dish(b){act2('记下啦',()=>saveMeal(b.dataset.v))},writefood(){sheet('orders',null,{done:true,meal:pad.meal,d:day})},
want(b){const n=b.dataset.v;act2('记下啦',()=>S.shop.unshift({id:uid(),name:n,by:me,done:false}))},
tonotes(){enter('notes')},toshop(){enter('care',0)},
todo(){dlg(`<div class="pad"><h2 id="dt">还有这些事</h2><div class="picks">${whisper(false).map(([w,v,p])=>`<button data-a="go" data-v="${v}" ${p===''?'':`data-s="${p}"`}>${h(w)}</button>`).join('')}</div></div>`)},
look(b){const d=b.dataset.v;enter('cal');day=d;month=d.slice(0,7);render();lookAt()},
homepic(){crop=null;const k=okPid(S.set.h)&&S.set.h;dlg(`<div class="pad"><h2 id="dt">这里放哪张照片？</h2><p class="dim">两台手机会一起换，照片只存在你们的私密仓库里。</p>${k?btn('recrop','调整现在这张的位置','','btn'):''}<label class="btn pickpic ${k?'alt':''}">${k?'换一张':'从相册选一张'}<input type="file" accept="image/*" id="hp"></label><p id="hpe" role="status"></p>${since()?btn('since','换一个开始数的日子','','btn alt'):''}${k?btn('homecat','先不放照片','','link'):''}</div>`)},
recrop(){cropDlg(S.set.h,cropOf(S.set.hp))},
cropok(){const c=crop;if(!c)return;if(c.k!==S.set.h)queue([c.k]);crop=null;close();act('换好啦',()=>{S.set.h=c.k;S.set.hp=c.v.map(n=>+n.toFixed(2)).join(' ')})},
homecat(){close();act('先收起来了',()=>{delete S.set.h;delete S.set.hp})},
since(){const L=S.days.filter(d=>d.date<=today()).sort((a,b)=>a.date<b.date?-1:1),s=since();dlg(`<div class="pad"><h2 id="dt">从哪天开始数？</h2><ul>${L.map(d=>`<li><button class="t" data-a="setsince" data-id="${h(d.id)}"><b>${h(d.name)}</b><small>${full(d.date)}，第 ${1-diff(d.date)} 天</small></button>${s===d?'<span class="tag">现在是它</span>':''}</li>`).join('')||none('先去纪念日里加一个日子。')}</ul></div>`)},
setsince(b){const id=b.dataset.id;close();act('换好了',()=>S.set.t=id)},
reroll(){roll++;render()},
plan(b){const d=b.dataset.id,w=S.wishes.find(x=>x.plan===d);act(w?'那再等等':'真好，又一起做到一件',()=>{if(w)S.wishes=S.wishes.filter(x=>x!==w);else S.wishes.push({id:uid(),name:PLAN[dayNo(d)%PLAN.length],cat:'想做',plan:d,done:true,on:d,by:me})})},
see(b){const{c,id,i,all}=b.dataset,cap=x=>[x.d||x.on?dsay(x):full(born(x.id)+'-01'),x.name||x.note||x.text].filter(Boolean).join('，'),of=x=>pics(x).map(k=>({k,c,id:x.id,t:cap(x)})),x=one(c,id);if(!x)return;
if(all){const L=album(all==='cat').flatMap(y=>pics(y.x).map(k=>({k,c:y.c,id:y.x.id,t:cap(y.x)})));viewer(L,Math.max(0,L.findIndex(y=>y.id===id)))}else viewer(of(x),+i||0)},
turn(b){viewer(seeing.L,seeing.i+ +b.dataset.v)},sheetany(b){sheet(b.dataset.c,b.dataset.id)},
async savepic(){const x=seeing.L[seeing.i],u=await bytes(x.k).catch(()=>null);if(!u)return;zipFile=new File([u],`我们家-${x.t.split('，')[0]}.jpg`,{type:'image/jpeg'});A.savezip()},
more(){more+=120;render()},
daystep(b){day=plus(day,+b.dataset.v);render()},
tab(b){sub[view]=+b.dataset.v;find='';cat='全部';render();$('room').scrollTop=0;$('room').querySelector('main').animate([{opacity:0},{opacity:1}],{duration:DUR(),easing:EASE})},chip(b){cat=b.dataset.v;render()},
go(b){enter(b.dataset.v,b.dataset.s)},
mon(b){month=months(month+'-01',+b.dataset.v).slice(0,7);if(view==='cal'||drop)day=today().startsWith(month)?today():month+'-01';render()},
day(b){day=b.dataset.v;slot=null;month=day.slice(0,7);render();lookAt()},
add(b){const{c,who,done}=b.dataset;sheet(c,null,{...(who?{who}:{}),...(done?{done:true}:{})})},edit(b){sheet(b.dataset.c,b.dataset.id)},noop(){},
coin(b){sheet('coin',b.dataset.id)},refill(b){sheet('refill',b.dataset.id)},close,
unph(b){open.ph.splice(+b.dataset.v,1);$('phs').innerHTML=phs();hydrate()},
del(b){const{c,id}=b.dataset;close();act('拿掉了',()=>{const x=one(c,id);if(c==='diary')for(const k of['spend','weight'])S[k]=S[k].filter(y=>y.from!==id);const o=x?.from&&one('diary',x.from);if(o)o.tags=(o.tags||[]).filter(k=>k!==(c==='spend'?'spend':'kg'));S[c]=S[c].filter(x=>x.id!==id)})},
undo(){$('toast').hidden=true;const u=undo;undo=null;u&&u()},pt(b){toast(b.dataset.v)},
recipe(b){const r=one('recipes',b.dataset.id);if(!r)return;const I=ings(r),T=stepsOf(r);dlg(`<div class="pad"><h2 id="dt" style="font-size:26px">${h(r.name)}</h2>${shots(r)}<p class="dim">${h([r.cat,r.mins&&r.mins+' 分钟',cook(r)&&`吃过 ${cook(r)} 次`].filter(Boolean).join('，'))}</p><div class="row">${btn('order','想吃这道',D_({id:r.id}),'btn')}${btn('sheetedit','修改',D_({id:r.id}),'btn alt')}</div>${I.length?`<div><h2>食材</h2><p>${h(I.join('、'))}</p></div>${btn('ing','食材加进购物清单',D_({id:r.id}),'btn alt')}`:''}${T.length?`<div><h2>流程</h2><ol>${T.map(s=>`<li>${h(s)}</li>`).join('')}</ol></div>`:''}${r.note?`<div><h2>心得</h2><p>${h(r.note)}</p></div>`:''}</div>`)},
sheetedit(b){sheet('recipes',b.dataset.id)},
order(b){const r=one('recipes',b.dataset.id);sheet('orders',null,{name:r.name,rid:r.id,...(b.dataset.d?{d:b.dataset.d}:{}),meal:new Date().getHours()<10?'午饭':'晚饭'})},
ing(b){const r=one('recipes',b.dataset.id);close();let n;act('加进购物清单了',()=>n=toShop(ings(r)));if(!n)toast('清单里都有了')},
ate(b){const o=one('orders',b.dataset.id);($('dlg').open?act2:act)(o.done?'放回去了':'记下啦',()=>o.done=!o.done)},
work(b){const{w,v}=b.dataset;act(`${N[w]}${md(day)}${v==='休'?'休息':'上班'}`,()=>setOne('work',day+'-'+w,{v}))},

tobuy(){let n;act('加进购物清单了',()=>n=toShop(S.stock.filter(x=>(lasts(x)??99)<=7).map(x=>x.name)));if(!n)toast('清单里都有了')},
tick(b){const x=one('shop',b.dataset.id);act(x.done?'放回去了':'买到了：'+x.name,()=>x.done=!x.done)},
sweep(){act('清掉了已买的',()=>S.shop=S.shop.filter(x=>!x.done))},
did(b){const c=one('chores',b.dataset.id);act(c.name+'做完了',()=>c.last=today())},
paid(b){const x=one('bills',b.dataset.id);act(x.rep==='不重复'?x.name+'办好了':x.name+'排到下一期了',()=>{if(x.rep==='不重复')S.bills=S.bills.filter(y=>y!==x);else{const k=x.rep==='每月'?1:12,from=x.due;let n=1;while(diff(months(from,k*n))<0)n++;x.due=months(from,k*n)}})},
wish(b){const w=one('wishes',b.dataset.id);act(w.done?'放回清单了':'打卡：'+w.name,()=>{w.done=!w.done;w.on=w.done?today():''})},
cfg(){open=null;const ys=[...new Set(COLS.flatMap(c=>S[c].map(x=>x.d||'')).filter(Boolean).map(d=>d.slice(0,4)))].sort().reverse();
dlg(`<div class="pad"><h2 id="dt">设置</h2>${C?`<p id="why" role="status">${h(why||state())}</p>${btn('invite','把专属链接发给对方','','btn')}<p class="dim">专属链接就是家门钥匙，拿到的人都能看到和修改全部内容，只发给对方一个人。</p>${btn('mine','复制我自己的链接','','btn alt')}<p class="dim">从主屏幕图标打开后，如果“今天”右上角显示“开始同步”，回 Safari 复制这个链接，再到图标里粘贴。</p>`:`<form id="kf" style="padding:0"><p>第一次使用：把在 GitHub 做好的钥匙粘贴到这里。收到对方专属链接的，直接粘贴链接。</p><label>钥匙或专属链接<input id="key" type="password" required autocomplete="off" autocapitalize="off" spellcheck="false"></label><p id="kerr" class="hot" role="alert"></p><button class="btn" id="kgo">连接</button></form>`}
<form id="nf" style="padding:0"><label>我的名字<input id="n-me" value="${h(S.set[me]||'')}" maxlength="10" autocomplete="off"></label><label>对方的名字<input id="n-ta" value="${h(S.set[other()]||'')}" maxlength="10" autocomplete="off"></label><label>猫咪的名字<input id="n-p" value="${h(S.set.p||'')}" maxlength="6" autocomplete="off"></label><button class="btn">保存名字</button></form>
${Object.keys(seeds()).some(k=>M[k]?.[0]===1)?btn('unseed','去掉自带的菜谱和清单','type="button"','btn alt')+'<p class="dim">只去掉你们没改过的，自己记的不会动。</p>':''}${btn('homepic','换“回忆”里的照片','type="button"','btn alt')}<div><p class="lab">对方今天放的，要等自己也放了才能看</p><div class="toggle full">${[['on','要等'],['off','直接看']].map(([v,t])=>btn('lk',t,`type="button" data-v="${v}" aria-pressed="${(S.set.lk==='off')===(v==='off')}"`,'')).join('')}</div></div><h2>备份</h2><p class="dim">把文字、支出表和照片原图打包成一个文件，存到“文件”或电脑里。</p><label>哪一年<select id="yr"><option value="">全部</option>${ys.map(y=>`<option>${y}</option>`).join('')}</select></label>${btn('backup','导出备份','','btn alt')}<p id="bk" role="status"></p>${C?btn('leave','这台手机停止同步','','link hot'):''}</div>`)},
async backup(b){const y=$('yr').value,P_=$('bk'),fs=[],T=new TextEncoder(),inY=x=>!y||(x.d||x.on||'').startsWith(y);b.disabled=true;
const label_={recipes:'菜谱',orders:'吃饭',diary:'日记',catphoto:N.p,vet:N.p+'健康',things:'东西',wishes:'一起做的事',notes:'悄悄话'},L=[];for(const c in label_)for(const x of S[c]){if(DATED.includes(c)&&!inY(x))continue;pics(x).forEach((k,i)=>L.push([k,`照片/${label_[c]}/${x.d||x.on||born(x.id)}-${String(x.name||'').replace(/[\\/:*?"<>|]/g,'').slice(0,20)}${k.slice(-5)}.jpg`]))}
let miss=0;for(let i=0;i<L.length;i++){if(P_.isConnected)P_.textContent=`正在收照片 ${i+1} / ${L.length}`;const u=await bytes(L[i][0]).catch(()=>null);if(u)fs.push([L[i][1],new Uint8Array(u)]);else miss++}
const csv=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"';
fs.push(['支出.csv',T.encode('\ufeff日期,金额,分类,谁付的,备注\r\n'+S.spend.filter(inY).sort((a,b)=>a.d<b.d?-1:1).map(s=>[s.d,+s.amt,csv(lab(s.cat)),csv(nm(s.who)),csv(s.note)].join(',')).join('\r\n'))]);
const out={};for(const c of COLS)out[c]=S[c].filter(x=>!DATED.includes(c)||c==='mood'||c==='work'||c==='catmood'?!y||!DATED.includes(c)||x.id.startsWith(y):inY(x));fs.push(['全部内容.json',T.encode(JSON.stringify({设置:S.set,...out},null,1))]);
zipFile=new File([zip(fs)],`我们家备份-${y||'全部'}-${today()}.zip`,{type:'application/zip'});if(!P_.isConnected)return;b.disabled=false;P_.innerHTML=`${miss?`有 ${miss} 张照片没取到，联网后再导出一次。`:''}打包好了，${(zipFile.size/1048576).toFixed(1)} MB。${btn('savezip','存下来','','btn wide')}`},
async savezip(){try{if(navigator.canShare?.({files:[zipFile]})){await navigator.share({files:[zipFile]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(zipFile);a.download=zipFile.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)},
async invite(){const url=link(other());try{if(navigator.share){await navigator.share({title:'我们家',url});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(url);close();toast('链接复制好了，粘贴发给对方')}catch(e){$('why').textContent='复制不了，请换 Safari 打开再试。'}},
unseed(){close();act('自带的内容去掉了',()=>{for(const k of Object.keys(seeds()))if(M[k]?.[0]===1){const[c,id]=k.split('/');S[c]=S[c].filter(x=>x.id!==id)}})},
async mine(){try{await navigator.clipboard.writeText(link(me));toast('复制好了');$('why').textContent='复制好了，别发给别人。'}catch(e){$('why').textContent='复制不了，请换 Safari 打开再试。'}},
leave(){C=null;ls.del(CFG);clearTimeout(timer);shas={};etag=undefined;try{history.replaceState(null,'',location.pathname)}catch(e){}show('off');close();toast('停止同步了，已有内容还在这台手机里')},
tip(){tip=1;ls.set('our-home-tip',1);render()}};
let zipFile;
document.addEventListener('click',e=>{if(e.target===$('shade2'))return shutDrop();if(e.target===$('dlg')){const r=$('dlg').getBoundingClientRect();return open||e.clientY>r.top?undefined:close()}const b=e.target.closest('[data-a]');if(!b)return;const inD=$('dlg').contains(b);tapped={el:b,sel:selOf(b),r:b.getBoundingClientRect()};if(inD&&DL.closing)return;A[b.dataset.a](b)});
document.addEventListener('input',e=>{if(e.target.id==='find'&&!e.isComposing){find=e.target.value;redraw()}});
document.addEventListener('compositionend',e=>{if(e.target.id==='find'){find=e.target.value;redraw()}});
let seen=today();document.addEventListener('visibilitychange',()=>{if(document.hidden){if(D.size)sync();return}if(seen!==today()){seen=today();day=seen;month=seen.slice(0,7);slot=null;if(drop)shutDrop();redraw()}sync()});addEventListener('online',()=>sync());

// 在“今天”顶上往下拉，日历跟着手指出来；松手太早就收回去。日历底下的小横条往上推也能收
let pull=null;const pullMove=e=>{if(!pull)return;const t=e.touches[0],d=t.clientY-pull.y;if(pull.up){if(e.cancelable)e.preventDefault();if(d<-24){pull=null;shutDrop()}return}
if(!pull.on&&(d<0||Math.abs(t.clientX-pull.x)>Math.abs(d))){if(Math.abs(d)+Math.abs(t.clientX-pull.x)>6)pull=null;return}if(e.cancelable)e.preventDefault();pull.d=d;
if(!pull.on&&d>14){pull.on=true;A.drop();DR.A.forEach(a=>a.pause())}if(pull.on)DR.A.forEach(a=>a.currentTime=Math.min(.98,Math.max(0,d-14)/320)*DUR())};
const pullEnd=e=>{const p=pull;pull=null;for(const[t,f]of[['touchmove',pullMove],['touchend',pullEnd],['touchcancel',pullEnd]])e.currentTarget.removeEventListener(t,f);if(!p?.on)return;if(p.d>80&&e.type==='touchend')DR.A.forEach(a=>a.play());else shutDrop()};
// 展开时页面会重画，所以监听要跟着手指按住的那个元素
document.addEventListener('touchstart',e=>{const t=e.touches[0],g=e.target.closest('.grab');pull=e.touches.length>1?null:g?{y:t.clientY,x:t.clientX,up:1}:!drop&&view==='home'&&root===0&&!$('dlg').open&&!typing()&&e.target.closest('#p0')&&$('p0').scrollTop<=0?{y:t.clientY,x:t.clientX}:null;if(pull){e.target.addEventListener('touchmove',pullMove,{passive:false});e.target.addEventListener('touchend',pullEnd);e.target.addEventListener('touchcancel',pullEnd)}},{passive:true});
// 键盘弹出时，面板和输入框都贴在键盘上面，不会被挡住
const typing=()=>!!document.activeElement?.closest?.('#say')&&/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName);
const typed=()=>{const q=$('q');$('say').classList.toggle('has',!!q.value.trim());q.style.height='auto';q.style.height=Math.min(140,q.scrollHeight)+'px'};
const fit=()=>{const v=window.visualViewport,a=$('app'),on=typing();a.classList.toggle('typing',on);if(!v)return;const k=Math.max(0,innerHeight-v.height-v.offsetTop);document.documentElement.style.setProperty('--kb',k>80?k+'px':'0px');document.documentElement.style.setProperty('--vh',v.height+'px');
const y=$('p0').scrollHeight-$('p0').scrollTop-$('p0').clientHeight;a.style.height=on?v.height+'px':'';a.style.bottom=on?'auto':'';a.style.transform=on&&v.offsetTop>0?`translateY(${v.offsetTop}px)`:'';if(on&&y<400)$('p0').scrollTop=1e6};
visualViewport?.addEventListener('resize',fit);visualViewport?.addEventListener('scroll',fit);
document.addEventListener('focusin',e=>{if(typing())fit()});document.addEventListener('focusout',e=>{if(e.target.closest?.('#say'))setTimeout(()=>typing()||fit(),120)});
document.addEventListener('input',e=>{if(e.target.id==='q')typed();const w=e.target.dataset?.w,n=e.target.dataset?.n;if(w&&n){TG[w][n]=e.target.value.trim().replace('。','.').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));$(w+'-err').textContent=''}});
// 点发送和改正时不抢走输入框，键盘不会忽上忽下
for(const t of['pointerdown','mousedown'])document.addEventListener(t,e=>{if(typing()&&e.target.closest('#say button'))e.preventDefault()});
fit();
// ---------- 启动 ----------
// book.js 载入后才开始
const boot=async()=>{try{const b=await get('s','book');if(b){M=b.M||{};D=new Set(b.D);shas=b.shas||{}}}catch(e){toast('这个浏览器不让保存内容，请用 Safari 的普通模式打开')}
const inv=fromLink(location.href);if(!inv&&!C&&seed())keep();S=unflat();document.body.classList.add('on');if(inv&&(!C||C.k!==inv[0]))connect(...inv);else{if(C)try{history.replaceState(null,'',link(C.w))}catch(e){}sync()}
RM=layer($('room'));DL=layer($('dlg'),$('shade'));DR=layer($('drop'),$('shade2'));setRoot(0);render();try{navigator.storage?.persist?.()}catch(e){}
// 有新版时，等软件切到后台、内容都同步好了再换，不打断正在做的事
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;let fresh=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{fresh=had});
const reg=await navigator.serviceWorker.register('sw.js').catch(()=>null);document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg?.update().catch(()=>{});else if(fresh&&!open&&!busy&&!D.size)location.reload()})}};
