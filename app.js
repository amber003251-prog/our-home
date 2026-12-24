'use strict';
// ---------- 界面状态 ----------
const V=[['home','家','#bfe6f4','M3 11 12 4l9 7M5.5 10v10h13V10M10 20v-6h4v6'],['eat','吃饭','#ffc83d','M4 11h16a8 8 0 0 1-16 0ZM8 21h8M9 4v3M15 4v3'],['cat','','#d9b8e8','M5 4l3 3h8l3-3v9a7 7 0 0 1-14 0zM9.500 12v.1M14.500 12v.1M10.500 16h3'],['cal','日历','#8fd0ea','M4 6h16v14H4zM4 10.5h16M8.5 3v4M15.5 3v4'],['spend','记账','#a9d5a0','M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7l11-3v3M16 13.500h.1'],['care','家务','#7cc8c3','M5 3h14v18H5zM8 6.5h2M12 18a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'],['days','','#ff9a85',''],['things','','#8fb4f2',''],['wishes','','#c53f30',''],['notes','','#ffd9d0','']];
const TITLE={eat:'吃饭',cal:'日历',spend:'支出记录',care:'小管家',days:'我们的日子',things:'东西在哪',wishes:'一起做的事',notes:'悄悄话'};
const TAB={eat:['菜谱','点餐','每天吃的'],cat:['今天','余粮','健康','相册'],care:['购物','家务','到期'],days:['纪念日','日记','体重']};
let view='home',sub={eat:0,cat:0,care:0,days:0},find='',cat='全部',undo=null,tt,open=null,day=today(),month=day.slice(0,7),tip=ls.get('our-home-tip'),slot=null;
const other=()=>me==='a'?'b':'a',one=(c,id)=>S[c].find(x=>x.id===id);
const setOne=(c,id,o)=>{const x=one(c,id);if(x)Object.assign(x,o);else S[c].push({id,...o})};
const toast=(m,u)=>{const t=$('toast');undo=u;t.innerHTML=`<span>${h(m)}</span>${u?'<button data-a="undo">撤销</button>':''}`;t.style.paddingRight=u?'':'16px';t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,6000)};
const act=(msg,f)=>{f();const ch=save();render();toast(msg,()=>revert(ch))};

// 心情和天气：每人每天早、中、晚各记一次
const SLOT=['早上','中午','晚上'],nowSlot=()=>{const x=new Date().getHours();return x<11?0:x<17?1:2};
const felt=(d,w)=>[0,1,2].map(i=>one('mood',`${d}-${w}-${i}`)),last=(d,w,k)=>felt(d,w).reduce((p,x)=>x?.[k]||p,'');
// ---------- 小零件 ----------
const pill=()=>`<button class="sync ${st}" id="sync" data-a="cfg" aria-label="设置和同步"><i></i><span>${label()}</span></button>`;
const btn=(a,t,d='',c='mini')=>`<button class="${c}" data-a="${a}" ${d}>${t}</button>`,D_=(o)=>Object.entries(o).map(([k,v])=>`data-${k}="${h(v)}"`).join(' ');
const li=(col,x,left,small,right,name)=>`<li class="${x.done?'done':''}">${left||''}<button class="t" data-a="edit" ${D_({c:col,id:x.id})}><span>${h(name??x.name)}</span>${small?`<small>${small}</small>`:''}</button>${right||''}</li>`;
const ck=(a,id,l,c='')=>`<button class="ck" data-a="${a}" ${D_({id,c})} aria-label="${h(l)}"><i></i></button>`;
const none=t=>`<p class="none">${t}</p>`,addb=(c,t,d='')=>btn('add',t,`data-c="${c}" ${d}`,'btn wide');
const tag=(n,lim)=>`<span class="tag ${n<=lim?'hot':''}">${when(n)}</span>`;
const thumb=x=>pics(x)[0]?img(pics(x)[0],1).replace('<img','<img class="pic"'):'';
const shots=x=>pics(x).length?`<div class="shots">${pics(x).map(k=>img(k,0,'照片')).join('')}</div>`:'';
const chips=(L,a='chip')=>`<div class="chips">${['全部',...L].map(c=>btn(a,c,`data-v="${c}" aria-pressed="${c===cat}"`,'')).join('')}</div>`;
const ul=a=>a.length?`<ul>${a.join('')}</ul>`:'';
const stepper=(a,t,next)=>`<div class="step">${btn(a,'‹','data-v="-1" aria-label="往前"','')}<b>${t}</b>${btn(a,'›',`data-v="1" aria-label="往后" ${next?'':'disabled'}`,'')}</div>`;
const moodRow=(set,cur,a,c)=>`<div class="moods">${Object.keys(set).map(m=>btn(a,face(m,c)+m,`data-v="${m}" aria-pressed="${m===cur}"`,'')).join('')}</div>`;
const plate=r=>art({look:r.cat==='汤'?'汤':r.cat==='主食'?'面':'炒菜',col:{荤菜:'棕',素菜:'绿',汤:'白',甜点:'黄'}[r.cat]||'红'});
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
return`<svg class="line" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="体重变化，从 ${v[0]} 到 ${v.at(-1)} 公斤"><path d="M14 ${H-34}H${W-14}" stroke="var(--line)"/><path d="M${pts.join('L')}" fill="none" stroke="#23806f" stroke-width="2.500" stroke-linejoin="round"/>${L.map((x,i)=>`<g data-a="pt" data-v="${h(full(x.d)+'，'+x.kg+' 公斤')}" style="cursor:pointer"><circle cx="${X(x).toFixed(1)}" cy="${Y(+x.kg).toFixed(1)}" r="16" fill="transparent"/><circle cx="${X(x).toFixed(1)}" cy="${Y(+x.kg).toFixed(1)}" r="${i===L.length-1||L.length<25?4.5:0}" fill="#23806f" stroke="var(--bg)" stroke-width="2"/></g>`).join('')}<text x="14" y="${H-12}">${md(L[0].d)}</text><text x="${W-14}" y="${H-12}" text-anchor="end">${md(z.d)}</text></svg>`};
const weights=(w,t)=>{const L=kg(w);return`<div class="row between"><h2 class="s">${h(t)}</h2>${btn('add','记体重',D_({c:'weight',who:w}))}</div>${L.length?line(L)+ul([...L].reverse().slice(0,6).map((x,i,A)=>{const p=A[i+1]||L[L.indexOf(x)-1],k=p?x.kg-p.kg:0;return li('weight',x,'',full(x.d),k?`<span class="tag">${k>0?'多了':'少了'} ${Math.abs(k).toFixed(2).replace(/0$/,'')}</span>`:'',x.kg+' 公斤')})):`<p class="dim">还没有记录。</p>`}`};
const mealRow=o=>li('orders',o,ck('ate',o.id,(o.done?'取消':'吃过了')+o.name),h([o.meal,o.by&&nm(o.by)+(o.done?'记的':'点的'),o.note].filter(Boolean).join('，')),thumb(o)||(o.rid&&one('recipes',o.rid)?btn('recipe','看做法',D_({id:o.rid})):''));

