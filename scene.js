'use strict';
// ---------- 两个人的画面：图不在这里，存在私密仓库，连上以后才有 ----------
// set/sc-名字 记着背景层的图，set/sf-名字 记着人那一层；没有就什么都不显示
const scB=k=>okPid(S.set['sc-'+k])?S.set['sc-'+k]:'',scF=k=>okPid(S.set['sf-'+k])?S.set['sf-'+k]:'';
// 每张画面里动的东西，位置都按画面宽高的比例写
// d 天上的云从哪到哪、飘多远；w 水面；t 会闪的灯和星星：多亮才算、从哪到哪、闪多少；b 烟花中心；s 跟着风动的头发、红绳、裙摆：[x,y,宽,高,幅度]；h 呼吸；e 眨眼；p 飘的东西，也是手指点上去的反应
const SCN={red:{d:[0,.42,.05,0,1],w:[.68,.8],s:[[.485,.3,.035,.1,1.3],[.66,.7,.07,.1,1.2]],p:'dust'},
hill:{d:[0,.42,.05],w:[.66,.74],s:[[.45,.9,.42,.1,.4]],p:'petal'},
desk:{s:[[.505,.42,.025,.16,1.2]],p:'dust'},
train:{d:[0,.26,.05,0,.8],w:[.42,.66],t:[.8,.42,.66,.7],s:[[.755,.44,.035,.1,1.2]],p:'glint'},
sea:{d:[0,.27,.05],w:[.38,.8],t:[.8,.4,.8,.6],s:[[.34,.42,.03,.15,1.2]],p:'glint'},
yukata:{d:[0,.46,.06,0,.72],w:[.67,.88],t:[.72,.52,.9,.8],s:[[.495,.4,.025,.14,1.1]],p:'petal'},
lake:{d:[0,.36,.06],w:[.43,.85],t:[.75,.42,.85,.8],s:[[.735,.34,.02,.1,1]],p:'petal'},
rain:{d:[.1,.5,.05,0,.62],s:[[.775,.29,.018,.08,1]],p:'rain'},
cook:{s:[[.482,.3,.03,.13,1.3],[.08,.8,.1,.2,.6]],p:'steam'},
scarf:{d:[0,.32,.05,0,.72],s:[[.505,.36,.025,.13,1.2],[.665,.76,.04,.08,1.4]],p:'snow'},
wed:{t:[.5,0,.95,.45],s:[[.7,.41,.11,.1,1.3],[.62,.92,.5,.1,.5]],p:'star'},
sakura:{d:[0,.3,.05,.36,1],s:[[.885,.6,.022,.12,1]],p:'petal'},
ice:{t:[.8,0,.9,.35],s:[[.955,.58,.04,.17,1]],p:'dust'},
hands:{d:[0,.4,.06],w:[.55,.95],s:[[.965,.7,.04,.22,1.2]],p:'petal'},
bench:{d:[0,.24,.07],t:[.5,.28,.86,1.3],s:[[.27,.7,.045,.15,1]],p:'star'},
't-hug':{d:[0,.2,.09],t:[.5,.22,.62,1.3],s:[[.275,.46,.05,.07,1.3]],p:'star'},
't-hug2':{d:[0,.42,.05,0,.45],s:[[.045,.29,.05,.09,1.2],[.075,.39,.05,.08,1.7],[.365,.71,.095,.085,1.5],[.45,.15,.03,.05,.9]],h:[.42,.98,.005],e:'hug2',p:'snow'},
't-kiss':{t:[.5,0,.92,.45],s:[[.72,.55,.11,.07,1.3],[.5,.88,.6,.12,.6]],p:'star'},
't-tired':{s:[[.03,.42,.04,.1,1.2]],p:'dust'},
't-fire':{b:[.47,0],t:[.5,.78,1,1],s:[[.95,.82,.05,.09,1.3]],p:'ember'}};
const scene=(k,cls='')=>{const b=scB(k),f=scF(k);return b?`<span class="scene ${cls}">${img(b,0,'')}${f?img(f,0,''):''}<canvas data-fx="${k}" aria-hidden="true"></canvas>${FXP[SCN[k]?.p]?.hint&&DRESS()&&!calm()?`<i class="schint">${FXP[SCN[k].p].hint}</i>`:''}</span>`:''};
// 大日子全屏放一张：元旦是烟花，领证和婚礼的纪念日是婚纱。当天第一次打开放一次，点一下就关
const bigOf=d=>{const w=dates(d).find(x=>/领证|结婚|婚礼/.test(x.name)&&yearsAt(x,d)>0);return w?['t-kiss',yearN(w,d)]:d.slice(5)==='01-01'?['t-fire','新年快乐']:null};
const bigDay=()=>{const d=dressDay(),b=bigOf(d);if(!b||!scB(b[0])||!DRESS()||ls.get('our-home-party')===d)return false;ls.set('our-home-party',d);
const e=document.createElement('button');e.className='big0';e.setAttribute('aria-label',b[1]+'，点一下关上');e.innerHTML=`${scene(b[0],'tall')}<p>${h(b[1])}</p>`;e.querySelector('.schint')?.remove();const end=()=>{if(playing!==e)return;playing=null;e.animate([{opacity:1},{opacity:0}],{duration:DUR(),fill:'forwards'}).finished.finally(()=>{e.remove();arrive()})};
e.end=e.onclick=end;playing=e;document.body.append(e);hydrate();scRun();e.animate([{opacity:0},{opacity:1}],{duration:DUR()});return true};
// 戳一下用的：同一下在两台手机上是同一张
const pokeScene=(k,t)=>{const L=(k==='hug'?seasonOf(dressDay())==='winter'?['t-hug2','t-hug']:['t-hug']:k==='kiss'?['t-kiss']:['t-tired']).filter(scB);return L.length?L[Math.floor((t||0)/1000)%L.length]:''};

