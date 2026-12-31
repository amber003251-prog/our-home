'use strict';
// ---------- 会动的家：猫、灯和窗、白天黑夜 ----------
// 两个人的小动作在 play.js。图都在 art/：day- 和 night- 是同一台相机拍的同一间房，所以能直接叠在别墅大图上
let testHour=null;
const hourNow=()=>testHour??new Date().getHours()+new Date().getMinutes()/60;
const SUN={spring:[6,18.5],summer:[5,19.5],autumn:[6,18],winter:[7,17]};
const isNight=()=>{const[a,b]=SUN[seasonOf(dressDay())],x=hourNow();return x<a||x>=b};
const isLate=()=>{const x=hourNow();return x>=23||x<6};
// 每间在大图里的精确位置（百分比）：左、上、宽、高
const LIT={attic:[35.2,6.7,29.55,13.95],bedroom:[6.77,22.25,55.96,18.67],bath:[64.73,22.25,28.17,18.67],study:[7.13,42.18,27.43,15.89],guest:[36.34,42.18,27.24,15.89],catroom:[65.55,42.18,27.04,15.89],living:[7.43,59.31,34.68,18.72],kitchen:[60.29,59.31,31.94,18.72],hall:[40.32,60.91,21.65,17.66]};
const at=(k,x,y)=>`left:${(LIT[k][0]+LIT[k][2]*x).toFixed(2)}%;top:${(LIT[k][1]+LIT[k][3]*y).toFixed(2)}%`;
const art=n=>`art/${n}`,rsrc=n=>/-(bedroom|bath|guest|catroom|la|lb|sleep)$/.test(n)?art(n.replace('4','6')+'.webp'):art(n+'.jpg');

// ---------- 灯：只记在自己手机上，过一天就都亮回来 ----------
const lampsOff=()=>{const o=ls.get('our-home-lamps');return o?.d===today()?o.off:[]};
const lampOff=k=>lampsOff().includes(k);

// ---------- 猫：每个小时换个地方，两台手机上在同一处 ----------
// 房间: [横, 竖（脚的位置）]，都是占那张房间图的几分之几
const PERCH={living:[.43,.745],kitchen:[.215,.76],study:[.33,.84],catroom:[.505,.9],guest:[.34,.71],bath:[.43,.85],attic:[.21,.81],bedroom:[.42,.83]};
let catRun=null;
const catHour=()=>dayNo(today())*24+Math.floor(hourNow());
const catAt=()=>{if(isLate()||isNight()&&bothOut())return'bed';if(catRun?.t===catHour())return catRun.k;const L=['lawn',...Object.keys(PERCH)],n=catHour();return L[(n*7+Math.floor(n/9)*4)%L.length]};
const catEl=(pose,style)=>`<button class="cat ${pose}" data-a="pet" style="${style}" aria-label="${h(N.p)}，点一下摸摸"><i></i></button>`;

