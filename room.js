{
const stage=document.getElementById('stage'),load=document.getElementById('load'),tourEl=document.getElementById('tour');
if(!window.THREE||!stage){if(load)load.textContent='La sala 3D no pudo cargar en este navegador.';}
else{
if(THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
const T=THREE,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=new T.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.6:2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
stage.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color('#12100e');S.fog=new T.Fog('#12100e',13,26);
if(T.RoomEnvironment){const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;S.environmentIntensity=.35}
const cam=new T.PerspectiveCamera(42,1,.1,60);cam.position.set(7.2,3.9,8.2);
const ctl=new T.OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.target.set(0,1.2,-.6);ctl.maxPolarAngle=Math.PI*.56;ctl.minDistance=2.5;ctl.maxDistance=15;ctl.autoRotate=!rm;ctl.autoRotateSpeed=.35;ctl.enablePan=false;ctl.minAzimuthAngle=-.9;ctl.maxAzimuthAngle=1.65;ctl.enableZoom=false;ctl.zoomSpeed=.6;ctl.rotateSpeed=.7;

const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,metalness:0,...o});
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const rnd=(i)=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x)};
/* veta de madera */
const grain=(base,dark,n=90)=>cv(512,512,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<n;i++){const y=rnd(i)*h,a=.05+rnd(i+9)*.12;c.strokeStyle=`rgba(${dark},${a})`;c.lineWidth=.6+rnd(i+3)*2.2;c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=32)c.lineTo(x,y+Math.sin(x*.012+i)*6+Math.sin(x*.05+i*2)*1.5);c.stroke()}});
const woodT=grain('#5a2a12','25,8,2'),woodT2=grain('#3a1b0b','10,4,1',60);
const wood=M('#ffffff',{map:woodT,roughness:.38,metalness:0}),dark=M('#ffffff',{map:woodT2,roughness:.45});
/* raíz (burl) para las puertas del bar */
const burlT=cv(512,512,(c,w,h)=>{c.fillStyle='#b06a2c';c.fillRect(0,0,w,h);for(let i=0;i<420;i++){const x=rnd(i)*w,y=rnd(i+1)*h,r=3+rnd(i+2)*16;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(70,30,8,.55)');g.addColorStop(1,'rgba(70,30,8,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}for(let i=0;i<120;i++){c.strokeStyle=`rgba(230,170,100,${.1+rnd(i+5)*.15})`;c.lineWidth=1;c.beginPath();c.arc(rnd(i+7)*w,rnd(i+8)*h,6+rnd(i+4)*20,rnd(i)*6,rnd(i)*6+2);c.stroke()}});
const burl=M('#ffffff',{map:burlT,roughness:.3});
/* terciopelo azul del comedor */
const velvet=new T.MeshPhysicalMaterial({color:'#1c2c8c',roughness:.8,sheen:.6,sheenRoughness:.5,sheenColor:new T.Color('#3c52c4')});
const blue=velvet;
const gold=M('#c9a24a',{metalness:.95,roughness:.26}),goldA=M('#b8913c',{metalness:.9,roughness:.38}),bronze=M('#6b4a2a',{metalness:.7,roughness:.4});
const steel=M('#d6d8db',{metalness:1,roughness:.16}),iron=M('#2b2a24',{metalness:.55,roughness:.45});
const alab=M('#e08a2e',{roughness:.5,emissive:'#d9701a',emissiveIntensity:.6,transparent:true,opacity:.95});
const alabW=M('#efe6d8',{roughness:.5,emissive:'#f3dcb8',emissiveIntensity:.5});
const add=(g,m,x,y,z,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,s=32,n=1,o=false)=>new T.CylinderGeometry(a,b,h,s,n,o);
const rrect=(w,h,r)=>{const p=new T.Shape(),x=-w/2,y=-h/2;p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p};
const ext=(shape,d,bev=.01,seg=3)=>{const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:seg,curveSegments:16});g.translate(0,0,-d/2);return g};
const bowl=(r,h,flip)=>{const p=[];for(let i=0;i<=14;i++){const t=i/14;p.push(new T.Vector2(Math.sin(t*Math.PI/2)*r,(flip?1:-1)*Math.cos(t*Math.PI/2)*h))}return new T.LatheGeometry(p,40)};

