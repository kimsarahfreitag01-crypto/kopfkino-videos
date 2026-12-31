// Kulisse Dach bei Silvesternacht: Treppenhaus mit Tuer (z=-450), Schornstein (330,800), Turmuhr (z=1750),
// roter Hebel (z=1640), Stadt ringsum mit ausschaltbaren Fenstern, Feuerwerk (einfrierbar). Farben: Nachtblau, Smaragd-Neon, Gold.
import * as T from 'three';import {rnd} from '/engine.js';
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const std=o=>new T.MeshStandardMaterial({roughness:.75,...o});
const glow=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});
export function dach(S){
  const sc=S.scene;sc.fog=new T.FogExp2(0x0b1430,.00012);sc.environmentIntensity=.16;
  const add=(g,m,x,y,z,p=sc,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
  const box=(w,h,d,x,y,z,m,p,sh)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p||sc,sh);
  const cyl=(r1,r2,h,x,y,z,m,p,n=14)=>add(new T.CylinderGeometry(r1,r2,h,n),m,x,y,z,p||sc);
  const sky=new T.Mesh(new T.SphereGeometry(7500,40,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){float y=max(d.y,0.);vec3 c=mix(vec3(.11,.16,.24),vec3(.022,.045,.12),smoothstep(0.,.16,y));c=mix(c,vec3(.004,.007,.03),smoothstep(.14,.6,y));
    vec3 q=floor(d*240.);c+=vec3(step(.9968,h(q))*(.25+.6*h(q.zxy)))*smoothstep(.04,.2,y);gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sc.add(sky);
  const moon=new T.Mesh(new T.SphereGeometry(130,24,16),new T.MeshBasicMaterial({color:new T.Color(1.7,1.8,2),fog:false}));sc.add(moon);
  // Dachboden aus Kies und Platten
  const gravel=cv(1024,1024,(g,w)=>{g.fillStyle='#565a62';g.fillRect(0,0,w,w);for(let i=0;i<30000;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'220,225,235'},${rnd()*.25})`;g.fillRect(rnd()*w,rnd()*w,2+rnd()*3,2+rnd()*3)}g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=4;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,w);g.moveTo(0,i*256);g.lineTo(w,i*256);g.stroke()}});gravel.repeat.set(3,6);
  box(1300,20,2640,0,-10,600,std({map:gravel,roughness:.6,envMapIntensity:2}),sc,false);
  // Bruestung mit Neonkante
  const stone=std({color:0x3a4252,roughness:.8}),neon=glow(.25,3.2,1.7);
  for(const s of[-1,1]){box(40,90,2640,s*640,45,600,stone);box(50,8,2640,s*640,94,600,std({color:0x7a8496}));box(4,4,2640,s*617,84,600,neon,sc,false)}
  for(const z of[-700,1900]){box(1320,90,40,0,45,z,stone);box(1320,8,50,0,94,z,std({color:0x7a8496}));box(1240,4,4,0,84,z+(z<0?22:-22),neon,sc,false)}
  box(1300,1500,2640,0,-770,600,std({color:0x141a28}),sc,false);
  // Treppenhaus mit Tuer
  const brickT=cv(512,512,(g,w)=>{g.fillStyle='#2b2320';g.fillRect(0,0,w,w);for(let r=0;r<16;r++)for(let i=-1;i<8;i++){g.fillStyle=`hsl(${10+rnd()*10},${38+rnd()*12}%,${24+rnd()*12}%)`;g.fillRect(i*68+(r%2)*34+2,r*32+2,64,28)}});
  const brick=std({map:brickT,roughness:.9});
  box(90,290,190,-105,145,-545,brick);box(90,290,190,105,145,-545,brick);box(120,60,190,0,260,-545,brick);box(300,290,20,0,145,-650,brick);box(320,16,230,0,298,-545,stone);
  box(118,228,6,0,114,-600,glow(1.5,1.05,.6),sc,false);
  const door=new T.Group();door.position.set(-59,0,-452);sc.add(door);const dm=std({color:0x1f5c50,roughness:.4,metalness:.4});box(116,226,8,59,113,0,dm,door);box(14,4,6,98,105,8,std({color:0xd8d8d8,metalness:.9,roughness:.2}),door);
  const open=a=>door.rotation.y=-a;
  cyl(7,7,20,0,244,-445,glow(3,2.2,1.1));
  // Schornstein und Lueftungen
  box(180,220,180,330,110,800,brick);box(200,14,200,330,227,800,stone);cyl(22,24,60,295,262,800,std({color:0x555c66,metalness:.7,roughness:.35}));cyl(22,24,45,370,255,800,std({color:0x555c66,metalness:.7,roughness:.35}));
  const tin=std({color:0x8a94a4,metalness:.75,roughness:.38,envMapIntensity:2});
  for(const[x,z,w,h,d]of[[-430,420,170,110,220],[-440,1100,150,130,180],[470,250,130,90,160],[470,1320,150,100,150]]){box(w,h,d,x,h/2,z,tin);for(let i=0;i<5;i++)box(w+2,4,d*.8,x,22+i*(h-40)/5,z,std({color:0x222831}));cyl(Math.min(w,d)*.3,Math.min(w,d)*.3,14,x,h+7,z,tin)}
  cyl(90,90,170,-430,215,1500,std({color:0x5a3b2a,roughness:.8}));add(new T.ConeGeometry(100,60,20),tin,-430,330,1500);for(const x of[-485,-375])for(const z of[1450,1550])cyl(5,5,130,x,65,z,tin);
  // Lichterketten
  const bulbs=[];const chain=(a,b,n)=>{const m=glow(6,3.6,1.3);bulbs.push(m);const pts=[];for(let i=0;i<=n;i++){const u=i/n,p=new T.Vector3(...a).lerp(new T.Vector3(...b),u);p.y-=55*Math.sin(Math.PI*u);pts.push(p);add(new T.SphereGeometry(4.2,8,6),m,p.x,p.y,p.z,sc,false)}sc.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x0a0a0a})))};
  const zs=[-100,450,1000,1550];for(const z of zs)for(const x of[-600,600])cyl(4,5,330,x,165,z,std({color:0x22262e,metalness:.6}));
  for(let i=0;i<zs.length-1;i++){chain([-600,330,zs[i]],[600,330,zs[i+1]],34)}chain([600,325,-100],[-600,325,-100],34);
  // Stadt: Hochhaeuser mit Fenstern in 8 Gruppen
  const winT=seed=>cv(256,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=26)for(let x=8;x<w;x+=30)if(rnd()<.42){g.fillStyle=['#ffc873','#ffe2b0','#9fd2ff','#ffb257'][(rnd()*4)|0];g.globalAlpha=.45+rnd()*.55;g.fillRect(x,y,17,15);g.globalAlpha=1}});
  const groups=[...Array(8)].map((_,i)=>std({color:0x121a2c,roughness:.7,emissive:0xffffff,emissiveMap:winT(i),emissiveIntensity:1.5}));
  const roofM=std({color:0x0e1322});
  const tower=(x,z,w,top,g)=>{const h=top+1600;box(w,h,w,x,top-h/2,z,groups[g],sc,false);box(w*1.02,10,w*1.02,x,top+5,z,roofM,sc,false)};
  let k=0;for(let z=-2600;z<5200;z+=430)for(const s of[-1,1])for(let r=0;r<3;r++){const x=s*(1150+r*620+rnd()*180);tower(x,z+rnd()*200,260+rnd()*150,-250+rnd()*(500+r*260),(k++*3)%8)}
  for(let x=-700;x<=700;x+=350){tower(x+rnd()*90,2900+rnd()*700,250+rnd()*80,-150+rnd()*330,(k++*3)%8);tower(x+rnd()*90,-1800-rnd()*600,250+rnd()*80,-150+rnd()*500,(k++*3)%8)}
  for(let x=-1600;x<=1600;x+=380)tower(x,5200+rnd()*500,300,100+rnd()*700,(k++*3)%8);
  // lights: n = Zahl der ausgeschalteten Gruppen (0..8), chains = Zahl der ausgeschalteten Ketten
  const city=(n,c=0)=>{groups.forEach((m,i)=>m.emissiveIntensity=i<n?0:1.5);bulbs.forEach((m,i)=>i<c?m.color.setRGB(.05,.04,.03):m.color.setRGB(6,3.6,1.3))};
  // Turmuhr
  const steel=std({color:0x1b2030,metalness:.7,roughness:.35});for(const x of[-150,150]){box(22,520,22,x,260,1770,steel);box(12,400,12,x*.6,190,1780,steel).rotation.z=x<0?-.35:.35}
  const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),face=new T.CanvasTexture(c);face.colorSpace=T.SRGBColorSpace;face.anisotropy=8;
  const d=document.createElement('canvas');d.width=640;d.height=160;const h=d.getContext('2d'),dig=new T.CanvasTexture(d);dig.colorSpace=T.SRGBColorSpace;
  let last=-1;const time=rem=>{const r=Math.ceil(rem-1e-6);if(r===last)return;last=r;const sec=86400-r,H=Math.floor(sec/3600)%24,M=Math.floor(sec/60)%60,Sx=sec%60;
    g.clearRect(0,0,1024,1024);g.fillStyle='#f6e7bd';g.beginPath();g.arc(512,512,500,0,7);g.fill();g.lineWidth=34;g.strokeStyle='#8a641c';g.stroke();g.fillStyle='#151515';g.textAlign='center';g.textBaseline='middle';g.font='800 100px Montserrat';
    for(let i=1;i<=12;i++){const a=i/12*Math.PI*2;g.fillText(i,512+Math.sin(a)*385,512-Math.cos(a)*385)}
    const hand=(a,len,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(512,512);g.lineTo(512+Math.sin(a)*len,512-Math.cos(a)*len);g.stroke()};
    hand((H%12+M/60)/12*6.283,230,44,'#151515');hand((M+Sx/60)/60*6.283,330,30,'#151515');hand(Sx/60*6.283,400,14,'#c4161c');g.fillStyle='#c4161c';g.beginPath();g.arc(512,512,32,0,7);g.fill();face.needsUpdate=true;
    h.fillStyle='#10060a';h.fillRect(0,0,640,160);h.strokeStyle='#c99a35';h.lineWidth=10;h.strokeRect(5,5,630,150);h.fillStyle='#ff4436';h.textAlign='center';h.textBaseline='middle';h.font='800 112px Montserrat';h.fillText([H,M,Sx].map(v=>String(v).padStart(2,'0')).join(':'),320,86);dig.needsUpdate=true};
  time(60);
  const fm=new T.MeshBasicMaterial({map:face,transparent:true,color:new T.Color(1.15,1.1,1)});const f=add(new T.CircleGeometry(165,64),fm,0,450,1735,sc,false);f.rotation.y=Math.PI;
  const ring=add(new T.TorusGeometry(172,14,14,64),std({color:0xc99a35,metalness:.9,roughness:.25,envMapIntensity:3}),0,450,1738,sc,false);box(330,330,20,0,450,1765,steel,sc,false).rotation.z=Math.PI/4;
  const dp=add(new T.PlaneGeometry(260,65),new T.MeshBasicMaterial({map:dig,color:new T.Color(1.5,1.5,1.5)}),0,238,1734,sc,false);dp.rotation.y=Math.PI;
  // Hebel
  box(46,86,40,0,43,1645,std({color:0x2b303c,metalness:.6,roughness:.4}));box(56,8,50,0,90,1645,std({color:0xc99a35,metalness:.9,roughness:.3}));
  const lever=new T.Group();lever.position.set(0,92,1645);sc.add(lever);const red=std({color:0xd3121a,roughness:.3,metalness:.3,emissive:0x7a0508});cyl(3.5,3.5,48,0,24,0,std({color:0xcfd4da,metalness:.95,roughness:.2}),lever);add(new T.SphereGeometry(9,18,14),red,0,50,0,lever);
  // v=0: oben (Richtung Spielerin), v=1: umgelegt
  const pull=v=>lever.rotation.x=-.55+v*1.6;pull(0);
  const lampL=new T.PointLight(0xff2a20,500,260,1.5);lampL.position.set(0,150,1610);sc.add(lampL);
  const clockL=new T.PointLight(0xffcf70,9000,900,1.3);clockL.position.set(0,440,1600);sc.add(clockL);
  // Feuerwerk (t kann angehalten werden)
  const dot=cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.35,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
  const mk=(N,col,size)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));const m=new T.PointsMaterial({map:dot,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,color:new T.Color(...col)}),p=new T.Points(geo,m);p.frustumCulled=false;sc.add(p);return{geo,m,p}};
  const COL=[[9,3,1],[1,8,5],[9,1.5,5],[2,3.5,10],[9,7,1.5],[6,2,10]];
  const bursts=[...Array(34)].map((_,i)=>{const N=260,dirs=[];for(let j=0;j<N;j++)dirs.push(new T.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(j%3?1:.5+rnd()*.35));
    const back=i%5==4;return{x:(rnd()*2-1)*(back?900:1100),y:back?520+rnd()*500:430+rnd()*700,z:back?-1900-rnd()*600:(i%3==2?3000:2500)+rnd()*900,off:i*.37,col:COL[i%6],N,dirs,...mk(N,COL[i%6],30)}});
  const near=mk(300,[10,6,2],15),trail=mk(60,[10,7,3],14),nd=[...Array(300)].map(()=>new T.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(.4+rnd()*.6));
  const fireworks=(t,amt=1)=>{bursts.forEach((b,i)=>{const P=3.1,v=(((t-b.off)%P)+P)%P;b.p.visible=v<1.9&&(i%34)/34<amt;if(!b.p.visible)return;const a=b.geo.attributes.position,r=330*(1-Math.exp(-v*3));b.dirs.forEach((d,j)=>a.setXYZ(j,b.x+d.x*r,b.y+d.y*r-50*v*v,b.z+d.z*r));a.needsUpdate=true;b.m.color.setRGB(...b.col).multiplyScalar(Math.max(.05,1-v/1.9));b.m.size=34*(1-.4*v/1.9)})};
  // Querschlaeger: fliegt von a nach b (0..0.45 s) und platzt dort
  const rocket=(v,a,b)=>{near.p.visible=v>.45&&v<1.5;trail.p.visible=v>0&&v<.55;
    if(trail.p.visible){const q=trail.geo.attributes.position;for(let j=0;j<60;j++){const u=Math.max(0,Math.min(1,v/.45-j*.008));q.setXYZ(j,a[0]+(b[0]-a[0])*u+nd[j].x*j*.12,a[1]+(b[1]-a[1])*u+nd[j].y*j*.12,a[2]+(b[2]-a[2])*u)}q.needsUpdate=true}
    if(near.p.visible){const w=v-.45,q=near.geo.attributes.position,r=170*(1-Math.exp(-w*4));nd.forEach((d,j)=>q.setXYZ(j,b[0]+d.x*r,b[1]+d.y*r-90*w*w,b[2]+d.z*r));q.needsUpdate=true;near.m.color.setRGB(10,6,2).multiplyScalar(Math.max(0,1-w/1.05))}};
  // Licht
  const hemi=new T.HemisphereLight(0x8fb0ff,0x2c4a44,.8);sc.add(hemi);
  const key=new T.DirectionalLight(0xcfdcff,1.1);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-350,right:350,top:350,bottom:-350,near:50,far:1400});key.shadow.bias=-.0005;key.shadow.normalBias=1.5;sc.add(key,key.target);
  const rim=new T.SpotLight(0xffffff,0,1600,.75,.8,1.4),fill=new T.PointLight(0xffffff,0,900,1.4);sc.add(rim,rim.target,fill);
  return {open,city,time,pull,fireworks,rocket,clockL,
    tick(){sky.position.copy(S.cam.position);moon.position.set(S.cam.position.x+1600,S.cam.position.y+1500,S.cam.position.z+5200)},
    light(o={}){const l=o.level??1,x=o.x??0,z=o.z??0,y=o.y??0;hemi.intensity=.8*l;key.intensity=1.1*(o.key??l);key.position.set(x+(o.kx??140),y+520,z+(o.kz??260));key.target.position.set(x,y+60,z);key.target.updateMatrixWorld();
      const set=(g,a,m)=>{if(!a){g.intensity=0;return}g.position.set(a[0],a[1],a[2]);g.color.set(a[3]);g.intensity=a[4]*m};set(rim,o.rim,26000);if(o.rim){rim.target.position.set(...(o.at||[x,120,z]));rim.target.updateMatrixWorld()}set(fill,o.fill,9000)}};
}
