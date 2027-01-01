// Kulisse Waschsalon bei Nacht: Maschinenreihe an der Rueckwand (z=-262), Seitenwaende x=+-360, Fenster mit Neon,
// rote Heldenmaschine (bewegt sich, Tuer, Display), Sockenregen, Schaum. Farben: Pink, Mint, Zitronengelb.
import * as T from 'three';import {rnd} from '/engine.js';
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const std=o=>new T.MeshStandardMaterial({roughness:.6,...o});
const glow=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});
export function sockGeo(){const s=new T.Shape();s.moveTo(0,5);s.lineTo(22,5);s.quadraticCurveTo(31,5,31,-3);s.lineTo(31,-14);s.quadraticCurveTo(26,-19,21,-14);s.lineTo(21,-6);s.lineTo(0,-6);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:2,bevelEnabled:true,bevelSize:1.2,bevelThickness:1.2,bevelSegments:3});g.translate(0,0,-1);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/32,(p.getY(i)+20)/26);return g}
export const sockTex=()=>cv(256,208,(g,w,h)=>{g.fillStyle='#ffcf1f';g.fillRect(0,0,w,h);g.fillStyle='#1f5fd6';for(let x=24;x<180;x+=34)g.fillRect(x,0,14,h);g.fillStyle='#e8352c';g.fillRect(0,0,16,h);g.fillRect(196,120,60,88)});
export function waschsalon(S){
  const sc=S.scene;sc.background=new T.Color(0x0a0610);sc.environmentIntensity=.22;
  const add=(g,m,x,y,z,p=sc,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
  const box=(w,h,d,x,y,z,m,p,sh)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p||sc,sh);
  const cyl=(r1,r2,h,x,y,z,m,p,n=20)=>add(new T.CylinderGeometry(r1,r2,h,n),m,x,y,z,p||sc);
  const tiles=cv(512,512,(g,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#e9e2d4':'#3aa892';g.fillRect(i*128,j*128,128,128)}for(let i=0;i<9000;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.12})`;g.fillRect(rnd()*w,rnd()*w,2,2)}});tiles.repeat.set(3,6);
  const fl=add(new T.PlaneGeometry(720,1260),std({map:tiles,roughness:.3}),0,0,300,sc,false);fl.rotation.x=-Math.PI/2;
  const wallT=cv(512,512,(g,w)=>{g.fillStyle='#c65f86';g.fillRect(0,0,w,w);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=5;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke();for(let j=0;j<8;j++){g.beginPath();g.moveTo(j*64+(i%2)*32,i*64);g.lineTo(j*64+(i%2)*32,i*64+64);g.stroke()}}});wallT.repeat.set(3,1.4);
  const wm=std({map:wallT,roughness:.5});
  const back=add(new T.PlaneGeometry(720,340),wm,0,170,-312,sc,false);
  for(const s of[-1,1]){const w=add(new T.PlaneGeometry(1260,340),wm,s*360,170,300,sc,false);w.rotation.y=-s*Math.PI/2}
  const front=add(new T.PlaneGeometry(720,340),wm,0,170,930,sc,false);front.rotation.y=Math.PI;
  const ce=add(new T.PlaneGeometry(720,1260),std({color:0x3b2a44,roughness:.9}),0,340,300,sc,false);ce.rotation.x=Math.PI/2;
  // Neonschild und Leisten
  const sign=cv(1024,256,(g)=>{g.font='800 130px Montserrat';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#3ff';g.shadowBlur=30;g.fillStyle='#d8ffff';g.fillText('WASCHSALON',512,128)});
  add(new T.PlaneGeometry(420,105),new T.MeshBasicMaterial({map:sign,transparent:true,color:new T.Color(2,2.6,2.6)}),0,262,-309,sc,false);
  for(const s of[-1,1]){box(4,6,1230,s*355,232,300,glow(3.6,.7,1.9),sc,false);box(4,4,1230,s*355,7,300,glow(.3,2.4,2.0),sc,false)}
  // Deckenroehren
  const tubes=[];for(let z=-120;z<=840;z+=240){const m=glow(3,2.8,2.5);tubes.push(m);box(200,6,22,0,336,z,m,sc,false)}
  // Nachtfenster seitlich oben
  const night=cv(512,256,(g,w,h)=>{g.fillStyle='#0b1030';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.fillStyle=['#ffd27a','#7ad7ff','#ff7ab8'][i%3];g.globalAlpha=.4+rnd()*.5;g.fillRect(rnd()*w,60+rnd()*190,8+rnd()*10,8+rnd()*8)}g.globalAlpha=1;g.fillStyle='#ddd';g.fillRect(w/2-4,0,8,h)});
  for(const s of[-1,1])for(const z of[150,520]){const p=add(new T.PlaneGeometry(240,90),new T.MeshBasicMaterial({map:night}),s*357,275,z,sc,false);p.rotation.y=-s*Math.PI/2}
  // Maschinen
  const drumT=seed=>cv(256,256,(g)=>{g.fillStyle='#39414d';g.fillRect(0,0,256,256);for(let i=0;i<60;i++){g.fillStyle='#12151b';g.beginPath();g.arc(rnd()*256,rnd()*256,5,0,7);g.fill()}const c=['#ff6f91','#ffd23f','#4fd1c5','#f4f1ea','#6c8cff'];for(let i=0;i<9;i++){g.fillStyle=c[(i+seed)%5];g.beginPath();g.ellipse(50+rnd()*150,140+rnd()*80,34,18,rnd()*6,0,7);g.fill()}});
  const DT=[0,1,2,3,4].map(drumT);const chrome=std({color:0xd9dde2,metalness:.95,roughness:.18});
  const glassM=new T.MeshPhysicalMaterial({color:0x9fd8ff,transparent:true,opacity:.14,roughness:.04,metalness:.1,envMapIntensity:4,depthWrite:false});
  const washer=(col,i)=>{const g=new T.Group(),m=std({color:col,roughness:.28,metalness:.25,envMapIntensity:2});box(86,104,70,0,57,0,m,g);box(86,20,72,0,119,0,std({color:0x22262e,roughness:.35}),g);
    for(const x of[-34,34])for(const z of[-27,27])cyl(4,5,7,x,3,z,chrome,g,10);
    const drum=add(new T.CircleGeometry(27,40),new T.MeshBasicMaterial({map:DT[i%5],color:0x999999}),0,55,35.5,g,false);
    const door=new T.Group();door.position.set(-34,55,40);g.add(door);add(new T.TorusGeometry(30,5,14,48),chrome,34,0,0,door);add(new T.CircleGeometry(27,40),glassM,34,0,1,door,false);box(5,14,6,66,0,3,chrome,door);
    for(const x of[20,31])add(new T.SphereGeometry(3.2,10,8),x>25?glow(3,1,.4):glow(.5,3,1.4),x,119,37,g,false);
    sc.add(g);return {g,drum,door,m}};
  const row=[];let k=0;for(const x of[-270,-180,-90,90,180,270]){const w=washer(0xe8eef0,k++);w.g.position.set(x,0,-262);row.push(w)}
  for(const s of[-1,1])for(let z=-100;z<=700;z+=96){if(z>220&&z<420)continue;const w=washer(s<0?0xbfeee2:0xffe08a,k++);w.g.position.set(s*322,0,z);w.g.rotation.y=-s*Math.PI/2;row.push(w)}
  // Bank, Korb
  const wood=std({color:0xb9763f,roughness:.45});for(const s of[-1,1]){const x=s*318;box(46,8,170,x,46,320,wood);for(const z of[245,395])box(40,42,6,x,21,z,chrome)}
  const basket=new T.Group();basket.position.set(-150,0,-150);sc.add(basket);cyl(30,24,38,0,19,0,std({color:0x4fd1c5,roughness:.5}),basket);for(let i=0;i<6;i++){const b=add(new T.SphereGeometry(13,12,10),std({color:[0xff6f91,0xf4f1ea,0x6c8cff][i%3],roughness:.9}),Math.cos(i)*14,40,Math.sin(i)*14,basket);b.scale.y=.55}
  // Heldenmaschine
  const hero=washer(0xe0303a,2);hero.g.position.set(0,0,-262);
  const dc=document.createElement('canvas');dc.width=512;dc.height=128;const dg=dc.getContext('2d'),dt=new T.CanvasTexture(dc);dt.colorSpace=T.SRGBColorSpace;let last=null;
  const show=(t,col='#7dffcf')=>{if(t===last)return;last=t;dg.fillStyle='#061410';dg.fillRect(0,0,512,128);dg.fillStyle=col;dg.textAlign='center';dg.textBaseline='middle';let z=88;dg.font=`800 ${z}px Montserrat`;while(dg.measureText(t).width>480){z-=4;dg.font=`800 ${z}px Montserrat`}dg.fillText(t,256,68);dt.needsUpdate=true};
  show('BEREIT');add(new T.PlaneGeometry(52,13),new T.MeshBasicMaterial({map:dt,color:new T.Color(1.7,1.7,1.7)}),-14,119,36.6,hero.g,false);
  const phone=new T.Group();box(11,22,2,0,0,0,std({color:0x111111}),phone);add(new T.PlaneGeometry(9.5,19.5),glow(1.6,2.6,4),0,0,1.2,phone,false);phone.position.set(0,52,38);phone.visible=false;hero.g.add(phone);
  // Socken
  const sg=sockGeo(),N=750,socks=new T.InstancedMesh(sg,std({roughness:.9}),N);socks.frustumCulled=false;socks.castShadow=socks.receiveShadow=true;socks.visible=false;sc.add(socks);
  const C=[0xff3f6c,0xffd23f,0x2ec4b6,0xf4f1ea,0x4a6dff,0x8b4fd6,0x5ac24a,0xff8a2a];
  const SD=[...Array(N)].map((_,i)=>{socks.setColorAt(i,new T.Color(C[i%8]));return{a:(rnd()-.5)*2.6,v:80+rnd()*420,up:150+rnd()*420,d:rnd()*1.6,r:[rnd()*6,rnd()*6,rnd()*6],s:[(rnd()-.5)*9,(rnd()-.5)*9],h:1.5+rnd()*rnd()*22,s0:.5+rnd()*.3}});
  const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),V=new T.Vector3();
  // u = Sekunden seit dem Ausbruch aus Punkt o (Richtung +z)
  const rain=(u,o=[0,55,-215])=>{socks.visible=u>0;if(u<=0)return;SD.forEach((d,i)=>{const w=u-d.d;let sc_=d.s0;if(w<0){sc_=0;P.set(0,-100,0)}else{const g=620;const tl=(d.up+Math.sqrt(d.up*d.up+2*g*(o[1]-d.h)))/g,q=Math.min(w,tl);
      P.set(Math.max(-340,Math.min(340,o[0]+Math.sin(d.a)*d.v*q)),o[1]+d.up*q-g*q*q/2,o[2]+Math.cos(d.a)*d.v*q);if(w>=tl){E.set(-Math.PI/2,0,d.r[2])}else E.set(d.r[0]+d.s[0]*q,d.r[1]+d.s[1]*q,d.r[2])}
    Q.setFromEuler(E);V.setScalar(sc_);M.compose(P,Q,V);socks.setMatrixAt(i,M)});socks.instanceMatrix.needsUpdate=true};
  // Schaum
  const F=700,foam=new T.InstancedMesh(new T.SphereGeometry(1,10,8),std({color:0xf2fbff,roughness:.25,envMapIntensity:3,emissive:0x1b2226}),F);foam.frustumCulled=false;foam.receiveShadow=true;sc.add(foam);
  const FD=[...Array(F)].map((_,i)=>({x:(rnd()-.5)*660,z:-200+rnd()*rnd()*900,y:rnd()*rnd()*26,r:5+rnd()*rnd()*22,o:rnd()}));
  let fa=-1;const suds=(amt,t=0)=>{if(amt<=0){foam.visible=false;return}foam.visible=true;FD.forEach((f,i)=>{const s=f.o<amt?f.r*Math.min(1,(amt-f.o)*4):0;P.set(f.x,f.y+Math.sin(t*3+i)*1.5,f.z);V.set(s,s*.8,s);Q.identity();M.compose(P,Q,V);foam.setMatrixAt(i,M)});foam.instanceMatrix.needsUpdate=true};
  suds(0);
  // Licht
  const hemi=new T.HemisphereLight(0xffd6ea,0x2b6a62,.75);sc.add(hemi);
  const key=new T.DirectionalLight(0xfff1dc,1.25);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-300,right:300,top:300,bottom:-300,near:50,far:1200});key.shadow.bias=-.0005;key.shadow.normalBias=1.5;sc.add(key,key.target);
  const rim=new T.SpotLight(0xffffff,0,1600,.75,.8,1.4),fill=new T.PointLight(0xffffff,0,900,1.4),pink=new T.PointLight(0xff3f9a,9000,800,1.5),mint=new T.PointLight(0x35e8c8,9000,800,1.5),red=new T.PointLight(0xff2418,0,600,1.4);
  pink.position.set(-300,220,60);mint.position.set(300,220,420);sc.add(rim,rim.target,fill,pink,mint,red);
  return {hero,row,show,phone,rain,suds,basket,
    light(o={}){const l=o.level??1,x=o.x??0,z=o.z??100;hemi.intensity=.75*l;key.intensity=1.25*l;key.position.set(x+(o.kx??100),400,z+(o.kz??220));key.target.position.set(x,80,z);key.target.updateMatrixWorld();
      pink.intensity=9000*(o.neon??1);mint.intensity=9000*(o.neon??1);tubes.forEach((m,i)=>m.color.setRGB(3,2.8,2.5).multiplyScalar(l*(o.flick&&(i%2)?.15:1)+.02));
      const set=(g,a,m)=>{if(!a){g.intensity=0;return}g.position.set(a[0],a[1],a[2]);g.color.set(a[3]);g.intensity=a[4]*m};set(rim,o.rim,26000);if(o.rim){rim.target.position.set(...(o.at||[x,120,z]));rim.target.updateMatrixWorld()}set(fill,o.fill,9000);
      red.intensity=o.red??0;if(o.redAt)red.position.set(...o.redAt)}};
}
