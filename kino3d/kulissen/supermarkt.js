// Kulisse Supermarkt: Hauptgang entlang z (-1600..900) mit Regalen bei x=+-230, danach Kassenbereich bis z=1900.
// Kasse 2 (Gassen x=0), Kasse 1 (x=330), Kasse 3 (x=-330). Kassentheke jeweils bei Gasse+100, z=1080..1380.
import * as T from 'three';import {rnd} from '/engine.js';
export const LANE={1:330,2:0,3:-330};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
export const canvasTex=cv;
const std=o=>new T.MeshStandardMaterial({roughness:.7,...o});
const COL=[0xd8432f,0xf2a51c,0x2f9e6a,0x1f8fb5,0xc43a78,0xefe0b8,0x6a4fb0,0xf06a2a,0x3b6fd1,0x9fc23a];
export function supermarkt(S){
  const sc=S.scene;sc.background=new T.Color(0x2a2320);sc.fog=new T.FogExp2(0x2a1f24,.00022);sc.environmentIntensity=.22;
  const add=(g,m,x,y,z,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;sc.add(o);return o};
  const box=(w,h,d,x,y,z,m,sh)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,sh);
  // Boden: Fliesen
  const fl=cv(512,512,(g,w,h)=>{g.fillStyle='#b9ae9c';g.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#a99d8b':'#c2b8a6';g.fillRect(i*256+3,j*256+3,250,250)}for(let i=0;i<9000;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*.1})`;g.fillRect(rnd()*w,rnd()*h,2,2)}});
  fl.repeat.set(16,36);const floor=add(new T.PlaneGeometry(1600,3600),std({map:fl,roughness:.34,envMapIntensity:1.4}),0,0,150,false);floor.rotation.x=-Math.PI/2;
  const ceil=add(new T.PlaneGeometry(1600,3600),std({color:0x3a3432,roughness:1}),0,330,150,false);ceil.rotation.x=Math.PI/2;
  const wm=std({color:0x7a3050,roughness:.9});box(20,330,3600,-810,165,150,wm,false);box(20,330,3600,810,165,150,wm,false);box(1600,330,20,0,165,1910,std({color:0x1f5c55,roughness:.9}),false);box(1600,330,20,0,165,-1660,wm,false);
  // Regale
  const board=std({color:0xd9d4cb,roughness:.5}),back=std({color:0x4a4644});
  const boxes=[],cans=[];
  for(const s of[-1,1]){box(6,200,2500,s*262,100,-350,back);
    for(const y of[8,58,108,158]){box(62,4,2500,s*231,y,-350,board);box(2,8,2500,s*199,y-1,-350,std({color:s<0?0xc43a78:0x1fa08c,emissive:s<0?0x40102a:0x083a32}),false)}
    for(let z=-1600;z<=900;z+=250)box(64,204,5,s*231,102,z,board);
    for(const y of[10,60,110,160]){let z=-1595,c=0,n=0,kind=0;while(z<895){if(n<=0){n=2+(rnd()*4|0);c=COL[rnd()*COL.length|0];kind=rnd()<.34}
        const w=kind?15:15+(y*7+n)%9,h=kind?22+(c%7):26+((c>>4)%16);(kind?cans:boxes).push([s*(214+rnd()*4),y+2+h/2,z+w/2,w,h,c]);z+=w+1.5;n--}}}
  const label=cv(128,192,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,128,192);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,18,128,6);g.fillStyle='rgba(255,255,255,1)';g.beginPath();g.arc(64,96,40,0,7);g.fill();g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(64,96,30,0,7);g.fill();g.fillRect(22,150,84,10);g.fillRect(34,168,60,7)});
  const inst=(list,geo,mat,f)=>{const k=new T.InstancedMesh(geo,mat,list.length),M=new T.Matrix4(),C=new T.Color;list.forEach((a,i)=>{f(M,a);k.setMatrixAt(i,M);k.setColorAt(i,C.set(a[5]))});k.receiveShadow=true;k.frustumCulled=false;sc.add(k)};
  inst(boxes,new T.BoxGeometry(1,1,1),std({map:label,roughness:.45}),(M,a)=>{M.makeScale(30,a[4],a[3]);M.setPosition(a[0],a[1],a[2])});
  inst(cans,new T.CylinderGeometry(.5,.5,1,14),std({map:label,roughness:.3,metalness:.3}),(M,a)=>{M.makeScale(a[3],a[4],a[3]);M.setPosition(a[0],a[1],a[2])});
  // Gang-Schilder
  const txt=(t,bg,w=512,h=160,fs=84)=>cv(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font=`800 ${fs}px Montserrat`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+4)});
  for(const[t,z]of[['NUDELN',-520],['KONSERVEN',260]]){const m=new T.Mesh(new T.PlaneGeometry(130,40),new T.MeshBasicMaterial({map:txt(t,'#8c2456')}));m.position.set(0,268,z);m.rotation.y=Math.PI;sc.add(m)}
  // Deckenleuchten
  const tube=new T.MeshBasicMaterial({color:new T.Color(2.4,2.1,1.8)});for(let z=-1500;z<1900;z+=300)for(const x of[-90,90,-420,420]){box(22,5,170,x,324,z,tube,false)}
  // Bogen/Banner am Gangende
  box(1600,40,8,0,310,940,std({color:0x8c2456}),false);
  // Kassen
  const signs={},belt=std({color:0x151515,roughness:.55}),body=std({color:0x1fa08c,roughness:.45}),steel=std({color:0xc7cbce,metalness:.85,roughness:.25,envMapIntensity:3});
  for(const n of[1,2,3]){const x=LANE[n];box(70,84,300,x+105,42,1230,body);box(72,5,302,x+105,86.5,1230,steel);box(44,2,190,x+102,89.5,1180,belt);
    box(24,26,30,x+120,103,1340,std({color:0x222428}));const scr=box(2,18,24,x+107,112,1340,new T.MeshBasicMaterial({color:0x6fd6ff}),false);
    box(5,200,5,x+136,140,1130,steel);
    const on=txt(String(n),'#12a85a',160,160,110),off=txt(String(n),'#b3231f',160,160,110);
    const sign=new T.Mesh(new T.BoxGeometry(52,52,10),[0,1,2,3,4,5].map(i=>new T.MeshBasicMaterial(i==5||i==4?{map:off}:{color:0x222222})));sign.position.set(x+112,262,1130);sc.add(sign);
    signs[n]=v=>{for(const i of[4,5]){const m=sign.material[i];m.map=v?on:off;m.color.setScalar(v?1.5:.9);m.needsUpdate=true}}}
  // Hinterwand-Deko
  for(let i=0;i<5;i++){const m=new T.Mesh(new T.PlaneGeometry(210,120),new T.MeshStandardMaterial({color:COL[(i*3+1)%10],roughness:.8}));m.position.set(-560+i*280,170,1898);m.rotation.y=Math.PI;sc.add(m)}
  // Licht
  const hemi=new T.HemisphereLight(0xfff1e0,0x6a3a4a,.75);sc.add(hemi);
  const key=new T.DirectionalLight(0xffedda,1.25);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-330,right:330,top:330,bottom:-330,near:50,far:1200});key.shadow.bias=-.0005;key.shadow.normalBias=1.5;sc.add(key,key.target);
  const rim=new T.SpotLight(0xffffff,0,1400,.7,.8,1.4),fill=new T.PointLight(0xffffff,0,900,1.4);sc.add(rim,rim.target,fill);
  // light(z, {rim:[x,y,z,farbe,staerke], at, fill, level})
  return {signs,light(z,o={}){const l=o.level??1;hemi.intensity=.75*l;key.intensity=1.25*l;key.position.set(o.kx??90,520,z-(o.kz??220));key.target.position.set(0,60,z);key.target.updateMatrixWorld();
    const set=(g,a,m)=>{if(!a){g.intensity=0;return}g.position.set(a[0],a[1],a[2]);g.color.set(a[3]);g.intensity=a[4]*m};set(rim,o.rim,26000);if(o.rim){rim.target.position.set(...(o.at||[0,120,z]));rim.target.updateMatrixWorld()}set(fill,o.fill,9000)}};
}
export function wagen(S){ // Einkaufswagen: Ursprung am Griff, Korb zeigt nach +z
  const g=new T.Group(),m=std({color:0xd5d9dc,metalness:.9,roughness:.22,envMapIntensity:3}),r=std({color:0xd8432f,roughness:.4});
  const rod=(a,b,th=.9,mat=m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=new T.Mesh(new T.CylinderGeometry(th,th,A.distanceTo(B),6),mat);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());o.castShadow=true;g.add(o)};
  rod([-27,0,0],[27,0,0],2,r);
  for(const s of[-1,1]){rod([s*25,0,0],[s*25,-6,10]);rod([s*25,-6,10],[s*21,-8,74],1.3);rod([s*25,-6,10],[s*21,-38,16],1.3);rod([s*21,-38,16],[s*18,-40,66],1.3);rod([s*18,-40,66],[s*21,-8,74],1.3);rod([s*21,-38,16],[s*20,-92,22],1.4);rod([s*18,-90,62],[s*18,-40,58],1.2);rod([s*20,-90,20],[s*18,-90,62],1.4);
    for(const[x,z]of[[20,22],[18,62]]){const w=new T.Mesh(new T.CylinderGeometry(5.5,5.5,4,14),std({color:0x1a1a1a}));w.rotation.z=Math.PI/2;w.position.set(s*x,-95,z);g.add(w)}
    for(let i=1;i<9;i++){const u=i/9;rod([s*(25-4*u),-6-2*u,10+64*u],[s*(21-3*u),-38-2*u,16+50*u],.55)}
    rod([s*23,-22,13],[s*19.5,-24,70],.6)}
  for(let i=0;i<=6;i++){const x=-21+i*7;rod([x,-8,74],[x*.86,-40,66],.55);rod([x,-38,16],[x*.86,-40,66],.55)}rod([-21,-8,74],[21,-8,74],1.3);rod([-25,-6,10],[25,-6,10],1.3);rod([-21,-38,16],[21,-38,16]);
  S.scene.add(g);return g;
}
export function pizza(S){const tex=cv(512,512,(g,w)=>{g.fillStyle='#c8321f';g.fillRect(0,0,w,w);g.fillStyle='#f3c35a';g.beginPath();g.arc(256,290,190,0,7);g.fill();g.fillStyle='#e8892e';g.beginPath();g.arc(256,290,160,0,7);g.fill();g.fillStyle='#8e1d14';for(const[x,y]of[[200,240],[310,260],[250,350],[170,330],[340,350],[265,215]]){g.beginPath();g.arc(x,y,27,0,7);g.fill()}g.fillStyle='#fff';g.font='800 100px Montserrat';g.textAlign='center';g.fillText('PIZZA',256,100)});
  const side=std({color:0x9c2416}),top=std({map:tex,roughness:.35,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.12});const m=new T.Mesh(new T.BoxGeometry(34,5,34),[side,side,top,side,side,side]);m.castShadow=true;S.scene.add(m);return m}
