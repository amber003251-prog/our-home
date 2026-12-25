'use strict';
// ---------- 会动的家：猫、灯和窗、白天黑夜 ----------
// 两个人的画面在 scene.js。图都在 art/：day- 和 night- 是同一台相机拍的同一间房，所以能直接叠在别墅大图上
let testHour=null;
const hourNow=()=>testHour??new Date().getHours()+new Date().getMinutes()/60;
const SUN={spring:[6,18.5],summer:[5,19.5],autumn:[6,18],winter:[7,17]};
const isNight=()=>{const[a,b]=SUN[seasonOf(dressDay())],x=hourNow();return x<a||x>=b};
const isLate=()=>{const x=hourNow();return x>=23||x<6};
// 每间在大图里的精确位置（百分比）：左、上、宽、高
const LIT={attic:[35.2,6.7,29.55,13.95],bedroom:[6.77,22.25,55.96,18.67],bath:[64.73,22.25,28.17,18.67],study:[7.13,42.18,27.43,15.89],guest:[36.34,42.18,27.24,15.89],catroom:[65.55,42.18,27.04,15.89],living:[7.43,59.31,34.68,18.72],kitchen:[60.29,59.31,31.94,18.72],hall:[40.32,60.91,21.65,17.66]};
const at=(k,x,y)=>`left:${(LIT[k][0]+LIT[k][2]*x).toFixed(2)}%;top:${(LIT[k][1]+LIT[k][3]*y).toFixed(2)}%`;
const art=n=>`art/${n}`;

// ---------- 灯：只记在自己手机上，过一天就都亮回来 ----------
const lampsOff=()=>{const o=ls.get('our-home-lamps');return o?.d===today()?o.off:[]};
const lampOff=k=>lampsOff().includes(k);

// ---------- 猫：每个小时换个地方，两台手机上在同一处 ----------
// 房间: [横, 竖（脚的位置）, 姿势]，都是占那张房间图的几分之几
const PERCH={living:[.66,.735,'sit'],kitchen:[.27,.665,'sit'],study:[.72,.985,'sit'],catroom:[.21,.268,'nap'],guest:[.36,.7,'tilt'],bath:[.31,.725,'sit'],attic:[.2,.79,'sit'],bedroom:[.48,.74,'sit']};
let catRun=null;
const catHour=()=>dayNo(today())*24+Math.floor(hourNow());
const catAt=()=>{if(isLate())return'bed';if(catRun?.t===catHour())return catRun.k;const L=['lawn',...Object.keys(PERCH)],n=catHour();return L[(n*7+Math.floor(n/9)*4)%L.length]};
const catEl=(pose,style)=>`<button class="cat ${pose}" data-a="pet" style="${style}" aria-label="${h(N.p)}，点一下摸摸"><i></i></button>`;

