'use strict';
// ---------- 装扮：颜色跟着四季走，节日换摆设，好日子放烟花 ----------
// 这里只有公共节日；生日和纪念日从私密记录里读
const DRESS=()=>ls.get('our-home-plain')!==1;
const TERMS='立春雨水惊蛰春分清明谷雨立夏小满芒种夏至小暑大暑立秋处暑白露秋分寒露霜降立冬小雪大雪冬至小寒大寒';
const seasonOf=d=>['spring','summer','autumn','winter'][Math.floor(TERMS.indexOf(lunar(d).l.getPrevJieQi(true).getName())/12)];
// fall 是飘落的东西，打开时飘一阵就停；雪和雨只跟着当天记的天气走。deco 是黄历角上的小装饰
const SEASON={
spring:{fall:['🌸','🌸','🌿']},
summer:{fall:['glow']},
autumn:{fall:['🍁','🍂','🍂']},
winter:{fall:[]}};
const FESTS={
xmas:{say:'圣诞快乐',deco:'🎄'},
newyear:{say:'新年快乐',deco:'🎉',fire:1},
eve:{say:'除夕快乐',deco:'🧧',fire:1},
cny:{say:'新年好',deco:'🧧',fire:1},
lantern:{say:'元宵节快乐',deco:'🏮'},
love:{say:'情人节快乐',deco:'💝'},
boat:{say:'端午安康',deco:'🐉'},
seven:{say:'七夕快乐',deco:'🌌'},
moon:{say:'中秋快乐',deco:'🥮'},
nation:{say:'国庆快乐',deco:'🇨🇳'},
child:{say:'儿童节快乐',deco:'🎠'},
ghost:{say:'万圣节快乐',deco:'🎃'}};
const festOf=d=>{const k=lunar(d).k,m=d.slice(5),n=k.startsWith('1-')?+k.slice(2):0;return lunar(plus(d,1)).k==='1-1'?'eve':n>=1&&n<=7?'cny':k==='1-15'?'lantern':k==='5-5'?'boat':k==='7-7'?'seven':k==='8-15'?'moon':m==='12-24'||m==='12-25'?'xmas':m==='01-01'?'newyear':m==='02-14'?'love':m==='06-01'?'child':m==='10-31'?'ghost':m>='10-01'&&m<='10-07'?'nation':''};
let fxDay='';const dressDay=()=>fxDay||today();
const decoNow=()=>{const f=DRESS()&&FESTS[festOf(dressDay())];return f?`<span class="deco" role="img" aria-label="${f.say}">${f.deco}</span>`:''};
// 今天最后记的天气：雨雪有大小，下得越大落得越密；打雷偶尔亮一下
const RAIN={毛毛雨:1,小雨:2,雨:3,中雨:3,大雨:4,暴雨:5,雷阵雨:4,台风:5,雨夹雪:2},SNOWS={雨夹雪:1,小雪:1,雪:2,大雪:3};
const wxNow=()=>['a','b'].flatMap(w=>felt(today(),w)).filter(x=>x?.wx).sort((a,b)=>(a.t||'')<(b.t||'')?-1:1).at(-1)?.wx||'';
const wxFall=(w,n)=>{const r=RAIN[w]||0,s=SNOWS[w]||0,o=[];for(let i=0,k=Math.round([0,.35,.6,1,1.7,2.6][r]*n);i<k;i++)o.push(`<i class="rain" style="left:${(i*61.8+7)%104}%;--z:${[0,7,12,16,21,26][r]+(i*5)%6}px;--t:${([0,1.5,1.1,.85,.65,.5][r]+(i%5)*.06).toFixed(2)}s;--w:${w==='台风'?-120:-14}px;animation-delay:-${(i*.37)%2}s"></i>`);
o.push(flakes(Math.round([0,.9,1.6,2.8][s]*n),s));
return o.join('')+(w==='雷阵雨'?'<b class="bolt"></b>':'')+(w==='雾'||w==='霾'?`<b class="mist ${w==='霾'?'h':''}"></b>`:'')};
let fxKey='',fxT,fxAway=0;
// 飘一阵就慢慢停；隔了好一会儿再打开，或者刚改了天气，才再飘一阵
const fxStop=()=>{clearTimeout(fxT);$('fx').classList.remove('bye');fxT=setTimeout(()=>{$('fx').classList.add('bye');$('app').classList.add('sbye');fxT=setTimeout(()=>{$('fx').innerHTML='';$('app').classList.remove('snowy','sbye')},4200)},24000)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)fxAway=Date.now();else if(fxAway&&Date.now()-fxAway>6e5){fxKey='';dress()}});
const dress=()=>{const d=dressDay(),on=DRESS(),s=seasonOf(d),f=on&&FESTS[festOf(d)];document.documentElement.dataset.sea=on?s:'';const wx=on&&!calm()&&wxNow(),fall=wx?wxFall(wx,innerWidth<350?22:32):'',key=[on,s,festOf(d),wx].join();if(key!==fxKey){fxKey=key;const L=!on||calm()?[]:f?.fall||SEASON[s].fall,n=innerWidth<350?6:9;
$('fx').innerHTML=fall||(L.length?Array.from({length:n},(_,i)=>{const e=L[i%L.length],t=9+(i*7)%5,z=e==='glow'?4+i%3:10+(i*5)%6;return`<i class="${e==='glow'?e:'em'}" style="left:${(i*37+9)%100}%;--z:${z}px;--t:${t}s;--w:${14+(i*11)%40}px;--d:${(i*2.3%9).toFixed(1)}s">${e==='glow'?'':e}</i>`}).join(''):'');fxStop();{const w=!!$('fx').querySelector('.snow');$('fx').classList.toggle('undr',w);$('app').classList.remove('sbye');$('app').classList.toggle('snowy',w)}document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()}};

