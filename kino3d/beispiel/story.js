// Pilotfolge "Dreh dich nicht um": Bildregie je Einstellung
import {Stage,T,clamp,lerp,ease,rnd} from '/engine.js';import {garage,DOOR,canvasTex} from '/garage.js';
export async function build(S){
  const n=await S.actor('nina','Female_Adult_08',['f_run_fast_01','f_walk_neutral_01','f_idle_nervous_01','f_crouch_idle','f_cell_phone_textmessage','m_try_door_outwards','f_idle_neutral_01']);
  const n2=await S.actor('nina2','Female_Adult_08',['f_walk_neutral_01','f_cell_phone_textmessage','f_idle_neutral_01']);
  const m=await S.actor('mann','Business_Male_02',['m_run_fast_01','m_walk_slow_01','m_idle_neutral_01','m_walk_neutral_01']);
  const G=garage(S);window.G=G;
  const scr=canvasTex(360,760,(g)=>{const q=g.createLinearGradient(0,0,0,760);q.addColorStop(0,'#1a2740');q.addColorStop(1,'#07090f');g.fillStyle=q;g.fillRect(0,0,360,760);g.textAlign='center';g.fillStyle='#9fb4d6';g.font='600 26px Montserrat';g.fillText('Anruf von',180,150);g.fillStyle='#fff';g.font='800 58px Montserrat';g.fillText('ICH',180,225);g.font='600 25px Montserrat';g.fillStyle='#ff7a6b';g.fillText('deine Nummer',180,275);g.fillStyle='#31405f';g.beginPath();g.arc(180,410,78,0,7);g.fill();g.fillStyle='#8ea4cc';g.beginPath();g.arc(180,388,30,0,7);g.fill();g.beginPath();g.ellipse(180,452,50,32,0,Math.PI,0);g.fill();g.fillStyle='#e2362d';g.beginPath();g.arc(180,640,46,0,7);g.fill();g.fillStyle='#fff';g.fillRect(152,632,56,16)});
  const phone=()=>{const g=new T.Group(),b=new T.Mesh(new T.BoxGeometry(7.4,15.4,.9),new T.MeshPhysicalMaterial({color:0x0b0c0e,roughness:.2,clearcoat:1,envMapIntensity:4}));b.castShadow=true;const s=new T.Mesh(new T.PlaneGeometry(6.9,14.6),new T.MeshBasicMaterial({map:scr}));s.position.z=.48;g.add(b,s);g.s=s;S.scene.add(g);return g};
  const P=phone(),P2=phone();
  const loc=(a,v)=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),a.g.rotation.y);
  const ear=(a,p)=>{const h=a.pos('Head');a.reach('R',h.clone().add(loc(a,[-12.5,-6.5,5])),loc(a,[-.75,-1,-.1]).toArray());
    const f=loc(a,[.12,.93,-.36]).normalize(),k=loc(a,[1,-.05,.28]).normalize(),o=a.grip(f,k);p.visible=true;p.position.copy(o).addScaledVector(f,8).addScaledVector(k,2.6);
    p.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f.clone().cross(k).normalize(),f,k.clone().addScaledVector(f,-k.dot(f)).normalize()));return h};
  const VIS={a:'aa',e:'E',i:'I',o:'O',u:'U',ä:'E',ö:'O',ü:'U',m:'PP',b:'PP',p:'PP',f:'FF',v:'FF',w:'FF',d:'DD',t:'DD',n:'nn',l:'nn',r:'RR',s:'SS',z:'SS',c:'CH',h:'CH',k:'KK',g:'KK',j:'CH'};
  // Mundbewegung aus dem Text und der echten Lautstaerke der Aufnahme
  const talk=(s,t,who,o={})=>{const f={...o};for(const l of s.lines){if(l.who!=who||t<l.t||t>l.t+l.d)continue;const u=t-l.t,e=l.env[Math.min(l.env.length-1,Math.round(u*30))]||0;for(const[w,a,b]of l.words){if(u<a||u>b)continue;const c=w.toLowerCase().replace(/[^a-zäöüß]/g,''),x=(u-a)/(b-a)*c.length,i=Math.min(c.length-1,Math.floor(x)),k=VIS[c[i]]||'E',k2=VIS[c[Math.min(c.length-1,i+1)]]||'E',z=x-i;f[k]=(f[k]||0)+(1-z)*(.35+.65*e);f[k2]=(f[k2]||0)+z*(.35+.65*e)}f.JawOpen=(f.JawOpen||0)+e*(l.mode=='schrei'?.42:.16)}return f};
  const blink=t=>{const x=(t*.41)%1;return x<.045?1:0},hide=(...a)=>{for(const x of[n,n2,m])x.g.visible=!a.includes(x);P.visible=P2.visible=false};
  const fear={BrowInnerUp:.75,EyeWide:.45},pan={BrowInnerUp:.95,EyeWide:.6,MouthStretch:.3},angst=(t,x=1)=>({...fear,BrowInnerUp:.75*x,EyeBlink:blink(t)});
  const g=S.g,base=()=>Object.assign(g,{exposure:1,bloom:.55,sat:1.08,fade:0,flash:0,red:0,dof:1,vig:.55,ca:.0016});
  const BL=0x7fb4ff,OR=0xffa468,RD=0xff3524;
  const sh={
   hook(t,u,s){hide(n2);n.pose('f_walk_neutral_01',t+.2,0,0,0);n.face({...angst(t+.3),EyeWide:t>.5?.7:.2});const h=ear(n,P);if(t>.55)n.bone('Head',0,0,0);m.pose('m_idle_neutral_01',t,62,-430+0*t,-.05);m.face({});
     G.light(h.z-150,i=>i==7?1:.9,{rim:[-150,235,h.z-150,BL,1.6],at:h.toArray(),fill:[70,150,h.z+150,0xffe0cc,.5]});S.look([26-8*u,h.y+1,h.z+lerp(108,74,ease(u))],[h.x+4,h.y+3,h.z],33,t,.5)},
   schulter(t,u,s){hide(n2);m.pose('m_idle_neutral_01',t+1,0,0,0);n.pose('f_idle_nervous_01',t+1,-46,430+30*u,0);n.face({});ear(n,P);const h=m.pos('Head');
     G.light(430,(i,l)=>l.z<-100?.2:1,{rim:[150,240,-200,BL,1.4],at:h.toArray()});S.look([38-16*u,h.y+8,-88],[-12,h.y-18,300],30,t,1);g.focus=t<1.3?500:lerp(500,95,ease((t-1.3)*3))},
   display(t,u,s){hide(n2,m);n.pose('f_cell_phone_textmessage',t+1.2,0,600,0);const h=n.pos('Head'),H=n.pos('R_Hand');P.visible=true;const c=new T.Vector3(h.x-1,h.y-24,h.z+34);n.reach('R',c.clone().add(new T.Vector3(-5,-7,1)),[-.6,-1,-.2]);P.position.copy(c);P.lookAt(h.x,h.y+4,h.z+6);
     n.face(talk(s,t,'nina',angst(t)));n.bone('Head',0,0,-.28);if(t<1.5){G.light(600,()=>1,{rim:[-150,230,430,BL,1.6],at:h.toArray(),fill:[c.x,c.y+8,c.z+18,0x9cc4ff,.09]});S.look([34,h.y-8,h.z+92],[2,h.y-7,h.z+8],34,t,.6)}
     else{const v=t-1.5;G.light(600,()=>1,{fill:[c.x,c.y+20,c.z-10,0x9cc4ff,.02]});S.look([h.x+7,h.y+8+v,h.z+6+v*3],[c.x,c.y,c.z],38,t,.35);g.bloom=.4}},
   augen(t,u,s){hide(n2,m);n.pose('f_idle_nervous_01',t+.5,0,600,0,null,true);const w=ease((t-1.1)*2);n.face({BrowInnerUp:.5+.5*w,EyeWide:.3+.7*w,JawOpen:.14*w,EyeBlink:t<1&&blink(t+2.2)?1:0});const h=ear(n,P);const e=h.clone().add(new T.Vector3(0,7.5,9));
     G.light(600,()=>.9,{rim:[-120,230,470,BL,1.7],at:h.toArray(),fill:[60,h.y,h.z+110,0xffe0cc,.32]});S.look([12,e.y,e.z+lerp(47,30,ease(u))],[e.x,e.y-1.5,e.z-6],34,t,.25);g.vig=.8},
   licht(t,u,s){hide(n2);const k=(t-.12)/.33;n.pose('f_idle_nervous_01',t,-20,0,Math.PI);n.face(angst(t));ear(n,P);const st=Math.floor(clamp(k,0,5));const mz=[-2500,-2000,-1500,-1050,-640,-420][st];m.pose('m_idle_neutral_01',st,20,mz,0);m.face({});
     const dead=-4200+(1+Math.max(0,Math.floor(k)+1)*1)*600;const fl=(i,l)=>{const j=(l.z+3000)/600;return l.z<0&&j<k-.05?0:(l.z<0&&j<k+.35&&Math.sin(t*90)>0?.2:1)};
     const lm=(i,l)=>k>5.2&&l.z<-300&&l.z>-900?(Math.sin(t*70)>-.2?.8:.1):fl(i,l);G.light(k>4?-500:0,lm,{rim:[160,220,-260,BL,.6],at:[-20,130,0],fill:[-60,170,230,OR,.18]});
     S.look([30,160,lerp(330,215,ease(u))],[-14,132,-300],38,t,1.2+(k>0&&k<6?1.4*(1-(k%1)):0));g.focus=t<1.2?240:900;if(t>s.lines[0].t){g.red=.25*(1-clamp((t-s.lines[0].t)*4));S.cam.fov-=6*ease((t-s.lines[0].t)*4);S.cam.updateProjectionMatrix()}},
   rennen1(t,u,s){hide(n2);n.pose('f_run_fast_01',t,30,-2700,0);n.face(talk(s,t,'nina',{...pan,JawOpen:.2+.12*Math.sin(t*9)}));const h=n.pos('Head');if(t<9)ear(n,P);m.pose('m_run_fast_01',t+.2,-62,-2700-520+60*t,0);m.face({BrowDown:.6});const z=h.z,c=Math.floor(t/.52);
     G.light(z,(i,l)=>l.z<z-420?0:l.z<z-260?(Math.sin(t*80)>0?1:.2):1,{rim:[-190,215,z-260,OR,.8],at:h.toArray(),fill:[40,150,z+260,0xbfd8ff,.2]});
     if(t<1.75)S.look([64,72,z+330-20*t],[14,112,z],38,t*2.2,4.5,.09*Math.sin(t*5));else S.look([44,h.y-6,z+118],[h.x-3,h.y-8,z],38,t*2.2,3,-.07)},
   rennen2(t,u,s){hide(n2);n.pose('f_run_fast_01',t+.3,40,-1700,0);n.face({...pan,JawOpen:.25});ear(n,P);m.pose('m_run_fast_01',t,20,-2180+70*t,0);const z=n.pos('Head').z;
     const o={rim:[210,200,z-200,OR,.9],at:[40,120,z],fill:[-150,140,z+60,0xbfd8ff,.7]};G.light(z,(i,l)=>l.z<z-900?.15:1,o);
     if(t<1.25)S.look([-430,96,z+70],[30,104,z-14],40,t*2,3,-.05);else S.look([70,46,z-290],[20,118,z+80],44,t*2.4,5,.11)},
   ducken(t,u,s){hide(n2);n.pose('f_crouch_idle',t,505,0,-Math.PI/2+.2);n.face({...fear,EyeWide:.7,MouthPress:.5,EyeBlink:blink(t+1)});const h=ear(n,P);m.pose('m_walk_slow_01',t,-120,-330,0);
     G.light(0,(i,l)=>Math.abs(l.z)<100?.75:.25,{rim:[660,190,40,BL,1.2],at:h.toArray(),fill:[h.x-130,h.y+30,h.z+40,0xffe0cc,.28]});S.look([h.x-lerp(142,112,ease(u*1.2)),h.y+lerp(26,8,u),h.z+lerp(20,12,u)],[h.x,h.y-lerp(22,4,ease(u*1.2)),h.z],36,t,.8);g.vig=.75},
   schuhe(t,u,s){hide(n2);const st=2.55;m.pose('m_walk_slow_01',Math.min(t,st),210,-190,0,t>st?['m_idle_neutral_01',t,ease((t-st)*3)]:null);n.pose('f_crouch_idle',t,505,0,-Math.PI/2+.2);const f=m.pos('root');
     if(t<3.2){G.light(0,(i,l)=>Math.abs(l.z)<100?1:.2,{rim:[60,120,f.z-220,BL,2],at:[210,20,f.z],fill:[330,40,f.z+150,0xffd2b0,.35]});S.look([lerp(330,300,u),17,lerp(190,150,u)],[205,20,f.z],32,t,.6);g.focus=Math.hypot(330-210,190-f.z)}
     else{const h=n.pos('Head');n.face({...fear,EyeWide:1,BrowInnerUp:1,MouthPress:.7});ear(n,P);m.pose('m_idle_neutral_01',t,628,14,-Math.PI/2);G.light(0,(i,l)=>Math.abs(l.z)<100?.75:.2,{rim:[700,200,70,BL,.9],at:h.toArray(),fill:[h.x-110,h.y+20,h.z+50,0xffe0cc,.28]});S.look([h.x-92+8*(t-3.2),h.y-4,h.z+12],[h.x,h.y+9,h.z],38,t,.3);g.vig=.9}},
   hupe(t,u,s){hide(n2,n);const on=(t%.42)<.24;m.pose('m_idle_neutral_01',2,210,0,lerp(-.4,1.1,ease(t*3)));const h=m.pos('Head');m.face({BrowDown:1,EyeSquint:.5});G.lampM.emissiveIntensity=on?9:0;
     G.light(0,(i,l)=>Math.abs(l.z)<100?.6:.2,{rim:[60,220,-190,BL,1.5],at:h.toArray(),head:on?[[430,80,160],[200,150,0],1.1]:null});S.look([h.x+lerp(85,62,u),h.y-10,h.z+66],[h.x,h.y+2,h.z],34,t*2,2.5,-.06);g.flash=on&&t<.06?.5:0},
   rennen3(t,u,s){hide(n2);n.pose('f_run_fast_01',t+.1,-10,DOOR-1960,0);n.face(talk(s,t,'nina',{...pan,JawOpen:.2}));ear(n,P);m.pose('m_run_fast_01',t,40,DOOR-2680,0);const z=n.pos('Head').z;G.light(z,()=>1,{rim:[-170,210,z+240,0x3bff9a,.1],at:[-10,130,z],fill:[60,150,z+(t<1.55?-180:180),t<1.55?OR:0xdfe8ff,.12]});
     if(t<1.55){S.look([34,122,z-225],[2,128,z+260],42,t*2.4,4.5,.08*Math.sin(t*6)),g.focus=230}else S.look([-60,h1(n)-4,z+150],[-8,h1(n)-6,z],36,t*2.2,3,.05)},
   tuer(t,u,s){hide(n2,m);n.pose('m_try_door_outwards',t*1.25+.4,0,DOOR-74,0,null,true);const h=n.pos('Head');n.face(talk(s,t,'nina',pan));const j=t<1.7&&Math.sin(t*26)>.3?1.6:0;G.door.position.z=DOOR-j;P.visible=false;
     G.light(DOOR-300,(i,l)=>l.z>DOOR-900?.8:.3,{rim:[-90,238,DOOR-40,0x2bff88,.3],at:h.toArray(),fill:[95,170,DOOR-190,0xffe0cc,.3]});if(t<1.75)S.look([74,140,DOOR-300],[4,132,DOOR-30],42,t*2,2.6,.04);
     else{n.pose('f_idle_nervous_01',t,0,DOOR-62,Math.PI,null,true);n.face({...fear,EyeWide:.3+.6*ease((t-2.4)*2),JawOpen:.1});const q=ear(n,P);S.look([lerp(22,12,u),q.y+2,q.z-lerp(104,80,ease((t-1.75)/2))],[q.x,q.y+2,q.z],34,t,.5);G.light(DOOR-300,(i,l)=>l.z>DOOR-900?.8:.3,{rim:[-80,238,DOOR-20,0x2bff88,.3],at:q.toArray(),fill:[-80,140,DOOR-190,0xffe0cc,.24]})}},
   mann(t,u,s){hide(n2);n.pose('f_idle_nervous_01',t+2,0,DOOR-62,Math.PI,null,true);n.face(talk(s,t,'nina',angst(t)));const q=ear(n,P);
     if(t<1.75){G.light(DOOR-300,(i,l)=>l.z>DOOR-900?.8:.3,{rim:[-80,238,DOOR-20,0x2bff88,.3],at:q.toArray(),fill:[-80,140,DOOR-190,0xffe0cc,.24]});S.look([-20,q.y,q.z-82],[q.x,q.y,q.z],34,t,.6);m.pose('m_walk_slow_01',t,300,0,0)}
     else{const v=t-1.75;m.pose('m_walk_slow_01',v,0,DOOR-1010,0);m.face({MouthSmile:.35*ease(v-1)});const h=m.pos('Head');G.light(h.z,(i,l)=>Math.abs(l.z-(DOOR-900))<350?1:.12,{rim:[-120,240,h.z-190,BL,2.2],at:h.toArray(),fill:[90,60,h.z+190,RD,.35]});S.look([10,92,DOOR-330-30*v],[0,122,h.z],30,t,1);g.vig=.7}},
   doppel(t,u,s){hide(m);const on=t>.6?(t<.9&&Math.sin(t*80)>0?.2:1):0;n.pose('f_idle_neutral_01',t,-34,DOOR-62,Math.PI,null,true);ear(n,P);n2.pose('f_walk_neutral_01',t*.9,0,DOOR-1010,0);n2.face({});n2.g.visible=on>0;
     if(t<1.45||t>2.75){G.light(DOOR-900,(i,l)=>Math.abs(l.z-(DOOR-900))<300?on:0,{rim:[-120,235,DOOR-1080,BL,on*1.4],at:[0,120,DOOR-900],fill:[30,150,DOOR-700,0xdfe8ff,on*1.6]});const h=n.pos('Head');S.look([14,h.y+6,DOOR+18-6*u],[4,h.y-22,DOOR-800],28,t,.7);G.door.visible=false;g.focus=800}
     else{const h=n.pos('Head');n.face(talk(s,t,'nina',{...fear,EyeWide:.8}));G.light(DOOR-900,(i,l)=>Math.abs(l.z-(DOOR-900))<300?1:0,{rim:[-110,238,DOOR-20,0x2bff88,.3],at:h.toArray(),fill:[-50,160,DOOR-190,0xdfe8ff,.26]});S.look([-20,h.y+1,h.z-72],[h.x,h.y+2,h.z],34,t,.4)}},
   wahl(t,u,s){hide(m);n2.pose('f_walk_neutral_01',.35+Math.min(t,.5)*.6,0,DOOR-900,0,['f_idle_neutral_01',t,ease((t-.3)*2)]);const h=n2.pos('Head');n2.face(talk(s,t,'tel',{BrowInnerUp:.35,EyeBlink:blink(t+1.6)}));n.pose('f_idle_neutral_01',t,-34,DOOR-62,Math.PI,null,true);
     const k=ease((t-.75)*2.2);if(k>0){const T0=h.clone().add(new T.Vector3(-13,-3,6)),A=new T.Vector3(h.x-20,h.y-55,h.z+20);n2.reach('R',A.lerp(T0,k),[-.7,-1,-.2]);P2.visible=true;const a=new T.Vector3(h.x-17,h.y-48,h.z+23).lerp(h.clone().add(new T.Vector3(-9.6,1.5,6.5)),k);P2.position.copy(a);P2.quaternion.setFromEuler(new T.Euler(-.45,Math.PI/2+.25,.1,'YXZ'))}
     m.g.visible=true;m.pose('m_idle_neutral_01',t,58,DOOR-1330,-.05);G.light(DOOR-900,(i,l)=>Math.abs(l.z-(DOOR-900))<300?1:l.z<DOOR-900?.6:0,{rim:[-140,235,h.z-150,BL,1.6],at:h.toArray(),fill:[70,150,h.z+150,0xffe0cc,.5]});S.look([24,h.y,h.z+lerp(125,84,ease(u))],[h.x+3,h.y,h.z],33,t,.5)},
   ende(t,u,s){hide(m,n2);n.pose('f_idle_neutral_01',t+1,0,DOOR-62,Math.PI,null,true);const k=ease((t-.25)*2.5);n.face({EyeWide:.25,BrowDown:.45*k,JawOpen:.2*ease((t-.62)*4),BrowInnerUp:.4*(1-k)});const h=ear(n,P);G.light(DOOR-900,()=>0,{rim:[110,238,DOOR-20,0x2bff88,.12],at:h.toArray(),fill:[-60,175,DOOR-190,0xffd0c0,.2]});S.look([-7,h.y+3,h.z-lerp(66,50,ease(u))],[h.x,h.y+4,h.z],32,t,.25);g.vig=.95;g.fade=t>.93?1:0},
  };
  const h1=a=>a.pos('Head').y;
  return {frame(s,t){base();G.door.visible=true;G.door.position.z=DOOR;G.lampM.emissiveIntensity=0;G.exl.intensity=s.id=='ende'?500:3000;n2.face({});m.face({});sh[s.id](t,t/s.dur,s)}}
}