/* room */
const floorT=cv(1024,1024,(c,w,h)=>{const rows=12,ph=h/rows;for(let i=0;i<rows;i++){const off=(i%2)*w/3;for(let k=-1;k<3;k++){const x=off+k*w/1.5,l=18+rnd(i*7+k)*7;c.fillStyle=`hsl(26,38%,${l}%)`;c.fillRect(x,i*ph,w/1.5,ph);for(let g=0;g<14;g++){c.strokeStyle=`rgba(20,8,2,${.06+rnd(g+i+k)*.1})`;c.lineWidth=1;const y=i*ph+rnd(g*3+i+k)*ph;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.2,y+3,x+w*.4,y-3,x+w/1.5,y+1);c.stroke()}c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x,i*ph,2,ph)}c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,i*ph,w,2)}});
floorT.repeat.set(2.4,2.4);
add(new T.PlaneGeometry(14,10),M('#fff',{map:floorT,roughness:.42,metalness:0}),0,0,0).rotation.x=-Math.PI/2;
const plasterT=cv(512,512,(c,w,h)=>{c.fillStyle='#4a3f35';c.fillRect(0,0,w,h);c.filter='blur(6px)';for(let i=0;i<500;i++){c.fillStyle=`rgba(${rnd(i)>.5?'255,240,220':'20,12,6'},${.008+rnd(i+1)*.012})`;c.beginPath();c.ellipse(rnd(i+2)*w,rnd(i+3)*h,30+rnd(i+4)*70,20+rnd(i+5)*40,rnd(i+6)*3,0,7);c.fill()}c.filter='none'});
plasterT.repeat.set(2,1);
const wallM=M('#ffffff',{map:plasterT,roughness:.95});
add(new T.PlaneGeometry(14,4.2),wallM,0,2.1,-4.5);
add(new T.PlaneGeometry(10,4.2),wallM,-7,2.1,.5).rotation.y=Math.PI/2;
const trim=M('#2f241b',{roughness:.6});
/* zócalo, friso con paneles y cornisa */
add(box(14,.16,.05),trim,0,.08,-4.47);add(box(.05,.16,10),trim,-6.97,.08,.5);
add(box(14,.05,.06),trim,0,1.02,-4.46);add(box(.06,.05,10),trim,-6.96,1.02,.5);
add(box(14,.14,.12),trim,0,4.13,-4.44);add(box(.12,.14,10),trim,-6.94,4.13,.5);
for(let i=0;i<12;i++){const x=-6.4+i*1.12;if(x>-4.3&&x<-2.5)continue;const f=new T.Mesh(ext(rrect(.9,.62,.02).holes.length?rrect(.9,.62,.02):(()=>{const o=rrect(.9,.62,.03);o.holes.push(rrect(.82,.54,.02));return o})(),.012,.004,1),trim);f.position.set(x,.58,-4.48);S.add(f)}
/* ventana alta con cortinas */
{const g=new T.Group();g.position.set(-3.4,0,-4.46);S.add(g);
 const sky=new T.MeshBasicMaterial({color:'#3d5a7a'});const wn=new T.Mesh(new T.PlaneGeometry(1.3,2.7),sky);wn.position.set(0,2.15,-.01);g.add(wn);
 const glow=new T.Mesh(new T.PlaneGeometry(1.3,2.7),new T.MeshBasicMaterial({color:'#e9b46a',transparent:true,opacity:.18}));glow.position.set(0,1.4,0);glow.scale.y=.45;g.add(glow);
 for(const x of[-.66,.66])add(box(.06,2.82,.08),trim,x,2.15,.02,g);add(box(1.4,.08,.08),trim,0,3.52,.02,g);add(box(1.5,.06,.16),trim,0,.8,.06,g);
 add(box(.03,2.7,.03),trim,0,2.15,.02,g);for(const y of[1.45,2.35,3.0])add(box(1.3,.025,.03),trim,0,y,.02,g);
 const drape=(x)=>{const pg=new T.PlaneGeometry(.7,3.6,24,1);const p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*28)*.05);pg.computeVertexNormals();const m=new T.Mesh(pg,M('#1c1714',{roughness:.95,side:T.DoubleSide}));m.position.set(x,2.1,.14);m.castShadow=m.receiveShadow=true;g.add(m)};drape(-.95);drape(.95);
 add(cyl(.02,.02,2.6,8),bronze,0,3.92,.18,g).rotation.z=Math.PI/2;
 const wl=new T.SpotLight('#ffc98a',1.1,10,.55,.7,1.5);wl.position.set(-3.4,3.2,-3.6);wl.target.position.set(-1.2,0,0);wl.castShadow=true;wl.shadow.mapSize.set(1024,1024);S.add(wl,wl.target)}
