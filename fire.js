'use strict';
// ---------- 烟花：拖着光尾升空，炸成又大又圆的花，光点一闪一闪慢慢垂下来 ----------
const FC=[['#ffcf5a','#fff1c4'],['#ff6f9c','#ffd98a'],['#62c8ff','#e8f7ff'],['#b98bff','#ffc6ee'],['#5ee6a8','#fff3b0'],['#ff8a5c','#ffe39a'],['#ff5f8f','#ffd3e0']];
// 光点先画好存着，放的时候直接贴，老手机也跟得上
const glowC={},glowOf=(c,star)=>glowC[c+(star||'')]||(glowC[c+(star||'')]=(()=>{const e=document.createElement('canvas'),n=64,g=e.getContext('2d');e.width=e.height=n;const r=g.createRadialGradient(32,32,0,32,32,32);
if(star){r.addColorStop(0,'#fff');r.addColorStop(.1,c);r.addColorStop(.34,c+'30');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,n,n);g.globalCompositeOperation='lighter';const v=g.createRadialGradient(32,32,0,32,32,31);v.addColorStop(0,'#fff');v.addColorStop(.35,c);v.addColorStop(1,c);g.fillStyle=v;g.beginPath();for(let i=0;i<8;i++){const a=i/8*6.2832,q=i%2?2.1:31;g.lineTo(32+Math.cos(a)*q,32+Math.sin(a)*q)}g.fill()}
else{r.addColorStop(0,'#fff');r.addColorStop(.16,c);r.addColorStop(.42,c+'44');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,n,n)}return e})());
// 一片天：i 决定颜色和样子，两台手机上一样
const sky=(x,W,H)=>{const P_=[],R_=[],G_=[],F_=[];let lag=1,T=0;
const rnd=s=>{const v=Math.sin(s*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const boom=(X,Y,i,kind)=>{const heart=kind==='love'&&i%4!==0,type=heart?9:kind==='love'?0:[0,1,2,0,3,1][i%6],c=FC[kind==='love'?(i%2?6:1):i%6],q=(calm()?.35:1)*(lag>1.7?.55:1),R=Math.min(W*.44,H*.25,210)*(type===1?1.08:type===3?.92:1)*(.9+rnd(i)*.16),n=Math.round((heart?84:type===1?92:124)*q);
const add=(vx,vy,o)=>P_.push({x:X,y:Y,px:X,py:Y,vx,vy,l:1,...o});
for(let j=0;j<n;j++){
if(heart){const a=j/n*6.2832,k=R/17/20;add(16*Math.sin(a)**3*k,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*k,{d:.0072+rnd(j)*.002,g:.011,c:c[0],c2:c[1],w:1.7,ph:rnd(j+9)*6.28});continue}
// 均匀撒在一个球面上，看过去才是圆滚滚的一朵
const y=1-2*(j+.5)/n,s=Math.sqrt(1-y*y),a=j*2.39996+i,v=R/20*(type===2&&j%3===0?.5:.94+rnd(j)*.12);
add(Math.cos(a)*s*v,y*v,{d:(type===1?.0052:.0078)+rnd(j+3)*.0022,g:type===1?.026:.014,c:type===1?FC[0][0]:type===2&&j%3===0?FC[(i+3)%6][0]:c[0],c2:type===1?'#ffe9b0':c[1],w:type===1?1.25:1.7,ph:rnd(j+9)*6.28,wl:type===1})}
// 花心里一直闪的碎光
const m=Math.round((type===3?80:44)*q);for(let j=0;j<m;j++){const a=rnd(j+i)*6.2832,r=Math.sqrt(rnd(j+50+i))*R*.92;G_.push({x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r*.96,vy:.1+rnd(j)*.22,l:1.35+rnd(j+7)*.5,d:.0095,ph:rnd(j+21)*6.28,sp:.13+rnd(j+5)*.16,s:9+rnd(j+33)*13,c:j%2?'#ffe49a':c[0]})}
F_.push({x:X,y:Y,r:R*2.6,l:1,c:c[0]})};
return{shoot(X,Y,i,kind){R_.push({x:X+((i*53)%60-30),y:H+10,X,Y,t:0,i,kind,px:0,py:0})},
paper(X,Y){for(let j=0;j<46;j++)P_.push({x:X,y:Y,vx:(Math.random()-.5)*7,vy:-Math.random()*6-1,l:1,d:.007,g:.08,c:FC[j%FC.length][0],pp:Math.random()*6})},
get empty(){return!P_.length&&!R_.length&&!G_.length},
draw(k){lag+=(k-lag)*.05;T+=k;x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.fillStyle=`rgba(0,0,0,${Math.min(1,.085*k)})`;x.fillRect(0,0,W,H);x.globalCompositeOperation='lighter';x.lineCap='round';
const dot=(im,X,Y,s)=>x.drawImage(im,X-s/2,Y-s/2,s,s);
for(let i=F_.length-1;i>=0;i--){const f=F_[i];f.l-=.075*k;if(f.l<=0){F_.splice(i,1);continue}x.globalAlpha=f.l*f.l*.2;dot(glowOf(f.c),f.x,f.y,f.r*(1.5-f.l*.5));if(f.l>.6){x.globalAlpha=(f.l-.6)*1.6;dot(glowOf('#fff1c4'),f.x,f.y,f.r*.3)}}
for(let i=R_.length-1;i>=0;i--){const r=R_[i];r.t+=k/46;const q=1-(1-Math.min(1,r.t))**2.4,X=r.x+(r.X-r.x)*q+Math.sin(r.t*9)*2,Y=r.y+(r.Y-r.y)*q;if(r.px){x.globalAlpha=.9;x.strokeStyle='#ffd98a';x.lineWidth=2.2;x.beginPath();x.moveTo(r.px,r.py);x.lineTo(X,Y);x.stroke()}x.globalAlpha=1;dot(glowOf('#ffe0a0'),X,Y,20);
if(Math.random()<.75*k)G_.push({x:X+(Math.random()-.5)*5,y:Y+6,vy:.5+Math.random()*.6,l:.75,d:.03,ph:Math.random()*6,sp:.5,s:8,c:'#ffd98a'});r.px=X;r.py=Y;if(r.t>=1){R_.splice(i,1);boom(r.X,r.Y,r.i,r.kind)}}
const dr=Math.pow(.95,k);
for(let i=P_.length-1;i>=0;i--){const p=P_[i];p.l-=p.d*k;if(p.l<=0){P_.splice(i,1);continue}
if(p.pp!==undefined){p.x+=p.vx*k;p.y+=p.vy*k;p.vx*=.975;p.vy=p.vy*.975+p.g*k;x.globalCompositeOperation='source-over';x.globalAlpha=Math.min(1,p.l*1.5);x.fillStyle=p.c;x.save();x.translate(p.x,p.y);x.rotate(p.pp+=.12*k);x.fillRect(-2.5,-4,5,8);x.restore();x.globalCompositeOperation='lighter';continue}
p.px=p.x;p.py=p.y;p.x+=p.vx*k;p.y+=p.vy*k;p.vx*=dr;p.vy=p.vy*dr+p.g*k;const late=p.l<.3,c=late?p.c2:p.c,al=Math.min(1,p.l*2.2);
const bo=p.l>.93?.35:1;x.globalAlpha=al*bo*(p.wl?.8:.85);x.strokeStyle=c;x.lineWidth=p.w*(.5+p.l*.5);x.beginPath();x.moveTo(p.px,p.py);x.lineTo(p.x,p.y);x.stroke();
x.globalAlpha=al*bo*.8;dot(glowOf(c),p.x,p.y,(p.wl?7:9)*(.5+p.l*.6));
if(p.l<.62){const b=Math.max(0,Math.sin(T*.21+p.ph*3))**8;if(b>.12){x.globalAlpha=Math.min(1,b*al*1.2);dot(glowOf(c,1),p.x,p.y,(p.wl?13:18)*b+4)}}}
for(let i=G_.length-1;i>=0;i--){const g=G_[i];g.l-=g.d*k;if(g.l<=0){G_.splice(i,1);continue}g.y+=g.vy*k;if(g.l>1.25)continue;const b=Math.max(0,Math.sin(T*g.sp+g.ph))**6;if(b<.06)continue;x.globalAlpha=Math.min(1,g.l*1.6)*b;dot(glowOf(g.c,1),g.x,g.y,g.s*(.5+b*.6))}
x.globalAlpha=1;x.globalCompositeOperation='source-over'}}};
