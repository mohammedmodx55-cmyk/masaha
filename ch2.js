/* ===== الفصل الثاني: القبو (إعادة بناء كاملة) =====
   خريطة جديدة: صالة البداية، ممر الدخول، الغسيل (+السطح)، مخزن الوقود، العنبر الطويل (١٢ غرفة)،
   نفق الصرف، السجلات، الغرفة المحروقة، الغلايات، قاعة المولّد. */
const CH2=(()=>{
const W=58,H=36,FY=3.6,rnd=rng(2005),QL=(()=>{try{return localStorage.getItem('c2q')||'2'}catch(e){return '2'}})(),SAFE=QL==='0',TMAX=QL==='2'?4096:2048;
const cc=x=>(x+.5)*CS;
const BEDS=.0102,BEDR=0;
/* ---------- الخريطة ---------- */
const mkG=v=>Array.from({length:H},()=>Array(W).fill(v));
const L=[mkG('#'),mkG('#')],Z=[mkG(0),mkG(0)];
function carve(l,x0,x1,y0,y1,z,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){L[l][y][x]=c||'.';Z[l][y][x]=z}}
const set1=(x,y,c,z)=>{L[0][y][x]=c;Z[0][y][x]=z};
/* مناطق: 0 صالة، 1 محروق، 2 عنبر، 3 مولّد/غلايات/مخزن، 4 سجلات (منوّرة)، 5 نفق، 6 ممر الدخول، 7 غسيل، 8 السطح */
carve(0,5,10,11,15,0);carve(0,4,4,12,14,0,'P');                      // صالة البداية + حفرة المصعد
carve(0,12,14,12,14,3);set1(11,13,'B',0);                         // مخزن الوقود + بابه
carve(0,5,5,5,10,6);carve(0,2,9,1,4,7);                           // ممر الدخول + الغسيل
carve(0,8,8,16,20,2);carve(0,8,37,21,22,2);                       // وصلة + ممر العنبر الطويل
for(let k=0;k<6;k++){const x0=10+4*k;carve(0,x0,x0+2,17,19,2);set1(x0+1,20,'.',2);carve(0,x0,x0+2,24,26,2);set1(x0+1,23,k===5?'B':'.',2)}
set1(31,27,'H',3);                                                // الفتحة اللي في ضهر غرفة العمليات
carve(0,36,37,21,22,2,'S');                                       // رمل
carve(0,38,44,21,21,5,'T');                                       // نفق الصرف
carve(0,45,49,18,24,4);set1(47,25,'K',4);set1(47,26,'.',1);       // السجلات + بابها
carve(0,40,48,27,33,1);set1(39,31,'D',1);                         // الغرفة المحروقة + باب المولّد
carve(0,28,38,28,33,3);carve(0,25,26,30,32,3);set1(27,31,'B',3);  // قاعة المولّد + مصعد وراه
set1(31,34,'N',3);                                                // مكان يوسف
set1(49,30,'X',1);carve(0,50,54,28,32,3);                         // باب الغلايات + الغلايات
carve(1,2,9,1,4,8);                                               // السطح فوق الغسيل
const SOLID='#BSDXHN';
const isOpen=c=>c!=='#';
const cell=(l,x,y)=>(x<0||y<0||x>=W||y>=H)?'#':L[l][y][x];
const chOf=c=>c==='T'?1.35:HH;
const ZMAT=['wp','cb','wb','dp','wp','dp','wp','wb','wp'];
const ZCOL=[0xd9dcd6,0xb8aea4,0xcdc7c0,0xcfd2cc,0xe8e8e2,0xa9aca8,0xcdd0c9,0xc9c5bd,0xdcdcd6];
/* ---------- الحالة ---------- */
const F0=()=>({valve:0,ladder:0,storeOpen:0,jerry:0,cabOpen:0,key1:0,shovel:0,planks:0,placed:0,woodDone:0,gas:0,shards:0,shDone:0,lit:0,hunter:0,gkey:0,hot:0,punched:0,boil:0,rkey:0,forged:0,bomb:0,bombPl:0,cloth:0,clothLit:0,fuse:0,boom:0,sand:0,gate:0,fuelIn:0,power:0,msg1:0,msg2:0,msg3:0,opened:{},mir:{},got:{},cut:0,rkeyMsg:0});
const S={lvl:0,F:F0(),t:0,cut:null,chase:null,awake:0,wake:0,stepT:0,step:'',hid:null,pour:0};
let built=false,active=false,root,hid=[],matF=[],lights=[],colls=[],spots=[],waiters=[],fireSp=[],fade,hudT=0,debAll=[],bars={},dyn={},stepId='';
let fogCol0=0,shB=null;const fogOld=scene.fog.density,ambOld=ambient.intensity;
/* ---------- مواد ---------- */
function envMat(map,src,col,ns,vc){const m=phong(map,{vertexColors:vc!==false});m.side=THREE.DoubleSide;skin(m,src,col,ns);return m}
const emiM=[];function emi(m,hex){m.emissive=new THREE.Color(hex);emiM.push(m);return m}
function imgTex(src,cb,max){if(!src)return;const im=new Image();im.onload=()=>{let src2=im;if(max&&im.width>max){const c=document.createElement('canvas');c.width=c.height=max;c.getContext('2d').drawImage(im,0,0,max,max);src2=c}const t=new THREE.Texture(src2);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;cb(t)};im.src=src}
/* خامات الحيطان: Ch1 pipeline كأساس (مضمون)، وطبقة 2K فوقها لو الوضع العالي */
function wallM(k,col,ns,em){const m=new THREE.MeshPhongMaterial({map:WALLTEX[0],vertexColors:true,color:col,shininess:5,specular:0x0c0c0c,side:THREE.DoubleSide});emi(m,em||0x2c2f2c);
 if(SAFE||!window.TEX4||!TEX4[k]){skin(m,'plaster',col,ns);return m}
 imgTex(TEX4[k],t=>{t.anisotropy=8;m.map=t;m.needsUpdate=true},TMAX);imgTex(TEX4[k+'N'],t=>{t.anisotropy=8;m.normalMap=t;m.normalScale.set(ns||1,ns||1);m.needsUpdate=true},TMAX);return m}
const aoAt=(l,x,y)=>{let n=0;for(const[a,b]of[[-1,-1],[0,-1],[-1,0],[0,0]])if(!isOpen(cell(l,x+a,y+b)))n++;return 1-.07*n};
const metalM=()=>{const m=new THREE.MeshPhongMaterial({color:0x6a5a4a,shininess:18,specular:0x222222});skin(m,'metal2',0x8a7868,1);return m};
function addMesh(g,mat,x,y,z,cast){const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=!!cast;root.add(m);return m}
const col=(x0,z0,x1,z1,l)=>{const c={x0,z0,x1,z1,l};colls.push(c);return c};
const colC=(x,z,r,l)=>col(x-r,z-r,x+r,z+r,l);
function prop(kind,l,x,z,ry,r,sc,y0){const y=(l?FY:0)+(y0||0);let g=null;if(kind==='bed'&&window.PROPS3D&&PROPS3D.hosp_bed){g=p3inst('hosp_bed',BEDS,true);ry=(ry||0)+BEDR}else if(window.PROPS3D&&PROPS3D[kind])g=p3inst(kind,sc||1,true);else if(PROPGEO[kind]){g=new THREE.Mesh(PROPGEO[kind](),propMat);g.castShadow=true;g.receiveShadow=true}
 if(!g)return null;g.position.set(x,y,z);g.rotation.y=ry||0;root.add(g);if(r)colC(x,z,r,l);return g}
function lampC(l,x,z,colr,I,sz,o){const y=(l?FY:0)+HH-.35,s=glowSprite(colr,sz||1.3);s.position.set(x,y,z);root.add(s);const hz=glowSprite(colr,4.6);hz.position.set(x,y-.2,z);root.add(hz);const e={x,y:y-.1,z,l,col:colr,I,fl:false,seed:x*3+z,spr:s,hz,hzO:.16};Object.assign(e,o||{});lights.push(e);return e}
function lamp(l,x,z,I,o){const y=(l?FY:0)+HH-.12;let g=p3inst('fluorescent_lamp',1.15,false);if(!g)g=new THREE.Mesh(new THREE.BoxGeometry(1.2,.06,.14),new THREE.MeshBasicMaterial({color:0xdde8d8}));
 g.position.set(x,y,z);g.rotation.y=(Math.abs(x*7+z)%2<1)?0:Math.PI/2;root.add(g);const s=glowSprite(0xcfe6d0,1.5);s.position.set(x,y-.15,z);root.add(s);const e={x,y:y-.4,z,l,col:0xcfe9d6,I:I||.9,fl:false,seed:x*3+z,spr:s,hzO:0};Object.assign(e,o||{});lights.push(e);return e}
/* ---------- بناء الأدوار (حيطان صلبة + طبقة تحتها سودا) ---------- */
const faces2=[];
function buildLevel(l){const m=L[l],y0=l?FY:0,DIR=[[1,0],[-1,0],[0,1],[0,-1]];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=m[y][x],x0=x*CS,x1=x0+CS,z0=y*CS,z1=z0+CS,zt=Z[l][y][x];
  if(c==='#'){for(const[dx,dy]of DIR){const nx=x+dx,ny=y+dy,nc=cell(l,nx,ny);if(!isOpen(nc))continue;
    if(nc==='P'){const cx=(x+.5)*CS+dx*CS/2,cz=(y+.5)*CS+dy*CS/2,rx=dy,rz=-dx,h=CS/2;quad('c2pit',[cx-rx*h,-45,cz-rz*h],[cx+rx*h,-45,cz+rz*h],[cx+rx*h,HH,cz+rz*h],[cx-rx*h,HH,cz-rz*h],[dx,0,dy],0,0,1,1);continue}
    const cx=(x+.5)*CS+dx*CS/2,cz=(y+.5)*CS+dy*CS/2,rx=dy,rz=-dx,h=CS/2,tz=Z[l][ny][nx],top=chOf(nc),yt=y0+top,rv=.86+rnd()*.22,uo=rnd()*3,
      a=[cx-rx*h,y0,cz-rz*h],b=[cx+rx*h,y0,cz+rz*h],ua=(a[0]*rx+a[2]*rz)/CS+uo,ub=(b[0]*rx+b[2]*rz)/CS+uo;
    /* طبقة سودا صلبة وراء الحيطة (لو أي خامة فشلت ما يبانش اللي وراها) */
    {const o=.06,bx=-dx*o,bz=-dy*o;quad('c2bk',[a[0]+bx,y0,a[2]+bz],[b[0]+bx,y0,b[2]+bz],[b[0]+bx,yt,b[2]+bz],[a[0]+bx,yt,a[2]+bz],[dx,0,dy],0,0,1,1)}
    const ya=y0+Math.min(1.25,top*.45),A2=[a[0],ya,a[2]],B2=[b[0],ya,b[2]],cA=[a[0],yt,a[2]],cB=[b[0],yt,b[2]],o=.045,no=[dx*o,0,dy*o],mv=(p,k,yy)=>[p[0]+no[0]*k,yy,p[2]+no[2]*k],g0=.74*rv,g1=.96*rv;
    quad('c2t'+l,a,b,B2,A2,[dx,0,dy],ua*1.4,0,ub*1.4,(ya-y0)/2,[g0,g0,g1,g1]);
    quad('c2w'+l+'z'+tz,A2,B2,cB,cA,[dx,0,dy],ua,(ya-y0)/CS,ub,top/CS,[1.08*rv,1.08*rv,.9*rv,.9*rv]);
    if(top>2){const tc=[.7,.7,.7,.7],tn=[dx,0,dy],up=[0,1,0],dn=[0,-1,0];
     quad('c2tr'+l,mv(A2,1,ya-.07),mv(B2,1,ya-.07),mv(B2,1,ya+.05),mv(A2,1,ya+.05),tn,0,0,1,.1,tc);quad('c2tr'+l,mv(A2,1,ya+.05),mv(B2,1,ya+.05),mv(B2,0,ya+.05),mv(A2,0,ya+.05),up,0,0,1,.1,tc);quad('c2tr'+l,mv(A2,0,ya-.07),mv(B2,0,ya-.07),mv(B2,1,ya-.07),mv(A2,1,ya-.07),dn,0,0,1,.1,tc);
     quad('c2tr'+l,mv(a,1.5,y0),mv(b,1.5,y0),mv(b,1.5,y0+.17),mv(a,1.5,y0+.17),tn,0,0,1,.1,[.6,.6,.6,.6]);quad('c2tr'+l,mv(a,1.5,y0+.17),mv(b,1.5,y0+.17),mv(b,0,y0+.17),mv(a,0,y0+.17),up,0,0,1,.1,[.6,.6,.6,.6]);
     quad('c2tr'+l,mv(cA,2,yt-.16),mv(cB,2,yt-.16),mv(cB,2,yt),mv(cA,2,yt),tn,0,0,1,.1,[.35,.35,.35,.35]);quad('c2tr'+l,mv(cA,0,yt-.16),mv(cB,0,yt-.16),mv(cB,2,yt-.16),mv(cA,2,yt-.16),dn,0,0,1,.1,[.35,.35,.35,.35]);
     faces2.push({l,cx,cz,nx:dx,nz:dy,rx,rz,zt:tz,y0})}}continue}
  const ch=chOf(c);
  if(c!=='P')quad('c2f'+l,[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],[0,1,0],x0/2,z1/2,x1/2,z0/2,[aoAt(l,x,y+1),aoAt(l,x+1,y+1),aoAt(l,x+1,y),aoAt(l,x,y)]);
  quad('c2c'+l,[x0,y0+ch,z0],[x1,y0+ch,z0],[x1,y0+ch,z1],[x0,y0+ch,z1],[0,-1,0],x0/3,z0/3,x1/3,z1/3,[aoAt(l,x,y),aoAt(l,x+1,y),aoAt(l,x+1,y+1),aoAt(l,x,y+1)]);
  /* خطوة سقف بين النفق وجنبه */
  if(c!=='T')for(const[dx,dy]of DIR){const nc=cell(l,x+dx,y+dy);if(nc==='T'){const cx=(x+.5)*CS+dx*CS/2,cz=(y+.5)*CS+dy*CS/2,rx=dy,rz=-dx,h=CS/2;quad('c2tr'+l,[cx-rx*h,y0+1.35,cz-rz*h],[cx+rx*h,y0+1.35,cz+rz*h],[cx+rx*h,y0+HH,cz+rz*h],[cx-rx*h,y0+HH,cz-rz*h],[-dx,0,-dy],0,0,1,1,[.5,.5,.5,.5])}}}}