// ---------- 页面 ----------
const P={
home(){const t=today(),x=last(t,me,'wx'),A=alerts(),nw=S.notes.filter(n=>n.by!==me&&!n.read).length,td=S.orders.filter(o=>o.d===t&&!o.done),nd=S.days.map(d=>[d,diff(nextOf(d))]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1])[0],sp=S.spend.filter(s=>s.d.startsWith(t.slice(0,7))).reduce((a,s)=>a+ +s.amt,0),buy=S.shop.filter(x=>!x.done).length,pe=logs(t,'撒尿').length,dn=S.wishes.filter(w=>w.done).length;
const room=(k,ti,s)=>`<button class="room" style="--c:${V.find(x=>x[0]===k)[2]}" data-a="go" data-v="${k}"><span><b>${h(ti)}</b><small>${h(s)}</small></span>${ROOM[k]}</button>`;
return`<div class="sky"><div class="w"><div class="top"><div><h1>我们家</h1><button class="wx" data-a="go" data-v="cal">${wxi(x)}<span>${md(t)} ${wk(t)}${x?'，'+h(x):''}，${rest(t,me)?'休息':'上班'}</span></button></div>${pill()}</div></div><div class="hill"></div><div class="w"><div class="house"><button class="roof" data-a="go" data-v="wishes">${ROOF}<span><b>一起做的事</b><small>${S.wishes.length?`打卡 ${dn} / ${S.wishes.length}`:'列一张两个人的清单'}</small></span></button><div class="rooms">${room('eat','吃饭',td.length?'今天点了'+td[0].name:`${S.recipes.length} 道菜谱`)+room('cat',N.p,pe?`今天撒尿 ${pe} 次`:'今天还没记')+room('days','我们的日子',nd?nd[0].name+when(nd[1]):'记下重要的日子')+room('spend','支出',`本月 ${money(sp)} 元`)+room('care','小管家',`要买 ${buy} 样`)+room('things','东西在哪',`记了 ${S.things.length} 样`)}</div></div></div></div>
<main class="w"><ul><li><button class="t" data-a="go" data-v="notes"><b>悄悄话</b><small>${nw?h(N[other()])+`给你留了 ${nw} 张纸条`:'给'+h(N[other()])+'留张纸条'}</small></button>${nw?'<span class="tag hot">有新的</span>':''}</li><li><button class="t" data-a="day" data-v="${t}"><b>今天这一页</b><small>${(n=>n?`心情和天气记了 ${n} 次`:'心情和天气还没记')(felt(t,me).filter(x=>x?.v||x?.wx).length)}</small></button></li></ul><h2 class="s">最近要留意</h2>${ul(A.map(n=>`<li><button class="t" data-a="go" data-v="${n[2]}" ${n[3]===undefined?'':`data-s="${n[3]}"`}>${h(n[0])}</button>${tag(n[1],0)}</li>`))||none('这几天没有要操心的事。')}</main>`},
eat(){const t=today();if(sub.eat===0){const q=find.trim().toLowerCase(),L=S.recipes.filter(r=>(cat==='全部'||r.cat===cat)&&(r.name+(r.ing||'')).toLowerCase().includes(q));return`<input id="find" type="search" aria-label="找菜谱" placeholder="找菜名或食材" value="${h(find)}">${chips(['荤菜','素菜','汤','主食','甜点','其他'])}${addb('recipes','记一道菜')}<div class="grid">${L.map(r=>`<button class="dish" data-a="recipe" ${D_({id:r.id})}><span class="ph">${pics(r)[0]?img(pics(r)[0],0):plate(r)}</span><b>${h(r.name)}</b><small class="dim">${cook(r)?`吃过 ${cook(r)} 次`:'还没吃过'}${r.mins?`，${h(r.mins)} 分钟`:''}</small></button>`).join('')}</div>${L.length?'':none(S.recipes.length?'没找到这道菜。':'做过的好菜一道道记在这里，以后就能点餐了。')}`}
if(sub.eat===1){const L=S.orders.filter(o=>!o.done&&o.d>=plus(t,-1)).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),ds=[...new Set(L.map(o=>o.d))];return`${ds.map(d=>`<h2 class="s">${d===t?'今天':md(d)+' '+wk(d)}</h2>${ul(L.filter(o=>o.d===d).map(mealRow))}`).join('')||none('还没有人点餐。去“菜谱”里挑一道，点“点这道”。')}${L.length?'<p class="dim" style="margin-top:12px">吃过了点圆圈，会记进“每天吃的”。</p>':''}${addb('orders','点一道菜谱里没有的')}`}
const L=S.orders.filter(o=>o.done).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0),ds=[...new Set(L.map(o=>o.d))].slice(0,60);return`${addb('orders','记一顿',`data-done="1"`).replace('btn wide','btn wide" style="margin-top:0')}${ds.map(d=>`<h2 class="s">${d===t?'今天':md(d)+' '+wk(d)}</h2>${ul(L.filter(o=>o.d===d).map(mealRow))}`).join('')||none('每天吃了什么，写一句或拍张照都行。')}`},
cat(){const t=today(),s=sub.cat;if(s===1)return`${ul([...S.stock].sort((a,b)=>(lasts(a)??999)-(lasts(b)??999)).map(x=>{const n=lasts(x);return li('stock',x,'',h(`大约剩 ${+left(x).toFixed(1)} ${x.unit}`+(+x.daily>0?`，每天用 ${x.daily} ${x.unit}`:'')),`${n!==null?`<span class="tag ${n<=7?'hot':''}">${n?`够 ${n} 天`:'该买了'}</span>`:''}${btn('refill','加货',D_({id:x.id}))}`)}))||none('猫粮、猫砂、罐罐都可以记，会估算还能用几天。')}${S.stock.some(x=>(lasts(x)??99)<=7)?btn('tobuy','把快用完的加进购物清单','','btn alt wide'):''}${addb('stock','加一样存货')}`;
if(s===2){const w=swing(),L=[...S.vet].sort((a,b)=>a.d<b.d?1:-1);return`${Math.abs(w)>=5?`<section class="ago"><h2>近一个月体重${w>0?'涨':'掉'}了 ${Math.abs(w).toFixed(1)}%</h2><p>变化有点大，留意一下吃饭和精神，不放心就问问医生。</p></section>`:''}${weights('c',N.p+'的体重')}<h2 class="s">疫苗、驱虫、看病</h2>${ul(L.map(v=>li('vet',v,'',h([full(v.d),v.note].filter(Boolean).join('，')),thumb(v)+(v.next&&!L.some(x=>x.name===v.name&&x.d>v.d)?tag(diff(v.next),7):''))))||'<p class="dim">还没有记录。</p>'}${addb('vet','记一次')}<p class="dim" style="margin-top:14px">猫咪频繁蹲盆却尿很少或尿不出来，是急症，要马上去医院。</p>`}
if(s===3){const L=[...S.catphoto].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0),ms=[...new Set(L.map(x=>x.d.slice(0,7)))];return ms.map(m=>`<h2 class="s">${pd(m).getFullYear()}年${+m.slice(5)}月</h2><div class="album">${L.filter(x=>x.d.startsWith(m)).flatMap(x=>pics(x).slice(0,1).map(k=>`<button data-a="edit" ${D_({c:'catphoto',id:x.id})}>${img(k,1,N.p)}<small>${+x.d.slice(8)}日</small></button>`)).join('')}</div>`).join('')||none(h(N.p)+'的照片会按月排在这里。')}
const d=day,ph=S.catphoto.filter(x=>x.d===d),mo=one('catmood',d)?.v,L=logs(d),c=k=>logs(d,k).length,old=S.catphoto.filter(x=>x.d<d&&x.d.slice(5)===d.slice(5));
return`${stepper('daystep',d===t?'今天':md(d)+' '+wk(d),d<t)}${ph.length?ph.map(x=>`<button class="hero" style="margin-bottom:10px" data-a="edit" ${D_({c:'catphoto',id:x.id})}>${img(pics(x)[0],0,N.p)}${x.note?`<span>${h(x.note)}</span>`:''}</button>`).join('')+btn('add','再加一张','data-c="catphoto"','link'):`<button class="hero" data-a="add" data-c="catphoto">${BIGCAT}<span>放一张${d===t?'今天':'这天'}的照片</span></button>`}
<h2 class="s">${h(N.p)}的心情</h2>${moodRow(CATMOOD,mo,'catmood',1)}
<div class="count">${['撒尿','便便'].map(k=>btn('log',`<b>${c(k)}</b><small>${k}，点一下加一次</small>`,`data-v="${k}"`,'')).join('')}</div><div class="row">${btn('feed','喂罐罐','data-v="罐罐"','btn')}${btn('feed','喂别的','data-v="猫粮"','btn alt')}</div>
${ul(L.map(x=>li('catlog',x,`<span class="dim">${h(x.t)}</span>`,h(x.note||''),`<button class="mini" data-a="del" ${D_({c:'catlog',id:x.id})}>删除</button>`,x.kind)))}
${old.length?`<h2 class="s">往年的今天</h2>${old.map(x=>`<p class="dim">${full(x.d)}${x.note?'，'+h(x.note):''}</p><div class="hero" style="margin-bottom:10px">${img(pics(x)[0],0,N.p)}</div>`).join('')}`:''}`},
cal(){const t=today(),f=pd(month+'-01'),n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate(),pad=(f.getDay()+6)%7,d=day;
const cell=i=>{const c=month+'-'+p2(i+1),x=last(c,me,'wx')||last(c,other(),'wx'),r=rest(c,me),mk=HOL[c]||MAKEUP.includes(c)||one('work',c+'-'+me),fs=['a','b'].map(w=>last(c,w,'v')).filter(Boolean);return`<button data-a="day" data-v="${c}" class="${r?'off':''} ${c===t?'now':''}" aria-pressed="${c===d}" aria-label="${md(c)}${r?'休息':'上班'}"><b>${i+1}</b>${mk?`<em>${r?'休':'班'}</em>`:''}${wxi(x)}<span class="fs">${fs.map(m=>face(m)).join('')}</span>${dates(c).length?'<u></u>':''}</button>`};
const sl=slot??nowSlot(),mine=felt(d,me),his=felt(d,other()),fd=S.diary.filter(e=>e.d===d),od=S.orders.filter(o=>o.d===d),sp=S.spend.filter(s=>s.d===d),cp=S.catphoto.filter(p=>p.d===d),cm=one('catmood',d)?.v;
return`${stepper('mon',`${f.getFullYear()}年${f.getMonth()+1}月`,true)}<div class="cal">${'一二三四五六日'.split('').map(w=>`<span>${w}</span>`).join('')}${'<span></span>'.repeat(pad)}${Array.from({length:n},(_,i)=>cell(i)).join('')}</div><p class="dim" style="margin-top:8px">绿色是${h(N[me])}休息的日子，红点是纪念日。${f.getFullYear()===2027?'':'法定节假日目前只有 2027 年的，其他年份按周末算。'}</p>
<h2 class="s" id="page">${md(d)} ${wk(d)}${HOL[d]?'，'+HOL[d]:MAKEUP.includes(d)?'，调休上班':''}</h2><ul>${dates(d).map(e=>`<li><b class="t">${h(e.name)}</b>${isYear(e)&&pd(d).getFullYear()>pd(e.date).getFullYear()?`<span class="tag">第 ${pd(d).getFullYear()-pd(e.date).getFullYear()} 年</span>`:''}</li>`).join('')}
${['a','b'].map(w=>`<li><div class="t">${h(N[w])}</div><div class="toggle">${['上班','休'].map(v=>btn('work',v==='休'?'休息':v,`${D_({w,v:v==='休'?'休':'班'})} aria-pressed="${rest(d,w)===(v==='休')}"`,'')).join('')}</div></li>`).join('')}</ul>
${d<=t?`<h2 class="s">${h(N[me])}的心情和天气</h2><div class="toggle" style="margin:8px 0">${SLOT.map((s,i)=>btn('slot',s+(mine[i]?.v||mine[i]?.wx?' ✓':''),`data-v="${i}" aria-pressed="${i===sl}" style="flex:1"`,'')).join('')}</div>${moodRow(MOOD,mine[sl]?.v,'mood')}<div class="moods">${WX.map(k=>btn('sky',wxi(k)+k,`data-v="${k}" aria-pressed="${k===mine[sl]?.wx}"`,'')).join('')}</div>`:''}${his.some(x=>x?.v||x?.wx)?`<h2 class="s">${h(N[other()])}的心情和天气</h2><ul>${his.map((x,i)=>x?.v||x?.wx?`<li><span class="dim">${SLOT[i]}</span>${face(x.v)}<span>${h(x.v||'')}</span><span class="tag wx">${wxi(x.wx)}${h(x.wx||'')}</span></li>`:'').join('')}</ul>`:''}
${cp.length||cm?`<h2 class="s">${h(N.p)}</h2>${cm?`<div class="row" style="margin-bottom:8px">${face(cm,1)}<span>${h(cm)}，撒尿 ${logs(d,'撒尿').length} 次</span></div>`:''}${cp.map(p=>`<div class="hero" style="margin-bottom:8px">${img(pics(p)[0],0,N.p)}</div>`).join('')}`:''}
${od.length?`<h2 class="s">吃了什么</h2>${ul(od.map(mealRow))}`:''}${sp.length?`<h2 class="s">花了 ${money(sp.reduce((a,s)=>a+ +s.amt,0))} 元</h2>${ul(sp.map(spendRow))}`:''}${fd.map(entry).join('')}
<div class="row" style="margin-top:16px;flex-wrap:wrap">${btn('add','写日记','data-c="diary"')}${btn('add','记一顿','data-c="orders" data-done="1"')}${btn('add','记一笔','data-c="spend"')}${btn('add','加纪念日','data-c="days"')}</div>`},
spend(){const m=month,L=S.spend.filter(s=>s.d.startsWith(m)).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.id<b.id?1:-1),tot=a=>a.reduce((x,s)=>x+ +s.amt,0),T=tot(L),pm=months(m+'-01',-1).slice(0,7),pt=tot(S.spend.filter(s=>s.d.startsWith(pm))),cs=Object.entries(L.reduce((o,s)=>(o[s.cat]=(o[s.cat]||0)+ +s.amt,o),{})).sort((a,b)=>b[1]-a[1]),yr=tot(S.spend.filter(s=>s.d.startsWith(m.slice(0,4))));
return`${stepper('mon',`${m.slice(0,4)}年${+m.slice(5)}月`,m<today().slice(0,7))}<p class="sum">${money(T)} 元</p><p class="dim">${pt?`上个月 ${money(pt)} 元，`:''}今年一共 ${money(yr)} 元</p>${addb('spend','记一笔')}${cs.length?`<div class="bars">${cs.map(([c,v])=>`<div><span>${h(c==='猫咪'?N.p:c)}</span><i style="width:${Math.max(1,v/cs[0][1]*100)}%"></i><span>${money(v)}</span></div>`).join('')}</div><p class="dim">${['a','b','ab'].map(w=>[w,tot(L.filter(s=>s.who===w))]).filter(x=>x[1]).map(x=>`${h(nm(x[0]))}付了 ${money(x[1])} 元`).join('，')}</p>`:''}${ul(L.map(spendRow))||none('这个月还没有支出。')}`},
care(){const s=sub.care;if(s===0){const L=[...S.shop].sort((a,b)=>!!a.done-!!b.done);return`<form class="row" id="quick"><input id="qi" aria-label="要买什么" placeholder="要买什么" autocomplete="off" enterkeyhint="done" required><button class="btn" style="flex:none">加上</button></form><div style="height:8px"></div>${ul(L.map(x=>li('shop',x,ck('tick',x.id,(x.done?'取消勾选':'买到了')+x.name),h(nm(x.by))+'加的')))||none('没有要买的。')}${L.some(x=>x.done)?btn('sweep','清掉已买的','','link'):''}`}
if(s===1)return`${ul([...S.chores].sort((a,b)=>cn(a)-cn(b)).map(c=>li('chores',c,ck('did',c.id,'做完了'+c.name),`${h(nm(c.who))}，每 ${h(c.every)} 天一次`,tag(cn(c),0))))}${S.chores.length?'<p class="dim" style="margin-top:12px">做完点圆圈，会自动排下一次。</p>':none('还没有家务。')}${addb('chores','加一件家务')}`;
return`${ul([...S.bills].sort((a,b)=>diff(a.due)-diff(b.due)).map(b=>li('bills',b,ck('paid',b.id,'办好了'+b.name),h([full(b.due),b.rep,b.note].filter(x=>x&&x!=='不重复').join('，')),tag(diff(b.due),7))))}${S.bills.length?'<p class="dim" style="margin-top:12px">办好点圆圈，每月、每年的会自动排到下一期。</p>':none('水电费、保险、证件都可以记在这里。')}${addb('bills','加一个到期提醒')}`},
days(){if(sub.days===2)return weights(me,N[me]+'的体重')+'<div style="height:16px"></div>'+weights(other(),N[other()]+'的体重');
if(sub.days===0){const L=S.days.map(d=>[d,nextOf(d)]).sort((a,b)=>{const x=diff(a[1]),y=diff(b[1]);return(x<0)-(y<0)||x-y});return`${ul(L.map(([d,n])=>{const k=diff(n),y=pd(n).getFullYear()-pd(d.date).getFullYear(),all=-diff(d.date);return`<li><button class="t" data-a="edit" ${D_({c:'days',id:d.id})}><b>${h(d.name)}</b><small>${full(n)}${isYear(d)&&y>0?`，第 ${y} 年`:''}${isYear(d)&&all>0?`，已经 ${all} 天`:''}</small></button><span class="big">${k===0?'<b style="font-size:40px">今天</b>':`${k<0?'过了':'还有'}<b>${Math.abs(k)}</b>天`}</span></li>`}))||none('在一起、结婚、生日、第一次旅行，都记在这里。')}${addb('days','加一个日子')}`}
const t=today(),old=S.diary.filter(e=>e.d<t&&e.d.slice(5)===t.slice(5));return`${old.map(e=>`<section class="ago"><h2>${pd(t).getFullYear()-pd(e.d).getFullYear()===1?'去年':pd(e.d).getFullYear()+'年'}的今天</h2><p>${h(e.text)}</p>${shots(e)}</section>`).join('')}${addb('diary','写一句今天')}${[...S.diary].sort((a,b)=>a.d<b.d?1:-1).slice(0,120).map(entry).join('')||none('还没有日记。')}`},
things(){return`<input id="find" type="search" aria-label="找东西" placeholder="找什么？比如 感冒灵、抽屉" value="${h(find)}">${chips(['药品','食品','证件','杂物'])}${ul(S.things.filter(t=>(cat==='全部'||t.cat===cat)&&(t.name+t.place+t.cat).toLowerCase().includes(find.trim().toLowerCase())).sort((a,b)=>(a.exp||'9')<(b.exp||'9')?-1:1).map(t=>li('things',t,thumb(t),h(t.place),t.exp?(diff(t.exp)<=30?tag(diff(t.exp),14):`<span class="tag dim">${pd(t.exp).getFullYear()}年${pd(t.exp).getMonth()+1}月到期</span>`):'')))||none(S.things.length?'没找到，换个词试试。':'东西放在哪、什么时候过期，记下来就不用翻箱倒柜。')}${addb('things','记一样东西')}`},
wishes(){const L=S.wishes.filter(w=>cat==='全部'||w.cat===cat).sort((a,b)=>!!a.done-!!b.done),dn=S.wishes.filter(w=>w.done).length;return`${S.wishes.length?`<p class="sum">${dn} / ${S.wishes.length}</p><p class="dim">件已经一起打卡</p>`:''}${chips(['想做','想去','想看','想买'])}${ul(L.map(w=>{const g=+w.goal||0,s=+w.saved||0;return`<li class="${w.done?'done':''}">${ck('wish',w.id,(w.done?'取消打卡':'打卡')+w.name)}<button class="t" data-a="edit" ${D_({c:'wishes',id:w.id})}><span>${h(w.name)}</span><small style="text-decoration:none">${w.done&&w.on?full(w.on)+'打卡':h(w.cat)+(g?`，攒了 ${money(s)} / ${money(g)} 元`:'')}</small>${g&&!w.done?`<div class="bar" style="width:100%"><i style="width:${Math.min(100,s/g*100)}%"></i></div>`:''}</button>${w.done?(pics(w).length?thumb(w):btn('edit','放照片',D_({c:'wishes',id:w.id}))):g?btn('coin','存一笔',D_({id:w.id})):''}</li>`}))||none('想一起做的事一件件列出来，做完就打钩。')}${addb('wishes','加一件想一起做的事')}`},
notes(){return`${addb('notes','给'+h(N[other()])+'写一张').replace('btn wide','btn wide" style="margin-top:0')}${S.notes.map(n=>`<button class="entry" data-a="${n.by===me?'edit':'noop'}" ${D_({c:'notes',id:n.id})}><small class="dim">${md(n.d)} ${h(n.t)}，${h(nm(n.by))}写的${n.by===me?(n.read?'，看过了':'，还没看'):''}</small><br>${h(n.text)}${shots(n)}</button>`).join('')||none('留一句话，对方打开软件就能看到。')}`}};
const spendRow=s=>li('spend',s,'',h([md(s.d),nm(s.who)+'付',s.note].filter(Boolean).join('，')),`<b>${money(s.amt)}</b>`,s.cat==='猫咪'?N.p:s.cat);
const entry=e=>`<div class="entry"><button class="t" style="text-align:left;width:100%" data-a="edit" ${D_({c:'diary',id:e.id})}><small class="dim">${full(e.d)}，${h(nm(e.by))}</small><br>${h(e.text)}</button>${shots(e)}</div>`;
const tips=()=>/MicroMessenger/i.test(navigator.userAgent)?'<div class="tip"><div class="w">请点右上角的“…”，选“在 Safari 中打开”。</div></div>':/iPhone/.test(navigator.userAgent)&&!navigator.standalone&&C&&!tip?'<div class="tip"><div class="w"><span>点 Safari 的分享按钮，选“添加到主屏幕”，以后像软件一样打开。</span><button data-a="tip">知道了</button></div></div>':'';
const render=()=>{const x=V.find(v=>v[0]===view),red=view==='wishes';$('app').innerHTML=tips()+(view==='home'?P.home():`<header class="${red?'red':''}" style="--c:${x[2]}"><div class="w"><div class="top"><h1>${h(view==='cat'?N.p:TITLE[view])}</h1>${pill()}</div>${TAB[view]?`<div class="tabs">${TAB[view].map((t,i)=>btn('tab',t,`data-v="${i}" aria-pressed="${sub[view]===i}"`,'')).join('')}</div>`:''}</div></header><main class="w">${P[view]()}</main>`);
$('nav').innerHTML=V.filter(v=>v[3]).map(v=>`<button data-a="go" data-v="${v[0]}" style="--c:${v[2]}" ${v[0]===view?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${v[3]}"/></svg>${h(v[1]||N.p)}</button>`).join('');hydrate()};
const redraw=()=>{const a=document.activeElement?.id,q=$('qi')?.value,y=scrollY,p=$('find')?.selectionStart;render();if(q)$('qi').value=q;if(a==='qi'||a==='find'){const e=$(a);if(e){e.focus();if(a==='find')e.setSelectionRange(p,p)}}scrollTo(0,y)};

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
days:['日子',[NAME,['date','日期','','date'],['rep','重复','每年|只有一次']]],diary:['日记',[['text','写点什么','','area'],DAY,PH]],
things:['东西',[NAME,['place','放在哪'],['cat','分类','药品|食品|证件|杂物'],['exp','过期日子','','date',1],PH]],
wishes:['想一起做的事',[['name','什么事'],['cat','分类','想做|想去|想看|想买'],['goal','要攒多少钱（元）','','num',1],['saved','已经攒了（元）','','num',1],PH]],coin:['存一笔',[['amt','这次存多少（元）','','num']]]};
const lab=o=>o==='c'||o==='猫咪'?N.p:['a','b','ab'].includes(o)?nm(o):o;
const dlg=t=>{const d=$('dlg');d.innerHTML=t;if(!d.open)d.showModal();d.scrollTop=0;hydrate()};
const phs=()=>open.ph.map((k,i)=>`<div>${img(k,1,'照片')}<button type="button" data-a="unph" data-v="${i}" aria-label="去掉这张"><i>×</i></button></div>`).join('');
const sheet=(col,id,pre={})=>{const[t,fs]=F[col],x=id&&S[col]?one(col,id):null,past=day<=today()?day:today(),v=x||{every:7,last:today(),d:['cat','cal'].includes(view)?past:today(),date:view==='cal'?day:today(),due:today(),who:me,at:today(),t:clock(),cat:fs.some(f=>f[0]==='cat'&&f[2].split('|').includes(cat))?cat:undefined,...pre};
open={col,id,pre,ph:[...pics(v)]};if(col==='orders'&&!pre.done&&!x&&view==='cal')v.d=day;
dlg(`<form id="sf"><h2 id="dt">${x?'修改'+t:['coin','refill'].includes(col)?t:'记'+t}</h2>${fs.map(([k,l,opt,ty,free])=>{const a=`id="f-${k}" ${free?'':'required'}`,val=v[k]??'';if(ty==='photos')return`<div><label for="f-${k}">${l}${free?'（可不填）':''}</label><div class="edit" id="phs" style="margin:6px 0">${phs()}</div><input type="file" accept="image/*" ${col==='catphoto'?'':'multiple'} id="f-${k}"></div>`;
return`<label>${l}${free?'（可不填）':''}${opt?`<select ${a}>${opt.split('|').map(o=>`<option value="${o}" ${o===val?'selected':''}>${h(lab(o))}</option>`).join('')}</select>`:ty==='area'?`<textarea ${a}>${h(val)}</textarea>`:`<input ${a} type="${ty==='num'?'number':ty||'text'}" ${ty==='number'?'inputmode="numeric" min="1" step="1" max="99999"':ty==='num'?'inputmode="decimal" min="0" step="any" max="99999999"':''} value="${h(val)}" autocomplete="off">`}</label>`}).join('')}<p id="serr" class="hot" role="alert"></p><div class="row">${btn('close','取消','type="button"','btn alt')}<button class="btn">保存</button></div>${x?btn('del','删除',`type="button" ${D_({c:col,id})}`,'link hot'):''}</form>`)};
const close=()=>{open=null;if($('dlg').open)$('dlg').close()};
$('dlg').addEventListener('close',()=>{open=null;$('dlg').innerHTML=''});
document.addEventListener('change',async e=>{if(e.target.id!=='f-photos'||!open)return;const o=open,fs=[...e.target.files],one1=o.col==='catphoto',E=$('serr');E.textContent='正在处理照片…';let badn=0;o.wait=(o.wait||0)+1;
for(const f of fs.slice(0,9)){try{const k=await addPhoto(f);if(one1)o.ph=[k];else o.ph.push(k)}catch(_){badn++}}o.wait--;if(open!==o)return;e.target.value='';E.textContent=badn?`有 ${badn} 张照片打不开，换一张试试。`:'';$('phs').innerHTML=phs();hydrate()});
document.addEventListener('submit',async e=>{e.preventDefault();const id0=e.target.id;
if(id0==='quick'){const n=$('qi').value.trim();if(!n)return;act('加上了：'+n,()=>S.shop.unshift({id:uid(),name:n,by:me,done:false}));$('qi').focus();return}
if(id0==='nf'){const o={[me]:$('n-me').value.trim(),[other()]:$('n-ta').value.trim(),p:$('n-p').value.trim()};close();act('存好了',()=>{Object.assign(S.set,o);N[me]=o[me]||'我';N[other()]=o[other()]||'TA';N.p=o.p||'猫咪'});return}
if(id0==='kf'){const v=$('key').value.trim(),l=fromLink(v),k=l?l[0]:v,E=$('kerr'),B=$('kgo');if(!/^\w{20,255}$/.test(k)){E.textContent='这不像一把钥匙，请检查有没有复制完整。';return}B.disabled=true;B.textContent='正在连接';E.textContent='';
try{const r=await api('',{key:k});if(!r.ok)throw bad(r);if((await r.json()).private!==true)throw new Stop('存数据的仓库是公开的，任何人都能看到。请先把它改成私密（Private）再连接。');connect(k,l?l[1]:'a');A.cfg()}catch(x){E.textContent=x instanceof Stop?x.message:'连不上 GitHub，换个网络再试试。';B.disabled=false;B.textContent='连接'}return}
if(id0!=='sf'||!open)return;const{col,id,pre,ph}=open,o={},E=$('serr');if(open.wait){E.textContent='照片还在处理，稍等一下再保存。';return}
for(const[k,,,ty,free]of F[col][1]){if(ty==='photos'){if(!free&&!ph.length){E.textContent='先选一张照片。';return}o.photos=ph;continue}const el=$('f-'+k);o[k]=el.value.trim();if((ty==='number'||ty==='num')&&o[k]!=='')o[k]=+o[k];if(o[k]===''&&!free){el.focus();return}}
const x=S[col]&&one(col,id),fresh=ph.filter(k=>!(x&&pics(x).includes(k)));if(fresh.length)queue(fresh);close();
if(col==='coin')return act(`存了 ${o.amt} 元`,()=>{const w=one('wishes',id);if(w)w.saved=(+w.saved||0)+o.amt});
if(col==='refill')return act('加好了',()=>{const s=one('stock',id);if(s){s.left=+(left(s)+o.amt).toFixed(2);s.at=today()}});
if(col==='stock')o.at=today();
if(col==='recipes'&&x)S.orders.forEach(r=>{if(r.rid===id&&!r.done)r.name=o.name});
act('保存好了',()=>{if(x)Object.assign(x,o);else S[col].unshift({id:uid(),done:false,by:me,...pre,d:today(),t:clock(),...o})})});