// ---------- 戳一下：每人只留最新的一下，对方打开就演给他看 ----------
const POKE={hug:['抱抱','抱了抱你'],kiss:['亲亲','亲了你一下'],tired:['累瘫了','今天累瘫了']};
const pokeOf=w=>{const p=S.set['pk-'+w];return p&&POKE[p.k]&&Date.now()-p.t<3*864e5?p:null};
let playing=null;
const play=(from,k,got)=>{playing?.remove();const to=from==='a'?'b':'a',e=document.createElement('div'),sc=pokeScene(k,S.set['pk-'+from]?.t);e.className='act '+k+(got?' got':'');
e.innerHTML=`<button class="ax" data-a="pkend" aria-label="关上">${CROSS}</button><div class="scn">${sc?scene(sc,'tall'):`<img src="${art(isNight()?'night-living':'day-living')}.jpg" alt="">`}</div><p role="status">${got?`${h(N[from])}${POKE[k][1]}`:k==='tired'?`告诉${h(N[to])}了，歇着吧`:`${h(N[to])}打开就能看到`}</p>${got?`<div class="row">${btn('pkback',k==='tired'?'过去抱抱':k==='kiss'?'亲回去':'抱回去',`data-v="${k==='tired'?'hug':k}"`,'btn')}${btn('pkend','知道了','','btn alt')}</div>`:''}`;
document.body.append(e);hydrate();playing=e;scRun();e.animate([{opacity:0},{opacity:1}],{duration:DUR()});const end=()=>{if(playing===e)playing=null;if(e.isConnected)e.animate([{opacity:1},{opacity:0}],{duration:DUR(),fill:'forwards'}).finished.finally(()=>e.remove())};e.end=end;playing.stay=()=>{};
if(k!=='tired')setTimeout(()=>{if(!e.isConnected)return;for(let i=0;i<9&&DRESS()&&!calm();i++){const s=document.createElement('span');s.className='hfly';s.textContent='❤️';s.style.cssText=`left:50%;top:46%;font-size:${15+i*2}px`;e.append(s);s.animate([{transform:'translate(-50%,0) scale(.3)',opacity:0},{opacity:.9,offset:.2},{transform:`translate(${(i-4)*30}px,${-90-(i%3)*44}px) scale(1.1)`,opacity:0}],{duration:1700+i*130,easing:'ease-out'}).finished.finally(()=>s.remove())}},700);
if(!got){let z=setTimeout(end,4800);e.stay=()=>{clearTimeout(z);z=setTimeout(end,9000)};if(!sc)e.onclick=end}};
const arrive=()=>{const w=other(),p=pokeOf(w);if(!p||document.hidden||playing||writing||drop||$('dlg').open||view!=='home'||(ls.get('our-home-pk')||0)>=p.t)return;ls.set('our-home-pk',p.t);play(w,p.k,true)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(arrive,500)});

// ---------- 别墅：天黑换夜景，亮着灯的房间叠上去 ----------
const wallPic=()=>okPid(S.set.h)?S.set.h:pics(album()[0]?.x||{})[0];
const FRAME=[31,11.2,32.4,27];
const wallArt=()=>`<img src="art/${artNow()[0]}.jpg" alt="">`;
// 过节时门口挂灯笼，好日子拴气球
const decor=()=>{if(!DRESS())return'';const d=dressDay(),f=festOf(d),k=['newyear','eve','cny','lantern','moon','nation'].includes(f)?'lantern':['love','seven','child'].includes(f)||dates(d).length?'balloon':'';return k?`<span class="deck ${k}" aria-hidden="true"><img src="${art(k)}.webp" alt=""><img src="${art(k)}.webp" alt=""></span>`:''};
const houseHtml=()=>{const n=isNight(),l=isLate(),c=catAt(),v=villa(),pk=wallPic(),off=lampsOff();
const lit=n?Object.keys(LIT).filter(k=>l?k==='bedroom':!off.includes(k)).map(k=>`<span class="lit ${k}" style="left:${LIT[k][0]}%;top:${LIT[k][1]}%;width:${LIT[k][2]}%;height:${LIT[k][3]}%"><img src="${art(l?'sleep3':'night-'+k)}.jpg" alt="" decoding="async"></span>`).join(''):'';
const W=`<span class="ours ${n&&(l||off.includes('living'))?'dim':''}" style="${at('living',FRAME[0]/100,FRAME[1]/100)};width:${LIT.living[2]*FRAME[2]/100}%;height:${LIT.living[3]*FRAME[3]/100}%">${tvOn&&pk?img(pk,1):wallArt()}</span><img class="chn ${n&&(l||off.includes('living'))?'dim':''}" src="${art('chand.webp')}" alt="" style="left:${LIT.living[0]}%;top:${LIT.living[1]}%;width:${LIT.living[2]}%;height:${LIT.living[3]}%">`;
return`<div class="house ${n?'night':''} ${DRESS()?'':'still'}"><img class="pic0" src="${art((n?'dark-':'villa-')+v)}.webp" alt="" width="1170" height="1755" decoding="async">${lit}${W}${Object.keys(SPOT).map(room).join('')}${decor()}${c==='bed'?'':c==='lawn'?catEl('walk stroll',''):catEl(PERCH[c][2],at(c,PERCH[c][0],PERCH[c][1]))}</div>`};