function addGeo2(key,mat,cast){const m=geoMesh(key,mat);if(m){m.receiveShadow=true;m.castShadow=!!cast;root.add(m)}return m}
const SB2={},LP={};let snLoad=0;
function snds(){if(!AC||snLoad||!window.SND2)return;snLoad=1;for(const k in SND2){try{const b=atob(SND2[k].split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);AC.decodeAudioData(u.buffer,buf=>{SB2[k]=buf},()=>{})}catch(e){}}}
function one(k,vol,rate){if(!AC||!SB2[k]||!SET.snd)return null;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SB2[k];s.playbackRate.value=rate||1;g.gain.value=vol;s.connect(g);g.connect(master);s.start();return{s,g}}
function loopTo(k,target,dt,rate){if(!AC||!SB2[k])return;let l=LP[k];if(!l){if(target<.004)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SB2[k];s.loop=true;g.gain.value=0;s.connect(g);g.connect(master);s.start();l=LP[k]={s,g,v:0}}
 l.v+=(target-l.v)*Math.min(1,dt*3);l.g.gain.value=l.v;if(rate)l.s.playbackRate.value=rate}
function stopLoops(){for(const k in LP){try{LP[k].s.stop()}catch(e){}delete LP[k]}}
/* ---------- بناء العالم ---------- */
const GEN={x:88.2,z:94.5},FIRE={x:cc(44),z:cc(30)},BOMBP={x:cc(39)+.9,z:cc(31)};
const xl=[0,1].map(()=>new THREE.PointLight(0xffe9c2,0,10,2));
function bloodTex(seed){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(seed);const gr=g.createRadialGradient(128,128,6,128,128,120);gr.addColorStop(0,'rgba(70,4,4,.95)');gr.addColorStop(.6,'rgba(50,3,3,.7)');gr.addColorStop(1,'rgba(30,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);for(let i=0;i<30;i++){g.fillStyle='rgba(55,4,4,'+(.3+r()*.5)+')';g.beginPath();g.arc(r()*256,r()*256,r()*14,0,7);g.fill()}return new THREE.CanvasTexture(c)}
function blood(x,z,s,seed){const t=bloodTex(seed||7),p=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));p.rotation.x=-Math.PI/2;p.rotation.z=rnd()*6;p.position.set(x,.025,z);root.add(p)}
function barsDoor(cx,cy,perp,lower,rusty){const g=new THREE.Group(),mt=metalM();if(rusty)mt.color.multiplyScalar(.85);
 for(let i=0;i<10;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(.07,2.9,.07),mt);r.position.set(0,1.45,-1.35+i*.3);r.castShadow=true;g.add(r)}
 [.3,1.3,2.4].forEach(y=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,3),mt);r.position.set(0,y,0);g.add(r)});
 if(lower){const p=new THREE.Mesh(new THREE.BoxGeometry(.06,1.0,2.95),mt);p.position.set(.01,.55,0);p.castShadow=true;g.add(p);const lk=new THREE.Mesh(new THREE.BoxGeometry(.2,.32,.2),mt);lk.position.set(-.12,1.3,.2);g.add(lk)}
 g.position.set(cc(cx),0,cc(cy));if(perp==='z')g.rotation.y=Math.PI/2;root.add(g);return g}
function curtain(x,z,ry,w,seed){const g=new THREE.Group(),r=rng(seed),fm=new THREE.MeshPhongMaterial({color:0x8a7f6e,side:THREE.DoubleSide,shininess:2});
 imgTex(window.TEX2&&TEX2.fabric,t=>{t.repeat.set(1,2);fm.map=t;fm.needsUpdate=true},1024);
 const n=Math.round(w/.34);for(let i=0;i<n;i++){const len=1.5+r()*1.2,ww=.18+r()*.1,sg=new THREE.PlaneGeometry(ww,len,2,6),p=sg.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.sin(p.getY(k)*3+i)*.05);sg.computeVertexNormals();
  const m=new THREE.Mesh(sg,fm);m.position.set(-w/2+i*(w/n)+ww/2,2.85-len/2,Math.sin(i*1.7)*.05);m.rotation.z=(r()-.5)*.08;m.castShadow=true;g.add(m)}
 const rail=new THREE.Mesh(new THREE.BoxGeometry(w,.04,.04),metalM());rail.position.y=2.88;g.add(rail);g.position.set(x,0,z);g.rotation.y=ry;root.add(g);return g}
function mirror(x,z,ry,id){const g=new THREE.Group(),fr=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.7,.07),metalM()),gl=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.55),new THREE.MeshPhongMaterial({color:0xaab4b8,specular:0xffffff,shininess:120,emissive:0x1c2224}));gl.position.z=.045;g.add(fr);g.add(gl);g.position.set(x,1.7,z);g.rotation.y=ry;root.add(g);dyn['mir'+id]={g,gl,x,z,ry};return g}
function plank(x,z,i){const m=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,.2),new THREE.MeshPhongMaterial({color:0x4a3524,shininess:2}));m.position.set(x,.1,z);m.rotation.y=rnd()*3;m.castShadow=true;root.add(m);return m}
function build(){if(built)return;built=true;root=new THREE.Group();root.visible=false;scene.add(root);
 buildLevel(0);buildLevel(1);xl.forEach(l=>root.add(l));
 for(let l=0;l<2;l++){const tm=envMat(FLOORTEX,'tile',0x93a39a,1.3);emi(tm,0x252825);addGeo2('c2t'+l,tm,true);addGeo2('c2tr'+l,envMat(WALLTEX[0],'plaster',0x77756f,1.4));
  for(let zt=0;zt<9;zt++)addGeo2('c2w'+l+'z'+zt,wallM(ZMAT[zt],ZCOL[zt],1.1),true)}
 {const mm=envMat(FLOORTEX,'tile',0x8e8d86,1.4);emi(mm,0x181a18);addGeo2('c2f0',mm);matF.push(mm);addGeo2('c2f1',wallM('wf',0xd8d0c4,1))}
 addGeo2('c2c0',wallM('rp',0xc4c2bc,1,0x222422));addGeo2('c2c1',wallM('rp',0xd0cdc7,1,0x222422));
 addGeo2('c2bk',new THREE.MeshBasicMaterial({color:0x040404,side:THREE.DoubleSide}));addGeo2('c2pit',new THREE.MeshBasicMaterial({color:0x020202,side:THREE.DoubleSide}));
 {const fg={p:[],n:[],u:[],i:[]};for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=L[0][y][x];if(c==='#'||c==='P')continue;const o=fg.p.length/3,x0=x*CS,z0=y*CS;fg.p.push(x0,0,z0+CS,x0+CS,0,z0+CS,x0+CS,0,z0,x0,0,z0);for(let k=0;k<4;k++)fg.n.push(0,1,0);fg.u.push(0,0,1,0,1,1,0,1);fg.i.push(o,o+1,o+2,o,o+2,o+3)}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(fg.p,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(fg.n,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(fg.u,2));bg.setIndex(fg.i);
  dyn.flood=new THREE.Mesh(bg,new THREE.MeshPhongMaterial({color:0x10181a,specular:0xaabbbb,shininess:110,transparent:true,opacity:.6,depthWrite:false}));dyn.flood.visible=false;root.add(dyn.flood)}
 [[-50,0x020202],[HH+.5,0x020202],[FY+HH+.5,0x020202]].forEach(([y,c])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));p.rotation.x=-Math.PI/2;p.position.set(W*CS/2,y,H*CS/2);root.add(p)});
 /* ديكالات (شقوق/بقع/دم) */
 {const r=rng(404);faces2.forEach(f=>{if(r()>.2)return;const q=r(),t=q<.2?6:q<.4?4:q<.55?3:q<.68?1:q<.76?2:q<.88?10+(r()*4|0):7+(r()*3|0),sz=t>=7?1.9:t===6?2.2:1.3,off=(r()-.5)*1.1,yy=f.y0+.7+r()*.7,
   ax=f.cx+f.rx*(off-sz/2)+f.nx*.015,az=f.cz+f.rz*(off-sz/2)+f.nz*.015,bx=f.cx+f.rx*(off+sz/2)+f.nx*.015,bz=f.cz+f.rz*(off+sz/2)+f.nz*.015;quad('c2d'+t,[ax,yy,az],[bx,yy,bz],[bx,yy+sz,bz],[ax,yy+sz,az],[f.nx,0,f.nz],0,0,1,1)});
  for(let t=1;t<=13;t++){const me=geoMesh('c2d'+t,new THREE.MeshPhongMaterial({map:DECT[t],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,shininess:2,specular:0x050505}));if(me){me.receiveShadow=true;root.add(me)}}}
 buildDeco();buildItems();F2spots();buildHumans();
 fade=document.getElementById('c2f')||(()=>{const d=document.createElement('div');d.id='c2f';d.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:5;transition:opacity .7s';document.body.appendChild(d);return d})();
}
function buildDeco(){const mt=metalM();
 /* --- الأبواب والقضبان --- */
 bars.store=barsDoor(11,13,'x',true,true);bars.op=barsDoor(31,23,'z',false,true);bars.alc=barsDoor(27,31,'x',false,true);bars.hole=barsDoor(31,27,'z',false,true);
 /* باب قاعة المولّد: حديد تسليح وخشب */
 {const g=new THREE.Group(),wm=new THREE.MeshPhongMaterial({color:0x4a3a2a,shininess:2});
  for(let i=0;i<7;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,3.4),mt);b.position.set(0,.3+i*.42,0);b.rotation.x=(i%2?.12:-.1);g.add(b)}
  for(let i=0;i<5;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.12,2.7,.34),wm);p.position.set(.1,1.4,-1.2+i*.6);p.rotation.z=(i-2)*.07;p.rotation.x=(i%2-.5)*.1;p.castShadow=true;g.add(p)}
  g.position.set(cc(39),0,cc(31));root.add(g);bars.D=g}
 /* باب الغلايات: صفيحة صدّية + بقعة صدا */
 {const g=new THREE.Group(),pm=metalM();pm.color.setHex(0x5a3f30);const pl=new THREE.Mesh(new THREE.BoxGeometry(.14,2.9,2.95),pm);pl.position.y=1.45;pl.castShadow=true;g.add(pl);
  const sc=document.createElement('canvas');sc.width=sc.height=128;const sg=sc.getContext('2d'),gr=sg.createRadialGradient(64,64,4,64,64,60);gr.addColorStop(0,'rgba(190,80,20,.95)');gr.addColorStop(.6,'rgba(130,50,15,.7)');gr.addColorStop(1,'rgba(90,40,10,0)');sg.fillStyle=gr;sg.fillRect(0,0,128,128);
  const rs=new THREE.Mesh(new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));rs.position.set(-.08,1.2,0);rs.rotation.y=-Math.PI/2;g.add(rs);const rs2=rs.clone();rs2.position.x=.08;rs2.rotation.y=Math.PI/2;g.add(rs2);
  g.position.set(cc(49),0,cc(30));root.add(g);bars.X=g;dyn.rust=[rs,rs2]}
 /* باب السجلات: ضلفة حديد بتتقفل */
 {const g=new THREE.Group(),pm=metalM(),pl=new THREE.Mesh(new THREE.BoxGeometry(2.95,2.9,.14),pm);pl.position.set(1.4,1.45,0);pl.castShadow=true;g.add(pl);g.position.set(cc(47)-1.5,0,cc(25));g.rotation.y=-Math.PI/2*.97;root.add(g);bars.K=g;dyn.kT=0}
 /* رمل الصرف */
 {const sm=new THREE.MeshPhongMaterial({color:0xa58a5e,shininess:2});skin(sm,'rough',0xb59a6a,1.2);const g=new THREE.SphereGeometry(3.7,26,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const n=Math.sin(p.getX(i)*3)*Math.cos(p.getZ(i)*2.7)*.12;p.setY(i,p.getY(i)*(1+n))}g.computeVertexNormals();const m=new THREE.Mesh(g,sm);m.scale.set(1,.86,1);m.position.set(37*CS,-.1,22*CS);m.castShadow=m.receiveShadow=true;root.add(m);bars.sand=m}
 /* --- صالة البداية: أسرّة + ستاير ممزقة + دم --- */
 [[20,34.9,0],[26,34.9,0],[31.6,34.9,0],[20,46.1,Math.PI],[26,46.1,Math.PI],[31.6,46.1,Math.PI]].forEach(([x,z,ry],i)=>{prop('bed',0,x,z,ry+Math.PI/2*0+(i%2?.04:-.03),.95,1);blood(x+(i%3-1)*.5,z+(z<40?1.6:-1.6),1.8+(i%2),20+i)});
 [[23,34.3,Math.PI/2,2.8],[28.8,34.3,Math.PI/2,2.8],[23,46.7,Math.PI/2,2.8],[28.8,46.7,Math.PI/2,2.8]].forEach(([x,z,ry,w],i)=>{const c=curtain(x,z,ry,w,31+i);const cx=x,cz=z+(z<40?1.4:-1.4);spots.push({id:'cut'+i,x:x,z:z+(z<40?1.2:-1.2),r:2.2,l:0,label:()=>F().cut?null:'قصّ قطعة قماش ✂',fn:()=>{const f=F();if(f.cut)return;f.cut=1;f.cloth=1;c.scale.y=.8;c.children.forEach((k,j)=>{if(j%3===0)k.visible=false});sfx.paper&&sfx.paper();say('قصّيت قطعة قماش من الستارة 🧵',2600);save()}})});
 /* حفرة المصعد الواقع (يسار البداية) */
 {
  [[11.9,37.2],[11.9,43.8]].forEach(([x,z])=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.3,3,.3),mt);p.position.set(x,1.5,z);root.add(p)});const t=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,6.9),mt);t.position.set(11.9,3,40.5);t.rotation.x=.05;root.add(t);
  const d1=new THREE.Mesh(new THREE.BoxGeometry(.12,2.7,1.5),mt);d1.position.set(12,1.3,38.2);d1.rotation.set(.1,0,.14);root.add(d1);const d2=d1.clone();d2.position.set(12.1,1.1,43);d2.rotation.set(-.2,0,-.2);root.add(d2);
  for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,3,5),new THREE.MeshBasicMaterial({color:0x050505}));c.position.set(12.4+i*.1,1.5,38+i*1.2);root.add(c)}
  rubbleAt(10.5,40.5,0);
  const wv='varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',wf='uniform float uT;varying vec3 vW;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float s=n(vec2(vW.z*4.+vW.x*5.,vW.y*.9+uT*7.))*.6+n(vec2(vW.z*11.,vW.y*2.2+uT*13.))*.4;float a=(.3+.6*s);vec3 c=mix(vec3(.05,.12,.14),vec3(.62,.76,.8),s*s);gl_FragColor=vec4(c,a);}';
  const wm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0}},vertexShader:wv,fragmentShader:wf}),ws=new THREE.Mesh(new THREE.PlaneGeometry(6.4,48),wm);ws.position.set(12.4,-21,40.5);ws.rotation.y=Math.PI/2;ws.visible=false;root.add(ws);dyn.water=ws;
  dyn.pool={visible:false}}
 /* --- مخزن الوقود --- */
 prop('crates',0,42.6,43.6,.2,.8);prop('cabinet',0,43.6,37.3,Math.PI,.55);prop('can',0,37.2,43.5,.3,.3);prop('tyre',0,37.5,37,0,.4);
 /* --- ممر الدخول + الغسيل --- */
 [[8,13.7,Math.PI],[11.5,13.7,Math.PI],[22.5,13.7,Math.PI],[26,13.7,Math.PI],[29,13.7,Math.PI],[8,4.4,0],[12,4.4,0],[20,4.4,0],[24.5,4.4,0],[28.5,4.4,0]].forEach(([x,z,ry],i)=>{prop('laundry',0,x,z,ry,.8,.62);blood(x,z+(z<8?1.4:-1.4),1.6,40+i)});
 for(let i=0;i<14;i++){const x=8+rnd()*20,z=5+rnd()*8;if(z>8&&x>14&&x<19)continue;prop('trashbag',0,x,z,rnd()*6,0,1);blood(x,z,1.2,60+i)}
 {const vp=p3inst('valve',1.15,true);if(vp){vp.position.set(19.6,1.1,2.1);vp.rotation.y=0;root.add(vp);dyn.valve=vp;const hp=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,3.2,10),mt);hp.rotation.z=Math.PI/2;hp.position.set(19.6,.5,2.4);root.add(hp)}}
 {const lm=p3inst('ladder',.54,true);if(lm){lm.position.set(6.7,0,7.5);lm.rotation.y=-Math.PI/2;lm.visible=false;root.add(lm);dyn.ladder=lm}}
 rubbleAt(0,0,0);
 /* --- السطح (فوق الغسيل) --- */
 prop('desk',1,24,9,Math.PI/2,.9);prop('cabinet',1,27,4.5,Math.PI,.5);prop('crates',1,8,12,.2,.8);{const lm=p3inst('ladder',.54,true);if(lm){lm.position.set(6.7,FY,7.5);lm.rotation.y=-Math.PI/2;root.add(lm)}}
 /* --- العنابر: ١٢ غرفة --- */
 for(let k=0;k<6;k++){const cx=cc(11+4*k);
  [[17,0],[24,1]].forEach(([y0,s])=>{const cz=cc(y0+1),idx=s*6+k,op=(s===1&&k===5);
   if(op){const t=prop('desk',0,cx,cz,0,1,1.4);prop('cabinet',0,cx-3.2,cz-2.7,0,.5);blood(cx,cz,3.2,90);return}
   const bedZ=s?cz+2.6:cz-2.6;prop('bed',0,cx-2.5,bedZ,s?Math.PI:0,.95);prop('bed',0,cx+.7,bedZ,s?Math.PI:0,.95);blood(cx-2.5,bedZ+(s?-1.4:1.4),2.2,100+idx);
   const dz=s?cz+3.9:cz-3.9,dr=prop('cabinet',0,cx+3.1,dz,s?Math.PI:0,.5);
   spots.push({id:'dr'+idx,x:cx+3.1,z:dz+(s?-1.2:1.2),r:1.9,l:0,label:()=>F().opened[idx]?null:'افتح الدرج',fn:()=>openDrawer(idx)});
   spots.push({id:'bed'+idx,x:cx-2.5,z:bedZ+(s?-1.3:1.3),r:1.7,l:0,label:()=>S.hid?null:'اختبئ تحت السرير',fn:()=>hideBed(cx-2.5,bedZ,s)});
   curtain(cx-.9,bedZ+(s?-1.6:1.6),0,2.6,70+idx);
   if(idx%3===0)prop('wheelchair',0,cx+2.8,cz+(s?-.5:.5),idx,.5);
  })}
 /* --- الغرفة المحروقة --- */
 {const mm=[[120.12,84.5,Math.PI/2],[146.88,84.5,-Math.PI/2],[120.12,99.5,Math.PI/2],[146.88,99.5,-Math.PI/2]];mm.forEach(([x,z,ry],i)=>{mirror(x,z,ry,i);spots.push({id:'mir'+i,x:x+(x<130?1.1:-1.1),z,r:1.6,l:0,label:()=>F().mir[i]?null:'اكسر قطعة من المرايا 🪞',fn:()=>{const f=F();f.mir[i]=1;f.shards++;sfx.shatter&&sfx.shatter(x,z);vibe(40);say('قطعة زجاج في إيدك 🪞',2400);dyn['mir'+i].gl.scale.set(1,.55,1);dyn['mir'+i].gl.position.y=-.35;save()}})});}
 [[121.4,94.2],[145.4,88.4],[132,82.4],[138.5,100.6],[122.2,87]].forEach(([x,z],i)=>{const m=plank(x,z,i);spots.push({id:'pl'+i,x,z,r:1.7,l:0,vis:()=>!F().got['pl'+i],label:()=>F().got['pl'+i]?null:'خد خشبة 🪵',fn:()=>{const f=F();f.got['pl'+i]=1;m.visible=false;f.planks++;sfx.ping();say('خشبة 🪵 ('+f.planks+'/5)',2200);save()}});m.userData.pid='pl'+i;dyn['pl'+i]=m});
 [['furnace_door',123,95,0,.5,.55],['furnace_door',146.5,92,-Math.PI/2,.5,.6],['extinguisher',121.5,83.2,Math.PI/2,0,1]].forEach(([k,x,z,ry,r,sc])=>{const g=prop(k,0,x,z,ry,r,sc);if(g&&k==='extinguisher')g.position.y+=1.1});
 for(let i=0;i<9;i++)blackBlot(121+rnd()*25,83+rnd()*18,2+rnd()*2.5);
 /* --- السجلات --- */
 prop('desk',0,cc(47)+.4,cc(19)+1,0,.9);[[136.2,57],[136.2,63],[136.2,69]].forEach(([x,z])=>prop('cabinet',0,x,z,Math.PI/2,.5));[[148.8,57],[148.8,64],[148.8,70]].forEach(([x,z])=>prop('cabinet',0,x,z,-Math.PI/2,.5));prop('crates',0,141,72.3,.3,.8);
 /* --- الغلايات --- */
 {const g=p3inst('boiler',.27,true)||p3inst('water_tank',.016,true);if(g){g.position.set(158,0,86.5);g.rotation.y=Math.PI/2;root.add(g)}colC(158,86.5,1.8,0);prop('cabinet',0,162.8,92,-Math.PI/2,.5);prop('crates',0,153,94,.3,.8)}
 /* --- قاعة المولّد --- */
 {const gm=metalM();gm.color.setHex(0x3c3c40);const bx=(w,h,d,x,y,z,mm)=>addMesh(new THREE.BoxGeometry(w,h,d),mm||gm,x,y,z,true),gx=GEN.x,gz=GEN.z;
  const gg=genMesh();if(gg){gg.g.position.set(gx,0,gz);gg.g.rotation.y=-Math.PI/2;root.add(gg.g);dyn.gen2=gg}else{bx(1.7,1.5,4.2,gx,.75,gz)}
  col(gx-2.3,gz-1.2,gx+2.4,gz+1.2,0);
  const lm=new THREE.MeshBasicMaterial({color:0x330000});dyn.genLamp=addMesh(new THREE.SphereGeometry(.1,8,8),lm,gx+.3,1.62,gz+1.05);dyn.genLampM=lm;
  const g2=p3inst('boiler',.27,true);if(g2){g2.position.set(gx-1.2,0,gz+4.6);root.add(g2);colC(gx-1.2,gz+4.6,1.8,0)}
  /* مصعد وراه (مبين من القضبان) */
  const em=new THREE.MeshBasicMaterial({color:0x1b2220});dyn.elevM=em;const el=new THREE.Mesh(new THREE.PlaneGeometry(5.5,2.8),em);el.position.set(75.2,1.4,cc(31));el.rotation.y=Math.PI/2;root.add(el);
  const ej=new THREE.Mesh(new THREE.BoxGeometry(.1,2.8,.12),mt);ej.position.set(75.3,1.4,cc(31));root.add(ej);
  /* فتحة ضهر غرفة العمليات: ركام + حديد */
  rubbleAt(94.5,85.3,2.6);rubbleAt(94.5,79.5,2.4)}
 /* --- مصابيح ثابتة --- */
 buildLamps();
}
function genMesh(){const G=window.GEN2;if(!G)return null;const u8=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u};
 const mk=o=>{const g=new THREE.BufferGeometry(),p=u8(o.p),n=u8(o.n),c=u8(o.c),i=u8(o.i);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p.buffer),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(new Int8Array(n.buffer),v=>v/127),3));g.setAttribute('color',new THREE.BufferAttribute(Float32Array.from(c,v=>v/255),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(i.buffer),1));return g};
 const mat=new THREE.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x3a3a3a}),g=new THREE.Group(),st=new THREE.Mesh(mk(G.static),mat),sp=new THREE.Mesh(mk(G.spin),mat);st.castShadow=st.receiveShadow=sp.castShadow=sp.receiveShadow=true;sp.position.fromArray(G.pivot);g.add(st);g.add(sp);return{g,st,sp,v:0}}
