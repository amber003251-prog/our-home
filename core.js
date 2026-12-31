'use strict';
const $=i=>document.getElementById(i),h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// 编号前 8 位是创建时间，用来排序，也决定存进哪个月的文件
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7).padEnd(5,'0');
const born=id=>/^\d{4}-\d\d/.test(id)?id.slice(0,7):(t=>t>1.6e12&&t<4e12?ymd(new Date(t)).slice(0,7):'')(parseInt(id.slice(0,8),36));

// ---------- 日期（全部按手机本地日期） ----------
const p2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const pd=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+(c||1))};
const today=()=>ymd(new Date()),clock=()=>{const d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())};
const plus=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const diff=s=>Math.round((pd(s)-pd(today()))/864e5);
const months=(s,n)=>{const d=pd(s),k=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(k,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return ymd(d)};
const md=s=>{const d=pd(s);return(d.getMonth()+1)+'月'+d.getDate()+'日'},full=s=>pd(s).getFullYear()+'年'+md(s),wk=s=>'周'+'日一二三四五六'[pd(s).getDay()];
const when=n=>n<0?`过了 ${-n} 天`:n===0?'今天':n===1?'明天':`还有 ${n} 天`;
const isYear=d=>d.rep==='每年';
const inYear=(d,y)=>months(d.date,12*(y-pd(d.date).getFullYear()));
const nextOf=d=>{if(!isYear(d))return d.date;if(d.lm){const y=lunar(today()).y,a=lunOn(d,y);return a>=today()?a:lunOn(d,y+1)}const y=pd(today()).getFullYear();return diff(inYear(d,y))>=0?inYear(d,y):inYear(d,y+1)};
// 每年的这一天是不是 s；到 s 时满几年（没写年份的不算）
const onDay=(d,s)=>isYear(d)&&(d.noy||d.date<=s)&&(d.lm?lunOn(d,lunar(s).y)===s:inYear(d,pd(s).getFullYear())===s);
const yearsAt=(d,s)=>d.noy?0:d.lm?lunar(s).y-lunar(d.date).y:pd(s).getFullYear()-pd(d.date).getFullYear();
// 国务院办公厅 2027 年节假日安排，其他年份只按周末算，可以自己逐天改
const HOL={};[['元旦','2027-01-01',3],['春节','2027-02-05',9],['清明节','2027-04-03',3],['劳动节','2027-05-01',5],['端午节','2027-06-09',1],['中秋节','2027-09-15',1],['国庆节','2027-10-01',7]].forEach(([n,d,k])=>{for(let i=0;i<k;i++)HOL[plus(d,i)]=n});
const MAKEUP=['2027-01-31','2027-02-14','2027-05-08','2027-09-26','2027-10-09'];
const rest=(d,w)=>{const o=S.work.find(x=>x.id===d+'-'+w);if(o)return o.v==='休';if(HOL[d])return true;if(MAKEUP.includes(d))return false;return[0,6].includes(pd(d).getDay())};

// ---------- 数据 ----------
// M 是账本：键 -> [修改时间, 内容]，null 表示已删除。同一条内容两边都改过时，后改的算数。
const CORE=['recipes','shop','chores','bills','days','things','wishes','stock','vet','period','kin','iou'],DATED=['orders','diary','spend','weight','catlog','catphoto','catmood','mood','work','notes','poo','kinlog','wash','sport','acts'],COLS=[...CORE,...DATED];
const CFG='our-home-key',PEND='our-home-photos';
const N={a:'我',b:'TA',p:'猫咪'},nm=w=>w==='ab'?'一起':N[w]||'';
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
let M={},D=new Set(),shas={},S,C=ls.get(CFG),me=C?.w||'a';
const shard=k=>{const i=k.indexOf('/'),c=k.slice(0,i);return DATED.includes(c)&&born(k.slice(i+1))||(/^set\/(on-|lamp-|jk-|gm$|quilt$)/.test(k)?'live':'core')};
const flat=()=>{const o={};for(const c of COLS)for(const x of S[c])o[c+'/'+x.id]=x;for(const k in S.set)if(S.set[k])o['set/'+k]=S.set[k];return o};
// 屏幕上这一份里有过哪些条目：没见过的，存的时候不能当成“删掉了”
let had=new Set();
const unflat=()=>{had=new Set();const o={set:{}};for(const c of COLS)o[c]=[];for(const k in M){const x=M[k][1];if(x===null)continue;had.add(k);const i=k.indexOf('/'),c=k.slice(0,i);if(c==='set')o.set[k.slice(i+1)]=x;else if(o[c])o[c].push(JSON.parse(JSON.stringify(x)))}
for(const c of COLS)o[c].sort((a,b)=>{const x=a.id[0]==='0',y=b.id[0]==='0';return x!==y?x-y:(a.id<b.id?1:-1)*(x?-1:1)});N.a=o.set.a||(me==='b'?'TA':'我');N.b=o.set.b||(me==='b'?'我':'TA');N.p=o.set.p||'猫咪';return o};
const stamp=k=>Math.max(Date.now(),(M[k]?.[0]||0)+1);

// ---------- 手机里的存储（IndexedDB：s 放账本，p 放照片） ----------
let dbp;const idb=()=>dbp||(dbp=new Promise((ok,no)=>{const q=indexedDB.open('our-home',1);q.onupgradeneeded=()=>{q.result.createObjectStore('p');q.result.createObjectStore('s')};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}));
const get=async(s,k)=>{const d=await idb();return new Promise((ok,no)=>{const q=d.transaction(s).objectStore(s).get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})};
const put=async(s,k,v)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction(s,'readwrite');t.objectStore(s).put(v,k);t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error)})};
const keep=()=>put('s','book',{M,D:[...D],shas}).then(()=>true,()=>{toast('这台手机存不下了，请先联网同步，别关掉软件');return false});
const save=()=>{const now=flat(),ch=[];for(const k in now){const j=JSON.stringify(now[k]);if(!M[k]||JSON.stringify(M[k][1])!==j){ch.push([k,M[k]?M[k][1]:null]);M[k]=[stamp(k),JSON.parse(j)];had.add(k);D.add(k)}}for(const k in M)if(M[k][1]!==null&&!(k in now)&&had.has(k)){ch.push([k,M[k][1]]);M[k]=[stamp(k),null];D.add(k)}if(ch.length){keep();soon()}return ch};
const revert=ch=>{for(const[k,v]of ch){M[k]=[stamp(k),v];D.add(k)}S=unflat();keep();soon();render()};