/* cuadro con marco dorado en la pared lateral */
{const g=new T.Group();g.position.set(-6.95,2.3,2.2);g.rotation.y=Math.PI/2;S.add(g);
 const art=cv(256,320,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3b2a1e');gr.addColorStop(1,'#1c140e');c.fillStyle=gr;c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle=`rgba(200,150,90,${.04+rnd(i)*.06})`;c.beginPath();c.ellipse(w*.5+(rnd(i+1)-.5)*w*.6,h*.55+(rnd(i+2)-.5)*h*.5,20+rnd(i+3)*60,10+rnd(i+4)*30,rnd(i)*3,0,7);c.fill()}});
 const pic=new T.Mesh(new T.PlaneGeometry(.9,1.15),M('#fff',{map:art,roughness:.8}));g.add(pic);
 const fr=rrect(1.1,1.35,.01);fr.holes.push(rrect(.9,1.15,.005));const f=new T.Mesh(ext(fr,.04,.012,2),goldA);f.castShadow=true;g.add(f)}
// rug
const rug=document.createElement('canvas');rug.width=rug.height=512;{const c=rug.getContext('2d');c.fillStyle='#6e2620';c.fillRect(0,0,512,512);c.strokeStyle='#cfa86c';c.lineWidth=14;c.strokeRect(24,24,464,464);c.strokeStyle='#1d2b52';c.lineWidth=8;c.strokeRect(58,58,396,396);
 for(let i=0;i<9;i++){c.strokeStyle=i%2?'rgba(207,168,108,.5)':'rgba(29,43,82,.6)';c.lineWidth=5;c.beginPath();c.ellipse(256,256,150-i*15,110-i*11,0,0,7);c.stroke()}
 for(let i=0;i<4000;i++){c.fillStyle=`rgba(0,0,0,${rnd(i)*.08})`;c.fillRect(rnd(i+1)*512,rnd(i+2)*512,2,2)}}
const rt=new T.CanvasTexture(rug);rt.encoding=T.sRGBEncoding;rt.anisotropy=8;
add(new T.PlaneGeometry(4.6,3.2),M('#fff',{map:rt,roughness:1}),0,.006,0).rotation.x=-Math.PI/2;

/* lights */
S.add(new T.HemisphereLight('#ffe8c8','#20160e',.18));
const sun=new T.DirectionalLight('#ffd9a8',.42);sun.position.set(6,9,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sun.shadow.bias=-.0005;sun.shadow.radius=4;S.add(sun);

const G={};// group per piece
const grp=(id,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);S.add(g);G[id]=g;return g};

/* comedor 12 puestos: sobre con moldura y rombo incrustado, dos bases torneadas, sillas talladas en terciopelo azul */
{const g=grp('comedor',0,0,0);
 const top=new T.Mesh(ext(rrect(2.8,1.25,.08),.05,.022,4),wood);top.rotation.x=-Math.PI/2;top.position.y=.765;top.castShadow=top.receiveShadow=true;g.add(top);
 add(box(2.7,.07,1.15),dark,0,.7,0,g);
 const inl=new T.Shape();inl.moveTo(-.9,0);inl.lineTo(0,.42);inl.lineTo(.9,0);inl.lineTo(0,-.42);inl.lineTo(-.9,0);
 const dm=new T.Mesh(new T.ShapeGeometry(inl),M('#a8642c',{roughness:.3}));dm.rotation.x=-Math.PI/2;dm.position.y=.818;g.add(dm);
 const prof=[[.0,0],[.2,0],[.2,.05],[.12,.09],[.07,.16],[.1,.24],[.06,.34],[.09,.48],[.07,.56],[.13,.64],[.13,.68],[0,.68]].map(([x,y])=>new T.Vector2(x,y));
 for(const x of[-.85,.85]){add(new T.LatheGeometry(prof,28),dark,x,0,0,g);for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;const ft=add(box(.42,.07,.09),dark,x+Math.cos(a)*.22,.05,Math.sin(a)*.22,g);ft.rotation.y=-a;ft.rotation.z=.12}}
 const back=(()=>{const p=new T.Shape();p.moveTo(-.23,0);p.lineTo(-.23,.62);p.bezierCurveTo(-.23,.74,-.12,.78,-.07,.8);p.bezierCurveTo(-.04,.9,.04,.9,.07,.8);p.bezierCurveTo(.12,.78,.23,.74,.23,.62);p.lineTo(.23,0);p.lineTo(-.23,0);
  const h=new T.Path();h.moveTo(-.17,.06);h.lineTo(-.17,.6);h.bezierCurveTo(-.17,.68,-.08,.72,0,.73);h.bezierCurveTo(.08,.72,.17,.68,.17,.6);h.lineTo(.17,.06);h.lineTo(-.17,.06);p.holes.push(h);return p})();
 const panel=(()=>{const p=new T.Shape();p.moveTo(-.17,.06);p.lineTo(-.17,.6);p.bezierCurveTo(-.17,.68,-.08,.72,0,.73);p.bezierCurveTo(.08,.72,.17,.68,.17,.6);p.lineTo(.17,.06);p.lineTo(-.17,.06);return p})();
 const backG=ext(back,.045,.01,2),panG=ext(panel,.03,.012,3),seatG=ext(rrect(.44,.44,.06),.06,.025,4),frameG=ext(rrect(.5,.5,.05),.04,.008,2);
 const legG=cyl(.028,.018,.42,10),crestG=new T.TorusGeometry(.05,.016,8,16);
 const chair=(x,z,ry)=>{const c=new T.Group();c.position.set(x,0,z);c.rotation.y=ry;g.add(c);
  const fr=new T.Mesh(frameG,wood);fr.rotation.x=-Math.PI/2;fr.position.y=.43;c.add(fr);
  const st=new T.Mesh(seatG,velvet);st.rotation.x=-Math.PI/2;st.position.y=.48;st.castShadow=true;c.add(st);
  for(const a of[-.21,.21]){const l=add(legG,wood,a,.21,.21,c);l.rotation.x=.08;add(legG,wood,a,.21,-.21,c)}
  const b=new T.Mesh(backG,wood);b.position.set(0,.45,-.23);b.rotation.x=-.1;b.castShadow=true;c.add(b);
  const pn=new T.Mesh(panG,velvet);pn.position.set(0,.45,-.215);pn.rotation.x=-.1;c.add(pn);
  for(const s of[-1,1]){const cr=add(crestG,wood,s*.09,1.25,-.31,c);cr.rotation.y=Math.PI/2*0}
  add(new T.SphereGeometry(.035,10,10),wood,0,1.34,-.32,c)};
 for(let i=0;i<5;i++){const x=-1.1+i*.55;chair(x,-.98,0);chair(x,.98,Math.PI)}
 chair(-1.78,0,Math.PI/2);chair(1.78,0,-Math.PI/2);
 for(const x of[-.35,0,.35]){add(cyl(.04,.05,.04,12),bronze,x,.84,0,g);add(cyl(.018,.018,.32+Math.abs(x)*.3,10),M('#3a2c22',{roughness:.7}),x,1.02+Math.abs(x)*.15,0,g)}}