// ---------- 点按 ----------
const stepsOf=r=>String(r.steps||'').split('\n').map(s=>s.trim().replace(/^\d+[.、)）]\s*/,'')).filter(Boolean),ings=r=>String(r.ing||'').split(/[、,，;；\n]+/).map(s=>s.trim()).filter(Boolean);
const toShop=L=>{const have=new Set(S.shop.filter(x=>!x.done).map(x=>x.name)),need=[...new Set(L)].filter(n=>!have.has(n));S.shop.unshift(...need.map(name=>({id:uid(),name,by:me,done:false})));return need.length};
const readNotes=()=>{let k=0;S.notes.forEach(n=>{if(n.by!==me&&!n.read){n.read=true;k++}});if(k)save()};
const feel=(k,v)=>{const i=slot??nowSlot(),id=`${day}-${me}-${i}`;act(SLOT[i]+(k==='v'?'的心情':'的天气')+'记好了',()=>setOne('mood',id,{d:day,[k]:one('mood',id)?.[k]===v?'':v}))};
const A={
go(b){const v=b.dataset.v;if(v!==view){find='';cat='全部'}view=v;day=today();month=day.slice(0,7);slot=null;if(b.dataset.s)sub[view]=+b.dataset.s;render();scrollTo(0,0);if(view==='notes')readNotes()},
tab(b){sub[view]=+b.dataset.v;find='';cat='全部';render()},chip(b){cat=b.dataset.v;render()},
daystep(b){day=plus(day,+b.dataset.v);render()},
mon(b){month=months(month+'-01',+b.dataset.v).slice(0,7);if(view==='cal')day=today().startsWith(month)?today():month+'-01';render()},
day(b){day=b.dataset.v;slot=null;const same=view==='cal';view='cal';month=day.slice(0,7);render();if(!same)$('page').scrollIntoView()},
add(b){const{c,who,done}=b.dataset;sheet(c,null,{...(who?{who}:{}),...(done?{done:true}:{})})},edit(b){sheet(b.dataset.c,b.dataset.id)},noop(){},
coin(b){sheet('coin',b.dataset.id)},refill(b){sheet('refill',b.dataset.id)},close,
unph(b){open.ph.splice(+b.dataset.v,1);$('phs').innerHTML=phs();hydrate()},
del(b){const{c,id}=b.dataset;close();act('删掉了',()=>S[c]=S[c].filter(x=>x.id!==id))},
undo(){$('toast').hidden=true;const u=undo;undo=null;u&&u()},pt(b){toast(b.dataset.v)},
recipe(b){const r=one('recipes',b.dataset.id);if(!r)return;const I=ings(r),T=stepsOf(r);dlg(`<div class="pad"><h2 id="dt" style="font-size:26px">${h(r.name)}</h2>${shots(r)}<p class="dim">${h([r.cat,r.mins&&r.mins+' 分钟',cook(r)&&`吃过 ${cook(r)} 次`].filter(Boolean).join('，'))}</p><div class="row">${btn('order','点这道',D_({id:r.id}),'btn')}${btn('sheetedit','修改',D_({id:r.id}),'btn alt')}</div>${I.length?`<div><h2>食材</h2><p>${h(I.join('、'))}</p></div>${btn('ing','食材加进购物清单',D_({id:r.id}),'btn alt')}`:''}${T.length?`<div><h2>流程</h2><ol>${T.map(s=>`<li>${h(s)}</li>`).join('')}</ol></div>`:''}${r.note?`<div><h2>心得</h2><p>${h(r.note)}</p></div>`:''}${btn('close','关闭','','link')}</div>`)},
sheetedit(b){sheet('recipes',b.dataset.id)},
order(b){const r=one('recipes',b.dataset.id);sheet('orders',null,{name:r.name,rid:r.id,meal:new Date().getHours()<10?'午饭':'晚饭'})},
ing(b){const r=one('recipes',b.dataset.id);close();let n;act('加进购物清单了',()=>n=toShop(ings(r)));if(!n)toast('清单里都有了')},
ate(b){const o=one('orders',b.dataset.id);act(o.done?'放回点餐单':'记进每天吃的了',()=>o.done=!o.done)},
catmood(b){const v=b.dataset.v;act(`${N.p}${v}`,()=>setOne('catmood',day,{v:one('catmood',day)?.v===v?'':v}))},
slot(b){slot=+b.dataset.v;render()},
mood(b){feel('v',b.dataset.v)},sky(b){feel('wx',b.dataset.v)},
work(b){const{w,v}=b.dataset;act(`${N[w]}${md(day)}${v==='休'?'休息':'上班'}`,()=>setOne('work',day+'-'+w,{v}))},
log(b){act('记了一次'+b.dataset.v,()=>S.catlog.unshift({id:uid(),d:day,t:clock(),kind:b.dataset.v,by:me,note:''}))},
feed(b){sheet('catlog',null,{kind:b.dataset.v})},
tobuy(){let n;act('加进购物清单了',()=>n=toShop(S.stock.filter(x=>(lasts(x)??99)<=7).map(x=>x.name)));if(!n)toast('清单里都有了')},
tick(b){const x=one('shop',b.dataset.id);act(x.done?'放回去了':'买到了：'+x.name,()=>x.done=!x.done)},
sweep(){act('清掉了已买的',()=>S.shop=S.shop.filter(x=>!x.done))},
did(b){const c=one('chores',b.dataset.id);act(c.name+'做完了',()=>c.last=today())},
paid(b){const x=one('bills',b.dataset.id);act(x.rep==='不重复'?x.name+'办好了':x.name+'排到下一期了',()=>{if(x.rep==='不重复')S.bills=S.bills.filter(y=>y!==x);else{const k=x.rep==='每月'?1:12,from=x.due;let n=1;while(diff(months(from,k*n))<0)n++;x.due=months(from,k*n)}})},
wish(b){const w=one('wishes',b.dataset.id);act(w.done?'放回清单了':'打卡：'+w.name,()=>{w.done=!w.done;w.on=w.done?today():''})},
cfg(){open=null;const ys=[...new Set(COLS.flatMap(c=>S[c].map(x=>x.d||'')).filter(Boolean).map(d=>d.slice(0,4)))].sort().reverse();
dlg(`<div class="pad"><h2 id="dt">设置</h2>${C?`<p id="why" role="status">${h(why||state())}</p>${btn('invite','把专属链接发给对方','','btn')}<p class="dim">专属链接就是家门钥匙，拿到的人都能看到和修改全部内容，只发给对方一个人。</p>${btn('mine','复制我自己的链接','','btn alt')}<p class="dim">从主屏幕图标打开后，如果右上角显示“开始同步”，回 Safari 复制这个链接，再到图标里粘贴。</p>`:`<form id="kf" style="padding:0"><p>第一次使用：把在 GitHub 做好的钥匙粘贴到这里。收到对方专属链接的，直接粘贴链接。</p><label>钥匙或专属链接<input id="key" type="password" required autocomplete="off" autocapitalize="off" spellcheck="false"></label><p id="kerr" class="hot" role="alert"></p><button class="btn" id="kgo">连接</button></form>`}
<form id="nf" style="padding:0"><label>我的名字<input id="n-me" value="${h(S.set[me]||'')}" maxlength="10" autocomplete="off"></label><label>对方的名字<input id="n-ta" value="${h(S.set[other()]||'')}" maxlength="10" autocomplete="off"></label><label>猫咪的名字<input id="n-p" value="${h(S.set.p||'')}" maxlength="6" autocomplete="off"></label><button class="btn">保存名字</button></form>
<h2>备份</h2><p class="dim">把文字、支出表和照片原图打包成一个文件，存到“文件”或电脑里。</p><label>哪一年<select id="yr"><option value="">全部</option>${ys.map(y=>`<option>${y}</option>`).join('')}</select></label>${btn('backup','导出备份','','btn alt')}<p id="bk" role="status"></p>${C?btn('leave','这台手机停止同步','','link hot'):''}${btn('close','关闭','','btn alt')}</div>`)},
async backup(b){const y=$('yr').value,P_=$('bk'),fs=[],T=new TextEncoder(),inY=x=>!y||(x.d||x.on||'').startsWith(y);b.disabled=true;
const label_={recipes:'菜谱',orders:'吃饭',diary:'日记',catphoto:N.p,vet:N.p+'健康',things:'东西',wishes:'一起做的事',notes:'悄悄话'},L=[];for(const c in label_)for(const x of S[c]){if(DATED.includes(c)&&!inY(x))continue;pics(x).forEach((k,i)=>L.push([k,`照片/${label_[c]}/${x.d||x.on||born(x.id)}-${String(x.name||'').replace(/[\\/:*?"<>|]/g,'').slice(0,20)}${k.slice(-5)}.jpg`]))}
let miss=0;for(let i=0;i<L.length;i++){if(P_.isConnected)P_.textContent=`正在收照片 ${i+1} / ${L.length}`;const u=await bytes(L[i][0]).catch(()=>null);if(u)fs.push([L[i][1],new Uint8Array(u)]);else miss++}
const csv=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"';
fs.push(['支出.csv',T.encode('\ufeff日期,金额,分类,谁付的,备注\r\n'+S.spend.filter(inY).sort((a,b)=>a.d<b.d?-1:1).map(s=>[s.d,+s.amt,csv(lab(s.cat)),csv(nm(s.who)),csv(s.note)].join(',')).join('\r\n'))]);
const out={};for(const c of COLS)out[c]=S[c].filter(x=>!DATED.includes(c)||c==='mood'||c==='work'||c==='catmood'?!y||!DATED.includes(c)||x.id.startsWith(y):inY(x));fs.push(['全部内容.json',T.encode(JSON.stringify({设置:S.set,...out},null,1))]);
zipFile=new File([zip(fs)],`我们家备份-${y||'全部'}-${today()}.zip`,{type:'application/zip'});if(!P_.isConnected)return;b.disabled=false;P_.innerHTML=`${miss?`有 ${miss} 张照片没取到，联网后再导出一次。`:''}打包好了，${(zipFile.size/1048576).toFixed(1)} MB。${btn('savezip','存下来','','btn wide')}`},
async savezip(){try{if(navigator.canShare?.({files:[zipFile]})){await navigator.share({files:[zipFile]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(zipFile);a.download=zipFile.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)},
async invite(){const url=link(other());try{if(navigator.share){await navigator.share({title:'我们家',url});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(url);close();toast('链接复制好了，粘贴发给对方')}catch(e){$('why').textContent='复制不了，请换 Safari 打开再试。'}},
async mine(){try{await navigator.clipboard.writeText(link(me));toast('复制好了');$('why').textContent='复制好了，别发给别人。'}catch(e){$('why').textContent='复制不了，请换 Safari 打开再试。'}},
leave(){C=null;ls.del(CFG);clearTimeout(timer);shas={};etag=undefined;try{history.replaceState(null,'',location.pathname)}catch(e){}show('off');close();toast('停止同步了，已有内容还在这台手机里')},
tip(){tip=1;ls.set('our-home-tip',1);render()}};
let zipFile;
document.addEventListener('click',e=>{if(e.target===$('dlg'))return open?undefined:close();const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b)});
document.addEventListener('input',e=>{if(e.target.id==='find'&&!e.isComposing){find=e.target.value;redraw()}});
document.addEventListener('compositionend',e=>{if(e.target.id==='find'){find=e.target.value;redraw()}});
let seen=today();document.addEventListener('visibilitychange',()=>{if(document.hidden){if(D.size)sync();return}if(seen!==today()){seen=today();day=seen;month=seen.slice(0,7);redraw()}sync()});addEventListener('online',()=>sync());

// ---------- 启动 ----------
(async()=>{try{const b=await get('s','book');if(b){M=b.M||{};D=new Set(b.D);shas=b.shas||{}}}catch(e){toast('这个浏览器不让保存内容，请用 Safari 的普通模式打开')}
S=unflat();const inv=fromLink(location.href);if(inv&&(!C||C.k!==inv[0]))connect(...inv);else{if(C)try{history.replaceState(null,'',link(C.w))}catch(e){}sync()}
render();try{navigator.storage?.persist?.()}catch(e){}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
