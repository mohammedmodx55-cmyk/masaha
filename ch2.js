/* ===== الفصل الثاني: القبو =====
   ملف واحد مربوط بنفس اللعبة (بيستخدم نفس الخامات والصوت والتحكم والأدوات بتاعة الفصل الأول).
   بيتشغّل من القائمة أو من نهاية الفصل الأول. */
const CH2=(()=>{
const W=28,H=17,FY=3.6,SL=.6,rnd=rng(2004);
/* ---------- الصوت (audio2.js): مطر=شلال، مياه، محابس، مولّد، نار، دانجر ---------- */
const SB2={},LP={};let snLoad=0;
function snds(){if(!AC||snLoad||!window.SND2)return;snLoad=1;for(const k in SND2){try{const b=atob(SND2[k].split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);AC.decodeAudioData(u.buffer,buf=>{SB2[k]=buf},()=>{})}catch(e){}}}
function one(k,vol,rate){if(!AC||!SB2[k]||!SET.snd)return null;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SB2[k];s.playbackRate.value=rate||1;g.gain.value=vol;s.connect(g);g.connect(master);s.start();return{s,g}}
function loopTo(k,target,dt,rate){if(!AC||!SB2[k])return;let l=LP[k];if(!l){if(target<.004)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SB2[k];s.loop=true;g.gain.value=0;s.connect(g);g.connect(master);s.start();l=LP[k]={s,g,v:0}}
 l.v+=(target-l.v)*Math.min(1,dt*3);l.g.gain.value=l.v;if(rate)l.s.playbackRate.value=rate}
function stopLoops(){for(const k in LP){try{LP[k].s.stop()}catch(e){}delete LP[k]}}
/* ---------- الخرائط: دورين ---------- */
const mk2=()=>Array.from({length:H},()=>Array(W).fill('#')),carve=(m,x0,x1,y0,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)m[y][x]=c||'.'};
const L=[mk2(),mk2()],Z=[mk2(),mk2()];            // Z: نوع المكان (0 عادي، 1 محروق، 2 عنابر، 3 مولّد)
{const m=L[0];carve(m,3,5,5,11);carve(m,1,2,7,9,'P');carve(m,3,5,3,4);carve(m,6,19,8,8);carve(m,9,13,5,11);carve(m,16,16,3,7);carve(m,13,19,1,3);
 carve(m,16,16,9,12);carve(m,16,19,11,13);carve(m,3,16,13,13);carve(m,4,4,12,12);carve(m,4,5,14,15);carve(m,8,9,14,15);carve(m,12,13,14,15);
 carve(m,21,26,4,12);m[8][20]='D';
 carve(Z[0],13,19,1,3,1);carve(Z[0],16,16,3,7,1);carve(Z[0],3,16,13,13,2);carve(Z[0],4,13,14,15,2);carve(Z[0],20,26,4,12,3);carve(Z[0],16,19,11,13,0)}
{const m=L[1];carve(m,3,5,5,11);carve(m,3,5,3,4);carve(m,6,20,8,8);m[8][14]='R';carve(m,9,13,5,11);carve(m,16,16,3,7);m[5][16]='R';carve(m,13,19,1,3);
 carve(m,6,8,4,6);carve(m,7,7,7,7);carve(m,6,8,10,12);carve(m,7,7,9,9);carve(m,16,20,9,13);carve(Z[1],13,19,1,3,1)}
const isOpen=c=>c==='.'||c==='R'||c==='D'||c==='P';
const cell=(l,x,y)=>(x<0||y<0||x>=W||y>=H)?'#':L[l][y][x];
const GRATES=[[7,8],[13,10],[16,12],[8,13],[14,13]];
const HOLES=[
 {id:0,x:33,z:18,shape:'circle',rx:1.7,rz:1.7,cells:[10,5],valve:{x:27.06,z:19.6,nx:1,nz:0},exit:{x:33,z:21.3},wheel:true,jam:false},
 {id:1,x:54,z:39,shape:'oct',rx:1.9,rz:1.9,cells:[17,12],valve:{x:59.94,z:39,nx:-1,nz:0},exit:{x:54,z:35.9},wheel:false,jam:false},
 {id:2,x:54,z:6,shape:'rect',rx:2.3,rz:1.3,cells:[17,1],valve:{x:45,z:3.06,nx:0,nz:1},exit:{x:54,z:8.7},wheel:true,jam:true}];
const GATE={cx:20,cy:8,x:61.5,z:25.5};
const GEN={x:76.5,z:25.5};
/* ---------- حالة اللعبة ---------- */
const S={lvl:0,drained:[0,0,0],has:{crowbar:0,wheel:0,fuel:0,key:0},gate:0,wheelOn:0,fuelIn:0,got:{},flood:0,seep:0,t:0,climb:null,cut:null,turn:null};
let debAll=[],built=false,active=false,root,hid=[],sv={},matF=[],matW=[],waterM,floodMesh,pitSheet,lights=[],colls=[],itemsL=[],valves=[],ladders=[],holeObjs=[],waiters=[],fireSp=[],decoMon,fade,keysDown=0,wcols=[],hudT=0,sndT=0,vp=null;
let fogCol0=0,shB=null;const fogOld=scene.fog.density,ambOld=ambient.intensity;
/* ---------- مواد (نفس خامات الفصل الأول: plaster / tile / rough / metal2) ---------- */
const WTINT=[0xa3aea8,0x6d6760,0xa0b0a4,0x9ea3a0];
function envMat(map,src,col,ns,vc){const m=phong(map,{vertexColors:vc!==false});m.side=THREE.DoubleSide;skin(m,src,col,ns);return m}
function mat3(k,col,ns){const m=new THREE.MeshPhongMaterial({map:WALLTEX[0],vertexColors:true,color:col,shininess:5,specular:0x0c0c0c,side:THREE.DoubleSide});imgTex('tex/'+k+'.jpg',t=>{t.anisotropy=8;m.map=t;m.needsUpdate=true});imgTex('tex/'+k+'N.jpg',t=>{t.anisotropy=8;m.normalMap=t;m.normalScale.set(ns||1,ns||1);m.needsUpdate=true});return m}
function imgTex(src,cb){if(!src)return;const im=new Image();im.onload=()=>{const t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;cb(t)};im.src=src}
const aoAt=(l,x,y)=>{let n=0;for(const[a,b]of[[-1,-1],[0,-1],[-1,0],[0,0]])if(!isOpen(cell(l,x+a,y+b)))n++;return 1-.06*n};
/* ---------- بناء الأدوار ---------- */
function buildLevel(l){const m=L[l],y0=l?FY:0,skipC=l===0?new Set():null,skipF=new Set();
 HOLES.forEach(h=>{for(let a=0;a<2;a++)for(let b=0;b<2;b++){const k=(h.cells[1]+b)*W+h.cells[0]+a;(l?skipF:skipC).add(k)}});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=m[y][x],x0=x*CS,x1=x0+CS,z0=y*CS,z1=z0+CS,zt=Z[l][y][x];
  if(c==='#'){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,nc=cell(l,nx,ny);if(!isOpen(nc))continue;
    const cx=(x+.5)*CS+dx*CS/2,cz=(y+.5)*CS+dy*CS/2,rx=dy,rz=-dx,h=CS/2,pit=nc==='P',yb=pit?-40:y0,yt=y0+HH,a=[cx-rx*h,yb,cz-rz*h],b=[cx+rx*h,yb,cz+rz*h],tz=pit?0:Z[l][ny][nx],rv=.82+rnd()*.28,uo=rnd()*3,
      ua=(a[0]*rx+a[2]*rz)/CS+uo,ub=(b[0]*rx+b[2]*rz)/CS+uo;
    if(pit)quad('c2pit',a,b,[b[0],yt,b[2]],[a[0],yt,a[2]],[dx,0,dy],ua,0,ub,(yt-yb)/CS,[0,0,.5,.5]);
    else{const ya=y0+1.25,A2=[a[0],ya,a[2]],B2=[b[0],ya,b[2]],cA=[a[0],yt,a[2]],cB=[b[0],yt,b[2]],o=.045,no=[dx*o,0,dy*o],mv=(p,k,y)=>[p[0]+no[0]*k,y,p[2]+no[2]*k],g0=.72*rv,g1=.95*rv;
     quad('c2t'+l,a,b,B2,A2,[dx,0,dy],ua*1.4,0,ub*1.4,1.25/2,[g0,g0,g1,g1]);
     quad('c2w'+l+'z'+tz,A2,B2,cB,cA,[dx,0,dy],ua,1.25/CS,ub,1,[1.1*rv,1.1*rv,.88*rv,.88*rv]);
     const tc=[.7,.7,.7,.7],tn=[dx,0,dy],up=[0,1,0],dn=[0,-1,0];
     /* خط الفصل (دادو) + بيز + كورنيش: بروز حقيقي */
     quad('c2tr'+l,mv(A2,1,ya-.07),mv(B2,1,ya-.07),mv(B2,1,ya+.05),mv(A2,1,ya+.05),tn,0,0,1,.1,tc);quad('c2tr'+l,mv(A2,1,ya+.05),mv(B2,1,ya+.05),mv(B2,0,ya+.05),mv(A2,0,ya+.05),up,0,0,1,.1,tc);quad('c2tr'+l,mv(A2,0,ya-.07),mv(B2,0,ya-.07),mv(B2,1,ya-.07),mv(A2,1,ya-.07),dn,0,0,1,.1,tc);
     quad('c2tr'+l,mv(a,1.5,y0),mv(b,1.5,y0),mv(b,1.5,y0+.17),mv(a,1.5,y0+.17),tn,0,0,1,.1,[.62,.62,.62,.62]);quad('c2tr'+l,mv(a,1.5,y0+.17),mv(b,1.5,y0+.17),mv(b,0,y0+.17),mv(a,0,y0+.17),up,0,0,1,.1,[.62,.62,.62,.62]);
     quad('c2tr'+l,mv(cA,2,yt-.16),mv(cB,2,yt-.16),mv(cB,2,yt),mv(cA,2,yt),tn,0,0,1,.1,[.35,.35,.35,.35]);quad('c2tr'+l,mv(cA,0,yt-.16),mv(cB,0,yt-.16),mv(cB,2,yt-.16),mv(cA,2,yt-.16),dn,0,0,1,.1,[.35,.35,.35,.35]);
     faces2.push({l,cx,cz,nx:dx,nz:dy,rx,rz,zt:tz,y0})}}continue}
  if(c==='P')continue;
  if(!skipF.has(y*W+x))quad('c2f'+l,[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],[0,1,0],x0/2,z1/2,x1/2,z0/2,[aoAt(l,x,y+1),aoAt(l,x+1,y+1),aoAt(l,x+1,y),aoAt(l,x,y)]);
  if(!(skipC&&skipC.has(y*W+x)))quad('c2c'+l,[x0,y0+HH,z0],[x1,y0+HH,z0],[x1,y0+HH,z1],[x0,y0+HH,z1],[0,-1,0],x0/3,z0/3,x1/3,z1/3,[aoAt(l,x,y),aoAt(l,x+1,y),aoAt(l,x+1,y+1),aoAt(l,x,y+1)]);
  if(l===0)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(cell(0,x+dx,y+dy)==='P'){const cx=(x+.5)*CS+dx*CS/2,cz=(y+.5)*CS+dy*CS/2,rx=dy,rz=-dx,h=CS/2;
    quad('c2pit',[cx-rx*h,-.5,cz-rz*h],[cx+rx*h,-.5,cz+rz*h],[cx+rx*h,0,cz+rz*h],[cx-rx*h,0,cz-rz*h],[dx,0,dy],0,0,1,.2,[.5,.5,.5,.5])}}}
const faces2=[];
function holeShape(h){const s=new THREE.Shape(),cx=h.x,cy=-h.z,rx=h.rx,rz=h.rz;
 if(h.shape==='circle')s.absarc(cx,cy,rx,0,Math.PI*2,false);
 else if(h.shape==='oct'){for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,x=cx+Math.cos(a)*rx*1.08,y=cy+Math.sin(a)*rz*1.08;i?s.lineTo(x,y):s.moveTo(x,y)}s.closePath()}
 else{const r=.6,x0=cx-rx,x1=cx+rx,y0=cy-rz,y1=cy+rz;s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1);s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0)}
 return s}
