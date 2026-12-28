import math,random,subprocess,sys,wave
import numpy as np, cv2, cairocffi as cairo
from PIL import Image,ImageDraw,ImageFont
import sherpa_onnx
m=open(__file__.rsplit('/',1)[0]+'/basis_thriller.py' if '/' in __file__ else 'basis_thriller.py').read()
exec(m[m.index('W,H,FPS,R='):m.index('def grade')])
INK=(52,28,30)
def dk(c,k): return tuple(max(0,min(255,int(v*k))) for v in c)
def shade(c,path,col,y0,y1,w=6,x0=0,x1=0):
    path(); g=cairo.LinearGradient(x0,y0,x1,y1); g.add_color_stop_rgba(0,*rgb(dk(col,1.14))); g.add_color_stop_rgba(1,*rgb(dk(col,.76)))
    c.c.set_source(g); c.c.fill_preserve(); c.c.set_source_rgba(*rgb(INK)); c.c.set_line_width(w); c.c.stroke()
def ell(c,x,y,rx,ry,col,w=5):
    def p():
        c.c.new_path(); c.c.save(); c.c.translate(x,y); c.c.scale(rx,ry); c.c.arc(0,0,1,0,7); c.c.restore()
    if w: shade(c,p,col,y-ry,y+ry,w)
    else: p(); c.c.set_source_rgba(*rgb(col)); c.c.fill()
def curve(c,start,segs,col,w,s,ox,oy):
    def p():
        c.c.new_path(); c.c.move_to(ox+start[0]*s,oy+start[1]*s)
        for a in segs: c.c.curve_to(*[(ox if i%2==0 else oy)+v*s for i,v in enumerate(a)])
        c.c.close_path()
    ys=[start[1]]+[v for a in segs for v in a[1::2]]
    shade(c,p,col,oy+min(ys)*s,oy+max(ys)*s,w)
