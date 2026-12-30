# Pilotfolge "Dreh dich nicht um"
VOICES={'nina':dict(sid=1,speed=1.02),'tel':dict(sid=1,speed=.96,phone=1,pitch=97)}
SHOTS=[
 dict(id='hook',vor=.12,lines=[('tel','Dreh dich nicht um.',.45),('tel','Und lauf.',.35)]),
 dict(id='schulter',lines=[('nina','Wer ist da?',.3,'ruhig'),('tel','Hinter dir steht ein Mann.',.45)]),
 dict(id='display',lines=[('nina','Woher haben Sie meine Nummer?',.35),('tel','Es ist auch meine.',.7,'ruhig')]),
 dict(id='augen',lines=[('tel','Ich bin du.',.4,'ruhig'),('tel','In vier Minuten.',.5,'ruhig')]),
 dict(id='licht',vor=2.0,lines=[('tel','Lauf!',.25,'schrei')]),
 dict(id='rennen1',vor=.7,lines=[('tel','Schneller!',.5,'schrei'),('nina','Er kommt näher!',.5,'schrei')]),
 dict(id='rennen2',vor=.9,lines=[('tel','Links! Zwischen die Autos!',.6,'schrei')]),
 dict(id='ducken',vor=.7,lines=[('tel','Nicht atmen.',.7,'fluestern')]),
 dict(id='schuhe',vor=1.0,lines=[('tel','Drei.',.6,'fluestern'),('tel','Zwei.',.6,'fluestern'),('tel','Eins.',.9,'fluestern')]),
 dict(id='hupe',vor=.35,lines=[('tel','Jetzt!',.45,'schrei')]),
 dict(id='rennen3',vor=.5,lines=[('nina','Da ist die Tür!',.4,'schrei'),('tel','Sie ist zu.',.5,'ruhig')]),
 dict(id='tuer',vor=.6,lines=[('nina','Nein! Nein, nein!',.35,'schrei'),('tel','Für dich war sie immer zu.',.6,'ruhig')]),
 dict(id='mann',vor=.5,lines=[('nina','Wie bist du rausgekommen?',.4),('tel','Jemand ist für mich gerannt.',.7,'ruhig')]),
 dict(id='doppel',vor=1.5,lines=[('nina','Das bin ja ich.',.6,'fluestern')]),
 dict(id='wahl',vor=1.7,lines=[('tel','Hallo?',.35),]),
 dict(id='ende',vor=1.0,lines=[]  ,min=1.0),
]
def sound(M,K,S,T):
    a=lambda i:S[i]['start'];e=lambda i:S[i]['start']+S[i]['dur'];ln=lambda i,k:a(i)+S[i]['lines'][k]['t']
    steps=lambda t0,t1,p,h=1,g=.5,pan=0,rev=.5:[M.put('fx',t0+i*p,K.step(h),g*(1-.15*(i%2)),pan+(.08 if i%2 else -.08),rev) for i in range(int((t1-t0)/p))]
    hum=K.pad(T,[50,100.3,150.6]);M.put('mu',0,hum,.05);M.put('mu',0,K.pad(e('licht'),[55,58.3,82.4]),.3)
    M.put('fx',0,K.boom(),.8,0,.3);M.put('fx',ln('hook',1)-.1,K.braam(),.35,0,.3)
    steps(0,e('schulter'),.6,1,.28);M.put('fx',ln('display',1),K.boom(),.45)
    M.put('mu',a('augen')-.1,K.braam(3.2),.4);M.put('fx',a('licht')-1.4,K.riser(1.4),.22)
    for i in range(6):M.put('fx',a('licht')+.12+i*.33,K.clunk(),.45+.09*i,(-1)**i*.25,.55)
    M.put('fx',ln('licht',0),K.boom(),.9,0,.3)
    for i,j in(('rennen1','rennen2'),('rennen3','rennen3')):
        t0,t1=a(i),e(j);M.put('mu',t0,K.pulse(t1-t0,150),.42);steps(t0,t1,.35,1,.55);steps(t0+.13,t1,.30,.5,.3,-.3,.8)
        n=0
        while t0+n*.7<t1:M.put('fx',t0+n*.7,K.breath(.3),.32);M.put('fx',t0+n*.7+.36,K.breath(.26,False),.2);n+=1
        M.put('fx',t0-.1,K.whoosh(),.4)
    for i in range(7):M.put('fx',a('rennen1')+.4+i*.52,K.clunk(),.3,(-1)**i*.4,.6)
    for i in range(5):M.put('fx',a('rennen2')+.1+i*1.115/2,K.whoosh(.3),.22,(-1)**i*.6)
    M.put('fx',a('ducken'),K.boom(),.7,0,.4);t=a('ducken')+.3;g=.62
    while t<e('schuhe')-.7:M.put('fx',t,K.heart(),.75);t+=g
    M.put('fx',a('ducken')+.15,K.breath(.4,False),.3)
    p=.62
    for i in range(int((e('ducken')-a('ducken'))/p)):M.put('fx',a('ducken')+.3+i*p,K.step(1.4),.28+.05*i,-.6+.1*i,.9)
    for i in range(4):M.put('fx',a('schuhe')+.25+i*p,K.step(1.6),.62,-.4+.2*i,.9)
    M.put('mu',a('ducken'),K.pad(e('schuhe')-a('ducken'),[55,58.3]),.35)
    for i in range(3):M.put('fx',a('hupe')+.02+i*.42,K.horn(.24),.55,.35,.6)
    M.put('fx',a('hupe'),K.boom(),.8,0,.3);M.put('fx',a('tuer')+.05,K.clunk(),1.1,0,.8);M.put('fx',a('tuer')+.05,K.boom(),.9)
    for i in range(3):M.put('fx',a('tuer')+.6+i*.4,K.clunk(),.5,0,.7)
    M.put('mu',ln('tuer',1)-.2,K.braam(3.4,32.7),.5)
    for i in range(int((e('mann')-a('mann'))/.62)):M.put('fx',a('mann')+.2+i*.62,K.step(1.6),.5,0,.9)
    M.put('mu',a('mann'),K.pad(T-a('mann'),[55,65.4,82.4,110]),.4);M.put('fx',a('doppel')+.55,K.clunk(),.6,0,.8);M.put('mu',a('doppel')+.6,K.pad(4,[220,233.1,329.6]),.13)
    M.put('fx',a('wahl')+.15,K.ring(1.1),.2,.3,.9);M.put('fx',e('ende')-1.1,K.riser(1.1),.4)
    for i in range(6):M.put('fx',a('doppel')+.2+i*.95,K.heart(),.5)
def STILLE(S):
    s=S['schuhe'];t=s['start']+s['lines'][2]['t']+s['lines'][2]['d']+.12;return [(t,s['start']+s['dur'])]
