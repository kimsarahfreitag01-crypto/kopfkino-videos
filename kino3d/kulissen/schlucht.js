// Kulisse Bergschlucht: Felsschlucht entlang x (z=200..1200, 900 tief, Wildbach), Steinbogenbruecke bei x=0, die sich
// Stein fuer Stein baut, Ziegenbock, grosser Felsblock, Autobahn fuer die Gegenwart. Farben: Sturmviolett/Rot, Morgenrosa, Tagblau.
import * as T from 'three';import {rnd,clamp,ease,lerp} from '/engine.js';
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const std=o=>new T.MeshStandardMaterial({roughness:.85,...o});
const speck=(base,n,s=4)=>cv(1024,1024,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);for(let i=0;i<500;i++){const x=rnd()*w,y=rnd()*w,r=10+rnd()*80,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rnd()<.55?'0,0,0':'255,255,255'},${rnd()*.13})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*.2})`;g.fillRect(rnd()*w,rnd()*w,1+rnd()*s,1+rnd()*s)}});
// Felsbrocken: verbeulte Kugel
const rockGeo=(r,det=3,rough=.28)=>{const g=new T.IcosahedronGeometry(r,det),p=g.attributes.position,v=new T.Vector3(),o=rnd()*9;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const n=Math.sin(v.x*3.1+o)*Math.sin(v.y*2.7+o*2)*Math.sin(v.z*3.7+o*3)+.5*Math.sin(v.x*7+v.y*5+o)*Math.sin(v.z*6-o);v.multiplyScalar(r*(1+rough*n));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
export function schlucht(S){
  const sc=S.scene;sc.fog=new T.FogExp2(0x1a1230,.00016);sc.environmentIntensity=.14;
  const add=(g,m,x,y,z,p=sc,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
  const box=(w,h,d,x,y,z,m,p,sh)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p||sc,sh);
  const su={top:{value:new T.Color()},mid:{value:new T.Color()},low:{value:new T.Color()},stars:{value:1},flash:{value:0},time:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(7800,40,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:su,
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 top,mid,low;uniform float stars,flash,time;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+1.,1.)),f.x),f.y);}
    void main(){float y=max(d.y,0.);vec3 c=mix(low,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.2,.7,y));
    vec2 p=d.xz/(abs(d.y)+.28)*2.2+time*.04;float k=n(p)*.6+n(p*2.3)*.3+n(p*5.)*.1;c*=.7+.75*smoothstep(.35,.8,k);c+=flash*vec3(.55,.5,.75)*smoothstep(.4,.9,k);
    vec3 q=floor(d*240.);c+=vec3(step(.997,h(q))*stars*.7)*smoothstep(.1,.3,y)*(1.-smoothstep(.4,.7,k));gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sc.add(sky);
  // Boden beider Ufer und Schluchtwaende
  const gt=speck('#6f6a62',26000,5);gt.repeat.set(5,5);const ground=std({map:gt,roughness:.95});
  const rt=speck('#5c5552',9000,14);rt.repeat.set(3,2);const rock=std({map:rt,roughness:.92,flatShading:true});
  box(3600,40,3200,0,-20,-1400,ground,sc,false);box(3600,40,3200,0,-20,2800,ground,sc,false);
  box(3600,880,3160,0,-480,-1420,rock,sc,false);box(3600,880,3160,0,-480,2820,rock,sc,false);
  for(let x=-1750;x<=1750;x+=150)for(const[z,d]of[[165,1],[1235,-1]])for(let r=0;r<5;r++){const s=80+rnd()*80;if(r==0&&Math.abs(x)<260)continue;
    const o=add(rockGeo(s,2,.4),rock,x+rnd()*90,r==0?-s*.55-rnd()*20:-90-r*175-rnd()*80,z+d*(r==0?-20+rnd()*15:rnd()*50+r*8),sc,false);o.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
  const wt=cv(512,512,(g,w)=>{g.fillStyle='#173447';g.fillRect(0,0,w,w);for(let i=0;i<1400;i++){g.strokeStyle=`rgba(220,240,255,${rnd()*.5})`;g.lineWidth=1+rnd()*3;const x=rnd()*w,y=rnd()*w;g.beginPath();g.moveTo(x,y);g.lineTo(x+20+rnd()*60,y+(rnd()-.5)*8);g.stroke()}});wt.repeat.set(6,2);
  add(new T.PlaneGeometry(3600,1100),std({map:wt,roughness:.15,metalness:.35,emissive:0x0a2030}),0,-870,700,sc,false).rotation.x=-Math.PI/2;
  // Berge mit Schnee und Tannen
  const mm=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true});
  const mount=(x,z,r,h)=>{const g=new T.ConeGeometry(r,h,14,8),p=g.attributes.position,col=[];for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),u=(Y+h/2)/h,k=1+.22*Math.sin(X*.011+Y*.007+x)*Math.sin(Z*.013+z)+.12*Math.sin(Y*.02+X*.02);p.setX(i,X*k);p.setZ(i,Z*k);const snow=u>.66+.07*Math.sin(X*.03+Z*.02);col.push(...(snow?[.75,.78,.86]:[.1+u*.06,.095+u*.06,.11+u*.06]))}
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();add(g,mm,x,h/2-200,z,sc,false)};
  for(const[x,z,r,h]of[[-2700,700,1300,1900],[2800,800,1300,2100],[-2300,-1200,900,1200],[2400,-1400,900,1300],[-1900,2900,1000,1500],[1700,3100,1100,1700],[0,4600,1600,2400],[-200,-3800,1500,2000],[-3400,3000,1400,2200],[3600,2800,1400,2000]])mount(x,z,r,h);
  const pine=std({color:0x14301f,flatShading:true}),trunk=std({color:0x3a2a1c});
  const treesG=new T.Group();sc.add(treesG);
  for(let i=0;i<70;i++){const far=i%2,x=(rnd()<.5?-1:1)*(420+rnd()*1200),z=far?1350+rnd()*1500:-200-rnd()*1600,s=.7+rnd()*.7;add(new T.CylinderGeometry(9*s,13*s,80*s,6),trunk,x,40*s,z,treesG,false);for(let j=0;j<3;j++)add(new T.ConeGeometry((80-j*18)*s,140*s,9),pine,x,(130+j*75)*s,z,treesG,false)}
  for(let i=0;i<60;i++){const far=i%2,x=(rnd()<.5?-1:1)*(290+rnd()*600),z=far?1260+rnd()*500:100-rnd()*700;const o=add(rockGeo(8+rnd()*22,1,.35),rock,x,4,z,sc,false);o.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
  // Bruecke: Steine mit eigener Flugbahn
  const st=speck('#8d857b',5000,9);const stones=[std({map:st,roughness:.9}),std({map:st,color:0xc7b9a8}),std({map:st,color:0xa8aab4})];
  const parts=[];const stone=(w,h,d,x,y,z,rx=0)=>{const o=box(w,h,d,x,y,z,stones[(rnd()*3)|0]);o.rotation.x=rx;parts.push({o,p:o.position.clone(),r:o.rotation.clone(),from:new T.Vector3((rnd()<.5?-1:1)*(350+rnd()*500),-500-rnd()*350,(rnd()-.5)*300),spin:new T.Vector3(rnd()*5-2.5,rnd()*5-2.5,rnd()*5-2.5),key:0})};
  const arch=z=>-520+450*Math.sqrt(Math.max(0,1-((z-700)/510)**2));
  for(let i=0;i<=28;i++){const a=Math.PI*i/28,z=700-510*Math.cos(a),y=-520+450*Math.sin(a),dz=510*Math.sin(a),dy=450*Math.cos(a);for(const x of[-74,0,74])stone(71,62,60,x,y,z,Math.atan2(dy,dz)*-1)}
  for(let z=230;z<1200;z+=66){const y=arch(z)+30;for(let v=y+25;v<-55;v+=62)for(const x of[-85,85])stone(48,58,62,x,v+4,z)}
  for(let z=192;z<1230;z+=64){for(const x of[-74,0,74])stone(72,34,62,x,-17,z);for(const x of[-122,122])stone(30,44,60,x,20,z)}
  parts.forEach((q,i)=>q.key=q.p.y/900+Math.min(q.p.z-190,1210-q.p.z)/900+rnd()*.12);
  const sorted=[...parts].sort((a,b)=>a.key-b.key);sorted.forEach((q,i)=>q.key=i/sorted.length);
  // p=0: keine Bruecke, p=1: fertig
  const build=p=>{for(const q of parts){const u=clamp((p*1.18-q.key)/.18),e=1-(1-u)**3;q.o.visible=u>0;q.o.position.copy(q.p).addScaledVector(q.from,1-e);q.o.position.y+=Math.sin(u*Math.PI)*90;q.o.rotation.set(q.r.x+q.spin.x*(1-e),q.r.y+q.spin.y*(1-e),q.r.z+q.spin.z*(1-e))}};
  // Ziegenbock
  const fur=std({map:speck('#9c907c',30000,5),roughness:1}),brown=std({map:speck('#5a4534',20000,5),roughness:1}),dark=std({color:0x2b241e}),horn=std({color:0x9b8762,roughness:.5});
  const goat=new T.Group();sc.add(goat);const gb=new T.Group();goat.add(gb);
  const ball=(r,x,y,z,sx,sy,sz,m,p)=>{const o=add(new T.SphereGeometry(r,20,14),m,x,y,z,p||gb);o.scale.set(sx,sy,sz);return o};
  add(new T.CapsuleGeometry(20,42,8,18),fur,0,58,-2,gb).rotation.x=Math.PI/2;ball(21,0,62,18,1,1.05,1,fur);ball(20,0,65,-6,1.04,.95,1.25,brown);
  const neck=add(new T.CapsuleGeometry(9.5,22,6,12),fur,0,78,32,gb);neck.rotation.x=.65;
  const head=new T.Group();head.position.set(0,93,45);gb.add(head);ball(11.5,0,0,0,1,1,1.15,fur,head);ball(6,0,2.5,11,.7,1.2,1.1,std({color:0xe8e0d0}),head);ball(7.5,0,-5,13,.95,.85,1.3,fur,head);ball(3,0,-5,22.5,1.2,.8,.6,dark,head);
  for(const s of[-1,1]){ball(2,s*8.5,3,8.5,1,1,.6,std({color:0xc99a1c,roughness:.2}),head);ball(1,s*9.4,3,9.6,1.6,.7,.6,dark,head);
    const e=ball(5,s*14,0,-3,2,.55,.8,fur,head);e.rotation.z=s*-.4;
    const h=add(new T.TorusGeometry(13,3.1,8,20,2.1),horn,s*5.5,9,-6,head);h.rotation.set(0,Math.PI/2,.25);h.rotation.z=.35}
  add(new T.ConeGeometry(4,18,8),fur,0,-19,11,head).rotation.x=Math.PI;
  add(new T.ConeGeometry(5,16,8),fur,0,73,-42,gb).rotation.x=-.8;
  const legs=[];for(const[x,z]of[[-11,22],[11,22],[-11,-24],[11,-24]]){const l=new T.Group();l.position.set(x,52,z);goat.add(l);add(new T.CylinderGeometry(5.5,3.4,46,10),fur,0,-23,0,l);add(new T.CylinderGeometry(4,5,8,10),dark,0,-48,1,l);legs.push(l)}
  goat.position.set(0,0,-600);
  const goatPose=(x,z,ry,t,run=0)=>{goat.position.set(x,run?Math.abs(Math.sin(t*11))*13:0,z);goat.rotation.y=ry;legs.forEach((l,i)=>l.rotation.x=run*Math.sin(t*11+(i<2?0:Math.PI)+(i%2)*.4)*.85);gb.rotation.x=run*Math.sin(t*11)*.08;head.rotation.x=run?.28:Math.sin(t*2.3)*.08};
  // Felsblock
  const bm=std({map:speck('#69615a',5000,8),roughness:.88,flatShading:true});const boulder=add(rockGeo(105,4,.2),bm,0,0,0);boulder.visible=false;
  // Staub
  const dot=cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
  const mk=(N,col,size,add_)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));const m=new T.PointsMaterial({map:dot,size,transparent:true,depthWrite:false,blending:add_?T.AdditiveBlending:T.NormalBlending,color:col}),p=new T.Points(geo,m);p.frustumCulled=false;p.visible=false;sc.add(p);return{geo,m,p}};
  const dd=[...Array(220)].map(()=>[rnd()*6.28,.25+rnd(),rnd()]),du=mk(220,new T.Color(.42,.36,.31),75),sp=mk(140,new T.Color(9,2.6,.6),9,1);
  const dust=(v,x,z)=>{du.p.visible=v>0&&v<2.4;if(!du.p.visible)return;const a=du.geo.attributes.position,e=1-Math.exp(-v*3);dd.forEach(([w,r,h],i)=>a.setXYZ(i,x+Math.cos(w)*r*300*e,18+h*150*e-18*v,z+Math.sin(w)*r*220*e));a.needsUpdate=true;du.m.opacity=.5*(1-v/2.4)};
  // Funken um einen Punkt
  const embers=(t,c,amt=1)=>{sp.p.visible=amt>0;if(!amt)return;const a=sp.geo.attributes.position;for(let i=0;i<140;i++){const[w,r,h]=dd[i],u=(h+t*(.25+r*.2))%1;a.setXYZ(i,c[0]+Math.cos(w+t*r)*(45+r*85),u*290,c[2]+Math.sin(w+t*r)*(40+r*60)+20)}a.needsUpdate=true;sp.m.size=7*amt};
  // Autobahn (Gegenwart) auf dem nahen Ufer
  const road=new T.Group();sc.add(road);road.visible=false;
  box(3600,2,380,0,2,-720,std({color:0x24272c,roughness:.7}),road,false);for(let x=-1700;x<1750;x+=170)box(80,1,9,x,4,-720,std({color:0xe8e8e0}),road,false);
  for(const z of[-522,-918]){box(3600,16,6,0,52,z,std({color:0xc4cbd2,metalness:.8,roughness:.3}),road);for(let x=-1750;x<1760;x+=140)box(8,50,8,x,25,z,std({color:0x8a9096,metalness:.7}),road,false)}
  const cars=[0xc4262e,0x1f5fae,0xe9e9e9,0x2f8f5b,0xe0a016,0x303338].map((c,i)=>{const g=new T.Group(),m=std({color:c,roughness:.25,metalness:.4,envMapIntensity:3});box(210,48,92,0,48,0,m,g);box(110,42,86,-12,92,0,m,g);box(100,30,88,-12,93,0,std({color:0x111820,roughness:.1}),g);for(const x of[-68,68])for(const z of[-46,46])add(new T.CylinderGeometry(25,25,14,16),dark,x,25,z,g).rotation.x=Math.PI/2;road.add(g);return g});
  const traffic=t=>cars.forEach((g,i)=>{const d=i%2?-1:1;g.position.set(d*(((t*(520+i*40)+i*640)%3600)-1800),0,i%2?-820:-620)});
  const label=new T.Mesh(new T.PlaneGeometry(260,80),new T.MeshBasicMaterial({map:cv(520,160,g=>{g.fillStyle='#10233c';g.fillRect(0,0,520,160);g.strokeStyle='#ffd23f';g.lineWidth=10;g.strokeRect(5,5,510,150);g.fillStyle='#ffd23f';g.font='800 104px Montserrat';g.textAlign='center';g.textBaseline='middle';g.fillText('127 m',260,86)}),transparent:true,fog:false}));label.visible=false;sc.add(label);
  const line=box(1,5,5,0,6,0,new T.MeshBasicMaterial({color:new T.Color(3,2.2,.4)}),sc,false);line.visible=false;
  // Licht
  const hemi=new T.HemisphereLight(0xffffff,0x222222,1);sc.add(hemi);
  const key=new T.DirectionalLight(0xffffff,1);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-420,right:420,top:420,bottom:-420,near:50,far:1800});key.shadow.bias=-.0005;key.shadow.normalBias=1.8;sc.add(key,key.target);
  const rim=new T.SpotLight(0xffffff,0,1600,.75,.8,1.4),fill=new T.PointLight(0xffffff,0,900,1.4);sc.add(rim,rim.target,fill);
  const MOOD={nacht:{top:[.008,.006,.035],mid:[.07,.035,.17],low:[.3,.07,.12],stars:1,fog:0x1c1030,hs:0x9a86ff,hg:0x3a2430,h:.75,kc:0xaebcff,k:1.0,k3:[260,480,-260]},
    morgen:{top:[.07,.12,.34],mid:[.55,.27,.38],low:[1.15,.55,.2],stars:.15,fog:0x8a5560,hs:0xffc0b0,hg:0x4a3a3a,h:.9,kc:0xffc089,k:1.5,k3:[420,330,-220]},
    tag:{top:[.05,.17,.5],mid:[.25,.47,.8],low:[.75,.83,.9],stars:0,fog:0x9db4c8,hs:0xcfe4ff,hg:0x6a5c48,h:.85,kc:0xfff0d8,k:1.35,k3:[300,600,-250]}};
  return {boulder,goat,goatPose,build,dust,embers,road,traffic,label,line,treesG,
    tick(t){sky.position.copy(S.cam.position);su.time.value=t},
    // o: mood, at:[x,y,z] Bildmitte, flash 0..1, rim/fill:[x,y,z,farbe,staerke], key
    light(o={}){ground.color.set(o.mood=='tag'?0x86a862:0xffffff);const M=MOOD[o.mood||'nacht'],f=o.flash||0,[x,y,z]=o.at||[0,120,0];su.top.value.setRGB(...M.top);su.mid.value.setRGB(...M.mid);su.low.value.setRGB(...M.low);su.stars.value=M.stars;su.flash.value=f;sc.fog.color.set(M.fog);sc.fog.density=o.mood=='tag'?.00011:.00015;
      hemi.color.set(M.hs);hemi.groundColor.set(M.hg);hemi.intensity=M.h+f*1.6;key.color.set(M.kc);key.intensity=M.k*(o.key??1)+f*2;key.position.set(x+M.k3[0],M.k3[1],z+M.k3[2]);key.target.position.set(x,y-60,z);key.target.updateMatrixWorld();
      const set=(g,a,m)=>{if(!a){g.intensity=0;return}g.position.set(a[0],a[1],a[2]);g.color.set(a[3]);g.intensity=a[4]*m};set(rim,o.rim,26000);if(o.rim){rim.target.position.set(x,y,z);rim.target.updateMatrixWorld()}set(fill,o.fill,9000)}};
}