def person(c,x,y,s,who,mouth=0,look=0,mood='n'):
    tom=who=='tom'; skin=(244,196,164) if tom else (206,146,110); hair=(44,32,38) if tom else (112,52,32)
    top=(38,150,160) if tom else (232,108,128)
    if not tom:
        curve(c,(0,-270),[(230,-270,240,-60,230,220),(120,260,-120,260,-230,220),(-240,-60,-230,-270,0,-270)],hair,7*s,s,x,y)
        ell(c,x+40*s,y-285*s,85*s,70*s,hair,6*s)
    curve(c,(-300,800),[(-300,330,-200,200,-70,180),(-30,215,30,215,70,180),(200,200,300,330,300,800)],top,7*s,s,x,y)
    curve(c,(-55,100),[(-55,150,-55,180,-70,190),(-30,235,30,235,70,190),(55,180,55,150,55,100)],dk(skin,.93),5*s,s,x,y)
    if tom:
        for a in (-38,38):
            c.l([(x+a*s,y+215*s),(x+a*1.15*s,y+360*s)],(238,238,232),11*s)
    for a in (-1,1): ell(c,x+a*168*s,y-5*s,34*s,44*s,skin,5*s)
    curve(c,(0,-215),[(130,-215,175,-130,170,-10),(165,90,85,160,0,162),(-85,160,-165,90,-170,-10),(-175,-130,-130,-215,0,-215)],skin,7*s,s,x,y)
    for a in (-1,1): c.glow(x+a*100*s,y+45*s,55*s,34*s,(240,110,100),.35)
    wide=mood=='shock'
    for a in (-72,72):
        ex,ey=x+a*s,y-30*s; rx,ry=48*s,(60 if wide else 50)*s
        ell(c,ex,ey,rx,ry,(255,252,248),0); c.c.new_path(); c.c.save(); c.c.translate(ex,ey); c.c.scale(rx,ry); c.c.arc(0,0,1,0,7); c.c.restore(); c.c.set_source_rgba(*rgb(INK)); c.c.set_line_width(5*s); c.c.stroke()
        ix=ex+look*14*s; ir=(19 if wide else 29)*s
        ell(c,ix,ey+4*s,ir,ir,(74,122,190) if tom else (110,76,40),3*s); ell(c,ix,ey+4*s,ir*.52,ir*.52,(16,10,14),0); ell(c,ix-ir*.35,ey-ir*.25,ir*.28,ir*.28,(255,255,255),0)
        if mood=='flat':
            c.c.new_path(); c.c.save(); c.c.translate(ex,ey); c.c.scale(rx+3*s,ry+3*s); c.c.arc(0,0,1,math.pi*1.03,math.pi*1.97); c.c.close_path(); c.c.restore(); c.c.set_source_rgba(*rgb(dk(skin,.9))); c.c.fill_preserve(); c.c.set_source_rgba(*rgb(INK)); c.c.set_line_width(6*s); c.c.stroke()
        inner=1 if a<0 else -1
        t={'n':0,'shock':-8,'worry':24,'flat':0,'happy':-4,'sly':-18}[mood]; lift=-18 if wide else 0
        c.l([(x+(a-44)*s,y+(-108+lift-(t if inner<0 else 0))*s),(x+(a+44)*s,y+(-108+lift-(t if inner>0 else 0))*s)],dk(hair,.9),17*s)
    c.l([(x-4*s,y+25*s),(x-14*s,y+48*s),(x+8*s,y+54*s)],dk(skin,.66),7*s)
    my=y+100*s
    if mouth:
        curve(c,(-48,86),[(-20,76,20,76,48,86),(44,148,-44,148,-48,86)],(104,30,44),6*s,s,x,y); ell(c,x,y+124*s,24*s,9*s,(224,96,110),0)
    elif mood in('happy','sly'): c.l([(x-52*s,my-8*s),(x-20*s,my+14*s),(x+22*s,my+14*s),(x+56*s,my-14*s)],(130,48,54),11*s)
    elif mood=='shock': ell(c,x,my+8*s,20*s,24*s,(104,30,44),5*s)
    elif mood=='worry': c.l([(x-38*s,my+10*s),(x,my-4*s),(x+38*s,my+10*s)],(130,48,54),10*s)
    else: c.l([(x-36*s,my),(x+36*s,my)],(130,48,54),10*s)
    if tom:
        for a,b,r_ in ((-150,-130,62),(-120,-195,72),(-45,-232,80),(45,-238,82),(122,-200,72),(152,-132,60),(-70,-180,55),(30,-178,58),(100,-165,48)): ell(c,x+a*s,y+b*s,r_*s,r_*s,hair,4*s)
    else: curve(c,(-176,-20),[(-200,-180,-110,-250,10,-245),(130,-250,200,-180,178,-20),(150,-110,120,-145,70,-165),(30,-95,-90,-80,-140,-110),(-160,-80,-170,-50,-176,-20)],hair,6*s,s,x,y)

def fish(c,x,y,s,kind):
    col=(246,140,30) if kind=='gold' else (112,128,96)
    curve(c,(60,0),[(110,-30,150,-80,170,-70),(150,-20,150,20,170,70),(150,80,110,30,60,0)],dk(col,.9),5,s,x,y)
    ell(c,x-20*s,y,115*s,70*s,col,5)
    ell(c,x-78*s,y-16*s,21*s,21*s,(255,255,255),3); ell(c,x-84*s,y-16*s,10*s,10*s,(12,10,14),0)
    c.l([(x-134*s,y+18*s),(x-100*s,y+24*s)],INK,6*s)
    if kind=='wels':
        for d in (1,-1):
            c.l([(x-122*s,y+8*s),(x-165*s,y+(8+d*6)*s),(x-190*s,y+(40+d*24)*s),(x-175*s,y+(80+d*30)*s)],(52,44,36),9*s)
