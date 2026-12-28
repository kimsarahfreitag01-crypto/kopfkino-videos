import math,random,subprocess,sys,wave
import numpy as np, cv2, cairocffi as cairo
from PIL import Image,ImageDraw,ImageFont
import sherpa_onnx
W,H,FPS,R=1080,1920,30,44100
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F=lambda s:ImageFont.truetype(FB,s)
INK=(28,14,16)
def rgb(c,a=1): return (c[0]/255,c[1]/255,c[2]/255,a)
class C:
    def __init__(s,bg=(0,0,0)):
        s.s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); s.c=cairo.Context(s.s); s.c.set_source_rgba(*rgb(bg)); s.c.paint()
        s.c.set_line_join(cairo.LINE_JOIN_ROUND); s.c.set_line_cap(cairo.LINE_CAP_ROUND)
    def path(s,pts,close=True):
        s.c.move_to(*pts[0])
        for q in pts[1:]: s.c.line_to(*q)
        if close: s.c.close_path()
    def fill(s,f,w):
        s.c.set_source_rgba(*rgb(f))
        if w: s.c.fill_preserve(); s.c.set_source_rgba(*rgb(INK)); s.c.set_line_width(w); s.c.stroke()
        else: s.c.fill()
    def p(s,pts,f,w=6): s.path(pts); s.fill(f,w)
    def l(s,pts,f=INK,w=6): s.path(pts,False); s.c.set_source_rgba(*rgb(f)); s.c.set_line_width(w); s.c.stroke()
    def e(s,x,y,rx,ry,f,w=6):
        s.c.new_path(); s.c.save(); s.c.translate(x,y); s.c.scale(rx,ry); s.c.arc(0,0,1,0,7); s.c.restore(); s.fill(f,w)
    def r(s,x0,y0,x1,y1,f,rad=30,w=6):
        c=s.c; c.new_sub_path()
        for cx,cy,a in ((x1-rad,y0+rad,-1),(x1-rad,y1-rad,0),(x0+rad,y1-rad,1),(x0+rad,y0+rad,2)): c.arc(cx,cy,rad,a*math.pi/2,(a+1)*math.pi/2)
        c.close_path(); s.fill(f,w)
    def glow(s,x,y,rx,ry,col,a):
        c=s.c; c.save(); c.translate(x,y); c.scale(rx,ry)
        g=cairo.RadialGradient(0,0,0,0,0,1); g.add_color_stop_rgba(0,*rgb(col,a)); g.add_color_stop_rgba(1,*rgb(col,0))
        c.set_source(g); c.arc(0,0,1,0,7); c.fill(); c.restore()
    def text(s,x,y,t,size,col=(255,255,255),center=False):
        c=s.c; c.select_font_face('DejaVu Sans',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(size)
        if center: x-=c.text_extents(t)[4]/2
        c.move_to(x,y); c.set_source_rgba(*rgb(col)); c.show_text(t)
    def np(s):
        s.s.flush(); a=np.frombuffer(s.s.get_data(),np.uint8).reshape(H,W,4); return a[...,2::-1].copy()
def grade(img,lx=540,ly=700,dark=.6,tint=(.94,1,1.12),grain=3):
    y,x=np.mgrid[0:H,0:W].astype(np.float32)
    light=np.clip(1.2-np.sqrt(((x-lx)/900)**2+((y-ly)/1200)**2)*dark*1.3,.22,1.2)
    a=img*light[...,None]*np.array(tint,np.float32)+np.random.default_rng(1).normal(0,grain,(H,W,1))
    return np.clip(a,0,255).astype(np.uint8)

def face(c,x,y,s,who,look=0,mouth='flat',brow=0,jacket=None):
    P=lambda pts:[(x+a*s,y+b*s) for a,b in pts]; L=lambda v:max(2,v*s)
    mia=who=='mia'; skin=(236,190,164) if mia else (218,166,138)
    hair=(92,34,40) if mia else (38,28,30)
    if mia: c.p(P([(-185,-100),(-120,-245),(40,-270),(165,-205),(215,120),(250,330),(100,300),(-100,300),(-250,330),(-215,100)]),hair,L(6))
    top=jacket or ((112,66,150) if mia else (86,92,108))
    c.p(P([(-360,1100),(-340,700),(-250,230),(-80,150),(80,150),(250,230),(340,700),(360,1100)]),top,L(6))
    if jacket:
        c.p(P([(-80,150),(0,330),(80,150),(30,135),(-30,135)]),(52,56,70),L(5))
        c.l(P([(0,330),(0,1100)]),INK,L(8))
        for a in (-1,1): c.p(P([(a*80,148),(a*165,190),(a*60,310),(0,330)]),(236,140,40),L(5))
    c.p(P([(-60,80),(60,80),(68,175),(0,200),(-68,175)]),skin,L(5))
    c.p(P([(-150,-160),(0,-215),(150,-160),(152,-10),(100,90),(36,135),(-36,135),(-100,90),(-152,-10)]),skin,L(7))
    for a in (-66,66):
        big=brow>0
        c.e(x+a*s,y-40*s,40*s,(30 if big else 23)*s,(250,244,236),L(4))
        ix=x+(a+look*17)*s
        c.e(ix,y-40*s,17*s,17*s,(60,120,90) if mia else (90,60,44),L(3)); c.e(ix,y-40*s,8*s,8*s,(10,6,8),0); c.e(ix-6*s,y-46*s,4*s,4*s,(255,255,255),0)
        inner=1 if a<0 else -1; t=brow*22
        c.l(P([(a-42,-95-(t if inner<0 else -t*.3)),(a+42,-95-(t if inner>0 else -t*.3))]),(44,24,22),L(13))
    c.l(P([(4,-28),(-12,28),(14,34)]),(140,96,86),L(6))
    if mouth=='o': c.e(x,y+78*s,27*s,31*s,(84,28,36),L(5))
    elif mouth=='talk': c.p(P([(-46,66),(0,58),(46,66),(24,98),(-24,98)]),(84,28,36),L(5))
    elif mouth=='smile': c.l(P([(-52,66),(-20,86),(22,86),(56,60)]),(120,44,48),L(10))
    else: c.l(P([(-36,78),(0,72),(36,78)]),(140,60,60),L(9))
    if mia: c.p(P([(-158,-20),(-170,-190),(-40,-250),(110,-235),(172,-140),(160,-40),(120,-130),(20,-185),(-30,-130),(-130,-90)]),hair,L(5))
    else:
        c.p(P([(-158,-70),(-172,-190),(-70,-262),(70,-266),(170,-200),(158,-70),(130,-145),(60,-165),(-20,-150),(-70,-180),(-130,-140)]),hair,L(5))
ORANGE=(214,112,28)

def bedroom(c,glow=True):
    c.p([(0,0),(W,0),(W,H),(0,H)],(22,26,52),0)
    c.r(620,170,960,760,(44,66,120),10,10); c.l([(790,170),(790,760)],(14,16,30),14); c.l([(620,430),(960,430)],(14,16,30),14)
    c.e(880,290,52,52,(222,230,240),0); c.glow(880,290,220,220,(150,170,230),.45)
    c.r(120,260,400,500,(36,34,62),8,8); c.p([(140,470),(230,350),(300,430),(330,390),(385,470)],(64,62,100),0)
    c.r(-40,880,1120,1500,(52,40,66),50,8)
def blanket(c):
    c.p([(-20,1390),(220,1320),(500,1400),(820,1310),(1100,1380),(1100,1940),(-20,1940)],(92,96,140),8)
    c.l([(180,1440),(330,1640),(300,1900)],(70,72,112),14); c.l([(760,1420),(690,1700)],(70,72,112),14)
def phone_small(c,x,y):
    c.r(x-85,y-140,x+85,y+140,(16,16,22),28,6); c.r(x-70,y-120,x+70,y+115,(150,220,190),14,0)
    c.e(x,y-30,30,36,(60,90,80),0); c.p([(x-55,y+90),(x-30,y+15),(x+30,y+15),(x+55,y+90)],(60,90,80),0)

def camview(zoom=1.0,mouth='flat',look=0,brow=0,two=False,mia=False,stamp='03:07:14',real=False):
    c=C((20,26,28))
    c.p([(0,0),(W,0),(W,H),(0,H)],(52,62,66),0)
    for yy in range(200,1600,110): c.l([(0,yy),(W,yy)],(40,50,54),5)
    c.r(210,330,870,1760,(30,40,48),12,14); c.r(280,420,800,760,(24,32,40),10,8); c.e(800,1180,26,26,(190,180,130),5)
    c.glow(540,160,620,520,(220,240,210),.5); c.r(480,262,600,318,(226,236,214),20,6)
    if two:
        for x,lk in ((320,.4),(760,-.4)): face(c,x,900,1.15,'me',look=lk,mouth='smile',jacket=ORANGE)
    else:
        face(c,540,880,1.45*zoom,'me',look=look,mouth=mouth,brow=brow,jacket=ORANGE)
    if real:
        k_=1.45*zoom
        r=random.Random(3)
        for _ in range(260):
            a,b=r.uniform(-95,95),r.uniform(48,128)
            if abs(a)>55 or b>100 or b<58: c.e(540+a*k_,880+b*k_,3,3,(70,48,42),0)
        c.l([(540+70*k_,880-10*k_),(540+128*k_,880+38*k_)],(150,30,30),12)
    img=c.np()
    img=grade(img,540,700,.55,(.86,1.04,.98),7)
    img[::6]=(img[::6]*.72).astype(np.uint8)
    o=C(); o.c.set_operator(cairo.OPERATOR_CLEAR); o.c.paint(); o.c.set_operator(cairo.OPERATOR_OVER)
    o.r(50,150,560,240,(12,14,18),40,0); o.e(100,195,17,17,(240,50,50),0); o.text(135,212,'LIVE  Haustür',44)
    o.text(1030,212,stamp,44,center=False) if False else o.text(760,212,stamp,48)
    for sx,sy in ((1,1),(-1,1),(1,-1),(-1,-1)):
        cx,cy=540-sx*490,960-sy*660; o.l([(cx,cy+sy*90),(cx,cy),(cx+sx*90,cy)],(230,240,235),9)
    o.s.flush(); a=np.frombuffer(o.s.get_data(),np.uint8).reshape(H,W,4)
    al=a[...,3:4]/255.; return np.clip(img*(1-al)+a[...,2::-1],0,255).astype(np.uint8)

def shot(k):
    if k=='hook': return camview(1.0,'talk')
    if k=='cam1': return camview(.72)
    if k=='camface': return camview(1.5,'flat')
    if k=='camtalk': return camview(1.3,'talk',brow=.6)
    if k=='camgrin': return camview(1.4,'smile')
    c=C()
    if k=='bed':
        bedroom(c); face(c,330,1010,1.05,'me',look=1); face(c,780,1050,1.0,'mia',look=-1,mouth='o',brow=1); blanket(c); c.glow(560,1340,420,380,(150,230,200),.35); phone_small(c,560,1370)
        return grade(c.np(),560,1100,.6)
    if k=='away':
        bedroom(c); face(c,170,1040,.95,'me',look=1,brow=.5); face(c,870,1000,1.05,'mia',look=-1,mouth='flat',brow=1); blanket(c); phone_small(c,800,1420)
        return grade(c.np(),640,900,.62)
    if k in('mia','me','me_shock','me_close'):
        bedroom(c)
        if k=='mia': face(c,540,930,2.0,'mia',brow=1,mouth='talk'); c.glow(540,1500,700,700,(150,230,200),.2)
        elif k=='me': face(c,540,930,2.0,'me',look=-.6,mouth='talk',brow=.4)
        elif k=='me_shock': face(c,540,930,2.1,'me',look=0,mouth='o',brow=1)
        else: face(c,540,1000,2.9,'me',brow=1,mouth='flat')
        return grade(c.np(),640,700,.66,(.95,.98,1.14))
    if k in('buzz','msg'):
        bedroom(c); c.p([(0,0),(W,0),(W,H),(0,H)],(6,8,16),0)
        c.r(150,200,930,1750,(14,14,20),90,12); c.r(175,235,905,1715,(26,34,60),70,0)
        c.text(540,470,'03:09',150,center=True); c.text(540,540,'Sonntag, 27. Dezember',38,(190,200,220),True)
        if k=='buzz':
            for r_ in (140,210,280): c.c.new_path(); c.c.arc(540,900,r_,0,7); c.c.set_source_rgba(.6,.9,.8,.5-r_/800); c.c.set_line_width(12); c.c.stroke()
            c.r(470,790,610,1010,(230,235,245),26,6)
        else:
            c.glow(540,900,620,420,(255,60,60),.4)
            c.r(205,660,875,1120,(238,240,246),44,6); c.r(245,700,325,780,(210,40,50),18,0); c.text(268,758,'!',50)
            c.text(350,755,'SYSTEM',42,(90,90,110)); c.text(245,880,'Kopie aktiv.',68,(20,20,30))
            c.text(245,975,'Original steht noch',48,(190,30,40)); c.text(245,1045,'vor der Tür.',48,(190,30,40))
        return grade(c.np(),540,850,.4,(1,1,1.05))
    if k=='empty':
        bedroom(c); blanket(c); c.p([(690,1320),(830,1190),(1010,1280),(960,1420),(760,1430)],(128,132,178),8)
        c.r(-10,200,300,1400,(8,8,14),4,10); c.glow(150,1000,380,700,(255,190,110),.3); c.p([(40,260),(270,300),(270,1340),(40,1400)],(226,170,104),8)
        return grade(c.np(),420,900,.6,(.95,.97,1.1))
    if k=='door': return camview(1,two=True,stamp='03:11:02')
    if k=='end':
        im=(camview(1.5,'smile')*.22).astype(np.uint8); pim=Image.fromarray(im); d=ImageDraw.Draw(pim)
        for y,t,s,col in ((650,'Wen hättest du',86,(255,255,255)),(765,'reingelassen?',86,(255,255,255)),(1040,'Teil 2?',150,(255,196,40)),(1190,'Schreib es in die Kommentare',52,(255,255,255))):
            d.text((540,y),t,font=F(s),fill=col,anchor='mm',stroke_width=8,stroke_fill=(0,0,0))
        return np.array(pim)


def hall(c):
    c.p([(0,0),(W,0),(W,H),(0,H)],(48,38,46),0)
    c.r(300,220,780,1500,(16,22,44),8,14); c.glow(540,600,330,500,(130,160,220),.4)
    for x in (130,950): c.glow(x,330,230,300,(255,190,110),.55); c.e(x,330,40,52,(255,222,170),5)
    c.p([(-20,1500),(1100,1500),(1100,1940),(-20,1940)],(34,24,28),8)
def shot2(k):
    c=C()
    if k=='three':
        hall(c); face(c,215,900,.82,'me',look=.8,mouth='smile',jacket=ORANGE); face(c,865,900,.82,'me',look=-.8,jacket=ORANGE); face(c,540,1040,1.0,'me',mouth='o',brow=1)
        return grade(c.np(),540,800,.55,(1,.98,1.05))
    if k in('mia_hard','mia_soft','mia_fear','mia_cold'):
        hall(c); face(c,540,940,2.05 if k!='mia_cold' else 2.5,'mia',brow=0 if k=='mia_cold' else 1,mouth={'mia_hard':'talk','mia_soft':'flat','mia_fear':'o','mia_cold':'talk'}[k])
        return grade(c.np(),640,700,.68,(1,.96,1.08) if k!='mia_cold' else (.86,.95,1.2))
    if k in('one','one_stare','third'):
        hall(c); face(c,540,930 if k!='one_stare' else 1000,2.0 if k!='one_stare' else 2.9,'me',mouth={'one':'talk','one_stare':'smile','third':'talk'}[k],brow=.5 if k=='third' else 0,jacket=ORANGE)
        return grade(c.np(),540,700,.66,(1.08,.96,.9))
    if k=='couple':
        hall(c); face(c,340,960,1.15,'mia',look=1,mouth='smile'); face(c,760,900,1.2,'me',look=-1,mouth='smile',jacket=ORANGE)
        return grade(c.np(),540,800,.55,(1.05,.97,.95))
    if k in('me2','me2_shock'):
        hall(c); face(c,540,940,2.1,'me',mouth='o' if k=='me2_shock' else 'talk',brow=1)
        return grade(c.np(),640,700,.68,(.94,.98,1.14))
    if k=='delete':
        hall(c); c.p([(0,0),(W,0),(W,H),(0,H)],(6,8,16),0)
        c.r(150,200,930,1750,(14,14,20),90,12); c.r(175,235,905,1715,(26,34,60),70,0)
        c.text(540,390,'Meine Kopien',62,center=True)
        for i,(n,col) in enumerate((('Jonas 1',(90,200,130)),('Jonas 2',(90,200,130)),('Jonas 3',(240,190,60)))):
            y=460+i*190; c.r(215,y,865,y+160,(238,240,246),34,4); c.e(300,y+80,48,48,ORANGE if i<2 else (86,92,108),4)
            c.text(375,y+75,n,52,(20,20,30)); c.text(375,y+128,'aktiv',34,(90,90,110)); c.e(810,y+80,18,18,col,0)
        c.glow(540,1140,520,190,(255,50,50),.6); c.r(215,1070,865,1210,(214,40,52),44,6); c.text(540,1160,'LÖSCHEN',66,center=True)
        c.e(690,1215,52,62,(236,190,164),7)
        return grade(c.np(),540,900,.4,(1,1,1.05))
    if k in('rain','rain_close'):
        im=camview(1.0 if k=='rain' else 1.45,'talk' if k=='rain_close' else 'flat',brow=1,stamp='03:19:47',real=True)
        r=random.Random(5)
        for _ in range(420):
            x,y=r.randrange(W),r.randrange(H); cv2.line(im,(x,y),(x-14,y+r.randrange(40,90)),(150,175,180),2,cv2.LINE_AA)
        return im
    if k=='end2':
        im=(shot2('rain_close')*.22).astype(np.uint8); pim=Image.fromarray(im); d=ImageDraw.Draw(pim)
        for y,t,s,col in ((650,'Der Echte',120,(255,255,255)),(790,'ist zurück.',120,(255,255,255)),(1070,'Teil 3?',150,(255,196,40)),(1220,'Wen soll sie löschen?',62,(255,255,255))):
            d.text((540,y),t,font=F(s),fill=col,anchor='mm',stroke_width=8,stroke_fill=(0,0,0))
        return np.array(pim)


def real(c,x,y,s,mouth='talk',brow=1,look=0):
    face(c,x,y,s,'me',look=look,mouth=mouth,brow=brow,jacket=ORANGE)
    r=random.Random(3)
    for _ in range(260):
        a,b=r.uniform(-95,95),r.uniform(48,128)
        if abs(a)>55 or b>100 or b<58: c.e(x+a*s,y+b*s,2*s,2*s,(70,48,42),0)
    c.l([(x+70*s,y-10*s),(x+128*s,y+38*s)],(150,30,30),7*s)
def torch(img,cx,cy,rad,floor=.04):
    y,x=np.ogrid[0:H,0:W]; d=np.sqrt((x-cx)**2+(y-cy)**2).astype(np.float32)/rad
    l=np.clip(1.35-d,floor,1.0)[...,None]
    return (img*l).astype(np.uint8)
def listscreen(rows,hi=None,title='Meine Kopien',button=True):
    c=C(); c.p([(0,0),(W,0),(W,H),(0,H)],(6,8,16),0)
    c.r(150,300,930,1750,(14,14,20),90,12); c.r(175,335,905,1715,(26,34,60),70,0)
    c.text(540,450,title,58,center=True)
    for i,(n,sub,col) in enumerate(rows):
        y=500+i*180; c.r(215,y,865,y+150,(255,214,214) if i==hi else (238,240,246),34,4); c.c.new_path(); c.e(300,y+75,46,46,col,4)
        c.text(375,y+72,n,52,(20,20,30)); c.text(375,y+122,sub,34,(180,30,40) if i==hi else (90,90,110))
    if button: c.glow(540,1520,520,180,(255,50,50),.6); c.r(215,1455,865,1590,(214,40,52),44,6); c.text(540,1545,'LÖSCHEN',66,center=True)
    return grade(c.np(),540,900,.35,(1,1,1.05))
OR_=(214,112,28); GR=(86,92,108); PU=(112,66,150)
def shot3(k):
    c=C()
    if k=='door_real':
        return shot2('rain_close')
    if k in('mia_fear','mia_soft','mia_cold','me2','me2_shock','one_stare'): return shot2(k)
    if k=='dark':
        hall(c); face(c,540,940,2.0,'me',mouth='o',brow=1,look=.9)
        return torch(grade(c.np(),640,700,.6),540,850,520,0.0)
    if k=='steps':
        hall(c); face(c,540,940,2.0,'me',mouth='flat',brow=1,look=-.9); c.p([(830,500),(1010,380),(1100,700),(1100,1500),(860,1500),(800,900)],(6,4,8),0)
        c.e(920,560,110,130,(6,4,8),0); c.c.new_path(); c.e(880,540,14,10,(255,255,255),0); c.c.new_path(); c.e(950,540,14,10,(255,255,255),0)
        return torch(grade(c.np(),500,800,.6),480,900,800,.14)
    if k=='prints':
        c.p([(0,0),(W,0),(W,H),(0,H)],(44,32,36),0)
        for i in range(9):
            y=1760-i*170; w=900-i*55; c.p([(540-w/2,y),(540+w/2,y),(540+w/2-25,y-150),(540-w/2+25,y-150)],(92,70,60),6)
        for i in range(8):
            y=1700-i*175; x=540+(-1)**i*90; k_=1-i*.07
            c.c.new_path(); c.e(x,y,42*k_,70*k_,(130,190,220),0); c.c.new_path(); c.e(x,y+92*k_,30*k_,30*k_,(130,190,220),0)
        return torch(grade(c.np(),540,900,.5,(.9,1,1.15)),540,1150,900,.08)
    if k in('real','real_close'):
        hall(c); real(c,540,940,2.0 if k=='real' else 2.7)
        return grade(c.np(),640,700,.75,(.92,.98,1.1))
    if k=='cellar':
        c.p([(0,0),(W,0),(W,H),(0,H)],(30,26,30),0); c.r(230,300,850,1760,(78,52,36),10,14)
        for x in (385,540,695): c.l([(x,310),(x,1750)],(52,34,24),8)
        c.r(230,620,850,690,(60,62,70),4,6); c.c.new_path(); c.r(470,900,610,1030,(190,160,70),20,6); c.c.new_path(); c.r(495,840,585,920,(120,120,130),30,8)
        c.p([(245,1750),(835,1750),(870,1800),(210,1800)],(255,190,100),0); c.glow(540,1780,520,130,(255,180,90),.8)
        for x in (150,930):
            for d_r in (50,100,150): c.c.new_path(); c.c.arc(x,800,d_r,-.7 if x>500 else 2.45,.7 if x>500 else 3.85); c.c.set_source_rgba(1,.9,.6,.8); c.c.set_line_width(12); c.c.stroke()
        return grade(c.np(),540,900,.6,(1,.98,1))
    if k=='mia_cellar':
        c.p([(0,0),(W,0),(W,H),(0,H)],(22,22,28),0)
        for yy in range(100,1900,120):
            for xx in range(-100 if (yy//120)%2 else 0,1100,240): c.r(xx,yy,xx+225,yy+105,(48,34,34),6,0)
        face(c,540,960,1.9,'mia',mouth='o',brow=1)
        for x,y in ((430,930),(652,945)): c.c.new_path(); c.e(x,y,14,30,(150,210,240),3)
        return torch(grade(c.np(),540,800,.6,(.9,.98,1.15)),540,850,850,.1)
    if k in('evil','evil_close'):
        hall(c); face(c,540,940,2.1 if k=='evil' else 2.8,'mia',mouth='smile',brow=-.6)
        return grade(c.np(),540,1250,.8,(1.18,.82,.84))
    if k=='thumb':
        im=listscreen([('Jonas 1','gelöscht',GR),('Jonas 2','aktiv',OR_),('Jonas 3','wird gelöscht …',GR)],hi=2)
        t=C(); t.c.set_operator(cairo.OPERATOR_SOURCE)
        d=C(); d.c.paint(); d.c.set_source_surface(cairo.ImageSurface.create_for_data(memoryview(bytearray(cv2.cvtColor(im,cv2.COLOR_RGB2BGRA).tobytes())),cairo.FORMAT_ARGB32,W,H),0,0); d.c.paint()
        d.p([(640,1570),(700,1500),(790,1520),(1100,1800),(1100,1940),(900,1940)],(236,190,164),8); d.c.new_path(); d.e(690,1540,58,66,(236,190,164),7)
        return d.np()
    if k=='mine': return listscreen([('Jonas 1','gelöscht',GR),('Jonas 2','aktiv',OR_),('Jonas 3','aktiv',GR),('Mia 2','aktiv',PU)],hi=3)
    if k=='black':
        c.p([(0,0),(W,0),(W,H),(0,H)],(2,2,4),0); c.glow(540,900,500,500,(40,40,70),.5); return c.np()
    if k=='final1': return listscreen([('Jonas 2','aktiv',OR_),('Jonas 3','aktiv',GR),('Mia (echt)','Kopie',PU),('Mann im Regen','Kopie',OR_)],button=False,title='Alle Kopien')
    if k=='final2': return listscreen([('Jonas 3','aktiv',GR),('Mia (echt)','Kopie',PU),('Mann im Regen','Kopie',OR_),('DU','schaut gerade zu',(235,235,240))],hi=3,button=False,title='Alle Kopien')
    if k=='end3':
        pim=Image.fromarray((shot3('evil_close')*.12).astype(np.uint8)); d=ImageDraw.Draw(pim)
        for y,t,sz,col in ((620,'ENDE',200,(235,40,52)),(900,'Bist du sicher,',88,(255,255,255)),(1020,'dass du echt bist?',88,(255,255,255)),(1280,'Folge für die nächste Story',54,(255,196,40))):
            d.text((540,y),t,font=F(sz),fill=col,anchor='mm',stroke_width=8,stroke_fill=(0,0,0))
        return np.array(pim)

d_='/home/claude/tts/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
TTS=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(num_threads=2,supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=d_+'duration_predictor.int8.onnx',text_encoder=d_+'text_encoder.int8.onnx',vector_estimator=d_+'vector_estimator.int8.onnx',vocoder=d_+'vocoder.int8.onnx',tts_json=d_+'tts.json',unicode_indexer=d_+'unicode_indexer.bin',voice_style=d_+'voice.bin'))))
VOICE={'n':(7,1.06),'f':(3,.98),'w':(9,.93)}
def say(w,t):
    g=sherpa_onnx.GenerationConfig(); g.sid,g.speed=VOICE[w]; g.num_steps=16; g.extra={'lang':'de'}
    a=TTS.generate(t,g); x=np.array(a.samples)
    x=np.interp(np.arange(int(len(x)/a.sample_rate*R))*a.sample_rate/R,np.arange(len(x)),x); x/=np.abs(x).max()
    on=np.where(np.abs(x)>.025)[0]; x=x[max(0,on[0]-int(.04*R)):on[-1]+int(.12*R)]
    f=int(.01*R); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); return x*.85
