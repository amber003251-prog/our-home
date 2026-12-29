'use strict';
// ---------- 两个人之间的小动作：抱抱、亲亲、拍一拍、烟花、累瘫了 ----------
// 每一下都是 acts 里的一条。对方打开时按先后演一遍，看过的编号记在自己手机上。
const PLAY={kiss:['亲亲','💋'],fire:['放烟花','🎆'],tired:['累瘫了','😮‍💨']},ACTK=['hug','kiss','pat','fire','tired','face'];
const SEEN='our-home-acts',seenActs=()=>ls.get(SEEN)||[];
const lastAct=w=>S.acts.filter(x=>x.by===w&&ACTK.includes(x.k)&&Date.now()-bornAt(x)<3*864e5).sort((a,b)=>bornAt(b)-bornAt(a))[0];
const actSay=x=>x.k==='pat'?patSay(x):x.k==='face'?faceSay(x):({hug:'抱了抱你',kiss:`亲了你 ${x.p?.length>1?x.p.length+' 下':'一下'}`,fire:'给你放了烟花',tired:'今天累瘫了'})[x.k];
const send=(k,o)=>{const x={id:uid(),by:me,k,d:today(),t:clock(),...o};S.acts.unshift(x);const ch=save();return{x,ch}};
const num=(v,a,b)=>Math.max(a,Math.min(b,+v||0));

// 全屏的一层。画布按屏幕大小铺满，关上时自己停
let playing=null;
const cover_=(cls,html)=>{playing?.end(true);const e=document.createElement('div');e.className='fun '+cls;e.innerHTML=`<canvas aria-hidden="true"></canvas>${html}<button class="ax" data-a="pkend" aria-label="关上">${CROSS}</button>`;document.body.append(e);
const c=e.querySelector('canvas'),x=c.getContext('2d'),R=Math.min(2,devicePixelRatio||1),o={e,c,x,W:innerWidth,H:innerHeight,raf:0,dead:false,draw:null,done:null};c.width=o.W*R;c.height=o.H*R;x.scale(R,R);
let last=performance.now();const step=t=>{if(o.dead)return;const k=Math.min(3,(t-last)/16.7);last=t;o.draw?.(t,k);o.raf=requestAnimationFrame(step)};o.raf=requestAnimationFrame(step);
o.say=t=>{const p=e.querySelector('p');if(p&&p.textContent!==t)p.textContent=t};
o.end=quick=>{if(o.dead)return;o.dead=true;cancelAnimationFrame(o.raf);if(playing===o)playing=null;o.done?.();if(quick)return e.remove();e.animate([{opacity:1},{opacity:0}],{duration:DUR(),fill:'forwards'}).finished.finally(()=>{e.remove();setTimeout(arrive,300)})};
playing=o;e.animate([{opacity:0},{opacity:1}],{duration:DUR()});return o};
const sentToast=(m,s)=>{render();toast(m,()=>{revert(s.ch);toast('收回来了')})};