/* lámpara alabastro (2) */
const chandelier=(id,x,z)=>{const g=grp(id,x,3.05,z);
 add(cyl(.12,.12,.06),gold,0,.9,0,g);add(cyl(.02,.02,.85),bronze,0,.45,0,g);
 add(bowl(.42,.3),alab,0,0,0,g);add(new T.TorusGeometry(.42,.03,8,40),bronze,0,0,0,g).rotation.x=Math.PI/2;
 add(new T.SphereGeometry(.05,12,12),bronze,0,-.33,0,g);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2,r=.7;const arm=new T.Mesh(new T.TorusGeometry(.18,.025,8,16,Math.PI),bronze);arm.position.set(Math.cos(a)*.5,.05,Math.sin(a)*.5);arm.rotation.y=-a;g.add(arm);
  const cup=add(bowl(.17,.13),alab,Math.cos(a)*r,.2,Math.sin(a)*r,g)}
 const l=new T.PointLight('#ffb35c',2.6,8,2);l.position.set(0,-.1,0);g.add(l)};
chandelier('alabastro',0,0);
chandelier('alabastro2',-4.6,1.3);

/* mueble bar en granadillo con puertas de raíz y cornisa tallada */
{const g=grp('bar',-6.7,0,-1.6);g.rotation.y=Math.PI/2;
 add(box(1.2,2.15,.56),wood,0,1.08,0,g);add(box(1.3,.08,.62),dark,0,2.2,0,g);add(box(1.36,.1,.66),wood,0,2.29,0,g);add(box(1.42,.05,.7),dark,0,2.36,0,g);
 for(let i=0;i<9;i++)add(new T.TorusGeometry(.04,.012,6,12,Math.PI),wood,-.52+i*.13,2.2,.31,g);
 add(box(1.24,.1,.6),dark,0,.05,0,g);add(box(1.2,.05,.6),dark,0,1.12,.02,g);
 for(const x of[-.29,.29])for(const [y,h] of[[1.66,.92],[.6,.86]]){const d=new T.Mesh(ext(rrect(.5,h,.03),.02,.008,2),wood);d.position.set(x,y,.29);g.add(d);const p=new T.Mesh(ext(rrect(.38,h-.14,.06),.012,.006,2),burl);p.position.set(x,y,.305);p.castShadow=true;g.add(p)}
 for(const x of[-.05,.05])for(const y of[1.55,.72])add(new T.SphereGeometry(.018,10,10),gold,x,y,.33,g)}

/* espejo vertical con marco moldurado en hojilla de oro, sobre aparador */
{const g=grp('espejo',2.6,0,-4.45);
 const o=rrect(1.15,1.5,.01);o.holes.push(rrect(.9,1.25,.005));const f=new T.Mesh(ext(o,.06,.02,3),gold);f.position.set(0,2.38,.02);f.castShadow=true;g.add(f);
 const o2=rrect(.98,1.33,.005);o2.holes.push(rrect(.92,1.27,.004));const f2=new T.Mesh(ext(o2,.02,.006,2),goldA);f2.position.set(0,2.38,.06);g.add(f2);
 for(let i=0;i<14;i++){add(new T.SphereGeometry(.012,6,6),gold,-.53+i*.0815,3.12,.06,g);add(new T.SphereGeometry(.012,6,6),gold,-.53+i*.0815,1.64,.06,g)}
 add(box(.9,1.25,.01),M('#b9b6ae',{metalness:1,roughness:.05}),0,2.38,0,g)}
{const g=grp('aparador',2.6,0,-4.1);add(box(2.2,.85,.55),dark,0,.43,0,g);add(box(2.26,.04,.6),wood,0,.87,0,g)}
{const g=grp('bandejas',2.0,.9,-4.1);for(let i=0;i<3;i++){const t=add(cyl(.27,.25,.025,40),steel,i*.03,i*.03,0,g)}
 const r=add(cyl(.27,.27,.05,40,1,true),steel,.06,.08,0,g);r.scale.z=.7}
{const g=grp('samovares',3.25,.9,-4.1);const b=add(cyl(.28,.25,.18,40),steel,0,.2,0,g);b.scale.z=.65;const d=add(bowl(.28,.14,true),steel,0,.29,0,g);d.scale.z=.65;
 add(new T.TorusGeometry(.06,.01,8,16,Math.PI),steel,0,.43,0,g);for(const x of[-.2,.2])add(box(.03,.12,.03),steel,x,.06,0,g)}