S=[('n',[("Wenn dieser Timer abläuft,",.4),("wird einer von uns gelöscht.",.6)],'me2','jump'),
('w',[("Mia!",.5),("Mach die Tür auf!",.5)],'door_real','shake'),
('f',[("Wenn ich öffne,",.4),("sieht er euch.",.6)],'mia_fear','push'),
('n',[("Dann geht das Licht aus.",1.1)],'dark','jump'),
('n',[("Schritte.",.7),("Jemand ist schon im Haus.",.7)],'steps','push'),
('n',[("Nasse Spuren auf der Treppe.",.4),("Sie führen zu uns.",.7)],'prints','push'),
('w',[("Du hast mich nicht vermisst.",.45),("Du hast mich ersetzt.",.7)],'real','push'),
('f',[("Du bist einfach gegangen!",.5)],'mia_soft','jump'),
('w',[("Nein.",.8),("Ich war im Keller.",.6),("Drei Monate lang.",1.0)],'real_close','push'),
('n',[("Ich sehe Mia an.",.5),("Und sie",.5),("blinzelt nicht.",.9)],'evil','push'),
('n',[("Unter uns",.4),("klopft es.",1.2)],'cellar','shake'),
('f',[("Hilfe!",.4),("Ich bin Mia!",.6)],'mia_cellar','shake'),
('f',[("Schade.",.8),("Er war fast perfekt.",.7)],'evil_close','push'),
('n',[("Sie hebt ihr Handy.",.35),("Ihr Daumen liegt auf meinem Namen.",.5)],'thumb','push'),
('f',[("Gute Nacht,",.45),("Jonas.",.5)],'evil_close','jump'),
('n',[("Aber ich bin schneller.",.35),("Mia zwei.",.5),("Löschen!",.5)],'mine','push'),
('f',[("Nein, nein, nein!",.6)],'evil_close','glitch'),
('n',[("Stille.",1.4)],'black','still'),
('n',[("Die echte Mia ist frei.",.6),("Es ist vorbei.",1.0)],'mia_cellar','push'),
('n',[("Dann schaue ich noch einmal auf das Handy.",.7),("Alle hier sind Kopien.",1.0)],'final1','push'),
('n',[("Und ganz unten",.6),("steht ein neuer Name.",1.1),("Deiner.",1.6)],'final2','push'),
('n',[("Bist du sicher, dass du echt bist?",.3)],'end3','still'),
]
DELETE=15
def chunks(t):
    w=t.split(); out=[]
    while w:
        n=2 if len(w) in(2,4) else 3
        out.append(w[:n]); w=w[n:]
    return out
