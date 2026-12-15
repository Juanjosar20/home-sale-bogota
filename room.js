{
const stage=document.getElementById('stage'),load=document.getElementById('load'),tourEl=document.getElementById('tour');
if(!window.THREE||!stage){if(load)load.textContent='La sala 3D no pudo cargar en este navegador.';}
else{
if(THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
const T=THREE,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=new T.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;
stage.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color('#15120f');S.fog=new T.Fog('#15120f',12,24);
if(T.RoomEnvironment){const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;S.environmentIntensity=.35}
const cam=new T.PerspectiveCamera(42,1,.1,60);cam.position.set(7.5,4.6,8.5);
const ctl=new T.OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.target.set(0,1.2,-.6);ctl.maxPolarAngle=Math.PI*.56;ctl.minDistance=2.5;ctl.maxDistance=15;ctl.autoRotate=!rm;ctl.autoRotateSpeed=.35;

const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,metalness:0,...o});
const wood=M('#4a1f0c',{roughness:.4}),burl=M('#a8682a',{roughness:.4}),dark=M('#2a170c',{roughness:.5});
const blue=M('#cbb894',{roughness:.95}),gold=M('#c9a24a',{metalness:.9,roughness:.28}),bronze=M('#6b4a2a',{metalness:.7,roughness:.4});
const steel=M('#cfd2d6',{metalness:1,roughness:.18}),iron=M('#24332b',{metalness:.5,roughness:.5});
const alab=M('#e08a2e',{roughness:.5,emissive:'#d9701a',emissiveIntensity:.55,transparent:true,opacity:.95});
const alabW=M('#efe6d8',{roughness:.5,emissive:'#f3dcb8',emissiveIntensity:.45});
const add=(g,m,x,y,z,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,s=32,n=1,o=false)=>new T.CylinderGeometry(a,b,h,s,n,o);
const bowl=(r,h,flip)=>{const p=[];for(let i=0;i<=14;i++){const t=i/14;p.push(new T.Vector2(Math.sin(t*Math.PI/2)*r,(flip?1:-1)*Math.cos(t*Math.PI/2)*h))}return new T.LatheGeometry(p,40)};

/* room */
const fl=document.createElement('canvas');fl.width=fl.height=512;{const c=fl.getContext('2d');for(let i=0;i<16;i++){c.fillStyle=`hsl(24,34%,${15+((i*37)%6)}%)`;c.fillRect(0,i*32,512,32);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,i*32,512,1.5);for(let k=0;k<3;k++){c.fillRect(((i*97+k*173)%512),i*32,1.5,32)}}}
const ft=new T.CanvasTexture(fl);ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(3,3);ft.encoding=T.sRGBEncoding;
add(new T.PlaneGeometry(14,10),M('#fff',{map:ft,roughness:.55}),0,0,0).rotation.x=-Math.PI/2;
const wallM=M('#3b332b',{roughness:.95});
add(new T.PlaneGeometry(14,4),wallM,0,2,-4.5);
add(new T.PlaneGeometry(10,4),wallM,-7,2,.5).rotation.y=Math.PI/2;
add(box(14,.12,.04),M('#fbf6ec'),0,.06,-4.47);
// rug
const rug=document.createElement('canvas');rug.width=rug.height=256;{const c=rug.getContext('2d');c.fillStyle='#7c2c24';c.fillRect(0,0,256,256);c.strokeStyle='#d9b77e';c.lineWidth=8;c.strokeRect(14,14,228,228);c.strokeStyle='#1f2f5a';c.lineWidth=5;c.strokeRect(34,34,188,188);for(let i=0;i<6;i++){c.fillStyle=i%2?'#d9b77e':'#1f2f5a';c.beginPath();c.arc(128,128,80-i*12,0,7);c.globalAlpha=.25;c.fill();c.globalAlpha=1}}
const rt=new T.CanvasTexture(rug);rt.encoding=T.sRGBEncoding;
add(new T.PlaneGeometry(4.6,3.2),M('#fff',{map:rt,roughness:1}),0,.005,0).rotation.x=-Math.PI/2;

/* lights */
S.add(new T.HemisphereLight('#ffe8c8','#2a1d12',.22));
const sun=new T.DirectionalLight('#ffd9a8',.55);sun.position.set(6,9,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sun.shadow.bias=-.0005;S.add(sun);

const G={};// group per piece
const grp=(id,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);S.add(g);G[id]=g;return g};