// ---------- 照片：原图 1600 像素，另存一张小图给相册用 ----------
const okPid=k=>/^[a-z0-9]{8,40}$/.test(k||''),pics=x=>(Array.isArray(x.photos)?x.photos:[]).filter(okPid);
const photoPath=k=>'photos/'+(born(k)||'0000').slice(0,4)+'/'+k+'.jpg';
const bytes=async k=>{let b=await get('p',k).catch(()=>null);if(!b&&C){const r=await api('contents/'+photoPath(k),{raw:true});if(!r.ok)return null;b=await r.arrayBuffer();put('p',k,b).catch(()=>{})}return b||null};
const mime=b=>{const u=new Uint8Array(b,0,4);return u[0]===0x89?'image/png':u[0]===0x52?'image/webp':'image/jpeg'};
const urls={},ready={};
const photo=k=>urls[k]||(urls[k]=bytes(k).then(b=>{if(!b)throw 0;return ready[k]=URL.createObjectURL(new Blob([b],{type:mime(b)}))}).catch(()=>{delete urls[k];return null}));
const eye=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;const i=e.target;eye.unobserve(i);const u=await photo(i.dataset.p);if(u)i.src=u;else i.alt='照片还没传过来'}),{rootMargin:'300px'});
const hydrate=()=>document.querySelectorAll('img[data-p]:not([src])').forEach(i=>eye.observe(i));
const img=(k,small,alt='')=>okPid(k)?`<img data-p="${k}${small?'-s':''}" ${ready[k+(small?'-s':'')]?`src="${ready[k+(small?'-s':'')]}"`:''} alt="${h(alt)}">`:'';
const toJpg=(i,max,q)=>new Promise((ok,no)=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.fillStyle='#fff9f5';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);c.toBlob(b=>b?b.arrayBuffer().then(ok,no):no(Error()),'image/jpeg',q)});
const addPhoto=async(f,max=1600,q=.78)=>{const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const k=uid();await put('p',k,await toJpg(i,max,q));await put('p',k+'-s',await toJpg(i,360,.75));return k}finally{URL.revokeObjectURL(u)}};
// 平时的照片先传，成批的老照片排在后面
const queue=(ks,last)=>{const n=ks.flatMap(k=>[k,k+'-s']),o=ls.get(PEND)||[];ls.set(PEND,last?[...o,...n]:[...n,...o])};