// ---------- 爱心：先画好几种颜色，再一颗颗贴上去 ----------
const HC=[['#ff9db2','#e8315b'],['#ffb3a6','#f04f43'],['#ffc7d8','#f0699a'],['#ff8fa0','#c4183f'],['#ffd9c9','#ff8d73']];
let hsp=null;
const heartSprites=()=>hsp||(hsp=HC.map(([a,b])=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,60);x.beginPath();for(let i=0;i<=60;i++){const t=i/60*Math.PI*2;x[i?'lineTo':'moveTo'](16*Math.sin(t)**3*3.3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*3.3)}x.closePath();const g=x.createRadialGradient(-18,-22,4,0,0,66);g.addColorStop(0,a);g.addColorStop(1,b);x.shadowColor='#7a102a55';x.shadowBlur=8;x.shadowOffsetY=4;x.fillStyle=g;x.fill();x.shadowColor='transparent';x.fillStyle='#ffffff70';x.beginPath();x.ellipse(-25,-21,11,7,-.7,0,7);x.fill();return c}));
const drawHeart=(x,p,a=1)=>{x.globalAlpha=a;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.drawImage(heartSprites()[p.c],-p.s/2,-p.s/2,p.s,p.s);x.restore();x.globalAlpha=1};
// 一群爱心：从手指下面冒出来，飘到各自的位置停住，慢慢把屏幕铺满
const swarm=(o,X,Y)=>{const L=[],bits=[];let made=0,left=false;const cap=calm()?60:190;
return{L,at(x,y){X=x;Y=y},get made(){return made},
add(){if(L.length>=cap)return;const s=30+Math.random()*52+(made%9===0?46:0),i=made++;L.push({x:X+(Math.random()-.5)*26,y:Y+(Math.random()-.5)*20,tx:Math.random()*o.W,ty:40+Math.random()*(o.H-150),s:4,ts:s,r:(Math.random()-.5)*.5,c:i%HC.length,f:Math.random()*7,vy:0})},
leave(){left=true},pop(x,y){for(let i=L.length-1;i>=0;i--){const p=L[i];if(Math.hypot(p.x-x,p.y-y)<Math.max(26,p.s*.5)){L.splice(i,1);for(let j=0;j<7;j++){const a=j/7*6.283+Math.random();bits.push({x:p.x,y:p.y,vx:Math.cos(a)*3.4,vy:Math.sin(a)*3.4-1.4,s:p.s*.24,r:a,c:p.c,l:1})}return true}}return false},
draw(t,k){o.x.clearRect(0,0,o.W,o.H);for(let i=L.length-1;i>=0;i--){const p=L[i];p.s+=(p.ts-p.s)*.09*k;if(left){p.vy-=.16*k;p.y+=p.vy*k;p.x+=Math.sin(t/300+p.f)*.9*k;if(p.y<-90){L.splice(i,1);continue}}else{p.x+=(p.tx-p.x)*.028*k;p.y+=(p.ty-p.y)*.028*k}const b=1+Math.sin(t/420+p.f)*.05;drawHeart(o.x,{x:p.x+Math.sin(t/900+p.f)*4,y:p.y+Math.cos(t/800+p.f)*5,s:p.s*b,r:p.r+Math.sin(t/700+p.f)*.09,c:p.c})}
for(let i=bits.length-1;i>=0;i--){const p=bits[i];p.x+=p.vx*k;p.y+=p.vy*k;p.vy+=.16*k;p.l-=.028*k;if(p.l<=0){bits.splice(i,1);continue}drawHeart(o.x,p,p.l)}}}};

// 抱抱：按着就一直冒，松手发出去。对方看到的时间和按的一样长
const EVERY=75,HOLD=30000;
const hugMake=()=>{const o=cover_('warm','<p role="status">按住屏幕，抱一抱</p>'),s=swarm(o,o.W/2,o.H/2);let t0=0,acc=0,sent=false;
o.draw=(t,k)=>{if(t0&&!sent){acc+=k*16.7;while(acc>EVERY){acc-=EVERY;s.add()}if(t-t0>HOLD)up()}s.draw(t,k)};
const up=()=>{if(!t0||sent)return;const ms=Math.min(HOLD,performance.now()-t0);if(ms<450){t0=0;o.say('按久一点，松手才发出去');return}sent=true;const r=send('hug',{ms:Math.round(ms)});s.leave();o.say(`${N[other()]}会看到的`);setTimeout(()=>{o.end();sentToast(`${N[other()]}会看到的`,r)},1700)};
o.e.onpointerdown=e=>{if(e.target.closest('button')||sent)return;e.preventDefault();try{o.e.setPointerCapture(e.pointerId)}catch(x){}t0=performance.now();acc=EVERY;s.at(e.clientX,e.clientY);o.say('松手就发出去')};o.e.onpointermove=e=>t0&&s.at(e.clientX,e.clientY);o.e.onpointerup=o.e.onpointercancel=up};
const hugShow=x=>{const o=cover_('warm got',`<p role="status">${h(N[x.by])}抱了抱你</p><div class="row fb">${btn('pkend','收下','','btn')}</div>`),s=swarm(o,o.W/2,o.H*.62),ms=num(x.ms,450,HOLD);let run=0,acc=0,n=0;const mine=x.by===me||S.acts.some(y=>y.re===x.id);
o.draw=(t,k)=>{run+=k*16.7;if(run<ms){acc+=k*16.7;while(acc>EVERY){acc-=EVERY;s.add()}}s.draw(t,k)};
o.e.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(s.pop(e.clientX,e.clientY)){n++;if(!mine)o.say(`戳破了 ${n} 颗`)}});
o.done=()=>{if(n&&!mine){send('pop',{re:x.id,n});render()}}};

