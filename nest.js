'use strict';
// ---------- 客厅、书房和客房墙上的画，点开能一幅幅看：作者都去世一百年以上，已属公有领域 ----------
const ART=[['starry','星月夜','梵高，1889 年','在圣雷米疗养院时画的。窗外的夜空被他画得转了起来，山下的小镇安安静静。原作在纽约现代艺术博物馆。'],
['lilies','睡莲','莫奈，晚年作品','莫奈晚年一直在画自家花园的池塘，同一池睡莲画了两百多幅，每一幅光线都不一样。'],
['pearl','戴珍珠耳环的少女','维米尔，约 1665 年','她像是刚听见有人叫自己，回过头来。没人知道她是谁。原作在荷兰海牙的莫瑞泰斯皇家美术馆。'],
['wave','神奈川冲浪里','葛饰北斋，约 1831 年','“富岳三十六景”里的一幅木版画。大浪底下，远处小小的那座是富士山。'],
['apples','一篮苹果','塞尚，约 1893 年','桌子歪、瓶子斜，苹果却稳稳当当。塞尚说过，要用一个苹果震惊巴黎。原作在芝加哥艺术博物馆。'],
['swing','秋千','弗拉戈纳尔，约 1767 年','粉色裙子荡到高处，一只鞋飞了出去。原作在伦敦的华莱士收藏馆。'],
['ermine','抱银鼠的女子','达·芬奇，约 1490 年','画里是米兰的切奇莉亚·加莱拉尼。达·芬奇存世的女子肖像只有寥寥几幅。原作在波兰克拉科夫。'],
['arnolfini','阿尔诺芬尼夫妇像','扬·凡·艾克，1434 年','两个人手牵着手。墙上的圆镜子里，还藏着两位来客。原作在伦敦国家美术馆。'],
['cafe','夜间咖啡馆','梵高，1888 年','阿尔勒一家通宵开着的咖啡馆，灯光一圈一圈地晃。原作在耶鲁大学美术馆。'],
['gypsy','沉睡的吉普赛人','亨利·卢梭，1897 年','月光下，狮子凑过来闻了闻，没有打扰她。原作在纽约现代艺术博物馆。'],
['vest','穿红背心的男孩','塞尚，约 1889 年','男孩托着头发呆，手臂被画得特别长。原作在苏黎世，属于布尔勒收藏。'],
['mona','蒙娜丽莎','达·芬奇，约 1503 年开始画','那个说不清的微笑，他改了很多年。原作在巴黎卢浮宫。']];
let artN=0,tipN=0;
const artNow=()=>ART[(dayNo(today())+artN)%ART.length];
P.living=()=>`${pic('living')}${btn('art',`墙上是《${artNow()[1]}》`,'','link')}<div class="lines one">${go_('wishes','','一起做的事','')}</div>${sportBox()}`;
Object.assign(A,{artnext(){artN++;A.art()},
art(){const[k,n,by,t]=artNow();open=null;dlg(`<div class="view"><div class="big1"><img src="art/${k}.jpg" alt="${n}"></div><h2 id="dt">${n}</h2><p class="dim">${by}</p><p style="text-align:left">${t}</p>${btn('artnext','换一幅','','link')}</div>`)}});