// ---------- 让画面动起来：云、水、灯光、头发用显卡算，雪和花瓣画在上面；看不见就停 ----------
const SCV='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}';
const SCS=`precision highp float;varying vec2 v;uniform sampler2D m;uniform float T,fg;uniform vec2 wt,bu;uniform vec3 br;uniform vec3 dr;uniform vec2 dx;uniform vec4 tw,sw[8];uniform float sa[8];
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float band(float y,float a,float b){return smoothstep(a-.02,a+.03,y)*(1.-smoothstep(b-.07,b+.01,y));}
void main(){vec2 u=v;float G=.75+.45*sin(T*.55)+.2*sin(T*1.31);
if(br.z>0.&&fg>.5)u.y+=br.z*sin(T*1.55)*smoothstep(br.x,br.x+.1,u.y)*(1.-smoothstep(br.y-.25,br.y,u.y));
for(int i=0;i<8;i++){vec2 q=(u-sw[i].xy)/sw[i].zw;float g=smoothstep(1.,.2,length(q))*sa[i];u.x-=g*G*(.0085*sin(T*1.9-u.y*7.+float(i)*1.3)+.002*sin(T*3.6-u.y*13.)+.003);u.y-=g*G*.0028*sin(T*2.3+u.x*15.);}
if(fg>.5){gl_FragColor=texture2D(m,u);return;}
if(wt.y>0.){float g=band(u.y,wt.x,wt.y);u.x+=g*(.0022*sin(u.y*170.+T*1.9)+.0014*sin(u.y*61.-T*1.3));}
vec4 c;float g=dr.z>0.?(dr.x<=0.?1.-smoothstep(dr.y-.12,dr.y,u.y):band(u.y,dr.x,dr.y))*smoothstep(dx.x,dx.x+.09,u.x)*(1.-smoothstep(dx.y-.14,dx.y,u.x)):0.;
if(g>0.){float a=fract(T/11.),b=fract(T/11.+.5);vec2 k=vec2(dr.z*g,0.);c=mix(texture2D(m,u-k*(a-.5)),texture2D(m,u-k*(b-.5)),abs(2.*a-1.));}else c=texture2D(m,u);
float l=max(c.r,max(c.g,c.b));
if(tw.w>0.){float e=smoothstep(tw.x,tw.x+.3,l)*band(u.y,tw.y,tw.z),h=N(u*vec2(75.,95.)),h2=N(u*vec2(31.,37.)+7.);c.rgb*=1.+e*tw.w*(.27*sin(T*1.7+h*8.)+.22*sin(T*3.1+h2*9.)+.05);}
if(bu.x>0.){float r=distance(u*vec2(.8,1.),bu*vec2(.8,1.)),p=fract(T/4.6),e=smoothstep(.3,.62,l)*(1.-smoothstep(.4,.55,u.y)),f=smoothstep(p*.75+.02,p*.75-.12,r)*(1.-smoothstep(.55,1.,p))+.12;f*=.85+.3*sin(T*6.+N(u*60.)*4.);c.rgb=mix(c.rgb,c.rgb*(.22+1.15*f),e);}
gl_FragColor=vec4(c.rgb,1.);}`;
let scG=null;const scTex=new Map();
const scGl=()=>{if(scG!==null)return scG;try{const c=document.createElement('canvas'),g=c.getContext('webgl',{premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:true});if(!g)return scG=false;const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,SCV],[g.FRAGMENT_SHADER,SCS]]){const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);g.attachShader(p,q)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return scG=false;g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
c.addEventListener('webglcontextlost',()=>{scG=null;scTex.clear()});const U={};for(const n of['T','fg','wt','bu','dr','dx','br','tw','sw','sa'])U[n]=g.getUniformLocation(p,n);return scG={c,g,U}}catch{return scG=false}};
const texOf=(g,i)=>{const k=i.dataset.p;if(scTex.has(k))return scTex.get(k);if(scTex.size>7){const[q,t]=scTex.entries().next().value;g.deleteTexture(t);scTex.delete(q)}const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);scTex.set(k,t);return t};
// 画一层；画布和图的比例不一样时，按 cover 居中裁
const scLay=(x,i,q,fg,t,w,h)=>{const{c,g,U}=scG,k=Math.max(w/i.naturalWidth,h/i.naturalHeight),W=Math.round(i.naturalWidth*k),H=Math.round(i.naturalHeight*k);if(c.width!==W||c.height!==H){c.width=W;c.height=H}g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.bindTexture(g.TEXTURE_2D,texOf(g,i));
const s=[0,1,2,3,4,5,6,7].map(j=>q.s?.[j]||[9,9,.1,.1,0]);g.uniform1f(U.T,t/1000);g.uniform1f(U.fg,fg?1:0);g.uniform3fv(U.br,q.h||[0,0,0]);g.uniform2fv(U.wt,q.w||[0,0]);g.uniform2fv(U.bu,q.b||[0,0]);g.uniform3fv(U.dr,(q.d||[0,0,0]).slice(0,3));g.uniform2fv(U.dx,[q.d?.[3]??0,q.d?.[4]??1]);g.uniform4fv(U.tw,q.t||[0,0,0,0]);g.uniform4fv(U.sw,s.flatMap(a=>a.slice(0,4)));g.uniform1fv(U.sa,s.map(a=>a[4]));g.drawArrays(g.TRIANGLE_STRIP,0,4);x.drawImage(c,Math.round((w-W)/2),Math.round((h-H)/2))};