/* mesa piedra mosaico */
{const g=grp('mosaico',3.6,0,2.4);const mc=document.createElement('canvas');mc.width=mc.height=256;const c=mc.getContext('2d');
 c.fillStyle='#e9dcc4';c.fillRect(0,0,256,256);c.fillStyle='#e6c9a0';c.beginPath();c.arc(128,128,96,0,7);c.fill();
 const cols=['#e8473a','#f2c230','#3d7ad8','#e57c2f','#7b3fb8','#5aa84a','#f6f0e6'];for(let i=0;i<70;i++){c.fillStyle=cols[i%7];const a=i*2.4,r=20+(i*13)%70;c.beginPath();c.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,9,5,a,0,7);c.fill()}
 c.strokeStyle='#6b3a1f';c.lineWidth=10;c.beginPath();c.arc(128,128,104,0,7);c.stroke();
 const mt=new T.CanvasTexture(mc);mt.encoding=T.sRGBEncoding;
 add(cyl(.55,.55,.06,48),[M('#e9dcc4',{roughness:.5}),M('#fff',{map:mt,roughness:.35}),M('#e9dcc4')],0,.74,0,g);
 add(cyl(.05,.08,.7,12),iron,0,.36,0,g);for(let i=0;i<4;i++){const a=i*Math.PI/2;const l=add(box(.5,.04,.05),iron,Math.cos(a)*.22,.04,Math.sin(a)*.22,g);l.rotation.y=-a}
 for(let i=0;i<4;i++){const a=i/4*Math.PI*2+Math.PI/4;const c2=new T.Group();c2.position.set(Math.cos(a)*.85,0,Math.sin(a)*.85);c2.rotation.y=-a-Math.PI/2;g.add(c2);
  add(cyl(.2,.2,.07,24),M('#d2b07a',{roughness:.95}),0,.48,0,c2);add(new T.TorusGeometry(.2,.012,6,28),iron,0,.44,0,c2).rotation.x=Math.PI/2;
  for(const [a2,b2] of[[-.14,.14],[.14,.14],[-.14,-.14],[.14,-.14]]){const l=add(cyl(.011,.011,.46,6),iron,a2,.22,b2,c2);l.rotation.x=b2*.35;l.rotation.z=-a2*.35}
  for(const s2 of[-1,1]){const p=add(cyl(.011,.011,.5,6),iron,s2*.15,.7,-.19,c2);p.rotation.x=-.12}
  add(new T.TorusGeometry(.15,.012,6,20,Math.PI),iron,0,.95,-.22,c2);add(new T.TorusGeometry(.1,.01,6,20,Math.PI),iron,0,.8,-.21,c2)}}

/* lámpara vitral de techo */
const vitral=(r,h,band)=>{const vc=document.createElement('canvas');vc.width=256;vc.height=128;const c=vc.getContext('2d');c.fillStyle='#f2c25a';c.fillRect(0,0,256,128);
 c.fillStyle=band;c.fillRect(0,40,256,34);for(let i=0;i<24;i++){c.fillStyle=i%3?'#8c1c12':'#f6ead0';c.beginPath();c.arc(i*11+5,57,i%3?5:3,0,7);c.fill()}
 c.strokeStyle='#2a1c10';c.lineWidth=2;for(let i=0;i<=16;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16,128);c.stroke()}for(const y of[38,76,100])c.strokeRect(-2,y,260,1);
 const tx=new T.CanvasTexture(vc);tx.encoding=T.sRGBEncoding;
 return new T.MeshStandardMaterial({map:tx,emissive:'#ffb347',emissiveMap:tx,emissiveIntensity:.75,side:T.DoubleSide,roughness:.35})};
{const g=grp('vitral-techo',-2.6,2.55,-2.6);add(cyl(.02,.02,.95,6),bronze,0,.5,0,g);
 add(cyl(.26,.12,.36,24,1,true),vitral(.26,.36,'#3a4f7a'),0,0,0,g);add(cyl(.12,.03,.06,12),bronze,0,.2,0,g);add(new T.SphereGeometry(.035,10,10),bronze,0,-.2,0,g);add(new T.ConeGeometry(.025,.08,10),bronze,0,-.26,0,g).rotation.x=Math.PI;const l=new T.PointLight('#ffb347',.8,4,2);g.add(l)}

/* plafón y colgante alabastro */
{const g=grp('plafon',2.6,3.75,1.8);add(cyl(.1,.1,.06),bronze,0,.2,0,g);add(cyl(.02,.02,.2,6),bronze,0,.1,0,g);add(bowl(.25,.16),alabW,0,0,0,g);const l=new T.PointLight('#ffe2b8',.5,3,2);l.position.y=-.1;g.add(l)}
{const g=grp('colgante',-2.4,2.95,2.6);add(cyl(.07,.07,.04),bronze,0,.98,0,g);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const ch=add(cyl(.006,.006,.98,4),iron,Math.cos(a)*.09,.5,Math.sin(a)*.09,g);ch.rotation.z=Math.cos(a)*.18;ch.rotation.x=-Math.sin(a)*.18}
 add(bowl(.18,.12),alabW,0,0,0,g);add(new T.TorusGeometry(.18,.012,6,30),iron,0,0,0,g).rotation.x=Math.PI/2}