function rubbleAt(x,z,s){if(!s)return;const m=new THREE.MeshPhongMaterial({color:0x4d4a45,shininess:3});skin(m,'rough',0x6a665e,1);for(let i=0;i<12;i++){const q=.3+rnd()*.6,b=new THREE.Mesh(new THREE.BoxGeometry(q*(.8+rnd()),q*(.5+rnd()*.7),q*(.8+rnd())),m);b.position.set(x+(rnd()-.5)*s,q*.3,z+(rnd()-.5)*s);b.rotation.set(rnd()*3,rnd()*3,rnd()*3);b.castShadow=b.receiveShadow=true;root.add(b)}}
function blackBlot(x,z,s){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);const p=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));p.rotation.x=-Math.PI/2;p.position.set(x,.03,z);root.add(p)}
function buildLamps(){
 /* الصالة: نور ناعم خافت */
 lampC(0,cc(7),cc(13),0xe8dcc0,.5,1.1,{id:'hall'});lamp(0,cc(7)-1.5,cc(13)-.5,.45);
 /* الغسيل: نور في آخر الممر الضلمة */
 lampC(0,cc(5),cc(2),0xf0e6d0,.75,1.4,{id:'laun'});lampC(0,cc(8),cc(2),0xff3b2a,.3,.8);
 lampC(1,cc(5),cc(2),0xe0d8c8,.45,1.1);
 /* ممر العنبر: أضواء صغيرة حمرا/بيضا بتظهر بعد شوية */
 for(let j=0;j<8;j++)lampC(0,cc(9+j*4),cc(21)+1.5,j%2?0xff4a3a:0xd8dcd8,.32,.55,{late:1,hzO:.09});
 for(let k=0;k<6;k++){lampC(0,cc(11+4*k),cc(17),k%2?0xff4a3a:0xd0d4d0,.22,.5,{late:1,hzO:.07});lampC(0,cc(11+4*k),cc(26),k%2?0xd0d4d0:0xff4a3a,.22,.5,{late:1,hzO:.07})}
 /* المحروق: ضوء خافت */
 lampC(0,cc(44),cc(28),0xffa860,.28,.9,{id:'burn'});
 /* السجلات: منوّرة */
 [[46,19],[48,19],[46,23],[48,23]].forEach(([x,y])=>lamp(0,cc(x),cc(y),1.7,{noPw:0}));lampC(0,cc(47),cc(21),0xfff2dc,.7,1.2);
 /* الغلايات: أحمر خافت */
 lampC(0,cc(52),cc(30),0xff3b2a,.4,1,{id:'boil'});
 /* القاعة: لمبة حمرا */
 lampC(0,cc(31),cc(30),0xff3b2a,.4,1,{id:'gen',noPw:1});
 /* نور كامل بعد تشغيل المولّد: لمبات بيضا كتير */
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=L[0][y][x];if(c==='#'||c==='T'||c==='S'||(x%3!==1)||(y%3!==1))continue;lampC(0,cc(x),cc(y),0xf2f4ef,1.15,1.5,{pw:1,hzO:.05})}
 /* نار المحروق */
 {const fl=glowSprite(0xff7a28,3.4);fl.position.set(FIRE.x,1.1,FIRE.z);root.add(fl);const f2=glowSprite(0xffc060,1.7);f2.position.set(FIRE.x,1.3,FIRE.z);root.add(f2);fl.visible=f2.visible=false;dyn.fire=[fl,f2];
  const e={x:FIRE.x,y:1.2,z:FIRE.z,l:0,col:0xff7a2a,I:1.7,fl:false,fire:1,off:1,seed:5,spr:fl,hzO:0};lights.push(e);dyn.fireL=e}
}
/* ---------- الورق والقصص ---------- */
const F=()=>S.F;
const STORY=[['سلمى — ٩ سنين','اسمي سلمى. كنت برسم على الحيطة بصباعي لما الدكتور يسيبنا… قالي الرسم بيهدّيني. بعد الحقنة الأخيرة مبقتش فاكرة شكلي. فاكرة بس إن فيه ولد صغير كان بيمسك إيدي في الضلمة وبيقول «أنا معاكي».'],
 ['عمر — ١١ سنة','اسمي عمر. أنا اللي كنت بعدّ الأسرّة كل ليلة: ١١. الدكتور كان بيقولنا إن العدد لازم يفضل ثابت. مرة واحد منا اتنقل بعيد وفضلنا نصرخ لحد ما رجّعوه. من يومها فهمت: إحنا مبنعرفش ننام لوحدنا.'],
 ['ليلى — ٨ سنين','اسمي ليلى. كنت بخاف من الضلمة، فالدكتور حطّ لي لمبة حمرا صغيرة جنب السرير. كل ما اللمبة تنطفي أصحى ألاقي الأسرّة اللي جنبي فاضية. اتعودت أبقى أنا اللي مستنية.'],
 ['كريم — ١٢ سنة','اسمي كريم. أنا اللي كسرت الستارة دي. كنت عايز أشوف ورا… الدكتور كان بيقعد وراها يكتب فينا. شفت دفتره: كان بيكتب «يوسف بيرد على النداء أسرع من الباقيين». معرفتش يوسف ده مين.'],
 ['منة — ١٠ سنين','اسمي منة. فيه ولد كان بييجي لنا أول كل شهر… يقعد وسطنا ساعة وبعدين الدكتور ياخده. كنا بنتخانق مين يمسك إيده. وبعد ما بيمشي كنا بنحس بوجع في صدرنا من غير سبب.'],
 ['آدم — ٩ سنين','اسمي آدم. مفتاح الأدراج كان في جيب الدكتور… بس مرة نسيه. لقيته. قفلت عليه الدرج وحطّيته في آخر درج. لو حد بيقرا ده: خد بالك، الدكتور كان بيحب يعمل التجارب في الأوضة اللي في الآخر.'],
 ['ياسمين — ١١ سنة','اسمي ياسمين. بعد الحقنة بتاعة الخميس بتبقى إيدي تقيلة وبسمع أصوات الباقيين في راسي. الدكتور بيسميها «الرابط». أنا مش عايزة الرابط. عايزة بس أروح.'],
 ['هشام — ١٣ سنة','اسمي هشام. أنا أكبرهم. حاولت أهرب مرتين… في الأولى رجعوني. في التانية وصلت لنفق الصرف. الرمل كان لسه سايب. الدكتور قفله بعدها. بس أنا لسه فاكر الطريق.'],
 ['نور — ٧ سنين','اسمي نور. أنا أصغرهم. كنت بسمع صوت خبط تحت الأرض كل ليلة: تك… تك… تك. الدكتور قالي ده الغلايات. بس الغلايات مبتخبطش بالإيقاع ده.'],
 ['مروان — ١٠ سنين','اسمي مروان. عرفت إيه التجربة: الدكتور عايز يعرف الأخوات بيحبوا بعض إزاي. جاب ولد يتمّ وقاله إحنا إخواته… وبعدين شاف إحنا هنعمل إيه لما يضيع. أنا مش أخوه. بس وجعني لما اتاخد.'],
 ['رنا — ٩ سنين','اسمي رنا. آخر حاجة فاكراها: النار، والنور وهو بيرجع، وإحساس إن كل واحد فينا بقى حته من التاني. محدش فينا بقى بني آدم بعد كده… بس لسه بنسمع كلمة «أنا معاكو».']];
