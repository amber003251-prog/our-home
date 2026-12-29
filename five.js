'use strict';
// ---------- 五子棋：谁打开谁走下一步 ----------
// 整盘棋是 set/gm 一条：m 按顺序记下每一步的格子，双数步是 first 走的。只有轮到的人能走，所以两边不会撞上
const GN=13,gm=()=>S.set.gm&&Array.isArray(S.set.gm.m)?S.set.gm:null;
const BETS=['洗一次碗','捏肩十分钟','铲三天猫砂','请喝一杯奶茶','拿一周快递','先去把被窝暖好','做一顿早饭','说三句好听的','吹一次头发','今晚看什么听对方的','剥一盘虾','下楼买一次夜宵','拖一次地','倒一周垃圾','讲一个睡前故事','周末早上不许催起床','当一天跑腿','把阳台的衣服收了'];
const gTurn=g=>g.m.length%2?(g.first==='a'?'b':'a'):g.first;
const gWho=(g,i)=>i%2?(g.first==='a'?'b':'a'):g.first;
// 最后一步有没有连成五个，连成了就给出那五个格子
const five5=m=>{const n=m.length-1;if(n<8)return null;const mine=new Set(m.filter((_,i)=>i%2===n%2)),c=m[n],X=c%GN,Y=Math.floor(c/GN);for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const L=[c];for(const s of[1,-1])for(let k=1;;k++){const x=X+dx*k*s,y=Y+dy*k*s;if(x<0||y<0||x>=GN||y>=GN||!mine.has(y*GN+x))break;L.push(y*GN+x)}if(L.length>=5)return L}return null};
let gPick=null,gBet='',gSeen=0;
const PIECE=`<defs><radialGradient id="ph" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9db0"/><stop offset="1" stop-color="#d81f4b"/></radialGradient><linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0a0"/><stop offset=".55" stop-color="#e9a441"/><stop offset="1" stop-color="#b86f1c"/></linearGradient>
<g id="gh"><path d="M0 3.700C-1.200 2.700-4 .800-4-1.400-4-2.900-3-3.700-2-3.700-1.100-3.700-.400-3.200 0-2.400.400-3.200 1.100-3.700 2-3.700 3-3.700 4-2.900 4-1.400 4 .800 1.200 2.700 0 3.700Z" fill="url(#ph)" stroke="#9c1136" stroke-width=".25"/><ellipse cx="-1.900" cy="-1.900" rx=".9" ry=".55" fill="#fff" opacity=".6" transform="rotate(-35 -1.900 -1.900)"/></g>
<g id="gf"><path d="M-4.300-2.100-2.300-.300C-1.100-1.900.700-2.300 2.100-1.800 3.500-1.300 4.300-.300 4.300.150 4.300.650 3.500 1.600 2.100 2.100.700 2.500-1.100 2-2.300.600L-4.300 2.400C-3.700 1-3.700-.700-4.300-2.100Z" fill="url(#pf)" stroke="#8a4e10" stroke-width=".28"/><circle cx="2.700" cy="-.350" r=".42" fill="#4a2a10"/><path d="M1.500-1.500C1-.500 1 .800 1.500 1.700M-.200-.800V1.100M-1.200-.400V.700" stroke="#8a4e10" stroke-width=".3" fill="none" stroke-linecap="round"/></g></defs>`;
const boardSvg=g=>{const at=c=>[c%GN*10+5,Math.floor(c/GN)*10+5],win=g.w?new Set(five5(g.m)||[]):null,W=GN*10;let s='';for(let i=0;i<GN;i++)s+=`M5 ${i*10+5}H${W-5}M${i*10+5} 5V${W-5}`;
return`<svg class="gmb" viewBox="0 0 ${W} ${W}" role="img" aria-label="棋盘，已经走了 ${g.m.length} 步">${PIECE}<path d="${s}" stroke="#9a6a3a" stroke-width=".35" fill="none"/>${[[3,3],[9,3],[6,6],[3,9],[9,9]].map(([x,y])=>`<circle cx="${x*10+5}" cy="${y*10+5}" r=".9" fill="#9a6a3a"/>`).join('')}
${g.m.map((c,i)=>{const[x,y]=at(c);return`<g class="pc0${i===g.m.length-1?' last':''}${win&&!win.has(c)?' off':''}" data-c="${c}" transform="translate(${x} ${y})">${i===g.m.length-1&&!win?'<circle r="4.900" fill="#fff" opacity=".55"/>':''}<use href="#${i%2?'gf':'gh'}"/></g>`}).join('')}
${gPick!==null&&!g.w&&!g.m.includes(gPick)?(([x,y])=>`<g class="ghost" transform="translate(${x} ${y})"><circle r="4.900" fill="none" stroke="#c43d5d" stroke-width=".5" stroke-dasharray="1.500 1"/><use href="#${g.m.length%2?'gf':'gh'}" opacity=".55"/></g>`)(at(gPick)):''}</svg>`};
const chess=(g,w)=>g.first===w?'爱心':'小鱼干';
const gSay=g=>{const o=other(),w=gTurn(g);if(g.w==='draw')return'下满了，平手';if(g.w)return g.w===me?'你赢了':`${N[o]}赢了`;return w===me?gPick===null?'到你啦':'再点一下放这':`等${N[o]}走`};
TITLE.five='五子棋';
P.five=()=>{const g=gm();if(g?.w)ls.set('our-home-gm',g.id);if(g?.t)ls.set(GSEEN,g.t);if(!g){if(!gBet)gBet=BETS[Math.floor(Math.random()*BETS.length)];
return`<section class="box k3 bet"><h2>输的人</h2><div class="ptail"><input id="gbet" maxlength="30" value="${h(gBet)}" autocomplete="off" aria-label="输的人做什么"><button class="dice" type="button" data-a="gmroll" aria-label="换一个">🎲</button></div>${btn('gmnew','开一局','','btn')}</section>${iouHtml(false)}`}
const o=other(),mine=!g.w&&gTurn(g)===me,back=!g.w&&g.m.length&&gWho(g,g.m.length-1)===me;
return`<div class="gmtop"><b role="status">${h(gSay(g))}</b>${seenHtml()}</div><div class="gmw ${mine?'my':''}" id="gmw">${boardSvg(g)}</div><p class="gmleg">${h(N[me])}是${chess(g,me)}，${h(N[o])}是${chess(g,o)}。${g.bet?`输的人${h(g.bet)}`:''}</p>
${g.w?btn('gmover','再来一局','','btn wide'):`<div class="row two2">${back?btn('gmback','拿回这一步','','link'):''}${btn('gmquit','不下了','','link')}</div>`}${g.w&&g.w!=='draw'?iouHtml(false):''}`};
// 猫有时候走过棋盘，踩到的棋子跳一下，跳完还在原处
const catWalk=()=>{const w=$('gmw');if(!w||calm()||!DRESS()||w.querySelector('.gmcat'))return;const c=document.createElement('i'),y=12+Math.random()*62,W=w.clientWidth;c.className='cs gmcat walkl';c.style.top=y+'%';w.append(c);const T=3600;
c.animate([{transform:`translateX(${W}px)`},{transform:'translateX(-120px)'}],{duration:T,easing:'linear'}).finished.finally(()=>c.remove());
w.querySelectorAll('.pc0').forEach(p=>{const n=+p.dataset.c,px=(n%GN+.5)/GN*W,py=(Math.floor(n/GN)+.5)/GN*100;if(py<y+4||py>y+27)return;setTimeout(()=>{const u=p.querySelector('use');u.animate([{transform:'none'},{transform:`translate(${Math.random()*8-4}px,-9px) rotate(${Math.random()*80-40}deg)`,offset:.35},{transform:'none'}],{duration:620,easing:'ease-out'})},Math.max(0,(W-px+20)/(W+120)*T))})};
const iouAll=()=>S.iou.filter(x=>x.text);
const iouHtml=all=>{const L=iouAll().filter(x=>!x.done),D=all?iouAll().filter(x=>x.done).slice(0,20):[];return`${L.length?`<h2 class="s">欠条</h2><div class="ious">${L.map(x=>`<div class="iou" data-id="${h(x.id)}"><p>${h(N[x.by])}欠${h(N[x.to])}</p><b>${h(x.text)}</b><small>${dayS(x.d)}</small>${btn('tear','兑现了，撕掉',`data-id="${h(x.id)}"`)}</div>`).join('')}</div>`:''}${D.length?`<h2 class="s">撕掉的</h2>${ul(D.map(x=>`<li class="done"><p class="t"><span>${h(N[x.by])}${h(x.text)}</span><small>${dayS(x.done)}</small></p></li>`))}`:''}`};
P.ious=()=>iouHtml(true)||none('');TITLE.ious='欠条';
const gmPlace=c=>{const g=gm();if(!g||g.w||gTurn(g)!==me||g.m.includes(c))return;if(gPick!==c){gPick=c;return render()}
gPick=null;const n={...g,m:[...g.m,c],t:Date.now()};if(five5(n.m)){n.w=me;if(n.bet&&!S.iou.some(x=>x.id==='q'+g.id))S.iou.unshift({id:'q'+g.id,by:other(),to:me,text:n.bet,d:today(),done:''})}else if(n.m.length===GN*GN)n.w='draw';S.set.gm=n;save();gSeen=n.m.length;render();
const e=document.querySelector('.pc0.last use');if(e&&!calm())e.animate([{transform:'translateY(-14px) scale(1.7)',opacity:0},{transform:'scale(.86)',opacity:1,offset:.6},{transform:'none'}],{duration:340,easing:'ease-out'});
if(n.w===me)setTimeout(()=>view==='five'&&fireworks('你赢了','love'),700);else if(Math.random()<.16)setTimeout(catWalk,900)};
document.addEventListener('click',e=>{const w=e.target.closest('#gmw');if(!w||$('dlg').open)return;const g=gm();if(!g||g.w)return;if(gTurn(g)!==me)return toast(`等${N[other()]}走`);const r=w.querySelector('svg').getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*GN),y=Math.floor((e.clientY-r.top)/r.height*GN);if(x<0||y<0||x>=GN||y>=GN)return;gmPlace(y*GN+x)});
Object.assign(A,{
gmroll(b){const L=BETS.filter(x=>x!==gBet);gBet=L[Math.floor(Math.random()*L.length)];$('gbet').value=gBet;if(!calm())b.animate([{transform:'rotate(0)'},{transform:'rotate(720deg)'}],{duration:450,easing:'ease-out'})},
gmnew(){gBet='';const t=$('gbet').value.trim();gPick=null;S.set.gm={id:uid(),first:me,bet:t,m:[],t:Date.now()};save();render();setTimeout(catWalk,1200)},
gmover(){gPick=null;act('收好了',()=>delete S.set.gm)},gmquit(){gPick=null;act('不下了',()=>delete S.set.gm)},
gmback(){const g=gm();if(!g||g.w||!g.m.length||gWho(g,g.m.length-1)!==me)return;gPick=null;S.set.gm={...g,m:g.m.slice(0,-1),t:Date.now()};save();render()},
tear(b){const x=one('iou',b.dataset.id),e=b.closest('.iou'),go=()=>act('撕掉了',()=>x.done=today());if(!x)return;if(calm()||!e)return go();e.classList.add('torn');setTimeout(go,650)}});
// 没轮到自己或者刚打开时，猫也会来
setInterval(()=>{if(view==='five'&&!document.hidden&&!$('dlg').open&&gm()&&!gm().w&&Math.random()<.35)catWalk()},24000);
const gmNote=()=>{const g=gm(),o=other();if(!g)return null;if(g.w)return g.w===o&&(ls.get('our-home-gm')!==g.id)?{t:'下棋赢了你',s:g.bet?`你欠${N[o]}一次`:''}:null;return gTurn(g)===me&&(g.m.length||g.first!==me)?{t:g.m.length?'走了一步，到你啦':'等你下棋',s:'五子棋'}:null};
// 一打开棋盘就先看一眼对方走了没有
let gmOn=false;setInterval(()=>{const on=view==='five'&&!document.hidden;if(on&&!gmOn)sync();gmOn=on},500);