// ---------- 书房的小书架 ----------
// [书名, 年份, 说的是什么, 改编, 书脊颜色, 高度]
const BOOKS=[['塔铺','1987','一群复读生挤在乡镇中学里准备高考，有苦也有情。','','#7c9a6b',74],
['一地鸡毛','1991','小公务员小林的日子：豆腐馊了，孩子入托，单位里的人情。','1995 年拍成电视剧，冯小刚导演，陈道明主演','#c9803c',80],
['故乡天下黄花','1991','一个村子几十年里争来争去，几代人都卷在里面。','','#b9973a',92],
['温故一九四二','1993','回头去看 1942 年河南的那场大饥荒。','2012 年拍成电影《一九四二》，冯小刚导演','#5b5f6b',90],
['故乡面和花朵','1998','四卷本，是他最长的一部小说。','','#a4566a',96],
['手机','2003','主持人严守一，日子栽在了一部手机上。','2003 年拍成同名电影，冯小刚导演，葛优主演','#3f7f97',76],
['我叫刘跃进','2007','工地上的厨子丢了一个包，又捡到一个包，惹出一连串事。','2008 年拍成同名电影','#8a6f55',88],
['一句顶一万句','2009','杨百顺离开延津，牛爱国回到延津，都在找一个说得上话的人。获第八届茅盾文学奖。','2016 年拍成同名电影，刘雨霖导演','#a8382f',98],
['我不是潘金莲','2012','李雪莲为了纠正一句话，告状告了很多年。','2016 年拍成同名电影，冯小刚导演，范冰冰主演','#40705b',92],
['吃瓜时代的儿女们','2017','几个互不相识的人，被一件件热闹事连到了一起。','','#c96a4a',100],
['一日三秋','2021','花二娘到人的梦里要笑话听，延津人都得会讲两个。','','#6b5a93',84],
['咸的玩笑','2025','老师杜太白接连遇上变故，先去主持红白事，又到街头摆摊。','','#2f6c86',82]];
const LINES=[['日子是过以后，不是过从前。','一句顶一万句'],['世上的人遍地都是，说得着的人千里难寻。','一句顶一万句'],['世上有许多玩笑，注定要流着泪开完。','咸的玩笑']];
const baseStudy=P.study;
P.study=()=>{const[q,b]=LINES[dayNo(today())%LINES.length];const shelf=`<div class="shelf"><div class="spines">${BOOKS.map(([n,,,,c,z],i)=>`<button data-a="book" data-v="${i}" style="--c:${c};height:${z}%" aria-label="${n}"><span>${[...n].map(x=>`<i>${x}</i>`).join('')}</span></button>`).join('')}</div></div><div class="slip"><p>${q}</p><small>刘震云《${b}》</small></div>`;return baseStudy().replace('<div class="lines">',shelf+'<div class="lines">')};
A.book=b=>{const[n,y,t,f]=BOOKS[+b.dataset.v];open=null;dlg(`<div class="pad"><h2 id="dt">《${n}》</h2><p class="dim">刘震云，${y} 年</p><p>${t}</p>${f?`<p>${f}。</p>`:''}</div>`)};

