// Kulisse Parkhaus: Fahrspur entlang z, Pfeiler, Autos, schaltbare Deckenlampen, nasser Boden, rote Tuer bei z=DOOR
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {rnd,W,H} from '/engine.js';
export const DOOR=4200,LAMP=600,N=16,Z0=-4500;
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
export const canvasTex=cv;
const concrete=(base,dark)=>cv(1024,1024,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*h,r=8+rnd()*90,a=rnd()*.06;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rnd()<.55?dark:'255,255,255'},${a})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  for(let i=0;i<26000;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*.09})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}
  g.strokeStyle='rgba(0,0,0,.28)';for(let i=0;i<9;i++){g.lineWidth=.6+rnd();g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<14;k++){x+=(rnd()-.5)*60;y+=rnd()*40;g.lineTo(x,y)}g.stroke()}});
export function garage(S){
  const sc=S.scene,L=[];sc.background=new T.Color(0x04070a);sc.fog=new T.FogExp2(0x060b10,.00042);
  const len=DOOR-Z0,mid=(DOOR+Z0)/2,fl=concrete('#6d7072','20,22,26'),wl=concrete('#7b7a76','30,28,26');
  fl.repeat.set(3,len/500);wl.repeat.set(len/500,1);
  const std=(o)=>new T.MeshStandardMaterial({roughness:.85,...o});
  const floor=new T.Mesh(new T.PlaneGeometry(1700,len),std({map:fl,roughness:.55}));floor.rotation.x=-Math.PI/2;floor.position.z=mid;floor.receiveShadow=true;sc.add(floor);
  const ceil=new T.Mesh(new T.PlaneGeometry(1700,len),std({map:fl,color:0x8a8a8a}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,300,mid);sc.add(ceil);
  for(const s of[-1,1]){const w=new T.Mesh(new T.PlaneGeometry(len,300),std({map:wl}));w.rotation.y=-s*Math.PI/2;w.position.set(s*850,150,mid);sc.add(w)}
  // Spiegelung (Pfuetzen)
  const rt=new T.WebGLRenderTarget(W/3|0,H/3|0,{type:T.HalfFloatType}),mc=new T.PerspectiveCamera;
  const wet=cv(512,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<46;i++){const x=rnd()*w,y=rnd()*h,r=20+rnd()*85;for(const dx of[-w,0,w])for(const dy of[-h,0,h]){const q=g.createRadialGradient(x+dx,y+dy,r*.35,x+dx,y+dy,r);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,2*r,2*r)}}});
  const wm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:rt.texture},m:{value:wet},r:{value:new T.Vector2(W,H)},c:{value:new T.Vector3}},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:'uniform sampler2D t,m;uniform vec2 r;uniform vec3 c;varying vec3 w;void main(){vec3 v=normalize(c-w);float f=.10+.9*pow(1.-max(v.y,0.),4.);float k=texture2D(m,w.xz/620.).r;vec2 s=gl_FragCoord.xy/r;float n=texture2D(m,w.xz/47.).r-.4;vec3 a=vec3(0.);float z=.0025+.007*(1.-k);for(int i=0;i<5;i++)a+=texture2D(t,vec2(s.x+n*.006,s.y)+vec2(float(i-2)*z*.6,float(i-2)*z)).rgb;gl_FragColor=vec4(a/5.,clamp(f*(.25+.75*k),0.,.85));}'});
  const wp=new T.Mesh(new T.PlaneGeometry(1700,len),wm);wp.rotation.x=-Math.PI/2;wp.position.set(0,.6,mid);sc.add(wp);
  S.mirror=(r,s,c)=>{c.updateMatrixWorld();mc.projectionMatrix.copy(c.projectionMatrix);const p=c.position,d=new T.Vector3();c.getWorldDirection(d);mc.position.set(p.x,-p.y,p.z);mc.up.set(-c.up.x,c.up.y,-c.up.z);mc.lookAt(p.x+d.x,-p.y-d.y,p.z+d.z);mc.updateMatrixWorld();
    // Spiegelbild: gespiegelte Szene ueber skalierte Projektion
    const flip=new T.Matrix4().makeScale(1,-1,1);mc.matrixWorld.copy(flip.clone().multiply(c.matrixWorld).multiply(flip));mc.matrixAutoUpdate=false;mc.matrixWorldAutoUpdate=false;mc.matrixWorldInverse.copy(mc.matrixWorld).invert();mc.projectionMatrix.copy(c.projectionMatrix).multiply(flip);mc.projectionMatrix.elements[5]*=1;
    const pr=mc.projectionMatrix.clone();mc.projectionMatrix.copy(c.projectionMatrix);wm.uniforms.c.value.copy(p);const v=[wp.visible,floor.visible];wp.visible=floor.visible=false;r.shadowMap.autoUpdate=true;r.setRenderTarget(rt);r.render(s,mc);r.shadowMap.autoUpdate=false;[wp.visible,floor.visible]=v};
  wm.fragmentShader=wm.fragmentShader.replace('vec2 s=gl_FragCoord.xy/r;','vec2 s=gl_FragCoord.xy/r;s.y=1.-s.y;');
  // Pfeiler
  const pg=new T.BoxGeometry(60,300,60),pm=std({map:cv(256,1024,(g,w,h)=>{g.fillStyle='#86867f';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rnd()<.6?'0,0,0':'255,255,255'},${rnd()*.1})`;g.fillRect(rnd()*w,rnd()*h,3,3)}for(let i=0;i<7;i++){g.fillStyle=i%2?'#15171a':'#c9a21a';g.save();g.beginPath();g.rect(0,620,w,300);g.clip();g.translate(0,620+i*60-60);g.transform(1,-.35,0,1,0,60);g.fillRect(0,0,w,60);g.restore()}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,930,w,94)})});
  const n=Math.floor(len/600),pi=new T.InstancedMesh(pg,pm,n*2),M=new T.Matrix4();for(let i=0;i<n*2;i++){M.makeTranslation(i%2?330:-330,150,Z0+300+Math.floor(i/2)*600);pi.setMatrixAt(i,M)}pi.castShadow=pi.receiveShadow=true;pi.frustumCulled=false;sc.add(pi);
  // Deckentraeger und Rohre
  const bm=new T.InstancedMesh(new T.BoxGeometry(1700,34,46),std({color:0x5c5f60}),n);for(let i=0;i<n;i++){M.makeTranslation(0,284,Z0+300+i*600);bm.setMatrixAt(i,M)}bm.frustumCulled=false;sc.add(bm);
  for(const[x,r,c]of[[-210,7,0x9a3b2a],[-188,4,0x777777],[230,11,0x8b8f92]]){const t=new T.Mesh(new T.CylinderGeometry(r,r,len,10),std({color:c,roughness:.45,metalness:.5}));t.rotation.x=Math.PI/2;t.position.set(x,258,mid);sc.add(t)}
  // Parkmarkierung
  const lm=new T.InstancedMesh(new T.PlaneGeometry(470,9),std({color:0xc9ccc8,roughness:.7}),n*4);let q=0;for(let i=0;i<n*2;i++)for(const s of[-1,1]){M.makeRotationX(-Math.PI/2);M.setPosition(s*600,.3,Z0+300+i*300);lm.setMatrixAt(q++,M)}lm.frustumCulled=false;sc.add(lm);
  // Autos (eigene Form, ohne Marke)
  const sh=p=>{const s=new T.Shape();s.moveTo(...p[0]);for(const a of p.slice(1))a.length==2?s.lineTo(...a):s.quadraticCurveTo(...a);return s};
  const ex=(p,d,b)=>{const g=new T.ExtrudeGeometry(sh(p),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:10});g.translate(0,0,-(d-2*b)/2);return g};
  const body=ex([[-205,38],[-212,62],[-206,84,-190,88],[-105,96],[60,98],[150,90],[204,80,210,60],[208,38],[172,34],[168,72,134,72],[100,72,97,34],[-97,34],[-100,72,-134,72],[-168,72,-172,34]],172,10);
  const cab=ex([[-120,94],[-78,140,-52,143],[20,146],[58,142,98,96]],150,14),roof=ex([[-62,141],[-40,148,-10,149],[18,149,44,142]],128,8);
  const wh=[];for(const x of[-134,134])for(const z of[-76,76]){const g=new T.CylinderGeometry(33,33,22,20);g.rotateX(Math.PI/2);g.translate(x,33,z);wh.push(g.toNonIndexed())}
  const rim=[];for(const x of[-134,134])for(const z of[-88,88]){const g=new T.CylinderGeometry(20,20,3,14);g.rotateX(Math.PI/2);g.translate(x,33,z);rim.push(g.toNonIndexed())}
  const lamp=[],tail=[];for(const z of[-62,62]){let g=new T.BoxGeometry(5,13,34);g.translate(-209,70,z);lamp.push(g.toNonIndexed());g=new T.BoxGeometry(5,12,36);g.translate(210,74,z);tail.push(g.toNonIndexed())}
  const paint=new T.MeshPhysicalMaterial({metalness:.55,roughness:.32,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:4}),glass=new T.MeshPhysicalMaterial({color:0x05080b,roughness:.06,metalness:.2,envMapIntensity:5});
  const spots=[];for(let i=0;i<n*2;i++)for(const s of[-1,1])if((s>0&&(Math.abs(Z0+450+i*300)==150))||rnd()<.62)spots.push([s*610,Z0+450+i*300,s]);
  const cols=[0x1b2430,0x3b0d10,0x8d9298,0x0c0d0f,0x23382f,0x46494d,0x6b1a14,0x10233f];
  const inst=(g,m,c,sh=true)=>{const k=new T.InstancedMesh(g,m,spots.length);spots.forEach(([x,z,s],i)=>{M.makeRotationY(s>0?0:Math.PI);M.setPosition(x,0,z);k.setMatrixAt(i,M);if(c)k.setColorAt(i,new T.Color(cols[i%8]))});k.castShadow=sh;k.receiveShadow=true;k.frustumCulled=false;sc.add(k);return k};
  inst(body,paint,1);inst(roof,paint,1);inst(cab,glass);inst(mergeGeometries(wh),std({color:0x0b0b0c}));inst(mergeGeometries(rim),std({color:0x9aa0a5,metalness:.9,roughness:.3}),0,false);
  const lampM=new T.MeshStandardMaterial({color:0xbfc7cc,roughness:.15,emissive:0xfff0d0,emissiveIntensity:0});inst(mergeGeometries(lamp),lampM,0,false);inst(mergeGeometries(tail),std({color:0x5a0b0b,roughness:.25}),0,false);
  // Lampen
  const tube=new T.BoxGeometry(12,6,150),pool=cv(256,256,(g)=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,256,256)});
  const cone=new T.CylinderGeometry(30,260,285,28,1,true);
  for(let i=0;i<N;i++){const z=-4200+i*LAMP,g=new T.Group();g.position.z=z;
    const a=new T.Mesh(tube,new T.MeshBasicMaterial({color:0xffffff}));a.position.y=266;const h=new T.Mesh(new T.BoxGeometry(30,8,165),std({color:0x333638}));h.position.y=273;
    const p=new T.Mesh(new T.PlaneGeometry(760,760),new T.MeshBasicMaterial({map:pool,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.y=.4;
    const c=new T.Mesh(cone,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{a:{value:0},c:{value:new T.Color}},vertexShader:'varying vec3 n,v;varying float y;void main(){y=position.y/285.+.5;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float a;uniform vec3 c;varying vec3 n,v;varying float y;void main(){float e=pow(abs(dot(n,v)),2.2);gl_FragColor=vec4(c*a*e*y*y*.16,1.);}'}));c.position.y=125;
    g.add(a,h,p,c);sc.add(g);L.push({z,a,p,c,on:1})}
  // Ein Schluessel-Licht mit Schatten + zwei Lampen + Kantenlicht
  const sp=(sh)=>{const s=new T.SpotLight(0xffffff,0,1500,1.12,.8,1.6);s.position.y=262;if(sh){s.castShadow=true;s.shadow.mapSize.set(1536,1536);s.shadow.camera.near=30;s.shadow.camera.far=1300;s.shadow.bias=-.0006;s.shadow.normalBias=1.2}sc.add(s,s.target);return s};
  const near=[sp(true),sp(false),sp(false)],rim1=new T.SpotLight(0xffffff,0,1400,.7,.8,1.4),fill=new T.PointLight(0xffffff,0,900,1.4),head=new T.SpotLight(0xffe9c4,0,2500,.6,.6,1.2);sc.add(rim1,rim1.target,fill,head,head.target);
  // Tuer
  const wall=new T.Mesh(new T.PlaneGeometry(1700,300),std({map:wl}));wall.rotation.y=Math.PI;wall.position.set(0,150,DOOR);wall.receiveShadow=true;sc.add(wall);
  const door=new T.Group();door.position.set(0,0,DOOR);const dm=new T.MeshPhysicalMaterial({color:0x8e1510,roughness:.42,metalness:.3,clearcoat:.4,envMapIntensity:2});
  const bx=(w,h,d,x,y,z,m)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;door.add(b);return b};
  bx(130,226,10,0,113,-3,std({color:0x2a2c2e}));bx(108,212,10,0,106,-8,dm);const bar=bx(84,7,7,0,102,-20,std({color:0xb9bdc0,metalness:.9,roughness:.25}));bx(6,14,12,-36,102,-15,std({color:0x444}));bx(6,14,12,36,102,-15,std({color:0x444}));
  const ex1=new T.Mesh(new T.PlaneGeometry(96,34),new T.MeshBasicMaterial({map:cv(384,136,(g)=>{g.fillStyle='#0a8f45';g.fillRect(0,0,384,136);g.fillStyle='#eafff2';g.font='800 62px Montserrat';g.textAlign='center';g.fillText('AUSGANG',192,90)})}));ex1.material.color.setScalar(1.8);ex1.rotation.y=Math.PI;ex1.position.set(0,250,-14);door.add(ex1);sc.add(door);
  const exl=new T.PointLight(0x2bff88,3600,700,1.5);exl.position.set(0,235,DOOR-22);sc.add(exl);
  const C=new T.Color,cool=new T.Color(0xcfe4f2);
  // lights(z, Pegel(i,lampe)->0..1, {rim:[x,y,z,farbe,staerke], fill:[...], key})
  return {L,door,bar,lampM,spots,exl,light(z,f=()=>1,o={}){
    L.forEach((l,i)=>{l.on=f(i,l);C.copy(cool).multiplyScalar(.02+5*l.on);l.a.material.color.copy(C);l.p.material.color.copy(cool).multiplyScalar(.16*l.on);l.c.material.uniforms.a.value=l.on;l.c.material.uniforms.c.value.copy(cool)});
    const s=[...L].filter(l=>l.on>.02).sort((a,b)=>Math.abs(a.z-z)-Math.abs(b.z-z));near.forEach((k,i)=>{const l=s[i];k.intensity=l?l.on*(o.key??1)*92000:0;k.color.copy(cool);if(l){k.position.z=l.z;k.position.x=0;k.target.position.set(0,0,l.z+(i?0:clampz(z-l.z)))}k.target.updateMatrixWorld()});
    const set=(g,a,m)=>{if(!a){g.intensity=0;return}g.position.set(a[0],a[1],a[2]);g.color.set(a[3]);g.intensity=a[4]*m};set(rim1,o.rim,26000);if(o.rim){rim1.target.position.set(...(o.at||[0,120,z]));rim1.target.updateMatrixWorld()}set(fill,o.fill,9000);
    if(o.head){head.position.set(...o.head[0]);head.target.position.set(...o.head[1]);head.target.updateMatrixWorld();head.intensity=o.head[2]*8000}else head.intensity=0;
  }};
}
const clampz=d=>Math.max(-160,Math.min(160,d));