// 亲亲：点哪里，唇印就留在哪里
let lsp=null;
const lipSprite=()=>{if(lsp)return lsp;const c=document.createElement('canvas');c.width=320;c.height=240;const x=c.getContext('2d');x.translate(160,112);const g=x.createLinearGradient(0,-70,0,90);g.addColorStop(0,'#c8143f');g.addColorStop(.5,'#e23a5e');g.addColorStop(1,'#b80f38');x.fillStyle=g;
const up=new Path2D('M-138 4C-104-30-66-66-34-64C-16-63-8-50 0-48C8-50 16-63 34-64C66-66 104-30 138 4C96-2 52-12 26-10C14-9 8-4 0-4C-8-4-14-9-26-10C-52-12-96-2-138 4Z'),lo=new Path2D('M-126 14C-88 8-50 6-26 9C-12 11-8 14 0 14C8 14 12 11 26 9C50 6 88 8 126 14C98 58 52 86 0 86C-52 86-98 58-126 14Z');x.fill(up);x.fill(lo);
// 唇纹：顺着嘴唇擦掉一些细线，边上再淡一点
x.globalCompositeOperation='destination-out';x.lineCap='round';for(let i=-15;i<=15;i++){const X=i*8.4,q=1-Math.abs(i)/17;x.globalAlpha=.32+((i*7)&3)*.13;x.lineWidth=1.3+((i*5)&3)*.8;x.beginPath();x.moveTo(X*.72,-7);x.quadraticCurveTo(X*.9,-26*q,X*1.05,-58*q);x.stroke();x.beginPath();x.moveTo(X*.76,18);x.quadraticCurveTo(X*.95,42*q,X*.92,12+70*q);x.stroke()}x.globalAlpha=1;return lsp=c};
const kissDraw=(o,L,t)=>{o.x.clearRect(0,0,o.W,o.H);for(const p of L){const a=Math.min(1,(t-p.t0)/220);if(a<=0)continue;const s=(1.5-.5*a)*p.s;o.x.save();o.x.globalAlpha=a*.94;o.x.translate(p.x*o.W,p.y*o.H);o.x.rotate(p.r);o.x.drawImage(lipSprite(),-s/2,-s*.375,s,s*.75);o.x.restore()}};
const kissAt=(p,i,t0)=>({x:num(p[0],0,1),y:num(p[1],0,1),r:((i*37)%70-35)*Math.PI/180,s:112+(i*29)%46,t0});
const kissMake=()=>{const o=cover_('warm kissy',`<p role="status">想亲哪里就点哪里</p><div class="row fb" hidden>${btn('kissback','少亲一下','','btn alt')}${btn('kissok',`给${h(N[other()])}`,'','btn')}</div>`),L=[],P0=[];o.draw=t=>kissDraw(o,L,t);const foot=()=>o.e.querySelector('.fb').hidden=!L.length;
o.e.addEventListener('pointerdown',e=>{if(e.target.closest('button')||L.length>=24)return;e.preventDefault();const p=[+(e.clientX/o.W).toFixed(3),+(e.clientY/o.H).toFixed(3)];P0.push(p);L.push(kissAt(p,L.length,performance.now()));foot()});
o.undo=()=>{L.pop();P0.pop();foot()};o.ok=()=>{if(!P0.length)return;const r=send('kiss',{p:P0});o.end();sentToast(`${N[other()]}会看到的`,r)}};
const kissShow=x=>{const P0=(Array.isArray(x.p)?x.p:[]).slice(0,24),o=cover_('warm kissy got',`<p role="status">${h(N[x.by])}${actSay(x)}</p><div class="row fb">${x.by===me?'':btn('play','亲回去','data-v="kiss"','btn alt')}${btn('pkend','收下','','btn')}</div>`),t0=performance.now()+500,L=P0.map((p,i)=>kissAt(p,i,t0+i*420));o.draw=t=>kissDraw(o,L,t)};

// 累瘫了：屋里暗下来，猫睡在旁边打呼噜；对方点一下，盖上被子
const QUILT=(()=>{let s='';for(let y=0;y<5;y++)for(let x=0;x<9;x++)s+=`<rect x="${x*50}" y="${y*50+26}" width="50" height="50" fill="${['#c9636f','#f1d9c4','#8f3d4c','#e6b08f'][(x*2+y*3+(x*y)%2)%4]}"/><path d="M${x*50+6} ${y*50+32}h38v38h-38z" fill="none" stroke="#fff6" stroke-width="1.6" stroke-dasharray="4 4"/>`;return`<svg viewBox="0 0 450 276" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="qc"><path d="M0 34C60 6 120 30 190 20S330 4 450 30V276H0Z"/></clipPath></defs><g clip-path="url(#qc)">${s}<path d="M0 34C60 6 120 30 190 20S330 4 450 30V58C330 32 250 48 190 48S60 34 0 62Z" fill="#fff4e6"/></g></svg>`})();
const tiredScene=(p,foot,on)=>{const o=cover_('sleepy',`<div class="bedn"><i class="cs" aria-hidden="true"></i><span class="zz2" aria-hidden="true"><i>呼</i><i>噜</i><i>呼</i><i>噜</i></span><div class="quilt${on?' on':''}">${QUILT}</div></div><p role="status">${p}</p>${foot}`);return o};
const tiredMake=()=>{const r=send('tired',{}),o=tiredScene(`${h(N[other()])}会看到的，歇着吧`,'');render();toast('歇着吧',()=>{revert(r.ch);playing?.end();toast('收回来了')});setTimeout(()=>o.end(),7000)};
const tiredShow=x=>{const done=S.acts.some(y=>y.re===x.id),o=tiredScene(`${h(N[x.by])}今天累瘫了`,done||x.by===me?'':'<span class="hint2">点一下，盖上被子</span>',done);if(done||x.by===me)return;let on=false;
o.e.addEventListener('click',e=>{if(e.target.closest('button')||on)return;on=true;o.e.querySelector('.hint2')?.remove();o.e.querySelector('.quilt').classList.add('on');o.say('盖好了');send('cover',{re:x.id});render();setTimeout(()=>o.end(),3200)})};