def bowl(c,x,y,s,kind):
    c.c.new_path(); c.c.arc(x,y,230*s,-1.1,math.pi+1.1); c.c.close_path(); c.c.set_source_rgba(.62,.85,.95,.55); c.c.fill_preserve(); c.c.set_source_rgba(*rgb(INK)); c.c.set_line_width(7); c.c.stroke()
    if kind=='dead':
        c.c.save(); c.c.translate(x,y-150*s); c.c.scale(1,-1); fish(c,0,0,.8*s,'gold'); c.c.restore()
        ell(c,x-67*s,y-137*s,24*s,24*s,(255,255,255),3)
        for d in (-1,1): c.l([(x-67*s-14*s,y-137*s-d*14*s),(x-67*s+14*s,y-137*s+d*14*s)],INK,8)
    elif kind: fish(c,x,y+10*s,(1.35 if kind=='wels' else .8)*s,kind)
    c.c.new_path(); c.c.arc(x,y,200*s,2.6,3.7); c.c.set_source_rgba(1,1,1,.7); c.c.set_line_width(14*s); c.c.stroke()
    ell(c,x,y-207*s,108*s,18*s,(190,225,240),5)

def room(c,where='wohn'):
    wall={'wohn':(238,178,96),'blau':(92,130,156),'tuer':(226,190,140)}[where]
    g=cairo.LinearGradient(0,0,W,H); g.add_color_stop_rgba(0,*rgb(dk(wall,1.1))); g.add_color_stop_rgba(1,*rgb(dk(wall,.72))); c.c.set_source(g); c.c.paint()
    c.p([(0,1480),(W,1480),(W,H),(0,H)],(128,78,52),6)
    for x in range(-200,1200,190): c.l([(x+120,1480),(x-80,H)],(100,60,40),5)
    if where=='tuer':
        c.r(230,230,850,1480,(112,72,52),12,9); c.r(290,300,790,1480,(70,110,150),8,6)
    else:
        for x,y,w_,h_,col in ((90,250,230,290,(120,170,150)),(760,330,220,220,(210,110,90))):
            c.r(x,y,x+w_,y+h_,(92,60,44),10,7); c.r(x+22,y+22,x+w_-22,y+h_-22,col,4,0); c.c.new_path(); ell(c,x+w_/2,y+h_/2,45,45,(246,226,190),0)
        c.r(390,200,680,230,(92,60,44),6,5); ell(c,450,170,40,32,(80,140,90),4); ell(c,500,155,34,46,(100,160,100),4); c.r(580,120,630,200,(190,90,70),8,5)
    c.glow(140,200,700,900,(255,236,180),.3)
def table(c,y=1400):
    c.r(-30,y,1110,y+70,(150,94,60),16,7); c.r(60,y+70,1020,H,(124,76,50),6,6)

def laptop(lines,typed,who='Du'):
    c=C(); room(c,'blau'); c.r(110,420,970,1190,(40,42,50),40,9); c.r(140,450,940,1160,(250,247,240),16,0)
    c.text(540,550,'Claude',74,(160,78,50),True); c.l([(190,590),(890,590)],(214,206,192),4)
    left=typed; y=690
    for ln in lines:
        c.text(180,y,ln[:max(0,left)],46,(30,30,34)); left-=len(ln); y+=72
    c.r(790,1045,890,1120,(200,104,70),18,0); c.l([(840,1102),(840,1064),(820,1084)],(255,255,255),9); c.l([(840,1064),(860,1084)],(255,255,255),9)
    c.p([(60,1200),(1020,1200),(1090,1520),(-10,1520)],(172,176,186),8)
    for row in range(4):
        for k in range(10-row%2): c.r(150+k*80+row%2*40-row*8,1235+row*62,220+k*80+row%2*40-row*8,1285+row*62,(60,62,72),8,0)
    for hx in (250,830): ell(c,hx,1600,130,100,(244,196,164),7); c.r(hx-120,1640,hx+120,H,(38,150,160),60,7)
    return c.np()
def answer(lines):
    c=C(); room(c,'blau'); c.r(90,380,990,1190,(40,42,50),40,9); c.r(120,410,960,1160,(250,247,240),16,0)
    c.text(540,510,'Claude',70,(160,78,50),True); c.l([(170,550),(910,550)],(214,206,192),4)
    c.r(160,610,920,640+len(lines)*88+30,(240,226,210),34,0); y=700
    for ln in lines: c.text(195,y,ln,54,(40,30,28)); y+=88
    c.p([(40,1200),(1040,1200),(1100,1520),(-20,1520)],(172,176,186),8)
    return c.np()