const NOTES={
 d1:{title:'مفكرة د. منير — ١',text:'<b>٣ مارس:</b><br>بدوّر على يوسف من أسابيع ومش لاقيه. آخر مرة اتشاف كان نازل القبو. النهارده وصل أخوه… سبته يدخل يدوّر معايا. وجوده هيخليني أشوف يوسف بيتصرف إزاي لما يسمع صوته.'},
 d2:{title:'مفكرة د. منير — ٢',text:'<b>٩ مارس:</b><br>الأطفال بيدوروا على بعض في الضلمة. أي صوت واطي بيرجّعهم لبعض. كل ما التجربة تقدّم، الرابط بينهم بيزيد. وأنا لسه مش لاقي يوسف.'},
 d3:{title:'مفكرة د. منير — ٣',text:'<b>١٤ مارس:</b><br>أخو يوسف ماشي في القبو دلوقتي. بسمع خطواته من فوق. لو لقى يوسف أكون وصلت للنتيجة اللي عايزها. لو مالقاهوش… هكمل أنا.'},
 b1:{title:'ورقة صيانة — الغلايات',text:'<b>تحذير:</b><br>باب الغلايات صدّى من الحرارة والرطوبة. المفتاح اتكسر في القفل مرة، وبنحتاج نسخة جديدة. المخزن الحديد محتاج مفتاح تاني.'},
 r1:{title:'محضر رسمي رقم ٤١٧',text:'<b>مصحة الأمل — محضر اختفاء:</b><br>اتبلّغ عن اختفاء ١١ طفلًا من عنبر الأطفال بالقبو ليلة الحريق. لم يُعثر على جثث. لم يُعثر على شهود. الغرفة مقفولة من الداخل. تم إغلاق التحقيق بقرار إداري.'},
 r2:{title:'كشف المختفين',text:'<b>الأسماء المسجلة:</b><br>سلمى · عمر · ليلى · كريم · منة · آدم · ياسمين · هشام · نور · مروان · رنا.<br>تحت الكشف بخط يد مختلف: «والعدد الحقيقي ١٢ — واحد ما اتسجلش».'},
 r3:{title:'ملف د. منير — «الرابط»',text:'<b>ملف بحث سري — الفصل الأول والتاني:</b><br>أنا الدكتور منير. حاولت أفهم إزاي الأطفال بيتعلقوا ببعض… إحساس الأخوّة. جبت ١١ طفل من الأيتام وعزلتهم في القبو. ساعات بيحقنوا، وساعات بيتخيفوا، وساعات بيتجمعوا في الضلمة.<br>بس كان ناقص حلقة. جبت يوسف.<br>يوسف ماكانش مريض. كان تجربتي. قلت للأطفال إنه أخوهم، وفضلت أراقب هم بيحبوه إزاي، وبيدوروا عليه لما يختفي، وبيتصرفوا إزاي لما يضيع. كل مرة أخبّيه ويبقوا أكتر وحشية وأكتر تعلق.<br>التجارب غيّرتهم. الحقن، الضلمة، النور اللي بيندهلهم… بقوا حاجة تانية. كبروا وحوش، من غير ما يبطلوا يدوروا على «أخوهم».<br>ليلة الحريق المولّد انفجر. الأطفال اختفوا، وأنا ما حاولتش أدوّر عليهم. أنا حاولت أحافظ على يوسف.<br>دلوقتي يوسف اختفى من تاني. وأخوه الحقيقي — إنت — نزل يدوّر عليه. وده بالظبط اللي كنت محتاجه لتجربتي الأخيرة.'}};
function openDrawer(idx){const f=F();if(f.opened[idx])return;f.opened[idx]=1;sfx.creak(P.x,P.z);const s=STORY[idx];let ex='';
 if(idx===4){f.key1=1;ex='<br><br><b>لقيت: مفتاح صغير 🔑</b>'}if(idx===8){f.shovel=1;ex='<br><br><b>لقيت: جاروف 🪏</b>'}
 sfx.paper&&sfx.paper();showPaper({title:s[0],text:'<b>'+s[0]+'</b><br>'+s[1]+ex,x:P.x,z:P.z,k:'note'});save()}
function readNote(id){const n=NOTES[id];sfx.paper&&sfx.paper();showPaper({title:n.title,text:n.text,x:P.x,z:P.z,k:'note'})}
function hideBed(x,z,s){S.hid={px:P.x,pz:P.z,x,z};P.x=x;P.z=z;P.eye=.32;P.crouch=false;P.pitch=-.05;P.light=false;$('btnL').classList.remove('on');say('اتخبّيت تحت السرير… فضل ساكت 🤫',2600)}
function exitBed(){const h=S.hid;S.hid=null;if(h){P.x=h.px;P.z=h.pz}P.eye=1.6}
/* ---------- الأغراض (على الأرض) ---------- */
const ITEMS2=[
 {id:'crowbar',k:'crowbar',l:1,x:24.2,z:9.1,y:.96,name:'عتلة 🔧'},{id:'d1',k:'note',l:1,x:24.9,z:8.5,y:.96,note:'d1'},
 {id:'jerry',k:'jerry',l:0,x:39.6,z:43.6,y:.02,name:'جركن وقود ⛽',vis:()=>F().storeOpen},
 {id:'d2',k:'note',l:0,x:24,z:41.6,y:.05,note:'d2'},{id:'d3',k:'note',l:0,x:60,z:65.8,y:.05,note:'d3'},
 {id:'rkey',k:'rkey',l:0,x:155.5,z:90,y:.05,name:'مفتاح صدّي 🗝️'},{id:'b1',k:'note',l:0,x:160.5,z:94,y:.05,note:'b1'},
 {id:'r1',k:'note',l:0,x:141.8,z:58.7,y:1.0,note:'r1'},{id:'r2',k:'note',l:0,x:143.4,z:58.2,y:1.0,note:'r2'},{id:'r3',k:'note',l:0,x:142.5,z:60,y:.05,note:'r3'},
 {id:'gkey',k:'gkey',l:0,x:0,z:0,y:.05,name:'مفتاح المولّد 🔑',vis:()=>F().hunter&&!F().gkey}];
const JS=.45;
function buildItems(){ITEMS2.forEach(d=>{const g=new THREE.Group();let m;const bm=()=>new THREE.MeshPhongMaterial({color:0x7d6a58,shininess:6});
 if(d.k==='crowbar')m=new THREE.Mesh(merge([Bx(.04,.04,.9,0,0,0,0x7d3a22),Bx(.04,.04,.2,0,0,.5,0x7d3a22,0)]),new THREE.MeshBasicMaterial({vertexColors:true}));
 else if(d.k==='jerry'){const j=p3inst('gas_tank',JS,true);m=j||new THREE.Mesh(merge([Bx(.35,.45,.18,0,.22,0,0xaa2a1a),Bx(.1,.08,.1,.1,.5,0,0x222222)]),new THREE.MeshBasicMaterial({vertexColors:true}))}
 else if(d.k==='rkey'||d.k==='gkey')m=new THREE.Mesh(merge([{g:new THREE.TorusGeometry(.09,.03,6,12),x:-.1,y:0,z:0,c:d.k==='rkey'?0x6a3a22:0xd8b84a},Bx(.3,.04,.04,.1,0,0,d.k==='rkey'?0x6a3a22:0xd8b84a),Bx(.04,.1,.04,.2,-.06,0,d.k==='rkey'?0x6a3a22:0xd8b84a)]),new THREE.MeshBasicMaterial({vertexColors:true}));
 else m=new THREE.Mesh(new THREE.BoxGeometry(.4,.02,.5),new THREE.MeshPhongMaterial({color:0xcfc8b0,shininess:2}));
 g.add(m);const gs=glowSprite(d.k==='note'?0xfff0c8:0xffd9a0,1.3);gs.material.opacity=0;g.add(gs);d.glow=gs;
 g.position.set(d.x,(d.l?FY:0)+d.y+.1,d.z);if(d.k!=='note')g.rotation.y=rnd()*6;root.add(g);d.mesh=g;d.on=true;g.visible=d.vis?!!d.vis():true})}
function F2spots(){
 spots.push({id:'valve',x:19.6,z:3.5,r:2.3,l:0,label:()=>F().valve?null:'لف المحبس 🔄',fn:()=>{const f=F();f.valve=1;S.awake=1;if(dyn.ladder)dyn.ladder.visible=true;f.ladder=1;dyn.water.visible=true;dyn.pool.visible=true;one('valve_open',.9)||sfx.creak(19,3);shake=Math.max(shake,.3);vibe([40,30,60]);say('الماسورة زنّت… وسمعت حديد بيتحرك فوق، وحاجة اتحركت في الضلمة 😨',4200);wakeWaiters();save()}});
 spots.push({id:'up',x:7.9,z:7.5,r:2.3,l:0,label:()=>F().ladder?'اطلع السلم 🪜':null,fn:()=>startClimb(1)});
 spots.push({id:'down',x:7.9,z:7.5,r:2.3,l:1,label:()=>'انزل السلم 🪜',fn:()=>startClimb(0)});
 spots.push({id:'storeDoor',x:31.6,z:40.5,r:2.2,l:0,label:()=>F().storeOpen?null:'افتح الباب',fn:()=>{const f=F();if(!f.crowbar){say('السلسلة صدّيانة وتقيلة… مش هتتحرك بإيدي',3200);sfx.click();return}f.storeOpen=1;bars.store.visible=false;sfx.shatter(34.5,40.5);vibe([60,30,100]);shake=Math.max(shake,.4);L[0][13][11]='.';say('كسرت السلسلة والباب اتفتح',2600);if(dyn.fl2)0;save()}});
 spots.push({id:'cab',x:43.6,z:39.2,r:2.2,l:0,label:()=>F().storeOpen&&!F().cabOpen?'افتح الدولاب 🗄️':null,fn:()=>{const f=F();if(!f.forged){say('القفل الصدّي ثابت… محتاج مفتاحه',3000);sfx.click();return}f.cabOpen=1;f.bomb=1;sfx.unlock&&sfx.unlock();one('knock',.5,.7);say('لقيت أسطوانة تقيلة غريبة… مش عارف إيه دي 📦',3600);save()}});
 spots.push({id:'sand',x:103.8,z:66,r:3.6,l:0,label:()=>F().sand?null:(F().shovel?'شيل الرمل بالجاروف 🪏':'الرمل ماليه الممر'),fn:()=>{const f=F();if(!f.shovel){say('رمل كتير مسدّ الممر… محتاج حاجة تشيله',3000);return}f.sand=1;bars.sand.visible=false;for(let y=21;y<=22;y++)for(let x=36;x<=37;x++)L[0][y][x]='.';sfx.step&&sfx.step(.3);one('knock',.4,1.4);shake=Math.max(shake,.2);say('شيلت الرمل… النفق ظاهر ورا 🕳️',3000);save()}});
 spots.push({id:'fire',x:FIRE.x,z:FIRE.z,r:3,l:0,opt:fireOpt,label:()=>{const o=fireOpt();return o?o[0]:null},fn:()=>{const o=fireOpt();if(o)o[1]()}});
 spots.push({id:'boil',x:145.7,z:cc(30),r:2.3,l:0,label:()=>F().boil?null:'افتح الباب 🚪',fn:()=>{const f=F();
  if(!f.punched){if(!f.hot){say('الصدا متحجّر على الباب',3200);sfx.click();return}f.punched=1;sfx.shatter(148.5,90);dyn.rust.forEach(r=>r.visible=false);vibe([60,30,60]);say('خرمت الصدا بالجاروف السخن',2600);save();return}
  if(!f.key1){say('ناقص مفتاح',2400);sfx.click();return}f.boil=1;L[0][30][49]='.';bars.X.visible=false;sfx.unlock&&sfx.unlock();one('knock',.6,.8);say('الباب اتفتح',2200);save()}});
 spots.push({id:'bomb',x:121.6,z:cc(31),r:2.3,l:0,label:()=>{const f=F();if(f.bomb&&!f.bombPl)return'ضع الأسطوانة هنا 📦';if(f.bombPl&&!f.fuse&&f.clothLit)return'ضع القماشة المشتعلة 🔥';return null},fn:()=>{const f=F();
  if(f.bomb&&!f.bombPl){f.bombPl=1;f.bomb=0;dyn.bombM.visible=true;sfx.thud&&sfx.thud();if(!f.msg3){f.msg3=1;say('دي قنبلة… محتاج حاجة تولّعها — قماش',4600)}save();return}
  if(f.bombPl&&f.clothLit&&!f.fuse){f.fuse=1;f.clothLit=0;S.fuseT=24;dyn.fuseSp.visible=true;sfx.ping();say('اجري بعيد!!! 🏃',4000);vibe([100,50,100])}}});
 spots.push({id:'gen',x:92,z:GEN.z,r:3,l:0,label:()=>{const f=F();if(!f.gate)return null;return f.fuelIn?'شغّل المولّد ⚡':'املا الوقود ⛽'},fn:()=>{const f=F();if(!f.fuelIn){if(!f.jerry){say('محتاج الجركن',2200);return}f.fuelIn=1;sfx.unlock&&sfx.unlock();one('knock',.6,.8);say('ملّيت المولّد وقود ⛽',2200);return}
  if(!f.gkey){say('ناقص مفتاح',2400);sfx.click();return}startFinale()}});
 spots.push({id:'bedOut',x:0,z:0,r:999,l:0,hidden:1,label:()=>S.hid?'اطلع من تحت السرير':null,fn:exitBed});
 /* مجسمات النار الصغيرة */
 const bm=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.6,10),new THREE.MeshPhongMaterial({color:0x5a2a22,shininess:8}));bm.rotation.z=Math.PI/2;bm.position.set(120.8,.3,cc(31)+.4);bm.visible=false;root.add(bm);dyn.bombM=bm;
 const fs=glowSprite(0xff9a40,1.2);fs.position.set(120.8,.5,cc(31)+.4);fs.visible=false;root.add(fs);dyn.fuseSp=fs;
 const wp=new THREE.Group();for(let i=0;i<5;i++){const p=plank(0,0,i);p.visible=false;p.position.set(FIRE.x+(i%2?.3:-.3)+(rnd()-.5)*.3,.1+i*.09,FIRE.z+(rnd()-.5)*.4);p.rotation.y=i*1.2;wp.add(p);root.remove(p)}root.add(wp);dyn.wood=wp;
 dyn.shardM=[];[[-1.7,-1.7],[1.7,-1.7],[-1.7,1.7],[1.7,1.7]].forEach(([dx,dz])=>{const sh=new THREE.Mesh(new THREE.TetrahedronGeometry(.16),new THREE.MeshPhongMaterial({color:0xcfe0e6,specular:0xffffff,shininess:120,emissive:0x203038}));sh.position.set(FIRE.x+dx,.15,FIRE.z+dz);sh.visible=false;root.add(sh);dyn.shardM.push(sh)});
}
function fireOpt(){const f=F();
 if(f.lit){if(f.shovel&&!f.hot)return['سخّن الجاروف في النار 🔥',()=>{f.hot=1;sfx.ping();one('fire',.5,1.4);say('الجاروف بقى أحمر من السخونة',2400);save()}];
  if(f.rkey&&!f.forged)return['سخّن المفتاح في النار 🔥',()=>{f.forged=1;sfx.unlock&&sfx.unlock();say('المفتاح اتصلّح',2400);save()}];
  if(f.cloth&&!f.clothLit)return['ولّع القماشة 🔥',()=>{f.clothLit=1;sfx.ping();say('القماشة ولّعت',2200);save()}];return null}
 if(f.planks>0&&!f.woodDone)return['ضع الخشب 🪵',()=>{f.placed+=f.planks;f.planks=0;sfx.thud&&sfx.thud();showWood();if(f.placed>=5){f.woodDone=1;if(!f.msg1){f.msg1=1;say('محتاج زجاج مكسور',4200)}}else say('الخشب في النص ('+f.placed+'/5)',2200);save()}];
 if(f.woodDone&&!f.gas&&f.jerry)return['صبّ شوية بنزين ⛽',()=>{f.gas=1;sfx.creak(FIRE.x,FIRE.z);say('رشّيت بنزين على الخشب',2400);blackBlot(FIRE.x,FIRE.z,3.2);save()}];
 if(f.woodDone&&f.gas&&f.shards>0&&(f.shPl||0)<4)return['ضع قطع الزجاج 🪞',()=>{f.shPl=(f.shPl||0)+f.shards;f.shards=0;showWood();sfx.ping();if(f.shPl>=4){f.shDone=1;say('الزجاج في الأركان',2200)}save()}];
 return null}