// ---------- 烟花：点哪里炸哪里，隔多久点的也一起记下来 ----------
const FC=[['#ffd35c','#ff9f43'],['#ff7a8a','#ffc2cc'],['#7fd4ff','#d6f1ff'],['#c9a2ff','#f0dcff'],['#8be0a4','#e2ffd9'],['#fff3d0','#ffd35c'],['#ff6f91','#ffd1dc']];
// 一片天：shoot 先升起来再炸，i 决定颜色和样子，两台手机上一样
const sky=(x,W,H)=>{const P_=[],R_=[];const boom=(X,Y,i,kind)=>{const col=FC[kind==='love'?6:i%FC.length],type=kind==='love'?2:i%5,n=calm()?26:type===3?70:92,k=Math.min(W,520)/150;for(let j=0;j<n;j++){const a=j/n*6.283+(j%2)*.02;let v=(type===1?1:type===3?.5+(j%7)/9:.45+((j*37)%60)/92)*k,vx=Math.cos(a)*v,vy=Math.sin(a)*v;if(type===2){const q=k*.066;vx=16*Math.sin(a)**3*q;vy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*q}P_.push({x:X,y:Y,vx,vy,l:1,d:type===3?.0065:.011+((j*13)%9)*.0006,g:type===3?.03:.022,c:type===4?FC[j%FC.length][0]:col[j%5?0:1],s:type===3?1.7:2.3,tw:type===0&&j%4===0})}P_.push({x:X,y:Y,vx:0,vy:0,l:1,d:.11,g:0,c:col[1],s:k*9,fl:1})};
return{shoot(X,Y,i,kind){R_.push({x:X+(((i*53)%60)-30),y:H+10,X,Y,t:0,i,kind})},paper(X,Y){for(let j=0;j<46;j++)P_.push({x:X,y:Y,vx:(Math.random()-.5)*7,vy:-Math.random()*6-1,l:1,d:.007,g:.08,c:FC[j%FC.length][0],s:5,pp:Math.random()*6})},get empty(){return!P_.length&&!R_.length},
draw(k){x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.fillStyle=`rgba(0,0,0,${Math.min(1,.16*k)})`;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';
for(let i=R_.length-1;i>=0;i--){const r=R_[i];r.t+=k/34;const q=1-(1-Math.min(1,r.t))**2,X=r.x+(r.X-r.x)*q,Y=r.y+(r.Y-r.y)*q;x.fillStyle='#ffe2a8';x.beginPath();x.arc(X+Math.sin(r.t*24)*1.2,Y,2.1,0,7);x.fill();if(r.t>=1){R_.splice(i,1);boom(r.X,r.Y,r.i,r.kind)}}
for(let i=P_.length-1;i>=0;i--){const p=P_[i];p.x+=p.vx*k;p.y+=p.vy*k;p.vx*=.975;p.vy=p.vy*.975+p.g*k;p.l-=p.d*k;if(p.l<=0){P_.splice(i,1);continue}x.globalAlpha=(p.fl?.3:1)*Math.min(1,p.l*1.5)*(p.tw&&p.l<.6?Math.random():1);x.fillStyle=p.c;if(p.pp!==undefined){x.save();x.translate(p.x,p.y);x.rotate(p.pp+=.12*k);x.fillRect(-2.5,-4,5,8);x.restore()}else{x.beginPath();x.arc(p.x,p.y,p.s*(.4+p.l*.6),0,7);x.fill()}}x.globalAlpha=1}}};
const fireMake=()=>{const o=cover_('sky',`<p role="status">点哪里，哪里就开花</p><div class="row fb" hidden>${btn('fireok',`给${h(N[other()])}也放一遍`,'','btn')}</div>`),s=sky(o.x,o.W,o.H),P0=[];let t0=0;o.draw=(t,k)=>s.draw(k);
o.e.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();const now=performance.now();if(!t0){t0=now;o.say('')}if(P0.length<40)P0.push([+(e.clientX/o.W).toFixed(3),+(e.clientY/o.H).toFixed(3),Math.round(Math.min(now-t0,60000))]);s.shoot(e.clientX,e.clientY,P0.length);o.e.querySelector('.fb').hidden=false});
o.ok=()=>{const r=send('fire',{p:P0});o.end();sentToast(`${N[other()]}会看到的`,r)}};
const fireShow=x=>{const P0=(Array.isArray(x.p)?x.p:[]).slice(0,40),o=cover_('sky got',`<p role="status">${h(N[x.by])}给你放了烟花</p><div class="row fb">${x.by===me?'':btn('play','也放几朵','data-v="fire"','btn alt')}${btn('pkend','看完了','','btn')}</div>`),s=sky(o.x,o.W,o.H);let i=0,run=-500,extra=P0.length;
// 隔得太久的空当缩短一点，不让人干等
let q=0,prev=0;const T=P0.map(p=>{q+=Math.min(1800,Math.max(0,num(p[2],0,60000)-prev));prev=num(p[2],0,60000);return q});
o.draw=(t,k)=>{run+=k*16.7;while(i<P0.length&&T[i]<=run){s.shoot(num(P0[i][0],0,1)*o.W,num(P0[i][1],0,1)*o.H,i+1);i++}s.draw(k)};o.e.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))s.shoot(e.clientX,e.clientY,++extra)})};

