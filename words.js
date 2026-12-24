'use strict';
// 听懂一句话：全在手机里判断，不联网。认不准就先当随手记，绝不丢。
const CNU={零:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},UNIT={十:10,百:100,千:1000,万:10000};
const cnNum=s=>{let all=0,n=0,last=1;for(const c of s){if(c in CNU)n=CNU[c];else{const u=UNIT[c];if(u===10000){all=(all+n)*u;last=u}else{all+=(n||1)*u;last=u}n=0}}return all+(n&&last>=100&&!/零/.test(s)?n*last/10:n)};
const CNS='[零一二两三四五六七八九十百千万]';
const PAY=/买|花了|花销|付|打车|房租|水电|电费|水费|燃气|外卖|加油|充值|车费|话费|停车|门票|挂号|理发|快递|物业|红包/;
const SORT=[[/菜|超市|水果|肉|鸡蛋|牛奶/,'买菜'],[/打车|车费|地铁|公交|加油|停车|高铁|机票/,'交通'],[/房租|房贷|水电|电费|水费|燃气|物业|话费|网费/,'房子'],[/外卖|饭|餐|奶茶|咖啡|火锅|烧烤|面|吃|喝/,'吃饭'],[/衣|裤|鞋|裙|包包/,'衣服'],[/电影|门票|游戏|唱歌/,'娱乐'],[/红包|份子|礼物/,'人情'],[/药|挂号|医院|看病/,'医疗'],[/纸巾|洗衣|牙膏|洗发|理发|快递|垃圾袋/,'日用']];
const FEEL=[[/不(太)?(开心|高兴|舒服)|难过|伤心|想哭|委屈|低落|郁闷|焦虑|压力|担心/,'难过'],[/生气|气死|好烦|很烦|有点烦|烦死|火大/,'生气'],[/不累|轻松|放松|惬意|平静|安心/,'平静'],[/累|好困|很困|疲惫|没劲/,'累了'],[/幸福|想你|爱你|感动/,'幸福'],[/开心|高兴|激动|快乐|哈哈|太好了/,'开心']];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),petName=()=>new RegExp('猫咪|猫猫|小猫|毛孩子|咪咪|'+esc(N.p)),aboutPet=t=>petName().test(t)||/猫/.test(t);
const CATDOES=/罐罐|罐头|猫条|冻干|尿|便便|粑粑|拉屎|拉肚子/;
const plain=t=>t.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(new RegExp(CNS+'+(?=\\s*(元|块|公斤|斤|个|罐|次|kg))','gi'),m=>cnNum(m)).replace(new RegExp('(花了?|付了?)('+CNS+'{2,})','g'),(m,a,b)=>a+cnNum(b)).replace(new RegExp('^(.*?)([一二两三四五六七八九]'+CNS+'+)$'),(m,a,b)=>/[十百千万]/.test(b)&&!/公斤|斤|点|号/.test(a)&&(PAY.test(a)||sortOf(a))?a+cnNum(b):m);
const sortOf=t=>SORT.find(x=>x[0].test(t))?.[1]||'';
const moneyIn=t=>{const m=/(\d+(?:\.\d+)?)\s*(元|块|rmb)/i.exec(t)||/[¥￥]\s*(\d+(?:\.\d+)?)/.exec(t);if(m)return+m[1];const a=[...t.matchAll(/(\d+(?:\.\d+)?)(?!\d|\.\d)\s*(个|只|次|点|分钟|分|小时|天|斤|公斤|kg|岁|号|月|年|罐|袋|瓶|包|盒|碗|:|：|%)?/gi)].filter(x=>!x[2]);return a.length?+a.at(-1)[1]:null};
const kgIn=t=>{const m=/(\d+(?:\.\d+)?)\s*(公斤|千克|kg|斤)/i.exec(t);return m?+(m[2]==='斤'?m[1]/2:+m[1]).toFixed(2):null};
const tidy=t=>t.replace(/^(我们|我|今天|昨天|昨晚|前天|刚刚|刚才|刚)+/,'').replace(/[，。,.!！\s]+$/,'').trim();
const goods=t=>tidy(t).replace(/^(家里的|家里|记得|该|要|想|得|去|再)+/,'').replace(/^买(点|些|一点|一些|个|瓶|袋|包)?/,'').replace(/(快|都|已经|又)*(没有了|没了|没|用完了|用完|不够了|吃完了|吃完)了?$/,'').replace(/^缺了?/,'').split(/[、和]/).map(x=>x.trim()).filter(Boolean);
// 判断是哪一类；认不准时带一句追问
const guess=raw=>{const t=plain(raw.trim()),kg=kgIn(t),pay=PAY.test(t),pet=aboutPet(t),n=moneyIn(t),of=sortOf(t);
if(!pay&&kg!==null){if(pet)return{k:'cat'};if(/体重|^我/.test(t))return{k:'body'};if(kg>1&&kg<15&&/^[\d.\s]+(公斤|千克|kg|斤)$/i.test(t))return{k:'note',q:`这是${N.p}的体重吗？`,to:['cat','body']}}
if(/体重\s*\d/.test(t))return{k:pet?'cat':'body'};
if(n===null&&/(没了|没有了|快没|用完|不够了|要买|想买|记得买|该买|^缺)/.test(t)&&!/没了(力气|信心|心情)/.test(t))return{k:'buy'};
if(n!==null&&(pay||/\d\s*(元|块)|[¥￥]/.test(t)||of&&!pet&&!CATDOES.test(t)&&/^\D+\d+(\.\d+)?$/.test(t)))return{k:'spend'};
if(pet||CATDOES.test(t))return{k:'cat'};
if(/^\d+(\.\d+)?$/.test(t))return{k:'note',q:'这是花出去的钱吗？',to:n<15?['spend','cat']:['spend','body']};
if(/生日|纪念日|节快乐|新年快乐/.test(t))return{k:'note'};
if(/想吃|吃了|喝了|(早饭|早餐|午饭|午餐|晚饭|晚餐|夜宵).{2,}|做了.*(菜|饭|汤|面|鱼|肉)/.test(t)&&!/吃了(药|亏|饭$)|吃完药/.test(t))return{k:'food'};
if(FEEL.some(f=>f[0].test(t)))return{k:'mood'};
if(n!==null&&t.length<9&&!/体重|\d\s*(点|号|月|岁)/.test(t))return{k:'note',q:'这是花出去的钱吗？',to:['spend','food']};
return t.length>=7?{k:'note'}:{k:'note',q:'先记成随手记了。要换个地方吗？',to:['mood','food','buy']}};
const dayOf=t=>/前天/.test(t)?-2:/昨天|昨晚/.test(t)?-1:0;
const mealOf=t=>/早饭|早餐|早上/.test(t)?'早饭':/午饭|午餐|中午/.test(t)?'午饭':/晚饭|晚餐|晚上|昨晚/.test(t)?'晚饭':/夜宵|点心|下午茶/.test(t)?'点心夜宵':'';
// 写成一条正式记录：[放在哪, 内容]，放不进去就返回 null
const turn=(k,raw)=>{const s=raw.trim(),t=plain(s),d=plus(today(),dayOf(s)),n=moneyIn(t);
if(k==='note')return['diary',{d,text:s,photos:[]}];
if(k==='spend'){if(!(n>0)||n>99999999)return null;const w=tidy(new RegExp('\\d\\s*(元|块|rmb)|[¥￥]\\s*\\d','i').test(t)?t.replace(/[¥￥]\s*\d+(\.\d+)?|\d+(\.\d+)?\s*(元|块|rmb)(钱)?/i,''):t.replace(/^(.*?)\d+(\.\d+)?(?!.*\d)/,'$1')).replace(/一共|总共|花了|花|付了|付|用了/g,'').replace(/^买了/,'买').trim(),cat=aboutPet(t)?'猫咪':sortOf(w||t)||'其他';return['spend',{d,amt:+n.toFixed(2),cat,who:me,note:w===cat?'':w}]}
if(k==='body'){const g=kgIn(t)??n;return g>20&&g<300?['weight',{d,who:me,kg:g}]:null}
if(k==='cat'){const g=kgIn(t)??(/^\d+(\.\d+)?$/.test(t)||/体重\s*\d/.test(t)?n:null);if(g!==null&&!CATDOES.test(t))return g>.2&&g<25?['weight',{d,who:'c',kg:g}]:null;
if(/没|不|别/.test(t.replace(/不舒服|没精神|特别|不错/g,'')))return null;const c=+(/(\d+)\s*(个|罐|次)/.exec(t)||[])[1]||1,kind=/罐/.test(t)?'罐罐':/尿/.test(t)?'撒尿':/便便|粑粑|拉屎|拉肚子/.test(t)?'便便':/吃药/.test(t)?'吃药':/吐/.test(t)?'呕吐':/猫粮/.test(t)&&/吃|喂/.test(t)?'猫粮':/零食|猫条|冻干/.test(t)?'零食':/喝水|喝了/.test(t)?'喝水':'';
if(kind){const more=tidy(t).replace(petName(),'').replace(/\d+\s*(个|罐|次)|今天|昨天|吃了|喂了|吃|喂|罐罐|罐头|尿尿|撒尿|尿|便便|粑粑|拉屎|吃药|吐|猫粮|零食|喝水|喝了|又|了|一下|的|小猫|猫/g,'').trim();return['catlog',{d,kind,note:more.length>1?s:'',...(c>1&&c<20?{n:c}:{})}]}
const m=[[/粘人|黏人/,'粘人'],[/困|睡/,'犯困'],[/生气|炸毛/,'生气'],[/不舒服|没精神/,'不舒服'],[/开心|高兴/,'开心'],[/安静|乖/,'平静']].find(x=>x[0].test(t));return m&&d===today()?['catmood',{d,v:m[1]}]:null}
if(k==='mood'){const f=FEEL.find(f=>f[0].test(t)),w=tidy(s);return['mood',{d,v:f?f[1]:'',say:!f||w.length>5?w:'',i:/昨晚|晚上/.test(s)?2:/早上/.test(s)?0:/中午|下午/.test(s)?1:d===today()?nowSlot():2}]}
if(k==='food'){const want=/想吃/.test(t),name=tidy(s).replace(/^(早饭|早餐|早上|午饭|午餐|中午|晚饭|晚餐|晚上|夜宵|下午茶|一起|我们)+/,'').replace(/^(想吃|吃了|喝了|吃的|吃|喝)/,'').trim()||s;return['orders',{d,name:name.slice(0,40),done:!want,meal:mealOf(s)||(want?(new Date().getHours()<12?'午饭':'晚饭'):mealNow()),note:'',photos:[]}]}
if(k==='buy'){const L=goods(s);return L.length?['shop',{names:L.map(x=>x.slice(0,40))}]:null}
return null};
// 一句话里说了几件事，就拆开记
const hear=raw=>{const s=raw.trim(),P_=s.split(/[，,。；;\n]+/).map(p=>p.trim()).filter(Boolean),d0=/^(昨天|昨晚|前天)/.exec(s)?.[1]||'';if(P_.length>1){const G=P_.map((p,i)=>{const q=i&&d0&&!dayOf(p)?d0+p:p,g=guess(q);return[g,g.k==='note'?null:turn(g.k,q)]});if(G.every(x=>x[1])&&new Set(G.map(x=>x[0].k+x[1][0])).size>1)return{L:G.map(x=>x[1])}}
const g=guess(s),r=turn(g.k,s);return r?{L:[r],k:g.k,q:g.q,to:g.to}:{L:[turn('note',s)],k:'note'}};
