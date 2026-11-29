#!/usr/bin/env python3
"""Gera spritesheets PNG transparentes de algas 3D pixel art para o Mundo 8."""
from PIL import Image,ImageDraw
import math,random
from pathlib import Path
OUT=Path("game-assets/sprites");OUT.mkdir(parents=True,exist_ok=True)
P=[
["#075d55","#0b9e88","#26d9ba","#8bf2d5","#e4fff1","#f2a45b"],["#174d79","#188fc0","#35d6e8","#a4f4ec","#ffe08a","#ed79bb"],["#092e56","#145c9a","#278bc7","#66d9e8","#a98aff","#d8f4ff"],["#126a69","#20b9a5","#75e4c5","#d0f7d9","#ff987c","#f5d078"],["#12614c","#16a978","#69d5a1","#d9f4a2","#ff7fb7","#ffe16b"],["#173d58","#287f8a","#35c6bd","#a2ead4","#d98a66","#b58bf4"],["#423477","#6254ba","#9a75e8","#d1b5ff","#55d7e2","#ff8bc4"],["#155c6b","#19a7a5","#69d8bd","#d4f3c3","#ffad4e","#ff79ad"],["#1d4e86","#2e83bd","#58cbd7","#b5eddf","#e98cc4","#ffca6a"],["#1b4b85","#2678a5","#42c7b3","#a8edce","#ffd36a","#bf8df2"]]
def rgb(h):return tuple(int(h[i:i+2],16) for i in (1,3,5))
def mix(a,b,t):return tuple(round(a[i]*(1-t)+b[i]*t) for i in range(3))
def bez(p0,p1,p2,p3,t):
 u=1-t;return (u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0],u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1])
def cell(stage,var,frame):
 im=Image.new("RGBA",(128,192),(0,0,0,0));d=ImageDraw.Draw(im);pal=[rgb(c) for c in P[stage]];r=random.Random(7100+stage*211+var*31);bx=64+r.randint(-5,5);by=181;wind=math.sin(frame/12*math.tau+var*.7)
 for k in range(6):
  x=bx+r.randint(-18,18);h=r.randint(95,164);w=r.randint(15,25);lean=r.uniform(-30,30);sway=wind*(10+h*.10)*r.uniform(.7,1.25)
  p0=(x,by);p1=(x+lean*.15+sway*.12,by-h*.35);p2=(x+lean*.85+sway*.75,by-h*.78);p3=(x+lean+sway,by-h)
  left=[];right=[]
  for j in range(13):
   t=j/12;cx,cy=bez(p0,p1,p2,p3,t);ww=w*(1-t)**.72+.7;left.append((round(cx-ww/2),round(cy)))
  for j in reversed(range(13)):
   t=j/12;cx,cy=bez(p0,p1,p2,p3,t);ww=w*(1-t)**.72+.7;right.append((round(cx+ww/2),round(cy)))
  col=pal[k%len(pal)];d.polygon(left+right,fill=col,outline=mix(col,(4,24,38),.65));side=[];ridge=[]
  for j in range(1,12):
   t=j/12;cx,cy=bez(p0,p1,p2,p3,t);side.append((int(cx+w*(1-t)**.72*.26),int(cy)));ridge.append((int(cx-w*(1-t)**.72*.18),int(cy)))
  d.line(side,fill=mix(col,(0,15,35),.5),width=3);d.line(ridge,fill=mix(col,(240,255,236),.58),width=2)
  for j in (3,5,7,9):
   t=j/12;cx,cy=bez(p0,p1,p2,p3,t);xx=int(cx-w*(1-t)**.72*.25-2);d.rectangle((xx,int(cy),xx+2,int(cy)+3),fill=mix(col,(255,255,235),.7))
  for j in (4,7,9):
   t=j/12;cx,cy=bez(p0,p1,p2,p3,t);d.rectangle((int(cx-2),int(cy-2),int(cx+2),int(cy)),fill=mix(col,(255,255,255),.34))
 for i in range(5):
  x=bx-18+i*8;c=pal[(i+2)%len(pal)];d.ellipse((x-7,by-8,x+7,by+1),fill=mix(c,(0,25,35),.25),outline=mix(c,(230,255,238),.2))
 for _ in range(12):
  x=r.randint(38,88);y=r.randint(45,160);c=pal[r.randrange(len(pal))];d.rectangle((x,y,x+1,y+2),fill=(*mix(c,(255,255,255),.65),210))
 return im
for stage in range(10):
 sheet=Image.new("RGBA",(512,2304),(0,0,0,0))
 for v in range(4):
  for f in range(12):sheet.alpha_composite(cell(stage,v,f),(v*128,f*192))
 path=OUT/f"ocean_algae_phase_{stage+1:02d}.png";sheet.save(path,optimize=True)
 with Image.open(path) as im:
  if im.size!=(512,2304) or im.mode!="RGBA":raise SystemExit(f"PNG inválido: {path}")
 print(f"{path}: {path.stat().st_size} bytes")