function fixUV(g){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){if(Math.abs(n.getY(i))>.5){uv[i*2]=p.getX(i)/2;uv[i*2+1]=p.getZ(i)/2}else{uv[i*2]=(p.getX(i)+p.getZ(i))/2;uv[i*2+1]=p.getY(i)/2}}g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
/* مياه: ماتريال الشلال/السدادة */
const wfV='varying vec3 vP;varying vec3 vW;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const wfF='uniform float uT;uniform float uA;uniform float uF;varying vec3 vP;varying vec3 vW;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
 'void main(){float a=atan(vP.z,vP.x)*3.;float s=n(vec2(vW.x*4.+vW.z*5.,vW.y*.9+uT*7.))*.6+n(vec2(vW.x*11.-vW.z*9.,vW.y*2.2+uT*13.))*.4;float al=(.28+.62*s)*uA;al*=mix(1.,smoothstep(-16.,-1.,vW.y),uF);vec3 c=mix(vec3(.05,.12,.14),vec3(.62,.76,.8),s*s);gl_FragColor=vec4(c,al);}';
const mkWF=(fade)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uA:{value:1},uF:{value:fade?1:0}},vertexShader:wfV,fragmentShader:wfF});
const plugM=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:{value:0}},vertexShader:wfV,fragmentShader:'uniform float uT;varying vec3 vP;varying vec3 vW;void main(){float r=sin(vW.x*5.+uT*1.7)*sin(vW.z*4.-uT*1.3);vec3 c=vec3(.012,.04,.045)+vec3(.03,.06,.065)*max(r,0.);gl_FragColor=vec4(c,1.);}'});
/* ---------- أدوات المجسمات ---------- */
const metalM=()=>{const m=new THREE.MeshPhongMaterial({color:0x6a5a4a,shininess:18,specular:0x222222});skin(m,'metal2',0x8a7868,1);return m};
function addMesh(g,mat,x,y,z,cast){const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=!!cast;root.add(m);return m}
const col=(x0,z0,x1,z1,l,pass)=>colls.push({x0,z0,x1,z1,l,pass});
const colC=(x,z,r,l)=>col(x-r,z-r,x+r,z+r,l);
function prop(kind,l,x,z,ry,r,sc){const y=l?FY:0;let g=null;if(window.PROPS3D&&PROPS3D[kind])g=p3inst(kind,sc||1,true);else if(PROPGEO[kind]){g=new THREE.Mesh(PROPGEO[kind](),propMat);g.castShadow=true;g.receiveShadow=true}
 if(!g)return null;g.position.set(x,y,z);g.rotation.y=ry||0;root.add(g);if(r)colC(x,z,r,l);return g}
function rubble(cx,cy,l){const y=l?FY:0,m=new THREE.MeshPhongMaterial({color:0x4d4a45,shininess:3});skin(m,'rough',0x6a665e,1);
 for(let i=0;i<22;i++){const s=.4+rnd()*.9,g=new THREE.BoxGeometry(s*(.8+rnd()),s*(.5+rnd()*.7),s*(.8+rnd())),mm=new THREE.Mesh(g,m);mm.position.set((cx+.5)*CS+(rnd()-.5)*2.7,y+s*.3+rnd()*(i>12?1.3:.3),(cy+.5)*CS+(rnd()-.5)*2.7);mm.rotation.set(rnd()*3,rnd()*3,rnd()*3);mm.castShadow=mm.receiveShadow=true;root.add(mm)}
 for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.25,.25,3.2),metalM());b.position.set((cx+.5)*CS,y+1+i*.5,(cy+.5)*CS+(rnd()-.5)*1.5);b.rotation.set((rnd()-.5)*.9,(rnd()-.5)*.6,0);root.add(b)}
}
/* ---------- مصابيح ---------- */
function lampC(l,x,z,col,I,sz){const y=(l?FY:0)+HH-.35,s=glowSprite(col,sz||1.3);s.position.set(x,y,z);root.add(s);const hz=glowSprite(col,5.2);hz.position.set(x,y-.2,z);hz.material.opacity=.2;root.add(hz);lights.push({x,y:y-.1,z,l,col,I,fl:false,seed:x*3+z,spr:s,hz})}
function lamp(l,x,z,state){const y=(l?FY:0)+HH-.12;let g=p3inst('fluorescent_lamp',1.15,false);if(!g){g=new THREE.Mesh(new THREE.BoxGeometry(1.2,.06,.14),new THREE.MeshBasicMaterial({color:state?0xdde8d8:0x222222}))}
 g.position.set(x,y,z);g.rotation.y=(Math.abs(x*7+z)%2<1)?0:Math.PI/2;root.add(g);
 if(state){const s=glowSprite(0xcfe6d0,1.7);s.position.set(x,y-.15,z);root.add(s);const L2={x,y:y-.4,z,l,col:0xcfe9d6,I:state===2?.9:1.1,fl:state===2,seed:x*3+z,spr:s};lights.push(L2)}}
/* ---------- بناء كل العالم ---------- */
function build(){if(built)return;built=true;root=new THREE.Group();root.visible=false;scene.add(root);
 buildLevel(0);buildLevel(1);xl.forEach(l=>root.add(l));
 /* مواد الحيطان والأرض/السقف: نفس خامات الفصل الأول */
 for(let l=0;l<2;l++){const tm=envMat(FLOORTEX,'tile',0x93a39a,1.3);tm.emissive=new THREE.Color(0x070908);{const me=addGeo2('c2t'+l,tm);if(me)me.castShadow=true}const trm=envMat(WALLTEX[0],'plaster',0x77756f,1.4);addGeo2('c2tr'+l,trm)}
 for(let l=0;l<2;l++)for(let zt=0;zt<4;zt++){const mm=mat3(['wp','wb','dp','cb'][zt],[0xe6e8e4,0xd0ccc6,0xe2e4de,0xd8d4ce][zt],1.15);mm.emissive=new THREE.Color(0x171917);const me=addGeo2('c2w'+l+'z'+zt,mm);if(me)matW.push(mm)}
 {const mm=envMat(FLOORTEX,'tile',0x8e8d86,1.4);mm.emissive=new THREE.Color(0x070807);addGeo2('c2f0',mm);matF.push(mm);const m1=mat3('wf',0xe0d8cc,1);addGeo2('c2f1',m1)}
 addGeo2('c2c0',mat3('rp',0xcfccc6,1));addGeo2('c2c1',mat3('rp',0xdad7d1,1));
 {const pm=new THREE.MeshPhongMaterial({vertexColors:true,color:0x6f736d,shininess:2,side:THREE.DoubleSide});skin(pm,'plaster',0x6f736d,1);addGeo2('c2pit',pm)}
 /* ديكالات (شقوق/بقع/دم) */
 {const r=rng(404);faces2.forEach(f=>{if(r()>.2)return;const q=r(),t=q<.2?6:q<.4?4:q<.55?3:q<.68?1:q<.76?2:q<.88?10+(r()*4|0):7+(r()*3|0),sz=t>=7?1.9:t===6?2.2:1.3,off=(r()-.5)*1.1,yy=f.y0+.7+r()*.7,
   ax=f.cx+f.rx*(off-sz/2)+f.nx*.015,az=f.cz+f.rz*(off-sz/2)+f.nz*.015,bx=f.cx+f.rx*(off+sz/2)+f.nx*.015,bz=f.cz+f.rz*(off+sz/2)+f.nz*.015;quad('c2d'+t,[ax,yy,az],[bx,yy,bz],[bx,yy+sz,bz],[ax,yy+sz,az],[f.nx,0,f.nz],0,0,1,1)});
  for(let t=1;t<=13;t++){const me=geoMesh('c2d'+t,new THREE.MeshPhongMaterial({map:DECT[t],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,shininess:2,specular:0x050505}));if(me){me.receiveShadow=true;root.add(me)}}}
 /* بلاطات الفتحات (سقف/أرضية بنفس الوقت) + مياه السدّادة */
 HOLES.forEach(h=>{const sh=new THREE.Shape(),x0=h.cells[0]*CS,z0=h.cells[1]*CS,S2=2*CS;sh.moveTo(x0,-z0);sh.lineTo(x0+S2,-z0);sh.lineTo(x0+S2,-(z0+S2));sh.lineTo(x0,-(z0+S2));sh.closePath();sh.holes.push(holeShape(h));
  const g=new THREE.ExtrudeGeometry(sh,{depth:SL,bevelEnabled:false,curveSegments:40});g.rotateX(-Math.PI/2);g.translate(0,HH,0);fixUV(g);const sm=envMat(WALLTEX[0],'plaster',0x8a928c,1.2,false);const sl=addMesh(g,sm,0,0,0);
  {const big=Object.assign({},h,{rx:h.rx*1.13+.08,rz:h.rz*1.13+.08}),rs=new THREE.Shape(holeShape(big).getPoints(40));rs.holes.push(new THREE.Path(holeShape(h).getPoints(40)));const rm=metalM();rm.color.multiplyScalar(.7);[[HH-.11,.11],[FY,.09]].forEach(([yy,dd])=>{const rg=new THREE.ExtrudeGeometry(rs,{depth:dd,bevelEnabled:false});rg.rotateX(-Math.PI/2);rg.translate(0,yy,0);const rmm=new THREE.Mesh(rg,rm);rmm.castShadow=true;root.add(rmm)})}
  const pg=new THREE.ShapeGeometry(holeShape(h),32);pg.rotateX(-Math.PI/2);pg.translate(0,HH+.1,0);const plug=new THREE.Mesh(pg,plugM);root.add(plug);
  const sg=new THREE.ExtrudeGeometry(holeShape(h),{depth:HH,bevelEnabled:false,curveSegments:32});sg.rotateX(-Math.PI/2);sg.translate(-h.x,0,-h.z);const stream=new THREE.Mesh(sg,mkWF(false));stream.position.set(h.x,0,h.z);stream.visible=false;stream.frustumCulled=false;root.add(stream);
  /* سلم حديد */
  const lg=new THREE.Group(),mt=metalM(),zz=h.z+(h.exit.z>h.z?1:-1)*(h.rz-.28),lm=window.PROPS3D&&PROPS3D.ladder?p3inst('ladder',.54,true):null;
  if(lm){lm.position.set(h.x,0,zz);lm.rotation.y=h.exit.z>h.z?Math.PI:0;lg.add(lm)}else{[-.32,.32].forEach(dx=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.06,FY+.6,.06),mt);r.position.set(h.x+dx,(FY+.6)/2-.1,zz);lg.add(r)});
  for(let k=0;k<12;k++){const r=new THREE.Mesh(new THREE.BoxGeometry(.7,.04,.05),mt);r.position.set(h.x,.25+k*.3,zz);lg.add(r)}}
  lg.visible=false;root.add(lg);{const mh=window.PROPS3D&&PROPS3D.manhole?p3inst('manhole',.12,true):null;if(mh){mh.position.set(h.x+(h.rx+1.1)*(h.id%2?-1:1),FY+.02,h.z-(h.exit.z>h.z?1:-1)*.4);mh.rotation.set(0,h.id*1.7,0);root.add(mh)}}
  holeObjs.push({h,plug,stream,ladder:lg});
  /* حلقة بلاطة مكسورة حوالين الفتحة من فوق */
  for(let i=0;i<7;i++){const a=rnd()*6.28,rr=(h.shape==='rect'?h.rx:h.rx)+.25+rnd()*.5,c=new THREE.Mesh(new THREE.BoxGeometry(.2+rnd()*.3,.08,.2+rnd()*.3),sm);c.position.set(h.x+Math.cos(a)*rr,FY+.05,h.z+Math.sin(a)*rr*(h.rz/h.rx));c.rotation.y=rnd()*3;root.add(c)}});
 /* مصافي الأرضية */
 GRATES.forEach(([gx,gy])=>{const x=(gx+.5)*CS,z=(gy+.5)*CS;addMesh(new THREE.BoxGeometry(1.5,.02,1.5),new THREE.MeshBasicMaterial({color:0x000000}),x,.012,z);if(window.PROPS3D&&PROPS3D.sewer_grate){for(let k=-1;k<=1;k++){const sg=p3inst('sewer_grate',.045,false);sg.position.set(x,.01,z+k*.55);root.add(sg)}}else{const gm=new THREE.MeshPhongMaterial({color:0x8a8070,shininess:30,specular:0x333333});imgTex(window.TEX2&&TEX2.rgrid,t=>{t.repeat.set(1,1);gm.map=t;gm.needsUpdate=true});addMesh(new THREE.BoxGeometry(1.5,.05,1.5),gm,x,.03,z)}});
 /* ماء الأرضية */
 {const fg={p:[],n:[],u:[],i:[]};for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=L[0][y][x];if(c==='#'||c==='P')continue;const o=fg.p.length/3,x0=x*CS,z0=y*CS;fg.p.push(x0,0,z0+CS,x0+CS,0,z0+CS,x0+CS,0,z0,x0,0,z0);for(let k=0;k<4;k++)fg.n.push(0,1,0);fg.u.push(0,0,1,0,1,1,0,1);fg.i.push(o,o+1,o+2,o,o+2,o+3)}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(fg.p,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(fg.n,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(fg.u,2));bg.setIndex(fg.i);
  waterM=new THREE.MeshPhongMaterial({color:0x000608,specular:0xaabbbb,shininess:120,transparent:true,opacity:.82});floodMesh=new THREE.Mesh(bg,waterM);floodMesh.visible=false;root.add(floodMesh)}
 /* شلال الحفرة (المصعد الواقع): لوح أسود + ميّه */
 {const pg=new THREE.PlaneGeometry(9,16,1,1);pg.rotateY(Math.PI/2);pitSheet=new THREE.Mesh(pg,mkWF(true));pitSheet.position.set(9.06,-8,25.5);pitSheet.visible=false;root.add(pitSheet);
  for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,26,5),new THREE.MeshBasicMaterial({color:0x050505}));c.position.set(3.8+i*.9,-10+14,22.5+(i%3)*2.2);root.add(c)}} // كابلات المصعد الواقع
 buildDeco();buildItems();buildWaiters();buildValves();
 fade=document.getElementById('c2f')||(()=>{const d=document.createElement('div');d.id='c2f';d.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:5;transition:opacity .7s';document.body.appendChild(d);return d})();
}
function addGeo2(key,mat){const m=geoMesh(key,mat);if(m){m.receiveShadow=true;if(/^c2w/.test(key))m.castShadow=true;root.add(m)}return m}
function brokenHole(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.clearRect(0,0,512,512);
 g.beginPath();const pts=[[90,470],[70,330],[110,230],[90,130],[190,60],[260,100],[340,50],[420,130],[400,250],[450,340],[410,470]];pts.forEach((p,i)=>i?g.lineTo(p[0]+(i*37%13)-6,p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle='rgba(2,2,2,.93)';g.fill();g.lineWidth=14;g.strokeStyle='rgba(60,58,52,.8)';g.stroke();
 g.strokeStyle='rgba(20,20,18,.8)';g.lineWidth=3;for(let i=0;i<14;i++){g.beginPath();let x=256+(i-7)*30,y=(i%2?60:470);g.moveTo(x,y);for(let k=0;k<6;k++){x+=(Math.sin(i*7+k)*26);y+=(i%2?1:-1)*45;g.lineTo(x,y)}g.stroke()}
 const t=new THREE.CanvasTexture(c),m=new THREE.MeshPhongMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,shininess:1});
 const x=GEN.x-4.6,z=39-.03,q=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.2),m);q.position.set(x,1.6,z);q.rotation.y=Math.PI;root.add(q);
 const rm=new THREE.MeshPhongMaterial({color:0x4d4a45,shininess:3});skin(rm,'rough',0x6a665e,1);for(let i=0;i<14;i++){const s2=.2+rnd()*.5,b=new THREE.Mesh(new THREE.BoxGeometry(s2*(.8+rnd()),s2*(.5+rnd()*.6),s2*(.8+rnd())),rm);b.position.set(x+(rnd()-.5)*3.4,s2*.25,38.2-rnd()*1.3);b.rotation.set(rnd()*3,rnd()*3,rnd()*3);b.castShadow=b.receiveShadow=true;root.add(b)}}