// ---------- 节日烟花：自己放几秒就停，点屏幕再放一朵，随时能关。画法在 play.js 的 sky ----------
let FW=null;
const fireworks=(say,kind)=>{FW?.end();playing?.end(true);const box=document.createElement('div'),c=document.createElement('canvas'),x=c.getContext('2d'),R=Math.min(3,devicePixelRatio||1),W=innerWidth,H=innerHeight;box.className='fw'+(kind==='love'?' love':'');box.innerHTML=`<p>${h(say)}</p><button type="button">关掉</button>`;box.prepend(c);c.width=W*R;c.height=H*R;x.scale(R,R);document.body.append(box);const s=sky(x,W,H);
let n=1,t0=performance.now(),last=t0,next=0,big=/新年|春节|过年|除夕/.test(say),until=t0+(calm()?4500:big?17000:10000),fin=0,raf=0,dead=false;const put=(X,Y)=>s.shoot(X,Y,n,kind,0,n++);
const step=t=>{if(dead)return;const k=Math.min(3,(t-last)/16.7);last=t;if(t<until-4600&&t>next){put(W*(.2+Math.random()*.6),H*(.16+Math.random()*.3));next=t+(n%4===3?1300:620+Math.random()*460)}else if(big&&!fin&&t>until-4300){fin=1;[[.3,.3,0],[.7,.26,320],[.5,.38,700],[.5,.2,1150]].forEach(([X,Y,d])=>setTimeout(()=>dead||put(W*X,H*Y),d))}s.draw(k);if(t>until&&s.empty)return end();raf=requestAnimationFrame(step)};
const end=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',hid);FW=null;box.animate([{opacity:1},{opacity:0}],{duration:DUR()}).finished.finally(()=>{box.remove();setTimeout(arrive,300)})},hid=()=>document.hidden&&end();
document.addEventListener('visibilitychange',hid);box.addEventListener('click',e=>{if(e.target.tagName==='BUTTON')return end();until=Math.max(until,performance.now()+3200);put(e.clientX,e.clientY)});FW={end};raf=requestAnimationFrame(step)};
// 今天值不值得放：先看两个人的好日子，再看节日
const partyOf=d=>{const D_=S.days.filter(x=>dates(d).includes(x)||onDay(x,d)),b=D_.find(x=>/生日/.test(x.name));if(b){const cat_=b.name.includes(N.p),mine=N[me]!=='我'&&b.name.includes(N[me]);return[mine?'生日快乐':b.name.replace(/的?生日/,'')+'，生日快乐',cat_?'paper':'']}
const a=D_.find(x=>/相识|认识|在一起|恋爱|领证|结婚|婚礼/.test(x.name)&&yearsAt(x,d)>0);if(a)return[yearN(a,d),'love'];const z=since(),nz=z?Math.round((pd(d)-pd(z.date))/864e5)+1:0;if(nz>0&&nz%100===0&&!FESTS[festOf(d)]?.fire)return[`${MET.test(z.name)?'在一起':z.name}第 ${nz} 天`,'love'];const f=FESTS[festOf(d)];return f?.fire&&(festOf(d)!=='cny'||lunar(d).k==='1-1')?[f.say,'']:null};
const party=()=>{if(!DRESS()||document.hidden||view!=='home'||$('dlg').open)return;if(playing||FW)return;const d=dressDay();if(ls.get('our-home-party')===d)return;const p=partyOf(d);if(!p)return;ls.set('our-home-party',d);setTimeout(()=>fireworks(...p),700)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(party,900)});
// 点亮爱心时飘出几颗；两个人今天都点过，就放一次心形的
const hearts=b=>{if(calm()||!DRESS())return;const r=b.getBoundingClientRect();for(let i=0;i<6;i++){const s=document.createElement('span');s.className='hfly';s.textContent='❤️';s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+4}px;font-size:${13+i*2}px`;($('dlg').open?$('dlg'):document.body).append(s);s.animate([{transform:'translate(-50%,0) scale(.4)',opacity:.9},{transform:`translate(${(i-2.5)*17-8}px,${-70-(i%3)*26}px) scale(1.1)`,opacity:0}],{duration:900+i*110,easing:'ease-out'}).finished.finally(()=>s.remove())}
const did=w=>Object.keys(S.set).some(k=>k.startsWith('v-')&&k.endsWith('-'+w)&&S.set[k]===today());if(did('a')&&did('b')&&ls.get('our-home-both')!==today()){ls.set('our-home-both',today());setTimeout(()=>{if(!$('dlg').open)fireworks('今天你们都点了爱心','love')},900)}};
// 系统开了“减弱动态效果”时，样式里那些停下来的规则也不生效，除非在设置里关了动画
const mvR=[];for(const t of document.styleSheets){try{for(const r of t.cssRules)if(r.media&&/reduced-motion/.test(r.media.mediaText))mvR.push(r)}catch(e){}}
const moveCss=()=>mvR.forEach(r=>r.media.mediaText=calm()?'all':'not all');moveCss();
Object.assign(A,{move(){localStorage.setItem('our-home-move',calm()?'1':'0');moveCss();fxKey='';dress();render();toast(calm()?'动画停了':'动画打开了')},plain(){ls.set('our-home-plain',DRESS()?1:0);fxKey='';dress();render();toast(DRESS()?'装扮打开了':'装扮关掉了')}});