const dot=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const glow=(g,x,y,r,c,a)=>{if(a<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r*3);q.addColorStop(0,`rgba(${c},1)`);q.addColorStop(.3,`rgba(${c},.45)`);q.addColorStop(1,`rgba(${c},0)`);g.globalAlpha=Math.min(1,a);g.fillStyle=q;dot(g,x,y,r*3)};
// 每种：n 个小东西怎么飘；front 画在人前面；tap 手指点、划的时候怎么反应
const rnd=Math.random,puff=(c,x,y,n,o)=>{c.B=(c.B||[]).slice(-420);for(let i=0;i<n;i++)c.B.push({x,y,l:0,...o(i)})};
const pops=(c,x,y)=>puff(c,x,y,7,i=>({k:'heart',x:x+(rnd()-.5)*56,y:y+(rnd()-.5)*26,vx:(rnd()-.5)*1.6,vy:-1.3-rnd()*1.6,g:-.004,L:70+rnd()*40,z:7+rnd()*9}));
const boom=(c,x,y,big=1)=>{const H=[[350,45],[45,330],[205,275],[130,50],[275,340]][Math.floor(rnd()*5)],n=Math.round(120*big);puff(c,x,y,1,()=>({k:'flash',vx:0,vy:0,g:0,L:16,z:70*big,h:H[0]}));puff(c,x,y,n,i=>{const a=i/n*6.283*2+rnd()*.1,v=(i%3?3*(.5+rnd()*.5):1.5*(.4+rnd()*.6))*big;return{k:'spark',vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.022,f:.976,L:62+rnd()*34,z:.7+rnd()*.6,h:H[i%2]}})};
const ring=(c,x,y,z)=>puff(c,x,y,1,()=>({k:'ring',vx:0,vy:0,g:0,L:z>1?95:60,z}));
const FXP={
snow:{n:90,front:1,hint:'用手指擦擦雪',f:(p,g,w,h,t,c)=>{p.y+=p.v*(.5+p.r*1.1);p.x+=Math.sin(t/900+p.a)*.5-.25+(p.vx||0);p.vx=(p.vx||0)*.94;g.globalAlpha=.6+p.r*.4;g.fillStyle='#fff';dot(g,p.x,p.y,.7+p.r*p.r*2.2);const j=Math.floor(p.x/w*96),s=c.S;if(s&&j>=0&&j<96&&p.y>h-s[j]){for(const[d,k]of[[-2,.3],[-1,.7],[0,1],[1,.7],[2,.3]])if(s[j+d]<h*.22)s[j+d]+=k*(.35+p.r*.75);p.y=-10;p.x=rnd()*(w+40)}},
pre:(g,w,h,c)=>{const s=c.S=c.S||Float32Array.from({length:96},(_,i)=>h*(.085+.014*Math.sin(i/9)+.008*Math.sin(i/3.3)));for(let i=1;i<95;i++){const d=(s[i-1]+s[i+1])/2-s[i];s[i]+=d*(Math.abs(d)>3?.22:.02)}
const top=o=>{g.beginPath();g.moveTo(0,h);g.lineTo(0,h-s[0]+o);for(let i=0;i<95;i++){const x=(i+.5)/95*w;g.quadraticCurveTo(i/95*w,h-s[i]+o,x,h-(s[i]+s[i+1])/2+o)}g.lineTo(w,h-s[95]+o);g.lineTo(w,h);g.closePath()};const m=h-Math.max(...s);g.globalAlpha=.5;top(-1.6);g.fillStyle='#fff';g.fill();g.globalAlpha=1;const l=g.createLinearGradient(0,m,0,h);l.addColorStop(0,'#fff');l.addColorStop(.5,'#f8fafe');l.addColorStop(1,'#e6edf7');top(0);g.fillStyle=l;g.fill();
g.save();g.clip();for(const d of c.G=c.G||Array.from({length:Math.round(w*2.2)},()=>({x:rnd(),y:rnd()**1.4,r:.35+rnd()*rnd()*1.1,b:rnd()}))){const i=Math.min(95,Math.floor(d.x*96)),y=h-s[i]*(1-d.y*.96);g.globalAlpha=d.b>.55?.95:.13+d.b*.3;g.fillStyle=d.b>.55?'#fff':'#a9bddb';dot(g,d.x*w,y,d.r)}
for(let i=3;i<93;i+=6){const e=s[i+3]-s[i-3];if(e>0){g.globalAlpha=Math.min(.32,.05+e/h*4);const x=i/95*w,y=h-s[i]+7,q=g.createRadialGradient(x,y,0,x,y,26);q.addColorStop(0,'#b4c7e2');q.addColorStop(1,'#b4c7e200');g.fillStyle=q;g.fillRect(x-26,y-26,52,52)}}g.restore();
g.fillStyle='#fff';for(const d of c.G)if(d.b>.8){const i=Math.min(95,Math.floor(d.x*96));if(s[i]>4){g.globalAlpha=.85;dot(g,d.x*w,h-s[i]-d.y*2.2+.6,.5+d.r*.7)}}g.globalAlpha=1},
tap:(c,x,y,w,h)=>{const s=c.S;for(const p of c.P||[]){const d=Math.hypot(p.x-x,p.y-y);if(d<60)p.vx=(p.vx||0)+(p.x-x)/d*(1-d/60)*2.4}if(!s)return;let n=0;for(let i=0;i<96;i++){const dx=Math.abs(i/95*w-x);if(dx<24&&y>h-s[i]-16){const to=Math.max(0,h-y-10-(24-dx)*.25);if(s[i]>to){n+=s[i]-to;s[i]=Math.max(1,to)}}}if(n>2)puff(c,x,y,Math.min(14,4+n/10),()=>({k:'powder',vx:(rnd()-.5)*4,vy:-1-rnd()*2.6,g:.09,L:34+rnd()*26,z:1+rnd()*2.4}))}},
petal:{n:16,front:1,f:(p,g,w,h,t)=>{p.y+=p.v*.55+(p.vy||0);p.x-=.5+p.r*.5-(p.vx||0);p.vx=(p.vx||0)*.95;p.vy=(p.vy||0)*.95;g.save();g.translate(p.x,p.y);g.rotate(t/900*p.v+p.a);g.scale(1,.45+.4*Math.sin(t/500+p.a));g.globalAlpha=.9;g.fillStyle=p.r>.5?'#ffd9e2':'#ffc2d1';g.beginPath();g.moveTo(0,-5-p.r*2);g.quadraticCurveTo(5+p.r*2,0,0,5+p.r*2);g.quadraticCurveTo(-5-p.r*2,0,0,-5-p.r*2);g.fill();g.restore()},
tap:(c,x,y,w,h,drag)=>{for(const p of c.P||[]){const d=Math.hypot(p.x-x,p.y-y)||1;if(d<90){p.vx=(p.vx||0)+(p.x-x)/d*2.6;p.vy=(p.vy||0)+(p.y-y)/d*2}}if(!drag)puff(c,x,y,9,()=>({k:'pet',vx:(rnd()-.5)*3.4,vy:-1.5-rnd()*2,g:.035,f:.985,L:110+rnd()*50,z:4+rnd()*3}))}},
rain:{n:80,front:1,hint:'点一下水面',f:(p,g)=>{p.y+=9+p.v*5;p.x-=1.2;g.globalAlpha=.24+p.r*.28;g.strokeStyle='#f2f8ff';g.lineWidth=.7+p.r*.6;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+2,p.y-15-p.r*13);g.stroke()},
each:(c,w,h,t)=>{if(rnd()<.34){const y=.56+rnd()*.2;ring(c,rnd()*w*(y>.7?.28:.5),h*y,.35+(y-.5)*1.1)}},tap:(c,x,y,w,h,drag)=>{if(drag&&rnd()<.7)return;if(y>h*.5){ring(c,x,y,1.7);if(!drag){setTimeout(()=>ring(c,x,y,1.3),170);setTimeout(()=>ring(c,x,y,.9),340);puff(c,x,y,8,()=>({k:'powder',vx:(rnd()-.5)*2.4,vy:-1.6-rnd()*2.2,g:.13,L:26+rnd()*14,z:.8+rnd()}))}}else if(!drag)pops(c,x,y)}},
dust:{n:13,front:1,f:(p,g,w,h,t)=>{p.y-=p.v*.1;p.x+=Math.sin(t/1600+p.a)*.15;glow(g,p.x,p.y,.7+p.r*1.1,'255,246,220',.3+.3*Math.sin(t/900+p.a))}},
steam:{n:27,front:1,f:(p,g,w,h,t)=>{const c=(t/(2600+p.r*1500)+p.x0)%1,[x,y]=[[.655,.83],[.72,.83],[.84,.46]][p.i%3];glow(g,w*x+Math.sin(c*6+p.a)*w*.016+(p.r-.5)*w*.03,h*y-c*h*(p.i%3>1?.11:.24),w*(.009+c*.022),'255,255,255',Math.sin(c*3.1416)*.26)}},
glint:{n:26,f:(p,g,w,h,t)=>{const a=Math.sin(t/(380+p.r*700)+p.a);if(a>.2)glow(g,p.x0*w*.45,(.46+p.y0*.18)*h,.7+p.r*1.1,'255,255,246',a*.9)}},
star:{n:30,hint:'点一下天空',f:(p,g,w,h,t)=>glow(g,p.x0*w,p.y0*h*.18,.4+p.r*.7,'225,236,255',Math.max(0,.45+.55*Math.sin(t/(400+p.r*700)+p.a))),each:(c,w,h,t)=>{if(t>(c.nx||1500)){c.nx=t+2600+rnd()*2600;meteor(c,w*(.5+rnd()*.5),h*rnd()*.08)}},tap:(c,x,y,w,h,drag)=>{if(!drag)y<h*.5?meteor(c,Math.min(w,x+60),y-24):pops(c,x,y)}},
ember:{n:18,front:1,hint:'点哪里，烟花开在哪里',f:(p,g,w,h,t)=>{const c=(t/3600+p.x0)%1;glow(g,w*(.1+p.y0*.8)+Math.sin(c*4+p.a)*6,h*(.12+c*.45),.4+p.r*.7,'255,214,150',Math.sin(c*3.1416)*.7)},each:(c,w,h,t)=>{if(t>(c.nx||900)){c.nx=t+1500+rnd()*1500;boom(c,w*(.12+rnd()*.76),h*(.08+rnd()*.26),.7+rnd()*.35)}},tap:(c,x,y,w,h,drag)=>{if(!drag)boom(c,x,y,1.1)}}};
const meteor=(c,x,y)=>puff(c,x,y,1,()=>({k:'met',vx:-5.2,vy:1.9,g:0,L:46,z:2.2}));
const BD={spark:(g,p,a)=>{const s=a>.35?1:rnd()*.9;g.globalAlpha=Math.min(1,a*1.5)*s;g.strokeStyle=`hsl(${p.h} 100% ${58+a*24}%)`;g.lineCap='round';g.lineWidth=p.z*(.5+a*.7);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*(3+a*5),p.y-p.vy*(3+a*5)+1);g.stroke();g.fillStyle='#fff6e0';dot(g,p.x,p.y,p.z*.75)},
flash:(g,p,a)=>glow(g,p.x,p.y,p.z*.45*(1.3-a*.3),'255,236,214',a*.7),powder:(g,p,a)=>glow(g,p.x,p.y,p.z,'255,255,255',a),
ring:(g,p,a)=>{const r=(1-a)**.7*44*p.z;g.lineWidth=.6+a*1.5;for(const[d,s]of[[0,'#ffffff'],[1.4,'#51708a']]){g.globalAlpha=a*(d?.35:.85);g.strokeStyle=s;for(const q of p.z>.6?[1,.55]:[1]){g.beginPath();g.ellipse(p.x,p.y+d,r*q,r*q*.3,0,0,7);g.stroke()}}},
heart:(g,p,a)=>{g.globalAlpha=Math.min(1,a*1.8);g.fillStyle='#ff6b86';const z=p.z/10,x=p.x+Math.sin(p.l/9+p.z)*3,y=p.y;g.beginPath();g.moveTo(x,y+6*z);g.bezierCurveTo(x-12*z,y-3*z,x-5*z,y-11*z,x,y-4*z);g.bezierCurveTo(x+5*z,y-11*z,x+12*z,y-3*z,x,y+6*z);g.fill()},
pet:(g,p,a)=>{g.save();g.translate(p.x,p.y);g.rotate(p.l/14+p.z);g.scale(1,.5+.4*Math.sin(p.l/9));g.globalAlpha=Math.min(1,a*2);g.fillStyle='#ffc2d1';g.beginPath();g.moveTo(0,-p.z);g.quadraticCurveTo(p.z,0,0,p.z);g.quadraticCurveTo(-p.z,0,0,-p.z);g.fill();g.restore()},
met:(g,p,a)=>{const l=g.createLinearGradient(p.x,p.y,p.x+70,p.y-25.6);l.addColorStop(0,'#fff');l.addColorStop(1,'rgba(180,210,255,0)');g.globalAlpha=Math.sin(a*3.14);g.strokeStyle=l;g.lineWidth=p.z;g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+70,p.y-25.6);g.stroke();glow(g,p.x,p.y,1.8,'255,255,255',Math.sin(a*3.14))}};
const bits=(g,c)=>{for(const p of c.B||[]){p.l++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(p.f){p.vx*=p.f;p.vy*=p.f}const a=1-p.l/p.L;if(a>0)BD[p.k](g,p,a)}if(c.B)c.B=c.B.filter(p=>p.l<p.L);g.globalAlpha=1};
// 眨眼：上眼皮从 a 直接落到 b，动画片的眨法，不画半闭；用脸的颜色盖住眼睛再画睫毛；坐标是图里的像素
const LID={hug2:{W:860,L:[{a:[222,320,229,297,241,292.5,250,290.5,258,295],b:[222.5,318,231,326,240,327.5,249,328,257.5,323],c:['#d49c83','#da9f85'],z:2.7},{a:[290,304,293,292,298,291,303,291,304.5,303],b:[291.5,315,294,319.5,297.5,320.5,301,321,304,318],c:['#dba892','#e4b19b'],z:2.2},{a:[447.5,218,452,208,459,206.5,466,205,472,206],b:[450,219,455,224.5,460,226,465,226.5,470.5,222],c:['#d99c81','#d69b7c'],z:1.9,d:.07}]}};
const blink=(g,q,t,w,h)=>{const m=LID[q.e];if(!m)return;const k=w/m.W;g.save();g.scale(k,k);for(const e of m.L){const f=((t/1000+(e.d||0)*8)%4.3),one=x=>x>0&&x<.15?1:0,v=Math.max(one(f-1.2),one(f-1.5),e.d?0:one(f-3.4));if(v<=0)continue;const n=e.a.map((x,i)=>x+(e.b[i]-x)*v),A=e.a,cv=(z,b)=>{b?g.lineTo(z[8],z[9]):g.moveTo(z[0],z[1]);b?(g.quadraticCurveTo(z[6],z[7],z[4],z[5]),g.quadraticCurveTo(z[2],z[3],z[0],z[1])):(g.quadraticCurveTo(z[2],z[3],z[4],z[5]),g.quadraticCurveTo(z[6],z[7],z[8],z[9]))};
const l=g.createLinearGradient(0,A[5],0,e.b[5]);l.addColorStop(0,e.c[0]);l.addColorStop(1,e.c[1]);g.beginPath();cv(A);cv(n,1);g.closePath();g.fillStyle=l;g.strokeStyle=l;g.lineWidth=3.4;g.lineJoin='round';g.fill();g.stroke();g.beginPath();cv(n);g.strokeStyle='#33211f';g.lineWidth=e.z;g.lineCap='round';g.stroke()}g.restore()};
let scRaf=0,scLast=0;
const scDraw=(c,t)=>{const q=SCN[c.dataset.fx],I=[...c.parentNode.querySelectorAll('img')];if(!q||!I.length||!I.every(i=>i.complete&&i.naturalWidth)||!scGl())return;const w=c.clientWidth,h=c.clientHeight,k=Math.min(2,devicePixelRatio||1),W=Math.round(w*k),H=Math.round(h*k),g=c.getContext('2d');if(c.width!==W||c.height!==H){c.width=W;c.height=H}
c.t0=c.t0??t;t-=c.t0;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;scLay(g,I[0],q,0,t,W,H);const F=FXP[q.p],fx=()=>{c.P=c.P||Array.from({length:F.n},(_,i)=>{const x0=rnd(),y0=rnd();return{i,x0,y0,x:x0*w,y:y0*h,r:rnd(),v:.6+rnd()*1.2,a:rnd()*6.28}});g.setTransform(k,0,0,k,0,0);F.each?.(c,w,h,t);F.pre?.(g,w,h,c);for(const p of c.P){F.f(p,g,w,h,t,c);if(p.y>h+16){p.y=-10;p.x=rnd()*(w+40)}if(p.y<-16)p.y=h;if(p.x<-16)p.x=w+10;if(p.x>w+30)p.x=0}g.setTransform(1,0,0,1,0,0);g.globalAlpha=1};
if(!F.front)fx();if(I[1])scLay(g,I[1],q,1,t,W,H);if(q.e)blink(g,q,t,W,H);if(F.front)fx();g.setTransform(k,0,0,k,0,0);bits(g,c);c.on=1};
// 手指点、划
let scPt=null;const scTouch=(e,drag)=>{const c=scPt;if(!c)return;const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,F=FXP[SCN[c.dataset.fx]?.p];if(!F||x<0||y<0||x>r.width||y>r.height)return;c.parentNode.querySelector('.schint')?.remove();playing?.stay?.();(F.tap||((c,x,y,w,h,d)=>{if(!d)pops(c,x,y)}))(c,x,y,r.width,r.height,drag);scRun()};
document.addEventListener('pointerdown',e=>{scPt=e.target.closest?.('canvas[data-fx]');if(scPt){try{scPt.setPointerCapture(e.pointerId)}catch{}scTouch(e,false)}});
document.addEventListener('pointermove',e=>{if(scPt)scTouch(e,true)});
for(const k of['pointerup','pointercancel'])document.addEventListener(k,()=>{scPt=null});
const scTick=t=>{scRaf=0;let live=false;const go=t-scLast>30;for(const c of document.querySelectorAll('canvas[data-fx]')){const r=c.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight||r.left>=innerWidth||r.right<=0)continue;live=true;if(go)scDraw(c,t)}if(go)scLast=t;if(live)scRun()};
const scRun=()=>{if(!scRaf&&!document.hidden&&DRESS()&&!calm())scRaf=requestAnimationFrame(scTick)};
setInterval(scRun,700);