/* ---------- ديكور الغرف ---------- */
function buildDeco(){brokenHole();
 /* المواسير على الحيطان */
 [[0,13.2,8.1,Math.PI/2*0+Math.PI,1],[0,60.6,12,-Math.PI/2,1],[1,19,26,Math.PI/2,1],[0,40,3.1,0,1],[0,47,3.1,0,1],[0,81-.1,18,-Math.PI/2,1],[0,81-.1,33,-Math.PI/2,1]].forEach(([l,x,z,ry])=>{const g=p3inst('rusty_pipes',1.5,false);if(g){g.position.set(x,(l?FY:0)+1.6,z);g.rotation.y=ry;root.add(g)}});
 /* العارضات الخرسانية في الممر */
 const bm=envMat(WALLTEX[0],'plaster',0x66696a,1,false);for(let x=7;x<=19;x+=3){const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.45,CS),bm);b.position.set((x+.5)*CS,HH-.22,8.5*CS);root.add(b)}
 for(let x=22;x<=26;x+=2){const b=new THREE.Mesh(new THREE.BoxGeometry(.6,.5,9*CS),bm);b.position.set((x+.5)*CS,HH-.25,8*CS+CS*.5*0+8.5*CS-8*CS);root.add(b)}
 /* أعمدة */
 [[(22+.5)*CS,(5+.5)*CS],[(22+.5)*CS,(11+.5)*CS],[(25+.5)*CS,(5+.5)*CS],[(25+.5)*CS,(11+.5)*CS]].forEach(([x,z])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,HH,12),bm);c.position.set(x,HH/2,z);c.castShadow=true;root.add(c);colC(x,z,.4,0)});
 /* المصعد الواقع: إطار الباب المكسور + حاجز */
 { const mt=metalM();[[8.6,1.5,22.4],[8.6,1.5,28.6]].forEach(([x,y,z])=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.3,3,.3),mt);p.position.set(x,y,z);root.add(p)});const t=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,6.5),mt);t.position.set(8.6,3,25.5);t.rotation.x=.04;root.add(t)}
 /* السلم المنهار */
 {const sm=envMat(WALLTEX[0],'rough',0x77746c,1,false);for(let k=0;k<9;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(5.4,.24,.34),sm);b.position.set(13.5,.12+k*.25,13.8-k*.4);b.castShadow=b.receiveShadow=true;root.add(b)}
  col(10.8,9.2,16.2,12.7,0);
  const g=new THREE.Group(),mt=metalM();for(let i=0;i<7;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(.06,2.2,.06),mt);r.position.set(10.9+i*.8,1.3,12.3);g.add(r)}const ch=new THREE.Mesh(new THREE.TorusGeometry(.22,.04,5,10),mt);ch.position.set(13.5,1.1,12.3);g.add(ch);root.add(g);
  const tx=document.createElement('canvas');tx.width=256;tx.height=64;const c=tx.getContext('2d');c.fillStyle='#1b1410';c.fillRect(0,0,256,64);c.fillStyle='#b84a3a';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('مقفول — ممنوع',128,42);const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.32),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(tx)}));sg.position.set(13.5,1.75,12.25);sg.rotation.y=Math.PI;root.add(sg)}
 /* ركام */
 rubble(14,8,1);rubble(16,5,1);
 /* عنابر: ستاير ثابتة (مش متحركة) + أسرّة + كراسي متحركة */
 [[4,14],[8,14],[12,14]].forEach(([cx,cy],i)=>{const x0=cx*CS,z0=cy*CS;
  const fb=new THREE.PlaneGeometry(2*CS-.3,2.6,14,1);const p=fb.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.sin(p.getX(k)*2.6+i)*.1+Math.sin(p.getX(k)*7)*.03);fb.computeVertexNormals();
  const fm=new THREE.MeshPhongMaterial({color:0x8a8470,side:THREE.DoubleSide,shininess:2});imgTex(window.TEX2&&TEX2.fabric,t=>{t.repeat.set(3,2);fm.map=t;fm.needsUpdate=true});imgTex(window.TEX2&&TEX2.fabricN,t=>{t.repeat.set(3,2);fm.normalMap=t;fm.needsUpdate=true});
  const cu=new THREE.Mesh(fb,fm);cu.position.set(x0+CS,1.4,z0-.05);cu.castShadow=true;root.add(cu);
  prop('bed',0,x0+CS-.7,z0+CS+.9,.15*i+.1,.95,1);if(i!==1)prop('wheelchair',0,x0+CS+1.6,z0+CS*2-1.2,2.3+i,.5,1)});
 /* مصابيح */
 [[4,8,1],[7,8,0],[10,6,2],[11,10,0],[16,8,2],[16,5,0],[15,2,0],[18,2,2],[16,12,0],[18,12,2],[8,13,2],[4,13,0],[12,13,1],[22,6,1],[24,10,2],[24,5,0]].forEach(([cx,cy,s])=>lamp(0,(cx+.5)*CS,(cy+.5)*CS,s===0?0:s));
 [[7,8,1],[11,8,2],[18,8,2],[7,5,1],[7,11,0],[15,2,1],[18,11,2]].forEach(([cx,cy,s])=>lamp(1,(cx+.5)*CS,(cy+.5)*CS,s));
 /* أنوار باهتة: حمرا عند كل محبس، وبيضا غايمة في الممرات */
 [[27.9,19.6],[58.7,39],[45,4.1]].forEach(([x,z])=>lampC(0,x,z,0xff3b2a,.75,1.2));
 [[9.5,25.5],[40,25.5],[48,25.5],[30,40.5],[22,40.5],[13,40.5],[49.5,31],[34.5,7],[13.5,16]].forEach(([x,z],i)=>lampC(0,x,z,i%3===1?0xff5a3a:0xcfd6d2,i%3===1?.55:.5,1.1));
 [[27.9,19.6]].forEach(()=>0);
 /* مرجان + نار (غرفة المرجل + قاعة المولّد) */
 [[43.5,8.2],[69.5,31]].forEach(([x,z],i)=>{const g=p3inst('brazier',1.3,true);if(g){g.position.set(x,0,z);root.add(g)}else addMesh(new THREE.CylinderGeometry(.35,.25,.5,10),metalM(),x,.25,z);colC(x,z,.5,0);
  const fl=glowSprite(0xff7a28,1.5);fl.position.set(x,.8,z);root.add(fl);const f2=glowSprite(0xffc060,.8);f2.position.set(x,.95,z);root.add(f2);lights.push({x,y:1.1,z,l:0,col:0xff7a2a,I:1.6,fl:true,seed:i*9,spr:fl,fire:1})});
 /* غلاية المولّد + المولّد + المكان المحروق */
 {const g=p3inst('boiler',.27,true)||p3inst('water_tank',.016,true);if(g){g.position.set(GEN.x+3.8,0,GEN.z-4.6);g.rotation.y=Math.PI/2;root.add(g)}else addMesh(new THREE.CylinderGeometry(1.2,1.2,3.2,14),metalM(),GEN.x+3.8,1.6,GEN.z-4.6);colC(GEN.x+3.8,GEN.z-4.6,1.8,0);
  const gm=metalM(),bx=(w,h,d,x,y,z,mm)=>addMesh(new THREE.BoxGeometry(w,h,d),mm||gm,x,y,z,true);
  bx(4.2,1.5,1.7,GEN.x,.75,GEN.z);bx(1.5,1.1,1.5,GEN.x-1.2,2.05,GEN.z);const fw=addMesh(new THREE.CylinderGeometry(.7,.7,.25,16),gm,GEN.x+2.4,1,GEN.z,true);fw.rotation.z=Math.PI/2;bx(.35,2.6,.35,GEN.x-2,2.6,GEN.z+.5);bx(.15,.15,3,GEN.x-1.2,2.9,GEN.z-1.4);
  col(GEN.x-2.5,GEN.z-1,GEN.x+3.3,GEN.z+1,0);
  const lm=new THREE.MeshBasicMaterial({color:0x330000});S.genLamp=addMesh(new THREE.SphereGeometry(.12,8,8),lm,GEN.x+.3,1.8,GEN.z+.95);S.genLampM=lm;
  const bt=document.createElement('canvas');bt.width=bt.height=256;const c=bt.getContext('2d'),r=rng(9);const gr=c.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'rgba(0,0,0,.92)');gr.addColorStop(.55,'rgba(10,8,6,.7)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,256,256);for(let i=0;i<40;i++){c.fillStyle='rgba(0,0,0,'+(r()*.3)+')';c.beginPath();c.arc(r()*256,r()*256,r()*18,0,7);c.fill()}
  const bT=new THREE.CanvasTexture(bt);[[GEN.x+3.8,GEN.z-4.6,7],[GEN.x+1,GEN.z-3,5]].forEach(([x,z,s])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:bT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));p.rotation.x=-Math.PI/2;p.position.set(x,.02,z);root.add(p)});
  /* بوابة المولّد */
  const gt=new THREE.Group(),im=metalM();for(let i=0;i<9;i++){const r2=new THREE.Mesh(new THREE.BoxGeometry(.1,2.8,.1),im);r2.position.set(0,1.4,-1.35+i*.34);gt.add(r2)}[.5,1.5,2.5].forEach(y=>{const r2=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,3),im);r2.position.set(0,y,0);gt.add(r2)});const lk=new THREE.Mesh(new THREE.BoxGeometry(.25,.3,.2),im);lk.position.set(-.15,1.3,0);gt.add(lk);const gm2=metalM();gm2.color.setHex(0x3c342d);const pl=new THREE.Mesh(new THREE.BoxGeometry(.14,HH,CS+.04),gm2);pl.position.set(0,HH/2,0);gt.add(pl);[-1.2,-.4,.4,1.2].forEach(z=>{const rb=new THREE.Mesh(new THREE.BoxGeometry(.22,HH,.16),im);rb.position.set(-.05,HH/2,z);gt.add(rb)});gt.position.set(GATE.x,0,GATE.z);root.add(gt);S.gate3d=gt}
 /* ديكور صغير: جراكن/إطارات/شنط على الحيطان */
 [['tyre',0,43,5,.4,0],['jerrycan',0,24,13,.15,0],['can',0,27,14,0,0],['suitcase',0,53,22,.3,.4],['trashbag',0,12,24,0,.3],['crutches',0,66,20,0,0]].forEach(([k,l,x,z,ry,r])=>{prop(k,l,x,z,ry,r)});
 [['jerrycan',1,19,17],['wheelchair',1,46,12],['bed',1,28,16]].forEach(([k,l,x,z])=>prop(k,l,x,z,rnd()*6,.5));
 {const g=p3inst('blood_bag',.02,false);if(g){g.position.set(27.2,1.5,24);g.rotation.y=Math.PI/2;root.add(g)}}
 /* موديلات جديدة: باب فرن محروق، طفايات، غسالة، ستارة عنبر، كاسيت */
 [['furnace_door',0,39.4,7.2,Math.PI/2,.5,.55],['furnace_door',0,GEN.x-1.5,12.2,0,.5,.6],['extinguisher',0,59.7,13,-Math.PI/2,0,1],['extinguisher',0,27.2,26.5,Math.PI/2,0,1],['extinguisher',1,45,24.2,0,0,1],['laundry',0,55,11.2,Math.PI,.8,.62],['laundry',0,17.5,13.5,Math.PI/2,.8,.62],['curtain',0,21,43.5,.3,.4,1.1],['curtain',0,33,44,-.2,.4,1.1],['curtain',0,45,43.6,.1,.4,1.1]].forEach(([k,l,x,z,ry,r,sc])=>{const g=prop(k,l,x,z,ry,r,sc);if(g&&(k==='extinguisher'))g.position.y+=1.1});
 /* مكتب الدور العلوي */
 {const rc=window.PROPS3D&&PROPS3D.recorder?p3inst('recorder',.09,true):null;if(rc){rc.position.set(23.6,FY+.95,14.6);rc.rotation.y=.4;root.add(rc)}}
 prop('desk',1,22.5,15.2,0,.9);prop('cabinet',1,19.2,13.4,.5,.5);prop('crates',1,23,34.5,.2,.8);prop('cabinet',1,26.2,38,Math.PI,.5);
}
/* ---------- المحابس ---------- */
function buildValves(){HOLES.forEach((h,i)=>{const v=h.valve,g=new THREE.Group(),mt=metalM();g.position.set(v.x,1.35,v.z);g.rotation.y=Math.atan2(v.nx,v.nz);
 const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.6,10),mt);pipe.rotation.x=Math.PI/2;pipe.position.z=.3;g.add(pipe);const fl=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.06,12),mt);fl.rotation.x=Math.PI/2;fl.position.z=.05;g.add(fl);
 const hw=new THREE.Group(),tor=new THREE.Mesh(new THREE.TorusGeometry(.3,.04,8,18),mt);hw.add(tor);for(let k=0;k<4;k++){const sp=new THREE.Mesh(new THREE.BoxGeometry(.6,.04,.04),mt);sp.rotation.z=k*Math.PI/4;hw.add(sp)}hw.position.z=.62;g.add(hw);hw.visible=!!h.wheel;
 if(h.jam){const ch=new THREE.Mesh(new THREE.TorusGeometry(.17,.025,5,10),mt);ch.position.set(0,-.1,.5);ch.rotation.x=1.2;g.add(ch);S['chain'+i]=ch}
 let vm=null;if(h.wheel&&window.PROPS3D&&PROPS3D.valve){vm=p3inst('valve',1.15,true);if(vm){vm.position.set(0,-1.35+.55,.55);g.add(vm);hw.visible=false;pipe.visible=false;fl.visible=false;const hp=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,3.2,10),mt);hp.rotation.z=Math.PI/2;hp.position.set(0,-.62,.55);g.add(hp);const sg=new THREE.Mesh(new THREE.BoxGeometry(.5,.05,.4),mt);sg.position.set(0,-.62,.25);g.add(sg)}}
 root.add(g);valves.push({h,g,hw,vm,i,x:v.x+v.nx*.7,z:v.z+v.nz*.7,turn:0})})}
