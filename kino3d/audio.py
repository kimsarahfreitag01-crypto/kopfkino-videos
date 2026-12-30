# Kopfkino Ton: Stimmen + Timeline (timeline.json) und fertige Stereo-Mischung (a.wav). Aufruf: python3 audio.py story.py
import os,hashlib,sys,json,wave,importlib.util,numpy as np,sherpa_onnx
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,lfilter,resample_poly
R=44100;FPS=30;rng=np.random.default_rng(4)
sp=importlib.util.spec_from_file_location('story',sys.argv[1]);ST=importlib.util.module_from_spec(sp);sp.loader.exec_module(ST)
d='/home/claude/tts/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
TTS=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(num_threads=2,supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin'))))
sos=lambda k,f,o=2:butter(o,f,k,fs=R,output='sos')
F=lambda x,k,f,o=2:sosfilt(sos(k,f,o),x)
tt=lambda s:np.arange(int(s*R))/R
def whisper(x):
    # Stimme in echtes Fluestern umrechnen: Klangform behalten, Stimmton durch Rauschen ersetzen
    n=1024;h=256;w=np.hanning(n);o=np.zeros(len(x)+n);p=26;y=np.append(x[0],x[1:]-.9*x[:-1])
    for i in range(0,len(y)-n,h):
        s=y[i:i+n]*w;r=np.correlate(s,s,'full')[n-1:n+p];
        if r[0]<1e-5: continue
        from scipy.linalg import solve_toeplitz
        r=r*np.exp(-.5*(2*np.pi*60/R*np.arange(p+1))**2);r[0]*=1.0005;a=solve_toeplitz(r[:-1],r[1:]);g=np.sqrt(max(r[0]-a@r[1:],1e-9))
        o[i:i+n]+=lfilter([1],np.append(1,-a),rng.standard_normal(n)*g/np.sqrt(n))*w
    o=F(o[:len(x)],'highpass',350);return o/np.abs(o).max()
def comp(x,th=.18,ra=3.5):
    e=np.sqrt(lfilter([.0015],[1,-.9985],x*x)+1e-9);g=np.where(e>th,(e/th)**(1/ra-1),1);x=x*g;return x/np.abs(x).max()
def take(key,text,g):
    # Aufnahmen merken: jede neue Aufnahme waere minimal anders lang, dann passten fertige Szenen nicht mehr zum Ton
    f='stimmen/'+hashlib.md5(key.encode()).hexdigest()+'.npy'
    if not os.path.exists(f):os.makedirs('stimmen',exist_ok=True);np.save(f,np.array(TTS.generate(text,g).samples))
    return np.load(f)
def say(who,text,mode=''):
    v=ST.VOICES[who];sp=v['speed']*({'schrei':1.12,'fluestern':.88,'ruhig':.9}.get(mode,1))
    g=sherpa_onnx.GenerationConfig();g.sid=v['sid'];g.speed=sp;g.num_steps=32;g.extra={'lang':'de'};x=take(f"{v['sid']}_{sp:.3f}_{text}",text,g);x/=np.abs(x).max()
    on=np.where(np.abs(x)>.03)[0];x=x[max(0,on[0]-1200):on[-1]+4000];f=400;x[:f]*=np.linspace(0,1,f);x[-2000:]*=np.linspace(1,0,2000)
    if mode=='schrei':x=resample_poly(x,24,25)
    if v.get('pitch'):x=resample_poly(x,100,v['pitch'])
    x=F(x,'highpass',85);dry=x.copy()
    if mode=='fluestern':x=whisper(x)*.7+x*.42
    else:x=x+.35*F(x,'bandpass',[2500,6000])+.18*F(x,'bandpass',[110,260])
    x=comp(x)
    if mode=='schrei':x=np.tanh(x*2.2);x/=np.abs(x).max()
    if v.get('phone'):x=F(F(x,'highpass',380,3),'lowpass',3500,3);x=np.tanh(x*2.4);x=x/np.abs(x).max()*.8+rng.standard_normal(len(x))*.006
    return x*{"fluestern":.8,'schrei':.95}.get(mode,.82),dry
T=0;shots=[];V=[]
for s in ST.SHOTS:
    t=s.get('vor',.15);L=[]
    for l in s['lines']:
        who,text,pause=l[:3];mode=l[3] if len(l)>3 else '';x,dry=say(who,text,mode);D=len(x)/R;ws=text.split();c=np.cumsum([0]+[len(w)+1.5+(2.5 if w[-1] in ',.!?' else 0) for w in ws]);c=c/c[-1]*(D-.08)
        e=np.array([np.sqrt(np.mean(dry[int(i*R/FPS):int((i+1)*R/FPS)+1]**2)) if int(i*R/FPS)<len(dry) else 0 for i in range(int(D*FPS)+1)]);e=(e/max(e.max(),1e-6))
        L.append(dict(who=who,text=text,mode=mode,t=round(t,3),d=round(D,3),words=[[w,round(c[i],3),round(c[i+1],3)] for i,w in enumerate(ws)],env=[round(float(q),2) for q in e]));V.append((T+t,x,who,mode));t+=D+pause
    dur=round(max(t+s.get('nach',0),s.get('min',0))*FPS)/FPS;shots.append(dict(id=s['id'],start=round(T,4),dur=round(dur,4),lines=L));T+=dur
json.dump(dict(total=T,shots=shots),open('timeline.json','w'),ensure_ascii=False)
for s in shots:print(f"{s['start']:6.2f} {s['dur']:5.2f} {s['id']:9s}",' | '.join(f"{l['who']}@{l['t']:.2f}: {l['text']}" for l in s['lines']))
print('Gesamt',round(T,2))
if 'nur' in sys.argv:sys.exit()
N=int(T*R)+R
class Mix:
    def __init__(s):s.fx=np.zeros((N,2));s.mu=np.zeros((N,2));s.vo=np.zeros((N,2));s.send=np.zeros(N)
    def put(s,bus,t,x,g=1,pan=0,rev=0):
        i=int(max(t,0)*R);n=min(len(x),N-i)
        if n<=0:return
        b=getattr(s,bus);l,r=np.sqrt((1-pan)/2)*1.414,np.sqrt((1+pan)/2)*1.414;b[i:i+n,0]+=x[:n]*g*l;b[i:i+n,1]+=x[:n]*g*r;s.send[i:i+n]+=x[:n]*g*rev
M=Mix()
nz=lambda s:rng.standard_normal(int(s*R))
class K:  # Klangbausteine
    R=R;tt=staticmethod(tt);F=staticmethod(F);nz=staticmethod(nz)
    @staticmethod
    def boom(s=1.8):t=tt(s);x=np.sin(2*np.pi*(38*t+22*(1-np.exp(-t*9))/9*4))*np.exp(-t*2.6)+.5*F(nz(s),'lowpass',240)*np.exp(-t*9);return np.tanh(x*1.6)
    @staticmethod
    def step(h=1.):t=tt(.16);return (F(nz(.16),'bandpass',[90,420])*2.2*np.exp(-t*42)+F(nz(.16),'bandpass',[1500,5200])*.55*h*np.exp(-t*95))
    @staticmethod
    def clunk():t=tt(.7);return np.tanh(3*(F(nz(.7),'bandpass',[180,900])*np.exp(-t*28)+.6*np.sin(2*np.pi*61*t)*np.exp(-t*9)+.12*np.sin(2*np.pi*2210*t)*np.exp(-t*30)))*.7
    @staticmethod
    def riser(s=1.6):t=tt(s);return F(nz(s),'bandpass',[400,5000])*(t/s)**3+.3*np.sin(2*np.pi*(120*t+260*t*t/s))*(t/s)**2
    @staticmethod
    def whoosh(s=.45):t=tt(s);return F(nz(s),'bandpass',[250,2400])*np.sin(np.pi*t/s)**2
    @staticmethod
    def heart(g=1):
        t=tt(.5);b=lambda f:np.sin(2*np.pi*f*t)*np.exp(-t*14);x=np.zeros(int(.8*R));x[:len(t)]+=b(52);i=int(.2*R);x[i:i+len(t)]+=.7*b(46);return x*g
    @staticmethod
    def breath(s=.32,out=True):t=tt(s);return F(nz(s),'bandpass',[700 if out else 1200,3200 if out else 5200])*np.sin(np.pi*t/s)**1.5*.5
    @staticmethod
    def horn(s=.5):t=tt(s);return np.tanh(sum(np.sign(np.sin(2*np.pi*f*t))*.4 for f in(415,523)))*np.minimum(1,np.minimum(t*60,(s-t)*40))*.6
    @staticmethod
    def ring(s=1.):t=tt(s);return (np.sin(2*np.pi*1318*t)+.6*np.sin(2*np.pi*1661*t))*(np.sin(2*np.pi*11*t)>0)*np.minimum(1,(s-t)*20)*.3
    @staticmethod
    def braam(s=2.6,f=36.7):t=tt(s);x=sum(2*((f*k*t*(1+.002*j))%1)-1 for k in(1,2,3) for j in(-1,0,1));return np.tanh(F(x,'lowpass',520)*.5)*np.minimum(1,t*30)*np.exp(-t*1.3)
    @staticmethod
    def pad(s,fs):t=tt(s);x=sum(np.sin(2*np.pi*f*t*(1+j*.0018)+j)+.3*np.sin(4*np.pi*f*t+j) for f in fs for j in(-1,0,1));return x/len(fs)/3*np.minimum(1,np.minimum(t/1.2,(s-t)/.8))
    @staticmethod
    def pulse(s,bpm=140,f=55):
        x=np.zeros(int(s*R)+R);st=60/bpm/2;i=0
        while i*st<s:
            t=tt(st);n=f*(1,1,1,1.189,1,1,1.335,1.189)[i%8];y=np.tanh(F(2*((n*t)%1)-1,'lowpass',420+260*(i%4==0))*1.8)*np.exp(-t*7);k=int(i*st*R);x[k:k+len(y)]+=y
            if i%2==0:t=tt(.22);x[k:k+len(t)]+=1.1*np.sin(2*np.pi*(46*t+60*(1-np.exp(-t*30))/30))*np.exp(-t*13)
            if i%2==1:t=tt(.05);x[k:k+len(t)]+=.16*F(nz(.05),'highpass',7000)*np.exp(-t*70)
            i+=1
        return x[:int(s*R)]*np.minimum(1,(s-tt(s)[:int(s*R)])*8)
S={s['id']:s for s in shots}
for t,x,who,mode in V:M.put('vo',t,x,1,0,.07 if ST.VOICES[who].get('phone') else (.22 if mode!='fluestern' else .1))
ST.sound(M,K,S,T)
# Raumhall (Parkhaus), stereo
n=int(1.9*R);env=np.exp(-np.arange(n)/R*3.4);ir=[F(rng.standard_normal(n),'lowpass',4200)*env for _ in(0,1)]
wet=np.stack([fftconvolve(M.send,i/np.sqrt((i*i).sum()))[:N] for i in ir],1)
act=np.convolve((np.abs(M.vo[:,0])>.03).astype(float),np.ones(6000)/6000,'same');duck=(1-.45*np.clip(act*3,0,1))[:,None]
out=M.vo*1.0+wet*.8+M.fx*(.55+.45*duck)+M.mu*duck
for a,b in getattr(ST,'STILLE',lambda S:[])(S):
    i,j=int(a*R),int(b*R);out[i:j]*=.05
out=np.tanh(out[:int(T*R)]*1.05)*.93
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((out*32767).astype(np.int16).tobytes());w.close()
