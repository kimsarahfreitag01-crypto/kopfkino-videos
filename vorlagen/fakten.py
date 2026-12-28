import math,random,subprocess,sys,wave,glob
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import sherpa_onnx
W,H,FPS,R=1080,1920,30,44100
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def F(s): return ImageFont.truetype(FB,s)
d_='/home/claude/tts/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
TTS=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(num_threads=4,supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=d_+'duration_predictor.int8.onnx',text_encoder=d_+'text_encoder.int8.onnx',vector_estimator=d_+'vector_estimator.int8.onnx',vocoder=d_+'vocoder.int8.onnx',tts_json=d_+'tts.json',unicode_indexer=d_+'unicode_indexer.bin',voice_style=d_+'voice.bin'))))
# narrator, mother, wax copy: (speaker id, speed)
VOICE={'n':(7,1.16),'f':(3,1.08),'w':(9,.98)}
def say(w,t):
    g=sherpa_onnx.GenerationConfig(); g.sid,g.speed=VOICE[w]; g.num_steps=16; g.extra={'lang':'de'}
    a=TTS.generate(t,g); x=np.array(a.samples)
    x=np.interp(np.arange(int(len(x)/a.sample_rate*R))*a.sample_rate/R,np.arange(len(x)),x); return x/np.abs(x).max()*.85

def chunks(t):
    w=t.split(); out=[]
    while w:
        n=2 if len(w)==4 or len(w)==2 else 3
        out.append(w[:n]); w=w[n:]
    return out
def caption(im,words,cur,col):
    d=ImageDraw.Draw(im); size=68; f=F(size)
    while d.textlength(' '.join(words),font=f)>940: size-=4; f=F(size)
    x=540-d.textlength(' '.join(words),font=f)/2
    for i,w in enumerate(words):
        d.text((x,1360),w,font=f,fill=col if i==cur else (255,255,255),anchor='lm',stroke_width=9,stroke_fill=(0,0,0))
        x+=d.textlength(w+' ',font=f)

