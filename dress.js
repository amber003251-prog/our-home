'use strict';
// ---------- 装扮：颜色跟着四季走，节日换摆设，好日子放烟花 ----------
// 这里只有公共节日；生日和纪念日从私密记录里读
const DRESS=()=>ls.get('our-home-plain')!==1;
const TERMS='立春雨水惊蛰春分清明谷雨立夏小满芒种夏至小暑大暑立秋处暑白露秋分寒露霜降立冬小雪大雪冬至小寒大寒';
const seasonOf=d=>['spring','summer','autumn','winter'][Math.floor(TERMS.indexOf(lunar(d).l.getPrevJieQi(true).getName())/12)];
// fall 是飘落的东西，deco 是黄历角上的小装饰
const SEASON={
spring:{fall:['🌸','🌸','🌿']},
summer:{fall:['glow']},
autumn:{fall:['🍁','🍂','🍂']},
winter:{fall:['snow']}};
const FESTS={
xmas:{say:'圣诞快乐',deco:'🎄',fall:['snow']},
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
let fxKey='';
const dress=()=>{const d=dressDay(),on=DRESS(),s=seasonOf(d),f=on&&FESTS[festOf(d)];document.documentElement.dataset.sea=on?s:'';const key=[on,s,festOf(d)].join();if(key!==fxKey){fxKey=key;const L=!on||calm()?[]:f?.fall||SEASON[s].fall,n=innerWidth<350?9:13;
$('fx').innerHTML=L.length?Array.from({length:n},(_,i)=>{const e=L[i%L.length],t=11+(i*7)%9,z=e==='snow'?6+(i*5)%7:e==='glow'?5+i%4:12+(i*5)%8;return`<i class="${e==='snow'||e==='glow'?e:'em'}" style="left:${(i*37+9)%100}%;--z:${z}px;--t:${t}s;--w:${(i%2?1:-1)*(12+(i*11)%26)}px;animation-delay:-${(i*3.7)%t}s">${e==='snow'||e==='glow'?'':e}</i>`}).join(''):'';document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()}};

// ---------- 烟花：几秒就停，点屏幕再放一朵，随时能关 ----------
let FW=null;
const fireworks=(say,kind)=>{if(FW)FW.end();const box=document.createElement('div'),c=document.createElement('canvas'),x=c.getContext('2d'),R=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight,P_=[];box.className='fw'+(kind==='love'?' love':'');box.innerHTML=`<p>${h(say)}</p><button type="button">关掉</button>`;box.prepend(c);c.width=W*R;c.height=H*R;x.scale(R,R);document.body.append(box);
const COL=kind==='love'?['#ff6f91','#ff9fb2','#ffd1dc','#f04e78']:['#ffd35c','#ff7a6b','#7fd4ff','#b99bff','#8be0a4','#ffffff'];
const burst=(X,Y)=>{const col=COL[Math.floor(Math.random()*COL.length)],n=calm()?0:64,k=2.2+Math.random()*1.6;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,v=k*(kind==='paper'?Math.random()*1.6:.75+Math.random()*.35);let vx=Math.cos(a)*v,vy=Math.sin(a)*v;if(kind==='love'){vx=16*Math.sin(a)**3/16*k*1.05;vy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16*k*1.05}P_.push({x:X,y:Y,vx,vy:kind==='paper'?vy-2:vy,l:1,c:kind==='paper'?COL[i%COL.length]:Math.random()<.2?'#fff':col,s:kind==='paper'?5:2.4,r:Math.random()*6})}};
let t0=performance.now(),last=t0,next=0,until=t0+(calm()?4500:6500),raf=0,dead=false;
const step=t=>{if(dead)return;const k=Math.min(3,(t-last)/16.7);last=t;x.clearRect(0,0,W,H);if(t<until-1300&&t>next){burst(W*(.18+Math.random()*.64),H*(.14+Math.random()*.34));next=t+300+Math.random()*320}
for(let i=P_.length-1;i>=0;i--){const p=P_[i];p.x+=p.vx*k;p.y+=p.vy*k;p.vx*=.985;p.vy=p.vy*.985+.035*k;p.l-=(kind==='paper'?.007:.0125)*k;if(p.l<=0){P_.splice(i,1);continue}x.globalAlpha=Math.min(1,p.l*1.6);x.fillStyle=p.c;if(kind==='paper'){x.save();x.translate(p.x,p.y);x.rotate(p.r+=.12*k);x.fillRect(-p.s/2,-p.s,p.s,p.s*1.7);x.restore()}else{x.beginPath();x.arc(p.x,p.y,p.s*(.5+p.l*.6),0,7);x.fill()}}
x.globalAlpha=1;if(t>until&&!P_.length)return end();raf=requestAnimationFrame(step)};
const end=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',hid);FW=null;box.animate([{opacity:1},{opacity:0}],{duration:DUR()}).finished.finally(()=>box.remove())},hid=()=>document.hidden&&end();
document.addEventListener('visibilitychange',hid);box.addEventListener('click',e=>{if(e.target.tagName==='BUTTON')return end();until=Math.max(until,performance.now()+3000);burst(e.clientX,e.clientY)});FW={end};raf=requestAnimationFrame(step)};
// 今天值不值得放：先看两个人的好日子，再看节日
const partyOf=d=>{const D_=S.days.filter(x=>dates(d).includes(x)||onDay(x,d)),b=D_.find(x=>/生日/.test(x.name));if(b){const cat_=b.name.includes(N.p),mine=N[me]!=='我'&&b.name.includes(N[me]);return[mine?'生日快乐':b.name.replace(/的?生日/,'')+'，生日快乐',cat_?'paper':'']}
const a=D_.find(x=>/相识|认识|在一起|恋爱|领证|结婚|婚礼/.test(x.name)&&yearsAt(x,d)>0);if(a)return[yearN(a,d),'love'];const f=FESTS[festOf(d)];return f?.fire&&(festOf(d)!=='cny'||lunar(d).k==='1-1')?[f.say,'']:null};
const party=()=>{if(!DRESS()||document.hidden||view!=='home'||$('dlg').open)return;if(playing||bigDay())return;const d=dressDay();if(ls.get('our-home-party')===d)return;const p=partyOf(d);if(!p)return;ls.set('our-home-party',d);setTimeout(()=>fireworks(...p),700)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(party,900)});
// 点亮爱心时飘出几颗；两个人今天都点过，就放一次心形的
const hearts=b=>{if(calm()||!DRESS())return;const r=b.getBoundingClientRect();for(let i=0;i<6;i++){const s=document.createElement('span');s.className='hfly';s.textContent='❤️';s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+4}px;font-size:${13+i*2}px`;($('dlg').open?$('dlg'):document.body).append(s);s.animate([{transform:'translate(-50%,0) scale(.4)',opacity:.9},{transform:`translate(${(i-2.5)*17-8}px,${-70-(i%3)*26}px) scale(1.1)`,opacity:0}],{duration:900+i*110,easing:'ease-out'}).finished.finally(()=>s.remove())}
const did=w=>Object.keys(S.set).some(k=>k.startsWith('v-')&&k.endsWith('-'+w)&&S.set[k]===today());if(did('a')&&did('b')&&ls.get('our-home-both')!==today()){ls.set('our-home-both',today());setTimeout(()=>{if(!$('dlg').open)fireworks('你们今天都给对方点了爱心','love')},900)}};
Object.assign(A,{plain(){ls.set('our-home-plain',DRESS()?1:0);fxKey='';dress();render();toast(DRESS()?'装扮打开了':'装扮关掉了')},
fire(){const p=partyOf(dressDay());fireworks(p?.[0]||'今天也要开心',p?.[1]||'')}});