// ---------- 拍一拍造句：谁 怎么了 谁的哪里，并怎么样 ----------
const VERB={拍:['拍了拍','👋',''],戳:['戳了戳','👉',''],亲:['亲了','💋','一口'],抱:['抱了抱','🤗',''],捏:['捏了捏','🤏',''],咬:['咬了','🦷','一口'],踹:['踹了','🦶','一脚']};
const nmc=w=>w==='c'?N.p:N[w]||'';
const PART=['','脑袋','脸','耳朵','胳膊','肚子','屁股','脚丫'];
const TAIL=['抢走了被子','假装什么都没发生','转身就跑','要求来一杯奶茶','宣布今晚不洗碗','把冰脚丫贴了上去','说了句辛苦啦','顺手拿走了遥控器','觉得手感不错，又来了一下','问晚饭吃什么','打了个喷嚏','被弹了回来','往床里挤了挤','说再睡五分钟','偷吃了一口零食','露出得意的笑','说下班早点回来','要求立刻抱回来','占走了大半张床','拔走了充电器','说今天也很好看','赖着不走了','嫌弃地擦了擦手','说这是利息','记在了小本本上','趁机蹭了蹭','说等会儿还来','说外卖到了快去拿','关掉了闹钟','把袜子塞进沙发缝里','说明天想吃火锅','深情地说：该铲屎了','一脸无辜地看着天花板','借肩膀靠了一会儿','坚称没有生气','留下了最后一颗草莓','说这个月零花钱花完了','问快递怎么又到了','要求讲个故事再睡','说刚才那下不算','把凉手伸进了后脖子','端走了刚泡好的面'];
const CATTAIL=['一屁股坐在了脸上','打翻了一杯水','要求立刻开罐头','掉了一身毛','呼噜了两声','转头去挠沙发','踩着肚子走了过去','假装不认识','盯着空气看了很久','霸占了刚坐热的位子','凌晨四点又来了一次','把笔扒拉到了地上'];
const patSay=x=>`${nmc(x.w)}${(VERB[x.v]||VERB.拍)[0]}${nmc(x.to)}${x.at?'的'+x.at:''}${(VERB[x.v]||VERB.拍)[2]}${x.tail?'，并'+x.tail:''}`;
let PT=null;
const ownTails=()=>[...new Set(S.acts.filter(x=>x.k==='pat'&&x.own&&x.tail).map(x=>x.tail))];
const rollTail=()=>{const L=[...(PT.w==='c'?[...CATTAIL,...CATTAIL,...TAIL]:TAIL),...ownTails(),...ownTails()].filter(t=>t!==PT.tail);PT.tail=L[Math.floor(Math.random()*L.length)];PT.own=ownTails().includes(PT.tail)};
const patNew=v=>{PT={w:me,v:v||'拍',to:other(),at:'',tail:'',own:false};rollTail()};
const patOpt=(k,v,t)=>`<button type="button" class="chip ${PT[k]===v?'on':''}" data-a="patset" data-k_="${k}" data-v="${h(v)}" aria-pressed="${PT[k]===v}">${t}</button>`;
const patHtml=()=>`<form id="patf"><h2 id="dt">拍一拍</h2><p class="psay" aria-live="polite">${h(patSay({...PT,tail:''}))}，并</p><div class="ptail"><input id="patt" maxlength="40" value="${h(PT.tail)}" autocomplete="off" aria-label="后半句，可以自己写"><button type="button" class="dice" data-a="patroll" aria-label="换一句">🎲</button></div>
<div class="opts">${patOpt('w',me,h(N[me]))}${patOpt('w','c',h(N.p))}</div><div class="opts">${Object.keys(VERB).map(v=>patOpt('v',v,v)).join('')}</div>
<div class="opts">${patOpt('to',other(),h(N[other()]))}${PT.w==='c'?patOpt('to',me,h(N[me])):patOpt('to','c',h(N.p))}</div><div class="opts">${PART.map(p=>patOpt('at',p,p||'整个')).join('')}</div>
<button class="btn">就这句</button>${S.acts.some(x=>x.k==='pat')?btn('go','说过的','type="button" data-v="saylog"','link'):''}</form>`;
const patPaint=()=>{const b=$('dlg').querySelector('.body'),y=$('dlg').scrollTop;b.innerHTML=patHtml();$('dlg').scrollTop=y};
const patMake=v=>{patNew(v);open=null;dlg(patHtml())};
// 每个动作都让这张纸条真的挨一下
const HITS={
拍:(c,e)=>{c.animate([0,1,2].flatMap(i=>[{transform:'none',offset:i/3},{transform:'scale(1.05,.88) translateY(8px)',offset:i/3+.14}]).concat({transform:'none',offset:1}),{duration:1300});e.animate([0,1,2].flatMap(i=>[{transform:'translate(10px,-120px) rotate(-28deg)',offset:i/3},{transform:'translate(0,-46px) rotate(8deg)',offset:i/3+.14}]).concat({transform:'translate(20px,-150px)',opacity:0,offset:1}),{duration:1300,fill:'forwards'})},
戳:(c,e)=>{c.animate([0,1,2].flatMap(i=>[{transform:'none',offset:i/3},{transform:'translateX(16px) rotate(1.6deg)',offset:i/3+.1},{transform:'translateX(-5px)',offset:i/3+.2}]).concat({transform:'none',offset:1}),{duration:1200});e.style.left='0';e.animate([0,1,2].flatMap(i=>[{transform:'translateX(-70px)',offset:i/3},{transform:'translateX(-14px)',offset:i/3+.1}]).concat({transform:'translateX(-120px)',opacity:0,offset:1}),{duration:1200,fill:'forwards'})},
亲:(c,e)=>{c.animate([{transform:'none'},{transform:'scale(.93)',offset:.35},{transform:'scale(1.04)',offset:.55},{transform:'none'}],{duration:1000});e.style.fontSize='110px';e.animate([{transform:'scale(2.6)',opacity:0},{transform:'scale(1)',opacity:1,offset:.35},{transform:'scale(1)',opacity:1}],{duration:1000,fill:'forwards'})},
抱:(c,e)=>{c.animate([{transform:'none'},{transform:'scale(.82,1.08)',offset:.35},{transform:'scale(.8,1.1) rotate(-2deg)',offset:.5},{transform:'scale(.82,1.08) rotate(2deg)',offset:.7},{transform:'none'}],{duration:1700});e.style.fontSize='92px';e.animate([{transform:'translateY(160px) scale(.5)',opacity:0},{transform:'translateY(70px)',opacity:1,offset:.35},{transform:'translateY(70px)',opacity:1,offset:.8},{transform:'translateY(70px)',opacity:1}],{duration:1700,fill:'forwards'})},
捏:(c,e)=>{c.animate([{transform:'none'},{transform:'skewX(-9deg) scale(1.12,.92)',offset:.3},{transform:'skewX(8deg) scale(1.14,.9)',offset:.55},{transform:'skewX(-3deg)',offset:.8},{transform:'none'}],{duration:1400,transformOrigin:'0 50%'});e.animate([{transform:'translate(130px,-20px)',opacity:0},{transform:'translate(112px,0) rotate(-14deg)',opacity:1,offset:.3},{transform:'translate(120px,0) rotate(14deg)',opacity:1,offset:.55},{transform:'translate(170px,-60px)',opacity:0}],{duration:1400,fill:'forwards'})},
咬:(c,e)=>{e.animate([{transform:'translate(150px,-150px) scale(1.6)',opacity:0},{transform:'translate(118px,-62px) scale(1.2)',opacity:1,offset:.4},{transform:'translate(118px,-52px) scale(.8)',opacity:1,offset:.55},{transform:'translate(190px,-150px)',opacity:0}],{duration:1100,fill:'forwards'});setTimeout(()=>c.classList.add('bitten'),calm()?1:520);c.animate([{transform:'none',offset:.45},{transform:'translateX(-12px) rotate(-3deg)',offset:.55},{transform:'translateX(9px) rotate(2deg)',offset:.7},{transform:'none'}],{duration:1100})},
踹:(c,e)=>{e.animate([{transform:'translate(-190px,90px) rotate(-30deg)',opacity:0},{transform:'translate(-96px,36px) rotate(12deg)',opacity:1,offset:.22},{transform:'translate(-190px,90px)',opacity:0,offset:.45},{opacity:0}],{duration:2100,fill:'forwards'});c.animate([{transform:'none',offset:0},{transform:'none',offset:.2},{transform:'translate(120vw,-55vh) rotate(700deg)',offset:.5},{transform:'translate(-120vw,10vh) rotate(-60deg)',offset:.51},{transform:'translate(-4vw,0) rotate(9deg)',offset:.8},{transform:'rotate(-5deg)',offset:.9},{transform:'none'}],{duration:2100,easing:'ease-in-out'})}};
const patShow=x=>{const o=cover_('pat'+(x.by===me?'':' got'),`<div class="pwrap"><div class="pcard" role="status">${h(patSay(x))}</div><span class="phand" aria-hidden="true">${x.w==='c'&&!['亲','咬'].includes(x.v)?'🐾':VERB[x.v]?.[1]||'👋'}</span></div>${x.w==='c'?'<i class="cs pc" aria-hidden="true"></i>':''}${x.by===me?'':`<div class="row fb">${btn('patback','回敬一下',`data-v="${h(x.v)}"`,'btn alt')}${btn('pkend','知道了','','btn')}</div>`}`);
const hit=()=>{const c=o.e.querySelector('.pcard');c.classList.remove('bitten');if(calm())return;(HITS[x.v]||HITS.拍)(c,o.e.querySelector('.phand'))};setTimeout(hit,calm()?1:700);o.e.querySelector('.pwrap').onclick=hit;if(x.by===me)setTimeout(()=>o.end(),calm()?1500:3600)};
P.saylog=()=>{const L=S.acts.filter(x=>x.k==='pat'||x.k==='face').sort((a,b)=>bornAt(b)-bornAt(a));let d='';return`<div class="saylog">${L.slice(0,more).map(x=>`${x.d===d?'':`<h2 class="s">${dayS(d=x.d)}</h2>`}<button data-a="replay" data-id="${h(x.id)}">${h(actSay(x))}</button>`).join('')}</div>${older(L.length)}`};TITLE.saylog='说过的';

