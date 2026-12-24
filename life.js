'use strict';
// ---------- 卫生间：拉屎点一下就记好；生理期只记开始、结束和感觉 ----------
const POO=['顺畅','有点干','拉肚子'],PAIN=['还好','肚子疼','腰酸','没力气'];
Object.assign(F,{poo:['记录',[['who','谁','a|b'],DAY,['t','时间','','time'],['v','怎么样','|'+POO.join('|'),'',1]]],
period:['记录',[['d','开始那天','','date'],['e','结束那天','','date',1],['v','感觉','','text',1]]],
kin:['亲友',[['name','怎么称呼'],['date','生日','','when',1],['like','喜欢什么','','text',1],['avoid','忌口','','text',1],['note','别的','','area',1]]],
kinlog:['这件事',[['text','写点什么','','area',1],DAY,['gift','礼金','没有|收到|送出'],['amt','多少（元）','','num',1],PH]]});
Object.assign(ADD,{poo:'补记一次',period:'补记一次',kin:'加一位亲友',kinlog:'记一件事'});
const byD=L=>[...L].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(a.t||'')<(b.t||'')?1:-1);
const dayS=d=>d===today()?'今天':diff(d)===-1?'昨天':d.slice(0,4)===today().slice(0,4)?md(d):full(d);
// 正在进行的那一次：写了结束就停；忘了写结束的，十天后不再当成还在来
const perNow=()=>{const x=byD(S.period).find(x=>x.d<=today());return x&&(!x.e||x.e>=today())&&diff(x.d)>-10?x:null};
// 至少有三次开始才估，取最近几次间隔的中间值；隔得太远的多半是漏记，不算
const perNext=()=>{const D=[...new Set(S.period.map(x=>x.d))].sort().slice(-7),g=D.slice(1).map((d,i)=>Math.round((pd(d)-pd(D[i]))/864e5)).filter(n=>n>=18&&n<=50).sort((a,b)=>a-b);if(g.length<2)return'';const n=plus(D.at(-1),g[Math.floor((g.length-1)/2)]);return n>=today()?n:''};
const mark=k=>`<div class="inroom" style="--w:${ROOMS[k][2]}">${scene(ROOMS[k][1],true)}</div>`;
P.bath=()=>{const T=byD(S.poo),row=w=>{const x=T.find(x=>x.who===w);return x?`<p><b>${h(nm(w))}</b>${dayS(x.d)} ${h(x.t)}${x.v?'，'+h(x.v):''}</p>`:''},mine=T.find(x=>x.who===me&&x.d===today()),p=perNow(),nx=perNext(),last=byD(S.period)[0];
return`${mark('bath')}<section class="box k1"><h2>拉屎</h2>${row(me)+row(other())}${btn('poo','💩 拉了','','btn')}${mine?`<div class="opts">${POO.map(v=>`<button class="chip ${mine.v===v?'on':''}" data-a="poohow" data-v="${v}" data-id="${h(mine.id)}" aria-pressed="${mine.v===v}">${v}</button>`).join('')}</div>`:''}${T.length?btn('go','以前的','data-v="poolog"','link'):''}</section>
<section class="box k6"><h2>${me==='a'?'生理期':h(N.a)+'的生理期'}</h2>${p?`<p class="said">第 ${1-diff(p.d)} 天</p><div class="opts">${PAIN.map(v=>{const on=(p.v||'').split('、').includes(v);return`<button class="chip ${on?'on':''}" data-a="perfeel" data-v="${v}" aria-pressed="${on}">${v}</button>`}).join('')}</div>${p.e?'':btn('perend','今天结束了','','btn')}`:`${last?`<p>上次是${dayS(last.d)}${last.e?'到'+dayS(last.e):''}</p>`:''}${nx?`<p>下次大概在${md(nx)}前后，只是估计</p>`:''}${btn('perstart','今天来了','','btn')}`}<div class="row two2">${btn('add','补记','data-c="period"','link')}${last?btn('go','以前的','data-v="perlog"','link'):''}</div></section>
<div class="lines">${go_('days',2,'体重','')}</div>`};
Object.assign(TITLE,{poolog:'拉屎记录',perlog:'生理期记录',kin:'亲友'});
P.poolog=()=>`${ul(byD(S.poo).slice(0,more).map(x=>li('poo',x,'',h([x.t,x.v].filter(Boolean).join('，')),`<span class="tag">${dayS(x.d)}</span>`,nm(x.who))))||none('还没有记录。')}${older(S.poo.length)}${btn('add','补记一次',D_({c:'poo',who:me}),'btn alt wide')}`;
P.perlog=()=>`${ul(byD(S.period).map(x=>li('period',x,'',h(x.v||''),x.e?`<span class="tag">${Math.round((pd(x.e)-pd(x.d))/864e5)+1} 天</span>`:'',full(x.d)+(x.e?' 到 '+md(x.e):''))))||none('还没有记录。')}${addb('period','补记一次').replace('btn wide','btn alt wide')}`;
Object.assign(A,{poo(){act('记下啦',()=>S.poo.unshift({id:uid(),done:false,by:me,who:me,d:today(),t:clock(),v:''}))},
poohow(b){const x=one('poo',b.dataset.id);act('记下啦',()=>x.v=x.v===b.dataset.v?'':b.dataset.v)},
perstart(){act('记下啦',()=>S.period.unshift({id:uid(),done:false,by:me,d:today(),e:'',v:''}))},
perend(){const p=perNow();act('记下啦',()=>p.e=today())},
perfeel(b){const p=perNow(),v=b.dataset.v,L=(p.v||'').split('、').filter(Boolean);act('记下啦',()=>p.v=(L.includes(v)?L.filter(x=>x!==v):[...L,v]).join('、'))}});

