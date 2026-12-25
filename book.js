'use strict';
// ---------- 回忆本：首页的老照片、今天各一张、批量放老照片 ----------
// 老照片存成 diary 里带 old 的一条；dp 表示日子记得多细：m 只到月，y 只到年，n 想不起来
const dsay=x=>{const d=x.d||x.on||'';return x.dp==='n'||!d?'以前的某一天':x.dp==='y'?d.slice(0,4)+'年':x.dp==='m'?`${d.slice(0,4)}年${+d.slice(5,7)}月`:full(d)};
const ofDay=(d,w)=>[...S.diary.filter(x=>!x.old),...S.catphoto].filter(x=>x.d===d&&(x.by||'a')===w).sort((a,b)=>a.id<b.id?-1:1);
const shotOf=(d,w)=>{const L=ofDay(d,w);return L.find(x=>pics(x).length)||L[0]};
const colOf=x=>S.diary.includes(x)?'diary':'catphoto';
const isCat=(c,x)=>c==='catphoto'||c==='diary'&&(x.tags||[]).includes('cat');
// 所有带照片的，新的在前；想不起日子的排在最后
const album=only=>{const L=[];for(const c of['diary','catphoto','wishes','orders'])for(const x of S[c])if(pics(x).length&&(x.d||x.on)&&(!only||isCat(c,x)))L.push({c,x,d:x.dp==='n'?'':x.d||x.on});return L.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.x.id<b.x.id?1:-1)};
const catPics=d=>album(true).filter(y=>!d||y.d===d&&!y.x.dp);
const mkey=y=>y.x.dp==='n'?'':y.x.dp==='y'?y.d.slice(0,4):y.d.slice(0,7),mname=k=>!k?'想不起哪天的':k.slice(0,4)+'年'+(k.length>4?+k.slice(5)+'月':'的某一天');
const tile=(y,all)=>`<button data-a="see" ${D_({c:y.c,id:y.x.id,all})} data-k="${all}/${h(y.x.id)}">${img(pics(y.x)[0],1,'照片')}<small>${y.x.dp||!y.d?'':+y.d.slice(8)+'日'}</small></button>`;
// 回忆页的大图轮播：左右滑，不碰它时慢慢换下一张
let RI=0,RT=0;
const reel=(L,pic)=>{const a=L.slice(0,pic?14:15),n=a.length+!!pic;return n?`<div class="reel" id="reel" aria-label="照片，可以左右滑">${pic?`<button class="cover" data-a="homepic" aria-label="我们的照片"><span class="frame">${framed(pic)}</span></button>`:''}${a.map(y=>`<button data-a="see" ${D_({c:y.c,id:y.x.id,all:'pics'})}>${img(pics(y.x)[0],0,'照片')}<small>${dsay(y.x)}</small></button>`).join('')}</div>${n>1?`<div class="dots" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`:''}`:''};
const reelW=e=>e.children[1]?e.children[1].offsetLeft-e.children[0].offsetLeft:1;
const reelDot=()=>document.querySelectorAll('.dots i').forEach((d,i)=>d.classList.toggle('on',i===RI));
const reelKeep=()=>{const e=$('reel');if(!e)return;RI=Math.min(RI,e.children.length-1);if(root===1&&Math.abs(e.scrollLeft-RI*reelW(e))>2&&Date.now()-RT>900)e.scrollLeft=RI*reelW(e);reelDot()};
document.addEventListener('scroll',e=>{if(e.target.id!=='reel'||root!==1)return;const i=Math.round(e.target.scrollLeft/reelW(e.target));if(i!==RI){RI=i;reelDot()}},true);
for(const t of['touchstart','touchmove','touchend','pointerdown','wheel'])document.addEventListener(t,e=>{if(e.target.closest?.('#reel'))RT=Date.now()},{passive:true});
setInterval(()=>{const e=$('reel');if(!e||calm()||document.hidden||root!==1||view!=='home'||drop||$('dlg').open||e.children.length<2){RT=Math.max(RT,Date.now()-1500);return}if(Date.now()-RT<6000)return;RT=Date.now()-1500;const n=(RI+1)%e.children.length;e.scrollTo({left:n*reelW(e),behavior:n?'smooth':'auto'})},1000);
// 时间线：照片和当天写的话放在一起，按年月往下排，每个月末尾接那个月的相册
let tlCat=false,tlYear='';
const tlAll=only=>{const L=album(only),seen=new Set(L.map(y=>y.x.id));for(const x of S.diary)if(!x.old&&!seen.has(x.id)&&x.text?.trim()&&x.d&&(!only||isCat('diary',x)))L.push({c:'diary',x,d:x.d});return L.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:!!a.x.dp-!!b.x.dp||(a.x.id<b.x.id?1:-1))};
const timeBar=only=>{const Y=[...new Set(tlAll(only||tlCat).map(y=>y.d.slice(0,4)).filter(Boolean))];return`<div class="tbar">${only?'':`<div class="toggle">${[['','全部'],['1',N.p]].map(([v,t])=>btn('tlcat',h(t),`data-v="${v}" aria-pressed="${tlCat===!!v}"`,'')).join('')}</div>`}${Y.length>1?`<select id="tly" aria-label="看哪一年"><option value="">最近的</option>${Y.map(y=>`<option value="${y}" ${y===tlYear?'selected':''}>${y}年</option>`).join('')}</select>`:''}${btn('imp','放老照片')}</div>`};
const tlSay=y=>y.c==='orders'?`${y.x.meal}，${y.x.name}`:y.c==='wishes'?'一起做到了：'+y.x.name:y.x.text||y.x.note||'';
const timeline=only=>{const A_=tlAll(only).filter(y=>!tlYear||y.d&&y.d.slice(0,4)<=tlYear),L=A_.slice(0,more),M_=new Map();for(const y of L){const k=mkey(y);if(!M_.has(k))M_.set(k,new Map());const D=M_.get(k),d=y.x.dp?'':y.d;D.set(d,[...(D.get(d)||[]),y])}const C=mCount(),all=only?'cat':'pics';
return(L.length?[...M_].map(([k,D])=>`<section class="mon"><h2 class="s">${mname(k)}</h2>${[...D].map(([d,a])=>{const P_=a.filter(y=>pics(y.x).length);return`<div class="tday">${d?`<time>${+d.slice(8)}日 ${wk(d)}</time>`:''}${P_.length?`<div class="tph n${Math.min(P_.length,3)}">${P_.map(y=>`<button data-a="see" ${D_({c:y.c,id:y.x.id,all})} data-k="${all}/${h(y.x.id)}">${img(pics(y.x)[0],P_.length>2,'照片')}</button>`).join('')}</div>`:''}${a.map(y=>[y,tlSay(y)]).filter(q=>q[1]).map(([y,t])=>`<button class="tsay" data-a="${pics(y.x).length?'see':'peek'}" ${D_({c:y.c,id:y.x.id})}>${h(t)}${y.x.by&&y.c!=='wishes'&&y.c!=='orders'?`<small>${h(nm(y.x.by))}</small>`:''}</button>`).join('')}</div>`}).join('')}${k.length===7&&C[k]&&!only?`<button class="mlink" data-a="mopen" data-v="${k}">${+k.slice(5)}月的相册 ›</button>`:''}</section>`).join(''):`<p class="none">还没有照片。</p>`)+(A_.length>more?btn('more','看更早的','','btn alt wide'):'')};
const born_=()=>S.days.find(d=>!d.noy&&d.name.includes(N.p)&&/生日|出生/.test(d.name))?.date;
const ageAt=d=>{const b=born_();if(!b||d<b)return'';const x=pd(b),y=pd(d);let m=(y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth();if(y.getDate()<x.getDate())m--;return m<1?'还没满月':m<12?`才 ${m} 个月大`:`${Math.floor(m/12)} 岁${m%12?` ${m%12} 个月`:''}`};
// 每天先看到的那张：往年今天，往年这几天，再是别的老照片；两台手机挑的是同一张
let turnN=0;
const heroOf=()=>{const t=today(),y=+t.slice(0,4),L=album().filter(o=>o.d!==t).sort((a,b)=>a.x.id<b.x.id?-1:1),P=[[],[],[],[]];
for(const o of L){const e=!o.x.dp&&o.d,yr=o.d.slice(0,4)<t.slice(0,4),near=e&&yr&&Math.abs((pd(`${y}-${e.slice(5)}`)-pd(t))/864e5)<=10;P[e&&yr&&e.slice(5)===t.slice(5)?0:near||o.x.dp==='m'&&yr&&o.d.slice(5,7)===t.slice(5,7)?1:!o.d||diff(o.d)<-25?2:3].push(o)}
const n=dayNo(t),A=P.flatMap(p=>p.map((_,i)=>p[(i+n)%p.length]));if(!A.length)return null;const o=A[turnN%A.length],i=P.findIndex(p=>p.includes(o)),k=y-+o.d.slice(0,4);
const g=o.d?-diff(o.d):0;return{...o,n:A.length,t:i===0?ago(k)+'的今天':i===1?ago(k)+(o.x.dp?'的这个月':'的这几天'):!o.d?'以前的某一天':o.x.dp?dsay(o.x):g<30?`${g} 天前`:g<360?`${Math.round(g/30.4)} 个月前`:ago(Math.max(1,Math.round(g/365)))}};
// 首页的大照片：照片上写着当时说的话，没写过的可以补一句
const heroHtml=()=>{const o=heroOf();if(o){const s=o.x.text||o.x.note||(o.c==='diary'||o.c==='catphoto'?'':o.x.name)||'',can=o.c==='diary'||o.c==='catphoto',age=isCat(o.c,o.x)&&o.d&&!o.x.dp&&ageAt(o.d);
return`<div class="mem"><button class="shotb" data-a="see" ${D_({c:o.c,id:o.x.id})} aria-label="看完整的照片">${img(pics(o.x)[0],0,'以前的照片')}</button><div class="cap"><p>${s?`<em>${h(s)}</em>`:''}<small>${h(o.t)}${age?`，${h(N.p)}${age.replace(/^(?=\d)/,' ')}`:''}</small></p>${!s&&can?`<button class="say1" data-a="say1" ${D_({c:o.c,id:o.x.id})}>写一句</button>`:''}${o.n>1?`<button class="again" data-a="another" aria-label="换一张老照片">换一张</button>`:''}</div></div>`}
const k=okPid(S.set.h)&&S.set.h;if(k)return`<div class="mem"><button class="shotb" data-a="homepic" aria-label="我们的照片">${framed(k)}</button></div>`;
const[f,n,by]=artNow();return`<div class="mem"><button class="shotb" data-a="art" aria-label="看${n}"><img src="art/${f}.jpg" alt="${n}"></button><div class="cap"><p><em>${n}</em><small>${by}</small></p></div></div>`};
const CAM='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.500-2.500h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.500"/></svg>';
const PLUS='<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" aria-hidden="true"><path d="M13 5v16M5 13h16"/></svg>';
// 今天放过的才有卡片，没放就什么都不显示
const todayCard=w=>{const x=shotOf(today(),w);if(!x)return'';const n=h(nm(w)),c=colOf(x),k=pics(x)[0],s=x.text||x.note||'';return`<div class="tcw" data-k="${c}/${h(x.id)}"><div class="tcb"><button class="tc ${k?'ph':'tx'}" data-a="${k?'see':'peek'}" ${D_({c,id:x.id})}>${k?img(k,0,'今天的照片'):''}${s?`<b>${h(s)}</b>`:''}<small>${n} ${clockOf(x)}</small></button>${heart(x)}</div>${c==='diary'?taped(x):''}</div>`};
// 爱心：不想写字的时候点一下就好。单独存一条，不碰原来的记录
const likeKey=(id,w)=>`v-${id}-${w}`,liked=(id,w)=>S.set[likeKey(id,w)];
const HEART='<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.500S3.500 15.400 3.500 9.300A4.700 4.700 0 0 1 12 6.600a4.700 4.700 0 0 1 8.500 2.700c0 6.100-8.500 11.200-8.500 11.200z"/></svg>';
const heart=x=>x.by&&x.by!==me?`<button class="hrt ${liked(x.id,me)?'on':''}" data-a="like" data-id="${h(x.id)}" aria-pressed="${!!liked(x.id,me)}" aria-label="喜欢">${HEART}</button>`:x.by&&liked(x.id,other())?`<span class="hrt on got" role="img" aria-label="${h(N[other()])}喜欢">${HEART}</span>`:'';
const carded=x=>['a','b'].some(w=>{const y=shotOf(today(),w);return y&&y.id===x.id&&(x.c==='diary'||x.c==='catphoto')});
// 选好今天的照片以后，说一句再放进去
let SH=null;const shotDlg=(k,id)=>{SH={k,id};const x=id&&one('diary',id);open=null;TG.form=newTG(x);dlg(`<form id="shotf"><h2 id="dt">今天的照片</h2><div class="prev">${img(k,0,'选好的照片')}</div><textarea id="f-text" rows="2" aria-label="说一句" placeholder="说一句，不写也行" maxlength="5000">${h(x?.text||'')}</textarea><div id="form-tags"></div><button class="btn">发出去</button>${btn('reshoot','换一张','type="button"','link')}</form>`);tagPaint('form')};

// ---------- 照片里的拍摄日期（EXIF），JPEG、HEIC、PNG 都是找到那一小段再读 ----------
const tiffDate=(u,o)=>{try{const v=new DataView(u.buffer,u.byteOffset+o),le=v.getUint16(0)===0x4949;if(!le&&v.getUint16(0)!==0x4d4d||v.getUint16(2,le)!==42)return'';
const dir=p=>{const m={},n=v.getUint16(p,le);for(let i=0;i<n&&i<200;i++){const e=p+2+i*12;m[v.getUint16(e,le)]=e}return m},at=e=>v.getUint32(e+8,le),a=dir(v.getUint32(4,le));if(!a[0x8769])return'';const b=dir(at(a[0x8769]));
for(const t of[0x9003,0x9004])if(b[t]){const s=String.fromCharCode(...u.subarray(o+at(b[t]),o+at(b[t])+10)),m=/^(\d{4}):(\d\d):(\d\d)$/.exec(s),d=m&&m.slice(1).join('-');if(d&&ymd(pd(d))===d&&d>='1990-01-01'&&d<=today())return d}}catch(e){}return''};
const photoDate=u=>{const is=(i,s)=>[...s].every((c,j)=>u[i+j]===c.charCodeAt(0));
for(let i=u.indexOf(0x45);i>=0;i=u.indexOf(0x45,i+1))if(is(i,'Exif\0\0')){const d=tiffDate(u,i+6);if(d)return d}
if(is(1,'PNG'))for(let i=u.indexOf(0x65);i>=0;i=u.indexOf(0x65,i+1))if(is(i,'eXIf'))return tiffDate(u,i+4);return''};

// ---------- 放老照片进来 ----------
let IMP={L:[],cat:true},SEL=new Set(),impBusy='',impMsg='';
const impKeep=()=>put('s','imp',IMP).catch(()=>{});
const impLoad=async()=>{const x=await get('s','imp').catch(()=>null);if(x?.L)IMP=x};
const impOdd=x=>x.d&&x.got&&(IMP.cat&&born_()&&x.d<born_()?`那时${N.p}还没出生`:x.d===today()?'是今天拍的吗':'');
const impAdd=async files=>{const F_=files.slice(0,100),have=new Set([...S.diary.map(x=>x.hh),...IMP.L.map(x=>x.hh)].filter(Boolean));let bad_=0,dup=0;impMsg='';
for(let i=0;i<F_.length;i++){impBusy=`正在看照片 ${i+1} / ${F_.length}`;if(view==='imp')render();try{const b=await F_[i].arrayBuffer(),hh=[...new Uint8Array(await crypto.subtle.digest('SHA-1',b))].slice(0,8).map(n=>n.toString(16).padStart(2,'0')).join('');if(have.has(hh)){dup++;continue}
const d=photoDate(new Uint8Array(b)),k=await addPhoto(F_[i],1400,.75);have.add(hh);IMP.L.push({k,hh,d,dp:'',got:!!d});await impKeep()}catch(e){bad_++}}
impBusy='';impMsg=[dup&&`${dup} 张以前放过，跳过了`,bad_&&`${bad_} 张打不开`,files.length>100&&'一次最多 100 张，剩下的请再选一次'].filter(Boolean).join('，');SEL=new Set();if(view==='imp')render()};
const impDate=()=>{const y=+today().slice(0,4),L=IMP.L.filter(x=>SEL.has(x.k)),f=L.length===1&&L[0].dp!=='n'&&L[0].d,o=(a,b,v,t)=>Array.from({length:Math.abs(b-a)+1},(_,i)=>a+(b>a?i:-i)).map(n=>`<option value="${n}" ${n===v?'selected':''}>${n}${t}</option>`).join('');
return`<div class="when"><p>选了 ${SEL.size} 张，是哪天拍的？</p><div class="row"><select id="iy" aria-label="年"><option value="">哪年</option>${o(y,1990,f?+f.slice(0,4):0,'年')}</select><select id="im" aria-label="月"><option value="">哪月</option>${o(1,12,f&&L[0].dp!=='y'?+f.slice(5,7):0,'月')}</select><select id="id" aria-label="日"><option value="">哪天</option>${o(1,31,f&&!L[0].dp?+f.slice(8):0,'日')}</select></div><p class="hot" id="ierr" role="alert"></p><div class="row">${btn('impforget','想不起来了','','btn alt')}${btn('impset','就是这天','','btn')}</div>${btn('impdrop',`这 ${SEL.size} 张不放了`,'','link')}</div>`};
Object.assign(TITLE,{pics:'照片',imp:'放老照片进来'});
Object.assign(P,{
pics(){return timeBar(true)+timeline(false)},
imp(){const L=IMP.L,n=L.filter(x=>x.d).length,m=L.length-n;if(!L.length)return`${impBusy?`<p class="none">${impBusy}</p>`:`<p class="said">从相册里挑几十张，以后每天打开都会先看到一张。</p><p class="dim" style="margin-top:8px">照片里存着拍摄日期的，会先帮你填上，你看一眼对不对。没有的自己填，只记得年份或月份也行。</p>${impMsg?`<p class="hot" style="margin-top:10px">${h(impMsg)}</p>`:''}${btn('impick','从相册里挑','','btn wide')}`}`;
return`<div class="row between"><span>这些照片拍的是</span><div class="toggle">${[[1,N.p],[0,'我们']].map(([v,t])=>btn('impcat',h(t),`data-v="${v}" aria-pressed="${IMP.cat===!!v}"`,'')).join('')}</div></div>
<p class="dim" style="margin:12px 0 10px">${impBusy||`点照片选中，再定日子，可以几张一起。${m?`还有 ${m} 张没写日子。`:'日子都有了，看一眼对不对。'}`}${impMsg?'<br>'+h(impMsg):''}</p>
<div class="chips" style="margin-top:0">${btn('impall',SEL.size===L.length?'都不选':'全选','','')}${m&&n?btn('impnone','选没写日子的','',''):''}${impBusy?'':btn('impick','再挑一些','','')}</div>
<div class="album pick">${L.map(x=>{const w=impOdd(x);return`<button data-a="impsel" data-v="${x.k}" aria-pressed="${SEL.has(x.k)}">${img(x.k,1,'照片')}<small class="${x.d&&!w?'':'q'}">${x.d?w||(x.dp?dsay(x):`${x.d.slice(0,4)}.${+x.d.slice(5,7)}.${+x.d.slice(8)}`):'哪天的？'}</small></button>`}).join('')}</div>
<div class="impbar">${SEL.size?impDate():n&&!impBusy?btn('impok',m?`先放写好日子的 ${n} 张`:`日子都对，放进去 ${n} 张`,'','btn wide'):''}</div>`}});
const impSet=(d,dp)=>{for(const x of IMP.L)if(SEL.has(x.k)){x.d=d;x.dp=dp;x.got=false}SEL=new Set();impKeep();render()};
Object.assign(A,{
say1(b){const{c,id}=b.dataset,x=one(c,id);if(!x)return;open=null;dlg(`<form id="say1f" ${D_({c,id})}><h2 id="dt">给这张照片写一句</h2><div class="prev">${img(pics(x)[0],0,'照片')}</div><textarea id="f-say1" rows="2" maxlength="200" aria-label="写一句" placeholder="比如：今天又霸占了我的枕头" required></textarea><button class="btn">写上去</button></form>`)},
another(){turnN++;render();document.querySelector('.mem').animate([{opacity:.3},{opacity:1}],{duration:DUR(),easing:EASE})},
shoot(b){const i=$('shot');i.dataset.id=b.dataset.id||'';i.value='';i.click()},reshoot(){const i=$('shot');i.dataset.id=SH?.id||'';i.value='';i.click()},
like(b){const k=likeKey(b.dataset.id,me);if(S.set[k])delete S.set[k];else S.set[k]=today();save();render();document.querySelectorAll(`.hrt[data-id="${CSS.escape(b.dataset.id)}"]`).forEach(e=>{const on=!!S.set[k];e.classList.toggle('on',on);e.setAttribute('aria-pressed',on);if(on)hearts(e);if(on)e.animate([{transform:'scale(.7)'},{transform:'scale(1.25)',offset:.5},{transform:'none'}],{duration:DUR(),easing:EASE})})},
peek(b){const{c,id}=b.dataset,x=one(c,id);if(!x)return;open=null;dlg(`<div class="pad"><h2 id="dt">${h(nm(x.by))}，${md(x.d)} ${clockOf(x)}</h2><p class="full">${h(x.text||x.note||'')}</p>${btn('sheetany','修改',D_({c,id}),'btn alt')}</div>`)},
imp(){enter('imp')},impick(){const i=$('impf');i.value='';i.click()},
impcat(b){IMP.cat=b.dataset.v==='1';impKeep();render()},
impsel(b){const k=b.dataset.v;SEL.has(k)?SEL.delete(k):SEL.add(k);render()},
impall(){SEL=SEL.size===IMP.L.length?new Set():new Set(IMP.L.map(x=>x.k));render()},
impnone(){SEL=new Set(IMP.L.filter(x=>!x.d).map(x=>x.k));render()},
impdrop(){IMP.L=IMP.L.filter(x=>!SEL.has(x.k));SEL=new Set();impKeep();render()},
impforget(){impSet('1970-01-01','n')},
impset(){const y=$('iy').value,m=$('im').value,d=$('id').value,E=$('ierr');if(!y){E.textContent='先选个大概的年份，或者点“想不起来了”。';return}if(d&&!m){E.textContent='选了日子，也要选月份。';return}const s=`${y}-${p2(m||1)}-${p2(d||1)}`;if(ymd(pd(s))!==s){E.textContent='没有这一天，再看看。';return}if(s>today()){E.textContent='这天还没到呢。';return}impSet(s,m?d?'':'m':'y')},
impok(){const L=IMP.L.filter(x=>x.d);if(!L.length)return;const tg=IMP.cat?['cat']:[];IMP.L=IMP.L.filter(x=>!x.d);impMsg='';impKeep();queue(L.map(x=>x.k),true);turnN=0;
if(!IMP.L.length){path=[];if(root)setRoot(0);leave_();$('p0').scrollTop=0}
act(`放好了 ${L.length} 张`,()=>S.diary.push(...L.map(x=>({id:uid(),done:false,by:me,d:x.d,t:'',text:'',photos:[x.k],tags:[...tg],old:1,...(x.dp?{dp:x.dp}:{}),hh:x.hh}))))}});
document.addEventListener('change',async e=>{if(e.target.id==='impf'){const f=[...e.target.files];if(f.length&&!impBusy)impAdd(f);return}
if(e.target.id!=='shot')return;const f=e.target.files[0],id=e.target.dataset.id;if(!f)return;toast('正在处理照片…');try{const k=await addPhoto(f);$('toast').hidden=true;shotDlg(k,id)}catch(_){toast('这张照片打不开，换一张试试')}});
document.addEventListener('submit',e=>{if(e.target.id!=='shotf'||!SH)return;const{k,id}=SH,g=TG.form,v=$('f-text').value,x=id&&one('diary',id),r=e.submitter?.getBoundingClientRect();if(tagBad('form'))return;SH=null;queue([k]);close();act('放好啦',()=>{const y=x||{id:uid(),done:false,by:me,d:today(),t:clock(),photos:[]};y.text=v;y.photos=[k,...pics(y)];if(!x)S.diary.unshift(y);tagSave(y,g);fresh=y.id},r)});

// ---------- 每月相册：照片、写过的话、那个月的大事，自动拼好 ----------
let MP='';
const evenly=(L,n)=>L.length<=n?L:Array.from({length:n},(_,i)=>L[Math.round(i*(L.length-1)/(n-1))]);
const mCount=()=>{const o={};for(const y of album())if(mkey(y).length===7)o[mkey(y)]=(o[mkey(y)]||0)+1;return o};
const ROWS=[[],[1],[2],[1,2],[2,2],[2,3],[1,2,3],[2,3,2],[1,2,3,2],[1,3,2,3]],RATIO={1:1.45,2:1,3:.86};
const mPage=m=>{const L=album().filter(y=>mkey(y)===m).reverse(),I=evenly(L,9),used=new Set(I.map(y=>y.x.id)),inM=d=>(d||'').startsWith(m),
T=S.diary.filter(x=>inM(x.d)&&!x.old&&x.text?.trim()&&x.text.length<=80&&!tagsOf(x).some(k=>['spend','kg','buy'].includes(k))).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.id<b.id?-1:1),
D_y=Array.from({length:31},(_,i)=>m+'-'+p2(i+1)).filter(d=>ymd(pd(d))===d).flatMap(d=>dates(d).map(x=>{const y=yearsAt(x,d);return+d.slice(8)+'日，'+x.name+(y<1||!isYear(x)?'':/生日/.test(x.name)?`，${y} 岁`:`，${y} 周年`)})),
W=S.wishes.filter(w=>w.done&&inM(w.on)).map(w=>w.name),end=ymd(new Date(+m.slice(0,4),+m.slice(5),0)),a=ageAt(end);
return{I,rows:ROWS[I.length],q:evenly(T,5),used,ev:[...D_y,...(W.length?['一起做到了：'+W.slice(0,4).join('、')]:[]),...(a?[`${N.p}${a.replace(/^(?=\d)/,' ')}`]:[])]}};
const mTitle=m=>`${m.slice(0,4)}年${+m.slice(5)}月`;
TITLE.mpage='每月相册';
P.mpage=()=>{const K=Object.keys(mCount()).sort();if(!K.length)return none('有照片以后，每个月会自动做成一本小相册。')+btn('imp','放老照片进来','','btn wide');if(!K.includes(MP))MP=K.at(-1);const i=K.indexOf(MP),g=mPage(MP);let n=0;
return`<div class="step">${btn('mstep','‹',`data-v="${K[i-1]||''}" aria-label="往前" ${i?'':'disabled'}`,'')}<b>${mTitle(MP)}</b>${btn('mstep','›',`data-v="${K[i+1]||''}" aria-label="往后" ${i<K.length-1?'':'disabled'}`,'')}</div>
<div class="sheet">${g.rows.map(c=>`<div class="r${c}">${g.I.slice(n,n+=c).map(y=>`<button data-a="see" ${D_({c:y.c,id:y.x.id})}>${img(pics(y.x)[0],0,'照片')}</button>`).join('')}</div>`).join('')}
${g.q.map(x=>`<blockquote><p>${h(x.text)}</p><small>${h(nm(x.by))}，${+x.d.slice(8)}日</small></blockquote>`).join('')}${g.ev.length?`<p class="ev">${g.ev.map(h).join('<br>')}</p>`:''}</div>
${MP===today().slice(0,7)?'<p class="dim" style="text-align:center;margin-top:12px">这个月还没过完，会接着往里添。</p>':''}${btn('mimg','存成一张图','','btn wide')}`};
// 画成一张长图，好存进相册或者发给对方
const mDraw=async m=>{const g=mPage(m),W=1080,G=14,PD=54,F_='-apple-system,"PingFang SC","Noto Sans SC",sans-serif',c=document.createElement('canvas'),x=c.getContext('2d');
const wrap=(t,w)=>t.split('\n').flatMap(s=>{const o=[];let l='';for(const ch of s){if(x.measureText(l+ch).width>w&&l){o.push(l);l=''}l+=ch}return[...o,l]});
const rowH=n=>(W-2*PD-G*(n-1))/n/RATIO[n];x.font=`40px ${F_}`;const Q=g.q.map(q=>({l:wrap(q.text.trim(),W-2*PD-40),s:`${nm(q.by)}，${+q.d.slice(8)}日`}));x.font=`34px ${F_}`;const E=g.ev.flatMap(t=>wrap(t,W-2*PD));
let H=190+g.rows.reduce((s,n)=>s+rowH(n)+G,0)+Q.reduce((s,q)=>s+q.l.length*60+96,30)+(E.length?E.length*54+50:0)+50;c.width=W;c.height=Math.ceil(H);
x.fillStyle='#fff7ee';x.fillRect(0,0,W,c.height);x.fillStyle='#3f2a26';x.font=`600 68px ${F_}`;x.fillText(mTitle(m),PD,128);let y=190,n=0,miss=0;
for(const r of g.rows){const w=(W-2*PD-G*(r-1))/r,hh=rowH(r);for(let i=0;i<r;i++){const X=PD+i*(w+G),u=await photo(pics(g.I[n++].x)[0]);x.save();x.beginPath();x.roundRect?x.roundRect(X,y,w,hh,28):x.rect(X,y,w,hh);x.clip();x.fillStyle='#fdebdd';x.fillRect(X,y,w,hh);if(u){const im=new Image();im.src=u;await im.decode();const k=Math.max(w/im.width,hh/im.height),iw=im.width*k,ih=im.height*k;x.drawImage(im,X-(iw-w)/2,y-(ih-hh)*.35,iw,ih)}else miss++;x.restore()}y+=hh+G}
y+=30;for(const q of Q){x.fillStyle='#ffc9c2';x.fillRect(PD,y+14,6,q.l.length*60+40);x.fillStyle='#3f2a26';x.font=`40px ${F_}`;q.l.forEach((l,i)=>x.fillText(l,PD+34,y+50+i*60));x.fillStyle='#7d655b';x.font=`30px ${F_}`;x.fillText(q.s,PD+34,y+q.l.length*60+44);y+=q.l.length*60+96}
if(E.length){x.fillStyle='#c43d5d';x.font=`34px ${F_}`;E.forEach((l,i)=>x.fillText(l,PD,y+50+i*54))}
return{b:await new Promise(f=>c.toBlob(f,'image/jpeg',.88)),miss}};
Object.assign(A,{tlcat(b){tlCat=!!b.dataset.v;tlYear='';more=60;render()},mopen(b){MP=b.dataset.v;enter('mpage')},mstep(b){MP=b.dataset.v;render();$('room').scrollTop=0;fade()},
async mimg(b){const m=MP;b.disabled=true;b.textContent='正在拼…';try{const{b:f,miss}=await mDraw(m);zipFile=new File([f],`我们家-${mTitle(m)}.jpg`,{type:'image/jpeg'});if(view==='mpage'&&MP===m){open=null;const u=URL.createObjectURL(f);dlg(`<div class="view"><div class="big1"><img src="${u}" alt="${mTitle(m)}的一页"></div>${miss?`<p class="hot">有 ${miss} 张照片还没传过来，过一会儿再存更完整。</p>`:''}<div class="row">${btn('savezip','存到手机','','btn')}</div></div>`)}}catch(e){toast('没拼成，再试一次')}if(b.isConnected){b.disabled=false;b.textContent='存成一张图'}}});
document.addEventListener('change',e=>{if(e.target.id==='tly'){tlYear=e.target.value;more=60;render()}});
impLoad();
boot().then(()=>setTimeout(party,600));