// ---------- 对方的动作，一打开就按先后演 ----------
const SHOW={face:x=>faceShow(x),hug:hugShow,kiss:kissShow,pat:patShow,fire:fireShow,tired:tiredShow,
pop:x=>{const o=cover_('warm got',`<p role="status">${h(N[x.by])}戳破了 ${num(x.n,1,999)} 颗爱心</p>`),s=swarm(o,o.W/2,o.H/2);for(let i=0;i<Math.min(60,num(x.n,1,60)+8);i++)s.add();let n=0,run=0;const a=num(x.n,1,40);o.draw=(t,k)=>{run+=k*16.7;if(run>1100+n*90&&n<a&&s.L.length){const p=s.L[0];s.pop(p.x,p.y);n++}if(run>1600+a*90)s.leave();if(run>3400+a*90)o.end();s.draw(t,k)}},
cover:x=>{const o=tiredScene(`${h(N[x.by])}给你盖了被子`,'');setTimeout(()=>o.e.querySelector('.quilt').classList.add('on'),900);setTimeout(()=>o.end(),5200)}};
const waiting=()=>{const L=seenActs(),w=other();return S.acts.filter(x=>x.by===w&&SHOW[x.k]&&Date.now()-bornAt(x)<3*864e5&&!L.includes(x.id)).sort((a,b)=>bornAt(a)-bornAt(b))};
// 打开时先演最近的一个，剩下的留着红点，点照片一个个看
let arrT=0;const showAct=x=>{ls.set(SEEN,[x.id,...seenActs().filter(i=>i!==x.id)].slice(0,300));SHOW[x.k]?.(x);setTimeout(render,60)};
const arrive=()=>{if(document.hidden||playing||FW||writing||drop||$('dlg').open||view!=='home')return;const x=waiting().at(-1);if(!x||bornAt(x)<=arrT)return;arrT=bornAt(x);showAct(x)};
// 手势只留十天，之后只剩那句话，免得越存越大
const thin=()=>{let n=0;for(const x of S.acts)if(x.k==='face'&&x.by===me&&x.s&&Date.now()-bornAt(x)>864e6){delete x.s;n++}if(n)save()};setTimeout(thin,20000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)arrT=0;else setTimeout(arrive,500)});
const MAKE={face:()=>faceMake(),hug:hugMake,kiss:kissMake,fire:fireMake,tired:tiredMake,pat:()=>faceMake()};
const playBtns=()=>`<div class="pks">${Object.entries(PLAY).map(([k,[t,e]])=>`<button data-a="play" data-v="${k}"><i aria-hidden="true">${e}</i>${t}</button>`).join('')}<button data-a="go" data-v="five" class="${gmDot()?'dot':''}"><i aria-hidden="true">🐟</i>五子棋</button></div>`;
Object.assign(A,{
play(b){const k=b.dataset.v;playing?.end(true);if($('dlg').open){$('dlg').addEventListener('close',()=>MAKE[k](),{once:true});close()}else MAKE[k]()},
poke(){if($('dlg').open)close();faceMake()},nextact(){const x=waiting()[0];x?showAct(x):faceMake()},
pkend(){playing?.end()},kissback(){playing?.undo?.()},kissok(){playing?.ok?.()},fireok(){playing?.ok?.()},
replay(b){const x=one('acts',b.dataset.id);if(x&&SHOW[x.k])SHOW[x.k]?.(x)},
patset(b){const{k_:k,v}=b.dataset;PT.tail=$('patt').value;PT[k]=v;if(k==='w'){if(v==='c'&&PT.to==='c')PT.to=other();if(v!=='c'&&PT.to===me)PT.to=other();if(!PT.own)rollTail()}patPaint()},
patroll(b){rollTail();$('patt').value=PT.tail;if(!calm())b.animate([{transform:'rotate(0)'},{transform:'rotate(360deg) scale(1.2)'},{transform:'rotate(720deg)'}],{duration:450,easing:'ease-out'})},
patback(b){const v=b.dataset.v;playing?.end(true);patMake(v)}});
document.addEventListener('submit',e=>{if(e.target.id!=='patf')return;e.preventDefault();e.stopImmediatePropagation();const t=$('patt').value.trim().replace(/^，?并/,'').slice(0,40),r=send('pat',{w:PT.w,v:PT.v,to:PT.to,at:PT.at,tail:t,own:!!t&&!TAIL.includes(t)&&!CATTAIL.includes(t)});close();setTimeout(()=>{patShow(r.x);sentToast(`${N[other()]}会看到的`,r)},DUR())},true);