cache={}
def cap(words,cur,col):
    key=(tuple(words),cur,col)
    if key not in cache:
        im=Image.new('RGBA',(W,150)); d=ImageDraw.Draw(im); size=70; f=F(size)
        while d.textlength(' '.join(words),font=f)>940: size-=4; f=F(size)
        x=540-d.textlength(' '.join(words),font=f)/2
        for i,w in enumerate(words):
            d.text((x,75),w,font=f,fill=col if i==cur else (255,255,255),anchor='lm',stroke_width=9,stroke_fill=(0,0,0)); x+=d.textlength(w+' ',font=f)
        a=np.array(im); cache[key]=(a[...,:3]*(a[...,3:]/255.),1-a[...,3:]/255.)
    return cache[key]
bases={}
preview='preview' in sys.argv
if not preview:
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','silent.mp4'],stdin=subprocess.PIPE)
T=0;clips=[];starts=[];stills=[];rnd=random.Random(2)
plan=[]
for who,text,k,cam in S:
    segs=[]; off=.1
    for ph,pause in text:
        x=None if preview else say(who,ph); L=1.5 if preview else len(x)/R
        ch=chunks(ph); acc=np.cumsum([0]+[len(w)+1 for c_ in ch for w in c_]); segs.append((off,L,ch,acc/acc[-1],x))
        off+=L+pause
    plan.append((segs,round((off+(1.8 if k=='end3' else 0))*30)/30))
