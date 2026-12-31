'use strict';
// ---------- 烟花、彩带、花瓣、爱心雨、金粉、气球：直接放在当前这一页上 ----------
// 底下是浅色的页面，颜色要浓一点才看得清
const FC=[['#ff7a00','#ff9f00'],['#ff2f6d','#ff8a00'],['#1c93ff','#8a5cff'],['#9a4dff','#ff5fb8'],['#0db586','#ff9d00'],['#ff5426','#ff9d00'],['#f21d5c','#ff8a3d']];
const KFX=[['🎆','放了烟花'],['🎉','撒了彩带'],['🌸','撒了花瓣'],['💗','下了一场爱心雨'],['✨','撒了金粉'],['🎈','放了气球'],['💰','撒了钱']];
// 光点先画好存着，放的时候直接贴，老手机也跟得上
const glowC={},glowOf=(c,star)=>glowC[c+(star||'')]||(glowC[c+(star||'')]=(()=>{const e=document.createElement('canvas'),n=64,g=e.getContext('2d');e.width=e.height=n;const r=g.createRadialGradient(32,32,0,32,32,32);
if(star){r.addColorStop(0,'#fff');r.addColorStop(.06,hexOf(c,1.2));r.addColorStop(.12,c);r.addColorStop(.4,c+'44');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,n,n);g.globalCompositeOperation='lighter';const v=g.createRadialGradient(32,32,0,32,32,31);v.addColorStop(0,hexOf(c,1.3));v.addColorStop(.25,c);v.addColorStop(1,c);g.fillStyle=v;g.beginPath();for(let i=0;i<8;i++){const a=i/8*6.2832,q=i%2?2.1:31;g.lineTo(32+Math.cos(a)*q,32+Math.sin(a)*q)}g.fill()}
else{r.addColorStop(0,hexOf(c,1.45));r.addColorStop(.12,hexOf(c,1.15));r.addColorStop(.3,c);r.addColorStop(.5,c+'50');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,n,n)}return e})());
// 有样子的花：每个点是 [横, 竖, 用第几种颜色]，大小都在一个圆里
const seg=(L,n,c=0)=>{const D=L.slice(1).map((p,i)=>Math.hypot(p[0]-L[i][0],p[1]-L[i][1])),S=D.reduce((a,b)=>a+b,0),O=[];for(let j=0;j<n;j++){let d=j/n*S,i=0;while(i<D.length-1&&d>D[i])d-=D[i++];const q=d/D[i];O.push([L[i][0]+(L[i+1][0]-L[i][0])*q,L[i][1]+(L[i+1][1]-L[i][1])*q,c])}return O},
arc=(X,Y,rx,ry,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[X+Math.cos(t)*rx,Y+Math.sin(t)*ry]}),
FORM={
heart:n=>seg(Array.from({length:81},(_,i)=>{const a=i/80*6.2832;return[Math.sin(a)**3*.94,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17]}),n),
spiral:n=>Array.from({length:n},(_,j)=>{const m=j%3,q=(Math.floor(j/3)+.5)/(n/3),r=.1+.9*q,a=m*2.0944+q*4.4;return[Math.cos(a)*r,Math.sin(a)*r,m===1?1:0]}),
star:n=>[...seg(Array.from({length:11},(_,i)=>{const a=-1.5708+i*.62832,r=i%2?.42:1;return[Math.cos(a)*r,Math.sin(a)*r]}),Math.round(n*.72)),...seg(Array.from({length:11},(_,i)=>{const a=-1.5708+i*.62832,r=i%2?.2:.48;return[Math.cos(a)*r,Math.sin(a)*r]}),Math.round(n*.28),1)],
saturn:n=>{const c=Math.cos(-.38),s=Math.sin(-.38);return[...Array.from({length:Math.round(n*.5)},(_,j,m=Math.round(n*.5))=>{const r=Math.sqrt((j+.5)/m)*.5,a=j*2.39996;return[Math.cos(a)*r,Math.sin(a)*r,0]}),...seg(arc(0,0,1,.27,0,6.2832,60),Math.round(n*.5),1).map(([x,y,k])=>[x*c-y*s,x*s+y*c,k])]},
flower:n=>[...seg(Array.from({length:121},(_,i)=>{const a=i/120*6.2832,r=.46+.54*Math.abs(Math.cos(2.5*a+.785));return[Math.cos(a)*r,Math.sin(a)*r]}),Math.round(n*.8)),...seg(arc(0,0,.2,.2,0,6.2832,20),Math.round(n*.2),1)],
butterfly:n=>{const L=[];for(let i=0;i<=240;i++){const t=i/240*6.2832,r=Math.exp(Math.sin(t))-2*Math.cos(4*t)+Math.sin((2*t-Math.PI)/24)**5;L.push([Math.cos(t)*r/3.3,-Math.sin(t)*r/3.3+.12])}return seg(L,n).map((p,j)=>[p[0],p[1],j%4===0?1:0])},
cat:n=>{const f=q=>Math.round(n*q);return[...seg([...arc(0,.12,.86,.76,-.62,3.76,40),[-.8,-.95],[-.3,-.62],...arc(0,.12,.86,.76,-1.85,-1.29,6),[.3,-.62],[.8,-.95],[.7,-.32]],f(.62)),...seg(arc(-.33,.02,.09,.13,0,6.2832,14),f(.08),1),...seg(arc(.33,.02,.09,.13,0,6.2832,14),f(.08),1),...seg([...arc(-.12,.36,.12,.1,3.14,0,8),...arc(.12,.36,.12,.1,3.14,0,8)],f(.08),1),...[[-1,.2],[-1,.42],[1,.2],[1,.42]].flatMap(([x,y])=>seg([[x*.52,.3+(y-.3)*.4],[x*1.12,y]],f(.04),1))]}},
KIND=['round','willow','round','glitter','double','heart','round','willow','round','spiral','double','round','glitter','star','round','willow','butterfly','round','cat'];
const hexOf=(c,m)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*m+(m>1?18:0)))).toString(16).padStart(2,'0')).join('');
const PUT={
// 彩带：一整条连着的绸子，边走边打卷，正反面深浅不同；落到地上就软下来摊着
rib(x,b){const n=22,L=b.s*(1-b.q*.12),K=b.K||(b.K=[.62,.7,.78,.86,.94,1,1.1,1.24].map(m=>hexOf(b.c,m))),A=[],q=b.q;x.save();x.translate(b.x,b.y);x.rotate(b.r*(1-q)+(b.fl||0)*q);x.globalAlpha=Math.min(1,b.l*2);
for(let j=0;j<=n;j++){const u=j/n,p=j*.5+b.ph*1.5,am=b.s*(.05+.11*u);A.push([(u-.5)*L,Math.sin(p)*am*(1-q*.72)+Math.sin(u*3.1+b.f)*b.s*.12*(1-q*.8),Math.cos(p*.8+b.f)])}
const E=A.map(([X,Y,f],j)=>{const a=A[Math.max(0,j-1)],c=A[Math.min(n,j+1)],dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy)||1,t=Math.min(1,j/2.5,(n-j)/2.5),w=b.w*(.22+.78*Math.abs(f))*(.35+.65*t);return[X-dy/d*w/2,Y+dx/d*w/2,X+dy/d*w/2,Y-dx/d*w/2]});
for(let j=0;j<n;j++){const a=E[j],c=E[j+1],f=(A[j][2]+A[j+1][2])/2;x.fillStyle=x.strokeStyle=K[Math.max(0,Math.min(7,Math.round(3.6+f*3.6)))];x.lineWidth=.6;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(c[0],c[1]);x.lineTo(c[2],c[3]);x.lineTo(a[2],a[3]);x.closePath();x.fill();x.stroke()}x.restore()},
conf(x,b){const f=b.on?.62*(b.K||(b.K=b.r%2>0?1:-1)):Math.cos(b.ph*3);x.save();x.globalAlpha=Math.min(1,b.l*2);x.translate(b.x,b.y);x.rotate(b.r);x.scale(1,Math.max(.12,Math.abs(f)));x.fillStyle=f>.93&&!b.on?hexOf(b.c,1.5):f>0?b.c:hexOf(b.c,.78);if(b.m===3){x.beginPath();x.arc(0,0,b.s*.62,0,7);x.fill()}else if(b.m===2)x.fillRect(-b.s*.24,-b.s*1.2,b.s*.48,b.s*2.4);else x.fillRect(-b.s*.5,-b.s*.7,b.s,b.s*1.4);x.restore()},
pet(x,b){const s=b.s,f=b.on?.4:Math.cos(b.ph*1.4);x.globalAlpha=Math.min(1,b.l*2);x.save();x.translate(b.x,b.y);x.rotate(b.r);x.scale(1,.35+Math.abs(f)*.65);x.shadowColor='#b8456a40';x.shadowBlur=3;x.shadowOffsetY=1.5;x.fillStyle=f>0?b.c:hexOf(b.c,.92);x.beginPath();x.moveTo(0,s);x.bezierCurveTo(-s*.95,s*.35,-s*.8,-s*.75,-s*.2,-s*.92);x.lineTo(0,-s*.68);x.lineTo(s*.2,-s*.92);x.bezierCurveTo(s*.8,-s*.75,s*.95,s*.35,0,s);x.fill();x.shadowColor='transparent';x.strokeStyle='#ffffff90';x.lineWidth=.8;x.beginPath();x.moveTo(0,s*.7);x.lineTo(0,-s*.3);x.stroke();x.restore()},
hrt(x,b){drawHeart(x,{x:b.x,y:b.y,r:b.r+Math.sin(b.ph)*.14,s:b.s,c:b.c},.96)},
// 金币一翻一翻往下落，夹着几张红票子
coin(x,b){const f=b.on?.5:Math.cos(b.ph*2.2),s=b.s;x.save();x.globalAlpha=Math.min(1,b.l*2);x.translate(b.x,b.y);x.rotate(b.m?b.r:b.r*.2);if(b.m){x.scale(1,Math.max(.2,Math.abs(f)));x.fillStyle=f>0?'#e8697b':'#d6536a';x.fillRect(-s*1.5,-s*.75,s*3,s*1.5);x.strokeStyle='#ffe3e0';x.lineWidth=1;x.strokeRect(-s*1.3,-s*.56,s*2.6,s*1.12);x.fillStyle='#ffe3e0';x.beginPath();x.arc(0,0,s*.36,0,7);x.fill()}else{x.scale(Math.max(.14,Math.abs(f)),1);x.fillStyle='#d88a0c';x.beginPath();x.arc(0,s*.08,s,0,7);x.fill();x.fillStyle='#ffc53d';x.beginPath();x.arc(0,0,s*.94,0,7);x.fill();x.strokeStyle='#e39a17';x.lineWidth=1.3;x.beginPath();x.arc(0,0,s*.66,0,7);x.stroke();x.fillStyle='#e39a17';x.fillRect(-s*.2,-s*.2,s*.4,s*.4);x.fillStyle='#fff6';x.beginPath();x.ellipse(-s*.36,-s*.42,s*.2,s*.1,-.7,0,7);x.fill()}x.restore()},
gold(x,b){const f=.35+.65*Math.abs(Math.sin(b.ph*3.2+b.r)),a=Math.min(1,b.l*2.2);x.globalAlpha=a*f;x.fillStyle=b.c;x.beginPath();x.arc(b.x,b.y,b.s*.36,0,7);x.fill();if(f>.9&&b.s>3){x.globalAlpha=a*(f-.9)*10;x.drawImage(glowOf(b.c,1),b.x-b.s*1.7,b.y-b.s*1.7,b.s*3.4,b.s*3.4)}},
ball(x,b){const s=b.s,c=FC[b.c][0],q=Math.sin(b.ph)*.07;x.save();x.translate(b.x,b.y);x.rotate(q);x.strokeStyle='#8a6a60aa';x.lineWidth=1.1;x.beginPath();x.moveTo(0,s*.62);x.bezierCurveTo(s*.16,s*.95,-s*.18,s*1.25,Math.sin(b.ph)*7,s*1.75);x.stroke();const g=x.createRadialGradient(-s*.17,-s*.22,s*.05,0,0,s*.66);g.addColorStop(0,hexOf(c,1.35));g.addColorStop(.55,c);g.addColorStop(1,hexOf(c,.74));x.fillStyle=g;x.globalAlpha=.95;x.beginPath();x.moveTo(0,s*.6);x.bezierCurveTo(-s*.3,s*.48,-s*.5,s*.1,-s*.48,-s*.1);x.bezierCurveTo(-s*.46,-s*.42,-s*.24,-s*.58,0,-s*.58);x.bezierCurveTo(s*.24,-s*.58,s*.46,-s*.42,s*.48,-s*.1);x.bezierCurveTo(s*.5,s*.1,s*.3,s*.48,0,s*.6);x.fill();x.beginPath();x.moveTo(0,s*.57);x.lineTo(-s*.06,s*.66);x.lineTo(s*.06,s*.66);x.fill();x.globalAlpha=.6;x.fillStyle='#fff';x.beginPath();x.ellipse(-s*.2,-s*.28,s*.07,s*.13,.5,0,7);x.fill();x.restore()}};
// 一片天：i 决定颜色和样子，两台手机上一样。
// 每一帧都整张重画，光尾用走过的路线画成越来越细的线，不靠上一帧的残影，手机上才不会留圆点和灰影
const sky=(x,W,H)=>{const P_=[],R_=[],G_=[],F_=[],Q_=[];let lag=1,T=0,acc=0;
const rnd=s=>{const v=Math.sin(s*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const boom=(X,Y,i,kind)=>{const name=kind==='love'?(i%4?'heart':'round'):KIND[i%KIND.length],form=FORM[name],type={willow:1,double:2,glitter:3}[name]||0,c=FC[kind==='love'?(i%2?6:1):i%6],q=(calm()?.4:1)*(lag>1.8?.6:1),R=Math.min(W*.27,H*.15,130)*(form?.8:type===1?1.08:type===3?.92:1)*(.84+rnd(i)*.24),n=Math.round((form?(name==='heart'?64:84):type===1?62:88)*(form?Math.max(q,.6):q));
const add=(vx,vy,o)=>P_.push({x:X,y:Y,vx,vy,l:1,age:0,h:[X,Y],m:5,...o});
// 有样子的一起变慢、一起往下落，才不会散掉；螺旋一边开一边转
if(form){const tl=name==='spiral'?0:(rnd(i+4)-.5)*.3,co=Math.cos(tl)*R*1.04/20,si=Math.sin(tl)*R*1.04/20;form(n).forEach(([a,b,k],j)=>add(a*co-b*si,a*si+b*co,{d:.0062+rnd(j)*.0016,g:.008,c:c[k],c2:c[k?0:1],w:1.1,ph:rnd(j+9)*6.28,tr:name==='spiral'?.03:0}))}
else for(let j=0;j<n;j++){
// 均匀撒在一个球面上，看过去才是圆滚滚的一朵
const y=1-2*(j+.5)/n,s=Math.sqrt(1-y*y),a=j*2.39996+i,v=R/20*(type===2&&j%3===0?.5:.93+rnd(j)*.13);
add(Math.cos(a)*s*v,y*v,{d:(type===1?.005:.0074)+rnd(j+3)*.0024,g:type===1?.026:.014,c:type===1?'#ff7300':type===2&&j%3===0?FC[(i+3)%6][0]:c[0],c2:type===1?'#ff7a1f':c[1],w:type===1?1:1.1,ph:rnd(j+9)*6.28,m:type===1?13:6})}
// 花心里一直闪的碎光
const m=Math.round((type===3?46:form?12:26)*q);for(let j=0;j<m;j++){const a=rnd(j+i)*6.2832,r=Math.sqrt(rnd(j+50+i))*R*.94;G_.push({x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r*.96,vy:.08+rnd(j)*.2,l:1.3+rnd(j+7)*.55,d:.0092,ph:rnd(j+21)*6.28,sp:.13+rnd(j+5)*.17,s:5+rnd(j+33)**2*9,c:j%3===0?'#ff9d00':j%3===1?c[1]:c[0]})}
F_.push({x:X,y:Y,r:R*1.5,l:1,c:c[0]})};
// 走一小步
// 纸片和彩带落到底下就堆着，过一会儿一阵风卷走
const pile=new Float32Array(24),LAND={rib:1,conf:1,pet:1,coin:1},col_=X=>Math.max(0,Math.min(23,Math.floor(X/W*24)));let lay=0,gust=0;
const go=()=>{T++;const dr=.95;lay=Math.max(0,lay-1);if(lay===1){gust=(Math.random()<.5?-1:1);pile.fill(0)}for(let i=Q_.length-1;i>=0;i--){const b=Q_[i];if(b.dl>0){b.dl--;continue}if(b.on){if(b.on===1&&lay<1){b.on=2;b.dl=Math.floor((gust>0?b.x:W-b.x)/W*26+Math.random()*10);b.vx=gust*(1.5+Math.random()*2);b.vy=-.6-Math.random()*1.6;continue}if(b.on===2){b.vx+=gust*.28;b.vy+=.012;b.x+=b.vx;b.y+=b.vy+Math.sin(b.ph)*.6;b.ph+=.09;b.r+=b.vr;b.q=Math.max(0,b.q-.06);b.l-=.016;if(b.l<=0||b.x<-120||b.x>W+120)Q_.splice(i,1)}else if(b.q<1){b.q=Math.min(1,b.q+.07);b.ph+=.02*(1-b.q)}continue}
if(LAND[b.t]&&b.vy>0&&b.x>-10&&b.x<W+10){const c=col_(b.x),Y=H-7-pile[c]-(b.t==='rib'?3:0);if(b.y>=Y){b.y=Y+Math.random()*4;b.on=1;b.q=0;b.fl=(Math.random()-.5)*.5;b.r=b.t==='rib'?Math.atan2(Math.sin(b.r),Math.cos(b.r)):b.r;pile[c]=Math.min(46,pile[c]+(b.t==='rib'?1.4:.42));lay=210;continue}}b.vy=(b.vy+b.g)*b.dr;b.vx*=b.dr;b.ph+=.05;b.x+=b.vx+Math.sin(b.ph)*b.sw;b.y+=b.vy;b.r+=b.vr;b.l-=b.d;if(b.l<=0||b.y>H+80||b.y<-140&&b.vy<=0&&b.t==='ball')Q_.splice(i,1)}
for(let i=F_.length-1;i>=0;i--)if((F_[i].l-=.03)<=0)F_.splice(i,1);
for(let i=R_.length-1;i>=0;i--){const r=R_[i];r.t+=1/46;const q=1-(1-Math.min(1,r.t))**2.4,X=r.x+(r.X-r.x)*q+Math.sin(r.t*9)*1.4,Y=r.y+(r.Y-r.y)*q;r.h.push(X,Y);if(r.h.length>18)r.h.splice(0,2);
for(let j=0;j<2;j++)if(Math.random()<.6)G_.push({x:X+(Math.random()-.5)*3,y:Y+4+Math.random()*10,vx:(Math.random()-.5)*.35,vy:.35+Math.random()*.7,l:.5+Math.random()*.3,d:.022,s:0,c:'#ffa726'});
if(r.t>=1){R_.splice(i,1);boom(r.X,r.Y,r.i,r.kind)}}
for(let i=P_.length-1;i>=0;i--){const p=P_[i];p.l-=p.d;if(p.l<=0){P_.splice(i,1);continue}
p.age++;p.x+=p.vx;p.y+=p.vy;if(p.tr){const u=p.vx;p.vx=u-p.vy*p.tr;p.vy+=u*p.tr}p.vx*=dr;p.vy=p.vy*dr+p.g;p.h.push(p.x,p.y);if(p.h.length>p.m*2)p.h.splice(0,2)}
for(let i=G_.length-1;i>=0;i--){const g=G_[i];g.l-=g.d;g.y+=g.vy;if(g.vx)g.x+=g.vx;if(g.l<=0)G_.splice(i,1)}};
const dot=(im,X,Y,s)=>x.drawImage(im,X-s/2,Y-s/2,s,s);
// 气球点一下会破
const popAt=(X,Y)=>{const i=Q_.findIndex(b=>b.t==='ball'&&b.dl<=0&&Math.hypot(b.x-X,b.y-Y)<b.s*.75);if(i<0)return false;const b=Q_[i];Q_.splice(i,1);for(let j=0;j<16;j++){const a=j/16*6.28;Q_.push({t:'conf',x:b.x,y:b.y,vx:Math.cos(a)*(3+Math.random()*3),vy:Math.sin(a)*(3+Math.random()*3)-1,g:.09,dr:.95,r:a,vr:.2,s:4+Math.random()*4,c:FC[b.c][j%2],l:1,d:.012,ph:a,dl:0,sw:.3})}return true};
const party_=(X,Y,i,k)=>{const q=calm()?.4:1,R=Math.random,lot=(n,f)=>{for(let j=0;j<Math.round(n*q);j++)Q_.push({x:X,y:Y,vx:0,vy:0,g:0,dr:1,r:R()*6.28,vr:(R()-.5)*.12,s:8,c:'#fff',l:1,d:0,ph:R()*6.28,f:R()*6.28,q:0,dl:0,sw:0,...f(j)})},col=()=>FC[Math.floor(R()*FC.length)][0];
if(k===1){lot(3,()=>{const a=-1.57+(R()-.5)*2.2,v=7+R()*9;return{t:'rib',vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.12,dr:.965,s:26+R()*18,w:2.2+R()*1.6,c:col(),sw:.5,vr:(R()-.5)*.05}});
// 碎彩纸：方的、长条的、圆的，大小不一，亮面一翻一闪
lot(110,()=>{const a=-1.57+(R()-.5)*3,v=2+R()**.7*15,z=R();return{t:'conf',vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.075+z*.05,dr:.955,s:2.2+z*z*3.6,m:Math.floor(R()*4),c:col(),sw:.5+R()*.8,vr:(R()-.5)*.34,dl:R()*7}})}
else if(k===2)lot(46,j=>({t:'pet',x:X+(R()-.5)*W*.9,y:Y-40-R()*H*.3,vx:(R()-.5)*1.4,vy:.3+R()*.9,g:.006,dr:.995,s:9+R()*10,c:['#ff9fbf','#ffc1d3','#ff86ac','#ffd7e2'][j%4],sw:1.3,vr:(R()-.5)*.05,dl:j*1.3}));
else if(k===3)lot(38,j=>({t:'hrt',x:R()*W,y:-40,vy:1.6+R()*2.4,g:.012,dr:.998,s:20+R()*R()*52,c:j%5,r:(R()-.5)*.5,vr:0,sw:.8,dl:j*3.4}));
else if(k===6)lot(44,j=>({t:'coin',x:R()*W,y:-30-R()*60,vy:1.2+R()*1.8,g:.03,dr:.996,s:9+R()*5,m:j%4===0?1:0,sw:.5,vr:(R()-.5)*.05,dl:j*2.6}));
else if(k===4)lot(90,()=>{const a=-1.57+(R()-.5)*2.6,v=2+R()*11;return{t:'gold',vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.045,dr:.955,s:2+R()*R()*7,c:['#ff9d00','#ff9500','#ffd042','#e88a00'][Math.floor(R()*4)],sw:.35,d:.0035+R()*.003,dl:R()*8}});
else lot(8,j=>({t:'ball',x:X+(j-3.5)*W*.12+(R()-.5)*30,y:H+60,vy:-(2+R()*1.5),dr:1,s:44+R()*22,c:(i+j)%FC.length,r:0,vr:0,sw:.55,dl:j*5+R()*8}))};
return{shoot(X,Y,i,kind,k=0){if(popAt(X,Y))return;if(kind==='paper')k=1;if(k)return party_(X,Y,i,k);const x0=X+((i*53)%60-30);R_.push({x:x0,y:H+10,X,Y,t:0,i,kind,h:[x0,H+10]})},
get empty(){return!P_.length&&!R_.length&&!G_.length&&!Q_.length},
draw(k){lag+=(k-lag)*.05;acc=Math.min(4,acc+k);while(acc>=.999){go();acc-=1}
x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);
x.lineCap='butt';x.lineJoin='round';
for(const f of F_){const o=Math.min(1,(1-f.l)*14);x.globalAlpha=f.l*f.l*o*.16;dot(glowOf(f.c),f.x,f.y,f.r*(1.3-f.l*.3))}
// 光尾分四段，越往后越细越淡；同色的攒在一起画，省力也不会叠成一团白
const B=new Map(),tail=(h,c,al,w)=>{const n=h.length/2-1;if(n<1)return;for(let b=0;b<4;b++){const f=Math.floor(n*b/4),t=Math.floor(n*(b+1)/4);if(t<=f)continue;const a=Math.ceil(al*6);if(a<1)continue;const key=c+b+a+w;let L=B.get(key);if(!L)B.set(key,L={c,b,a:a/6,w,p:[]});L.p.push(h,f,t)}};
for(const r of R_)tail(r.h,'#ffa726',.8,1.2);
for(const p of P_)if(p.h)tail(p.h,p.l<.3?p.c2:p.c,Math.min(1,p.l*1.9),p.w);
for(const L of B.values()){x.globalAlpha=L.a*[.16,.42,.75,1][L.b];x.strokeStyle=L.c;x.lineWidth=L.w*[.45,.65,.85,1][L.b];x.beginPath();for(let i=0;i<L.p.length;i+=3){const h=L.p[i];x.moveTo(h[L.p[i+1]*2],h[L.p[i+1]*2+1]);for(let j=L.p[i+1]+1;j<=L.p[i+2];j++)x.lineTo(h[j*2],h[j*2+1])}x.stroke()}
for(const r of R_){const n=r.h.length;x.globalAlpha=1;dot(glowOf('#ff9a00'),r.h[n-2],r.h[n-1],7)}
for(const p of P_){if(!p.h)continue;const c=p.l<.3?p.c2:p.c,al=Math.min(1,p.l*2.4)*Math.min(1,p.age/14);x.globalAlpha=al*.95;dot(glowOf(c),p.x,p.y,6.4*(.62+p.l*.5));
if(p.l<.66){const b=Math.max(0,Math.sin(T*.21+p.ph*3))**8;if(b>.1){x.globalAlpha=Math.min(1,b*al*1.3);dot(glowOf(c,1),p.x,p.y,10*b+3)}}}
for(const g of G_){if(!g.s){x.globalAlpha=Math.min(1,g.l*1.5);dot(glowOf(g.c),g.x,g.y,5);continue}if(g.l>1.22)continue;const b=Math.max(0,Math.sin(T*g.sp+g.ph))**6;if(b<.08)continue;x.globalAlpha=Math.min(1,g.l*1.8)*b;dot(glowOf(g.c,1),g.x,g.y,g.s*(.5+b*.7))}
x.globalAlpha=1;for(const b of Q_)if(b.dl<=0)PUT[b.t](x,b);x.globalAlpha=1}}};