/* ---------- الأغراض والورق ---------- */
const NOTES={
 n1:{k:'note',title:'سجل التمريض — العنبر',text:'<b>٢٠٠٤/٣/١١:</b><br>الأدوية خلصت وإحنا لسه ١١ مريض في العنبر السفلي. المرضى بيخافوا من الضلمة، ودكتور منير قال: «متسيبوش النور يطفي».<br>بس اللمبات كلها بتتحرق لما المولّد يشتغل.'},
 t1:{k:'tape',title:'شريط — صوت يوسف',text:'<b>يوسف:</b><br>«نزلت القبو… الطابق اللي فوق فيه كل حاجة، بس السلالم وقعت. الفتحات اللي في السقف مليانة مية محبوسة — فيه محابس. بلاش تمشي بالكشاف في العنابر… هما مش بيشوفوا ولا بيسمعوا. هما <b>بيروحوا للنور</b>. اطفي الكشاف وهما يعدّوا جنبك.»'},
 n2:{k:'note',title:'ورقة صيانة — القبو',text:'<b>صيانة:</b><br>الصرف مسدود من سنين. المية بتتجمع فوق الأسقف وبتفضل محبوسة — لو اتفتحت فتحة، المية هتنزل في ممر القبو وتتصرف في المصافي. <b>المية دي بتاكل الأرضية</b>. قاعة المولّد مش مستحملة لحد تاني.'},
 n3:{k:'note',title:'مفكرة د. منير',text:'<b>د. منير — الليلة اللي قبل الحريق:</b><br>شغّلت المولّد بإيدي عشان المرضى يناموا ونوّر… الغلاية كانت بتسرّب. النور وصل لهم قبل النار. سمعت ١١ نفس يقولوا «شكرًا».<br>بعدها مسمعتش حاجة تاني. ولا شفت.'},
 t2:{k:'tape',title:'شريط — صوت يوسف (٢)',text:'<b>يوسف:</b><br>«سمعت خطوات وراهم… الدكتور منير نازل. هو عارف إن المولّد لو اشتغل تاني الغلاية هتولع زي ٢٠٠٤. مش عارف هو عايز يمنعني ولا عايز…»<br>(الصوت بيتقطع في صوت ميّه)'},
 n4:{k:'note',title:'ورقة قديمة — مفتاح المولّد',text:'<b>جدول التشغيل:</b><br>١) افتح بوابة المولّد (محتاجة عتلة).<br>٢) املا الوقود (جركن).<br>٣) مفتاح التشغيل بيتحفظ فوق، في معرض الغلاية.<br><b>تحذير:</b> مفيش حد يشغّله بعد ٢٠٠٤.'}};
const ITEMDEFS=[
 {id:'crowbar',k:'crowbar',l:1,x:22.6,z:14.9,y:.97,name:'عتلة 🔧'},
 {id:'t1',k:'tape',l:1,x:24.5,z:19,y:.05,note:'t1'},{id:'n1',k:'note',l:1,x:30,z:24.5,y:.05,note:'n1'},
 {id:'wheel',k:'wheel',l:1,x:22.5,z:35.8,y:.88,name:'عجلة محبس ⚙'},
 {id:'fuel',k:'fuel',l:1,x:58,z:38,y:.05,name:'جركن وقود ⛽'},{id:'t2',k:'tape',l:1,x:50,z:30,y:.05,note:'t2'},
 {id:'key',k:'key',l:1,x:44,z:10,y:.05,name:'مفتاح المولّد 🔑'},{id:'n4',k:'note',l:1,x:57.5,z:9,y:.05,note:'n4'},
 {id:'n2',k:'note',l:0,x:49,z:40.5,y:.05,note:'n2'},{id:'n3',k:'note',l:0,x:44.5,z:5,y:.05,note:'n3'}];
function buildItems(){ITEMDEFS.forEach(d=>{const g=new THREE.Group();let m;const bm=k=>new THREE.MeshBasicMaterial({vertexColors:true});
 if(d.k==='crowbar')m=new THREE.Mesh(merge([Bx(.04,.04,.9,0,0,0,0x7d3a22),Bx(.04,.04,.2,0,.0,.5,0x7d3a22,0)]),bm());
 else if(d.k==='wheel')m=new THREE.Mesh(merge([{g:new THREE.TorusGeometry(.26,.04,6,14),x:0,y:0,z:0,c:0x8a5a3a},Bx(.5,.03,.03,0,0,0,0x8a5a3a),Bx(.03,.5,.03,0,0,0,0x8a5a3a)]),bm());
 else if(d.k==='fuel'){const j=p3inst('jerrycan',1,true);m=j||new THREE.Mesh(merge([Bx(.35,.45,.18,0,.22,0,0xaa2a1a),Bx(.1,.08,.1,.1,.5,0,0x222222)]),bm());if(j)g.userData.p3=true}
 else if(d.k==='key')m=new THREE.Mesh(merge([{g:new THREE.TorusGeometry(.09,.03,6,12),x:-.1,y:0,z:0,c:0xffd24a},Bx(.3,.04,.04,.1,0,0,0xffd24a),Bx(.04,.1,.04,.2,-.06,0,0xffd24a)]),bm());
 else if(d.k==='note')m=new THREE.Mesh(new THREE.BoxGeometry(.4,.02,.5),new THREE.MeshBasicMaterial({color:0xfffbe6}));
 else{const cs=window.PROPS3D&&PROPS3D.cassette?p3inst('cassette',1.8,false):null;m=cs||new THREE.Mesh(merge([Bx(.3,.1,.2,0,0,0,0x2a2a2a),Cy(.05,.02,-.07,.06,0,0xcccccc),Cy(.05,.02,.07,.06,0,0xcccccc)]),bm())}
 g.add(m);g.add(glowSprite(ICOL[d.k]||({crowbar:0xff9a5a,wheel:0xffb070,fuel:0xff6a4a})[d.k]||0xffffff,d.k==='note'||d.k==='tape'?2.3:1.7));g.position.set(d.x,(d.l?FY:0)+d.y+.1,d.z);root.add(g);d.mesh=g;d.on=true;itemsL.push(d);if(d.l===0&&0)0})}