# timer reaches zero as she is deleted (end of the line with "Löschen!")
ZERO=sum(d for _,d in plan[:DELETE+1])-.45
badges={}
def badge(left):
    if left not in badges:
        im=Image.new('RGBA',(W,170)); d=ImageDraw.Draw(im); hot=left<=10
        d.rounded_rectangle([290,10,790,160],40,fill=(214,30,44,255) if hot else (12,12,18,235),outline=(255,255,255,255),width=5)
        d.text((540,50),'LÖSCHUNG IN',font=F(36),fill=(255,255,255),anchor='mm')
        d.text((540,112),'00:%02d'%left if left<60 else '%02d:%02d'%divmod(left,60),font=F(74),fill=(255,255,255),anchor='mm')
        a=np.array(im); badges[left]=(a[...,:3]*(a[...,3:]/255.),1-a[...,3:]/255.)
    return badges[left]
for si,(who,text,k,cam) in enumerate(S):
    segs,dur=plan[si]
    if k not in bases: bases[k]=shot3(k)
    base=bases[k]; starts.append(T)
    for o,L,_,_,x in segs: clips.append((T+o,x,who))
    N=round(dur*FPS)
    for i in ([int(N*.6)] if preview else range(N)):
        t=i/FPS; u=i/N; z,dx,dy=1.04,0,math.sin(i*.12)*5
        if cam in('push','glitch'): z=1.03+.11*u
        if cam=='pan': z=1.13; dx=(u-.5)*110
        if cam=='jump': z=1.06+.2*max(0,1-t*5)+.04*u
        if cam=='shake': z=1.1; dx=rnd.uniform(-22,22)*(int(t*3)%2==0)
        if cam=='still': z=1; dy=0
        cx=min(max(540+dx,540/z),W-540/z); cy=min(max(930+dy,960/z),H-960/z)
        M=np.float32([[z,0,540-z*cx],[0,z,960-z*cy]])
        im=cv2.warpAffine(base,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        if cam=='glitch' and (t<.35 or rnd.random()<.05):
            im[...,0]=np.roll(im[...,0],18,1); im[...,2]=np.roll(im[...,2],-18,1)
            for _ in range(7):
                y=rnd.randrange(0,1850); h=rnd.randrange(10,60); im[y:y+h]=np.roll(im[y:y+h],rnd.randrange(-90,90),1)
        if k!='end3':
            cur=[g for g in segs if t>=g[0]-.05]
            if cur:
                o,L,ch,acc,_=cur[-1]
                if t<o+L+.5:
                    idx=max(0,min(int(np.searchsorted(acc,min(max((t-o)/L,0),.999),side='right'))-1,len(acc)-2)); n=0
                    for c_ in ch:
                        if idx<n+len(c_):
                            col,inv=cap(c_,idx-n,(214,150,255) if who=='f' else (110,230,255) if who=='w' else (255,196,40))
                            reg=im[1285:1435]; reg[:]=(reg*inv+col).astype(np.uint8); break
                        n+=len(c_)
        if si<=DELETE and T+t<ZERO:
            col,inv=badge(math.ceil(ZERO-T-t)); y0=265 if k=='door_real' else 110; reg=im[y0:y0+170]; reg[:]=(reg*inv+col).astype(np.uint8)
        if i==int(N*.6): stills.append(cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA))
        if not preview: p.stdin.write(im.tobytes())
    T+=dur