function showWood(){const f=F();dyn.wood.children.forEach((p,i)=>p.visible=i<f.placed);dyn.shardM.forEach((s,i)=>s.visible=i<(f.shPl||0))}
const HG={},HT={},HAO=0;
const b64b=s=>{const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u.buffer};
function humTex(src){if(HT[src])return HT[src];const t=new THREE.Texture();t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true};im.src=src;return HT[src]=t}
function humanGeo(key){if(HG[key])return HG[key];const D=HUMANS[key],n=D.n,k=D.h/32767,geo=new THREE.BufferGeometry(),morph=[],an={};
 Object.keys(D.anims).forEach(nm=>{const A=D.anims[nm];an[nm]={s:morph.length,n:A.f.length,fps:A.fps};A.f.forEach(f=>{const q=new Int16Array(b64b(f)),o=new Float32Array(q.length);for(let i=0;i<q.length;i++)o[i]=q[i]*k;morph.push(new THREE.BufferAttribute(o,3))})});
 geo.setAttribute('position',new THREE.BufferAttribute(morph[an.idle.s].array.slice(),3));geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b64b(D.uv)),2));
 geo.setIndex(new THREE.BufferAttribute(n<65536?new Uint16Array(b64b(D.idx)):new Uint32Array(b64b(D.idx)),1));D.groups.forEach(g=>geo.addGroup(g[0],g[1],g[2]));
 geo.morphAttributes.position=morph;geo.computeVertexNormals();geo.computeBoundingSphere();geo.boundingSphere.radius=2.5;return HG[key]={geo,an}}
function mkHuman(i){const [v,tint,sc]=HV[i%HV.length],D=HUMANS[v],G=humanGeo(D.same||v);
 const mats=D.tex.map(src=>{const m=new THREE.MeshPhongMaterial({color:tint,morphTargets:true,shininess:5,specular:0x141414,map:humTex(src)});return m});
 const mesh=new THREE.Mesh(G.geo,mats);mesh.scale.set(sc*(1+(i%3-1)*.035),sc,sc);mesh.castShadow=true;mesh.frustumCulled=false;mesh.rotation.y=HAO;
 const g=new THREE.Group();g.add(mesh);g.userData={mesh,an:G.an,ph:Math.random()*6,cur:'idle',used:[],prev:null,bl:1,idle:i%2?'idle2':'idle'};return g}
function setAnim(g,name,dt,rate){const u=g.userData;if(name==='idle')name=u.idle;const a=u.an[name];if(!a)return;
 if(u.cur!==name){u.prev={name:u.cur,ph:u.ph};u.cur=name;u.ph=Math.random()*a.n;u.bl=0}
 u.ph+=dt*a.fps*(rate||1);const inf=u.mesh.morphTargetInfluences;u.used.forEach(i=>inf[i]=0);u.used=[];
 const put=(an,ph,w)=>{const A=u.an[an],f=((ph%A.n)+A.n)%A.n,i=Math.floor(f),fr=f-i,j=(i+1)%A.n;inf[A.s+i]+=w*(1-fr);inf[A.s+j]+=w*fr;u.used.push(A.s+i,A.s+j)};
 if(u.prev&&u.bl<1){u.bl=Math.min(1,u.bl+dt*4);u.prev.ph+=dt*u.an[u.prev.name].fps;put(u.prev.name,u.prev.ph,1-u.bl);put(name,u.ph,u.bl);if(u.bl>=1)u.prev=null}else put(name,u.ph,1)}
/* ---------- المنتظرين ---------- */
const bedP=(s,k)=>[cc(11+4*k)+.7,s?cc(25)+2.6:cc(18)-2.6];
const WP=[[cc(46),cc(32)],bedP(0,1),bedP(1,3),[cc(5),cc(8)],bedP(0,0),bedP(0,2),bedP(0,3),bedP(0,4),bedP(0,5),bedP(1,0),bedP(1,1)];
const LIE=[0,1,1,0,1,1,1,1,1,1,1];
const KIND=['h','r','r','p','s','s','s','s','s','s','s'];
const HV=[['v1',0x8a8480,1.02],['v8',0xd8d0c8,1.04],['v11',0xc8bcb4,.97],['v1',0xaab0b8,1.06],['v8',0xe8e0d0,.95],['v11',0xb0a8a0,1.02],['v1',0xcfbfa8,.99],['v8',0xa8a8a0,1.05],['v11',0xe0d8d0,1.0],['v1',0x908a86,.96],['v8',0xc0b8b0,1.03]];
function buildHumans(){WP.forEach((p,i)=>{const g=mkHuman(i);g.position.set(p[0],0,p[1]);g.rotation.y=rnd()*6.28;root.add(g);waiters.push({g,hx:p[0],hz:p[1],x:p[0],z:p[1],k:KIND[i],alert:0,last:null,path:null,pause:2+rnd()*8,ph:rnd()*6,ang:g.rotation.y,hy:g.rotation.y,st:'idle',dead:0,fl:0,lie:LIE[i]})})}
const solidC=(l,x,z)=>{const cx=Math.floor(x/CS),cy=Math.floor(z/CS),c=cell(l,cx,cy);return l===0&&(SOLID.includes(c)||(c==='K'&&S.kClosed))||l===1&&c==='#'};
function free(x,z,r,l){if(solidC(l,x-r,z-r)||solidC(l,x+r,z-r)||solidC(l,x-r,z+r)||solidC(l,x+r,z+r))return false;for(const c of colls)if(c.l===l&&x+r>c.x0&&x-r<c.x1&&z+r>c.z0&&z-r<c.z1)return false;return true}
function los(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.6);for(let i=1;i<n;i++){const t=i/n;if(solidC(S.lvl,ax+(bx-ax)*t,az+(bz-az)*t))return false}return true}
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
const walk0=(x,y)=>{const c=cell(0,x,y);return !SOLID.includes(c)&&c!=='T'&&c!=='P'&&!(c==='K'&&S.kClosed)};
function bfsPath(sx,sy,tx,ty,zs){const key=(x,y)=>y*W+x,prev=new Map([[key(sx,sy),-1]]),q=[[sx,sy]];for(let i=0;i<q.length;i++){const[x,y]=q[i];if(x===tx&&y===ty)break;for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||!walk0(nx,ny))continue;if(zs&&!zs.includes(Z[0][ny][nx]))continue;const k=key(nx,ny);if(prev.has(k))continue;prev.set(k,key(x,y));q.push([nx,ny])}}
 if(!prev.has(key(tx,ty)))return null;const out=[];let k=key(tx,ty);while(k!==-1){out.push([k%W,(k/W)|0]);k=prev.get(k)}out.reverse();out.shift();return out}
const ZS={r:[2],p:[0,6,7]};
function pickWP(w){const zs=ZS[w.k],cs=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(walk0(x,y)&&zs.includes(Z[0][y][x])&&!(x>=36&&Z[0][y][x]===2))cs.push([x,y]);const wx=Math.floor(w.x/CS),wy=Math.floor(w.z/CS),px=Math.floor(P.x/CS),py=Math.floor(P.z/CS);let pool=cs;
 if(rnd()<.4){const n=cs.filter(c=>Math.abs(c[0]-px)+Math.abs(c[1]-py)<=8);if(n.length)pool=n}
 for(let i=0;i<6;i++){const c=pool[rnd()*pool.length|0];if(!c||(c[0]===wx&&c[1]===wy))continue;const p=bfsPath(wx,wy,c[0],c[1],zs);if(p&&p.length)return p}return null}
function wakeWaiters(){if(S.wk)return;S.wk=1;waiters.forEach((w,i)=>{if(w.k==='r'&&w.lie){w.lie=0;const s=w.z>cc(21)?1:0;w.z+=s?-1.9:1.9;w.g.rotation.set(0,0,0);w.g.rotation.order='XYZ'}if(w.k==='r'||w.k==='p'){w.pause=1+i*1.4+rnd()*3;w.spd=(rnd()-.5)*.16}})}
function moveW(w,tx,tz,sp,dt){const l=Math.hypot(tx-w.x,tz-w.z);if(l<.12)return false;const mx=(tx-w.x)/l*sp*dt,mz=(tz-w.z)/l*sp*dt;let mv=false;if(free(w.x+mx,w.z,.3,0)){w.x+=mx;mv=true}if(free(w.x,w.z+mz,.3,0)){w.z+=mz;mv=true}w.ang+=ang(w.ang,Math.atan2(tx-w.x,tz-w.z))*Math.min(1,6*dt);return mv}
function drawW(w,sp,dt,i){w.ph+=dt*(sp>0?4.2:.9);setAnim(w.g,sp>2.4?'run':sp>0?'walk':'idle',dt,sp>2.4?sp/4.2:sp>0?sp/.8:1);w.g.position.set(w.x,w.yo||0,w.z);w.g.rotation.y=w.ang;if(sp>.4&&AC&&Math.floor(w.ph/Math.PI)!==Math.floor((w.ph-dt*4.2)/Math.PI))sfx.stepM(w.x,w.z,.2)}
function zoneOf(x,z){const cx=Math.floor(x/CS),cy=Math.floor(z/CS);return(cx<0||cy<0||cx>=W||cy>=H)?0:Z[0][cy][cx]}
function updWaiters(dt){let dg=0;const lit=P.light&&S.lvl===0&&!S.cut&&!S.hid,f=F();
 if(S.chase&&!S.cut)return updChase(dt);
 waiters.forEach((w,i)=>{const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz);
  if(w.dead){setAnim(w.g,'idle',0,0);w.g.position.set(w.x,w.yo||0,w.z);return}
  if(w.k==='s'||(w.k!=='h'&&!S.wk)||S.lvl!==0){setAnim(w.g,'idle',dt,.9);if(w.lie){w.g.position.set(w.x,1.12,w.z);w.g.rotation.order='YXZ';w.g.rotation.set(-Math.PI/2,w.z>cc(21)?Math.PI:0,0);return}w.g.position.set(w.x,0,w.z);w.g.rotation.y=w.ang=w.hy;if(S.lvl===0&&d<1.2&&P.light&&!S.hid)dg=Math.max(dg,.25);return}
  if(w.k==='h'){hunter(w,dt,d,lit);return}
  let see=false;if(lit&&d<17&&los(w.x,w.z,P.x,P.z)){see=true;w.last={x:P.x,z:P.z};w.alert=Math.min(1,w.alert+dt*2.4);w.path=null}else w.alert=Math.max(0,w.alert-dt*.35);
  let tx=0,tz=0,sp=0,go=false;
  if(see){tx=P.x;tz=P.z;sp=w.alert>.35&&d<15?3.5:1.5+w.alert;go=true}
  else if(w.alert>0&&w.last){if(!w.path){w.path=bfsPath(Math.floor(w.x/CS),Math.floor(w.z/CS),Math.floor(w.last.x/CS),Math.floor(w.last.z/CS))||[]}sp=2.2;
   if(w.path.length){const c2=w.path[0];tx=cc(c2[0]);tz=cc(c2[1]);go=true;if(Math.hypot(tx-w.x,tz-w.z)<.7)w.path.shift()}else{w.last=null;w.alert=0;w.path=null;w.pause=1.5+rnd()*3}}
  else{if(w.pause>0)w.pause-=dt;else{if(!w.path||!w.path.length){w.path=pickWP(w);if(!w.path)w.pause=2+rnd()*3}
    if(w.path&&w.path.length){const c2=w.path[0];tx=cc(c2[0]);tz=cc(c2[1]);go=true;sp=.62+(w.spd||0);if(Math.hypot(tx-w.x,tz-w.z)<.6){w.path.shift();if(!w.path.length){w.path=null;w.pause=3+rnd()*8}}}}}
  if(go&&!moveW(w,tx,tz,sp,dt)){sp=0;if(!see)w.path=null}else if(!go){sp=0}
  drawW(w,go?sp:0,dt,i);
  if(see){dg=Math.max(dg,Math.min(1,(13-d)/11));if(d<.95&&w.alert>.12)return die('المنتظرين','وصلوا لك. مش بيأذوك… بس إيديهم باردة، وفضلوا ماسكينك لحد ما النور خلص.')}
  else if(d<6&&!S.hid&&los(w.x,w.z,P.x,P.z))dg=Math.max(dg,.22*(1-d/6))});
 danger=Math.max(dg*.85,danger-dt*.5)}