// ---------- 走进房间：灯、窗帘、电视、冰箱都能点 ----------
const HOT={bedroom:{lamp:[43,2,14,16],win:[77,16,21,60],bed:[31,42,36,56]},living:{lamp:[12,28,16,44],tv:[29.5,17,35.4,24]},kitchen:{lamp:[22,2,34,28],fridge:[64,20,27,68]},bath:{lamp:[42,1,20,17],tub:[50,72,45,24]},study:{lamp:[45,1,22,14],pic:[66,20,28,24]},guest:{lamp:[42,1,20,14],pic:[23,20,26,26]},catroom:{lamp:[42,1,20,14]},attic:{lamp:[8,28,84,20]}};
const HOTN={lamp:'开灯关灯',win:'窗户',bed:'床',tv:'电视',fridge:'打开冰箱',tub:'泡个澡',pic:'墙上的画'};
let curtain=false,tvOn=false,tvN=0,fridgeOpen=false;
const foggy=()=>seasonOf(dressDay())==='winter'||['a','b'].some(w=>felt(today(),w).some(m=>/雨|雪/.test(m?.wx||'')));
const fogOf=()=>{const f=S.set.fog;return f&&f.d===today()&&Array.isArray(f.p)?f:null};
const fogSvg=f=>`<svg viewBox="0 0 100 130" preserveAspectRatio="none" aria-hidden="true">${f.p.map(l=>`<polyline points="${l.map(Number).join(' ')}"/>`).join('')}</svg>`;
const tvPics=()=>album().slice(0,40).map(y=>pics(y.x)[0]);
const stage=k=>{const n=isNight(),l=isLate(),bed=k==='bedroom',c=catAt(),off=lampOff(k),sl=bed&&l,src=sl?'sleep3':(n?'night-':'day-')+(bed&&curtain?'curtain':k==='kitchen'&&fridgeOpen?'fridge':k),T=tvPics(),pk=tvOn&&T.length?T[tvN%T.length]:'',f=bed&&!curtain&&foggy();
return`<div class="stage ${k} ${off?sl?'glow':n?'dark':'shade':''} ${DRESS()?'':'still'}" data-room="${k}"><img class="rp" src="${art(src)}.jpg" alt="" decoding="async">
${k==='living'?`<span class="ours ${pk?'on':''}" style="left:${FRAME[0]}%;top:${FRAME[1]}%;width:${FRAME[2]}%;height:${FRAME[3]}%">${pk?img(pk,0,'墙上的照片'):wallArt()}</span><img class="chn" src="${art('chand.webp')}" alt="">`:''}
${f?`<span class="fog">${fogOf()?fogSvg(fogOf()):''}</span>`:''}
${Object.entries(HOT[k]||{}).map(([a,r])=>`<button class="spt ${a}" data-a="hot" data-v="${a}" data-k_="${k}" aria-label="${HOTN[a]}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%">${a==='tub'?`<em>${washed('洗澡')?'点错了，取消':'泡个澡'}</em>`:''}</button>`).join('')}
${sl?`<button class="spt nap" data-a="napcat" aria-label="${h(N.p)}睡着了" style="left:38%;top:40%;width:11%;height:18%"></button><span class="zz">z<i>z</i><b>z</b></span>`:c===k?catEl(PERCH[k][2],`left:${PERCH[k][0]*100}%;top:${PERCH[k][1]*100}%`):''}</div>`};
const pic=k=>k==='hall'?`<div class="stage hall"><img class="rp" src="${art((isNight()?'night-':'day-')+'hall')}.jpg" alt=""></div>`:stage(k);
setInterval(()=>{if(!tvOn||document.hidden||view!=='living'||$('dlg').open)return;const T=tvPics();if(T.length<2)return;tvN++;const e=document.querySelector('.stage .ours');if(!e)return;e.innerHTML=img(T[tvN%T.length],0,'墙上的照片');hydrate();if(!calm())e.animate([{opacity:.2},{opacity:1}],{duration:600})},4000);
// 到点换白天黑夜，猫挪地方
let lifeKey='';
const lifeTick=()=>{const k=[isNight(),isLate(),catHour()].join();if(k===lifeKey)return;const first=!lifeKey;lifeKey=k;if(!first&&!$('dlg').open&&!document.hidden)render()};
setInterval(lifeTick,30000);document.addEventListener('visibilitychange',lifeTick);