while len(stills)%6: stills.append(np.zeros((480,270,3),np.uint8))
Image.fromarray(np.vstack([np.hstack(stills[i:i+6]) for i in range(0,len(stills),6)])).save('chk3.jpg')
if preview: sys.exit()
p.stdin.close(); assert p.wait()==0
a=np.zeros(int(T*R)+R); v=a.copy(); rng=np.random.default_rng(4)
tt=lambda d:np.arange(int(d*R))/R
def add(b,t,s,g=1):
    i=int(t*R); j=min(len(b),i+len(s)); b[i:j]+=s[:j-i]*g
def noise(d,k):
    x=np.convolve(rng.standard_normal(int(d*R)),np.ones(k)/k,'same'); return x/np.abs(x).max()
def tone(f,d,dec): t=tt(d); return np.sin(2*np.pi*f*t)*np.exp(-t*dec)*np.minimum(1,t*150)*np.minimum(1,(d-t)*80)
boom=lambda:tone(48,1.4,3)+.35*noise(1.4,10)*np.exp(-tt(1.4)*6)
S_=starts
# countdown ticks, heartbeat that speeds up
k_=0
while ZERO-k_>0:
    add(a,ZERO-k_,tone(1400,.05,60),.16 if k_>10 else .32)
    if k_<=10: add(a,ZERO-k_+.5,tone(1000,.05,60),.22)
    k_+=1