function hunter(w,dt,d,lit){const f=F();let sp=0,dg=0;
 if(w.st==='doom'){const dx=FIRE.x-w.x,dz=FIRE.z-w.z,l=Math.hypot(dx,dz);if(l>.9){sp=5.2;w.x+=dx/l*sp*dt;w.z+=dz/l*sp*dt;w.ang+=ang(w.ang,Math.atan2(dx,dz))*Math.min(1,10*dt);drawW(w,sp,dt);return}
  w.bt=(w.bt||0)+dt;if(w.bt<.05){sfx.growl&&sfx.growl(w.x,w.z,2);shake=Math.max(shake,.4);w.g.userData.mesh.material.forEach(m=>m.color.setHex(0x55423a))}
  w.g.position.set(w.x+Math.sin(w.bt*40)*.12,0,w.z+Math.cos(w.bt*37)*.12);w.g.rotation.set(Math.sin(w.bt*28)*.25,w.ang+w.bt*5,Math.sin(w.bt*31)*.3);setAnim(w.g,'run',dt,1.6);
  if(w.bt>2.8){w.dead=1;w.yo=.18;w.g.rotation.set(-Math.PI/2*.96,w.ang,0);w.g.position.set(w.x,.18,w.z);w.g.userData.mesh.material.forEach(m=>m.color.setHex(0x1a1614));f.hunter=1;const it=ITEMS2.find(i=>i.id==='gkey');it.x=w.x+.9;it.z=w.z+.5;it.mesh.position.set(it.x,.2,it.z);it.mesh.visible=!f.gkey;danger=0}return}
 const inB=zoneOf(P.x,P.z)===1;
 if(w.st==='idle'){setAnim(w.g,'idle',dt,.9);w.g.position.set(w.x,0,w.z);if(lit&&inB&&d<20&&los(w.x,w.z,P.x,P.z)&&(w.grace||0)<=0){w.st='chase';sfx.growl&&sfx.growl(w.x,w.z,2);shake=Math.max(shake,.25)}w.grace=(w.grace||0)-dt;return}
 if(w.st==='flee'){w.ft-=dt;const c=[[121.5,83],[146,83],[121.5,101],[146,101]].sort((a,b)=>Math.hypot(b[0]-P.x,b[1]-P.z)-Math.hypot(a[0]-P.x,a[1]-P.z))[0];moveW(w,c[0],c[1],3.4,dt);drawW(w,3.4,dt);if(w.ft<=0){w.st='idle';w.grace=5}return}
 /* مطاردة: بتكمل حتى لو اللاعب وقف */
 if(S.hid){w.st='idle';w.grace=4;return}
 sp=4.0;const seeP=los(w.x,w.z,P.x,P.z);if(seeP)moveW(w,P.x,P.z,sp,dt);else{w.pt=(w.pt||0)-dt;if(w.pt<=0||!w.path||!w.path.length){w.pt=.6;w.path=bfsPath(Math.floor(w.x/CS),Math.floor(w.z/CS),Math.floor(P.x/CS),Math.floor(P.z/CS))||[]}if(w.path.length){const c2=w.path[0];moveW(w,cc(c2[0]),cc(c2[1]),sp,dt);if(Math.hypot(cc(c2[0])-w.x,cc(c2[1])-w.z)<.6)w.path.shift()}}
 drawW(w,sp,dt);dg=Math.max(dg,.9);danger=Math.max(danger,dg);
 /* ضوء الكشاف على مراية يخليه يهرب */
 if(P.light){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let hit=false;for(const k in dyn){if(k.slice(0,3)!=='mir')continue;const m=dyn[k],mx=m.x-P.x,mz=m.z-P.z,md=Math.hypot(mx,mz);if(md<15&&(mx*fx+mz*fz)/md>.95&&los(P.x,P.z,m.x,m.z))hit=true}
  w.fl=hit?(w.fl||0)+dt:0;if(w.fl>.45){w.st='flee';w.ft=7;w.fl=0;sfx.growl&&sfx.growl(w.x,w.z,1.6);say('الضوء اتعكس عليه… هرب',2200)}}
 if(d<.9)die('الصياد','الصياد وصلك… مهما وقفت كان بيجري ورا الضو.')}
function updChase(dt){const ch=S.chase;ch.t+=dt;let dg=0;
 waiters.forEach((w,i)=>{if(w.dead){w.g.position.set(w.x,w.yo||0,w.z);return}if(w.k==='h'&&w.st!=='chase'&&w.st!=='idle')return;if(w.k==='h')return;
  const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz),stand=d<4.3||zoneOf(P.x,P.z)===3&&d<7;let sp=stand?0:3.3+i%3*.2;
  if(!w.born){w.born=1}
  if(sp){const l=d||1;const mx=dx/l*sp*dt,mz=dz/l*sp*dt;if(free(w.x+mx,w.z,.3,0))w.x+=mx;if(free(w.x,w.z+mz,.3,0))w.z+=mz;w.ang+=ang(w.ang,Math.atan2(dx,dz))*Math.min(1,8*dt)}
  else w.ang+=ang(w.ang,Math.atan2(GEN.x-w.x,GEN.z-w.z))*Math.min(1,2*dt);
  setAnim(w.g,sp?'run':'idle',dt,sp?sp/3.4:.9);w.g.position.set(w.x,0,w.z);w.g.rotation.y=w.ang;w.g.visible=true;
  if(sp&&AC&&Math.floor(S.t*3.4+i)!==Math.floor((S.t-dt)*3.4+i))sfx.stepM(w.x,w.z,.45);
  if(!stand&&d<.9)return die('المنتظرين','لحقوك قبل ما توصل للمولّد.')});
 danger=Math.max(danger,.6)}
let LKy=0,LKp=0,LKw=0,LKq=0,ba=0;
function lookStep(dt){LKy=clamp(LKy+LK2.y,-1.6,1.6);LK2.y=0;LKp=clamp(LKp+LK2.p,-1,1);LK2.p=0;
 const wt=clamp(LKy*4,-1.45,1.45);LKw+=(wt-LKw)*Math.min(1,5*dt);let st=LKw*dt;if(Math.abs(st)>Math.abs(LKy))st=LKy;P.yaw+=st;LKy-=st;
 const pt=clamp(LKp*4,-1,1);LKq+=(pt-LKq)*Math.min(1,5*dt);let sq=LKq*dt;if(Math.abs(sq)>Math.abs(LKp))sq=LKp;P.pitch=clamp(P.pitch+sq,-1.05,1.05);LKp-=sq}
function headFx(dt,mv,sprint,crouch){ba+=((mv?1:0)-ba)*Math.min(1,4.5*dt);const amp=sprint?.05:crouch?.018:.03,t=S.t;
 CHB=ba*amp*Math.sin(P.bob)+.004*Math.sin(t*1.5);CHR=ba*.012*Math.sin(P.bob*.5)-LKw*.022+.003*Math.sin(t*.8);CHP=ba*.008*Math.sin(P.bob+1.2)+.003*Math.sin(t*1.1)+Math.abs(LKw)*.01}
/* أول اللعبة: اللاعب بيقوم من الأرض بعد وقعة المصعد */
function wakeUp(dt){S.wake-=dt;const T=6.4,k=1-Math.max(0,S.wake)/T;input.f=input.s=0;P.moving=false;LK2.y=LK2.p=0;LKy=LKp=LKw=LKq=0;
 P.eye=.28+1.32*Math.pow(sm(Math.max(0,(k-.2)/.8)),1.15);P.pitch=.8*(1-sm(Math.min(1,k*1.1)))-.07*Math.sin(k*9)*(1-k);P.yaw=S.wy+Math.sin(k*4.2)*.4*(1-sm(k));
 CHR=.36*(1-sm(Math.min(1,k*1.15)))+Math.sin(k*13)*.02*(1-k);CHB=Math.sin(k*17)*.012*(1-k)+(k>.45&&k<.9?Math.sin(k*30)*.02:0);CHP=0;
 if(k>.3&&!S.wk1){S.wk1=1;sfx.thud&&sfx.thud();vibe(60)}if(k>.62&&!S.wk2){S.wk2=1;sfx.step(.2)}
 if(S.wake<=0){S.wake=0;P.eye=1.6;P.pitch=0;P.yaw=S.wy;CHR=CHB=CHP=0;one('knock',.5,.6);say('…فيه حد بيخبط تحت، بعيد',3600)}}
const ang=(a,b)=>((b-a+Math.PI*3)%(Math.PI*2)-Math.PI),sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
/* لفّة راس واقعية: سرعة زاوية بقصور ذاتي، مش تحريك على قضيب */
function aim(c,tgt,R,dt,acc){c.am=1;const d=ang(P.yaw,tgt),wt=clamp(d*2,-R,R);c.w=(c.w||0)+(wt-(c.w||0))*Math.min(1,(acc||3)*dt);P.yaw+=c.w*dt;return Math.abs(d)}
/* ---------- التفاعل ---------- */
let spotsInit=0;
function target(){if(S.cut||state!=='play'||S.wake>0)return null;
 if(S.hid)return{label:'اطلع من تحت السرير',fn:exitBed};
 const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),front=(x,z,m)=>{const dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz);return l<m&&(l<.8||(dx*fx+dz*fz)/l>.2)};
 for(const it of ITEMS2){if(!it.on||it.l!==S.lvl||(it.vis&&!it.vis()))continue;if(front(it.mesh.position.x,it.mesh.position.z,1.9))return{item:it,label:it.k==='note'?'اقرا 📄':'خد '+it.name}}
 let best=null,bd=99;for(const s of spots){if(s.l!==S.lvl||s.hidden)continue;const d=Math.hypot(s.x-P.x,s.z-P.z);if(d>s.r||d>=bd)continue;const lb=s.label();if(!lb)continue;if(!front(s.x,s.z,s.r))continue;bd=d;best={s,label:lb}}return best}
function act(){const t=target();if(!t)return;
 if(t.fn){t.fn();return}if(t.s){t.s.fn();return}
 const it=t.item,f=F();it.on=false;it.mesh.visible=false;f.got[it.id]=1;sfx.ping();vibe(30);
 if(it.note){readNote(it.note);save();return}
 if(it.k==='crowbar'){f.crowbar=1;say('لقيت عتلة 🔧',2600)}
 else if(it.k==='jerry'){f.jerry=1;say('جركن وقود ⛽ — تقيل وفيه بنزين',3000)}
 else if(it.k==='rkey'){f.rkey=1;say('مفتاح صدّي ومكسور من الجنب…',3000);if(!f.msg2){f.msg2=1;setTimeout(()=>{if(state==='play')say('المفتاح محتاج يتصلّح بالنار',4500)},3100)}}
 else if(it.k==='gkey'){f.gkey=1;say('مفتاح المولّد 🔑',2600)}
 save()}
/* ---------- صعود/نزول السلم ---------- */
function startClimb(up){state='cut';S.cut={mode:'climb',t:0,up};input.f=input.s=0;stick.id=null;setStick(false);$('btnA').style.display='none';sfx.creak(P.x,P.z)}
/* ---------- القنبلة ---------- */
function updFuse(dt){const f=F();if(!f.fuse||f.boom)return;S.fuseT-=dt;dyn.fuseSp.scale.setScalar(1+.3*Math.sin(S.t*25));dyn.fuseSp.material.opacity=.6+.4*Math.sin(S.t*31);
 if(S.fuseT<=4.5&&!S.shel){const cx=Math.floor(P.x/CS),cy=Math.floor(P.z/CS);
  if(cx>=45&&cx<=49&&cy>=18&&cy<=24){S.shel='rec';S.kClosed=1;S.kT=0;sfx.thud&&sfx.thud();shake=1;vibe([120,60,200])}
  else if(cx>=50&&cx<=54&&cy>=28&&cy<=32){S.shel='boil';L[0][30][49]='X';bars.X.visible=true;S.xClosed=1;sfx.thud&&sfx.thud();shake=1;vibe([120,60,200])}}
 if(S.kClosed&&S.kT<1){S.kT=Math.min(1,S.kT+dt*2.2);bars.K.rotation.y=-Math.PI/2*.97*(1-sm(S.kT))}
 if(S.shel&&S.fuseT>0)shake=Math.max(shake,.12+.1*Math.sin(S.t*40));
 if(S.fuseT<=0)explode()}
function explode(){const f=F();f.boom=1;f.fuse=0;dyn.fuseSp.visible=false;dyn.bombM.visible=false;const d=Math.hypot(P.x-BOMBP.x,P.z-cc(31));
 if(!S.shel&&d<18)return die('الانفجار','القنبلة انفجرت وإنت لسه قريب منها… كان لازم تستخبّى ورا باب حديد.');
 shake=1.6;sfx.shatter&&sfx.shatter(BOMBP.x,cc(31));sfx.scare();vibe([200,80,300]);if(AC){tone(60,25,3,'sawtooth',.4,200);burst(2,.6,400)}
 bars.D.visible=false;L[0][31][39]='.';f.gate=1;
 for(let i=0;i<14;i++)fire(BOMBP.x+(rnd()-.5)*3,cc(31)+(rnd()-.5)*3,0);S.boomT=3.5;S.pourT=0;
 for(let i=0;i<10;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.2+rnd()*.3,.15,.2+rnd()*.3),new THREE.MeshPhongMaterial({color:0x3a3632}));b.position.set(118.5+(rnd()-.5)*4,.1,cc(31)+(rnd()-.5)*4);b.rotation.set(rnd()*3,rnd()*3,rnd()*3);root.add(b);debAll.push(b)}}
function fire(x,z,big){const s=glowSprite(0xff8a30,big?5:3);s.position.set(x,.8+rnd()*1.2,z);root.add(s);fireSp.push({s,x,z,y:s.position.y,ph:rnd()*9,bs:big?5:3})}
function updBoom(dt){if(S.boomT>0){S.boomT-=dt;shake=Math.max(shake,.25);if(S.boomT<=0){S.boomT=0;if(S.kClosed){S.kClosed=0;bars.K.rotation.y=-Math.PI/2*.97}if(S.xClosed){S.xClosed=0;L[0][30][49]='.';bars.X.visible=false}S.shel=0;spawnChase()}}
 fireSp.forEach(f=>{f.s.position.y=f.y+Math.sin(S.t*6+f.ph)*.25;const sz=f.bs*(.7+.3*Math.sin(S.t*14+f.ph));f.s.scale.set(sz,sz*1.25,1);f.s.material.opacity=.5+.4*Math.sin(S.t*19+f.ph*2)})}
function spawnChase(){S.chase={t:0};const cs=[[cc(47),cc(26)],[cc(48),cc(33)]].sort((a,b)=>Math.hypot(b[0]-P.x,b[1]-P.z)-Math.hypot(a[0]-P.x,a[1]-P.z))[0];let n=0;
 waiters.forEach(w=>{if(w.dead||w.k==='h')return;w.x=cs[0]+(n%3-1)*1.1;w.z=cs[1]+((n/3|0)-1)*1.1;n++;w.alert=0;w.g.visible=true});
 sfx.growl&&sfx.growl(cs[0],cs[1],2.4);say('كل الوحوش جاية!! اجري للمولّد 🏃',4500)}