// ---------- 厨房的冰箱：打开就看到里面有什么，快过期的排前面；和“东西在哪”是同一份 ----------
const FOOD=[['🍰',/蛋糕|蛋挞|甜点/],['🥚',/蛋/],['🥣',/酸奶/],['🥛',/奶(?!酪)/],['🧀',/奶酪|芝士/],['🍎',/水果|苹果/],['🍌',/香蕉/],['🍊',/橙|橘|柑|柚/],['🍓',/草莓/],['🍇',/葡萄|提子/],['🍉',/[西甜香哈密]瓜/],['🍋',/柠檬/],['🍑',/桃/],['🍐',/梨/],['🍍',/菠萝|凤梨/],['🍒',/樱桃|车厘子/],['🍅',/番茄|西红柿/],['🥒',/瓜/],['🥕',/萝卜/],['🥔',/土豆|红薯/],['🌽',/玉米/],['🍄',/菇/],['🍆',/茄/],['🥦',/花菜|西兰花/],['🍲',/剩|汤/],['🥬',/菜|葱|韭|芹|笋|豆角/],['🥟',/饺|馄饨|包子|汤圆/],['🦐',/虾/],['🦀',/蟹/],['🐟',/鱼/],['🍗',/鸡|鸭/],['🌭',/香肠|火腿|培根/],['🥩',/肉|排骨|牛|羊|猪/],['🍦',/雪糕|冰淇淋|冰棍/],['🍺',/啤酒/],['🥤',/可乐|汽水|饮料|果汁/],['🍞',/面包|吐司/],['🍚',/米饭/],['🥫',/酱|罐头/]];
const foodE=n=>FOOD.find(f=>f[1].test(n))?.[0]||'',cold=x=>!x.place||/冰|冷|冻/.test(x.place),foods=()=>S.things.filter(x=>x.cat==='食品').sort((a,b)=>(a.exp||'9')<(b.exp||'9')?-1:1);
const foodPic=x=>pics(x)[0]?img(pics(x)[0],1):foodE(x.name)||`<em>${h([...x.name][0]||'')}</em>`,expS=e=>{const n=diff(e);return n<0?'过期了':n===0?'今天到期':n===1?'明天到期':n<31?`还有 ${n} 天`:''};
const shelf_=(L,k,min)=>{const n=Math.max(min,Math.ceil(L.length/4))*4;return`<div class="frs ${k}">${Array.from({length:n},(_,i)=>{const x=L[i];return x?`<button data-a="food" data-id="${h(x.id)}"><i>${foodPic(x)}</i><b>${h(x.name)}</b>${x.exp&&expS(x.exp)?`<small class="${diff(x.exp)<=3?'hot':''}">${expS(x.exp)}</small>`:''}</button>`:'<span></span>'}).join('')}</div>`};
TITLE.fridge='冰箱';IC.fridge='<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M6 10h12M9 6v2M9 13v3"/>';
P.fridge=()=>{const L=foods(),I=L.filter(cold),fz=x=>/冻/.test(x.place||''),O=L.filter(x=>!cold(x)),have=new Set(I.map(x=>x.name)),C_=[...new Set([...S.shop.filter(x=>x.done&&foodE(x.name)&&!/猫|洗|纸/.test(x.name)).slice(0,5).map(x=>x.name),'鸡蛋','牛奶','酸奶','水果','青菜','肉','剩菜','饮料'])].filter(n=>!have.has(n)).slice(0,9);
return`<section class="fr">${shelf_(I.filter(x=>!fz(x)),'',2)}${I.some(fz)?'<p>冷冻</p>'+shelf_(I.filter(fz),'fz',1):''}</section>
<h2 class="s">放进去</h2><div class="opts">${C_.map(n=>`<button class="chip" data-a="foodin" data-v="${h(n)}">${foodE(n)} ${h(n)}</button>`).join('')}<button class="chip" data-a="fridgeadd">别的</button></div>
${stuck()}${O.length?`<h2 class="s">没放冰箱的</h2>${ul(O.map(x=>li('things',x,'',h(x.place),thumb(x)+(x.exp?tag(diff(x.exp),3):''))))}`:''}`};
const foodDlg=x=>dlg(`<div class="pad"><h2 id="dt">${foodE(x.name)} ${h(x.name)}</h2><p class="dim">${x.d?agoS(x.d)+'放进去的':''}${x.exp?`${x.d?'，':''}${md(x.exp)}到期`:''}</p><p class="lab">还能放多久</p><div class="opts">${[['3 天',3],['一周',7],['两周',14],['一个月',30]].map(([t,n])=>`<button class="chip ${x.exp===plus(today(),n)?'on':''}" data-a="foodexp" data-id="${h(x.id)}" data-v="${n}">${t}</button>`).join('')}</div><div class="row">${btn('foodout','吃完了',D_({id:x.id}),'btn')}${btn('foodout','吃完再买',D_({id:x.id,v:1}),'btn alt')}</div>${btn('sheetany','改一改',D_({c:'things',id:x.id}),'link')}</div>`);
Object.assign(A,{fridgeadd(){sheet('things',null,{cat:'食品',place:'冰箱'})},
foodin(b){const n=b.dataset.v;act('放进去了',()=>S.things.unshift({id:uid(),done:false,by:me,d:today(),t:clock(),name:n,place:'冰箱',cat:'食品',exp:'',photos:[]}))},
food(b){const x=one('things',b.dataset.id);if(x){open=null;foodDlg(x)}},
foodexp(b){const x=one('things',b.dataset.id);act2('记下啦',()=>x.exp=plus(today(),+b.dataset.v))},
foodout(b){const x=one('things',b.dataset.id),again=b.dataset.v;act2(again?'放进“要买的”了':x.name+'吃完了',()=>{S.things=S.things.filter(y=>y!==x);if(again)toShop([x.name])})}});

