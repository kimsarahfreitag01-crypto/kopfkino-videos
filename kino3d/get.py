import sys,os,re,subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B='https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/'
L=open('rocketbox.txt').read().split('\n')
def dl(p,o):
    if not os.path.exists(o): subprocess.run(['curl','-sfL','--retry','3','-m','200','-o',o,B+p.replace(' ','%20')],check=True)
def av(n):
    if os.path.exists('a/'+n+'/list.json'): return
    d='a/'+n; os.makedirs(d,exist_ok=True)
    for p in L:
        if '/Avatars/' in p and p.startswith('Assets') and f'/{n}/' in p:
            f=p.split('/')[-1]
            if f.endswith('_facial.fbx'): dl(p,d+'/m.fbx')
            elif f.endswith('.tga') and 'wrinkle' not in f:
                o=d+'/'+f; dl(p,o); im=Image.open(o); k=re.sub(r'^[a-z]+\d+_','',f[:-4]); print(n,k,im.size,im.mode)
                if max(im.size)>2048: im=im.resize((2048,2048))
                im.save(d+'/'+k+('.png' if im.mode=='RGBA' and 'opacity' in k else '.jpg')) if im.mode=='RGBA' and 'opacity' in k else im.convert('RGB').save(d+'/'+k+'.jpg',quality=92)
def an(n):
    p=[x for x in L if x.endswith('/'+n+'.max.fbx')][0]; dl(p,'a/'+n+'.fbx')
A=[x for x in sys.argv[1:] if '_Adult' in x or x[0].isupper()]; N=[x for x in sys.argv[1:] if x not in A]
with ThreadPoolExecutor(6) as e: list(e.map(av,A)); list(e.map(an,N))
import json,glob
for m in glob.glob('a/*/'):
    for f in glob.glob(m+'*.tga'): os.unlink(f)
    json.dump(os.listdir(m),open(m+'list.json','w'))