/* comedor 12 puestos */
{const g=grp('comedor',0,0,0);
 add(box(2.8,.07,1.25),wood,0,.76,0,g);add(box(2.84,.05,1.29),dark,0,.71,0,g);
 for(const x of[-.85,.85]){add(cyl(.09,.12,.62),dark,x,.38,0,g);add(box(.25,.06,.9),dark,x,.05,0,g)}
 const chair=(x,z,ry)=>{const c=new T.Group();c.position.set(x,0,z);c.rotation.y=ry;g.add(c);
  add(box(.46,.08,.46),blue,0,.47,0,c);add(box(.5,.04,.5),wood,0,.42,0,c);
  for(const a of[-.2,.2])for(const b of[-.2,.2])add(box(.05,.42,.05),wood,a,.21,b,c);
  add(box(.46,.78,.06),wood,0,.88,-.22,c);add(box(.36,.62,.04),blue,0,.86,-.19,c);
  add(new T.TorusGeometry(.14,.035,8,20,Math.PI),wood,0,1.27,-.22,c)};
 for(let i=0;i<5;i++){const x=-1.1+i*.55;chair(x,-.95,0);chair(x,.95,Math.PI)}
 chair(-1.75,0,Math.PI/2);chair(1.75,0,-Math.PI/2);
 add(cyl(.18,.12,.12),M('#d8e8e0',{transparent:true,opacity:.6,roughness:.1}),0,.85,0,g);
 const run=add(box(1.6,.01,.42),M('#c8a24f',{roughness:.8}),0,.8,0,g)}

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

/* mueble bar */
{const g=grp('bar',-6.7,0,-1.6);g.rotation.y=Math.PI/2;
 add(box(1.2,2.2,.56),wood,0,1.1,0,g);add(box(1.3,.15,.62),wood,0,2.25,0,g);
 for(const x of[-.29,.29]){add(box(.52,.95,.02),burl,x,1.65,.285,g);add(box(.52,.85,.02),burl,x,.6,.285,g);add(box(.4,.8,.025),M('#b3712d',{roughness:.4}),x,1.65,.29,g)}
 add(box(1.2,.05,.6),dark,0,1.12,.02,g);for(const x of[-.06,.06])add(new T.TorusGeometry(.03,.008,6,12),gold,x,1.55,.31,g)}

/* espejo hojilla de oro sobre aparador con bandejas y samovar */
{const g=grp('espejo',2.6,0,-4.45);
 add(box(1.26,.1,.06),gold,0,2.96,0,g);add(box(1.26,.1,.06),gold,0,1.74,0,g);add(box(.1,1.32,.06),gold,-.58,2.35,0,g);add(box(.1,1.32,.06),gold,.58,2.35,0,g);
 add(box(1.08,1.14,.01),M('#c9d3d6',{metalness:1,roughness:.04}),0,2.35,-.02,g)}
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
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const c2=new T.Group();c2.position.set(Math.cos(a)*.85,0,Math.sin(a)*.85);c2.rotation.y=-a-Math.PI/2;g.add(c2);
  add(cyl(.2,.2,.08,20),M('#d9b06a',{roughness:.9}),0,.46,0,c2);add(cyl(.015,.015,.44,6),iron,0,.22,0,c2);
  add(new T.TorusGeometry(.17,.015,6,20,Math.PI),M('#8b8f5e',{metalness:.6,roughness:.4}),0,.62,-.17,c2)}}

/* lámpara vitral de techo */
const vitral=(r,h,band)=>{const vc=document.createElement('canvas');vc.width=256;vc.height=128;const c=vc.getContext('2d');c.fillStyle='#f2c25a';c.fillRect(0,0,256,128);
 c.fillStyle=band;c.fillRect(0,40,256,34);for(let i=0;i<24;i++){c.fillStyle=i%3?'#8c1c12':'#f6ead0';c.beginPath();c.arc(i*11+5,57,i%3?5:3,0,7);c.fill()}
 c.strokeStyle='#2a1c10';c.lineWidth=2;for(let i=0;i<=16;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16,128);c.stroke()}for(const y of[38,76,100])c.strokeRect(-2,y,260,1);
 const tx=new T.CanvasTexture(vc);tx.encoding=T.sRGBEncoding;
 return new T.MeshStandardMaterial({map:tx,emissive:'#ffb347',emissiveMap:tx,emissiveIntensity:.75,side:T.DoubleSide,roughness:.35})};
{const g=grp('vitral-techo',-2.6,2.55,-2.6);add(cyl(.02,.02,.95,6),bronze,0,.5,0,g);
 add(cyl(.26,.12,.36,24,1,true),vitral(.26,.36,'#3a4f7a'),0,0,0,g);const l=new T.PointLight('#ffb347',.8,4,2);g.add(l)}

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
 ['espejo','Espejo hojilla de oro',2.6,3.15,-4.4,[2.6,2,-1],[2.6,1.8,-4.4]],['bandejas','Bandejas',2.05,1.15,-4.1,[1.8,1.8,-2.4],[2.4,1,-4.1]],['samovares','Samovares',3.25,1.3,-4.1,[3.6,1.8,-2.3],[3.1,1,-4.1]],
 ['mosaico','Mesa con mosaico',3.6,.95,2.4,[5.8,2.4,4.6],[3.6,.6,2.4]],['vitral-techo','Vitral de techo',-2.6,2.95,-2.6,[-.6,2.4,-.4],[-2.6,2.5,-2.6]],['plafon','Plafón de alabastro',2.6,3.45,1.8,[4.2,2.3,3.6],[2.6,3.4,1.8]],
 ['colgante','Colgante alabastro',-2.4,2.6,2.6,[-.4,2.3,4.8],[-2.4,2.6,2.6]],['vitral-mesa','Vitral de mesa',-5.6,1.3,-3.7,[-3.6,1.9,-1.6],[-5.6,.9,-3.7]],['vitral-piso','Vitral de piso',5.4,1.95,-2.6,[3.4,2,-.4],[5.4,1.3,-2.6]]];