def solo(who,mouth,mood,look=0,bg='wohn',s=2.0,y=860):
    c=C(); room(c,bg); person(c,540,y,s,who,mouth,look,mood); return c.np()
def scene(k,mouth=0):
    if k.startswith('type'): return laptop(['Claude!! Der Fisch','meiner Freundin','ist TOT!'],{'type1':10,'type2':30,'type3':99}[k])
    if k=='dead':
        c=C(); room(c); person(c,270,720,1.05,'tom',mouth,.9,'shock'); table(c,1340); bowl(c,680,1130,1.05,'dead'); return c.np()
    if k=='tom_worry': return solo('tom',mouth,'worry')
    if k=='a1': return answer(['Oh nein, das tut','mir leid. Mein Rat:','Sag ihr die Wahrheit.'])
    if k=='tom_flat': return solo('tom',mouth,'flat')
    if k=='a2': return answer(['Bei Notlügen bin ich','keine große Hilfe.'])
    if k=='tom_happy': return solo('tom',mouth,'happy',bg='wohn')
    if k=='card':
        c=C((22,20,30)); c.text(540,860,'12 MINUTEN',120,(255,196,40),True); c.text(540,1020,'SPÄTER',120,(255,255,255),True); return c.np()
    if k=='new':
        c=C(); room(c); person(c,290,700,1.05,'tom',mouth,.9,'happy'); table(c,1340); bowl(c,680,1100,1.2,'wels'); return c.np()
    if k=='a3': return answer(['Tom.','Der hat einen','Schnurrbart.'])
    if k=='door':
        c=C(); room(c,'tuer'); person(c,540,850,1.3,'lea',mouth,0,'happy'); return c.np()
    if k in('lea_wels','lea_bowl'):
        c=C(); room(c); person(c,720,720,1.2,'lea',mouth,-1,'flat'); table(c,1340); bowl(c,340,1100,1.2,'wels'); return c.np()
    if k=='lea_flat': return solo('lea',mouth,'flat')
    if k=='lea_close': return solo('lea',mouth,'sly',s=2.6,y=940)
    if k=='lea_n': return solo('lea',mouth,'worry')
    if k=='tom_shock': return solo('tom',mouth,'shock',s=2.3,y=900)
    if k=='both':
        c=C(); room(c); person(c,290,820,1.15,'tom',0,1,'flat'); person(c,790,820,1.15,'lea',0,-1,'happy'); table(c,1400); bowl(c,540,1270,.65,'wels'); return c.np()
    if k=='a4': return answer(['Ihr zwei habt euch','wirklich verdient.'])
    if k=='end':
        c=C(); room(c,'blau'); table(c,1400); bowl(c,540,1150,1.25,'wels')
        c.glow(540,470,620,360,(10,10,20),.85); c.text(540,400,'Er weiß, was mit',76,center=True); c.text(540,500,'Bubbles passiert ist.',76,center=True); c.text(540,670,'Teil 2?',140,(255,196,40),True)
        return c.np()

d_='/home/claude/tts/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
exec("TTS="+m.split("\nTTS=")[1].split("\n")[0])
VOICE={'t':(7,1.12),'l':(3,1.04),'c':(9,1.0)}
def say(w,t):
    g=sherpa_onnx.GenerationConfig(); g.sid,g.speed=VOICE[w]; g.num_steps=16; g.extra={'lang':'de'}
    a=TTS.generate(t,g); x=np.array(a.samples)
    x=np.interp(np.arange(int(len(x)/a.sample_rate*R))*a.sample_rate/R,np.arange(len(x)),x); x/=np.abs(x).max()
    on=np.where(np.abs(x)>.025)[0]; x=x[max(0,on[0]-int(.04*R)):on[-1]+int(.12*R)]; return x*.85
