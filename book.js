'use strict';
// ---------- 回忆本：首页的老照片、今天各一张、批量放老照片 ----------
// 老照片存成 diary 里带 old 的一条；dp 表示日子记得多细：m 只到月，y 只到年，n 想不起来
const dsay=x=>{const d=x.d||x.on||'';return x.dp==='n'||!d?'以前的某一天':x.dp==='y'?d.slice(0,4)+'年':x.dp==='m'?`${d.slice(0,4)}年${+d.slice(5,7)}月`:full(d)};
const ofDay=(d,w)=>[...S.diary.filter(x=>!x.old),...S.catphoto].filter(x=>x.d===d&&(x.by||'a')===w).sort((a,b)=>a.id<b.id?-1:1);
const shotOf=(d,w)=>{const L=ofDay(d,w);return L.find(x=>pics(x).length)||L[0]};
// 对方今天的，自己也放了才看得到；过了当天都能看，设置里可以关掉
const locked=()=>S.set.lk!=='off'&&!ofDay(today(),me).length;
const hid=x=>x.d===today()&&!x.old&&!!x.by&&x.by!==me&&locked();
const colOf=x=>S.diary.includes(x)?'diary':'catphoto';
const isCat=(c,x)=>c==='catphoto'||c==='diary'&&(x.tags||[]).includes('cat');
// 所有带照片的，新的在前；想不起日子的排在最后
const album=only=>{const L=[];for(const c of['diary','catphoto','wishes','orders'])for(const x of S[c])if(pics(x).length&&(x.d||x.on)&&!hid(x)&&(!only||isCat(c,x)))L.push({c,x,d:x.dp==='n'?'':x.d||x.on});return L.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.x.id<b.x.id?1:-1)};
const catPics=d=>album(true).filter(y=>!d||y.d===d&&!y.x.dp);
const mkey=y=>y.x.dp==='n'?'':y.x.dp==='y'?y.d.slice(0,4):y.d.slice(0,7),mname=k=>!k?'想不起哪天的':k.slice(0,4)+'年'+(k.length>4?+k.slice(5)+'月':'的某一天');
const tile=(y,all)=>`<button data-a="see" ${D_({c:y.c,id:y.x.id,all})} data-k="${all}/${h(y.x.id)}">${img(pics(y.x)[0],1,'照片')}<small>${y.x.dp||!y.d?'':+y.d.slice(8)+'日'}</small></button>`;
const albumHtml=(L,all)=>{const G=new Map();for(const y of L.slice(0,more*2))G.set(mkey(y),[...(G.get(mkey(y))||[]),y]);return[...G].map(([k,a])=>`<h2 class="s">${mname(k)}</h2><div class="album">${a.map(y=>tile(y,all)).join('')}</div>`).join('')+(L.length>more*2?btn('more','看更早的','','btn alt wide'):'')};
const born_=()=>S.days.find(d=>d.name.includes(N.p)&&/生日|出生/.test(d.name))?.date;
const ageAt=d=>{const b=born_();if(!b||d<b)return'';const x=pd(b),y=pd(d);let m=(y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth();if(y.getDate()<x.getDate())m--;return m<1?'还没满月':m<12?`才 ${m} 个月大`:`${Math.floor(m/12)} 岁${m%12?` ${m%12} 个月`:''}`};
// 每天先看到的那张：往年今天，往年这几天，再是别的老照片；两台手机挑的是同一张
let turnN=0;
const heroOf=()=>{const t=today(),y=+t.slice(0,4),L=album().filter(o=>o.d!==t).sort((a,b)=>a.x.id<b.x.id?-1:1),P=[[],[],[],[]];
for(const o of L){const e=!o.x.dp&&o.d,yr=o.d.slice(0,4)<t.slice(0,4),near=e&&yr&&Math.abs((pd(`${y}-${e.slice(5)}`)-pd(t))/864e5)<=10;P[e&&yr&&e.slice(5)===t.slice(5)?0:near||o.x.dp==='m'&&yr&&o.d.slice(5,7)===t.slice(5,7)?1:!o.d||diff(o.d)<-25?2:3].push(o)}
const n=dayNo(t),A=P.flatMap(p=>p.map((_,i)=>p[(i+n)%p.length]));if(!A.length)return null;const o=A[turnN%A.length],i=P.findIndex(p=>p.includes(o)),k=y-+o.d.slice(0,4);
const g=o.d?-diff(o.d):0;return{...o,n:A.length,t:i===0?ago(k)+'的今天':i===1?ago(k)+(o.x.dp?'的这个月':'的这几天'):!o.d?'以前的某一天':o.x.dp?dsay(o.x):g<30?`${g} 天前`:g<360?`${Math.round(g/30.4)} 个月前`:ago(Math.max(1,Math.round(g/365)))}};
const heroHtml=()=>{const o=heroOf();if(o){const s=o.x.text||o.x.note||o.x.name||(isCat(o.c,o.x)&&o.d&&!o.x.dp&&ageAt(o.d)?`那时候${N.p}${ageAt(o.d).replace(/^(?=\d)/,' ')}`:'');return`<div class="mem"><button data-a="see" ${D_({c:o.c,id:o.x.id})}>${img(pics(o.x)[0],0,'以前的照片')}<span><b>${h(o.t)}</b>${s?`<em>${h(s)}</em>`:''}<small>${o.x.dp?'':h(dsay(o.x))}</small></span></button>${o.n>1?`<button class="again" data-a="another" aria-label="换一张老照片">换一张</button>`:''}</div>`}
const k=okPid(S.set.h)&&S.set.h;return`<div class="mem ${k?'':'blank'}"><button data-a="imp">${k?`<i class="frame">${framed(k)}</i>`:''}<span><b>放些老照片进来吧</b><em>以后每天打开，先看到一张以前的你们。</em><small>一次可以选几十张</small></span></button></div>`};
const PLUS='<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" aria-hidden="true"><path d="M13 5v16M5 13h16"/></svg>';
const todayCard=w=>{const t=today(),x=shotOf(t,w),n=h(nm(w));if(!x)return w===me?`<button class="tc add" data-a="shoot">${PLUS}<b>放一张今天的</b><small>配一句话就好</small></button>`:`<div class="tc wait"><b>${n}今天还没放</b><small>放了就会出现在这里</small></div>`;
if(hid(x))return`<button class="tc wait lock" data-a="lockd"><b>${n}放好了</b><small>等你也放一张，就能看到</small></button>`;
const c=colOf(x),k=pics(x)[0],s=x.text||x.note||'';return`<div class="tcw" data-k="${c}/${h(x.id)}"><button class="tc ${k?'ph':'tx'}" data-a="${k?'see':'peek'}" ${D_({c,id:x.id})}>${k?img(k,0,'今天的照片'):''}${s?`<b>${h(s)}</b>`:''}<small>${n} ${clockOf(x)}</small></button>${c==='diary'?taped(x):''}${!k&&w===me?btn('shoot','配张照片',D_({id:x.id})):''}</div>`};
const carded=x=>['a','b'].some(w=>{const y=shotOf(today(),w);return y&&y.id===x.id&&(x.c==='diary'||x.c==='catphoto')});
// 选好今天的照片以后，说一句再放进去
let SH=null;const shotDlg=(k,id)=>{SH={k,id};const x=id&&one('diary',id);open=null;TG.form=newTG(x);dlg(`<form id="shotf"><h2 id="dt">今天这一张</h2><div class="prev">${img(k,0,'选好的照片')}</div><textarea id="f-text" rows="2" aria-label="说一句" placeholder="说一句，不写也行" maxlength="5000">${h(x?.text||'')}</textarea><div id="form-tags"></div><button class="btn">放进今天</button>${btn('reshoot','换一张','type="button"','link')}</form>`);tagPaint('form')};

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
pics(){const L=album();return`${btn('imp','放老照片进来','','btn wide')}${albumHtml(L,'pics')||none('你们放过的照片都会收在这里，一个月一页。')}`},
imp(){const L=IMP.L,n=L.filter(x=>x.d).length,m=L.length-n;if(!L.length)return`${impBusy?`<p class="none">${impBusy}</p>`:`<p class="said">从相册里挑几十张，以后每天打开都会先看到一张。</p><p class="dim" style="margin-top:8px">照片里存着拍摄日期的，会先帮你填上，你看一眼对不对。没有的自己填，只记得年份或月份也行。</p>${impMsg?`<p class="hot" style="margin-top:10px">${h(impMsg)}</p>`:''}${btn('impick','从相册里挑','','btn wide')}`}`;
return`<div class="row between"><span>这些照片拍的是</span><div class="toggle">${[[1,N.p],[0,'我们']].map(([v,t])=>btn('impcat',h(t),`data-v="${v}" aria-pressed="${IMP.cat===!!v}"`,'')).join('')}</div></div>
<p class="dim" style="margin:12px 0 10px">${impBusy||`点照片选中，再定日子，可以几张一起。${m?`还有 ${m} 张没写日子。`:'日子都有了，看一眼对不对。'}`}${impMsg?'<br>'+h(impMsg):''}</p>
<div class="chips" style="margin-top:0">${btn('impall',SEL.size===L.length?'都不选':'全选','','')}${m&&n?btn('impnone','选没写日子的','',''):''}${impBusy?'':btn('impick','再挑一些','','')}</div>
<div class="album pick">${L.map(x=>{const w=impOdd(x);return`<button data-a="impsel" data-v="${x.k}" aria-pressed="${SEL.has(x.k)}">${img(x.k,1,'照片')}<small class="${x.d&&!w?'':'q'}">${x.d?w||(x.dp?dsay(x):`${x.d.slice(0,4)}.${+x.d.slice(5,7)}.${+x.d.slice(8)}`):'哪天的？'}</small></button>`}).join('')}</div>
<div class="impbar">${SEL.size?impDate():n&&!impBusy?btn('impok',m?`先放写好日子的 ${n} 张`:`日子都对，放进去 ${n} 张`,'','btn wide'):''}</div>`}});
const impSet=(d,dp)=>{for(const x of IMP.L)if(SEL.has(x.k)){x.d=d;x.dp=dp;x.got=false}SEL=new Set();impKeep();render()};
Object.assign(A,{
another(){turnN++;render();document.querySelector('.mem').animate([{opacity:.3},{opacity:1}],{duration:DUR(),easing:EASE})},
shoot(b){const i=$('shot');i.dataset.id=b.dataset.id||'';i.value='';i.click()},reshoot(){const i=$('shot');i.dataset.id=SH?.id||'';i.value='';i.click()},
lockd(){toast('先放一张你的，就能看到了')},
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
act(`放好了 ${L.length} 张`,()=>S.diary.push(...L.map(x=>({id:uid(),done:false,by:me,d:x.d,t:'',text:'',photos:[x.k],tags:[...tg],old:1,...(x.dp?{dp:x.dp}:{}),hh:x.hh}))))},
lk(b){S.set.lk=b.dataset.v;save();b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));render()},
moretap(){const on=!ls.get('our-home-more');on?ls.set('our-home-more',1):ls.del('our-home-more');$('dock').classList.toggle('open',on)}});
document.addEventListener('change',async e=>{if(e.target.id==='impf'){const f=[...e.target.files];if(f.length&&!impBusy)impAdd(f);return}
if(e.target.id!=='shot')return;const f=e.target.files[0],id=e.target.dataset.id;if(!f)return;toast('正在处理照片…');try{const k=await addPhoto(f);$('toast').hidden=true;shotDlg(k,id)}catch(_){toast('这张照片打不开，换一张试试')}});
document.addEventListener('submit',e=>{if(e.target.id!=='shotf'||!SH)return;const{k,id}=SH,g=TG.form,v=$('f-text').value,x=id&&one('diary',id),was=locked()&&shotOf(today(),other()),r=e.submitter?.getBoundingClientRect();if(tagBad('form'))return;SH=null;queue([k]);close();act(was?`放好啦，也能看到${N[other()]}的了`:'放好啦',()=>{const y=x||{id:uid(),done:false,by:me,d:today(),t:clock(),photos:[]};y.text=v;y.photos=[k,...pics(y)];if(!x)S.diary.unshift(y);tagSave(y,g);fresh=y.id},r)});
impLoad();
boot();