function updSound(dt){if(!AC)return;let dm=99;holeObjs.forEach(o=>{if(o.stream.visible)dm=Math.min(dm,Math.hypot(P.x-o.h.x,P.z-o.h.z)+(S.lvl?5:0))});
 const dp=Math.hypot(P.x-9,P.z-25.5)+(S.lvl?6:0),roar=Math.max(dm<99?.85*Math.max(0,1-dm/24):0,(S.flood>.02||S.flowing>0)?.4*Math.max(0,1-dp/20):0);
 loopTo('rain',roar,dt);
 const mv=P.moving&&!S.climb,sp=P.sprintOn?1.25:P.crouch?.7:1;
 loopTo('wade',mv&&S.lvl===0&&S.flood>.05?.7:0,dt,sp);
 loopTo('wetsteps',mv&&S.lvl===0&&S.flood<=.05&&(S.wetness||0)>.25?.55:0,dt,sp);
 let fd=99;lights.forEach(l=>{if(l.fire&&l.l===S.lvl)fd=Math.min(fd,Math.hypot(l.x-P.x,l.z-P.z))});loopTo('fire',fd<16?.55*(1-fd/16):0,dt);
 loopTo('danger',S.chase?.5:Math.min(.5,danger*.6),dt)}
/* ---------- المنتظرين: ١١ مريض (٣ موديلات بأنيميشن حقيقي + ألوان/أحجام مختلفة) ---------- */
const WPOS=[[15,45],[27,45],[39,46],[45,8.8],[13.5,11.5],[54,5.2],[54,36],[57.5,33.5],[49.5,30],[34,13.5],[30,40]];
const HV=[['v1',0xffffff,1.0],['v8',0xd8d0c8,1.04],['v11',0xc8bcb4,.97],['v1',0xaab0b8,1.06],['v8',0xe8e0d0,.95],['v11',0xb0a8a0,1.02],['v1',0xcfbfa8,.99],['v8',0xa8a8a0,1.05],['v11',0xe0d8d0,1.0],['v1',0x908a86,.96],['v8',0xc0b8b0,1.03]];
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
function buildWaiters(){WPOS.forEach((p,i)=>{const g=mkHuman(i);g.position.set(p[0],0,p[1]);g.rotation.y=rnd()*6.28;root.add(g);waiters.push({g,hx:p[0],hz:p[1],x:p[0],z:p[1],alert:0,last:null,path:null,pause:2+rnd()*12,ph:rnd()*6,ang:g.rotation.y,hy:g.rotation.y,seen:false})})}
/* ---------- فيزيا الحركة ---------- */
const solidC=(l,x,z)=>{const c=cell(l,Math.floor(x/CS),Math.floor(z/CS));return c==='#'||c==='R'||(c==='D'&&!S.gate)};
function free(x,z,r,l){if(solidC(l,x-r,z-r)||solidC(l,x+r,z-r)||solidC(l,x-r,z+r)||solidC(l,x+r,z+r))return false;
 for(const c of colls)if(c.l===l&&x+r>c.x0&&x-r<c.x1&&z+r>c.z0&&z-r<c.z1)return false;
 if(l===1)for(const h of HOLES){if(Math.abs(x-h.x)<h.rx+r+.2&&Math.abs(z-h.z)<h.rz+r+.2)return false}return true}
function los(ax,az,bx,bz,l){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.6);for(let i=1;i<n;i++){const t=i/n;if(solidC(l,ax+(bx-ax)*t,az+(bz-az)*t))return false}return true}
/* ---------- التفاعل ---------- */
function nearHole(){for(const o of holeObjs){const h=o.h;if(Math.abs(P.x-h.x)<h.rx+1.8&&Math.abs(P.z-h.z)<h.rz+1.8)return o}return null}
function target(){if(S.climb||S.cut||state!=='play')return null;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),front=(x,z,m)=>{const dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz);return l<m&&(l<.7||(dx*fx+dz*fz)/l>.25)};
 for(const it of itemsL){if(!it.on||it.l!==S.lvl)continue;if(front(it.x,it.z,1.9))return{t:'item',it,label:(it.k==='note'||it.k==='tape')?'اقرا 📄':'خد '+it.name}}
 if(S.lvl===0){for(const v of valves){if(front(v.x,v.z,1.9)){const h=v.h,id=v.i;if(S.drained[id])return null;if(!h.wheel&&!S.wheelOn&&id===1)return S.has.wheel?{t:'wheel',v,label:'ركّب العجلة ⚙'}:{t:'msg',msg:'المحبس ناقصه العجلة… لازم تلاقيها فوق',label:'محبس بلا عجلة'};
   if(h.jam&&!S.has.crowbar)return{t:'msg',msg:'المحبس صدّى ومتجمد… محتاج عتلة تفكه',label:'محبس متجمّد'};return{t:'valve',v,label:'لفّ المحبس 🔄'}}}
  const ho=nearHole();if(ho&&S.drained[ho.h.id])return{t:'up',o:ho,label:'اطلع السلم 🪜'};
  if(Math.hypot(P.x-GATE.x+1.2,P.z-GATE.z)<2.6&&!S.gate){const miss=[!S.has.crowbar&&'عتلة',!(S.has.fuel||S.fuelIn)&&'جركن الوقود',!S.has.key&&'مفتاح المولّد'].filter(Boolean);return miss.length?{t:'msg',msg:'بوابة المولّد مقفولة بسلسلة صدّت… جهّز الأول: '+miss.join(' + ')+' (كسر البوابة هيعمل شرارة وهيجي كل المنتظرين)',label:'البوابة مقفولة'}:{t:'gate',label:'اكسر البوابة بالعتلة 🔧'}}
  if(Math.hypot(P.x-(GEN.x-1),P.z-(GEN.z+2))<3.6&&S.gate){return S.fuelIn?{t:'gen',label:'شغّل المولّد ⚡'}:{t:'fuel',label:'املا الوقود ⛽'}}}
 else{const ho=nearHole();if(ho)return S.drained[ho.h.id]?{t:'down',o:ho,label:'انزل السلم 🪜'}:{t:'msg',msg:'الفتحة مليانة مية… لازم تفضّيها من تحت',label:'فتحة مليانة'}}
 return null}
function act(){const t=target();if(!t)return;
 if(t.t==='msg'){say(t.msg,3000);sfx.click();return}
 if(t.t==='item'){const it=t.it;it.on=false;it.mesh.visible=false;S.got[it.id]=1;sfx.ping();vibe(30);
  if(it.note){const n=NOTES[it.note];sfx.paper();showPaper({title:n.title,text:n.text,x:P.x,z:P.z,k:n.k})}
  else{S.has[it.k]=1;one('knock',.4,1.2);say('لقيت '+it.name,2600);if(it.k==='crowbar')say('لقيت عتلة 🔧 — تقدر تفك المحابس المتجمدة وبوابة المولّد',3500)}
  save();return}
 if(t.t==='wheel'){S.wheelOn=1;S.has.wheel=0;t.v.hw.visible=true;sfx.unlock();one('valve_close',.7);say('ركّبت العجلة ✔',2000);return}
 if(t.t==='valve'){const v=t.v;if(v.h.jam&&S['chain'+v.i]){S['chain'+v.i].visible=false}S.turn={v,t:0};wakeWaiters();if(!one('valve_open',.9))sfx.creak(v.x,v.z);vibe([40,30,60]);say('بتلف المحبس…',2000);return}
 if(t.t==='up'||t.t==='down'){startClimb(t.o,t.t==='up'?1:0);return}
 if(t.t==='gate'){openGate();return}
 if(t.t==='fuel'){S.fuelIn=1;S.has.fuel=0;sfx.unlock();one('knock',.6,.8);say('ملّيت المولّد وقود ⛽',2200);save();return}
 if(t.t==='gen'){startFinale();return}}
/* ---------- المحبس والتفريغ ---------- */
function drain(id){one('valve_close',.9);const o=holeObjs[id];S.drained[id]=1;S.seep++;o.plug.visible=false;o.stream.visible=true;o.t=0;S.flowing=(S.flowing||0)+1;shake=Math.max(shake,.25);sfx.thud();tone(55,40,2.5,'sine',.3,200);say('المية نزلت! 💦 — استنى لحد ما تتصرف في المصافي',3800);save()}
function updWater(dt){
 holeObjs.forEach(o=>{if(!o.stream.visible)return;o.t+=dt;const k=o.t<14?1-Math.max(0,o.t-9)/5*.9:.1-Math.min(.1,(o.t-14)/4*.1),a=Math.max(0,k);o.stream.scale.set(Math.max(.05,a),1,Math.max(.05,a));o.stream.material.uniforms.uA.value=Math.min(1,a*1.5);o.stream.material.uniforms.uT.value=S.t;
  if(o.t<12){S.flood=Math.min(.38,S.flood+dt*.03*(.5+a))}
  if(o.t>=18&&!o.done){o.done=1;o.stream.visible=false;o.ladder.visible=true;S.flowing--;say('الفتحة فضيت — السلم ظاهر 🪜',3200);sfx.ping();save()}});
 plugM.uniforms.uT.value=S.t;
 const drainRate=.012*Math.min(1,GRATES.length/3);if(S.flood>0){S.flood=Math.max(0,S.flood-dt*(drainRate*(S.flood>.02?1:.4)))}
 const fl=S.flood,wet=Math.min(1,S.wetness||0);if(S.seep>0)S.wetness=Math.min(1,(S.wetness||0)+dt*.12);
 floodMesh.visible=fl>.012;floodMesh.position.y=Math.min(.38,fl)*.9;
 matF.forEach(m=>{const w=S.wetness||0;m.shininess=6+w*70;m.specular.setRGB(.05+w*.28,.05+w*.3,.05+w*.3);m.color.setRGB(.66-.2*w,.65-.2*w,.62-.18*w)});
 pitSheet.visible=fl>.02||S.flowing>0;pitSheet.material.uniforms.uA.value=Math.min(1,(fl*4+(S.flowing>0?.6:0)));pitSheet.material.uniforms.uT.value=S.t;
 /* صوت الميّه */
 sndT-=dt;if(sndT<=0&&AC&&(S.flowing>0||fl>.04)){sndT=.22;let d=99;holeObjs.forEach(o=>{if(o.stream.visible)d=Math.min(d,Math.hypot(P.x-o.h.x,P.z-o.h.z)+(S.lvl?4:0))});d=Math.min(d,Math.hypot(P.x-9,P.z-25.5)+3);burst(.3,Math.max(.01,.28-d*.012)*SET.snd,600+Math.random()*300,'lowpass')}}
/* ---------- صعود ونزول ---------- */
function startClimb(o,up){S.climb={o,up,t:0,y0:CHY,x0:P.x,z0:P.z};const h=o.h;S.climb.tx=h.x;S.climb.tz=h.z+(h.exit.z>h.z?1:-1)*(h.rz-.28);sfx.creak(h.x,h.z)}
function updClimb(dt){const c=S.climb;c.t+=dt;CHB=CHR=CHP=0;const k=Math.min(1,c.t/1.8),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,h=c.o.h;
 P.x=c.x0+(c.tx-c.x0)*Math.min(1,k*3);P.z=c.z0+(c.tz-c.z0)*Math.min(1,k*3);CHY=c.up?FY*e:FY*(1-e)*0+FY*(1-e);if(c.t>.001&&Math.floor(c.t*3)!==Math.floor((c.t-dt)*3))sfx.step(.15);
 if(c.t>1.5&&!c.fl){c.fl=1;fade.style.opacity=1}
 if(c.t>=1.9){S.lvl=c.up?1:0;CHY=S.lvl?FY:0;P.x=h.exit.x;P.z=h.exit.z;fade.style.opacity=0;S.climb=null;say(S.lvl?'الدور العلوي — الضلمة هنا أخف':'رجعت القبو',2200);save()}}
/* ---------- البوابة ---------- */
function openGate(){one('knock',1);setTimeout(()=>one('knock',.9,.85),380);S.gate=1;L[0][GATE.cy][GATE.cx]='.';S.gate3d.visible=false;sfx.shatter(GATE.x,GATE.z);sfx.scare();vibe([60,30,120]);shake=.6;S.surge=2.6;S.chase={t:0};
 waiters.forEach((w,i)=>{w.x=Math.max(20,P.x-14-i*2.4);w.z=GATE.z+((i%3)-1)*.7;w.alert=0;w.last=null;w.g.visible=true;w.g.position.set(w.x,0,w.z)});
 say('شرارة طلعت من البوابة… النور ندهلهم! اجري على المولّد 🏃',4500);save()}
