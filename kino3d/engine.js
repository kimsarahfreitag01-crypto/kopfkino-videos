// Kopfkino 3D: Figuren, Licht, Kamera, Nachbearbeitung. Einheit: cm, y oben, Figuren schauen nach +z.
import * as T from 'three';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {T};
export const W=1080,H=1920;
const fbx=new FBXLoader(),tl=new T.TextureLoader();
export const rnd=(s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296))(7);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u,ease=u=>{u=clamp(u);return u*u*(3-2*u)};
const noise=(t,s)=>Math.sin(t*1.7+s)*.5+Math.sin(t*2.9+s*2.3)*.3+Math.sin(t*5.3+s*4.1)*.2;

export class Stage{
  constructor(scale=1){
    const r=this.r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    r.setSize(W,H,false);document.body.appendChild(r.domElement);
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
    this.w=Math.round(W*scale);this.h=Math.round(H*scale);
    const o={type:T.HalfFloatType,samples:scale<1?0:2};
    this.rt=new T.WebGLRenderTarget(this.w,this.h,o);this.rt.depthTexture=new T.DepthTexture(this.w,this.h);
    this.b1=new T.WebGLRenderTarget(135,240,{type:T.HalfFloatType});this.b2=this.b1.clone();
    this.f1=new T.WebGLRenderTarget(270,480,{type:T.HalfFloatType});this.f2=this.f1.clone();
    this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(40,W/H,8,9000);
    const pm=new T.PMREMGenerator(r);this.scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;this.scene.environmentIntensity=.12;
    const v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const mk=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:v,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false,toneMapped:false});
    this.blur=mk({t:{value:null},d:{value:new T.Vector2},k:{value:0}},`uniform sampler2D t;uniform vec2 d;uniform float k;void main(){vec3 s=vec3(0.);float n=0.;for(int i=-7;i<=7;i++){float w=exp(-float(i*i)/18.);vec3 c=min(texture2D(t,u+d*float(i)).rgb,vec3(12.));if(k>0.)c=max(c-k,0.);s+=c*w;n+=w;}gl_FragColor=vec4(s/n,1.);}`);
    this.g={exposure:1,bloom:.55,sat:1.05,tint:new T.Vector3(1,1,1),fade:0,flash:0,ca:.0016,focus:300,dof:1,vig:.55,red:0};
    this.fin=mk({t:{value:null},b:{value:null},f:{value:null},z:{value:null},time:{value:0},nf:{value:new T.Vector2(8,9000)},p:{value:new T.Vector4},q:{value:new T.Vector4},s:{value:new T.Vector4},tint:{value:this.g.tint}},`
uniform sampler2D t,b,f,z;uniform float time;uniform vec2 nf;uniform vec4 p,q,s;uniform vec3 tint;
float h(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233))+time*3.1)*43758.5453);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=u-.5;vec2 o=d*s.x*(1.+dot(d,d)*3.);
vec3 c=vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b);
float zz=texture2D(z,u).r;float L=nf.x*nf.y/(nf.y-zz*(nf.y-nf.x));
float coc=clamp(abs(L-s.y)/L*2.*s.z-.3,0.,1.);
c=mix(c,texture2D(f,u).rgb,coc);
c+=texture2D(b,u).rgb*p.y;c*=p.x*tint;
c=aces(c);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,p.z);
c=mix(c*vec3(.93,1.0,1.10),c*vec3(1.07,1.,.93),smoothstep(.1,.7,g));
c*=1.-s.w*smoothstep(.25,.95,length(d*vec2(1.1,.95))*1.35);
c=mix(c,vec3(c.r+.12,c.g*.35,c.b*.35),q.z);
c=pow(c,vec3(1./2.2));c+=(h(u*vec2(1080.,1920.))-.5)*.028;c=mix(c,vec3(0.),q.x);c=mix(c,vec3(1.),q.y);gl_FragColor=vec4(c,1.);}`);
    this.q=new T.Mesh(new T.PlaneGeometry(2,2),this.fin);this.q.frustumCulled=false;this.qs=new T.Scene();this.qs.add(this.q);this.qc=new T.Camera;
    this.actors={};this.shake=1;
  }
  pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.qs,this.qc)}
  render(t){
    const r=this.r,g=this.g,B=this.blur.uniforms,F=this.fin.uniforms;
    if(this.mirror)this.mirror(r,this.scene,this.cam);
    r.setRenderTarget(this.rt);r.render(this.scene,this.cam);r.shadowMap.autoUpdate=true;
    const bl=(src,a,b,s,k)=>{B.t.value=src;B.k.value=k;B.d.value.set(s/a.width,0);this.pass(this.blur,a);B.t.value=a.texture;B.k.value=0;B.d.value.set(0,s/a.height);this.pass(this.blur,b)};
    bl(this.rt.texture,this.f1,this.f2,.75,0);bl(this.f2.texture,this.b1,this.b2,1.3,.75);
    F.t.value=this.rt.texture;F.b.value=this.b2.texture;F.f.value=this.f2.texture;F.z.value=this.rt.depthTexture;F.time.value=t%10;F.nf.value.set(this.cam.near,this.cam.far);
    F.p.value.set(g.exposure,g.bloom,g.sat,0);F.q.value.set(g.fade,g.flash,g.red,0);F.s.value.set(g.ca,g.focus,g.dof,g.vig);
    this.pass(this.fin,null);
  }
  // Kamera: Position, Ziel, Brennwinkel; k = Wackeln (0 ruhig, 1 Handkamera, 4 Rennen)
  look(p,q,fov=35,t=0,k=1,roll=0){
    const c=this.cam;c.fov=fov;c.position.set(p[0]+noise(t*1.1,1)*k*2.2,p[1]+noise(t*1.3,5)*k*2.2,p[2]);
    c.up.set(Math.sin(roll),Math.cos(roll),0);c.lookAt(q[0]+noise(t,9)*k*2.6,q[1]+noise(t*1.2,3)*k*2.6,q[2]);c.updateProjectionMatrix();
    this.g.focus=c.position.distanceTo(new T.Vector3(...q));
  }
  async actor(id,model,clips){const a=new Actor();await a.load(model,clips);this.actors[id]=a;this.scene.add(a.g);return a}
}
const FACE=/Bip01_(M|LMouth|RMouth|RMass|LMass|RCan|LCan|REye|LEye|RUpperlip|LUpperlip|RCheek|LCheek|RInner|LInner|ROuter|LOuter)/;
export const clipCache={};
export async function clip(n){
  if(!clipCache[n]){const c=(await fbx.loadAsync('/a/'+n+'.fbx')).animations[0];const root=c.tracks.find(t=>t.name==='Bip01.position');
    const v=root.values,L=v.length-3;c.move=[v[L]-v[0],v[L+2]-v[2]];
    c.tracks=c.tracks.filter(t=>t===root||(t.name.endsWith('.quaternion')&&!FACE.test(t.name)&&!/Footsteps|Dummy|Nub/.test(t.name)));clipCache[n]=c}
  return clipCache[n];
}
export class Actor{
  async load(model,clips){
    const b='/a/'+model+'/';const m=this.m=await fbx.loadAsync(b+'m.fbx');this.g=new T.Group();this.g.add(m);
    const tex=async(f,c)=>{try{const t=await tl.loadAsync(b+f);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(c)t.colorSpace=T.SRGBColorSpace;return t}catch{return null}};
    const has=(await (await fetch('/a/'+model+'/list.json')).json());
    const mats={};
    for(const k of ['body','head']){
      const M=mats[k]=new T.MeshPhysicalMaterial({map:await tex(k+'_color.jpg',1),normalMap:await tex(k+'_normal.jpg'),roughness:k=='head'?.52:.78,metalness:0,envMapIntensity:1});
      
    }
    if(has.includes('opacity_color.png'))mats.opacity=new T.MeshStandardMaterial({map:await tex('opacity_color.png',1),side:T.DoubleSide,roughness:.6,...(/^Female/.test(model)?{alphaTest:.32}:{alphaTest:.32})});
    this.mesh=[];m.traverse(x=>{if(!x.isMesh)return;x.frustumCulled=false;x.castShadow=x.receiveShadow=true;
      const f=q=>mats[/opac/.test(q.name)?'opacity':/head/.test(q.name)?'head':'body']||mats.body;
      x.material=Array.isArray(x.material)?x.material.map(f):f(x.material);
      const D=x.morphTargetDictionary;if(D){const keep=Object.keys(D).filter(k=>/AA_VI|AK_/.test(k)),pos=x.geometry.morphAttributes.position;
        x.geometry.morphAttributes={position:keep.map(k=>pos[D[k]])};x.morphTargetDictionary=Object.fromEntries(keep.map((k,i)=>[k.replace(/.*?(AA_VI|AK)_(\d+_)?/,''),i]));x.morphTargetInfluences=keep.map(()=>0)}
      this.mesh.push(x)});
    this.bones={};m.traverse(x=>{if(x.isBone)this.bones[x.name]=x});this.restY=this.bones.Bip01.position.y;
    this.mix=new T.AnimationMixer(m);this.act={};for(const n of clips){const c=await clip(n);const a=this.mix.clipAction(c);a.play();a.setEffectiveWeight(0);this.act[n]=a}
    this.hipY={};
  }
  // Bewegung n zur Zeit t; Startpunkt x,z; Blickrichtung ry; mit echter Fortbewegung. mix=[name,zeit,gewicht] blendet eine zweite ein
  pose(n,t,x=0,z=0,ry=0,mix=null,still=false){
    const c=clipCache[n],d=c.duration;for(const a of Object.values(this.act))a.setEffectiveWeight(0);
    const A=this.act[n],loops=Math.floor(t/d);A.time=((t%d)+d)%d;A.setEffectiveWeight(1-(mix?mix[2]:0));
    if(mix){const B=this.act[mix[0]];B.time=((mix[1]%clipCache[mix[0]].duration)+clipCache[mix[0]].duration)%clipCache[mix[0]].duration;B.setEffectiveWeight(mix[2])}
    this.mix.update(0);const b=this.bones.Bip01;let mz=loops*c.move[1];
    if(still){b.position.x=0;b.position.z=0;mz=0}
    this.g.position.set(x+Math.sin(ry)*mz,0,z+Math.cos(ry)*mz);this.g.rotation.y=ry;this.g.updateMatrixWorld(true);
  }
  // Rechte Hand haelt ein Telefon: Finger zeigen nach f, Handflaeche zeigt nach n (Welt). Liefert die Handposition
  grip(f,n){const B=this.bones,H=B.Bip01_R_Hand,v=b=>b.getWorldPosition(new T.Vector3),o=v(H),a=v(B.Bip01_R_Finger2).sub(o).normalize(),c=v(B.Bip01_R_Finger4).sub(v(B.Bip01_R_Finger1)).normalize(),k=a.clone().cross(c).normalize();
    const M=(x,z)=>{x=x.clone().normalize();z=z.clone().addScaledVector(x,-z.dot(x)).normalize();return new T.Matrix4().makeBasis(x,z.clone().cross(x),z)};
    const q=new T.Quaternion().setFromRotationMatrix(M(f,n).multiply(M(a,k).invert())),w=H.getWorldQuaternion(new T.Quaternion),r=H.parent.getWorldQuaternion(new T.Quaternion);H.quaternion.copy(r.invert().multiply(q.multiply(w)));H.updateMatrixWorld(true);return o}
  bone(n,x=0,y=0,z=0){const b=this.bones['Bip01_'+n];b.rotateX(x);b.rotateY(y);b.rotateZ(z);b.updateMatrixWorld(true)}
  pos(n){return this.bones[n=='root'?'Bip01':'Bip01_'+n].getWorldPosition(new T.Vector3)}
  face(o){for(const m of this.mesh){const D=m.morphTargetDictionary;if(!D)continue;m.morphTargetInfluences.fill(0);for(const k in o)for(const s of ['','Left','Right'])if(k+s in D)m.morphTargetInfluences[D[k+s]]=o[k]}}
  // Hand mit Telefon ans Ohr (rechter Arm), per IK in Weltkoordinaten
  reach(side,target,pole=[0,-1,0]){
    const U=this.bones[`Bip01_${side}_UpperArm`],F=this.bones[`Bip01_${side}_Forearm`],Hd=this.bones[`Bip01_${side}_Hand`];
    const v=n=>n.getWorldPosition(new T.Vector3),aim=(b,child,to)=>{const o=v(b),a=v(child).sub(o).normalize(),c=to.clone().sub(o).normalize();const q=new T.Quaternion().setFromUnitVectors(a,c),w=b.getWorldQuaternion(new T.Quaternion),p=b.parent.getWorldQuaternion(new T.Quaternion);b.quaternion.copy(p.invert().multiply(q.multiply(w)));b.updateMatrixWorld(true)};
    const s=v(U),l1=s.distanceTo(v(F)),l2=v(F).distanceTo(v(Hd)),d=target.clone().sub(s),D=Math.min(d.length(),l1+l2-.5);d.normalize();
    const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=new T.Vector3(...pole);p.addScaledVector(d,-p.dot(d)).normalize();
    aim(U,F,s.clone().addScaledVector(d,x).addScaledVector(p,h));aim(F,Hd,target);
  }
}
