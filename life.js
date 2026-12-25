'use strict';
// ---------- 卫生间：拉屎、洗澡、洗头点一下就记好；纸巾按包数；生理期只记开始、结束和感觉 ----------
const POO=['顺畅','有点干','拉肚子'],PAIN=['还好','肚子疼','腰酸','没力气'];
Object.assign(F,{poo:['记录',[['who','谁','a|b'],DAY,['t','时间','','time'],['v','怎么样','|'+POO.join('|'),'',1]]],
wash:['记录',[['k','洗了什么','洗澡|洗头'],['who','谁','a|b'],DAY]],
period:['记录',[['d','开始那天','','date'],['e','结束那天','','date',1],['v','感觉','','text',1]]],
kin:['亲友',[['name','怎么称呼'],['date','生日','','when',1],['like','喜欢什么','','text',1],['avoid','忌口','','text',1],['note','别的','','area',1]]],
kinlog:['这件事',[['text','写点什么','','area',1],DAY,['gift','礼金','没有|收到|送出'],['amt','多少（元）','','num',1],PH]]});
Object.assign(ADD,{poo:'哪天的？',period:'哪天来的？',wash:'哪天洗的？',kin:'加一位亲友',kinlog:'记一件事'});
const byD=L=>[...L].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(a.t||'')<(b.t||'')?1:-1);
const dayS=d=>d===today()?'今天':diff(d)===-1?'昨天':d.slice(0,4)===today().slice(0,4)?md(d):full(d);
// 正在进行的那一次：写了结束就停；忘了写结束的，十天后不再当成还在来
const perNow=()=>{const x=byD(S.period).find(x=>x.d<=today());return x&&(!x.e||x.e>=today())&&diff(x.d)>-10?x:null};
// 至少有三次开始才估，取最近几次间隔的中间值；隔得太远的多半是漏记，不算
const perNext=()=>{const D=[...new Set(S.period.map(x=>x.d))].sort().slice(-7),g=D.slice(1).map((d,i)=>Math.round((pd(d)-pd(D[i]))/864e5)).filter(n=>n>=18&&n<=50).sort((a,b)=>a-b);if(g.length<2)return'';const n=plus(D.at(-1),g[Math.floor((g.length-1)/2)]);return n>=today()?n:''};
const mark=pic;
// 洗澡、洗头：两人各记各的，洗头不算洗澡
const agoS=d=>{const n=-diff(d);return n<3?['今天','昨天','前天'][n]:n<10?n+' 天前':dayS(d)};
const washLast=(k,w)=>byD(S.wash.filter(x=>x.k===k&&x.who===w&&x.d<=today()))[0],washed=k=>washLast(k,me)?.d===today();
const washNow=k=>act('记下啦',()=>S.wash.unshift({id:uid(),by:me,who:me,k,d:today(),t:clock()}));
const washOff=k=>act('取消了',()=>S.wash=S.wash.filter(x=>!(x.k===k&&x.who===me&&x.d===today())));
const washBox=()=>`<section class="box k4"><h2>洗澡、洗头</h2><div class="ws">${[['洗澡','🚿'],['洗头','🧴']].map(([k,e])=>{const R=[me,other()].map(w=>[w,washLast(k,w)]).filter(x=>x[1]);return`<div><small>${R.length?'上次'+k:''}</small>${R.map(([w,x])=>`<p><b>${h(nm(w))}</b>${agoS(x.d)}</p>`).join('')}${washed(k)?btn('washoff','点错了，取消',`data-v="${k}"`,'btn alt'):btn('wash',`${e} ${k}了`,`data-v="${k}"`,'btn')}</div>`}).join('')}</div><div class="row two2">${btn('late','前几天洗的，补上','data-c="wash"','link')}${S.wash.length?btn('go','以前的','data-v="washlog"','link'):''}</div></section>`;
// 纸巾：剩两包就放进“要买的”，已经在里面就不重复放
const paperN=()=>S.set.paper?Math.max(0,+S.set.paper.n||0):null;
const paperTo=n=>{S.set.paper={n};if(n<3)return toShop(['纸巾']);S.shop.forEach(x=>{if(x.name==='纸巾')x.done=true});return 0};
const paperBox=()=>{const n=paperN(),w=S.shop.some(x=>!x.done&&x.name==='纸巾');return`<section class="box k3"><h2>纸巾</h2>${n===null?btn('paperset','数一下还有几包','','btn'):`<p class="said">${n?`还剩 ${n} 包`:'用完了'}${w?'，已经放进“要买的”':''}</p>${n?btn('paperuse','🧻 拆了一包','','btn'):''}<div class="row two2">${btn('paperin','买回来了','','link')}${btn('paperset','数目不对','','link')}</div>`}</section>`};
P.bath=()=>{const T=byD(S.poo),row=w=>{const x=T.find(x=>x.who===w);return x?`<p><b>${h(nm(w))}</b>${dayS(x.d)} ${h(x.t)}${x.v?'，'+h(x.v):''}</p>`:''},mine=T.find(x=>x.who===me&&x.d===today()),p=perNow(),nx=perNext(),last=byD(S.period)[0];
return`${mark('bath')}<section class="box k1"><h2>拉屎</h2>${row(me)+row(other())}${btn('poo','💩 拉了','','btn')}${mine?`<div class="opts">${POO.map(v=>`<button class="chip ${mine.v===v?'on':''}" data-a="poohow" data-v="${v}" data-id="${h(mine.id)}" aria-pressed="${mine.v===v}">${v}</button>`).join('')}</div>`:''}<div class="row two2">${mine?btn('poooff','点错了，取消',D_({id:mine.id}),'link'):''}${T.length?btn('go','以前的','data-v="poolog"','link'):''}</div></section>
${washBox()}${paperBox()}
<section class="box k6"><h2>${me==='a'?'生理期':h(N.a)+'的生理期'}</h2>${p?`<p class="said">第 ${1-diff(p.d)} 天</p><div class="opts">${PAIN.map(v=>{const on=(p.v||'').split('、').includes(v);return`<button class="chip ${on?'on':''}" data-a="perfeel" data-v="${v}" aria-pressed="${on}">${v}</button>`}).join('')}</div>${p.e?p.e===today()?btn('pergoon','还没结束，点错了','','link'):'':btn('perend','今天结束了','','btn')}${p.d===today()?btn('peroff','今天没来，点错了','','link'):''}`:`${last?`<p>上次是${dayS(last.d)}${last.e?'到'+dayS(last.e):''}</p>`:''}${nx?`<p>下次大概在${md(nx)}前后</p>`:''}${btn('perstart','今天来了','','btn')}`}<div class="row two2">${btn('late','前几天来的，补上','data-c="period"','link')}${last?btn('go','以前的','data-v="perlog"','link'):''}</div></section>
<div class="lines">${go_('days',2,'体重','')}</div>`};
Object.assign(TITLE,{poolog:'拉屎记录',washlog:'洗澡、洗头',perlog:'生理期记录',kin:'亲友'});
P.poolog=()=>`${ul(byD(S.poo).slice(0,more).map(x=>li('poo',x,'',h([x.t,x.v].filter(Boolean).join('，')),`<span class="tag">${dayS(x.d)}</span>`,nm(x.who))))}${older(S.poo.length)}${btn('late','补上一次',D_({c:'poo'}),'btn alt wide')}`;
P.perlog=()=>`${ul(byD(S.period).map(x=>li('period',x,'',h(x.v||''),x.e?`<span class="tag">${Math.round((pd(x.e)-pd(x.d))/864e5)+1} 天</span>`:'',full(x.d)+(x.e?' 到 '+md(x.e):''))))}${btn('late','补上一次',D_({c:'period'}),'btn alt wide')}`;
P.washlog=()=>`${ul(byD(S.wash).slice(0,more).map(x=>li('wash',x,'','',`<span class="tag">${dayS(x.d)}</span>`,nm(x.who)+x.k)))}${older(S.wash.length)}${btn('late','补上一次',D_({c:'wash'}),'btn alt wide')}`;
document.addEventListener('submit',e=>{if(e.target.id!=='papf')return;e.preventDefault();e.stopImmediatePropagation();const n=Math.floor(+$('papn').value);if(!(n>=0))return;close();act('记下啦',()=>paperTo(n))},true);
Object.assign(A,{late(b){sheet(b.dataset.c,null,{who:me,d:plus(today(),-1)})},
wash(b){washNow(b.dataset.v)},washoff(b){washOff(b.dataset.v)},
poooff(b){act('取消了',()=>S.poo=S.poo.filter(x=>x.id!==b.dataset.id))},
peroff(){const p=perNow();act('取消了',()=>S.period=S.period.filter(x=>x!==p))},pergoon(){const p=perNow();act('取消了',()=>p.e='')},
paperuse(){let k;const n=paperN()-1;act(n?`还剩 ${n} 包`:'用完了',()=>k=paperTo(n));if(k)toast('快没了，放进“要买的”了',undo)},
paperin(){dlg(`<div class="pad"><h2 id="dt">买了几包纸巾？</h2><div class="opts">${[1,2,3,4,5,6,8,10,12,18,24].map(n=>`<button class="chip" data-a="paperadd" data-v="${n}">${n} 包</button>`).join('')}</div></div>`)},
paperadd(b){const n=(paperN()||0)+ +b.dataset.v;act2(`现在有 ${n} 包`,()=>paperTo(n))},
paperset(){dlg(`<form id="papf"><h2 id="dt">现在还有几包？</h2><input id="papn" type="number" inputmode="numeric" min="0" max="999" step="1" required value="${paperN()??''}" aria-label="几包"><button class="btn">记下</button></form>`);$('papn').focus({preventScroll:true})},
poo(){act('记下啦',()=>S.poo.unshift({id:uid(),done:false,by:me,who:me,d:today(),t:clock(),v:''}))},
poohow(b){const x=one('poo',b.dataset.id);act('记下啦',()=>x.v=x.v===b.dataset.v?'':b.dataset.v)},
perstart(){act('记下啦',()=>S.period.unshift({id:uid(),done:false,by:me,d:today(),e:'',v:''}))},
perend(){const p=perNow();act('记下啦',()=>p.e=today())},
perfeel(b){const p=perNow(),v=b.dataset.v,L=(p.v||'').split('、').filter(Boolean);act('记下啦',()=>p.v=(L.includes(v)?L.filter(x=>x!==v):[...L,v]).join('、'))}});