s0=.2
while s0<ZERO:
    add(a,s0,tone(54,.3,15),.6); add(a,s0+.18,tone(48,.3,17),.42); s0+=1.1-.68*(s0/ZERO)**1.5
for i in (3,6,8,9,12,16,20): add(a,starts[i],boom(),.65)
for s_ in (starts[10]+.1,starts[10]+.45,starts[10]+.8,starts[10]+1.9,starts[10]+2.2): add(a,s_,tone(85,.3,18)+.6*noise(.3,20)*np.exp(-tt(.3)*25),.7)
for j in range(5): add(a,starts[4]+.1+j*.55,noise(.12,30)*np.exp(-tt(.12)*30),.45)
for i in (3,9,12,15): add(a,max(0,starts[i]-1.3),noise(1.3,5)*(tt(1.3)/1.3)**3,.3)
for i in (19,20):
    for m in (207.7,220,311): add(a,starts[i],tone(m,4,1.1),.06)
rain=noise(starts[3]-starts[1],3); add(a,starts[1],rain,.05)
for t0,x,who in clips:
    add(v,t0,x)
for t0,x,who in clips:
    if who=='w' and starts[1]<=t0<starts[2]:
        i=int(t0*R); seg=v[i:i+len(x)].copy(); hp=seg-np.convolve(seg,np.ones(60)/60,'same'); v[i:i+len(x)]=np.tanh(np.convolve(hp,np.ones(6)/6,'same')*3)*.7
# short room echo for drama
d=int(.09*R); e=v.copy(); e[d:]+=.16*v[:-d]; e[2*d:]+=.08*v[:-2*d]; v=e
duck=np.convolve((np.abs(v)>.02).astype(float),np.ones(4410)/4410,'same'); a*=1-.5*np.clip(duck*3,0,1)
a[int(starts[17]*R):int(starts[18]*R)]*=.08
a=np.tanh((a+v)[:int(T*R)]*1.1)*.9
w=wave.open('a.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
subprocess.run('ffmpeg -y -v error -i silent.mp4 -i a.wav -c:v copy -c:a aac -b:a 160k -af loudnorm=I=-15:TP=-1.5 -ar 44100 -movflags +faststart -shortest "Die Kopie Teil 3.mp4"',shell=True,check=True)
print(T)