# voice, [(phrase, pause)], scene, camera
S=[('t',[("Claude!",.15),("Der Fisch meiner Freundin ist tot!",.25)],'type','jump'),
('t',[("Sie kommt in zwanzig Minuten!",.3)],'dead','push'),
('c',[("Oh nein, das tut mir leid.",.3),("Mein Rat: Sag ihr die Wahrheit.",.4)],'a1','push'),
('t',[("Nächste Idee.",.6)],'tom_flat','jump'),
('c',[("Bei Notlügen bin ich keine große Hilfe.",.3)],'a2','push'),
('t',[("Egal.",.3),("Ich kauf einfach einen neuen!",.3)],'tom_happy','jump'),
(None,[],'card','jump'),
('t',[("Perfekt.",.3),("Sieht genauso aus.",.5)],'new','push'),
('c',[("Tom.",.45),("Der hat einen Schnurrbart.",.5)],'a3','jump'),
('l',[("Schaaatz!",.2),("Ich bin da!",.4)],'door','jump'),
('l',[("Seit wann",.6),("ist Bubbles ein Wels?",.8)],'lea_wels','push'),
('t',[("Er",.7),("hat trainiert.",.9)],'tom_worry','push'),
('l',[("Interessant.",.8),("Weil Bubbles seit Dienstag tot ist.",.7)],'lea_close','push'),
('t',[("WAS?!",.6)],'tom_shock','jump'),
('l',[("Der im Glas war schon der Ersatz.",.6)],'lea_n','push'),
('t',[("Du hast mich angelogen?!",.4)],'tom_shock','shake'),
('l',[("Claude meinte, ich soll es dir sagen.",.6)],'lea_flat','push'),
('t',[("Und?",.5)],'tom_flat','push'),
('l',[("Ich hab gesagt:",.5),("Nächste Idee.",.9)],'lea_close','jump'),
('c',[("Ihr zwei habt euch wirklich verdient.",.5)],'a4','push'),
(None,[],'end','push'),
]
preview='preview' in sys.argv
def chunks(t):
    w=t.split(); out=[]
    while w:
        n=2 if len(w) in(2,4) else 3
        out.append(w[:n]); w=w[n:]
    return out
exec(m[m.index('cache={}'):m.index('bases={}')])
if not preview:
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','silent.mp4'],stdin=subprocess.PIPE)
bases={}
def get(k,mo):
    if (k,mo) not in bases: bases[k,mo]=scene(k,mo)
    return bases[k,mo]