// ---------- 客房：一位亲友一页 ----------
let kinId='';
const kinBday=x=>x.lm?lunSay(x)+(x.noy?'':`，${lunar(x.date).y}年`):x.date?full(x.date):'';
P.guest=()=>{const L=[...S.kin].sort((a,b)=>a.name.localeCompare(b.name,'zh'));return`${mark('guest')}${ul(L.map(x=>`<li data-k="kin/${h(x.id)}"><button class="t" data-a="kin" data-id="${h(x.id)}"><span>${h(x.name)}</span>${x.date?`<small>生日${kinBday(x)}</small>`:''}</button></li>`))}${addb('kin','加一位亲友')}`};
P.kin=()=>{const x=one('kin',kinId);if(!x)return none('这一页已经不在了。');const L=byD(S.kinlog.filter(y=>y.kid===x.id)),r=(t,v)=>v?`<div><dt>${t}</dt><dd>${h(v)}</dd></div>`:'',all=[r('生日',kinBday(x)+(x.date?`，下一次是${full(nextOf({...x,rep:'每年'}))}`:'')),r('喜欢',x.like),r('忌口',x.avoid),r('别的',x.note)].join('');
return`${all?`<dl class="about">${all}</dl>`:''}<div class="row">${btn('add','记一件事',D_({c:'kinlog',kid:x.id}),'btn')}${btn('edit','改资料',D_({c:'kin',id:x.id}),'btn alt')}</div>${L.map(y=>`<article class="entry" data-k="kinlog/${h(y.id)}"><button class="t" data-a="edit" ${D_({c:'kinlog',id:y.id})}><small>${dayS(y.d)}${+y.amt>0&&y.gift!=='没有'?`，${h(y.gift)} ${money(y.amt)} 元`:''}</small>${y.text?`<span>${h(y.text)}</span>`:''}</button>${shots(y)}</article>`).join('')}`};
A.kin=b=>{kinId=b.dataset.id;enter('kin')};
// 亲友的生日也当成纪念日来提醒
const allDays=()=>[...S.days,...S.kin.filter(x=>x.date).map(x=>({...x,id:'kin-'+x.id,name:x.name+'的生日',rep:'每年',note:''}))];

