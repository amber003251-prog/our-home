'use strict';
// ---------- 小房子：点哪个房间，就进哪个功能 ----------
// 先进房间，再看里面的功能；第一排是常用的，后面是偶尔用的
const ROOMS={attic:['阁楼',[['things','','东西在哪'],['care',0,'要买的']],[]],bedroom:['主卧',[['notes','','悄悄话'],['mood','','心情']],[]],bath:['卫生间',[],[]],guest:['客房',[],[]],study:['书房',[['spend','','花销'],['care',1,'家务']],[['care',2,'到期提醒'],['tags','','标签']]],living:['客厅',[['wishes','','一起做的事']],[]],kitchen:['厨房',[['eat',0,'菜谱'],['eat',1,'点餐']],[['fridge','','冰箱'],['eat',2,'吃过什么']]],hall:['玄关',[],[]],catroom:['',[['cat',3,'相册'],['cat',0,'每天的事']],[['cat',2,'体重和健康'],['cat',1,'猫粮猫砂']]]};
const rname=k=>k==='catroom'?h(N.p)+'的房间':ROOMS[k][0];
const pic=k=>`<div class="inroom"><img src="art/room-${k}.jpg" alt="" class="${k}" decoding="async"></div>`;
const newNote=()=>S.notes.some(n=>n.by!==me&&!n.read);
// 里面只有一件事的房间，点了直接到
const door=k=>{if(['bath','guest','living'].includes(k))return`data-v="${k}"`;const L=[...ROOMS[k][1],...ROOMS[k][2]];return L.length>1?`data-v="${k}"`:`data-v="${L[0][0]}" ${L[0][1]===''?'':`data-s="${L[0][1]}"`}`};
// 每间在大图里的位置：左、上、宽、高，都是百分比，和渲染时的相机一起定的，换图要一起换
const SPOT={attic:[34.7,6,30.6,14.9],bedroom:[6.8,22.2,56,18.7],bath:[64.7,22.2,28.2,18.7],study:[7.1,42.2,27.4,15.9],guest:[36.3,42.2,27.3,15.9],catroom:[65.5,42.2,27.1,15.9],living:[7.4,59.3,34.7,18.7],kitchen:[61.6,59.3,31,18.7],hall:[42.2,60.5,18.8,19.5]};
const room=k=>`<button class="rm ${k==='hall'?'fdoor':k}" style="left:${SPOT[k][0]}%;top:${SPOT[k][1]}%;width:${SPOT[k][2]}%;height:${SPOT[k][3]}%" data-a="go" ${k==='hall'?'data-v="hall" aria-label="我们家的门，进玄关"':door(k)}><b>${k==='hall'?'我们家':rname(k)}</b>${k==='bedroom'&&newNote()?'<i></i>':''}</button>`;
const feelNow=()=>{const m=felt(today(),me).filter(Boolean).at(-1);return m?.v?MOOD[m.v]||m.v:''};
const tileOf=([v,s,t])=>v==='mood'?`<button class="line k2" data-a="tap" data-v="mood">${ic('mood')}<b>${t}</b><small>${h(feelNow())}</small></button>`:go_(v,s,t,h(subOf(v,s)));
const subOf=(v,s)=>{const L=S.orders.filter(o=>!o.done&&o.d===today()),b=[...S.shop.filter(x=>!x.done).map(x=>x.name),...S.diary.filter(x=>!x.got&&tagsOf(x).includes('buy')).map(x=>x.text)],m=S.spend.filter(x=>x.d.startsWith(today().slice(0,7))).reduce((a,x)=>a+ +x.amt,0),k=v+s;return k==='eat1'?L.map(o=>o.name).join('、'):k==='care0'?b.slice(0,3).join('、'):k==='spend'?m?`这个月 ${money(m)} 元`:'':k==='notes'?newNote()?'有一张新的':'':''};
const inside=k=>()=>{const[,A_,B_]=ROOMS[k];return`${pic(k)}<div class="lines">${A_.map(tileOf).join('')}</div>${B_.length?`<div class="minor">${B_.map(([v,s,t])=>go_(v,s,t,'','ln2')).join('')}</div>`:''}`};
for(const k in ROOMS){P[k]=inside(k);TITLE[k]=ROOMS[k][0]}
// 玄关：出门进门顺手点一下的事，和日历里是同一份记录
P.hall=()=>{const t=today(),i=nowSlot(),m=felt(t,me)[i];return`${pic('hall')}
<h2 class="s">外面天气</h2><div class="opts">${WX.map(k=>opt('sky',k,k,m?.wx===k)).join('')}</div>
<h2 class="s">今天</h2><div class="works">${['a','b'].map(w=>`<div><span>${h(N[w])}</span><div class="toggle">${['上班','休'].map(v=>btn('work',v==='休'?'休息':v,`${D_({w,v:v==='休'?'休':'班'})} aria-pressed="${rest(t,w)===(v==='休')}"`,'')).join('')}</div></div>`).join('')}</div>
<div class="lines"><button class="line k5" style="grid-column:1/-1;min-height:92px" data-a="cfg">${ic('cfg')}<b>设置和备份</b></button></div><div class="row two2" style="margin-top:8px">${btn('looks','换草坪上的样子','','link')}${btn('fire','放烟花','','link')}${btn('plain',DRESS()?'关掉装扮':'打开装扮','','link')}</div>`};
// 一整张立体别墅图，按季节换；十二月到元旦多一棵圣诞树
const villa=()=>{const q=seasonOf(dressDay()),m=dressDay().slice(5);return q==='winter'&&DRESS()&&(m>='12-01'||m<='01-03')?'xmas':q};
const houseHtml=()=>`<div class="house"><img src="art/villa-${villa()}.webp" alt="" width="1170" height="1755" decoding="async">${Object.keys(SPOT).map(room).join('')}${lawn()}</div>`;