// ---------- 同步：私密仓库 our-home-data，data/ 下按月分文件，photos/ 下按年放照片 ----------
const REPO=location.hostname.split('.')[0]+'/our-home-data';
const timed=async(u,o={},ms=25000)=>{const a=new AbortController(),t=setTimeout(()=>a.abort(),ms);try{return await fetch(u,{...o,cache:'no-store',signal:a.signal})}finally{clearTimeout(t)}};
const api=(p,o={})=>timed('https://api.github.com/repos/'+REPO+(p?'/'+p:''),{method:o.body?'PUT':'GET',body:o.body&&JSON.stringify(o.body),headers:{Authorization:'Bearer '+(o.key||C.k),Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json',...(o.etag?{'If-None-Match':o.etag}:{})}},o.body||o.raw?60000:25000);
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
let etag,busy=false,again=false,st=C?'busy':'off',why='',timer;
const okKey=(k,e)=>{const i=k.indexOf('/'),c=k.slice(0,i);return Array.isArray(e)&&typeof e[0]==='number'&&(c==='set'||COLS.includes(c)&&(e[1]===null||typeof e[1]==='object'&&e[1].id===k.slice(i+1)))};
const newer=(a,b)=>!b||a[0]>b[0]||a[0]===b[0]&&JSON.stringify(a[1])>JSON.stringify(b[1]);
const stale=e=>e[1]===null&&e[0]<Date.now()-180*864e5&&e[0]>2;
// 自带内容：删掉的要一直记得，不能过半年又冒出来
const forget=(k,e)=>stale(e)&&!/\/0[rwc]\d/.test(k);
const seeds=()=>{const o={},p=n=>String(n+1).padStart(2,'0');SEED.recipes.forEach(([name,cat,mins,ing,steps],i)=>{const id='0r'+p(i);o['recipes/'+id]={id,name,cat,mins,ing,steps,note:'',photos:[]}});SEED.wishes.forEach(([name,cat],i)=>{const id='0w'+p(i);o['wishes/'+id]={id,name,cat,goal:'',saved:'',photos:[],done:false}});SEED.chores.forEach(([name,every],i)=>{const id='0c'+p(i);o['chores/'+id]={id,name,every,who:'ab',last:'2026-12-31'}});return o};
const seed=()=>{let n=0;const o=seeds();for(const k in o)if(!M[k]){M[k]=[1,o[k]];D.add(k);n++}return n};
// 农历都用 lunar.js 换算，和国务院公布的春节日期一致
const LM='正二三四五六七八九十冬腊',LD=['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
const LC={},lunar=d=>LC[d]||(LC[d]=(()=>{const[a,b,c]=d.split('-').map(Number),l=Solar.fromYmd(a,b,c||1).getLunar(),m=l.getMonth(),n=l.getDay();return{t:(m<0?'闰':'')+LM[Math.abs(m)-1]+'月'+LD[n-1],k:m<0?'':m+'-'+n,y:l.getYear(),m,n,l}})());
// 农历 ly 年里的这一天是公历哪天；那年这个月没有三十，就算廿九
const lunOn=(d,ly)=>Lunar.fromYmd(ly,d.lm,Math.min(d.ld,LunarMonth.fromYm(ly,d.lm).getDayCount())).getSolar().toYmd();
const lunSay=d=>'农历'+LM[d.lm-1]+'月'+LD[d.ld-1];
const fest=d=>[lunar(plus(d,1)).k==='1-1'?'除夕':'',LFEST[lunar(d).k],FEST[d.slice(5)]].filter(Boolean);
const state=()=>({off:'还没连上，内容先放在这台手机里。',ok:'已同步。两台手机会自动更新。',busy:'正在同步…',err:'连不上，内容先存在这台手机里，连上后会自动补上。'})[st];
const label=()=>({off:'开始同步',ok:'已同步',busy:(n=>n>2?`还在传 ${Math.ceil(n/2)} 张`:'同步中')((ls.get(PEND)||[]).length),err:'没连上'})[st];
const show=(s,w='')=>{st=s;why=w;const b=$('sync');if(b){b.className='sync '+s+((ls.get(PEND)||[]).length>2?' up':'');b.lastChild.textContent=label()}const y=$('why');if(y)y.textContent=w||state()};
class Stop extends Error{}
const bad=r=>new Stop(r.status===401?'钥匙过期了，要重新做一把。':r.status===404||r.status===403?(r.headers.get('x-ratelimit-remaining')==='0'?'同步太频繁，过一会儿会自动再试。':'这把钥匙打不开存数据的仓库，或者没有写入权限。'):'GitHub 暂时出错了（'+r.status+'），会自动再试。');
// 一下子传太多，GitHub 会让歇一会儿，这不是钥匙坏了
const badPut=async r=>{const w=+r.headers.get('retry-after')||0,t=[403,429].includes(r.status)?await r.text().catch(()=>''):'';if(w||r.status===429||/rate limit|abuse/i.test(t)){const e=new Stop('一次传得有点多，歇一会儿会自动接着传。');e.ms=Math.min(3600,w||90)*1000;return e}return bad(r)};
const wait=ms=>new Promise(f=>setTimeout(f,ms));
// 两个人都在棋盘前，几秒看一次；平时十五秒
const pace=()=>(view==='five'||playing?.fast)&&hereOn(other())?4000:15000;
let slow=0;const sync=async()=>{if(!C)return;if(busy){again=true;return}busy=true;again=false;clearTimeout(timer);if(st!=='ok'||(ls.get(PEND)||[]).length>2)show('busy');
try{for(let n=0;;n++){if(n>6)throw new Stop('两边同时在改，过一会儿会自动再试。');if(n)await wait(300+Math.random()*900);
// 1. 拿目录，只下载变过的文件
const r=await api('contents/data',{etag});let got=false,on=false;
if(r.status!==304){if(!r.ok&&r.status!==404)throw bad(r);const L=r.ok?await r.json():[],seen=new Set();
const in_=[];for(const f of L){const m=/^(core|live|fix\d|\d{4}-\d\d)\.json$/.exec(f.name);if(!m)continue;seen.add(m[1]);if(shas[m[1]]===f.sha)continue;
const b=await api('git/blobs/'+f.sha);if(!b.ok)throw bad(b);in_.push([m[1],f.sha,JSON.parse(unb64((await b.json()).content)).M||{}])}
// 先把变过的文件都拿全，再一口气并进去：中间停下来的话，别处一存就会把刚拿到的当成“删掉了”
for(const[m1,sha,d]of in_){for(const k in d){const e=d[k];if(!okKey(k,e)||forget(k,e))continue;
if(e[1]===null&&/^set\/face-/.test(k)&&M[k]?.[1]){if(e[0]>=M[k][0]){M[k]=[e[0]+1,M[k][1]];D.add(k)}continue}
if(newer(e,M[k])){M[k]=e;D.delete(k);if(k.startsWith('set/on-'))on=true;else got=true;if(m1.startsWith('fix'))D.add(k)}else if(newer(M[k],e)&&!m1.startsWith('fix'))D.add(k)}
for(const k in M)if(!(k in d)&&shard(k)===m1&&!forget(k,M[k]))D.add(k);
shas[m1]=sha}
for(const s in shas)if(!seen.has(s)){delete shas[s];for(const k in M)if(shard(k)===s)D.add(k)}
etag=r.headers.get('etag')}
const add=seed();if(got||add){S=unflat();undo=null;$('toast').hidden=true;redraw()}else if(on){S=unflat();seenPaint()}
// 2. 先传照片，再传文字，这样对方看到文字时照片已经在了
let clash=false,rest=false,sent=0;for(const k of ls.get(PEND)||[]){if(sent>=8){rest=true;break}const b=await get('p',k);if(b){if(sent++&&(ls.get(PEND)||[]).length>6)await wait(700);const p=await api('contents/'+photoPath(k),{body:{message:'照片',content:b64(new Uint8Array(b))}});if(p.status===409){clash=true;break}if(!p.ok&&p.status!==422)throw await badPut(p)}ls.set(PEND,(ls.get(PEND)||[]).filter(x=>x!==k));if((ls.get(PEND)||[]).length>1)show('busy')}
if(clash)continue;
for(const s of new Set([...D].map(shard))){const part={};for(const k in M)if(shard(k)===s&&!forget(k,M[k]))part[k]=M[k];
const p=await api('contents/data/'+s+'.json',{body:{message:'同步',content:b64(new TextEncoder().encode(JSON.stringify({v:1,M:part}))),...(shas[s]?{sha:shas[s]}:{})}});
if(p.status===409||p.status===422){clash=true;break}if(!p.ok)throw await badPut(p);
shas[s]=(await p.json()).content.sha;etag=undefined;for(const k of[...D])if(shard(k)===s&&(!M[k]||M[k]===part[k]||!part[k]))D.delete(k)}
await keep();if(clash){etag=undefined;continue}if(rest){again=true;break}if(!D.size&&!(ls.get(PEND)||[]).length)break}
slow=0;show((ls.get(PEND)||[]).length?'busy':'ok')}catch(e){slow=e.ms||0;show('err',e instanceof Stop?e.message:'')}
busy=false;timer=setTimeout(()=>document.hidden||sync(),slow||(again?500:st==='ok'?pace():30000))};
const soon=()=>{if(C&&!busy){clearTimeout(timer);timer=setTimeout(sync,view==='five'?300:2500)}else again=true};
// 钥匙放在网址 # 后面：不会发给网站服务器；“添加到主屏幕”时会一起带过去
const link=w=>location.origin+location.pathname+'#k='+C.k+'&w='+w;
const fromLink=t=>{const m=/#k=(\w{20,255})&w=([ab])/.exec(t);return m&&[m[1],m[2]]};
const connect=(k,w)=>{C={k,w};me=w;ls.set(CFG,C);shas={};etag=undefined;D=new Set(Object.keys(M));keep();try{history.replaceState(null,'',link(w))}catch(e){}return sync()};

// ---------- 导出：不压缩的 zip，电脑和手机都能直接打开 ----------
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0});
const crc=u=>{let c=-1;for(const b of u)c=CRC[(c^b)&255]^c>>>8;return(c^-1)>>>0};
const zip=files=>{const out=[],dir=[];let pos=0,size=0;for(const[name,u]of files){const nb=new TextEncoder().encode(name),c=crc(u),H=(sig,len)=>{const v=new DataView(new ArrayBuffer(len));v.setUint32(0,sig,true);return v},
l=H(0x04034b50,30);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,33,true);l.setUint32(14,c,true);l.setUint32(18,u.length,true);l.setUint32(22,u.length,true);l.setUint16(26,nb.length,true);
const e=H(0x02014b50,46);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(14,33,true);e.setUint32(16,c,true);e.setUint32(20,u.length,true);e.setUint32(24,u.length,true);e.setUint16(28,nb.length,true);e.setUint32(42,pos,true);
out.push(l,nb,u);dir.push(e,nb);pos+=30+nb.length+u.length;size+=46+nb.length}
const z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,size,true);z.setUint32(16,pos,true);return new Blob([...out,...dir,z],{type:'application/zip'})};