/* lámpara de mesa vitral en mesita */
{const g=grp('vitral-mesa',-5.6,0,-3.7);add(box(.6,.6,.6),wood,0,.3,0,g);add(cyl(.08,.1,.1,16),dark,0,.65,0,g);add(cyl(.03,.03,.25,8),dark,0,.8,0,g);
 const sh=add(cyl(.08,.2,.18,12,1,true),vitral(.2,.18,'#2f6a4a'),0,.96,0,g);const l=new T.PointLight('#ffcc80',.6,3,2);l.position.y=.95;g.add(l)}

/* lámpara de piso vitral */
{const g=grp('vitral-piso',5.4,0,-2.6);add(cyl(.18,.2,.04,24),dark,0,.02,0,g);add(cyl(.02,.025,1.45,8),dark,0,.75,0,g);
 add(cyl(.1,.25,.33,12,1,true),vitral(.25,.33,'#5a1a2a'),0,1.5,0,g);const l=new T.PointLight('#ff9a6a',.6,3,2);l.position.y=1.45;g.add(l)}

/* hotspots & tour */
const spots=[['comedor','Comedor 12 puestos',0,1.05,0,[4.2,3.2,4.6],[0,.8,0]],['alabastro','Lámpara de alabastro',0,3.2,0,[2.6,2.4,3],[0,2.9,0]],['bar','Mueble bar',-6.5,2.5,-1.6,[-3.4,2.2,1.2],[-6.6,1.2,-1.6]],
 ['espejo','Espejo hojilla de oro',2.6,3.15,-4.4,[3.4,2.2,-.2],[2.6,1.95,-4.4]],['bandejas','Bandejas',2.05,1.15,-4.1,[1.8,1.8,-2.4],[2.4,1,-4.1]],['samovares','Samovares',3.25,1.3,-4.1,[3.6,1.8,-2.3],[3.1,1,-4.1]],
 ['mosaico','Mesa con mosaico',3.6,.95,2.4,[5.8,2.4,4.6],[3.6,.6,2.4]],['vitral-techo','Vitral de techo',-2.6,2.95,-2.6,[-.6,2.4,-.4],[-2.6,2.5,-2.6]],['plafon','Plafón de alabastro',2.6,3.45,1.8,[4.2,2.3,3.6],[2.6,3.4,1.8]],
 ['colgante','Colgante alabastro',-2.4,2.6,2.6,[-.4,2.3,4.8],[-2.4,2.6,2.6]],['vitral-mesa','Vitral de mesa',-5.6,1.3,-3.7,[-3.6,1.9,-1.6],[-5.6,.9,-3.7]],['vitral-piso','Vitral de piso',5.4,1.95,-2.6,[3.4,2,-.4],[5.4,1.3,-2.6]]];
const names=Object.fromEntries((window.PIECES||[]).map(p=>[p.id,p.t]));
const hs=spots.map(([id,l,x,y,z])=>{const b=document.createElement('button');b.className='hs';b.innerHTML='<i></i><span></span>';b.querySelector('span').textContent=l;b.setAttribute('aria-label','Ver '+(names[id]||l));b.addEventListener('click',e=>{e.stopPropagation();select(id)});stage.appendChild(b);return{b,v:new T.Vector3(x,y,z)}});
let fly=null;
const VIEW0=[new T.Vector3(7.2,3.9,8.2),new T.Vector3(0,1.2,-.6)];
const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
// camera for a piece: from the room's viewing side, slightly above, at a framing distance
const viewFor=s=>{if(s[5]&&s[6])return[new T.Vector3(...s[5]),new T.Vector3(...s[6])];const t=new T.Vector3(s[2],s[3],s[4]);const eye=new T.Vector3(0,1.7,3.2);const d=t.clone().sub(eye);d.y=0;if(d.lengthSq()<.01)d.set(0,0,-1);d.normalize();
 const dist=s[0]=='comedor'?5:(s[0]=='mosaico'?3.6:(['bar','espejo'].includes(s[0])?3.8:2.8));
 const p=t.clone().addScaledVector(d,-dist);p.y=Math.max(1.5,t.y+(t.y>2?-0.25:0.9));
 p.x=Math.max(-6.3,Math.min(6.6,p.x));p.z=Math.max(-4,Math.min(7,p.z));return[p,t]};