// ---------- 客厅里的健身：点一下就记好，没有目标，也不数天数 ----------
const SPORT=['走路','跑步','瑜伽','力量','骑车','游泳','跳操','打球','拉伸','爬山'];
const sportSay=x=>x.k+(+x.min>0?`，${x.min} 分钟`:'');
Object.assign(F,{sport:['运动',[['k','做了什么'],WHO,DAY,['min','多少分钟','','number',1],['say','写一句','','text',1]]]});
Object.assign(ADD,{sport:'哪天动的？'});TITLE.sportlog='健身记录';
let spId='';
const sportBox=()=>{const t=today(),old=S.sport.filter(x=>x.d<t),K=byUse([...new Set([...SPORT,...S.sport.map(x=>x.k)])],old.slice(0,200).map(x=>x.k)).slice(0,16),mine=S.sport.filter(x=>x.d===t&&(x.who===me||x.who==='ab')),x=mine.find(y=>y.id===spId)||mine[0],R=byD(S.sport.filter(y=>y!==x&&y.d<=t)).slice(0,4);
return`<section class="box k3"><h2>健身</h2><div class="opts">${K.map(k=>{const y=mine.find(z=>z.k===k);return`<button class="chip ${y?'on':''}" data-a="${y?'sportsee':'sport'}" data-v="${h(y?y.id:k)}" aria-pressed="${!!y}">${h(k)}</button>`}).join('')}<button class="chip" data-a="sportnew">＋ 别的</button></div>
${x?`<div class="spx"><p class="said">今天${h(sportSay(x))}${x.who==='ab'?'，两个人一起':''}</p>${x.say?`<p>${h(x.say)}</p>`:''}<div class="opts">${[20,30,45,60].map(n=>`<button class="chip ${+x.min===n?'on':''}" data-a="sportmin" data-id="${h(x.id)}" data-v="${n}" aria-pressed="${+x.min===n}">${n} 分钟</button>`).join('')}<button class="chip ${x.who==='ab'?'on':''}" data-a="sportab" data-id="${h(x.id)}" aria-pressed="${x.who==='ab'}">和${h(N[other()])}一起</button></div><div class="row two2">${btn('edit',x.say?'改一改':'写一句',D_({c:'sport',id:x.id}),'link')}${btn('sportoff','点错了，取消',D_({id:x.id}),'link')}</div></div>`:''}
${R.map(y=>`<p><b>${h(nm(y.who))}</b>${agoS(y.d)}${h(sportSay(y))}</p>`).join('')}<div class="row two2">${btn('late','前几天的，补上','data-c="sport"','link')}${S.sport.length?btn('go','以前的','data-v="sportlog"','link'):''}</div></section>`};
P.sportlog=()=>`${ul(byD(S.sport).slice(0,more).map(x=>li('sport',x,'',h([nm(x.who),x.say].filter(Boolean).join('，')),`<span class="tag">${dayS(x.d)}</span>`,sportSay(x))))}${older(S.sport.length)}${btn('late','补上一次',D_({c:'sport'}),'btn alt wide')}`;
const sportNow=k=>act('记下啦',()=>{S.sport.unshift({id:uid(),by:me,who:me,k,d:today(),t:clock(),min:'',say:''});spId=S.sport[0].id});
document.addEventListener('submit',e=>{if(e.target.id!=='spf')return;e.preventDefault();e.stopImmediatePropagation();const k=$('spn').value.trim();if(!k)return;close();sportNow(k)},true);
Object.assign(A,{sport(b){sportNow(b.dataset.v)},sportoff(b){act('取消了',()=>S.sport=S.sport.filter(x=>x.id!==b.dataset.id))},sportsee(b){spId=b.dataset.v;render()},
sportnew(){dlg(`<form id="spf"><h2 id="dt">做了什么？</h2><input id="spn" maxlength="10" required autocomplete="off" aria-label="做了什么" placeholder="比如 跳绳"><button class="btn">记下</button></form>`);$('spn').focus({preventScroll:true})},
sportmin(b){const x=one('sport',b.dataset.id),n=+b.dataset.v;act('记下啦',()=>x.min=+x.min===n?'':n)},
sportab(b){const x=one('sport',b.dataset.id);act('记下啦',()=>x.who=x.who==='ab'?me:'ab')}});

// ---------- 生活小妙招：厨房和猫的房间各有一些，一次一条，只写有把握的 ----------
const TIPS={kitchen:['剩菜别在外面放超过两个小时，凉一凉就收进冰箱。','切生肉和切熟食的砧板、刀分开用。','冻肉提前一晚放到冷藏室慢慢化，比放在台面上放心。','洋葱先在冰箱里放半小时再切，没那么辣眼睛。','砧板洗完立起来晾干，不容易发霉。','炒菜油锅起火，先关火，再盖上锅盖，千万别泼水。'],
catroom:['洋葱、大葱、大蒜、韭菜，生的熟的都不能给猫吃。','巧克力、葡萄、葡萄干对猫有毒，收好别放桌上。','家里别摆百合，花、叶子、花粉和瓶里的水都会让猫中毒。','很多成年猫喝牛奶会拉肚子，喝清水就好。','给狗用的驱虫药别给猫用，有的成分对猫有毒。','猫砂盆的数量，按猫的只数再加一个最好。','水碗离猫粮和猫砂盆远一点，猫更愿意喝水。']};
const tipHtml=k=>{const L=TIPS[k];return`<button class="tipc" data-a="tipnext"><i>💡</i><span>${L[(dayNo(today())+tipN)%L.length]}</span></button>`};
for(const k in TIPS){const f=P[k];P[k]=()=>f()+tipHtml(k)}
A.tipnext=()=>{tipN++;render();document.querySelector('.tipc').animate([{opacity:.2},{opacity:1}],{duration:DUR(),easing:EASE})};
