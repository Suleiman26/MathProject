# Cuts the pictures of the right-triangle scenes (tri-3-1-c, 3-2-c) out of the generated sheets (gpt-image-2, white background).
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
OUT='public/topics/triangles/'; SRC='design/triangles-scenes/'   # run from the project folder
import os; os.makedirs(OUT,exist_ok=True)
def cut(src, cell, name, holes=True, h=220, minhole=60, keep=None):
    im=Image.open(SRC+src).convert('RGB'); W,H=im.size; cx,cy=cell
    im=im if cell==(-1,-1) else im.crop((cx*W//2,cy*H//2,(cx+1)*W//2,(cy+1)*H//2)); a=np.asarray(im).astype(float)
    # white-ish and grey (no colour): the paper noise is within a few levels
    sm=np.asarray(im.filter(ImageFilter.GaussianBlur(1))).astype(float)
    white=(sm.min(2)>241)&((sm.max(2)-sm.min(2))<9)
    lab,n=nd.label(white); edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(edge)); info=[]
    for i,sl in enumerate(nd.find_objects(lab),1):
        if i in edge: continue
        size=(lab[sl]==i).sum()
        if size<minhole: continue
        c=(int((sl[1].start+sl[1].stop)/2),int((sl[0].start+sl[0].stop)/2)); info.append((size,c))
        if holes is True or (callable(holes) and holes(c,size)): bg|=lab==i
    solid=~bg; L,k=nd.label(solid); sizes=nd.sum(solid,L,range(1,k+1)); main=np.isin(L,[i+1 for i,s in enumerate(sizes) if s>1500])
    m=nd.binary_erosion(main,iterations=2)
    alpha=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.0))
    # colours under the soft edge come from inside, never the white paper
    idx=nd.distance_transform_edt(~m,return_distances=False,return_indices=True); col=a[idx[0],idx[1]].astype('uint8')
    o=Image.fromarray(np.dstack([col,np.asarray(alpha)]),'RGBA'); o=o.crop(o.getbbox()); r=h/o.height
    # premultiplied resize
    o=o.convert('RGBa').resize((round(o.width*r),h),Image.LANCZOS).convert('RGBA'); o.save(OUT+name+'.webp',quality=86,method=6)
    print(name,o.size,os.path.getsize(OUT+name+'.webp'),sorted(info,reverse=True)[:6])
cut('shop.webp',(0,0),'bag',False,240); cut('shop.webp',(0,1),'soil',False,240); cut('shop.webp',(1,1),'paint',False,240)
cut('turf2.webp',(-1,-1),'turf',False,220)
cut('plants.webp',(0,0),'roses',True,200); cut('plants.webp',(1,0),'flowers',True,200); cut('plants.webp',(0,1),'tree-top',False,180)
cut('story.webp',(0,0),'zip',lambda c,s: 245<c[0]<300 and c[1]<290,240); cut('story.webp',(1,0),'skate',lambda c,s: 200<c[0]<250 and 340<c[1]<400,240); cut('story.webp',(1,1),'toolbox',lambda c,s:c[1]<190,160)
