// Kulisse Suedsee bei Nacht: Strandbar (z=0), Strandweg (z 400..3600), Flugfeld (z 4000..6500), Ankunftssteg (z=8600),
// Meer mit leuchtender Datumsgrenze (x=5000), Cockpit (x=-5000). Farben: violette Nacht, Bernstein, Tuerkis.
import * as T from 'three';import {rnd} from '/engine.js';
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
export const canvasTex=cv;
const std=o=>new T.MeshStandardMaterial({roughness:.75,...o});
const glow=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});
export function samoa(S){
  const sc=S.scene;sc.fog=new T.FogExp2(0x3a2350,.00016);sc.environmentIntensity=.18;
  const add=(g,m,x,y,z,p=sc,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
  const box=(w,h,d,x,y,z,m,p,sh)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p||sc,sh);
  const cyl=(r1,r2,h,x,y,z,m,p,n=12)=>add(new T.CylinderGeometry(r1,r2,h,n),m,x,y,z,p||sc);
  // Himmel mit Sternen
  const sky=new T.Mesh(new T.SphereGeometry(6000,40,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){float y=max(d.y,0.);vec3 c=mix(vec3(.62,.2,.16),vec3(.13,.055,.22),smoothstep(0.,.13,y));c=mix(c,vec3(.008,.012,.055),smoothstep(.12,.6,y));
    vec3 q=floor(d*230.);c+=vec3(step(.9965,h(q))*(.3+h(q.zxy)))*smoothstep(.03,.2,y);gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sc.add(sky);
  const moon=new T.Mesh(new T.SphereGeometry(150,24,16),new T.MeshBasicMaterial({color:new T.Color(2.2,2.1,1.9),fog:false}));sc.add(moon);
  // Meer und Sand
  const wave=cv(512,512,(g,w)=>{g.fillStyle='#808080';g.fillRect(0,0,w,w);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*.35})`;g.beginPath();g.ellipse(rnd()*w,rnd()*w,6+rnd()*18,1+rnd()*2,0,0,7);g.fill()}});
  wave.colorSpace=T.NoColorSpace;wave.repeat.set(60,60);
  const sea=add(new T.PlaneGeometry(30000,30000),std({color:0x10305a,roughness:.18,metalness:.35,bumpMap:wave,bumpScale:6,envMapIntensity:2}),0,-14,3000,sc,false);sea.rotation.x=-Math.PI/2;
  const grain=cv(512,512,(g,w)=>{g.fillStyle='#c79a68';g.fillRect(0,0,w,w);for(let i=0;i<16000;i++){g.fillStyle=`rgba(${rnd()<.5?'60,30,10':'255,235,200'},${rnd()*.3})`;g.fillRect(rnd()*w,rnd()*w,2+rnd()*2,2)}});grain.repeat.set(8,40);
  box(1500,12,7200,0,-6,2900,std({map:grain,roughness:.95}),sc,false);
  // Palmen
  const trunk=std({color:0x5a3a24,roughness:.95}),leaf=std({color:0x1f6b45,roughness:.7,side:T.DoubleSide,emissive:0x04150e});
  const leafGeo=(()=>{const g=new T.PlaneGeometry(190,46,12,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+95,u=x/190;p.setXYZ(i,x,55*Math.sin(u*2.2)-70*u*u,p.getY(i)*Math.sin(Math.PI*(u*.9+.05))*(i%2?1:.75))}g.computeVertexNormals();return g})();
  const palm=(x,z,h,lean)=>{const g=new T.Group();g.position.set(x,0,z);sc.add(g);let px=0;for(let i=0;i<9;i++){const u=i/9;px=lean*u*u*h*.3;cyl(11-u*4,13-u*4,h/9+4,px,h*(u+.055),0,trunk,g,9).rotation.z=-lean*u*.55}
    const tx=lean*h*.3;for(let i=0;i<9;i++){const l=add(leafGeo,leaf,tx,h,0,g);l.rotation.y=i*.7+rnd()*.3;l.rotation.z=.15+rnd()*.3}for(let i=0;i<3;i++)add(new T.SphereGeometry(11,10,8),trunk,tx+Math.cos(i*2.1)*14,h-12,Math.sin(i*2.1)*14,g)};
  palm(-270,-240,400,-.5);palm(300,-200,380,.6);palm(-340,200,340,-.3);
  for(let z=520;z<3700;z+=260)for(const s of[-1,1])palm(s*(290+rnd()*150),z+rnd()*100,310+rnd()*130,s*(.2+rnd()*.5));
  // Fackeln
  const wood=std({color:0x6b4226}),flames=[];const torch=(x,z)=>{cyl(3,4,150,x,75,z,wood);const f=add(new T.SphereGeometry(8,10,8),glow(6,2.4,.5),x,162,z,sc,false);f.scale.y=1.8;flames.push(f)};
  for(let z=450;z<3700;z+=240){torch(-165,z);torch(165,z+120)}torch(-210,-60);torch(215,-90);
  // Strandbar
  const plank=cv(512,512,(g,w)=>{for(let i=0;i<8;i++){g.fillStyle=`hsl(24,48%,${24+rnd()*9}%)`;g.fillRect(i*64,0,62,w);for(let j=0;j<40;j++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(i*64+rnd()*60,rnd()*w,1,30+rnd()*60)}}});plank.repeat.set(3,3);
  box(760,8,620,0,-2,-20,std({map:plank,roughness:.45}),sc,false);
  box(520,100,55,0,50,-185,std({map:plank,roughness:.5}));box(540,7,75,0,104,-185,std({color:0xb5793f,roughness:.3}));
  box(540,330,12,0,165,-292,std({map:plank,color:0xc08a70,roughness:.8}));
  const BC=[0x2bd9c6,0xffa022,0xe0436b,0x8be04a,0x4a7dff];for(const y of[118,166])for(const s of[-1,1]){box(150,5,30,s*180,y,-272,wood);for(let i=0;i<7;i++){const c=BC[(i*3+y)%5],m=std({color:c,roughness:.15,metalness:.2,emissive:c,emissiveIntensity:.18});const x=s*180-63+i*21;cyl(6,6,26,x,y+16,-272,m);cyl(2.2,2.6,11,x,y+34,-272,m)}}
  for(const x of[-265,265])cyl(10,12,330,x,165,-190,wood);
  const straw=std({color:0x9a7a3c,roughness:1});for(let x=-290;x<=290;x+=13){const s=box(10,44+rnd()*30,5,x,322-rnd()*8,-185+rnd()*6,straw);s.rotation.z=(rnd()-.5)*.25}box(600,22,190,0,344,-240,straw);
  for(let i=0;i<=26;i++){const x=-260+i*20,y=290-30*Math.sin(Math.PI*(i%13)/13);add(new T.SphereGeometry(3.4,8,6),glow(5,3,1),x,y,-150,sc,false)}
  // Abreisskalender: 29 liegt obenauf, darunter 30, darunter 31
  const page=(d,w,col)=>cv(512,600,(g)=>{g.fillStyle='#fdf6e8';g.fillRect(0,0,512,600);g.fillStyle=col;g.fillRect(0,0,512,140);g.textAlign='center';g.fillStyle='#fff';g.font='800 56px Montserrat';g.fillText('DEZEMBER 2011',256,92);g.fillStyle='#1c1430';g.font='800 300px Montserrat';g.fillText(d,256,440);g.font='700 58px Montserrat';g.fillText(w,256,545)});
  const cal=new T.Group();cal.position.set(0,232,-270);sc.add(cal);box(100,118,6,0,0,-4,wood,cal);
  const sheet=(tex,z)=>{const g=new T.PlaneGeometry(92,108);g.translate(0,-54,0);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,color:0xd8d0d0}));m.position.set(0,54,z);cal.add(m);return m};
  const p31=sheet(page('31','SAMSTAG','#c9362f'),0),p30=sheet(page('30','FREITAG','#1f8f86'),.6),p29=sheet(page('29','DONNERSTAG','#1f8f86'),1.2);
  // t<0: heute ist der 29.; danach reisst 29 ab, dann fliegt 30 davon
  const flip=t=>{const f=(m,t0,dir,z)=>{const v=t<0?0:Math.max(0,t-t0);m.position.set(dir*v*v*150,54-v*v*260,z+v*90);m.rotation.set(-v*2.5,v*dir*2,v*dir*3);m.visible=v<.75};f(p29,.12,-1,1.2);f(p30,.5,1,.6)};
  // Liegen am Strandweg (fliegen weg)
  const cloth=[0x2bd9c6,0xffa022,0xe0436b,0xf2e6c8],loungers=[];const lz=[[-25,2200],[40,2310],[-48,2420],[18,2530],[-12,2640]];
  lz.forEach(([x,z],i)=>{const g=new T.Group(),m=std({color:cloth[i%4]});box(58,7,120,0,32,0,m,g);const b=box(58,7,60,0,54,-72,m,g);b.rotation.x=.75;for(const a of[-24,24])for(const c of[-50,50])box(6,32,6,a,16,c,wood,g);g.position.set(x,0,z);sc.add(g);loungers.push({g,x,z,s:i%2?1:-1,hit:null})});
  // Flugfeld
  box(420,4,2600,0,1,5200,std({color:0x23232b,roughness:.6}),sc,false);for(let z=4000;z<6400;z+=170)box(9,1,80,0,3.6,z,std({color:0xe8e4d8,emissive:0x333333}),sc,false);
  const lamps=[];for(let i=0;i<14;i++){const z=4100+i*170;const ms=glow(.1,.1,.1);for(const s of[-1,1]){cyl(3,4,22,s*215,11,z,wood);add(new T.SphereGeometry(14,12,10),ms,s*215,30,z,sc,false)}lamps.push(ms)}
  const runway=(n,c=[2,10,8])=>lamps.forEach((m,i)=>i<n?m.color.setRGB(...c):m.color.setRGB(.08,.08,.1));
  // Propellerflugzeug, Nase nach +z
  const plane=()=>{const g=new T.Group(),white=std({color:0xf4efe4,roughness:.3,metalness:.3,envMapIntensity:2}),red=std({color:0xff6a3d,roughness:.35,metalness:.2}),glass=std({color:0x0b1a2c,roughness:.08,metalness:.8,emissive:0xffb060,emissiveIntensity:.35});
    const body=add(new T.CapsuleGeometry(68,330,8,24),white,0,150,0,g);body.rotation.x=Math.PI/2;const stripe=add(new T.CylinderGeometry(69,69,300,24,1,true,0,Math.PI*2),red,0,150,0,g);stripe.rotation.x=Math.PI/2;stripe.scale.set(1.005,1,.28);stripe.position.y=128;
    box(760,11,105,0,225,20,white,g);box(70,13,107,-345,225,20,red,g);box(70,13,107,345,225,20,red,g);for(const s of[-1,1]){const st=box(8,135,14,s*150,168,20,white,g);st.rotation.z=-s*.9}
    box(270,8,70,0,160,-215,white,g);const fin=box(9,140,80,0,250,-215,red,g);fin.rotation.x=-.25;
    for(const s of[-1,1])for(let i=0;i<4;i++)box(4,30,34,s*67,176,90-i*55,glass,g);const ws=box(100,38,8,0,192,192,glass,g);ws.rotation.x=-.5;
    box(5,112,58,-68.5,134,-122,std({color:0x1f8f86,roughness:.4}),g);box(5,7,10,-72,135,-100,white,g);
    for(const s of[-1,1]){const st=box(7,90,7,s*55,62,70,white,g);st.rotation.z=s*.35;const w=cyl(27,27,18,s*74,27,70,std({color:0x111114}),g,20);w.rotation.z=Math.PI/2}
    const prop=new T.Group();prop.position.set(0,150,238);g.add(prop);add(new T.ConeGeometry(22,44,20),red,0,0,8,prop).rotation.x=Math.PI/2;for(let i=0;i<3;i++){const h=new T.Group();h.rotation.z=i*2.094;prop.add(h);box(15,112,4,0,62,0,std({color:0x202028,metalness:.6,roughness:.3}),h)}
    const disc=add(new T.CircleGeometry(122,32),new T.MeshBasicMaterial({color:0x9fb8d8,transparent:true,opacity:0,depthWrite:false}),0,0,-2,prop,false);
    sc.add(g);return {g,spin(a,blur){prop.rotation.z=a;disc.material.opacity=.13*blur}}};
  const P=plane();P.g.position.set(0,0,5000);const P2=plane();P2.g.position.set(5000,600,3000);
  // Datumsgrenze auf dem Meer
  const lineM=glow(1,6,5);for(let x=2600;x<7400;x+=150)box(95,8,22,x,0,3000,lineM,sc,false);
  const word=(t,w,h,fs,col)=>cv(w,h,g=>{g.fillStyle=col;g.font=`800 ${fs}px Montserrat`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)});
  for(const[t,z]of[['GESTERN',3330],['HEUTE',2650]]){const m=add(new T.PlaneGeometry(620,150),new T.MeshBasicMaterial({map:word(t,1024,248,170,'#ffd27a'),transparent:true,color:new T.Color(2.5,2.2,1.6),fog:false}),5000,2,z,sc,false);m.rotation.set(-Math.PI/2,0,Math.PI)}
  // Ankunftssteg mit Anzeigetafel und Bergen
  box(760,14,700,0,0,8600,std({map:plank,roughness:.4}),sc,false);
  const boardT=(a,b,c)=>cv(640,300,g=>{g.fillStyle='#120c24';g.fillRect(0,0,640,300);g.strokeStyle='#2bd9c6';g.lineWidth=12;g.strokeRect(8,8,624,284);g.textAlign='center';g.fillStyle='#2bd9c6';g.font='800 52px Montserrat';g.fillText(a,320,78);g.fillStyle='#fff';g.font='800 64px Montserrat';g.fillText(b,320,162);g.fillStyle='#ffc04a';g.font='800 80px Montserrat';g.fillText(c,320,258)});
  const bm=new T.MeshBasicMaterial({map:boardT('PAGO PAGO','DO 29. DEZ','23:59')});add(new T.PlaneGeometry(150,70),bm,0,252,8380,sc,false);for(const x of[-84,84])cyl(5,5,290,x,145,8378,wood);
  const later=boardT('PAGO PAGO','FR 30. DEZ','00:00'),before=bm.map;const board=v=>{bm.map=v?later:before};
  for(const[x,z]of[[-300,8300],[320,8350],[-420,8700],[430,8750]])palm(x,z,380+rnd()*80,x<0?-.4:.4);
  for(const x of[-250,250])for(const z of[8420,8800])torch(x,z);
  const mount=std({color:0x14402f,roughness:1});for(const[x,z,r,h]of[[-1500,11200,1100,1000],[300,11800,1400,1350],[1900,11000,900,850]])add(new T.SphereGeometry(r,28,14,0,7,0,Math.PI/2),mount,x,-30,z,sc,false).scale.y=h/r*.6;
  // Feuerwerk
  const dot=cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.35,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
  const bursts=[[-130,520,7850,0,[9,3,1]],[170,640,7750,.3,[1,8,7]],[10,760,7700,.75,[9,1.5,4]],[-210,420,7900,1.15,[2,3,10]],[190,430,7950,1.6,[9,7,1.5]],[-30,560,7800,2.05,[3,9,2]],[140,740,7650,2.5,[9,3,1]],[-160,690,7750,3,[1,8,7]]].map(([x,y,z,t0,col])=>{
    const N=240,dirs=[],geo=new T.BufferGeometry();for(let i=0;i<N;i++){const v=new T.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(i%3?1:.55+rnd()*.3);dirs.push(v)}geo.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));
    const m=new T.PointsMaterial({map:dot,size:22,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,color:new T.Color(...col)}),p=new T.Points(geo,m);p.frustumCulled=false;sc.add(p);return{x,y,z,t0,dirs,p,m,col}});
  const fireworks=t=>{for(const b of bursts){let v=t-b.t0;if(v>2.6)v=(v-2.6)%1.7;b.p.visible=t>=0&&t-b.t0>=0&&v<1.7;if(!b.p.visible)continue;const a=b.p.geometry.attributes.position,r=290*(1-Math.exp(-v*3.2));b.dirs.forEach((d,i)=>a.setXYZ(i,b.x+d.x*r,b.y+d.y*r-55*v*v,b.z+d.z*r));a.needsUpdate=true;b.m.color.setRGB(...b.col).multiplyScalar(Math.max(0,1-v/1.7));b.m.size=24*(1-.4*v/1.7)}};
  // Cockpit: zwei Sitze, Instrumente, Fensterstreben
  const CX=-5000,dark=std({color:0x2a2630,roughness:.6,metalness:.3});
  for(const x of[-42,42]){box(46,56,10,CX+x,76,-26,std({color:0x6a3424,roughness:.55}));box(52,10,50,CX+x,46,0,dark)}
  box(240,200,8,CX,100,-85,std({color:0x3a3440,roughness:.8}));for(const x of[-68,0,68]){box(60,66,3,CX+x,132,-79,glow(.025,.04,.15),sc,false);box(66,4,5,CX+x,97,-77,dark);box(66,4,5,CX+x,167,-77,dark);for(let i=0;i<11;i++)box(1,1,1,CX+x-28+rnd()*56,101+rnd()*62,-76,glow(3,3,3.4),sc,false)}
  box(230,20,26,CX,58,68,dark);const LED=[[1,5,4],[6,3,.8],[6,1,1]];for(let i=0;i<34;i++)box(2.6,2.6,1,CX-100+i*6,62+(i%3)*4,81.5,glow(...LED[(i*7)%3]),sc,false);
  for(const x of[-112,112])box(12,230,14,CX+x,115,-60,dark);box(250,14,40,CX,222,-60,dark);for(const x of[-34,34])box(6,150,8,CX+x,132,-76,dark);
  // Licht
  const hemi=new T.HemisphereLight(0x9a8cff,0x8a4a2a,.85);sc.add(hemi);
  const key=new T.DirectionalLight(0xffc79a,1.25);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-350,right:350,top:350,bottom:-350,near:50,far:1400});key.shadow.bias=-.0005;key.shadow.normalBias=1.5;sc.add(key,key.target);
  const rim=new T.SpotLight(0xffffff,0,1600,.75,.8,1.4),fill=new T.PointLight(0xffffff,0,900,1.4);sc.add(rim,rim.target,fill);
  return {flip,loungers,runway,plane:P,flyer:P2,board,fireworks,
    tick(t){sky.position.copy(S.cam.position);moon.position.set(S.cam.position.x-900,S.cam.position.y+950,S.cam.position.z-5200);wave.offset.set(t*.004,t*.007);flames.forEach((f,i)=>f.scale.set(1+.12*Math.sin(t*17+i),1.7+.35*Math.sin(t*23+i*3),1))},
    // light({x,z,y, rim:[x,y,z,farbe,staerke], at, fill, level, kz})
    light(o={}){const l=o.level??1,x=o.x??0,z=o.z??0,y=o.y??0;hemi.intensity=.85*l;key.intensity=1.25*(o.key??l);key.position.set(x+(o.kx??140),y+520,z+(o.kz??260));key.target.position.set(x,y+60,z);key.target.updateMatrixWorld();
      const set=(g,a,m)=>{if(!a){g.intensity=0;return}g.position.set(a[0],a[1],a[2]);g.color.set(a[3]);g.intensity=a[4]*m};set(rim,o.rim,26000);if(o.rim){rim.target.position.set(...(o.at||[x,120,z]));rim.target.updateMatrixWorld()}set(fill,o.fill,9000)}};
}