// ---------- 门前草坪：用手机自己的 emoji 布置，不打包图片 ----------
const EMO={a:['👧🏻','👩🏻','🧑🏻','🧍🏻‍♀️','💁🏻‍♀️','🙋🏻‍♀️','💃🏻','👸🏻','👰🏻‍♀️','🧘🏻‍♀️','👩🏻‍🍳','👩🏻‍💻','👩🏻‍🎨','🏃🏻‍♀️'],b:['👦🏻','🧑🏻','🧍🏻‍♂️','💁🏻‍♂️','🙋🏻‍♂️','🕺🏻','🤴🏻','🤵🏻‍♂️','🧘🏻‍♂️','👨🏻‍🍳','👨🏻‍💻','👨🏻‍🎨','🏃🏻‍♂️'],c:['🐈','🐱','😺','😻','🐾']};
const emo=w=>(S.set.em||{})[w]||'';
// [emoji, 左右 %, 上下 %, 大小, 动作]
const YARD=[['🌳',7,30,58],['🌲',93,27,52],['🌳',80,18,34],['🌲',22,17,30],['⛲️',72,42,42],['🌷',15,54,20],['🌷',20,57,18],['🌼',10,62,17],['🌸',92,58,20],['🌼',87,63,17],['🌿',96,70,20],['🌿',4,74,20],['🌻',30,38,20],['🍄',83,84,15],['🌼',58,88,15],['🌷',12,90,19],['🪁',60,10,24,'kite']];
const lawn=()=>{const pair=emo('a')==='👫🏻',s=(e,x,y,z,c='')=>`<span class="${c}" style="left:${x}%;top:${y}%;font-size:${(z/3.9).toFixed(2)}cqw">${e}</span>`;
return`<div class="lawn"><svg viewBox="0 0 390 230" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9ae"/><stop offset="1" stop-color="#9fd08a"/></linearGradient></defs><path d="M0 34Q195-10 390 34V230H0z" fill="url(#gr)"/><path d="M0 96Q150 60 390 104V230H0z" fill="#fff" opacity=".12"/><path d="M178 6h34l52 224H126z" fill="#fbeed3"/><path d="M178 6h6L140 230h-14zM206 6h6l52 224h-14z" fill="#e9d3a6"/></svg>${YARD.map(q=>s(...q)).join('')}${s('🦋',40,30,17,'fly')}
<button class="us" data-a="hug" aria-label="草坪上的我们" style="font-size:${pair?15:10.5}cqw">${pair?'👫🏻':`<i>${emo('a')||EMO.a[0]}</i><i>${emo('b')||EMO.b[0]}</i>`}</button><button class="kitty" data-a="pet" aria-label="${h(N.p)}"><i>${emo('c')||'🐈'}</i></button></div>`};
const pop=(e,t)=>{const r=e.getBoundingClientRect(),b=e.closest('.lawn'),o=b.getBoundingClientRect(),s=document.createElement('span');s.textContent=t;s.className='pop';s.style.left=r.left+r.width/2-o.left+'px';s.style.top=r.top-o.top+'px';b.append(s);s.animate([{transform:'translate(-50%,0) scale(.4)',opacity:0},{transform:'translate(-50%,-14px) scale(1.1)',opacity:1,offset:.3},{transform:'translate(-50%,-34px)',opacity:0}],{duration:calm()?900:1300,easing:'ease-out'}).finished.then(()=>s.remove(),()=>s.remove())};
const hop=e=>calm()||e.animate([{transform:'none'},{transform:'translateY(-22%)',offset:.35},{transform:'none',offset:.7},{transform:'translateY(-7%)',offset:.85},{transform:'none'}],{duration:620,easing:'ease-out'});
Object.assign(A,{hug(b){pop(b,'❤️');hop(b.querySelector('i')||b)},pet(b){pop(b,['❤️','💤','🐟','🎵'][Math.floor(Math.random()*4)]);hop(b.querySelector('i'))},
looks(){open=null;const row=(w,t)=>`<p class="lab">${t}</p><div class="opts emo">${(w==='a'?['👫🏻']:[]).concat(EMO[w]).map(e=>`<button data-a="look1" data-w="${w}" data-v="${e}" aria-pressed="${(emo(w)||EMO[w][0])===e&&!(w==='b'&&emo('a')==='👫🏻')}">${e}</button>`).join('')}</div>`;dlg(`<div class="pad"><h2 id="dt">草坪上的样子</h2>${row('a',h(N.a))+row('b',h(N.b))+row('c',h(N.p))}</div>`)},
look1(b){const{w,v}=b.dataset;S.set.em={...(S.set.em||{}),[w]:v,...(w==='b'&&emo('a')==='👫🏻'?{a:''}:{})};save();render();A.looks()}});