// ---------- 别墅：天黑换夜景，亮着灯的房间叠上去 ----------
// 客厅和主卧墙上挂两个人自己的照片，在手机上读；还没有照片时露出图里原来的画
const wallPic=()=>okPid(S.set.h)?S.set.h:pics(album()[0]?.x||{})[0];
const bedPic=()=>{const L=album().filter(y=>y.c!=='catphoto').map(y=>pics(y.x)[0]).filter(k=>k&&k!==wallPic());return L.length?L[dayNo(today())%L.length]:wallPic()};
const hung=(k,small)=>{const p=k==='living'?wallPic():bedPic();return p?img(p,small,small?'':'墙上的照片'):''};
const box_=(r,o)=>o?`left:${(o[0]+o[2]*r[0]/100).toFixed(2)}%;top:${(o[1]+o[3]*r[1]/100).toFixed(2)}%;width:${(o[2]*r[2]/100).toFixed(2)}%;height:${(o[3]*r[3]/100).toFixed(2)}%`:`left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;
// 主卧晚上有四个样子：两盏都亮、只亮一盏、都关了
const bedImg=()=>!isNight()?'d4-bedroom':bothOut()?'n4-sleep':lampOut('a')?'n4-la':lampOut('b')?'n4-lb':'n4-bedroom';
const dimOf=k=>!isNight()?'':k==='bedroom'?bothOut()?'dim3':lampOut('a')||lampOut('b')?'dim1':'':isLate()||lampOff(k)?'dim2':'';
// 过节时门口挂灯笼，好日子拴气球
const decor=()=>{if(!DRESS())return'';const d=dressDay(),f=festOf(d),k=['newyear','eve','cny','lantern','moon','nation'].includes(f)?'lantern':['love','seven','child'].includes(f)||dates(d).length?'balloon':'';return k?`<span class="deck ${k}" aria-hidden="true"><img src="${art(k)}.webp" alt=""><img src="${art(k)}.webp" alt=""></span>`:''};
const houseHtml=()=>{const n=isNight(),l=isLate(),out=n&&bothOut(),c=catAt(),v=villa(),off=lampsOff();
const lit=n?Object.keys(LIT).filter(k=>k==='bedroom'?true:!out&&!l&&!off.includes(k)).map(k=>`<span class="lit ${k}" style="${box_([0,0,100,100],LIT[k])}"><img src="${rsrc(k==='bedroom'?bedImg():'n4-'+k)}" alt="" decoding="async"></span>`).join(''):'';
const W=['living','bedroom'].map(k=>(p=>p?`<span class="ours ${dimOf(k)||(out?'dim2':'')}" style="${box_(WALL[k],LIT[k])}">${p}</span>`:'')(hung(k,1))).join('');
return`<div class="house ${n?'night':''} ${DRESS()?'':'still'}"><img class="pic0" src="${art((n?'k6-':'v6-')+v)}.webp" alt="" width="1170" height="1755" decoding="async">${lit}${W}${Object.keys(SPOT).map(room).join('')}${decor()}${c==='bed'?'':c==='lawn'?catEl('hold',`left:${lawnX}%;`):catEl('',at(c,...(c==='catroom'?[.68,.75]:PERCH[c])))}${toyHouse()}</div>`};

// ---------- 走进房间：灯、窗帘、电视、冰箱都能点 ----------
// 下面的位置都是房间图的百分比：左、上、宽、高。出图脚本会打印，换图要一起换
const HOT={bedroom:{win:[75,19,21,60],bed:[33,62,28,33],wall:[39,8,22,24]},living:{lamp:[5,29,16,17],tv:[62,22,28,21],wall:[20,8,36,30],table:[33,76,27,20],sofa:[12,54,40,20]},kitchen:{lamp:[18,20,38,14],fridge:[65,23,26,63]},bath:{lamp:[38,15,13,10],tub:[51,69,45,29]},study:{lamp:[85,51,13,15],pic:[71,15,27,25]},guest:{lamp:[41,5,12,17],pic:[23,8,27,22]},catroom:{lamp:[42,9,11,13],win:[45,30,40,32]},attic:{lamp:[50,65,12,15]}};
const WALL={living:[22.11,11.24,31.92,24.65],bedroom:[39.79,10.52,19.4,21.03]},TVP=[62.17,22.86,27.5,19.07],CURT=[70.57,10.8,28.01,84.16],NAP=[37.5,48,11,17];
// 每间窗玻璃的位置，下雨下雪时窗外跟着下
const WINS={bedroom:[75.8,19.6,20.6,74],bath:[55.4,20.2,29.6,30.2],guest:[63.4,6.6,28,57],catroom:[43.4,29.2,41,37.6]};
const HOTN={lamp:'开灯关灯',win:'窗户',bed:'抢被子',tv:'电视',fridge:'打开冰箱',tub:'泡个澡',pic:'墙上的画',wall:'墙上的照片',table:'五子棋',sofa:'瘫一会儿'};
let curtain=false,tvOn=false,tvN=0,fridgeOpen=false;
const foggy=()=>seasonOf(dressDay())==='winter'||['a','b'].some(w=>felt(today(),w).some(m=>/雨|雪/.test(m?.wx||'')));
const fogOf=()=>{const f=S.set.fog;return f&&f.d===today()&&Array.isArray(f.p)?f:null};
const fogSvg=f=>`<svg viewBox="0 0 100 130" preserveAspectRatio="none" aria-hidden="true">${f.p.map(l=>`<polyline points="${l.map(Number).join(' ')}"/>`).join('')}</svg>`;
const tvPics=()=>album().slice(0,40).map(y=>pics(y.x)[0]);
const LAMPS={a:[23,58,9,17],b:[68.5,58,9,17]};
const stage=k=>{const n=isNight(),l=isLate(),bed=k==='bedroom',c=catAt(),off=lampOff(k),src=bed?bedImg():(n?'n4-':'d4-')+(k==='kitchen'&&fridgeOpen?'fridge':k),T=tvPics(),tv=k==='living'&&tvOn&&T.length?T[tvN%T.length]:'',f=bed&&!curtain&&foggy(),w=wxNow(),P0=WALL[k]?hung(k,0):'',dm=bed?dimOf(k):'';
return`<div class="stage ${k} ${off&&!bed?n?'dark':'shade':''} ${DRESS()?'':'still'}" data-room="${k}">${outOf(k,n,w,f)}<img class="rp" src="${rsrc(src)}" alt="" decoding="async">
${bed&&curtain?`<img class="cur ${dm}" src="${art(n?'n6-cur':'d6-cur')}.jpg" alt="" style="${box_(CURT)}">`:''}
${P0?`<span class="ours ${dm}" style="${box_(WALL[k])}">${P0}</span>`:''}${k==='living'&&S.iou.some(x=>x.text&&!x.done)?'<span class="iouP" aria-hidden="true">欠条</span>':''}${tv?`<span class="ours tvp" style="${box_(TVP)}">${img(tv,0,'电视上的照片')}</span>`:''}
${propsOf(k)}${Object.entries(HOT[k]||{}).map(([a,r])=>`<button class="spt ${a}" data-a="hot" data-v="${a}" data-k_="${k}" aria-label="${HOTN[a]}" style="${box_(r)}">${tagOf(k,a)}</button>`).join('')}
${bed?['a','b'].map(w=>`<button class="spt la ${lampOut(w)?'out':''}" data-a="lamp" data-v="${w}" aria-label="${h(N[w])}的灯" style="${box_(LAMPS[w])}"></button>`).join(''):''}
${bed&&c==='bed'?`<button class="spt nap ${dm}" data-a="napcat" aria-label="${h(N.p)}睡着了" style="${box_(NAP)}"><i class="cs"></i></button><span class="zz">z<i>z</i><b>z</b></span>`:c===k?catEl('',`left:${PERCH[k][0]*100}%;top:${PERCH[k][1]*100}%`):''}</div>`};
// 往下滑时房间图留在最上面，跟着缩小一点；后面那张看不见的只用来占住原来的高度
const pinIn=(s,sp)=>`<div class="pw">${sp}<div class="pin_">${s}</div></div>`;
const pic=k=>k==='hall'?pinIn(`<div class="stage hall ${isNight()?'nt':''}"><img class="rp" src="${art((isNight()?'n4-':'d4-')+'hall')}.jpg" alt="">${MAT}${eggsOf('hall')}</div>`,'<div class="psp hall"></div>'):pinIn(stage(k),`<div class="psp" style="aspect-ratio:${PSH[k]}"></div>`);
const PSH={attic:'959/679',bath:'959/954',bedroom:'959/481',catroom:'960/846',guest:'960/840',kitchen:'960/843',living:'960/777',study:'960/834'};
const MAT='<svg class="mat" viewBox="0 0 400 74" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9aa98"/><stop offset=".12" stop-color="#d9ccba"/><stop offset="1" stop-color="#cbbba6"/></linearGradient><pattern id="mp" width="7" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5h7" stroke="#0002" stroke-width="1.6"/></pattern></defs><path d="M0 0h400v74H0z" fill="url(#mg)"/><path d="M0 1h400" stroke="#0003" stroke-width="4"/><path d="M0 0L-30 74M130 0L104 74M270 0L296 74" stroke="#a5957f66" stroke-width="1.500"/><path d="M84 13h232l26 50H58z" fill="#0003"/><path d="M84 11h232l25 49H59z" fill="#8f5a3c"/><path d="M84 11h232l25 49H59z" fill="url(#mp)"/><path d="M94 16h212l19 38H75z" fill="none" stroke="#e3c08f" stroke-width="2"/></svg>';
const pinNow=()=>{const r=$('room'),w=r.querySelector('.pw'),b=r.querySelector('.body');if(!w||!b||r.hidden||!w.offsetWidth){r.classList.remove('pinned');return}const H=w.offsetHeight,W=w.offsetWidth,hh=r.querySelector('main').offsetTop-b.offsetTop-parseFloat(getComputedStyle(b).paddingTop),min=H*.66<150?1:.66,y=Math.max(0,r.scrollTop),B=hh+H*(1-min),p=min===1?0:Math.min(1,y/B),off=hh*(1-p)-Math.max(0,hh-y);
r.classList.toggle('pinned',y>4);r.style.setProperty('--p',p.toFixed(4));r.style.setProperty('--po',Math.max(0,off).toFixed(1)+'px');r.style.setProperty('--pw_',(W*(1-p*(1-min))).toFixed(1)+'px');r.style.setProperty('--pe',Math.min(12,y).toFixed(1)+'px')};
$('room').addEventListener('scroll',pinNow,{passive:true});addEventListener('resize',pinNow);
setInterval(()=>{if(!tvOn||document.hidden||view!=='living'||$('dlg').open)return;const T=tvPics();if(T.length<2)return;tvN++;const e=document.querySelector('.stage .tvp');if(!e)return;e.innerHTML=img(T[tvN%T.length],0,'电视上的照片');hydrate();if(!calm())e.animate([{opacity:.2},{opacity:1}],{duration:600})},4000);
// 到点换白天黑夜，猫挪地方
let lifeKey='';
const lifeTick=()=>{const k=[isNight(),isLate(),catHour()].join();if(k===lifeKey)return;const first=!lifeKey;lifeKey=k;if(!first&&!$('dlg').open&&!document.hidden)render()};
let lastDay=today();setInterval(()=>{lifeTick();if(today()!==lastDay){lastDay=today();setTimeout(party,900)}},15000);document.addEventListener('visibilitychange',lifeTick);

// 头顶冒一句话
const murmur=(e,t)=>{if(!e?.isConnected)return;document.querySelectorAll('.mur').forEach(x=>x.remove());const r=e.getBoundingClientRect(),s=document.createElement('span');s.className='mur';s.setAttribute('role','status');s.textContent=t;document.body.append(s);const w=s.offsetWidth,H=s.offsetHeight||36,X=v=>Math.max(10,Math.min(innerWidth-w-10,v)),mx=r.left+r.width/2-w/2,L=[...document.querySelectorAll('.rm b,.stage .spt em,.stage .toy,.stage .bask')].map(q=>q.getBoundingClientRect()).filter(q=>q.width).concat(e.classList.contains('cat')?[{left:r.left+r.width*.12,right:r.right-r.width*.12,top:r.top,bottom:r.top+r.height*.62}]:[]),up=r.top-40<60?r.bottom+6:r.top-40;
// 头顶这句话别盖住房间名：挡着了就往旁边、往上挪
const bad=(x,y)=>L.reduce((a,q)=>a+(q.width?6:1)*Math.max(0,Math.min(x+w+3,q.right)-Math.max(x-3,q.left))*Math.max(0,Math.min(y+H+3,q.bottom)-Math.max(y-3,q.top)),0)+(y<56||y>innerHeight-H-90?1e5:0);let best=null;
for(const[x,y]of[[mx,up],[r.right-6,r.top-14],[r.left-w+6,r.top-14],[mx,r.top-72],[mx,r.bottom+6],[r.right-6,r.top-60],[r.left-w+6,r.top-60],[mx,r.top-104],[mx,r.bottom+40],[mx,r.top-136],[r.right-6,r.top-100],[r.left-w+6,r.top-100],[10,r.top-40],[innerWidth,r.top-40],[10,r.top-80],[innerWidth,r.top-80]]){const b=bad(X(x),y);if(!best||b<best[0]-1)best=[b,X(x),y];if(b<1)break}s.style.left=best[1]+'px';s.style.top=best[2]+'px';s.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none',offset:.12},{opacity:1,offset:.8},{opacity:0}],{duration:2200}).finished.finally(()=>s.remove())};
const puffs=(e,list)=>{if(calm()||!DRESS())return;const r=e.getBoundingClientRect();list.forEach((t,i)=>{const s=document.createElement('span');s.className='hfly';s.textContent=t;s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+6}px;font-size:${14+i*3}px`;document.body.append(s);s.animate([{transform:'translate(-50%,0) scale(.4)',opacity:0},{opacity:1,offset:.25},{transform:`translate(${(i-1)*26-8}px,${-46-i*14}px)`,opacity:0}],{duration:1100+i*160,easing:'ease-out'}).finished.finally(()=>s.remove())})};
// ---------- 猫的动作：一格一格的画面排成动作，每次随机挑，最近做过的先不重复 ----------
// 画面表 art/cat3.webp 是 8 列 11 行，[行, 列, 停多久]
const F_=(r,cs,ms)=>[...cs].map(c=>[r,+c,ms]);
const MOVES={sit:[[0,0,600]],blink:[[0,0,300],[0,2,140],[0,0,200],[0,2,120],[0,0,300]],purr:F_(0,'2222',420),wave:F_(3,'0121210',150),hop:[...F_(4,'01',130),[4,2,260],...F_(4,'34',130)],shy:F_(5,'01234443210',170),wash:F_(6,'0123232323210',190),stomp:F_(7,'0102132435',150),tilt:[[8,1,1500]],squint:[[8,2,260],[8,3,1300],[8,2,260]],up:[[9,0,1500]],right:F_(9,'1233321',210),left:F_(10,'7655567',210),round:[...F_(9,'01234567',95),...F_(10,'01234567',95),[9,0,120]],down:[...F_(9,'67',180),[10,0,900],...F_(10,'12',180)],sleepy:F_(5,'0123333',330)};
const catPose=(b,r,c)=>{const i=b.querySelector('i');if(i)i.style.backgroundPosition=`${c/7*100}% ${r/10*100}%`};
const catDo=(b,name,times=1)=>{clearTimeout(b._f);const L=Array(times).fill(MOVES[name]||MOVES.sit).flat();let n=0;b.dataset.do=name;return new Promise(ok=>{const go=()=>{if(!b.isConnected)return ok();if(n>=L.length){catPose(b,0,0);delete b.dataset.do;return ok()}const[r,c,ms]=L[n++];catPose(b,r,c);b._f=setTimeout(go,ms)};go()})};
const lastPick={};
const pickNew=(key,L)=>{const old=lastPick[key]||[],K=L.map((_,i)=>i).filter(i=>!old.includes(i)),i=K[Math.floor(Math.random()*K.length)];lastPick[key]=[i,...old].slice(0,Math.min(L.length-1,Math.ceil(L.length*.6)));return L[i]};
const wob=(b,k)=>{if(calm()||!DRESS())return;b.querySelector('i').animate(({rub:[{transform:'none'},{transform:'translateX(9%) rotate(6deg)'},{transform:'translateX(-9%) rotate(-6deg)'},{transform:'none'}],shake:[{transform:'none'},{transform:'translateX(-4%)'},{transform:'translateX(4%)'},{transform:'none'}],jump:[{transform:'none'},{transform:'scale(1.08,.9)'},{transform:'translateY(-34%) scale(.95,1.06)'},{transform:'scale(1.08,.92)'},{transform:'none'}],puff:[{transform:'none'},{transform:'scale(1.16,1.05)'},{transform:'scale(1.14,1.06)'},{transform:'none'}],lean:[{transform:'none'},{transform:'rotate(-14deg)'},{transform:'rotate(-14deg)'},{transform:'none'}],spin:[{transform:'none'},{transform:'scaleX(-1)'},{transform:'scaleX(1)'},{transform:'scaleX(-1)'},{transform:'none'}]})[k],{duration:({shake:200,rub:1100,jump:700,puff:1300,lean:1500,spin:900})[k],iterations:k==='shake'?4:1,easing:'ease-in-out'})};
// 摸头和摸肚子不一样：[动作, 说的话, 冒什么, 身体怎么动]
const HEADS=[['purr','呼噜呼噜','❤️','rub'],['up','下巴也要',''],['squint','再往左一点',''],['tilt','嗯？',''],['purr','蹭了你一手毛','🤍🤍','rub'],['hop','再来','✨','jump'],['wave','击个掌','🐾'],['shy','耳朵别折','','shake'],['round','晕了','💫'],['blink','慢慢眨了眨眼','❤️']];
const BELLYS=[['stomp','别摸肚子','💢','puff'],['wash','舔回来',''],['wave','拍开你的手','💥','shake'],['hop','吓我一跳','❗','jump'],['shy','算了，摸吧','❤️'],['squint','给你三秒','💢'],['down','看看你在摸哪',''],['stomp','踩奶中','🍞🍞','rub'],['right','装没看见',''],['wash','咬住了','🦷','shake']];
// 每个房间有自己的事做：[东西, 动作, 说的话]
const HERE={living:[['🧶','wave','毛线归我了'],['📺','left','也想看电视'],['🛋️','stomp','沙发手感不错'],['🔥','purr','烤火真舒服'],['🐟','up','谁欠谁的？我来按爪印']],kitchen:[['🥫','up','是罐罐的声音'],['🍤','tilt','闻到虾了'],['🥛','wash','碗已经舔干净了'],['🧊','right','冰箱门开一下'],['🐟','hop','今天吃鱼？']],bath:[['💧','wave','水龙头在滴水'],['🫧','right','泡泡跑了'],['🧻','stomp','纸巾拉出来好长'],['🚿','shy','不洗澡']],study:[['📕','wave','把书推下去了'],['🖊️','down','笔掉到桌子底下了'],['💻','stomp','帮你打了几个字'],['☕','tilt','这杯能喝吗'],['📦','hop','盒子是我的']],guest:[['🧳','tilt','谁要来？'],['🛏️','stomp','先替客人睡一下'],['🪟','left','外面有只鸟'],['🧦','down','床底下找到的']],catroom:[['🪶','wave','逗猫棒别停'],['🐭','right','老鼠在哪'],['🥣','up','碗能看见底了'],['📦','purr','纸箱最好'],['🐾','wash','洗脸']],attic:[['🕸️','wave','抓到一张网'],['📦','hop','这箱里有东西'],['🌙','up','在看星星'],['🦋','round','飞哪去了']],lawn:[['🦋','up','蝴蝶'],['🌿','wash','吃了两口草'],['🐦','right','鸟，别动'],['🍂','wave','抓住一片叶子'],['🐞','down','有只虫子']],bedroom:[['🛏️','stomp','铺床呢'],['🧦','wave','袜子少了一只'],['☀️','purr','晒到太阳了'],['🪞','tilt','镜子里那只是谁']]};
const propFly=(b,t,to)=>{if(calm()||!DRESS())return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='hfly';s.textContent=t;s.style.cssText=`left:${r.left+r.width*.5}px;top:${r.top+r.height*.78}px;font-size:${Math.max(20,Math.min(40,r.width*.34))}px`;document.body.append(s);const d=to?-1:1,w=r.width;s.animate(to?[{transform:`translate(${w*1.1}px,-10px) scale(.6)`,opacity:0},{transform:'translate(-50%,-6px)',opacity:1,offset:.3},{transform:'translate(-50%,0)',opacity:1,offset:.85},{transform:'translate(-50%,0)',opacity:0}]:[{transform:'translate(-50%,-14px) scale(.4)',opacity:0},{transform:'translate(-50%,0)',opacity:1,offset:.15},{transform:`translate(${w*.5}px,-${w*.3}px) rotate(160deg)`,opacity:1,offset:.5},{transform:`translate(${w*.95}px,${w*.12}px) rotate(330deg)`,opacity:1,offset:.8},{transform:`translate(${w}px,${w*.12}px) rotate(340deg)`,opacity:0}],{duration:to?2600:1700,easing:'ease-out'}).finished.finally(()=>s.remove())};
let taps=0,tapT=0,ptY=0,idleT=0;
document.addEventListener('pointerdown',e=>{ptY=e.clientY},true);
const catRunOff=b=>{b.dataset.off=1;catDo(b,'down');murmur(b,pickNew('bye',['不给摸了','走了走了','今天营业到这','摸够了']));const cur=catAt(),L=Object.keys(PERCH).filter(k=>k!==cur&&k!=='bedroom'),k=L[Math.floor(Math.random()*L.length)];setTimeout(()=>{if(!b.isConnected)return;clearTimeout(b._f);b.querySelector('i').style.backgroundPosition='';b.className='cat hold walk';const d=innerWidth*.6;b.animate([{transform:'translate(-50%,-100%)'},{transform:`translate(calc(-50% - ${d}px),-100%)`,opacity:0}],{duration:calm()?1:2400,easing:'ease-in',fill:'forwards'}).finished.then(()=>{catRun={k,t:catHour()};render();toast(`${N.p}去${k==='catroom'?'自己房间':rname(k)}了`);comeBack(cur)},()=>{})},700)};
// 草坪上走着的猫，摸它时先停下来
// 草坪上：多半坐着，隔好一阵才慢慢走几步
let lawnX=64;setInterval(async()=>{if(document.hidden||calm()||!DRESS()||view!=='home'||root!==2||Date.now()-tapT<8000||Math.random()<.6)return;const b=document.querySelector('.house .cat.hold');if(!b||b.dataset.do||b.dataset.off)return;const x=Math.max(24,Math.min(78,lawnX+(Math.random()<.5?-1:1)*(9+Math.random()*7))),i=b.querySelector('i'),W=b.parentNode.clientWidth,d=(x-lawnX)/100*W;b.dataset.off=1;clearTimeout(b._f);i.style.backgroundPosition='';b.classList.add('walk');i.style.transform=d>0?'scaleX(-1)':'';await b.animate([{transform:'translate(-50%,-100%)'},{transform:`translate(calc(-50% + ${d}px),-100%)`}],{duration:Math.abs(d)*62,easing:'linear'}).finished.catch(()=>{});lawnX=x;if(!b.isConnected)return;b.style.left=x+'%';b.classList.remove('walk');i.style.transform='';delete b.dataset.off;catPose(b,0,0)},11000);
const hold=b=>{if(!b.className.includes('stroll'))return;const r=b.getBoundingClientRect(),o=b.parentNode.getBoundingClientRect();b.dataset.x=1;b.style.left=(r.left+r.width/2-o.left)/o.width*100+'%';b.className='cat hold'};
const unhold=b=>{if(!b.dataset.x||!b.isConnected||b.dataset.off)return;delete b.dataset.x;b.style.left='';b.querySelector('i').style.backgroundPosition='';b.className='cat walk stroll'};
// 没人碰的时候，隔一会儿自己动一下
setInterval(()=>{if(document.hidden||calm()||!DRESS()||Date.now()-tapT<3500)return;document.querySelectorAll('.cat:not(.stroll):not(.walk)').forEach(b=>{if(!b.dataset.do&&!b.dataset.off&&b.getBoundingClientRect().width&&Math.random()<.6)catDo(b,pickNew('idle',['blink','left','right','wash','tilt','down','squint','up','blink','sleepy','round']))})},2600);
Object.assign(A,{
async pet(b){if(b.dataset.off)return void(document.querySelector('.mur')||puffs(b,['🤍']));const now=Date.now();taps=now-tapT<1300?taps+1:1;petAt=now;tapT=now;clearTimeout(idleT);hold(b);
if(taps>5&&Math.random()<.45){taps=0;return catRunOff(b)}
if(!b.closest('.house')&&!calm()&&Math.random()<.3){const q=sceneNow(b);if(q)return q}
const r=b.getBoundingClientRect(),room_=catAt(),x=Math.random();let end;
if(x<.14&&!calm()&&(end=petGift(b)));
else if(x<.4&&HERE[room_]){const[e,m,t]=pickNew('at-'+room_,HERE[room_]);propFly(b,e);murmur(b,t);end=catDo(b,m)}
else{const head=ptY<r.top+r.height*.5,[m,t,p,w]=pickNew(head?'head':'belly',head?HEADS:BELLYS);murmur(b,t);if(p)puffs(b,[...p.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu)].map(z=>z[0]));if(w)wob(b,w);end=catDo(b,m)}
await end;idleT=setTimeout(()=>unhold(b),900)},
napcat(b){murmur(b,'呼噜…呼噜…');puffs(b,['💤'])},
hot(b){const v=b.dataset.v,k=b.dataset.k_;
if(v==='lamp'){const L=lampsOff(),off=L.includes(k)?L.filter(x=>x!==k):[...L,k];ls.set('our-home-lamps',{d:today(),off});render()}
else if(v==='win')foggy()&&!curtain?fogDlg():(curtain=!curtain,render());
else if(v==='bed')quiltPlay();
else if(v==='tv'){if(!tvPics().length)return murmur(b,'还没照片可放');tvOn=!tvOn;render()}
else if(v==='fridge'){fridgeOpen=true;render();setTimeout(()=>{fridgeOpen=false;if(view==='kitchen')enter('fridge')},calm()?1:650)}
else if(v==='tub'){if(!S.wash.some(x=>x.k==='洗澡'&&x.who===me&&x.d===today()&&just(x)))washNow('洗澡');const st_=document.querySelector('#room .stage');for(let i=0;i<14&&!calm();i++){const s=document.createElement('span');s.className='bub0';s.style.cssText=`left:${52+Math.random()*38}%;top:${74+Math.random()*6}%;--z:${8+Math.random()*16}px`;st_.append(s);s.animate([{transform:'translate(-50%,0) scale(.3)',opacity:0},{opacity:.95,offset:.15},{transform:`translate(${Math.random()*50-25}px,${-70-Math.random()*110}px) scale(1)`,opacity:0}],{duration:1600+Math.random()*1500,delay:Math.random()*500,easing:'ease-out',fill:'backwards'}).finished.finally(()=>s.remove())}}
else if(v==='pic')A.art({dataset:{v:k==='study'?'wave':'apples'}});
else if(v==='wall'){const p=k==='living'?wallPic():bedPic(),y=album().find(y=>pics(y.x).includes(p));if(y)A.see({dataset:{c:y.c,id:y.x.id,i:pics(y.x).indexOf(p)}});else A.homepic()}
else if(v==='table')enter('five');else if(v==='sofa')tiredMake()},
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

// ---------- 首页：对方最近留下的一样东西，上次什么时候来过，和几个小动作 ----------
const taSay=()=>{const w=other(),lip=lipOf(me),n=S.notes.filter(x=>x.by===w&&!x.read),f=fogOf(),p=lastAct(w),g=gmNote(),m=felt(today(),w).filter(x=>x?.v).at(-1),liked=[...S.diary,...S.catphoto,...S.notes].some(x=>x.by===me&&S.set[likeKey(x.id,w)]===today());
if(n.length)return{id:n[0].id,t:n[0].text,s:n.length>1?`留了 ${n.length} 张纸条`:'给你留了纸条',a:'data-a="go" data-v="notes"'};
if(g)return{...g,a:'data-a="go" data-v="five"'};const du=duoNote();if(du)return du;
if(lip&&lip.by===w)return{t:`亲了你 ${lip.p.length>1?lip.p.length+' 下':'一下'}`,s:'',a:''};
if(lampOut(w))return{t:'关灯睡了',s:'',a:'data-a="go" data-v="bedroom"'};
if(p)return{t:actSay(p),s:'',a:`data-a="replay" data-id="${h(p.id)}"`};
if(f&&f.by===w)return{t:'在窗户上画了画',s:'',a:'data-a="go" data-v="bedroom"'};
if(liked)return{t:'给你点了爱心',s:'',a:'data-a="go" data-v="pics"'};
const hh=hidHint();if(hh)return hh;return m?{t:'今天'+(MOOD[m.v]||m.v),s:'',a:''}:null};
const taCard=t=>{const w=other(),n=waiting().length,b=beardOf(me),nw=h(N[w]),dot=n||gmDot()||lipNew();if(lipNew())setTimeout(()=>{if(!document.hidden&&view==='home'&&root===0){ls.set('our-home-lip',Date.now());dots()}},4000);
const by=b?h(N[b.by]||''):'',fc={[w]:`<div class="tfw"><button class="tface" data-a="kissface" aria-label="亲亲${nw}，按住放大">${facePic(w)}</button></div>`,[me]:`<div class="tfw"><button class="mface" data-a="${b?'wipe':'blowkiss'}" aria-label="${b?by+'在你脸上画了画，擦掉':'给'+nw+'一个飞吻'}">${facePic(me)}${b?'<i aria-hidden="true">🧽</i>':''}</button></div>`};
return`<section class="ta"><div class="tar">${fc.a}${fc.b}</div><div class="tat">${n?`<button class="tasay dot" data-a="nextact"><b>${nw}留了点东西给你</b></button>`:t?`<${t.a?'button':'div'} class="tasay ${dot?'dot':''}" ${t.a}><b>${nw}${h(t.t)}</b>${t.s?`<small>${h(t.s)}</small>`:''}</${t.a?'button':'div'}>`:''}<span class="seenw">${seenHtml()}</span>${ls.get('our-home-kh')?'':`<small class="kh">点${nw}的脸亲一下，按住放大</small>`}</div></section>`};
