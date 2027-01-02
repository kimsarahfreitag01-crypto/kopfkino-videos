// Kulisse Urzeit-Lagune (Devon) und Park. Lagune: flaches Wasser (y=7) fuer z<620, danach trockener Sand; Versteck-Fels (0,720);
// Zeittor (0,1500). Park bei x=8000: Baum mit dickem Ast (Oberkante y=200), Teich bei (8260,-420).
// Farben: Ocker-Himmel, Tuerkis-Wasser, Rostrot; Park: Fruehlingsgruen. Dazu Riesen-Seeskorpion, kleiner Urzeithai, Spritzer.
import * as T from 'three';import {rnd} from '/engine.js';
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const std=o=>new T.MeshStandardMaterial({roughness:.8,...o});
export function urmeer(S){
  const sc=S.scene;sc.fog=new T.FogExp2(0xd9a066,.00022);sc.environmentIntensity=.2;
  const add=(g,m,x,y,z,p=sc,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
  const sm=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{p:{value:0}},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform float p;float h(vec2 c){return fract(sin(dot(c,vec2(12.9,78.2)))*43758.5);}
    float n(vec2 c){vec2 i=floor(c),f=fract(c);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float y=max(d.y,0.);vec2 q=d.xz/(y+.12)*1.6;float cl=smoothstep(.45,.85,n(q)*.6+n(q*2.7)*.3+n(q*7.)*.1)*smoothstep(0.,.1,y);
    vec3 a=mix(vec3(1.05,.62,.30),vec3(.62,.50,.32),smoothstep(0.,.14,y));a=mix(a,vec3(.05,.22,.30),smoothstep(.1,.6,y));a=mix(a,vec3(1.0,.72,.48),cl*.7);
    float s=max(dot(d,normalize(vec3(-.35,.16,-1.))),0.);a+=vec3(1.6,.9,.35)*pow(s,900.)*2.+vec3(.5,.25,.08)*pow(s,24.);
    vec3 b=mix(vec3(.75,.84,.92),vec3(.16,.40,.78),smoothstep(0.,.5,y));b=mix(b,vec3(1.),cl*.8);
    gl_FragColor=vec4(mix(a,b,p),1.);}`});
  const sky=new T.Mesh(new T.SphereGeometry(7000,40,20),sm);sky.frustumCulled=false;sc.add(sky);
  const grain=(base,n,s=1024)=>cv(s,s,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.55?'40,15,5':'255,225,180'},${rnd()*.3})`;const r=1+rnd()*rnd()*8;g.beginPath();g.ellipse(rnd()*w,rnd()*w,r,r*.7,rnd()*3,0,7);g.fill()}});
  const sandT=grain('#9a6a46',26000);sandT.repeat.set(12,18);
  const ground=add(new T.PlaneGeometry(5000,8000),std({map:sandT,roughness:.75}),0,0,0,sc,false);ground.rotation.x=-Math.PI/2;
  // Wasser mit bewegten Wellen
  const nm=(()=>{const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),d=g.createImageData(N,N);const W=[...Array(18)].map(()=>{const a=Math.round(rnd()*14-7)||3,b=Math.round(rnd()*14-7)||2;return[a,b,rnd()*6,1.6/Math.hypot(a,b)]});const H=(x,y)=>{const u=x/N*6.283,v=y/N*6.283;let q=0;for(const[a,b,p,k]of W)q+=k*Math.sin(a*u+b*v+p+Math.sin((b*u-a*v)*.5)*1.2);return q};
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=H(x+1,y)-H(x-1,y),b=H(x,y+1)-H(x,y-1),i=(y*N+x)*4,l=Math.hypot(a*2.2,b*2.2,1);d.data[i]=128-127*a*2.2/l;d.data[i+1]=128-127*b*2.2/l;d.data[i+2]=128+127/l;d.data[i+3]=255}g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
  nm.repeat.set(11,10);
  const water=add(new T.PlaneGeometry(5000,4620),new T.MeshPhysicalMaterial({color:0x1fa7a0,roughness:.12,metalness:.1,transparent:true,opacity:.55,normalMap:nm,normalScale:new T.Vector2(.3,.3),envMapIntensity:3,depthWrite:false}),0,7,-1690,sc,false);water.rotation.x=-Math.PI/2;
  const foam=add(new T.PlaneGeometry(5000,26),new T.MeshBasicMaterial({map:cv(1024,32,(g,w,h)=>{for(let i=0;i<2600;i++){g.fillStyle=`rgba(255,248,235,${rnd()*.6})`;g.beginPath();g.arc(rnd()*w,16+(rnd()-.5)*(rnd()*30),1+rnd()*4,0,7);g.fill()}}),transparent:true,depthWrite:false}),0,7.5,620,sc,false);foam.rotation.x=-Math.PI/2;
  // Felsen
  const rockT=grain('#8d4a30',9000,512);const rockM=std({map:rockT,roughness:.9,flatShading:true});
  const rock=(x,y,z,r,sy=1,m=rockM,p=sc)=>{const g=new T.IcosahedronGeometry(r,3),a=g.attributes.position,s=rnd()*10,v=new T.Vector3;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const k=1+.16*Math.sin(v.x/r*4+s)*Math.sin(v.y/r*5+s*2)+.1*Math.sin(v.z/r*7+s*3)+.05*Math.sin(v.x/r*13+v.z/r*11);v.multiplyScalar(k);a.setXYZ(i,v.x,v.y*sy,v.z)}g.computeVertexNormals();const o=add(g,m,x,y,z,p);o.rotation.y=rnd()*6;return o};
  for(const s of[-1,1])for(let z=-3000;z<2600;z+=210){if(rnd()<.75)rock(s*(520+rnd()*500),10,z+rnd()*120,50+rnd()*110,.6+rnd()*.7)}
  for(let i=0;i<60;i++){const x=(rnd()<.5?-1:1)*(260+rnd()*500),z=-3000+rnd()*5200;rock(x,4,z,10+rnd()*22,.7)}
  // Tafelberge in der Ferne
  const mesaM=std({map:cv(256,512,(g,w,h)=>{g.fillStyle='#8a4a33';g.fillRect(0,0,w,h);let y=0;while(y<h){const t=6+rnd()*34;g.fillStyle=`hsl(${12+rnd()*16},${35+rnd()*25}%,${22+rnd()*24}%)`;g.fillRect(0,y,w,t);y+=t}for(let i=0;i<500;i++){g.fillStyle=`rgba(30,10,5,${rnd()*.35})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*4,8+rnd()*50)}}),roughness:1,flatShading:true});
  for(let i=0;i<30;i++){const a=i/30*6.283+rnd()*.2,R=3600+rnd()*1400,h=220+rnd()*620,geo=new T.CylinderGeometry(150+rnd()*220,360+rnd()*280,h,18,7),p=geo.attributes.position,q=rnd()*9;
    for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),an=Math.atan2(z,x),k=1+.22*Math.sin(an*3+q)+.12*Math.sin(an*7+q*2+y*.01)+.08*Math.sin(y*.035+an*2);p.setXYZ(j,x*k,y+(y>h*.4?Math.sin(an*5+q)*h*.08:0),z*k)}geo.computeVertexNormals();add(geo,mesaM,Math.sin(a)*R,h/2-20,Math.cos(a)*R,sc,false)}
  rock(-25,18,720,88,1.15);rock(95,5,700,48,1);rock(-140,3,690,40,.9);
  // knoechelhohe Urpflanzen (gegabelte Stengel)
  const stem=std({color:0x5f8f3a,roughness:.7}),tip=std({color:0xc9a13c});
  const sprig=(x,z,h)=>{const rod=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(new T.CylinderGeometry(r*.7,r,A.distanceTo(B),5),stem,0,0,0,sc,false);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())};
    const a=rnd()*3,m=[x,h*.6,z];rod([x,0,z],m,1.1);for(const s of[-1,1]){const e=[x+Math.cos(a)*s*h*.22,h,z+Math.sin(a)*s*h*.22];rod(m,e,.8);add(new T.SphereGeometry(1.5,6,5),tip,...e,sc,false)}};
  for(let i=0;i<70;i++){const cx=(rnd()<.5?-1:1)*(100+rnd()*600),cz=660+rnd()*1600;for(let j=0;j<7;j++)sprig(cx+rnd()*50-25,cz+rnd()*50-25,12+rnd()*22)}
  for(let i=0;i<40;i++){const cx=(rnd()<.5?-1:1)*(330+rnd()*500),cz=-3000+rnd()*3600;for(let j=0;j<6;j++)sprig(cx+rnd()*50-25,cz+rnd()*50-25,18+rnd()*26)}
  // Zeittor
  const pm=new T.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,side:T.DoubleSide,fog:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float t;void main(){float r=length(u),a=atan(u.y,u.x);float s=sin(a*3.+r*14.-t*7.)*.5+.5;float s2=sin(a*5.-r*9.+t*4.)*.5+.5;vec3 c=mix(vec3(.05,.25,.9),vec3(.4,2.2,2.4),s*s2)+vec3(2.5)*exp(-r*r*14.);gl_FragColor=vec4(c,smoothstep(1.,.9,r));}`});
  add(new T.CircleGeometry(140,64),pm,0,140,1500,sc,false);
  add(new T.TorusGeometry(148,13,16,72),std({color:0x3a4250,metalness:.9,roughness:.3,envMapIntensity:3}),0,140,1500);
  add(new T.TorusGeometry(164,3.5,8,72),new T.MeshBasicMaterial({color:new T.Color(.6,3.5,3.8)}),0,140,1500,sc,false);
  const pl=new T.PointLight(0x55e8ff,9000,900,1.4);pl.position.set(0,150,1440);sc.add(pl);
  // Park
  const P=8000;
  const gT=cv(1024,1024,(g,w)=>{g.fillStyle='#4f8a34';g.fillRect(0,0,w,w);for(let i=0;i<40000;i++){g.strokeStyle=`hsl(${80+rnd()*40},${45+rnd()*25}%,${22+rnd()*35}%)`;g.lineWidth=2;const x=rnd()*w,y=rnd()*w;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*6-3,y-6-rnd()*8);g.stroke()}});gT.repeat.set(10,10);
  const grass=add(new T.CircleGeometry(2200,64),std({map:gT,roughness:.95}),P,1,0,sc,false);grass.rotation.x=-Math.PI/2;
  const bark=std({map:cv(256,512,(g,w,h)=>{g.fillStyle='#6a4a32';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=`rgba(${rnd()<.6?'25,12,4':'200,160,120'},${rnd()*.4})`;g.fillRect(rnd()*w,rnd()*h,3+rnd()*5,18+rnd()*60)}}),roughness:1});
  const cylb=(a,b,r1,r2,p=sc)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(new T.CylinderGeometry(r2,r1,A.distanceTo(B),16),bark,0,0,0,p);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())};
  const leafG=new T.IcosahedronGeometry(1,0),leaves=[];const clump=(x,y,z,r,n)=>{for(let i=0;i<n;i++){const v=new T.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(r*(.4+rnd()*.6));leaves.push([x+v.x,y+v.y*.7,z+v.z,7+rnd()*9])}};
  const tree=(x,z,s)=>{cylb([x,0,z],[x,470*s,z],34*s,20*s);for(const[dx,dy,dz]of[[0,540,0],[-130,470,30],[140,480,-30],[20,450,-120],[-40,620,40]])clump(x+dx*s,dy*s,z+dz*s,140*s,s==1?420:170)};
  tree(P,0,1);cylb([P,182,0],[P+190,188,0],18,11);clump(P+215,196,-10,26,50);
  for(let i=0;i<34;i++){const a=i/34*6.283,R=1100+rnd()*800;tree(P+Math.sin(a)*R,Math.cos(a)*R,.8+rnd()*.4)}
  const L=new T.InstancedMesh(leafG,std({roughness:.75,flatShading:true,side:T.DoubleSide}),leaves.length),M=new T.Matrix4(),Q=new T.Quaternion,E=new T.Euler,C=new T.Color;
  leaves.forEach((a,i)=>{Q.setFromEuler(E.set(rnd()*6,rnd()*6,rnd()*6));M.compose(new T.Vector3(a[0],a[1],a[2]),Q,new T.Vector3(a[3],a[3]*.3,a[3]*.8));L.setMatrixAt(i,M);L.setColorAt(i,C.setHSL(.24+rnd()*.07,.55+rnd()*.25,.24+rnd()*.2))});L.frustumCulled=false;L.castShadow=true;sc.add(L);
  const pond=add(new T.CircleGeometry(190,48),new T.MeshPhysicalMaterial({color:0x1d6f74,roughness:.08,metalness:.2,normalMap:nm,normalScale:new T.Vector2(.4,.4),envMapIntensity:3}),P+260,2.5,-420,sc,false);pond.rotation.x=-Math.PI/2;
  for(let i=0;i<30;i++){const a=i/30*6.283;rock(P+260+Math.sin(a)*198,4,-420+Math.cos(a)*198,16+rnd()*12,.7,std({color:0xa7a299,flatShading:true}))}
  for(let i=0;i<260;i++){const x=P+(rnd()-.5)*1400,z=-900+rnd()*1500;if(Math.hypot(x-P-260,z+420)<230||Math.hypot(x-P,z-60)<120)continue;add(new T.SphereGeometry(3+rnd()*3,6,5),std({color:[0xfff2f2,0xffd23f,0xe86aa6][i%3],roughness:.6}),x,6+rnd()*8,z,sc,false)}
  // Spritzer
  const dot=cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.6,'rgba(220,250,250,.7)');q.addColorStop(1,'rgba(220,250,250,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
  const pools=[...Array(8)].map(()=>{const N=170,geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));const m=new T.PointsMaterial({map:dot,size:7,transparent:true,depthWrite:false,opacity:.9});const p=new T.Points(geo,m);p.frustumCulled=false;p.visible=false;sc.add(p);
    return{p,m,geo,d:[...Array(N)].map(()=>{const a=rnd()*6.283,r=rnd();return[Math.cos(a)*r,.4+rnd(),Math.sin(a)*r,rnd()]})}});
  let pi=0;const splash=(v,x,y,z,s=1)=>{const o=pools[pi%8];pi++;if(v<0||v>1.1)return;o.p.visible=true;const a=o.geo.attributes.position;o.d.forEach((d,j)=>{const w=v;a.setXYZ(j,x+d[0]*s*(40+190*w),Math.max(6,y+(d[1]*330*w-520*w*w)*Math.sqrt(s)),z+d[2]*s*(40+190*w))});a.needsUpdate=true;o.m.size=8*s*(1-v*.6);o.m.opacity=.9*(1-v/1.1)};
  // Licht
  const hemi=new T.HemisphereLight(0xffe0b0,0x5a3426,.8);sc.add(hemi);
  const key=new T.DirectionalLight(0xffce8e,1.7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-420,right:420,top:420,bottom:-420,near:50,far:1600});key.shadow.bias=-.0005;key.shadow.normalBias=1.5;sc.add(key,key.target);
  const rim=new T.SpotLight(0xffffff,0,1600,.75,.8,1.4),fill=new T.PointLight(0xffffff,0,900,1.4);sc.add(rim,rim.target,fill);
  return {splash,portal:pl,
    tick(t,park){pi=0;pools.forEach(o=>o.p.visible=false);nm.offset.set(t*.018,t*.027);pm.uniforms.t.value=t;sm.uniforms.p.value=park?1:0;sc.fog.color.set(park?0xbcd3e6:0xd9a066);sc.fog.density=park?.00012:.00022},
    follow(){sky.position.set(S.cam.position.x,0,S.cam.position.z)},
    light(x,z,o={},park){hemi.color.set(park?0xdcecff:0xffe0b0);hemi.groundColor.set(park?0x44622c:0x5a3426);hemi.intensity=(park?.9:.75)*(o.level??1);key.color.set(park?0xfff0d4:0xffce8e);key.intensity=(park?1.5:1.55)*(o.level??1);key.position.set(x+(o.kx??-190),430,z+(o.kz??280));key.target.position.set(x,60,z);key.target.updateMatrixWorld();
      const set=(g,a,m)=>{if(!a){g.intensity=0;return}g.position.set(a[0],a[1],a[2]);g.color.set(a[3]);g.intensity=a[4]*m};set(rim,o.rim,26000);if(o.rim){rim.target.position.set(...(o.at||[x,120,z]));rim.target.updateMatrixWorld()}set(fill,o.fill,9000)}};
}
// Riesen-Seeskorpion (Jaekelopterus), Kopf nach +z, Laenge rund 250 cm. update(t,{open,raise,walk,reach})
export function skorpion(S){
  const g=new T.Group(),body=new T.Group();g.add(body);
  const skin=cv(256,256,(g,w)=>{g.fillStyle='#b5672a';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.6?'55,22,6':'255,196,110'},${.2+rnd()*.5})`;g.beginPath();g.arc(rnd()*w,rnd()*w,1+rnd()*rnd()*11,0,7);g.fill()}});
  const m=new T.MeshPhysicalMaterial({map:skin,roughness:.34,clearcoat:.8,clearcoatRoughness:.3,envMapIntensity:2.2}),d=new T.MeshPhysicalMaterial({color:0x6a2f12,roughness:.3,clearcoat:1,envMapIntensity:2}),o=std({color:0xb9762c,roughness:.4}),tooth=std({color:0xe6d3a8,roughness:.4});
  const add=(geo,mat,x,y,z,p)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
  const ell=(a,b,c,x,y,z,p=body,mat=m)=>{const q=add(new T.SphereGeometry(1,24,16),mat,x,y,z,p);q.scale.set(a,b,c);return q};
  ell(46,22,40,0,34,32);for(const s of[-1,1]){ell(10,8,15,s*29,48,48,body,d);ell(4,4,5,s*33,54,54,body,new T.MeshBasicMaterial({color:new T.Color(3,1.5,.2)}))}
  const segs=[];for(let i=0;i<12;i++){const u=i/11,q=new T.Group();body.add(q);ell(42-27*u,18-10*u,14,0,0,0,q);ell(36-24*u,5,8,0,15-9*u,-3,q,d);q.position.set(0,32-8*u,-2-i*15);segs.push(q)}
  const tail=add(new T.ConeGeometry(20,55,4),d,0,24,-205,body);tail.rotation.x=-Math.PI/2;tail.scale.set(1,1,.3);
  const rod=(a,b,r1,r2,p,mat=m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),q=add(new T.CylinderGeometry(r2,r1,A.distanceTo(B),9),mat,0,0,0,p);q.position.copy(A).add(B).multiplyScalar(.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());add(new T.SphereGeometry(r2*1.15,10,8),d,...b,p);return q};
  const legs=[];for(const s of[-1,1])for(let i=0;i<3;i++){const q=new T.Group();q.position.set(s*34,26,30-i*30);body.add(q);rod([0,0,0],[s*38,14,6-i*6],6,5,q);rod([s*38,14,6-i*6],[s*62,-22,14-i*18],5,2,q);legs.push({q,s,i})}
  for(const s of[-1,1]){const q=new T.Group();q.position.set(s*36,26,-46);body.add(q);rod([0,0,0],[s*55,4,-14],8,6,q);ell(28,4,15,s*82,2,-22,q,d).rotation.y=s*.25;legs.push({q,s,i:3})}
  const claws=[-1,1].map(s=>{const arm=new T.Group();arm.position.set(s*20,36,62);body.add(arm);rod([0,0,0],[s*32,10,40],10,9,arm);rod([s*32,10,40],[s*30,24,88],9,11,arm);
    const hand=new T.Group();hand.position.set(s*30,24,88);arm.add(hand);ell(15,13,22,0,0,10,hand);
    const finger=side=>{const f=new T.Group();f.position.set(side*8,0,24);hand.add(f);rod([0,0,0],[side*9,0,30],7,5,f,d);rod([side*9,0,30],[side*1,0,64],5,.8,f,d);for(let k=0;k<6;k++){const z=8+k*8,c=add(new T.ConeGeometry(2.2,11-k,6),tooth,side*(z<30?z*.3-5:9-(z-30)*.24-4),0,z,f);c.rotation.z=side*Math.PI/2}return f};
    return{arm,s,a:finger(-1),b:finger(1)}});
  S.scene.add(g);
  g.update=(t,{open=.35,raise=0,walk=1,reach=0}={})=>{body.position.y=Math.sin(t*6)*2.5*walk;body.rotation.x=0;
    segs.forEach((q,i)=>{q.position.x=Math.sin(t*7*walk-i*.55)*(i*.8)});legs.forEach(l=>{l.q.rotation.y=Math.sin(t*11*walk+l.i*1.9+l.s)*.28*walk;l.q.rotation.z=l.s*Math.sin(t*11*walk+l.i*1.9)*.1*walk});
    claws.forEach(c=>{c.arm.rotation.x=-raise*.75+Math.sin(t*3+c.s)*.07;c.arm.rotation.y=-c.s*reach*.3;c.a.rotation.y=-open*.5;c.b.rotation.y=open*.5})};
  g.update(0);return g;
}
export function hai(S){ // kleiner urtuemlicher Hai (ca. 55 cm), Kopf nach +z
  const g=new T.Group(),m=new T.MeshPhysicalMaterial({color:0x33485a,roughness:.35,clearcoat:.6,envMapIntensity:2}),w=std({color:0xdfe6e8,roughness:.5});
  const add=(geo,mat,x,y,z)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
  const pr=[[0,-27],[2,-22],[3.6,-14],[6.5,-6],[8.5,3],[8.2,12],[6,20],[3,25],[0,28]].map(p=>new T.Vector2(...p));const bg=new T.LatheGeometry(pr,24);bg.rotateX(Math.PI/2);add(bg,m,0,0,0).scale.y=1.12;const bl=add(bg.clone(),w,0,-2.6,1);bl.scale.set(.86,.8,.92);
  const fin=(pts,x,y,z)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p))),o=add(new T.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false}),m,x,y,z);o.rotation.y=-Math.PI/2;return o};
  fin([[-8,0],[7,0],[3,8],[-7,20],[-5,8]],.6,7,0);fin([[0,0],[-14,18],[-9,0],[-13,-9]],.6,0,-24);
  for(const s of[-1,1]){const f=add(new T.ConeGeometry(5,17,4),m,s*10,-4,6);f.rotation.z=-s*2;f.scale.z=.2;add(new T.SphereGeometry(1.9,10,8),new T.MeshPhysicalMaterial({color:0x050505,roughness:.1,clearcoat:1}),s*6.6,2.5,19)}
  S.scene.add(g);return g;
}