/* ---------- الإضاءة (أقرب لمبتين) ---------- */
const xl=[0,1].map(()=>{const l=new THREE.PointLight(0xffe9c2,0,10,2);return l});
function updLights(dt){const t=S.t;for(const L2 of lights){if(S.surge>0&&L2.l===0)L2.v=1.5;else L2.v=L2.fire?.85+.15*Math.sin(t*17+L2.seed)*Math.sin(t*9.3+L2.seed*2):L2.fl?(Math.sin(L2.seed*12.9+t*8*1.3)*Math.sin(L2.seed*7.1+t*8*.7)>.1?.95:.05):.9;L2.spr.material.opacity=L2.v*.9;L2.spr.visible=L2.l===S.lvl;if(L2.hz){L2.hz.visible=L2.spr.visible;L2.hz.material.opacity=L2.v*.2}}
 const sel=lights.filter(L2=>L2.l===S.lvl&&L2.v>=.05).map(L2=>[L2,Math.hypot(L2.x-P.x,L2.z-P.z)]).sort((p,q)=>p[1]-q[1]).slice(0,4),LL=[lampLights[0],lampLights[1],xl[0],xl[1]];
 [0,1,2,3].map(i=>sel[i]||[null,99]).forEach(([L2,d],i)=>{const l2=LL[i];if(L2&&d<15){l2.position.set(L2.x,L2.y+(S.lvl?FY:0),L2.z);l2.color.setHex(L2.col);l2.intensity=L2.v*L2.I}else l2.intensity=0})}
/* ---------- المنتظرين: بيروحوا للنور ---------- */
function updWaiters(dt){let dg=0;const lit=P.light&&S.lvl===0&&!S.cut;
 if(S.chase&&!S.cut){const ch=S.chase;ch.t+=dt;if(S.surge>0)S.surge-=dt;
  waiters.forEach((w,i)=>{const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz),stand=d<4.3||P.x>GATE.x+5&&d<7;let sp=stand?0:5.4+i%3*.25;
   if(sp){const mx=dx/d*sp*dt,mz=dz/d*sp*dt;if(free(w.x+mx,w.z,.3,0))w.x+=mx;if(free(w.x,w.z+mz,.3,0))w.z+=mz;w.ang+=((Math.atan2(dx,dz)-w.ang+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,8*dt)}
   else{const a=Math.atan2(GEN.x-w.x,GEN.z-w.z);w.ang+=((a-w.ang+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,2*dt)}
   setAnim(w.g,sp?'run':'idle',dt,sp?1:.9);w.g.position.set(w.x,0,w.z);w.g.rotation.y=w.ang;
   if(sp&&AC&&Math.floor(S.t*3.4+i)!==Math.floor((S.t-dt)*3.4+i))sfx.stepM(w.x,w.z,.5)});
  danger=Math.max(danger,.55);return}
 for(const w of waiters){const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz);let see=false;
  if(!S.awake){setAnim(w.g,'idle',dt,.9);w.g.position.set(w.x,0,w.z);w.g.rotation.y=w.ang=w.hy;if(d<1.2&&S.lvl===0&&P.light)dg=Math.max(dg,.3);continue}
  if(lit&&d<14&&los(w.x,w.z,P.x,P.z,0)){see=true;w.last={x:P.x,z:P.z};w.alert=Math.min(1,w.alert+dt*1.4);w.path=null}else w.alert=Math.max(0,w.alert-dt*.35);
  w.seen=see;let tx=0,tz=0,sp=0,go=false;
  if(see){tx=P.x;tz=P.z;sp=1.15+(w.alert>.5?.4:0);go=true}
  else if(w.alert>0&&w.last){if(!w.path){w.path=bfsPath(Math.floor(w.x/CS),Math.floor(w.z/CS),Math.floor(w.last.x/CS),Math.floor(w.last.z/CS))||[];w.pathLure=1}sp=.95;
   if(w.path.length){const c2=w.path[0];tx=(c2[0]+.5)*CS;tz=(c2[1]+.5)*CS;go=true;if(Math.hypot(tx-w.x,tz-w.z)<.7)w.path.shift()}else{w.last=null;w.alert=0;w.path=null;w.pause=1.5+rnd()*3}}
  else{if(w.pathLure){w.path=null;w.pathLure=0}
   if(w.pause>0){w.pause-=dt}
   else{if(!w.path||!w.path.length){const g2=pickWP(w);w.path=g2;if(!g2||!g2.length){w.path=null;w.pause=2+rnd()*3}}
    if(w.path&&w.path.length){const c2=w.path[0];tx=(c2[0]+.5)*CS+(w.jx||0);tz=(c2[1]+.5)*CS+(w.jz||0);go=true;sp=.62+(w.spd||0);if(Math.hypot(tx-w.x,tz-w.z)<.6){w.path.shift();w.jx=(rnd()-.5)*.9;w.jz=(rnd()-.5)*.9;if(!w.path.length){w.path=null;w.pause=3+rnd()*9}}}}}
  const l=Math.hypot(tx-w.x,tz-w.z);if(go&&l>.15){const mx=(tx-w.x)/l*sp*dt,mz=(tz-w.z)/l*sp*dt;let mvd=false;if(free(w.x+mx,w.z,.3,0)){w.x+=mx;mvd=true}if(free(w.x,w.z+mz,.3,0)){w.z+=mz;mvd=true}w.ang+=ang(w.ang,Math.atan2(tx-w.x,tz-w.z))*Math.min(1,3*dt);if(!mvd)w.path=null}
  else{sp=0;if(!see&&w.alert===0&&Math.random()<.004)w.hy=w.ang+(rnd()-.5)*2.2;if(!see)w.ang+=ang(w.ang,w.hy)*Math.min(1,.8*dt)}
  w.ph+=dt*(sp>0?4.2:.9);setAnim(w.g,sp>0?'walk':'idle',dt,sp>0?sp/.8:1);w.g.position.set(w.x,0,w.z);w.g.rotation.y=w.ang;
  if(sp>.4&&AC&&Math.floor(w.ph/Math.PI)!==Math.floor((w.ph-dt*4.2)/Math.PI))sfx.stepM(w.x,w.z,.18*(S.flood>.03?1.6:1));
  if(see){dg=Math.max(dg,Math.min(1,(14-d)/12));if(d<.95&&w.alert>.12)return die('المنتظرين',' وصلوا لك. مش بيأذوك… بس إيديهم باردة، وفضلوا ماسكينك لحد ما النور خلص.')}
  else if(S.lvl===0&&d<7&&los(w.x,w.z,P.x,P.z,0)){dg=Math.max(dg,P.light?.2*(1-d/7):.28*(1-d/7)+(d<1.3?.12:0))}}
 danger=Math.max(dg*.85,danger-dt*.5)}
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
function walk0(x,y){const c=cell(0,x,y);return !(c==='#'||c==='R'||c==='P'||(c==='D'&&!S.gate))}
function bfsPath(sx,sy,tx,ty){const key=(x,y)=>y*W+x,prev=new Map([[key(sx,sy),-1]]),q=[[sx,sy]];for(let i=0;i<q.length;i++){const[x,y]=q[i];if(x===tx&&y===ty)break;for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||!walk0(nx,ny))continue;const k=key(nx,ny);if(prev.has(k))continue;prev.set(k,key(x,y));q.push([nx,ny])}}
 if(!prev.has(key(tx,ty)))return null;const out=[];let k=key(tx,ty);while(k!==-1){out.push([k%W,(k/W)|0]);k=prev.get(k)}out.reverse();out.shift();return out}
function openCells(){const r=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(walk0(x,y)&&!(x>=20&&!S.gate))r.push([x,y]);return r}
/* بيختار وجهة تجوال: ٤٥٪ ناحية اللاعب (يطلعوا له) والباقي أي حته في القبو */
function pickWP(w){const oc=openCells(),wx=Math.floor(w.x/CS),wy=Math.floor(w.z/CS),px=Math.floor(P.x/CS),py=Math.floor(P.z/CS);let pool=oc;
 if(S.lvl===0&&rnd()<.45){const near=oc.filter(c=>Math.abs(c[0]-px)+Math.abs(c[1]-py)<=6&&Math.abs(c[0]-px)+Math.abs(c[1]-py)>=2);if(near.length)pool=near}
 for(let i=0;i<6;i++){const c=pool[rnd()*pool.length|0];if(!c||(c[0]===wx&&c[1]===wy))continue;const p=bfsPath(wx,wy,c[0],c[1]);if(p&&p.length)return p}return null}
/* منتظر ما يدخلش في اللاعب */
function sepWaiters(){if(S.lvl!==0)return;for(const w of waiters){const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz);if(d<.75&&d>.001){const px=P.x+dx/d*(.75-d),pz=P.z+dz/d*(.75-d);if(free(px,P.z,.3,0))P.x=px;if(free(P.x,pz,.3,0))P.z=pz}}}
function wakeWaiters(){if(S.awake)return;S.awake=1;one('knock',.5,.55);shake=Math.max(shake,.2);waiters.forEach((w,i)=>{w.pause=1.5+i*1.7+rnd()*5;w.spd=(rnd()-.5)*.16});setTimeout(()=>{if(active&&state==='play')say('…حاجة اتحركت في الضلمة',2800)},1800)}
/* ---------- موت ---------- */
function die(who,txt){if(state!=='play'&&state!=='cut')return;state='dead';stopLoops();deadT=0;S.cut=null;S.chase=null;fade.style.opacity=0;$('hud').style.display='none';sfx.scare();vibe([200,60,300]);shake=.3;
 setTimeout(()=>{if(state==='dead'){screen(`<div class="box"><h1>${who==='pit'?'وقعت 💀':'اتحاوطت 💀'}</h1><p>${txt}</p><div class="row">${readSv()?'<button id="go" onclick="CH2.resume()">⏩ من آخر نقطة</button><button onclick="CH2.begin()">🔁 من الأول</button>':'<button id="go" onclick="CH2.begin()">حاول تاني</button>'}<button onclick="menu()">🏠 القائمة</button></div></div>`)}},1500)}
/* ---------- حفظ ---------- */
const SK='hh3_save2';
function save(){try{localStorage.setItem(SK,JSON.stringify({lvl:S.lvl,x:P.x,z:P.z,yaw:P.yaw,drained:S.drained,has:S.has,gate:S.gate,wheelOn:S.wheelOn,fuelIn:S.fuelIn,got:S.got,seep:S.seep,awake:S.awake}));const e=$('sv');e.style.opacity=1;setTimeout(()=>e.style.opacity=0,1800)}catch(e){}}
function readSv(){try{return JSON.parse(localStorage.getItem(SK)||'null')}catch(e){return null}}
function clearSv(){try{localStorage.removeItem(SK)}catch(e){}}
/* ---------- دخول/خروج ---------- */
function enter(){build();snds();if(active)return;active=true;CH=2;hid=[];scene.children.forEach(c=>{if(c===camera||c===ambient||c===dust||c===root||lampLights.includes(c))return;hid.push([c,c.visible]);c.visible=false});root.visible=true;
 fogCol0=scene.fog.color.getHex();scene.fog.color.setHex(0x0a0d0d);scene.fog.density=.06;ambient.intensity=.95;shB=[spot.shadow.bias,spot.shadow.normalBias];spot.shadow.bias=-.0005;spot.shadow.normalBias=.04;MON.x=MON.z=-400;$('btnH').style.display='none';$('btnT').style.display='none';$('bars').style.display='none';document.getElementById('map').style.display='none';$('btnM').style.display='none'}
function leave(){if(!active)return;active=false;stopLoops();CH=1;CHY=0;CHR=CHB=CHP=0;root.visible=false;hid.forEach(([c,v])=>c.visible=v);hid=[];scene.fog.density=fogOld;scene.fog.color.setHex(fogCol0);ambient.intensity=ambOld;if(shB){spot.shadow.bias=shB[0];spot.shadow.normalBias=shB[1]}xl.forEach(l=>l.intensity=0);lampLights.forEach(l=>{l.intensity=0;l.color.setHex(0xffe9c2)});$('btnM').style.display='';$('bars').style.display='';$('btnA').style.display='none';if(fade)fade.style.opacity=0;const b=document.getElementById('blk');if(b)b.style.opacity=0;if(window.__g)0;
 P.eye=1.6;P.crouch=false;$('btnC').classList.remove('on');danger=0;state==='play'&&0}
