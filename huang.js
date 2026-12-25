'use strict';
// ---------- 黄历：干支、节气、宜忌都来自 lunar.js（MIT 许可，见 lunar-LICENSE.txt），这里只管怎么摆 ----------
let hday='';
// 首页只挑日常的几样，丧葬一类的只在整页里按原样列出
const GRIM=/葬|殓|丧|坟|碑|破土|启钻|除服|成服|谢土|行刑|入土/;
const almanac=d=>{const l=lunar(d).l,none_=L=>L.filter(x=>x!=='无'),jq=l.getJieQi(),nx=l.getNextJieQi();return{l,lun:lunar(d).t,gz:`${l.getYearInGanZhi()}年 ${l.getMonthInGanZhi()}月 ${l.getDayInGanZhi()}日`,zoo:l.getYearShengXiao(),yi:none_(l.getDayYi()),ji:none_(l.getDayJi()),jq,next:[nx.getName(),nx.getSolar().toYmd()]}};
const few=(L,n)=>L.filter(x=>!GRIM.test(x)).slice(0,n);
const jqSay=(a,d)=>{if(a.jq)return'今天'.replace('今天',d===today()?'今天':'这天')+a.jq;const n=Math.round((pd(a.next[1])-pd(d))/864e5);return`${n===1?'明天':`再过${n>10?` ${n} `:cnn(n)}天`}${a.next[0]}`};
const words=L=>L.length?L.map(w=>`<span>${w}</span>`).join(''):'<span>没有特别的</span>';
// 宜、忌两边各几个字；整页时全部列出来
const yiji=(a,all)=>`<div class="yj"><div class="yi"><i>宜</i><p>${words(all?a.yi:few(a.yi,4))}</p></div><div class="ji"><i>忌</i><p>${words(all?a.ji:few(a.ji,4))}</p></div></div>`;
const almaTop=(d,a,T)=>`<div class="ht"><${T}>${+d.slice(8)}</${T}><div><b>${a.lun}</b><span>${d.slice(0,4)}年${+d.slice(5,7)}月 星期${wk(d)[1]}</span><span>${a.zoo}年 · ${jqSay(a,d)}</span></div>${d===today()?decoNow():''}</div>`;
// 首页只留一行，点开看整页
const almaCard=()=>{const d=today(),a=almanac(d),y=few(a.yi,2),j=few(a.ji,2),jq=a.jq||jqSay(a,d);return`<button class="alma1" data-a="almanac" aria-label="今天的黄历"><b>${a.lun}${decoNow()}</b>${y.length?`<span>宜 ${y.join(' ')}</span>`:`<span>${jq}</span>`}${j.length?`<span class="ji">忌 ${j.join(' ')}</span>`:''}</button>`};
// 在一起多少天，下面带一句下一个日子；半个月内的日子单独提一句
const comingDays=()=>{const t=today();return allDays().map(d=>[d,nextOf(d)]).filter(([d,n])=>n>=t&&(isYear(d)||d.date>=t)).sort((a,b)=>a[1]<b[1]?-1:1)};
const soonCard=()=>{const L=comingDays().filter(([,n])=>diff(n)<=14).slice(0,2);return L.length?`<button class="soon" data-a="go" data-v="days" data-s="0">${L.map(([d,n])=>{const k=diff(n);return`<span><em>${h(yearN(d,n))}</em><small>${k===0?'就是今天':k===1?'明天':`再过 ${k} 天`}</small></span>`}).join('')}</button>`:''};
const daysCard=()=>{const s=since(),x=comingDays().find(([,n])=>diff(n)>14);if(!s&&!x)return'';const nx=x?`<small>${md(x[1])}，${h(yearN(...x))}</small>`:'';
return`<button class="near" data-a="go" data-v="days" data-s="0">${s?`<span class="tog">${MET.test(s.name)?'在一起':h(s.name)}<br><b>${1-diff(s.date)}</b> 天</span>`:'<span class="tog">下一个日子</span>'}${nx}</button>`};
TITLE.huang='黄历';
P.huang=()=>{const d=hday||today(),a=almanac(d),l=a.l,row=(t,v)=>v?`<div><dt>${t}</dt><dd>${v}</dd></div>`:'',D=dates(d);
return`${stepper('hstep',d===today()?'今天':md(d),true)}<div class="alma full">${almaTop(d,a,'h2')}<div class="gz">${a.gz}</div>${[...D.map(x=>h(yearN(x,d))),...fest(d)].length?`<div class="fes">${[...D.map(x=>h(yearN(x,d))),...fest(d)].join('，')}</div>`:''}${yiji(a,true)}
<dl>${row('冲煞','冲'+l.getDayChongShengXiao()+'，煞'+l.getDaySha())}${row('财神',l.getDayPositionCaiDesc())}${row('喜神',l.getDayPositionXiDesc())}${row('福神',l.getDayPositionFuDesc())}${row('五行',l.getDayNaYin())}${row('值日',l.getZhiXing()+'日')}${row('彭祖百忌',l.getPengZuGan()+'<br>'+l.getPengZuZhi())}</dl></div>
<p class="dim" style="margin-top:14px">宜忌照传统历书排的，各家黄历会有点出入，看个乐就好。</p>${d===today()?'':btn('hnow','回到今天','','btn alt wide')}`};
Object.assign(A,{almanac(){hday=today();enter('huang')},hnow(){hday=today();render();$('room').scrollTop=0},hstep(b){const n=plus(hday||today(),+b.dataset.v);if(n<'1930-01-01'||n>'2099-12-31')return;hday=n;render();const e=document.querySelector('.alma.full');e.animate([{opacity:.2,transform:`translateX(${b.dataset.v*24}px)`},{opacity:1,transform:'none'}],{duration:DUR(),easing:EASE})}});
// ---------- 按农历过的日子 ----------
const lunNow=()=>{const l=lunar(today());return{ly:'',lm:String(Math.abs(l.m)),ld:l.n}};
const lunVal=v=>v.lm?{ly:v.noy?'':String(lunar(v.date).y),lm:(v.lp?'-':'')+v.lm,ld:v.ld}:lunNow();
const monOpts=(ly,on)=>{const lp=ly?LunarYear.fromYear(+ly).getLeapMonth():0;let s='';for(let i=1;i<=12;i++){s+=`<option value="${i}">${LM[i-1]}月</option>`;if(lp===i)s+=`<option value="-${i}">闰${LM[i-1]}月</option>`}return s.replace(`value="${on}"`,`value="${on}" selected`)};
const whenField=(v,l='日期',free)=>{const L=lunVal(v),lu=!!v.lm,y=+today().slice(0,4);return`<div id="f-date-box"><p class="lab">${l}${free?'（可不填）':''}</p><div class="toggle full" style="margin:6px 0 8px">${[['','公历'],['1','农历']].map(([k,t])=>`<button type="button" data-a="calkind" data-v="${k}" aria-pressed="${!!k===lu}">${t}</button>`).join('')}</div><input id="f-date" type="date" aria-label="日期" value="${h(v.lm?'':v.date??'')}" ${lu?'hidden':free?'':'required'}><div id="f-lun" class="row" ${lu?'':'hidden'}><select id="f-ly" aria-label="农历哪年"><option value="">不写年份</option>${Array.from({length:y+3-1930},(_,i)=>y+2-i).map(n=>`<option value="${n}" ${String(n)===L.ly?'selected':''}>${n}年</option>`).join('')}</select><select id="f-lm" aria-label="农历哪月">${monOpts(L.ly,L.lm)}</select><select id="f-ld" aria-label="农历哪天">${LD.map((t,i)=>`<option value="${i+1}" ${i+1===+L.ld?'selected':''}>${t}</option>`).join('')}</select></div></div>`};
// 返回要存的几项；不写年份的，日期先放最近过去的那一次，只用来排序
const whenVal=()=>{if($('f-lun').hidden)return{date:$('f-date').value,lm:undefined,ld:undefined,lp:undefined,noy:undefined};const ly=$('f-ly').value,m=+$('f-lm').value,ld=+$('f-ld').value,lm=Math.abs(m);
if(!ly){const x={lm,ld},y=lunar(today()).y,a=lunOn(x,y);return{lm,ld,lp:undefined,noy:1,date:a<=today()?a:lunOn(x,y-1),rep:'每年'}}
if(ld>LunarMonth.fromYm(+ly,m).getDayCount())return null;return{lm,ld,lp:m<0?1:undefined,noy:undefined,date:Lunar.fromYmd(+ly,m,ld).getSolar().toYmd()}};
A.calkind=b=>{const lu=!!b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('f-lun').hidden=!lu;$('f-date').hidden=lu;if(open?.col==='days')$('f-date').required=!lu};
document.addEventListener('change',e=>{if(e.target.id==='f-ly'){const v=$('f-lm').value;$('f-lm').innerHTML=monOpts(e.target.value,v);if(!$('f-lm').value)$('f-lm').value=String(Math.abs(v))}});