const names=Object.fromEntries((window.PIECES||[]).map(p=>[p.id,p.t]));
const hs=spots.map(([id,l,x,y,z])=>{const b=document.createElement('button');b.className='hs';b.innerHTML='<i></i><span></span>';b.querySelector('span').textContent=l;b.setAttribute('aria-label','Ver '+(names[id]||l));b.addEventListener('click',e=>{e.stopPropagation();window.openPiece&&window.openPiece(id)});stage.appendChild(b);return{b,v:new T.Vector3(x,y,z)}});
let fly=null;
const VIEW0=[new T.Vector3(7.5,4.6,8.5),new T.Vector3(0,1.2,-.6)];
const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
// camera for a piece: from the room's viewing side, slightly above, at a framing distance
const viewFor=s=>{const t=new T.Vector3(s[2],s[3],s[4]);const eye=new T.Vector3(0,1.7,3.2);const d=t.clone().sub(eye);d.y=0;if(d.lengthSq()<.01)d.set(0,0,-1);d.normalize();
 const dist=s[0]=='comedor'?5:(s[0]=='mosaico'?3.6:(['bar','espejo'].includes(s[0])?3.8:2.8));
 const p=t.clone().addScaledVector(d,-dist);p.y=Math.max(1.5,t.y+(t.y>2?-0.25:0.9));
 p.x=Math.max(-6.3,Math.min(6.6,p.x));p.z=Math.max(-4,Math.min(7,p.z));return[p,t]};
const flyTo=(p,t)=>{ctl.autoRotate=false;ctl.enabled=false;fly={p0:cam.position.clone(),t0:ctl.target.clone(),p,t,s:performance.now(),d:1300};loop()};
const ovEl=document.querySelector('.ov');const mark=k=>{[...tourEl.children].forEach((c,j)=>c.classList.toggle('on',j==k));if(ovEl)ovEl.classList.toggle('min',k>0);const b=tourEl.children[k];if(b)tourEl.scrollTo({left:b.offsetLeft-tourEl.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})};
const goTo=i=>{const[p,t]=viewFor(spots[i]);flyTo(p,t);mark(i+1)};
tourEl.innerHTML='<button class="on">Vista general</button>'+spots.map(s=>`<button>${s[1]}</button>`).join('');
[...tourEl.children].forEach((b,k)=>b.addEventListener('click',e=>{e.stopPropagation();if(!k){flyTo(VIEW0[0].clone(),VIEW0[1].clone());mark(0);setTimeout(()=>ctl.autoRotate=!rm,1400)}else goTo(k-1)}));
ctl.addEventListener('start',()=>{ctl.autoRotate=false;if(ovEl)ovEl.classList.add('min')});

/* click on model */
const ray=new T.Raycaster(),mp=new T.Vector2();let down=null;
R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const r=R.domElement.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp,cam);
 const hit=ray.intersectObjects(Object.values(G),true)[0];if(!hit)return;let o=hit.object;while(o&&!Object.values(G).includes(o))o=o.parent;let id=Object.keys(G).find(k=>G[k]==o);if(id=='alabastro2')id='alabastro';if(id=='aparador')id='espejo';if(id)window.openPiece&&window.openPiece(id)});

/* loop */
const v=new T.Vector3();let vis=true;
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)loop()}).observe(stage);
const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<600?58:42;if(w<600)cam.setViewOffset(w,h,0,h*.2,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()};
new ResizeObserver(size).observe(stage);size();
let raf=0;
function loop(){cancelAnimationFrame(raf);if(!vis)return;raf=requestAnimationFrame(loop);
 if(fly){const k=eio(Math.min(1,(performance.now()-fly.s)/fly.d));cam.position.lerpVectors(fly.p0,fly.p,k);ctl.target.lerpVectors(fly.t0,fly.t,k);cam.lookAt(ctl.target);if(k>=1){fly=null;ctl.enabled=true;ctl.minDistance=Math.min(2.5,cam.position.distanceTo(ctl.target)*.8)}}
 if(!fly)ctl.update();R.render(S,cam);
 const w=stage.clientWidth,h=stage.clientHeight;
 const pts=hs.map(o=>{v.copy(o.v).project(cam);return{o,x:(v.x*.5+.5)*w,y:(-v.y*.5+.5)*h,z:v.z,d:cam.position.distanceTo(o.v),ok:v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1}}).sort((a,b)=>a.d-b.d);
 const shown=[];pts.forEach(p=>{const {b}=p.o;b.style.left=p.x+'px';b.style.top=p.y+'px';const hit=shown.some(q=>Math.abs(q.x-p.x)<170&&Math.abs(q.y-p.y)<44);b.classList.toggle('off',!p.ok||p.d>13.5);b.classList.toggle('dot',hit);if(p.ok&&!hit)shown.push(p)})}
loop();
load.style.opacity=0;setTimeout(()=>load.remove(),600);
}
}