export function turm(S,x,z){ // Dosenturm, der umfliegt: update(v) mit v = Sekunden seit dem Einschlag (<0 = steht)
  const n=[],H=19;for(let l=0;l<6;l++){const k=6-l;for(let i=0;i<k;i++)for(let j=0;j<Math.min(3,k);j++)n.push([x+(i-(k-1)/2)*15.5,H/2+l*H,z+(j-(Math.min(3,k)-1)/2)*15.5,rnd(),rnd(),rnd(),rnd()])}
  const k=new T.InstancedMesh(new T.CylinderGeometry(7.3,7.3,H-.6,16),std({roughness:.28,metalness:.45,envMapIntensity:2}),n.length);k.castShadow=k.receiveShadow=true;k.frustumCulled=false;sc(S).add(k);
  const M=new T.Matrix4(),Q=new T.Quaternion,P=new T.Vector3,E=new T.Euler,one=new T.Vector3(1,1,1),C=new T.Color;n.forEach((a,i)=>k.setColorAt(i,C.set([0xd8432f,0xf2a51c,0x1f8fb5][(Math.round(a[1]/H))%3])));
  return {update(v){n.forEach(([px,py,pz,a,b,c,d],i)=>{let X=px,Y=py,Z=pz,rx=0,rz=0;if(v>0){const vx=(px-x)*3.5+(a-.5)*330,vz=130+b*330,vy=90+c*330+py*.6,tl=(vy+Math.sqrt(vy*vy+1960*(py-7)))/980,w=Math.min(v,tl),o=Math.max(0,v-tl),sl=(1-Math.exp(-o*3))/3;
      X=px+vx*(w+sl*.5);Z=pz+vz*(w+sl*.5);Y=Math.max(7.5,py+vy*w-490*w*w);if(X>185)X=370-X;if(X<-185)X=-370-X;rx=(o>0?Math.PI/2:(a*9+3)*w);rz=(o>0?d*6:(b-.5)*12*w)}
      Q.setFromEuler(E.set(rx,d*6*(v>0),rz));M.compose(P.set(X,Y,Z),Q,one);k.setMatrixAt(i,M)});k.instanceMatrix.needsUpdate=true}};
}
const sc=S=>S.scene;