INK=(20,14,22)
YE,WH,RE=(255,210,50),(255,255,255),(255,75,60)
def txt(d,x,y,t,s,c=WH): d.text((x,y),t,font=F(s),fill=c,anchor='mm',stroke_width=max(4,s//14),stroke_fill=(0,0,0))
def bg(top,bot):
    g=np.linspace(0,1,H)[:,None,None]
    return Image.fromarray(np.repeat((np.array(top)*(1-g)+np.array(bot)*g),W,1).astype(np.uint8))
BG={'hook':bg((60,20,90),(10,8,26)),'venus':bg((10,10,34),(2,2,8)),'okto':bg((12,80,130),(2,18,40)),'time':bg((110,70,30),(22,12,8)),'ox':bg((34,70,56),(8,18,16)),'end':bg((90,20,40),(16,6,14))}
ST=random.Random(5); STARS=[(ST.randrange(W),ST.randrange(H),ST.randrange(2,6)) for _ in range(150)]

def heartless(): pass
def scene(k,t,u,o):
    im=BG[{'hook':'hook','shark':'okto','wombat':'time','fruit':'ox','end':'end'}[k]].copy(); d=ImageDraw.Draw(im); pop=1-max(0,1-t*4)**3
    if k=='hook':
        for i in range(12):
            a=t*.6+i*math.pi/6; d.polygon([(540,760),(540+1600*math.cos(a),760+1600*math.sin(a)),(540+1600*math.cos(a+.22),760+1600*math.sin(a+.22))],fill=(82,32,118))
        txt(d,540,720,"?!",int(150+350*pop),YE)
    elif k=='shark':
        x=540+math.sin(t*1.3)*60; y=640+math.sin(t*2)*25; tail=math.sin(t*7)*35
        d.polygon([(x-240,y),(x-420,y-150+tail),(x-360,y+tail*.5),(x-410,y+110+tail)],fill=(96,120,140),outline=INK,width=8)
        d.polygon([(x-60,y-90),(x+10,y-260),(x+90,y-95)],fill=(96,120,140),outline=INK,width=8)
        d.ellipse([x-290,y-120,x+370,y+120],fill=(120,148,168),outline=INK,width=8)
        d.chord([x-260,y-100,x+350,y+112],10,170,fill=(222,230,235))
        d.ellipse([x+240,y-55,x+280,y-15],fill=INK); d.polygon([(x+40,y+60),(x-40,y+210),(x+130,y+100)],fill=(96,120,140),outline=INK,width=8)
        for i in range(3): d.arc([x+120+i*35,y-40,x+170+i*35,y+60],120,240,fill=INK,width=6)
        txt(d,540,230,"HAI",130,YE)
        if o.get('n'): txt(d,540,1010,"Haie: ca. 450 Mio. Jahre",58); txt(d,540,1110,"Bäume: ca. 385 Mio. Jahre",58,(120,235,140))
    elif k=='wombat':
        d.rectangle([0,940,W,1000],fill=(96,64,36))
        d.ellipse([250,520,800,930],fill=(150,112,82),outline=INK,width=9)
        for x in (610,760): d.ellipse([x,420,x+90,530],fill=(150,112,82),outline=INK,width=8)
        d.ellipse([560,450,900,760],fill=(162,124,92),outline=INK,width=9)
        for x in (650,790):
            d.ellipse([x-20,560,x+20,600],fill=INK); d.ellipse([x-8,568,x+2,578],fill=WH)
        d.ellipse([680,610,790,690],fill=(70,48,44),outline=INK,width=6)
        for x in (300,450,620): d.rounded_rectangle([x,870,x+110,945],30,fill=(120,88,64),outline=INK,width=8)
        txt(d,540,230,"WOMBAT",130,YE)
        if o.get('n'):
            for i,(x,y) in enumerate(((60,860),(150,860),(105,775))):
                if t>i*.35:
                    fall=max(0,1-(t-i*.35)*4)*-400
                    d.rectangle([x,y+fall,x+80,y+80+fall],fill=(104,70,38),outline=INK,width=7)
            txt(d,540,1110,"Würfelförmig. Wirklich.",64,WH)
    elif k=='fruit':
        def banana(cx,cy):
            pts=[(cx+240*math.cos(a),cy-110+240*math.sin(a)) for a in np.linspace(.35,2.75,30)]
            d.line(pts,fill=INK,width=132,joint='curve'); d.line(pts,fill=(255,214,50),width=112,joint='curve')
            for p_ in (pts[0],pts[-1]): d.ellipse([p_[0]-32,p_[1]-32,p_[0]+32,p_[1]+32],fill=(100,70,30))
        def straw(cx,cy):
            d.polygon([(cx-160,cy-80),(cx-90,cy-140),(cx+90,cy-140),(cx+160,cy-80),(cx+80,cy+100),(cx,cy+180),(cx-80,cy+100)],fill=(220,50,60),outline=INK,width=9)
            for i in range(14): x=cx-90+(i*67)%180; y=cy-90+(i*41)%180; d.ellipse([x-7,y-10,x+7,y+10],fill=(255,220,120))
            d.polygon([(cx-110,cy-150),(cx-30,cy-135),(cx,cy-210),(cx+30,cy-135),(cx+110,cy-150),(cx+40,cy-100),(cx-40,cy-100)],fill=(60,150,70),outline=INK,width=7)
        banana(340,600); straw(840,600)
        if o.get('n'):
            txt(d,340,900,"BEERE",90,(110,240,130)); 
            if t>.9 or o['n']>1: txt(d,840,900,"KEINE",80,RE); txt(d,840,1000,"Beere",80,RE)
        else: txt(d,540,230,"BEERE?",130,YE)
    elif k=='end':
        txt(d,540,520,"Welcher Fakt",90); txt(d,540,640,"war der verrückteste?",74)
        for i,n in enumerate("123"):
            x=260+i*280; r=90+14*math.sin(t*5-i); d.ellipse([x-r,930-r,x+r,930+r],fill=YE,outline=INK,width=8); d.text((x,930),n,font=F(100),fill=INK,anchor='mm')
        txt(d,540,1170,"Folge für mehr",70,RE)
    if o.get('num'):
        d.rounded_rectangle([50,60,250,150],30,fill=RE); d.text((150,105),o['num'],font=F(52),fill=WH,anchor='mm')
    return im
S=[('n',"Diese drei Fakten glaubt dir wirklich niemand.",'hook',{}),
('n',"Haie sind älter als Bäume!",'shark',{'num':'1/3'}),
('n',"Sie schwammen schon durch die Meere, als es noch keinen einzigen Baum gab.",'shark',{'num':'1/3','n':1}),
('n',"Nummer zwei ist völlig absurd.",'wombat',{'num':'2/3'}),
('n',"Wombats machen Kot in Würfelform. Ihr Darm formt die Ecken!",'wombat',{'num':'2/3','n':1}),
('n',"Und jetzt zu deinem Obstsalat.",'fruit',{'num':'3/3'}),
('n',"Botanisch ist die Banane eine Beere. Die Erdbeere aber nicht!",'fruit',{'num':'3/3','n':1}),
('n',"Welcher Fakt war der verrückteste?",'end',{}),
]
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','silent.mp4'],stdin=subprocess.PIPE)
T=0;clips=[];starts=[];stills=[]
for who,text,k,o in S:
    x=say(who,text); L=len(x)/R; dur=round((L+(.3 if k!='end' else 2.2))*30)/30
    clips.append((T+.06,x)); starts.append(T); ch=chunks(text)
    weights=[len(w)+1 for c_ in ch for w in c_]; acc=np.cumsum([0]+weights)/sum(weights); N=round(dur*FPS)
    for i in range(N):
        t=i/FPS; im=scene(k,t,i/N,o); z=1.02+.04*i/N+.12*max(0,1-t*6)
        cw,chh=W/z,H/z; im=im.resize((W,H),Image.BILINEAR,box=(540-cw/2,800-800/z,540+cw/2,800-800/z+chh))
        if k!='end':
            idx=min(int(np.searchsorted(acc,min(max((t-.06)/L,0),.999),side='right'))-1,len(weights)-1); n=0
            for c_ in ch:
                if idx<n+len(c_): caption(im,c_,idx-n,YE); break
                n+=len(c_)
        if i==int(N*.8): stills.append(im.resize((270,480)))
        p.stdin.write(im.tobytes())
    T+=dur
p.stdin.close(); assert p.wait()==0
g=Image.new('RGB',(1620,960))
for i,s in enumerate(stills): g.paste(s,((i%6)*270,(i//6)*480))
g.save('chk.jpg')
a=np.zeros(int(T*R)+R); v=a.copy(); rng=np.random.default_rng(4)
tt=lambda d:np.arange(int(d*R))/R
def add(b,t,s,g=1):
    i=int(t*R); j=min(len(b),i+len(s)); b[i:j]+=s[:j-i]*g
def tone(f,d,dec): t=tt(d); return np.sin(2*np.pi*f*t)*np.exp(-t*dec)*np.minimum(1,t*150)
def noise(d,k):
    x=np.convolve(rng.standard_normal(int(d*R)),np.ones(k)/k,'same'); return x/np.abs(x).max()
beat=60/112
for n,k in enumerate(np.arange(0,T-.3,beat/2)):
    if n%2==0: add(a,k,tone(55,.25,18),.35)
    add(a,k,noise(.04,3)*np.exp(-tt(.04)*90),.04)
    add(a,k,tone([220,262,330,294][(n//8)%4],.2,16),.07)
for s in starts[1:]: add(a,max(0,s-.15),noise(.3,10)*np.sin(np.pi*tt(.3)/.3)**3,.22)
for i in (1,3,5): add(a,starts[i],tone(880,.5,7)+tone(1320,.5,8),.16)
for t0,x in clips: add(v,t0,x)
duck=np.convolve((np.abs(v)>.02).astype(float),np.ones(4410)/4410,'same'); a*=1-.45*np.clip(duck*3,0,1)
a=np.tanh((a+v)[:int(T*R)]*1.1)*.9
w=wave.open('a.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
subprocess.run('ffmpeg -y -v error -i silent.mp4 -i a.wav -c:v copy -c:a aac -b:a 160k -af loudnorm=I=-15:TP=-1.5 -ar 44100 -movflags +faststart -shortest "3 Fakten die niemand glaubt.mp4"',shell=True,check=True)
print(T)