// ---------- 客房：一位亲友一页 ----------
let kinId='';
const kinBday=x=>x.lm?lunSay(x)+(x.noy?'':`，${lunar(x.date).y}年`):x.date?full(x.date):'';
P.guest=()=>{const L=[...S.kin].sort((a,b)=>a.name.localeCompare(b.name,'zh'));return`${mark('guest')}${ul(L.map(x=>`<li data-k="kin/${h(x.id)}"><button class="t" data-a="kin" data-id="${h(x.id)}"><span>${h(x.name)}</span>${x.date?`<small>生日${kinBday(x)}</small>`:''}</button></li>`))}${addb('kin','加一位亲友')}`};
P.kin=()=>{const x=one('kin',kinId);if(!x)return none('这一页已经删掉了。');const L=byD(S.kinlog.filter(y=>y.kid===x.id)),r=(t,v)=>v?`<div><dt>${t}</dt><dd>${h(v)}</dd></div>`:'',all=[r('生日',kinBday(x)+(x.date?`，下一次是${full(nextOf({...x,rep:'每年'}))}`:'')),r('喜欢',x.like),r('忌口',x.avoid),r('别的',x.note)].join('');
return`${all?`<dl class="about">${all}</dl>`:''}<div class="row">${btn('add','记一件事',D_({c:'kinlog',kid:x.id}),'btn')}${btn('edit','改资料',D_({c:'kin',id:x.id}),'btn alt')}</div>${L.map(y=>`<article class="entry" data-k="kinlog/${h(y.id)}"><button class="t" data-a="edit" ${D_({c:'kinlog',id:y.id})}><small>${dayS(y.d)}${+y.amt>0&&y.gift!=='没有'?`，${h(y.gift)} ${money(y.amt)} 元`:''}</small>${y.text?`<span>${h(y.text)}</span>`:''}</button>${shots(y)}</article>`).join('')}`};
A.kin=b=>{kinId=b.dataset.id;enter('kin')};
// 亲友的生日也当成纪念日来提醒
const allDays=()=>[...S.days,...S.kin.filter(x=>x.date).map(x=>({...x,id:'kin-'+x.id,name:x.name+'的生日',rep:'每年',note:''}))];