T=0;clips=[];starts=[];stills=[];rnd=random.Random(2)
for who,text,k,cam in S:
    segs=[]; off=.06
    for ph,pause in text:
        x=None if preview else say(who,ph); L=1.5 if preview else len(x)/R
        ch=chunks(ph); acc=np.cumsum([0]+[len(w)+1 for c_ in ch for w in c_]); segs.append((off,L,ch,acc/acc[-1],x)); off+=L+pause
    dur=round((off if who else (1.1 if k=='card' else 3.2))*30)/30
    starts.append(T)
    for o,L,_,_,x in segs: clips.append((T+o,x,who))
    N=round(dur*FPS)
    for i in ([int(N*.6)] if preview else range(N)):
        t=i/FPS; u=i/N; z,dx,dy=1.04,0,math.sin(i*.1)*5
        cur=[g for g in segs if t>=g[0]]
        mouth=0
        if cur and not preview:
            o,L,_,_,x=cur[-1]; j=int((t-o)*R)
            if j<len(x): mouth=int(np.abs(x[j:j+1470]).mean()>.07)
        kk=k
        if k=='type': kk='type%d'%(1 if u<.2 else 2 if u<.5 else 3)
        base=get(kk,mouth if not k.startswith(('a','type','card','end','both')) else 0)
        if cam=='push': z=1.02+.09*u
        if cam=='jump': z=1.04+.16*max(0,1-t*5)+.03*u
        if cam=='shake': z=1.12; dx=rnd.uniform(-18,18); dy=rnd.uniform(-12,12)
        cx=min(max(540+dx,540/z),W-540/z); cy=min(max(940+dy,960/z),H-960/z)
        im=cv2.warpAffine(base,np.float32([[z,0,540-z*cx],[0,z,960-z*cy]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
        if cur:
            o,L,ch,acc,_=cur[-1]
            if t<o+L+.4:
                idx=max(0,min(int(np.searchsorted(acc,min((t-o)/L,.999),side='right'))-1,len(acc)-2)); n=0
                for c_ in ch:
                    if idx<n+len(c_):
                        col,inv=cap(c_,idx-n,{'l':(255,150,190),'c':(255,170,110),'t':(110,230,255)}[who])
                        reg=im[1540:1690]; reg[:]=(reg*inv+col).astype(np.uint8); break
                    n+=len(c_)
        if i==int(N*.6): stills.append(cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA))
        if not preview: p.stdin.write(im.tobytes())
    T+=dur
while len(stills)%7: stills.append(np.zeros((480,270,3),np.uint8))
Image.fromarray(np.vstack([np.hstack(stills[i:i+7]) for i in range(0,len(stills),7)])).save('chk.jpg')
if preview: sys.exit()
p.stdin.close(); assert p.wait()==0
a=np.zeros(int(T*R)+R); v=a.copy(); rng=np.random.default_rng(4)
tt=lambda d:np.arange(int(d*R))/R
def add(b,t,s,g=1):
    i=int(t*R); j=min(len(b),i+len(s)); b[i:j]+=s[:j-i]*g
def noise(d,k):
    x=np.convolve(rng.standard_normal(int(d*R)),np.ones(k)/k,'same'); return x/np.abs(x).max()
def tone(f,d,dec): t=tt(d); return np.sin(2*np.pi*f*t)*np.exp(-t*dec)*np.minimum(1,t*300)*np.minimum(1,(d-t)*80)
def pluck(m_,d=.35): f=440*2**((m_-69)/12); return tone(f,d,11)+.3*tone(2*f,d,16)
# light comedy pizzicato, stops for the dramatic reveal
t0=0;j=0; bass=(48,55,52,55,53,57,55,50)
while t0<T-3.2:
    if not (starts[10]<=t0<starts[15]):
        add(a,t0,pluck(bass[j%8]),.14)
        if j%2: add(a,t0,pluck(bass[j%8]+19,.2),.05)
    t0+=.3; j+=1
for i in (1,13): add(a,starts[i],tone(55,1.2,3)+.3*noise(1.2,10)*np.exp(-tt(1.2)*6),.55)
for i in (6,13): add(a,max(0,starts[i]-.15),noise(.3,8)*np.sin(np.pi*tt(.3)/.3)**2,.25)
for i in (2,4,8,19): add(a,starts[i],tone(880,.25,12),.16); add(a,starts[i]+.09,tone(1318,.35,10),.14)
add(a,starts[9]-.1,tone(659,.8,4),.3); add(a,starts[9]+.22,tone(523,1.0,3.5),.3)
for i in (3,11,17):
    add(a,starts[i+1]-.45,pluck(43,.45),.45)
for k_ in np.arange(starts[10],starts[13],.85): add(a,k_,tone(52,.25,16),.5); add(a,k_+.18,tone(47,.25,18),.35)
for n_,m_ in enumerate((72,76,79,84)): add(a,T-3.2+n_*.14,pluck(m_,.6),.25)
add(a,T-2.0,tone(41,1.8,1.8),.5)
for k_ in np.arange(.1,1.8,.09): add(a,k_,noise(.02,4)*np.exp(-tt(.02)*200),.18)
for t0,x,who in clips: add(v,t0,x)
duck=np.convolve((np.abs(v)>.02).astype(float),np.ones(4410)/4410,'same'); a*=1-.45*np.clip(duck*3,0,1)
a=np.tanh((a+v)[:int(T*R)]*1.1)*.9
w=wave.open('a.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
subprocess.run('ffmpeg -y -v error -i silent.mp4 -i a.wav -c:v copy -c:a aac -b:a 160k -af loudnorm=I=-15:TP=-1.5 -ar 44100 -movflags +faststart -shortest "Claude und der Fisch.mp4"',shell=True,check=True)
print(T)