function reset(sv){Object.assign(S,{lvl:0,drained:[0,0,0],has:{crowbar:0,wheel:0,fuel:0,key:0},gate:0,wheelOn:0,fuelIn:0,got:{},flood:0,seep:0,t:0,climb:null,cut:null,turn:null,flowing:0,wetness:0,chase:null,surge:0,awake:0,wake:0});LKy=LKp=LKw=LKq=0;ba=0;CHR=CHB=CHP=0;
 L[0][GATE.cy][GATE.cx]='D';S.gate3d.visible=true;holeObjs.forEach(o=>{o.plug.visible=true;o.stream.visible=false;o.ladder.visible=false;o.done=0;o.t=0});itemsL.forEach(it=>{it.on=true;it.mesh.visible=true});valves.forEach(v=>{v.hw.visible=!!v.h.wheel;if(S['chain'+v.i])S['chain'+v.i].visible=true});
 waiters.forEach(w=>{w.x=w.hx;w.z=w.hz;w.alert=0;w.last=null;w.path=null;w.pause=2+rnd()*12;w.ang=w.hy;w.g.visible=true});S.genLampM.color.setHex(0x330000);
 if(decoMon){decoMon=null}fireSp.forEach(f=>root.remove(f.s));fireSp.length=0;debAll.forEach(o=>root.remove(o));debAll.length=0;matF.forEach(m=>{m.side=THREE.DoubleSide;m.needsUpdate=true});lampLights[0].intensity=0;if(vp){root.remove(vp.grp);vp=null}
 P.x=4.5*CS;P.z=8.5*CS;P.yaw=-Math.PI/2;P.pitch=0;P.light=true;P.bat=100;P.crouch=false;P.sprint=false;P.eye=1.6;CHY=0;danger=0;$('btnL').classList.add('on');
 if(sv){Object.assign(S,{lvl:sv.lvl,drained:sv.drained,has:sv.has,gate:sv.gate,wheelOn:sv.wheelOn,fuelIn:sv.fuelIn,got:sv.got,seep:sv.seep||0});P.x=sv.x;P.z=sv.z;P.yaw=sv.yaw;CHY=S.lvl?FY:0;
  if(S.gate){L[0][GATE.cy][GATE.cx]='.';S.gate3d.visible=false}itemsL.forEach(it=>{if(S.got[it.id]){it.on=false;it.mesh.visible=false}});
  if(sv.awake||sv.drained.some(Boolean)){S.awake=1;const oc=openCells();waiters.forEach((w,i)=>{for(let k=0;k<30;k++){const c=oc[rnd()*oc.length|0];const x=(c[0]+.5)*CS,z=(c[1]+.5)*CS;if(Math.hypot(x-sv.x,z-sv.z)>12||k===29){w.x=x;w.z=z;break}}w.pause=rnd()*8})}
  S.drained.forEach((d,i)=>{if(d){const o=holeObjs[i];o.plug.visible=false;o.ladder.visible=true;o.done=1}});if(S.seep)S.wetness=1;valves.forEach(v=>{if(v.i===1&&S.wheelOn)v.hw.visible=true})}}
const INTRO2=`<div class="box"><h2>الفصل الثاني: القبو</h2><div class="paper">المصعد وقع… ومعاه الطريق اللي دخلت منه. تحت قدمي بيت أسود، وفوق راسي سقف فيه فتحات بتنقط مية.<br>أخويا كان هنا. وفيه حد تاني — مش الدكتور — قاعد في الضلمة وبيستنى.<br><b>«هما مش بيشوفوا ولا بيسمعوا. بيروحوا للنور.»</b></div><p class="tip">الضلمة هنا آمنة… الكشاف هو اللي بيندهلهم 🔦</p><button id="go" onclick="CH2.go()">انزل</button></div>`;
function begin(){clearSv();try{clearSave()}catch(e){}audioInit();applySound();try{AC&&AC.resume()}catch(e){}enterFS();enter();reset(null);pushH();state='menu';screen(INTRO2)}
function resume(){const sv=readSv();if(!sv)return begin();audioInit();applySound();try{AC&&AC.resume()}catch(e){}enterFS();enter();reset(sv);pushH();go(true)}
function go(res){$('screen').style.display='none';$('screen').style.background='';$('hud').style.display='block';state='play';S.cut=null;$('zone').textContent='القبو';$('btnA').style.display='none';
LKy=LKp=LKw=LKq=0;LK2.y=LK2.p=0;
 if(!res){S.wake=6.4;S.wy=P.yaw;S.wk1=S.wk2=0;P.eye=.28;P.pitch=.8;fade.style.transition='none';fade.style.opacity=1;setTimeout(()=>{fade.style.transition='opacity 3.2s';fade.style.opacity=0;setTimeout(()=>{fade.style.transition='opacity .7s'},3400)},80);setTimeout(()=>{if(state==='play'&&CH===2&&S.wake>0)say('آآه… ضهري… لازم أقوم',2800)},700)}else say('رجعت لآخر نقطة حفظ 💾',2400)}
const objective=()=>{if(S.cut)return'';if(S.chase)return'اجري للمولّد! 🏃';if(S.gate)return S.fuelIn?'شغّل المولّد ⚡':'املا المولّد وقود ⛽';
 if(!S.drained[0])return'فضّي الفتحة اللي في الصالة: لف المحبس على الحيطة الغربية 🔄';if(!S.has.crowbar)return'اطلع فوق — دوّر على عتلة وعجلة محبس 🔧';
 if(!S.drained[1])return S.has.wheel||S.wheelOn?'ركّب العجلة في محبس غرفة المضخات (جنوب شرق) وفضّي فتحتها':'دوّر على عجلة المحبس فوق (الغرب)';
 if(!S.has.fuel)return'هات جركن الوقود من الدور العلوي (جنوب شرق) ⛽';if(!S.drained[2])return'فك محبس غرفة المرجل بالعتلة وفضّي الفتحة (شمال)';
 if(!S.has.key)return'هات مفتاح التشغيل من معرض الغلاية (فوق الشمال) 🔑';return'روح بوابة المولّد (شرق) واكسرها بالعتلة — ومعاك الوقود والمفتاح'};
function hint(){say('💡 '+objective(),4500)}
/* ---------- حركة الراس: لاعب تعبان (لف تقيل وبطيء بعجلة وقصور ذاتي) ---------- */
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
 if(S.wake<=0){S.wake=0;P.eye=1.6;P.pitch=0;P.yaw=S.wy;CHR=CHB=CHP=0;say('الضلمة هنا مش فاضية… 😶',3200)}}
/* ---------- التحديث ---------- */
function update(dt){S.t+=dt;time+=dt;lookStep(dt);
 /* حركة */
 if(S.wake>0)wakeUp(dt);else if(!S.climb){const f=clamp(input.f+input.kf,-1,1),s=clamp(input.s+input.ks,-1,1),mag=Math.min(1,Math.hypot(f,s));P.moving=mag>.08;
  const wantSprint=P.sprint&&P.moving&&!P.exhaust&&!P.crouch;if(wantSprint){P.st=Math.max(0,P.st-20*dt);if(P.st<=0)P.exhaust=true}else{P.st=Math.min(100,P.st+13*dt);if(P.exhaust&&P.st>25)P.exhaust=false}
  const wf=S.lvl===0&&S.flood>.05?.78:1,sp=(wantSprint?4.3:P.crouch?1.3:2.3)*mag*wf,m1=Math.max(mag,.001);P.sprintOn=wantSprint;
  if(P.moving){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw),dx=(fx*f+rx*s)/m1*sp*dt,dz=(fz*f+rz*s)/m1*sp*dt,ox=P.x,oz=P.z;
   if(free(P.x+dx,P.z,.3,S.lvl))P.x+=dx;if(free(P.x,P.z+dz,.3,S.lvl))P.z+=dz;const mv=Math.hypot(P.x-ox,P.z-oz);P.walk+=mv;const stride=wantSprint?1.35:P.crouch?1.1:1.7;
   if(mv>0&&P.walk>=stride){P.walk=0;if(S.lvl===0&&(S.flood>.05||S.wetness>.25)){}else sfx.step(wantSprint?.4:P.crouch?.05:.2)}P.bob+=mv*6.2832/stride}
  P.eye+=((P.crouch?1.0:1.6)-P.eye)*Math.min(1,8*dt);headFx(dt,P.moving,wantSprint,P.crouch);sepWaiters();
  /* الحفرة */
  if(S.lvl===0&&cell(0,Math.floor(P.x/CS),Math.floor(P.z/CS))==='P'){startFall();return}
 }else updClimb(dt);
 if(S.turn){const tn=S.turn;tn.t+=dt;tn.v.hw.rotation.z=-tn.t*2.2;if(tn.v.vm){tn.v.vm.rotation.y=Math.sin(tn.t*9)*.06;tn.v.vm.position.y=-.8+Math.sin(tn.t*18)*.01}if(Math.floor(tn.t*4)!==Math.floor((tn.t-dt)*4))sfx.step(.1);if(tn.t>2.4){const id=tn.v.i;S.turn=null;drain(id)}}
 flick=P.light?(Math.random()<.012?.5:1):0;spot.intensity=flick*2.6;glow.intensity=P.light?.35:.55;
 updWater(dt);updLights(dt);updWaiters(dt);updSound(dt);if(state!=='play')return;
 /* واجهة */
 hudT-=dt;if(hudT<=0){hudT=.15;const t=target(),b=$('btnA');if(t){if(b.textContent!==t.label)b.textContent=t.label;b.style.display='block'}else b.style.display='none';
  const inv2=(S.has.crowbar?'🔧 ':'')+(S.has.wheel?'⚙ ':'')+(S.has.fuel?'⛽ ':'')+(S.has.key?'🔑 ':'');const pp=Object.keys(S.got).filter(k=>NOTES[k]).length;const txt=inv2+(pp?'📄 '+pp+'/'+Object.keys(NOTES).length:'');$('inv').textContent=txt;$('inv').style.display=txt?'flex':'none';
  $('obj').textContent=objective();$('batFill').style.width='100%';$('stFill').style.width=P.st+'%'}
 if(AC){const bi=danger>.05?1.1-danger*.75:99;beatT-=dt;if(beatT<=0&&danger>.05){sfx.beat();beatT=bi}creakT-=dt;if(creakT<=0){const a=Math.random()*6.28;sfx.creak(P.x+Math.cos(a)*9,P.z+Math.sin(a)*9);creakT=9+Math.random()*14}}}
/* ---------- السقوط في حفرة المصعد ---------- */
function startFall(){state='cut';S.cut={mode:'fall',t:0,y:0};sfx.scare();input.f=input.s=0;stick.id=null;setStick(false);$('btnA').style.display='none'}
/* ---------- النهاية ---------- */
function startFinale(){state='cut';const c=S.cut={mode:'fin',t:0,fl:{}};input.f=input.s=0;stick.id=null;setStick(false);sprintOn(false);$('btnA').style.display='none';$('hud').style.display='none';S.chase=null;P.light=true;$('btnL').classList.add('on');clearSv();
 c.p0={x:P.x,z:P.z};c.px=GEN.x-4.6;c.pz=GEN.z+.2;
 c.arc=waiters.map((w,i)=>({x:c.px-3.4-Math.abs(i-5)*.35-(i%2)*.9,z:c.pz+(i-5)*1.15}));c.deb=[]}
function fire(x,z,big){const s=glowSprite(0xff8a30,big?5:3);s.position.set(x,.8+rnd()*1.4,z);root.add(s);fireSp.push({s,x,z,y:s.position.y,ph:rnd()*9,bs:big?5:3})}
function mkYusuf(){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');if(g.filter!==undefined)g.filter='blur(4px)';g.fillStyle='#a3b3cb';g.beginPath();g.arc(46,70,19,0,7);g.fill();g.fillRect(64,58,84,30);
 g.fillRect(146,60,62,12);g.fillRect(146,76,58,12);g.save();g.translate(78,60);g.rotate(-1.1);g.fillRect(0,-5,62,10);g.restore();g.save();g.translate(80,84);g.rotate(.5);g.fillRect(0,-4,46,9);g.restore();
 const t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,opacity:0,fog:false}));s.scale.set(3.6,1.8,1);return s}