const flyTo=(p,t)=>{ctl.autoRotate=false;ctl.enabled=false;fly={p0:cam.position.clone(),t0:ctl.target.clone(),p,t,s:performance.now(),d:1300};loop()};
const ovEl=document.querySelector('.ov');const mark=k=>{[...tourEl.children].forEach((c,j)=>c.classList.toggle('on',j==k));if(ovEl)ovEl.classList.toggle('min',k>0);const b=tourEl.children[k];if(b)tourEl.scrollTo({left:b.offsetLeft-tourEl.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})};
let cur=-1;const goTo=i=>{i=(i+spots.length)%spots.length;cur=i;const[p,t]=viewFor(spots[i]);flyTo(p,t);mark(i+1);showCard(spots[i][0])};
const select=id=>{if(id=='alabastro2')id='alabastro';if(id=='aparador')id='espejo';const i=spots.findIndex(s=>s[0]==id);if(i<0)return;if(i==cur&&!fly){window.openPiece&&window.openPiece(id);return}goTo(i)};
tourEl.innerHTML='<button class="on">Vista general</button>'+spots.map(s=>`<button>${s[1]}</button>`).join('');
const home=()=>{cur=-1;flyTo(VIEW0[0].clone(),VIEW0[1].clone());mark(0);hideCard();setTimeout(()=>ctl.autoRotate=!rm,1400)};
[...tourEl.children].forEach((b,k)=>b.addEventListener('click',e=>{e.stopPropagation();if(!k)home();else goTo(k-1)}));
ctl.addEventListener('start',()=>{ctl.autoRotate=false;if(ovEl)ovEl.classList.add('min')});

/* click on model */
const ray=new T.Raycaster(),mp=new T.Vector2();let down=null;
R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const r=R.domElement.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp,cam);
 const hit=ray.intersectObjects(Object.values(G),true)[0];if(!hit)return;let o=hit.object;while(o&&!Object.values(G).includes(o))o=o.parent;let id=Object.keys(G).find(k=>G[k]==o);if(id=='alabastro2')id='alabastro';if(id=='aparador')id='espejo';if(id)select(id)});

/* navegación: tarjeta de pieza, flechas, zoom, vista general, activar en celular */
{const st=document.createElement('style');st.textContent=`
#stage .hs{white-space:nowrap}
#stage .r3-ui{position:absolute;right:16px;bottom:78px;z-index:6;display:flex;flex-direction:column;align-items:flex-end;gap:10px;pointer-events:none}
#stage .r3-ui>*{pointer-events:auto}
#stage .r3-ctl{display:flex;gap:6px}
#stage .r3-ctl button,#stage .r3-act,#stage .r3-done{height:42px;min-width:42px;padding:0 12px;border-radius:999px;border:1px solid rgba(241,234,222,.22);background:rgba(18,16,14,.62);backdrop-filter:blur(10px);color:#F1EADE;font:500 13px/1 "Geist Variable",Geist,system-ui,sans-serif;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;transition:background .25s,border-color .25s}
#stage .r3-ctl button:hover,#stage .r3-act:hover{border-color:rgba(241,234,222,.6)}
#stage .r3-ctl svg{width:16px;height:16px}
#stage .r3-card{width:min(300px,calc(100vw - 32px));padding:16px 18px;border:1px solid rgba(241,234,222,.16);background:rgba(18,16,14,.78);backdrop-filter:blur(14px);color:#F1EADE;transform:translateY(8px);opacity:0;transition:opacity .35s,transform .35s;pointer-events:none}
#stage .r3-card.on{opacity:1;transform:none;pointer-events:auto}
#stage .r3-card small{display:block;font:500 10.5px/1.2 "Geist Variable",system-ui;letter-spacing:.14em;text-transform:uppercase;color:rgba(241,234,222,.5)}
#stage .r3-card b{display:block;font:300 24px/1.1 "Cormorant Garamond",Georgia,serif;margin:6px 0 4px}
#stage .r3-card span{font:400 14px/1.3 "Geist Variable",system-ui;color:#CDB582}
#stage .r3-card .row{display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:10px}
#stage .r3-card .open{height:38px;padding:0 16px;border-radius:999px;background:#F1EADE;color:#14110E;border:0;font:500 13px "Geist Variable",system-ui;cursor:pointer}
#stage .r3-card .cnt{font:500 11px "Geist Variable",system-ui;letter-spacing:.12em;color:rgba(241,234,222,.5)}
#stage .r3-act{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;height:48px;padding:0 22px;font-size:14px}
#stage .r3-done{position:absolute;left:16px;top:16px;z-index:6;display:none}
#stage.r3-touch:not(.r3-on) canvas{pointer-events:none}
#stage.r3-on .r3-act{display:none}#stage.r3-touch.r3-on .r3-done{display:inline-flex}
#stage:not(.r3-touch) .r3-act{display:none}
@media(max-width:600px){#stage.r3-ov .r3-ui{display:none}#stage .r3-ui{right:12px;left:12px;align-items:stretch;bottom:70px}#stage .r3-ctl{justify-content:flex-end}#stage .r3-card{width:auto}}`;document.head.appendChild(st)}
const ico={l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',r:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
 p:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>',m:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 12h12"/></svg>',
 h:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-6 8 6v8H4z"/></svg>'};
const ui=document.createElement('div');ui.className='r3-ui';
ui.innerHTML=`<div class="r3-card" aria-live="polite"><small></small><b></b><span></span><div class="row"><span class="cnt"></span><button class="open">Ver ficha</button></div></div>
<div class="r3-ctl"><button data-a="home" aria-label="Vista general">${ico.h}</button><button data-a="out" aria-label="Alejar">${ico.m}</button><button data-a="in" aria-label="Acercar">${ico.p}</button><button data-a="prev" aria-label="Pieza anterior">${ico.l}</button><button data-a="next" aria-label="Pieza siguiente">${ico.r}</button></div>`;
stage.appendChild(ui);
const card=ui.querySelector('.r3-card');
const PI=Object.fromEntries((window.PIECES||[]).map(p=>[p.id,p]));
const fm=n=>n>=1e6?'$'+(n/1e6).toLocaleString('es-CO')+' M':'$'+(n/1e3)+' mil';
function showCard(id){const p=PI[id],sp=spots.find(s=>s[0]==id);card.querySelector('small').textContent=p?`N.º ${p.n||''} · ${p.cat}`:'';card.querySelector('b').textContent=p?p.t:(sp?sp[1]:id);card.querySelector('span').textContent=p?fm(p.p)+(p.u?' c/u':''):'';card.querySelector('.cnt').textContent=String(cur+1).padStart(2,'0')+' / '+String(spots.length).padStart(2,'0');card.dataset.id=id;card.classList.add('on')}
function hideCard(){card.classList.remove('on')}
card.querySelector('.open').addEventListener('click',e=>{e.stopPropagation();window.openPiece&&window.openPiece(card.dataset.id)});
const dolly=k=>{const t=ctl.target.clone(),off=cam.position.clone().sub(t);const d=Math.min(ctl.maxDistance,Math.max(1.6,off.length()*k));ctl.autoRotate=false;flyTo(t.clone().add(off.setLength(d)),t)};
ui.querySelector('.r3-ctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const a=b.dataset.a;
 if(a=='home')home();else if(a=='in')dolly(.72);else if(a=='out')dolly(1.38);else if(a=='next')goTo(cur+1);else goTo(cur<0?spots.length-1:cur-1)});