// ---------- 对方上次来的时间 ----------
// 开着的时候几分钟记一次，存在单独的小文件里，不用每次传全部记录
const ONLINE=3e5,hereOn=w=>Date.now()-(S.set['on-'+w]||0)<ONLINE;
const partS=H=>H<5?'半夜':H<9?'早上':H<11?'上午':H<13?'中午':H<18?'下午':H<23?'晚上':'半夜';
const seenS=w=>{const t=S.set['on-'+w];if(!t)return'';if(hereOn(w))return`${N[w]}也在`;const d=new Date(t),D=ymd(d),m=Math.round((Date.now()-t)/6e4);return m<60?`${N[w]}刚刚来过`:`${N[w]}${D===today()?'今天':dayS(D)}${partS(d.getHours())}来过`};
const seenHtml=()=>{const t=seenS(other());return t?`<span class="seen ${hereOn(other())?'on':''}">${h(t)}</span>`:''};
const seenPaint=()=>document.querySelectorAll('.seenw').forEach(e=>e.innerHTML=seenHtml());
const beat=()=>{if(!C||document.hidden)return;seenPaint();if(Date.now()-(S.set['on-'+me]||0)<18e4)return;S.set['on-'+me]=Date.now();save()};
setTimeout(beat,2500);setInterval(beat,30000);document.addEventListener('visibilitychange',()=>setTimeout(beat,800));

// ---------- 晚安灯：主卧一人一盏，两盏都关了，整栋房子就黑下来 ----------
const nightOf=()=>hourNow()<12?plus(today(),-1):today();
const lampOut=w=>isNight()&&S.set['lamp-'+w]?.d===nightOf();
const bothOut=()=>lampOut('a')&&lampOut('b');
Object.assign(A,{lamp(b){const w=b.dataset.v;if(!isNight())return murmur(b,'天还亮着');if(w!==me)return murmur(b,lampOut(w)?`${N[w]}睡了`:`${N[w]}的灯还亮着`);const off=!lampOut(me);if(off)S.set['lamp-'+me]={d:nightOf(),t:Date.now()};else delete S.set['lamp-'+me];save();render();const e=document.querySelector(`#room [data-a=lamp][data-v="${me}"]`);if(e)murmur(e,off?bothOut()?'都睡啦，晚安':'晚安':'灯亮了')}});