const ang=(a,b)=>((b-a+Math.PI*3)%(Math.PI*2)-Math.PI),sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
/* لفّة راس واقعية: سرعة زاوية بقصور ذاتي، مش تحريك على قضيب */
function aim(c,tgt,R,dt,acc){c.am=1;const d=ang(P.yaw,tgt),wt=clamp(d*2,-R,R);c.w=(c.w||0)+(wt-(c.w||0))*Math.min(1,(acc||3)*dt);P.yaw+=c.w*dt;return Math.abs(d)}
function cut(dt){const c=S.cut;if(!c)return;c.t+=dt;const t=c.t;S.t+=dt;if(!c.am)c.w=(c.w||0)*Math.max(0,1-3*dt);c.am=0;updWater(dt);updLights(dt);
 if(c.mode==='fall'){CHY=-Math.pow(t,2)*5;P.pitch=Math.max(-1.2,P.pitch-dt*.6);if(t>.3&&!c.f){c.f=1;fade.style.transition='opacity 1s';fade.style.opacity=1}if(t>1.8){fade.style.transition='opacity .7s';CHY=0;die('pit','المصعد وقع من زمان… والضلمة اللي تحت مفيهاش قاع.')}return}
 const at=(k,f)=>{if(!c.fl[k]&&t>=k){c.fl[k]=1;f()}},G2=GEN;
 /* ١) اللاعب يمشي لقدّام المولّد والمنتظرين يجروا ويقفوا في نص دايرة وراه (بسرعة ثابتة وخطوات حقيقية) */
 if(!c.fall){const dx=c.px-P.x,dz=c.pz-P.z,d=Math.hypot(dx,dz);if(d>.12){const st=Math.min(d,2.6*dt*Math.min(1,t/1.2+.2));P.x+=dx/d*st;P.z+=dz/d*st;P.bob+=st*6.2832/1.7;P.walk+=st;c.wk=1;if(P.walk>1.7){P.walk=0;if(!(S.wetness>.25))sfx.step(.2)}}else c.wk=0;
  if(t<8.4)aim(c,-Math.PI/2,1.1,dt,2.5)}
 LKw=c.w||0;headFx(dt,!c.fall&&c.wk,false,false);
 waiters.forEach((w,i)=>{const a=c.arc[i],dx=a.x-w.x,dz=a.z-w.z,d=Math.hypot(dx,dz);let mv=false;
  if(d>.15&&t>.2){const st=Math.min(d,4.6*dt);w.x+=dx/d*st;w.z+=dz/d*st;mv=true;w.ang+=ang(w.ang,Math.atan2(dx,dz))*Math.min(1,9*dt);if(AC&&Math.floor(t*3.4+i)!==Math.floor((t-dt)*3.4+i))sfx.stepM(w.x,w.z,.4)}
  else w.ang+=ang(w.ang,Math.atan2(G2.x-w.x,G2.z-w.z)+Math.sin(i*2.1)*.18)*Math.min(1,2.2*dt);
  setAnim(w.g,mv?'run':'idle',dt,1);w.g.position.set(w.x,0,w.z);w.g.rotation.y=w.ang;w.g.visible=true});
 /* ٢) تشغيل المولّد: صوت المحرك (بداية فاشلة ثم يمسك) */
 at(4,()=>{S.genLampM.color.setHex(0xff2200);one('gen_start',1);shake=.15;sfx.power&&sfx.power()});
 at(7.6,()=>{S.genLampM.color.setHex(0x44ff66);shake=.35});
 if(t>10.5)loopTo('gen_loop',c.fall?.18:.55,dt);
 /* ٣) الغلاية والمكان المحروق يولّعوا — والمنتظرين واقفين وسط النار ومحدش بيتحرق */
 at(8.4,()=>{shake=1;sfx.thud();sfx.shatter(G2.x,G2.z);vibe([100,40,200]);for(let i=0;i<22;i++)fire(G2.x+3.8+(rnd()-.5)*6,G2.z-4.6+(rnd()-.5)*5,1);for(let i=0;i<16;i++)fire(c.px-3.2+(rnd()-.5)*4,c.pz+(rnd()-.5)*12,0);c.fire=1;S.genLampM.color.setHex(0xff8800);if(AC){tone(90,30,2,'sawtooth',.3,250)}});
 if(c.fire){const k=Math.min(1,(t-8.4)/1.8);lampLights[0].position.set(G2.x+1,2.4,G2.z-4);lampLights[0].color.setHex(0xff7a30);lampLights[0].intensity=(1.4+Math.sin(t*23)*.3+Math.sin(t*41)*.2)*k*1.5;loopTo('fire',(c.fall?.3:.6)*k,dt);
  fireSp.forEach(f=>{f.s.position.y=f.y+Math.sin(t*6+f.ph)*.25+(t-8.4)*.03;const sz=f.bs*(.7+.3*Math.sin(t*14+f.ph))*k;f.s.scale.set(sz,sz*1.25,1);f.s.material.opacity=.5+.4*Math.sin(t*19+f.ph*2)})}
 /* ٤) الكاميرا تلف ببطء: كلهم واقفين وراك */
 if(t>9.4&&t<14.7&&!c.fall)aim(c,Math.PI/2,.95,dt,2);at(10.5,()=>sfx.step(.1));at(11.5,()=>sfx.step(.1));at(12.5,()=>sfx.step(.08));
 if(t>11.5)loopTo('danger',c.fall?.25:Math.min(.75,(t-11.5)*.2),dt);
 /* ٥) الدكتور منير جاي جري من الشمال */
 at(14.2,()=>{const m=monsterMesh;m.visible=true;m.rotation.order='YXZ';const lx=0,lz=1;c.lv=[lx,lz];c.m={x:c.px+lx*11.2,z:c.pz+lz*11.2};m.position.set(c.m.x,0,c.m.z);sfx.growl(c.m.x,c.m.z,2);shake=.4;vibe([60,40,120]);const fx=-1,fz=0,y=mkYusuf();c.Y={x:P.x+lx*5.6-fx*2.6,z:P.z+lz*5.6-fz*2.6};y.position.set(c.Y.x,.9,c.Y.z);root.add(y);c.y=y;debAll.push(y);c.yw=Math.atan2(-(c.Y.x-P.x),-(c.Y.z-P.z))});
 if(c.m){const m=monsterMesh,u=m.userData,dx=c.px-c.m.x,dz=c.pz-c.m.z,d=Math.hypot(dx,dz),sp=d>3.6&&!c.fall?3.9:0;if(sp){const st=Math.min(d-3.6,sp*dt);c.m.x+=dx/d*st;c.m.z+=dz/d*st}c.ph=(c.ph||0)+dt*(sp?sp*1.9:0);const k=sp?1:0;
  m.position.set(c.m.x,Math.abs(Math.sin(c.ph))*.07*k,c.m.z);m.rotation.y+=ang(m.rotation.y,Math.atan2(dx,dz))*Math.min(1,10*dt);m.rotation.x+=((sp?.16:0)-m.rotation.x)*Math.min(1,6*dt);m.scale.set(1,1,1);
  if(u.legL){const a=Math.sin(c.ph);u.legL.rotation.x=a*.9*k;u.legR.rotation.x=-a*.9*k;u.armL.rotation.x=-.5-a*.8*k;u.armR.rotation.x=-.5+a*.8*k;if(u.kneeL){u.kneeL.rotation.x=Math.max(0,-Math.cos(c.ph))*1.1*k;u.kneeR.rotation.x=Math.max(0,Math.cos(c.ph))*1.1*k}}
  if(sp&&Math.floor(c.ph/Math.PI)!==Math.floor((c.ph-dt*sp*1.9)/Math.PI)){sfx.stepM(c.m.x,c.m.z,.9);shake=Math.max(shake,.08)}
  if(!c.fall&&t>14.75){if(t<17.3)aim(c,Math.atan2(-(c.m.x-P.x),-(c.m.z-P.z)),1.25,dt,3);else aim(c,c.yw,.7,dt,2.2)}}
 if(c.y&&!c.fall){c.y.material.opacity=Math.min(.9,Math.max(0,(t-17.6)*.7));c.y.material.rotation=Math.sin(t*2.3)*.03}
 /* ٦) الأرض تتهز (المية نخرتها) وتنهار — اللاعب بس هو اللي بيقع */
 at(19.4,()=>{shake=.9;if(AC){tone(50,25,3,'sine',.6,150);burst(2.5,.5,300)}vibe([80,40,80,40,200]);c.sh=1;floodMesh.visible=true;one('knock',.8,.5)});
 if(c.sh&&!c.fall)shake=Math.max(shake,.2+(t-19.4)*.3);
 if(c.sh)loopTo('rain',Math.min(.6,(t-19.4)*.15),dt);
 at(21.2,()=>{c.fall=1;c.fp={x:P.x,z:P.z,yaw:P.yaw};matF.forEach(m=>{m.side=THREE.FrontSide;m.needsUpdate=true});sfx.thud();if(AC){burst(1.5,.5,400);tone(300,60,2.5,'sine',.3,200)}
  for(let i=0;i<16;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.2+rnd()*.3,.1,.2+rnd()*.3),new THREE.MeshPhongMaterial({color:0x2c2c2a}));b.position.set(P.x+(rnd()-.5)*3,0,P.z+(rnd()-.5)*3);b.rotation.set(rnd()*3,rnd()*3,rnd()*3);root.add(b);c.deb.push({b,v:rnd()*3,sp:rnd()*2});debAll.push(b)}
  });
 if(c.fall){const k=t-21.2;CHY=-k*k*3.2;P.pitch=Math.min(.55,P.pitch+dt*.55);aim(c,c.yw,.5,dt,2);CHR=.1*Math.sin(Math.min(k,2)*1.6);shake=.12;c.deb.forEach(d=>{d.b.position.y-=(d.v+k*6)*dt*(.7+d.sp*.3);d.b.rotation.x+=dt*d.sp});
  if(c.y){c.y.material.opacity=.9*(k>3?Math.max(0,1-(k-3)*.7):1);c.y.material.rotation=Math.sin(k*3)*.05;const yx=P.x-c.y.position.x,yz=P.z-c.y.position.z,yl=Math.hypot(yx,yz)||1;c.y.position.x+=yx/yl*.18*dt;c.y.position.z+=yz/yl*.18*dt}
  at(21.9,()=>{say('يوسف: «الحقنييييي!» 😨',3400);if(AC){tone(520,430,1.6,'sine',.12,500)}vibe([300])});if(t>25&&!c.f2){c.f2=1;fade.style.transition='opacity 1.5s';fade.style.opacity=1}}
 if(t>=28&&!c.end){c.end=1;endScreen()}}
function endScreen(){stopLoops();state='end';S.cut=null;$('hud').style.display='none';$('btnA').style.display='none';fade.style.opacity=0;
 screen(`<div class="box"><h1>🌑 نهاية الفصل الثاني</h1><p>المولّد ولّع… والنور وصل لـ١١ واحد كانوا مستنيينه من سنين. محدش اتحرق.<br>الأرض اللي المية نخرتها وقعت بيك — وهم فضلوا واقفين. فوق، على شمالك، شفت يوسف بيصرخ «الحقني»… وملحقتوش.</p><p class="tip">الفصل التالث: قريبًا — الدكتور منير هيكون في انتظارك.</p><div class="row"><button id="go" onclick="CH2.begin()">العب الفصل تاني</button><button onclick="menu()">🏠 القائمة</button></div></div>`)}
function leaveNow(){leave()}
return{begin,resume,go,update,cut,act,hint,leave,hasSave:()=>!!readSv(),get active(){return active},S,L,HOLES,holeObjs,waiters,valves,itemsL,target,drain,startFinale,startFall,free,get root(){return root},enter,reset,build,GATE,GEN,lights,fireSp,openGate,startClimb}})();
