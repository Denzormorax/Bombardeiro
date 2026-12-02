from PIL import Image, ImageDraw, ImageFilter
import math, random, os
OUT="design-previews/electric-kingdom/destructible"
os.makedirs(OUT, exist_ok=True)
PALETTES=[
("azul",(55,190,255)),("ciano",(25,235,230)),("violeta",(155,95,255)),
("roxo",(205,75,255)),("verde",(105,255,125)),("amarelo",(255,225,75)),
("laranja",(255,145,55)),("vermelho",(255,75,95)),("magenta",(255,90,215)),
("branco",(225,245,255))]
S=256
def orb_frame(rgb, frame, seed):
    rng=random.Random(seed+frame*83); n=S*2; c=n/2; r=101*2
    im=Image.new("RGBA",(n,n),(0,0,0,0))
    glow=Image.new("RGBA",(n,n),(0,0,0,0)); d=ImageDraw.Draw(glow)
    for rr,a in [(r+30,12),(r+20,25),(r+12,48),(r+5,75)]:
        d.ellipse((c-rr,c-rr,c+rr,c+rr),fill=(*rgb,a))
    im=Image.alpha_composite(im,glow.filter(ImageFilter.GaussianBlur(18)))
    glass=Image.new("RGBA",(n,n),(0,0,0,0)); g=ImageDraw.Draw(glass)
    g.ellipse((c-r,c-r,c+r,c+r),fill=(5,20,42,105))
    for k in range(18,0,-1):
        rr=r*k/18; a=4+(18-k)*2
        g.ellipse((c-rr,c-rr,c+rr,c+rr),fill=(rgb[0]//3,rgb[1]//3,rgb[2]//2,a))
    g.ellipse((c-r,c-r,c+r,c+r),outline=(*rgb,245),width=7)
    g.ellipse((c-r+8,c-r+8,c+r-8,c+r-8),outline=(225,250,255,155),width=3)
    g.arc((c-r+12,c-r+12,c+r-12,c+r-12),198,258,fill=(255,255,255,230),width=5)
    g.arc((c-r+10,c-r+10,c+r-10,c+r-10),280,340,fill=(*rgb,210),width=4)
    g.ellipse((c-58,c-58,c+58,c+58),fill=(0,8,25,65))
    im=Image.alpha_composite(im,glass)
    # Thin, crisp branching lightning paths. Their geometry changes each frame.
    bolt=Image.new("RGBA",(n,n),(0,0,0,0)); b=ImageDraw.Draw(bolt)
    def path(start, angle, length, width, depth):
        x,y=start; pts=[(x,y)]
        steps=9
        for j in range(1,steps+1):
            t=j/steps
            bend=math.sin(t*math.pi*2+frame*.9)*8
            px=x+math.cos(angle)*length*t+math.cos(angle+math.pi/2)*bend+rng.uniform(-3,3)
            py=y+math.sin(angle)*length*t+math.sin(angle+math.pi/2)*bend+rng.uniform(-3,3)
            pts.append((px,py))
        b.line(pts,fill=(*rgb,75),width=max(1,int(round(width*7))),joint="curve")
        b.line(pts,fill=(100,230,255,245),width=max(1,int(round(width*3))),joint="curve")
        b.line(pts,fill=(255,255,255,245),width=max(2,int(round(width))),joint="curve")
        if depth:
            for j in (3,6):
                px,py=pts[j]
                path((px,py),angle+rng.choice((-1,1))*rng.uniform(.55,1.0),length*.30,width*.72,depth-1)
    for j in range(4):
        a=frame*.16+j*math.pi/2+rng.uniform(-.25,.25)
        start=(c+math.cos(a)*r*.80,c+math.sin(a)*r*.80)
        path(start,a+math.pi+rng.uniform(-.22,.22),r*rng.uniform(.52,.83),2,2)
    mask=Image.new("L",(n,n),0); ImageDraw.Draw(mask).ellipse((c-r+10,c-r+10,c+r-10,c+r-10),fill=255)
    from PIL import ImageChops
    bolt.putalpha(ImageChops.multiply(bolt.getchannel("A"),mask))
    haze=bolt.filter(ImageFilter.GaussianBlur(9)); haze.putalpha(haze.getchannel("A").point(lambda x:int(x*.60)))
    im=Image.alpha_composite(im,haze); im=Image.alpha_composite(im,bolt)
    hi=Image.new("RGBA",(n,n),(0,0,0,0)); h=ImageDraw.Draw(hi)
    h.arc((c-r+15,c-r+15,c+r-15,c+r-15),205,250,fill=(255,255,255,235),width=4)
    h.ellipse((c-52,c-82,c-8,c-70),fill=(255,255,255,75))
    return Image.alpha_composite(im,hi).resize((S,S),Image.Resampling.LANCZOS)
for idx,(name,color) in enumerate(PALETTES,1):
    sheet=Image.new("RGBA",(S*4,S*2),(0,0,0,0))
    for f in range(8):
        sheet.alpha_composite(orb_frame(color,f,idx*1000),((f%4)*S,(f//4)*S))
    sheet.save(f"{OUT}/orbe-eletrico-fase-{idx:02d}-{name}-8frames.png",optimize=True)