/* teclado */
stage.tabIndex=0;stage.setAttribute('aria-label','Sala 3D: usa las flechas para pasar de pieza en pieza');
stage.addEventListener('keydown',e=>{if(e.key=='ArrowRight'){e.preventDefault();goTo(cur+1)}else if(e.key=='ArrowLeft'){e.preventDefault();goTo(cur<0?spots.length-1:cur-1)}else if(e.key=='Escape')home();else if(e.key=='Enter'&&cur>=0)window.openPiece&&window.openPiece(spots[cur][0]);else if(e.key=='+'||e.key=='=')dolly(.72);else if(e.key=='-')dolly(1.38)});
/* celular: la sala no atrapa el scroll hasta que se activa; escritorio: la rueda solo hace zoom tras hacer clic en la sala */
const coarse=matchMedia('(pointer:coarse)').matches;
if(coarse){stage.classList.add('r3-touch');const act=document.createElement('button');act.className='r3-act';act.textContent='Tocar para explorar';const done=document.createElement('button');done.className='r3-done';done.textContent='Listo';stage.append(act,done);
 const on=v=>{stage.classList.toggle('r3-on',v);ctl.enableZoom=v};act.addEventListener('click',e=>{e.stopPropagation();on(true)});done.addEventListener('click',e=>{e.stopPropagation();on(false)});
 new IntersectionObserver(([en])=>{if(!en.isIntersecting)on(false)}).observe(stage)}
else{R.domElement.addEventListener('pointerdown',()=>ctl.enableZoom=true);stage.addEventListener('pointerleave',()=>ctl.enableZoom=false)}
/* loop */
const v=new T.Vector3();let vis=true;
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)loop()}).observe(stage);
const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<600?58:42;if(w<600)cam.setViewOffset(w,h,0,h*.2,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()};
new ResizeObserver(size).observe(stage);size();
let raf=0;
function loop(){cancelAnimationFrame(raf);if(!vis)return;raf=requestAnimationFrame(loop);
 if(fly){const k=eio(Math.min(1,(performance.now()-fly.s)/fly.d));cam.position.lerpVectors(fly.p0,fly.p,k);ctl.target.lerpVectors(fly.t0,fly.t,k);cam.lookAt(ctl.target);if(k>=1){fly=null;ctl.enabled=true;ctl.minDistance=Math.min(2.5,cam.position.distanceTo(ctl.target)*.8)}}
 if(!fly)ctl.update();R.render(S,cam);
 stage.classList.toggle('r3-ov',!!(ovEl&&ovEl.children.length&&!ovEl.classList.contains('min')));
 const w=stage.clientWidth,h=stage.clientHeight;
 const pts=hs.map(o=>{v.copy(o.v).project(cam);return{o,x:(v.x*.5+.5)*w,y:(-v.y*.5+.5)*h,z:v.z,d:cam.position.distanceTo(o.v),ok:v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1}}).sort((a,b)=>a.d-b.d);
 const shown=[];pts.forEach(p=>{const {b}=p.o;b.style.left=p.x+'px';b.style.top=p.y+'px';const hit=shown.some(q=>Math.abs(q.x-p.x)<170&&Math.abs(q.y-p.y)<44);b.classList.toggle('off',!p.ok||p.d>13.5);b.classList.toggle('dot',hit);if(p.ok&&!hit)shown.push(p)})}
loop();
load.style.opacity=0;setTimeout(()=>load.remove(),600);
}
}