/* ---------- الإضاءة ---------- */
const AMB=[.55,.3,.2,.3,1.6,.06,.14,.34,.4];
function updLights(dt){emiM.forEach(m=>{if(m.map&&m.emissiveMap!==m.map){m.emissiveMap=m.map;m.needsUpdate=true}});const t=S.t,f=F();
 S.lateK=Math.min(1,(S.lateK||0)+(S.lateOn?dt/6:0));S.powK=Math.min(1,(S.powK||0)+(f.power?dt/2.5:0));
 const zA=f.power?1.35:AMB[zoneOf(P.x,P.z)]*(S.lvl?1:1);const tgt=S.lvl?AMB[8]:zA;ambient.intensity+=(tgt-ambient.intensity)*Math.min(1,2*dt);
 if(f.power){scene.fog.density+=(.028-scene.fog.density)*Math.min(1,dt);}
 for(const e of lights){let on=1;if(e.pw&&!f.power)on=0;if(e.noPw&&f.power)on=0;if(e.off&&!f.lit)on=0;let k=e.late?(S.lateK||0):e.pw?(S.powK||0):1;
  const v=on?k*(e.fire?.85+.15*Math.sin(t*17+e.seed)*Math.sin(t*9.3+e.seed*2):e.id==='burn'?.9+.1*Math.sin(t*3+e.seed):.95):0;e.v=v;if(e.spr){e.spr.material.opacity=v*.85;e.spr.visible=e.l===S.lvl&&v>.01}if(e.hz){e.hz.material.opacity=v*(e.hzO||.15);e.hz.visible=e.spr.visible}}
 const sel=lights.filter(e=>e.l===S.lvl&&e.v>=.05).map(e=>[e,Math.hypot(e.x-P.x,e.z-P.z)]).sort((a,b)=>a[1]-b[1]).slice(0,4),LL=[lampLights[0],lampLights[1],xl[0],xl[1]];
 [0,1,2,3].map(i=>sel[i]||[null,99]).forEach(([e,d],i)=>{const l2=LL[i];if(e&&d<15){l2.position.set(e.x,e.y,e.z);l2.color.setHex(e.col);l2.intensity=e.v*e.I}else l2.intensity=0})}
/* ---------- الهدف والتلميح (مش بيظهر غير بعد ١٠ دقايق على نفس الخطوة) ---------- */
function objective(){const f=F();
 if(S.chase)return['run','اجري للمولّد!'];if(f.gate)return f.fuelIn?['gen2','شغّل المولّد بالمفتاح اللي وقع منه']:['gen1','املا المولّد وقود'];
 if(f.fuse)return['fuse','ابعد عن القنبلة'];
 if(f.bombPl)return f.clothLit?['bombc','حط القماشة المولّعة على القنبلة']:['bomb2','القنبلة محتاجة حاجة تولّعها — قماش وفيه نار في الغرفة المحروقة'];
 if(f.bomb)return['bomb1','حط الأسطوانة عند باب قاعة المولّد (جنب الغرفة المحروقة)'];
 if(!f.crowbar&&!f.storeOpen)return f.valve?['up','اطلع فوق من سلم الغسيل'] :['laun','روح للنور في آخر الممر الشمال (الغسيل)'];
 if(!f.storeOpen)return['door','افتح باب مخزن الوقود بالعتلة'];
 if(!f.jerry&&!f.woodDone&&!f.hunter)return['jerry','خد الجركن من المخزن'];
 if(!f.sand&&!f.shovel)return['shovel','دوّر في أدراج العنابر على جاروف ومفتاح'];
 if(!f.sand)return['sand','الرمل في آخر الممر الطويل — شيله'];
 if(!f.lit)return f.woodDone?(f.gas?['glass','حط قطع الزجاج في الأركان وسلّط عليها الكشاف']:['gas','صبّ بنزين على الخشب']):['wood','الغرفة المحروقة: لُمّ ٥ خشبات في النص'];
 if(!f.forged||!f.hot)return f.rkey?['forge','النار تصلّح المفتاح وتسخّن الجاروف']:['boilers','افتح باب الغلايات'];
 if(!f.boom)return f.cloth?['cloth','جهّز القماشة والقنبلة']:['cut','القماش في الستاير'];
 return['end','كمّل']}
function hint(){const f=F();if(S.stepT<600){say('…',900);return}say('💡 '+objective()[1],5200)}
/* ---------- الموت ---------- */
function die(who,txt){if(state!=='play'&&state!=='cut')return;state='dead';stopLoops();deadT=0;S.cut=null;S.chase=null;fade.style.opacity=0;$('hud').style.display='none';sfx.scare();vibe([200,60,300]);shake=.3;if(S.hid)exitBed();
 setTimeout(()=>{if(state==='dead'){screen(`<div class="box"><h1>${who==='الانفجار'?'انفجرت 💥':who==='pit'?'وقعت 💀':'اتحاوطت 💀'}</h1><p>${txt}</p><div class="row">${readSv()?'<button id="go" onclick="CH2.resume()">⏩ من آخر نقطة</button><button onclick="CH2.begin()">🔁 من الأول</button>':'<button id="go" onclick="CH2.begin()">حاول تاني</button>'}<button onclick="menu()">🏠 القائمة</button></div></div>`)}},1500)}
/* ---------- حفظ ---------- */
const SK='hh3_save3';
function save(){const f=F();if(f.fuse&&!f.boom)return;try{localStorage.setItem(SK,JSON.stringify({lvl:S.lvl,x:P.x,z:P.z,yaw:P.yaw,F:f,wk:S.wk||0}));const e=$('sv');e.style.opacity=1;setTimeout(()=>e.style.opacity=0,1800)}catch(e){}}
function readSv(){try{return JSON.parse(localStorage.getItem(SK)||'null')}catch(e){return null}}
function clearSv(){try{localStorage.removeItem(SK)}catch(e){}}
/* يرجّع كل المرئيات حسب الأعلام */
function applyState(){const f=F();
 L[0][13][11]=f.storeOpen?'.':'B';bars.store.visible=!f.storeOpen;
 for(let y=21;y<=22;y++)for(let x=36;x<=37;x++)L[0][y][x]=f.sand?'.':'S';bars.sand.visible=!f.sand;
 L[0][30][49]=f.boil?'.':'X';bars.X.visible=!f.boil;dyn.rust.forEach(r=>r.visible=!f.punched);
 L[0][31][39]=f.gate?'.':'D';bars.D.visible=!f.gate;S.kClosed=0;bars.K.rotation.y=-Math.PI/2*.97;S.xClosed=0;
 if(dyn.ladder)dyn.ladder.visible=!!f.ladder;
 ITEMS2.forEach(it=>{it.on=!f.got[it.id];it.mesh.visible=it.on&&(it.vis?!!it.vis():true)});
 ITEMS2.find(i=>i.id==='gkey').mesh.visible=false;
 for(let i=0;i<5;i++)if(dyn['pl'+i])dyn['pl'+i].visible=!f.got['pl'+i];
 for(let i=0;i<4;i++){const m=dyn['mir'+i];m.gl.scale.set(1,f.mir[i]?.55:1,1);m.gl.position.y=f.mir[i]?-.35:0}
 dyn.bombM.visible=!!f.bombPl&&!f.boom;dyn.fuseSp.visible=false;showWood();
 fireSp.forEach(x=>root.remove(x.s));fireSp.length=0;debAll.forEach(o=>root.remove(o));debAll.length=0;
 dyn.fire.forEach(s=>s.visible=!!f.lit);
 waiters.forEach(w=>{w.x=w.hx;w.z=w.hz;w.alert=0;w.last=null;w.path=null;w.dead=0;w.st='idle';w.yo=0;w.bt=0;w.born=0;w.g.visible=true;w.g.rotation.set(0,w.ang,0);w.g.userData.mesh.material.forEach(m=>m.color.setHex(HV[0][1]));w.g.position.set(w.x,0,w.z)});
 waiters.forEach((w,i)=>w.g.userData.mesh.material.forEach(m=>m.color.setHex(HV[i%HV.length][1])));
 if(f.hunter){const w=waiters[0];w.dead=1;w.x=FIRE.x-.8;w.z=FIRE.z+.6;w.yo=.18;w.g.rotation.set(-Math.PI/2*.96,w.ang,0);w.g.position.set(w.x,.18,w.z);w.g.userData.mesh.material.forEach(m=>m.color.setHex(0x1a1614));const it=ITEMS2.find(i=>i.id==='gkey');it.x=w.x+.9;it.z=w.z+.5;it.mesh.position.set(it.x,.2,it.z);it.mesh.visible=!f.gkey}
 dyn.genLampM.color.setHex(0x330000);dyn.water.visible=!!f.valve;S.flood=f.valve?.1:0;S.wk=0;S.chase=null}
function reset(sv){S.F=F0();Object.assign(S,{lvl:0,t:0,cut:null,chase:null,wake:0,stepT:0,step:'',hid:null,wardT:0,lateOn:0,lateK:0,powK:0,shel:0,boomT:0,fuseT:0,wk:0});LKy=LKp=LKw=LKq=0;ba=0;CHR=CHB=CHP=0;
 P.x=cc(5);P.z=cc(13);P.yaw=-Math.PI/2;P.pitch=0;P.light=true;P.bat=100;P.crouch=false;P.sprint=false;P.eye=1.6;CHY=0;danger=0;S.flood=0;$('btnL').classList.add('on');
 if(sv){S.F=Object.assign(F0(),sv.F);S.lvl=sv.lvl;P.x=sv.x;P.z=sv.z;P.yaw=sv.yaw;CHY=S.lvl?FY:0}
 applyState();if(sv&&sv.wk){S.wk=1;waiters.forEach(w=>{if(w.k==='r'||w.k==='p')w.pause=1+rnd()*4})}
 if(sv&&S.F.boom&&!S.F.gate)0;scene.fog.density=.06;if(S.F.boom&&!S.F.power){S.chase=null;setTimeout(()=>{if(active&&state==='play'&&!S.chase)spawnChase()},1500)}}
/* ---------- دخول/خروج ---------- */
function enter(){build();snds();if(active)return;active=true;CH=2;hid=[];scene.children.forEach(c=>{if(c===camera||c===ambient||c===dust||c===root||lampLights.includes(c))return;hid.push([c,c.visible]);c.visible=false});root.visible=true;
 fogCol0=scene.fog.color.getHex();scene.fog.color.setHex(0x080a0a);scene.fog.density=.06;shB=[spot.shadow.bias,spot.shadow.normalBias];spot.shadow.bias=-.0005;spot.shadow.normalBias=.04;MON.x=MON.z=-400;$('btnHint').style.display='none';$('btnH').style.display='none';$('btnT').style.display='none';$('bars').style.display='none';document.getElementById('map').style.display='none';$('btnM').style.display='none'}
function leave(){if(!active)return;active=false;stopLoops();try{$('obj').style.display=''}catch(e){}CH=1;CHY=0;CHR=CHB=CHP=0;root.visible=false;hid.forEach(([c,v])=>c.visible=v);hid=[];scene.fog.density=fogOld;scene.fog.color.setHex(fogCol0);ambient.intensity=ambOld;if(shB){spot.shadow.bias=shB[0];spot.shadow.normalBias=shB[1]}xl.forEach(l=>l.intensity=0);lampLights.forEach(l=>{l.intensity=0;l.color.setHex(0xffe9c2)});$('btnHint').style.display='';$('btnM').style.display='';$('bars').style.display='';$('btnA').style.display='none';if(fade)fade.style.opacity=0;const b=document.getElementById('blk');if(b)b.style.opacity=0;
 P.eye=1.6;P.crouch=false;S.hid=null;danger=0;monsterMesh.visible=true}
const INTRO2=`<div class="box"><h2>الفصل الثاني: القبو</h2><div class="paper">المصعد وقع… ومعاه الطريق اللي دخلت منه.<br>أخويا كان هنا. وتحت في الضلمة حد بيخبط… وبيستنى.<br><b>«هما مش بيشوفوا ولا بيسمعوا. بيروحوا للنور.»</b></div><p class="tip">الضلمة هنا آمنة… الكشاف هو اللي بيندهلهم 🔦</p><button id="go" onclick="CH2.go()">انزل</button><button onclick="CH2.toggleSafe()" style="margin-top:6px;font-size:.8em">🧱 جودة الحيطان: ${QL==='0'?'آمنة':QL==='1'?'عالية 2K':'فائقة 4K'} — اضغط للتبديل</button></div>`;
function toggleSafe(){try{localStorage.setItem('c2q',QL==='2'?'1':QL==='1'?'0':'2')}catch(e){}location.reload()}
function begin(){clearSv();try{clearSave()}catch(e){}audioInit();applySound();try{AC&&AC.resume()}catch(e){}enterFS();enter();reset(null);pushH();state='menu';screen(INTRO2)}
function resume(){const sv=readSv();if(!sv)return begin();audioInit();applySound();try{AC&&AC.resume()}catch(e){}enterFS();enter();reset(sv);pushH();go(true)}
function go(res){$('screen').style.display='none';$('screen').style.background='';$('hud').style.display='block';state='play';S.cut=null;$('zone').textContent='القبو';$('btnA').style.display='none';$('obj').style.display='none';LKy=LKp=LKw=LKq=0;LK2.y=LK2.p=0;
 if(!res){S.wake=6.4;S.wy=P.yaw;S.wk1=S.wk2=0;P.eye=.28;P.pitch=.8;fade.style.transition='none';fade.style.opacity=1;setTimeout(()=>{fade.style.transition='opacity 3.2s';fade.style.opacity=0;setTimeout(()=>{fade.style.transition='opacity .7s'},3400)},80);setTimeout(()=>{if(state==='play'&&CH===2&&S.wake>0)say('آآه… ضهري… لازم أقوم',2800)},700)}else say('رجعت لآخر نقطة حفظ 💾',2400)}
/* ---------- التحديث ---------- */
const mkYusuf=()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');if(g.filter!==undefined)g.filter='blur(4px)';g.fillStyle='#a3b3cb';g.beginPath();g.arc(46,70,19,0,7);g.fill();g.fillRect(64,58,84,30);g.fillRect(146,60,62,12);g.fillRect(146,76,58,12);
 const t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,opacity:0,fog:false}));s.scale.set(1.2,.6,1);return s};