// 头顶冒一句话
const murmur=(e,t)=>{document.querySelectorAll('.mur').forEach(x=>x.remove());const r=e.getBoundingClientRect(),s=document.createElement('span');s.className='mur';s.setAttribute('role','status');s.textContent=t;document.body.append(s);const w=s.offsetWidth;s.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px';s.style.top=Math.max(60,r.top-40)+'px';s.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none',offset:.12},{opacity:1,offset:.8},{opacity:0}],{duration:2200}).finished.finally(()=>s.remove())};
const puffs=(e,list)=>{if(calm()||!DRESS())return;const r=e.getBoundingClientRect();list.forEach((t,i)=>{const s=document.createElement('span');s.className='hfly';s.textContent=t;s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+6}px;font-size:${14+i*3}px`;document.body.append(s);s.animate([{transform:'translate(-50%,0) scale(.4)',opacity:0},{opacity:1,offset:.25},{transform:`translate(${(i-1)*26-8}px,${-46-i*14}px)`,opacity:0}],{duration:1100+i*160,easing:'ease-out'}).finished.finally(()=>s.remove())})};
let taps=0,tapT=0,calmT=0;
Object.assign(A,{
pet(b){const now=Date.now();taps=now-tapT<1600?taps+1:1;tapT=now;clearTimeout(calmT);if(b.dataset.off)return;const at0=b.dataset.pose||(b.dataset.pose=b.className.replace(/^cat /,'')),set=p=>{b.className='cat '+(b.dataset.pose.includes('stroll')?'hold ':'')+p;if(b.dataset.x)b.style.left=b.dataset.x};
if(at0.includes('stroll')&&!b.dataset.x){const r=b.getBoundingClientRect(),o=b.parentNode.getBoundingClientRect();b.dataset.x=(r.left+r.width/2-o.left)/o.width*100+'%'}
if(taps>=5){taps=0;b.dataset.off=1;set('grump');murmur(b,'不给摸了');const cur=catAt(),L=Object.keys(PERCH).filter(k=>k!==cur&&k!=='bedroom'),k=L[Math.floor(Math.random()*L.length)];setTimeout(()=>{if(!b.isConnected)return;set('walk run');const d=innerWidth*1.1;b.animate([{transform:'translate(-50%,-100%)'},{transform:`translate(calc(-50% - ${d}px),-100%)`}],{duration:calm()?1:900,easing:'ease-in',fill:'forwards'}).finished.then(()=>{catRun={k,t:catHour()};render();toast(`${N.p}跑去${k==='catroom'?'自己房间':rname(k)}了`)},()=>{})},700);return}
if(taps>=2){set('paw');murmur(b,taps===2?'伸爪子了':'呼噜呼噜呼噜');puffs(b,['❤️','❤️'])}else{set('happy');murmur(b,'呼噜呼噜');puffs(b,['❤️'])}
calmT=setTimeout(()=>{if(b.isConnected){b.className='cat '+at0;b.style.left=b.dataset.x?'':b.style.left;delete b.dataset.x}},2600)},
napcat(b){murmur(b,'呼噜…呼噜…');puffs(b,['💤'])},
poke(){const o=other();open=null;dlg(`<div class="pad"><h2 id="dt">戳一下${h(N[o])}</h2>${pkBtns()}</div>`);scRun()},
pk(b){const k=b.dataset.v;S.set['pk-'+me]={k,t:Date.now()};save();if(!$('dlg').open){render();return play(me,k)}$('dlg').addEventListener('close',()=>{render();play(me,k)},{once:true});close()},
pkback(b){const k=b.dataset.v;playing?.end();S.set['pk-'+me]={k,t:Date.now()};save();render();setTimeout(()=>play(me,k),DUR())},
pkoff(){act('收回了',()=>delete S.set['pk-'+me])},pkend(){playing?.end()},replay(){play(other(),pokeOf(other()).k,true)},
hot(b){const v=b.dataset.v,k=b.dataset.k_;
if(v==='lamp'){const L=lampsOff(),off=L.includes(k)?L.filter(x=>x!==k):[...L,k];ls.set('our-home-lamps',{d:today(),off});render()}
else if(v==='win')foggy()&&!curtain?fogDlg():(curtain=!curtain,render());
else if(v==='bed')isLate()?A.poke():murmur(b,'被窝已经暖好了');
else if(v==='tv'){if(!tvPics().length)return murmur(b,'还没有照片可以放');tvOn=!tvOn;render()}
else if(v==='fridge'){fridgeOpen=true;render();setTimeout(()=>{fridgeOpen=false;if(view==='kitchen')enter('fridge')},calm()?1:650)}
else if(v==='tub'){if(washed('洗澡'))return washOff('洗澡');washNow('洗澡');const st_=document.querySelector('#room .stage');for(let i=0;i<14&&!calm();i++){const s=document.createElement('span');s.className='bub0';s.style.cssText=`left:${52+Math.random()*38}%;top:${74+Math.random()*6}%;--z:${8+Math.random()*16}px`;st_.append(s);s.animate([{transform:'translate(-50%,0) scale(.3)',opacity:0},{opacity:.95,offset:.15},{transform:`translate(${Math.random()*50-25}px,${-70-Math.random()*110}px) scale(1)`,opacity:0}],{duration:1600+Math.random()*1500,delay:Math.random()*500,easing:'ease-out',fill:'backwards'}).finished.finally(()=>s.remove())}}
else if(v==='pic')A.art()},
fognew(){fogP=[];fogPaint()},fogok(){S.set.fog={d:today(),by:me,p:fogP};if(!fogP.length)delete S.set.fog;save();close();render()},
fogcur(){curtain=true;close();render()},
sticky(b){const t=b.dataset.v;act('贴上了',()=>S.notes.unshift({id:uid(),by:me,d:today(),t:clock(),text:t}))}});

// ---------- 冰箱门上的纸条：和悄悄话是同一份 ----------
const STICK=['给你留了好吃的','牛奶喝完啦','今天早点睡','想你啦'];
const stuck=()=>{const L=S.notes.slice(0,4);return`<h2 class="s">门上的纸条</h2>${L.length?`<div class="stk">${L.map(n=>{const g=n.by===me?'button':'p';return`<${g} ${n.by===me?`data-a="edit" ${D_({c:'notes',id:n.id})}`:''}><span>${h((n.text||'').slice(0,60))}</span><small>${h(N[n.by]||'')} ${md(n.d)}</small></${g}>`}).join('')}</div>`:''}<div class="opts">${STICK.map(t=>`<button class="chip" data-a="sticky" data-v="${t}">${t}</button>`).join('')}<button class="chip" data-a="add" data-c="notes">自己写</button></div>`};

// ---------- 起雾的窗户：手指划过的地方变清楚，当天两个人都看得到 ----------
let fogP=[];
const fogPaint=()=>{const c=$('fogc');if(!c)return;const x=c.getContext('2d'),W=c.width,H=c.height;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#eef4f9f2');g.addColorStop(1,'#dfeaf2ea');x.fillStyle=g;x.fillRect(0,0,W,H);x.globalCompositeOperation='destination-out';x.lineCap=x.lineJoin='round';x.lineWidth=W*.05;for(const l of fogP){x.beginPath();for(let i=0;i<l.length;i+=2)x[i?'lineTo':'moveTo'](l[i]*W/100,l[i+1]*H/130);if(l.length===2)x.lineTo(l[0]*W/100+.1,l[1]*H/130);x.stroke()}x.globalCompositeOperation='source-over'};
const fogDlg=()=>{const f=fogOf();fogP=f?f.p.map(l=>[...l]):[];open=null;dlg(`<div class="pad"><h2 id="dt">${f&&f.by!==me&&fogP.length?h(N[f.by])+'在窗户上画了画':'窗户起雾了'}</h2><div class="fogw ${isNight()?'n':''}"><i></i><canvas id="fogc" width="600" height="780" aria-label="用手指在雾上画"></canvas><u></u></div><div class="row">${btn('fognew','擦掉','','btn alt')}${btn('fogok','留着','','btn')}</div>${btn('fogcur','拉上窗帘','','link')}</div>`);fogPaint();
const c=$('fogc');let l=null;const pt=e=>{const r=c.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*100),Math.round((e.clientY-r.top)/r.height*130)]};
c.onpointerdown=e=>{if(fogP.reduce((a,x)=>a+x.length,0)>1800)return;e.preventDefault();c.setPointerCapture(e.pointerId);l=pt(e);fogP.push(l);fogPaint()};
c.onpointermove=e=>{if(!l)return;const p=pt(e),n=l.length;if(Math.hypot(p[0]-l[n-2],p[1]-l[n-1])<2||n>600)return;l.push(...p);fogPaint()};c.onpointerup=c.onpointercancel=()=>{l=null}};

// 给首页那张照片补一句
document.addEventListener('submit',e=>{if(e.target.id!=='say1f')return;e.preventDefault();e.stopImmediatePropagation();const{c,id}=e.target.dataset,x=one(c,id),v=$('f-say1').value.trim();if(!x||!v)return;close();act('写上去了',()=>{x[c==='diary'?'text':'note']=v})},true);

// ---------- 首页：对方最近留下的一样东西，和随手戳一下 ----------
const taSay=()=>{const w=other(),n=S.notes.filter(x=>x.by===w&&!x.read),f=fogOf(),p=pokeOf(w),m=felt(today(),w).filter(x=>x?.v).at(-1),liked=[...S.diary,...S.catphoto,...S.notes].some(x=>x.by===me&&S.set[likeKey(x.id,w)]===today());
if(n.length)return{id:n[0].id,t:n[0].text,s:n.length>1?`留了 ${n.length} 张纸条`:'给你留了纸条',a:'data-a="go" data-v="notes"'};
if(p)return{t:POKE[p.k][1],s:'再看一遍',a:'data-a="replay"'};
if(f&&f.by===w)return{t:'在窗户上画了画',s:'去看看',a:'data-a="go" data-v="bedroom"'};
if(liked)return{t:'给你点了爱心',s:'',a:'data-a="go" data-v="pics"'};
return m?{t:'今天'+(MOOD[m.v]||m.v),s:'',a:''}:null};
const PKE={hug:'🤗',kiss:'😘',tired:'😮‍💨'};
const pkBtns=()=>`<div class="pks">${Object.keys(POKE).map(k=>`<button data-a="pk" data-v="${k}"><i aria-hidden="true">${PKE[k]}</i>${POKE[k][0]}</button>`).join('')}</div>`;
const taCard=t=>`<section class="ta">${t?`<${t.a?'button':'div'} class="tasay" ${t.a}><small>${h(N[other()])}${t.s?`，${t.s}`:''}</small><b>${h(t.t)}</b></${t.a?'button':'div'}>`:`<p>戳一下${h(N[other()])}</p>`}${pkBtns()}${(p=>p&&Date.now()-p.t<6e5?btn('pkoff','点错了，收回'+POKE[p.k][0],'','link'):'')(pokeOf(me))}</section>`;