function update(dt){S.t+=dt;time+=dt;lookStep(dt);const f=F();
 if(S.wake>0)wakeUp(dt);else if(!S.hid){if(S.lvl===0&&cell(0,Math.floor(P.x/CS),Math.floor(P.z/CS))==='P'){S.cut={mode:'fall',t:0};state='cut';sfx.scare();input.f=input.s=0;stick.id=null;setStick(false);$('btnA').style.display='none';return}
  const ff=clamp(input.f+input.kf,-1,1),s=clamp(input.s+input.ks,-1,1),mag=Math.min(1,Math.hypot(ff,s));P.moving=mag>.08;
  const wantSprint=P.sprint&&P.moving&&!P.exhaust&&!P.crouch;if(wantSprint){P.st=Math.max(0,P.st-20*dt);if(P.st<=0)P.exhaust=true}else{P.st=Math.min(100,P.st+13*dt);if(P.exhaust&&P.st>25)P.exhaust=false}
  const sp=(wantSprint?4.3:P.crouch?1.3:2.3)*mag*(S.flood>.04?.85:1),m1=Math.max(mag,.001);P.sprintOn=wantSprint;
  if(P.moving){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw),dx=(fx*ff+rx*s)/m1*sp*dt,dz=(fz*ff+rz*s)/m1*sp*dt,ox=P.x,oz=P.z;
   const okT=(x,z)=>S.lvl||P.crouch||cell(0,Math.floor(x/CS),Math.floor(z/CS))!=='T';
   if(free(P.x+dx,P.z,.3,S.lvl)&&okT(P.x+dx,P.z))P.x+=dx;else if(!okT(P.x+dx,P.z)&&S.t-(S.lowT||-9)>3){S.lowT=S.t;say('السقف واطي… اتحنّي 🧎',2200)}
   if(free(P.x,P.z+dz,.3,S.lvl)&&okT(P.x,P.z+dz))P.z+=dz;const mv=Math.hypot(P.x-ox,P.z-oz);P.walk+=mv;const stride=wantSprint?1.35:P.crouch?1.1:1.7;
   if(mv>0&&P.walk>=stride){P.walk=0;sfx.step(wantSprint?.4:P.crouch?.05:.2)}P.bob+=mv*6.2832/stride}
  P.eye+=((P.crouch?1.0:1.6)-P.eye)*Math.min(1,8*dt);headFx(dt,P.moving,wantSprint,P.crouch);
  for(const w of waiters){if(w.lie)continue;const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz);if(d<.75&&d>.001){const px=P.x+dx/d*(.75-d),pz=P.z+dz/d*(.75-d);if(free(px,P.z,.3,S.lvl))P.x=px;if(free(P.x,pz,.3,S.lvl))P.z=pz}}
 }
 /* العنبر: لمبات صغيرة تظهر بعد شوية */
 if(f.valve)S.flood=Math.min(.1,(S.flood||0)+dt*.004);dyn.flood.visible=!!f.valve&&S.lvl===0;dyn.flood.position.y=(S.flood||0);
 if(zoneOf(P.x,P.z)===2&&S.lvl===0)S.wardT=(S.wardT||0)+dt;if(S.wardT>22)S.lateOn=1;
 /* مرحلة الكشاف على الزجاج => النار */
 if(f.woodDone&&f.gas&&f.shDone&&!f.lit&&P.light&&!S.hid&&S.lvl===0){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let hit=false;dyn.shardM.forEach(s=>{const mx=s.position.x-P.x,mz=s.position.z-P.z,md=Math.hypot(mx,mz);if(md<10&&md>.8&&(mx*fx+mz*fz)/md>.93&&los(P.x,P.z,s.position.x,s.position.z))hit=true});
  S.ign=hit?(S.ign||0)+dt:Math.max(0,(S.ign||0)-dt);if(S.ign>1.8)ignite()}
 flick=P.light?(Math.random()<.012?.5:1):0;spot.intensity=flick*2.6;glow.intensity=P.light?.35:.55;
 updFuse(dt);updBoom(dt);updGen(dt);updLights(dt);updWaiters(dt);updSound(dt);if(state!=='play')return;
 /* وهج الأغراض لما تبص عليها بالظبط */
 {const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);for(const it of ITEMS2){if(!it.glow)continue;const p=it.mesh.position,mx=p.x-P.x,mz=p.z-P.z,md=Math.hypot(mx,mz);const k=(it.on&&it.l===S.lvl&&md<3.5&&md>.2)?Math.max(0,((mx*fx+mz*fz)/md-.95)/.05):0;it.glow.material.opacity+=(k*.4-it.glow.material.opacity)*Math.min(1,6*dt)}}
 /* خطوة وتلميح */
 {const o=objective()[0];if(o!==S.step){S.step=o;S.stepT=0}else S.stepT+=dt;$('btnHint').style.display=S.stepT>600?'':'none'}
 hudT-=dt;if(hudT<=0){hudT=.15;const t=target(),b=$('btnA');if(t){if(b.textContent!==t.label)b.textContent=t.label;b.style.display='block'}else b.style.display='none';
  const inv=(f.crowbar&&!f.storeOpen?'🔧 ':'')+(f.jerry?'⛽ ':'')+(f.key1?'🔑 ':'')+(f.shovel?(f.hot?'🪏🔥 ':'🪏 '):'')+(f.planks?'🪵'+f.planks+' ':'')+(f.shards?'🪞'+f.shards+' ':'')+(f.rkey?(f.forged?'🗝️✔ ':'🗝️ '):'')+(f.bomb?'📦 ':'')+(f.cloth?(f.clothLit?'🧵🔥 ':'🧵 '):'')+(f.gkey?'🔑⚡ ':'');const pp=Object.keys(f.got).filter(k=>NOTES[k]).length+Object.keys(f.opened).length;const txt=inv+(pp?'📄 '+pp:'');$('inv').textContent=txt;$('inv').style.display=txt?'flex':'none';$('obj').style.display='none';$('batFill').style.width='100%';$('stFill').style.width=P.st+'%'}
 if(AC){const bi=danger>.05?1.1-danger*.75:99;beatT-=dt;if(beatT<=0&&danger>.05){sfx.beat();beatT=bi}creakT-=dt;if(creakT<=0){const a=Math.random()*6.28;sfx.creak(P.x+Math.cos(a)*9,P.z+Math.sin(a)*9);creakT=9+Math.random()*14}}}
function ignite(){const f=F();f.lit=1;S.ign=0;dyn.fire.forEach(s=>s.visible=true);for(let i=0;i<10;i++)fire(FIRE.x+(rnd()-.5)*1.6,FIRE.z+(rnd()-.5)*1.6,0);sfx.scare();shake=Math.max(shake,.4);one('fire',.6,1);vibe([60,40,100]);
 const w=waiters[0];if(!w.dead){w.st='doom';w.bt=0;S.chase=null}save()}
function updGen(dt){const g=dyn.gen2;if(!g)return;const on=F().power?1:0;g.v+=(on*16-g.v)*Math.min(1,dt*(on?.6:2));g.sp.rotation.z+=g.v*dt;const vb=on?Math.min(1,g.v/10)*.012:0;g.g.position.y=Math.sin(S.t*47)*vb;g.g.rotation.z=Math.sin(S.t*53)*vb*.4}
function updSound(dt){if(!AC)return;const f=F();if(dyn.water){dyn.water.material.uniforms.uT.value=S.t;dyn.water.visible=!!f.valve;dyn.pool.visible=!!f.valve;const wd=Math.hypot(P.x-12.5,P.z-40.5)+(S.lvl?6:0);loopTo('rain',f.valve?Math.max(0,.8*(1-wd/45)):0,dt)}let fd=99;if(f.lit)fd=Math.hypot(FIRE.x-P.x,FIRE.z-P.z);loopTo('fire',fd<18?.55*(1-fd/18):0,dt);
 loopTo('danger',S.chase?.5:Math.min(.5,danger*.6),dt);loopTo('wade',P.moving&&S.lvl===0&&(S.flood||0)>.04?.6:0,dt,P.sprintOn?1.25:1);if(f.power)loopTo('gen_loop',.3,dt)}
/* ---------- المشاهد ---------- */
function startFinale(){state='cut';const c=S.cut={mode:'fin',t:0,fl:{}};input.f=input.s=0;stick.id=null;setStick(false);sprintOn(false);$('btnA').style.display='none';$('hud').style.display='none';S.chase=null;P.light=true;$('btnL').classList.add('on');clearSv();
 c.px=93.8;c.pz=94.5;c.arc=waiters.filter(w=>!w.dead).map((w,i)=>({w,x:c.px+3.2+Math.abs(i-4.5)*.45+(i%2)*.9,z:c.pz+(i-4.5)*1.15}));
 c.Y=mkYusuf();c.Y.position.set(94.5,1.0,102.3);root.add(c.Y);debAll.push(c.Y)}
function cut(dt){const c=S.cut;if(!c)return;c.t+=dt;if(c.mode==='fin')updGen(dt);const t=c.t;S.t+=dt;if(!c.am)c.w=(c.w||0)*Math.max(0,1-3*dt);c.am=0;updLights(dt);
 if(c.mode==='fall'){CHY=-Math.pow(t,2)*6;P.pitch=Math.max(-1.2,P.pitch-dt*.5);if(t>.5&&!c.f){c.f=1;fade.style.transition='opacity 1s';fade.style.opacity=1}if(t>1.8){fade.style.transition='opacity .7s';CHY=0;die('pit','وقعت في الضلمة اللي تحت… ومفيش قاع.')}return}
 if(c.mode==='climb'){if(c.t>.55&&!c.fl){c.fl=1;fade.style.opacity=1}if(c.t>.7&&!c.sw){c.sw=1;S.lvl=c.up?1:0;CHY=S.lvl?FY:0;P.x=7.9+(c.up?0:0);P.z=7.5;P.yaw=c.up?-Math.PI/2:-Math.PI/2;fade.style.opacity=0;say(S.lvl?'الدور العلوي… ضلمة وتراب':'رجعت الغسيل',2200);save()}
  if(c.t>1.3){S.cut=null;state='play'}return}
 const at=(k,fn)=>{if(!c.fl[k]&&t>=k){c.fl[k]=1;fn()}};
 {const dx=c.px-P.x,dz=c.pz-P.z,d=Math.hypot(dx,dz);if(d>.12){const st=Math.min(d,2.4*dt);P.x+=dx/d*st;P.z+=dz/d*st;P.bob+=st*6.2832/1.7;P.walk+=st;c.wk=1;if(P.walk>1.7){P.walk=0;sfx.step(.2)}}else c.wk=0}
 if(t<7)aim(c,Math.PI/2,1.1,dt,2.5);LKw=c.w||0;headFx(dt,c.wk,false,false);
 at(.4,()=>{c.arc.forEach(a=>{a.w.g.visible=true;a.w.x=Math.max(a.w.x,0)})});
 c.arc.forEach((a,i)=>{const w=a.w,dx=a.x-w.x,dz=a.z-w.z,d=Math.hypot(dx,dz);let mv=false;if(d>.15&&t>.3){const st=Math.min(d,4.6*dt);w.x+=dx/d*st;w.z+=dz/d*st;mv=true;w.ang+=ang(w.ang,Math.atan2(dx,dz))*Math.min(1,9*dt)}else w.ang+=ang(w.ang,Math.atan2(c.px-w.x,c.pz-w.z))*Math.min(1,2*dt);setAnim(w.g,mv?'run':'idle',dt,1);w.g.position.set(w.x,0,w.z);w.g.rotation.y=w.ang;w.g.visible=true});
 at(2,()=>{dyn.genLampM.color.setHex(0xff2200);one('gen_start',1);shake=.15});
 at(4.6,()=>{dyn.genLampM.color.setHex(0x44ff66);shake=.35});
 at(5.4,()=>{F().power=1;dyn.elevM.color.setHex(0x9fb8a8);shake=.5;sfx.power&&sfx.power();vibe([80,40,120])});
 if(t>6)loopTo('gen_loop',.5,dt);
 /* لفّة بطيئة: وراك المساجين */
 if(t>7.2&&t<11.4)aim(c,-Math.PI/2,.9,dt,2);
 at(9.5,()=>{sfx.step(.1)});
 /* الدكتور بيطلع من الفتحة على يمينك */
 at(11.2,()=>{const m=monsterMesh;m.visible=true;m.rotation.order='YXZ';c.m={x:94.5,z:82.2};m.position.set(c.m.x,0,c.m.z);sfx.growl&&sfx.growl(c.m.x,c.m.z,2);shake=.35;vibe([60,40,120])});
 if(c.m){const m=monsterMesh,u=m.userData,dx=c.px-c.m.x,dz=c.pz-c.m.z,d=Math.hypot(dx,dz),sp=d>6.2?1.6:0;if(sp){const st=Math.min(d-6.2,sp*dt);c.m.x+=dx/d*st;c.m.z+=dz/d*st}c.ph=(c.ph||0)+dt*(sp?sp*2.2:0);const k=sp?1:0;
  m.position.set(c.m.x,Math.abs(Math.sin(c.ph))*.05*k,c.m.z);m.rotation.y+=ang(m.rotation.y,Math.atan2(dx,dz))*Math.min(1,8*dt);m.rotation.x+=((sp?.1:0)-m.rotation.x)*Math.min(1,6*dt);m.scale.set(1,1,1);
  if(u.legL){const a=Math.sin(c.ph);u.legL.rotation.x=a*.8*k;u.legR.rotation.x=-a*.8*k;u.armL.rotation.x=-.4-a*.6*k;u.armR.rotation.x=-.4+a*.6*k}
  if(sp&&Math.floor(c.ph/Math.PI)!==Math.floor((c.ph-dt*sp*2.2)/Math.PI))sfx.stepM(c.m.x,c.m.z,.7)}
 if(t>11.8&&t<15.2)aim(c,0,.7,dt,2);
 /* يوسف على يسارك في آخر القاعة: راسه بتطلّ من الباب وبيقع على طول */
 at(15.6,()=>{c.Y.material.opacity=.0;c.yy=1});
 if(c.yy){const k=t-15.6;if(k<1.4)c.Y.material.opacity=Math.min(.55,k*.5);if(t>17.1){const q=Math.min(1,(t-17.1)*1.6);c.Y.material.rotation=-1.45*q;c.Y.position.y=1.0-.75*q;c.Y.scale.set(1.2+1.6*q,.6+.4*q,1)}}
 if(t>15.4&&t<19.2)aim(c,Math.PI,.65,dt,2);
 at(17.2,()=>{shake=.2;sfx.thud&&sfx.thud()});
 if(t>20.4&&!c.f2){c.f2=1;fade.style.transition='opacity 1.6s';fade.style.opacity=1}
 if(t>23&&!c.end){c.end=1;endScreen()}}
function endScreen(){stopLoops();state='end';S.cut=null;monsterMesh.visible=false;$('hud').style.display='none';$('btnA').style.display='none';fade.style.opacity=0;
 screen(`<div class="box"><h1>🌑 نهاية الفصل الثاني</h1><p>مش عارف وقع فين… هحاول ألحقه قريب.</p><p class="tip">الفصل التالت: الدكتور منير.</p><div class="row"><button id="go" onclick="CH2.begin()">العب الفصل تاني</button><button onclick="menu()">🏠 القائمة</button></div></div>`)}
return{begin,resume,go,update,cut,act,hint,leave,toggleSafe,hasSave:()=>!!readSv(),get active(){return active},S,L,Z,waiters,spots,ITEMS2,target,startFinale,free,get root(){return root},enter,reset,build,GEN,FIRE,lights,dyn,bars,ignite,explode,applyState,openDrawer,zoneOf,cc,WP,SOLID,cell,objective}})();
