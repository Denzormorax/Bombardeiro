from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math, random, os

OUT = "design-previews/electric-kingdom/destructible"
os.makedirs(OUT, exist_ok=True)
PALETTES = [
    ("azul", (58, 190, 255)),
    ("ciano", (25, 235, 230)),
    ("violeta", (155, 95, 255)),
    ("roxo", (205, 75, 255)),
    ("verde", (105, 255, 125)),
    ("amarelo", (255, 225, 75)),
    ("laranja", (255, 145, 55)),
    ("vermelho", (255, 75, 95)),
    ("magenta", (255, 90, 215)),
    ("branco", (225, 245, 255)),
]
S = 256
SCALE = 2
N = S * SCALE
C = N / 2
R = 91 * SCALE
FRAMES = 12
FPS = 24

def bolt(draw, points, color, width):
    pts = [(int(x), int(y)) for x, y in points]
    if len(pts) < 2:
        return
    # Broad colored aura and a strong luminous core survive the in-game downscale.
    draw.line(pts, fill=(*color[:3], 115), width=max(3, int(width * 4.8)), joint="curve")
    draw.line(pts, fill=(*color[:3], 245), width=max(3, int(width * 1.9)), joint="curve")
    draw.line(pts, fill=(245, 253, 255, 255), width=max(2, int(width * .82)), joint="curve")

def jagged_path(start, end, rng, segments=8, spread=13):
    x1, y1 = start
    x2, y2 = end
    dx, dy = x2 - x1, y2 - y1
    length = max(1, math.hypot(dx, dy))
    nx, ny = -dy / length, dx / length
    points = [(x1, y1)]
    for i in range(1, segments):
        t = i / segments
        offset = rng.uniform(-spread, spread)
        points.append((x1 + dx*t + nx*offset, y1 + dy*t + ny*offset))
    points.append((x2, y2))
    return points

def draw_branching_bolt(draw, start, angle, length, rng, color, width=7, depth=2, spread=18):
    end = (start[0] + math.cos(angle)*length, start[1] + math.sin(angle)*length)
    pts = jagged_path(start, end, rng, segments=max(5, int(length/19)), spread=spread)
    bolt(draw, pts, color, width)
    if depth:
        branch_indices = sorted(set([max(1, len(pts)//4), max(2, len(pts)//2), max(2, 3*len(pts)//4)]))
        for index in branch_indices:
            if index >= len(pts)-1:
                continue
            branch_angle = angle + rng.choice((-1, 1))*rng.uniform(.58, 1.18)
            draw_branching_bolt(draw, pts[index], branch_angle, length*rng.uniform(.22,.42),
                                rng, color, max(3.5,width*.66), depth-1, spread*.7)

def orb_frame(rgb, frame, seed):
    rng = random.Random(seed + frame*173)
    im = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    pulse = .5 + .5*math.sin(frame*math.tau/FRAMES)

    # Stable colored halo: it breathes in brightness but never switches off.
    halo = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    hd = ImageDraw.Draw(halo)
    for rr, alpha in [(R+54, 16), (R+38, 25), (R+25, 42), (R+14, 68), (R+5, 92)]:
        hd.ellipse((C-rr,C-rr,C+rr,C+rr), fill=(*rgb, int(alpha*(.72+.28*pulse))))
    im = Image.alpha_composite(im, halo.filter(ImageFilter.GaussianBlur(18)))

    # Electric corona around the outside, changing shape and brightness continuously.
    corona = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    cd = ImageDraw.Draw(corona)
    for j in range(12):
        a = frame*.43 + j*math.tau/12 + rng.uniform(-.18,.18)
        start = (C+math.cos(a)*(R+2), C+math.sin(a)*(R+2))
        reach = rng.uniform(17, 34)*SCALE
        end = (C+math.cos(a)*(R+reach), C+math.sin(a)*(R+reach))
        pts = jagged_path(start, end, rng, 4, 9*SCALE)
        bolt(cd, pts, rgb, 4.8*SCALE)
        if j % 2 == 0:
            k = pts[2]
            branch_angle = a + rng.choice((-1,1))*rng.uniform(.65,1.25)
            branch_end = (k[0]+math.cos(branch_angle)*20*SCALE,
                          k[1]+math.sin(branch_angle)*20*SCALE)
            bolt(cd, jagged_path(k, branch_end, rng, 3, 6*SCALE), rgb, 3.4*SCALE)
    corona_glow = corona.filter(ImageFilter.GaussianBlur(8))
    corona_glow.putalpha(corona_glow.getchannel("A").point(lambda v:int(v*.9)))
    im = Image.alpha_composite(im, corona_glow)
    im = Image.alpha_composite(im, corona)

    # Glass core and a permanently visible, color-matched luminous outline.
    glass = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glass)
    gd.ellipse((C-R,C-R,C+R,C+R), fill=(3, 13, 32, 235))
    for k in range(26, 0, -1):
        rr = R*k/26
        alpha = 8 + (26-k)*2
        gd.ellipse((C-rr,C-rr,C+rr,C+rr),
                   fill=(rgb[0]//3, rgb[1]//3, min(255,rgb[2]//2+18), alpha))
    rim_alpha = int(205 + 50*pulse)
    gd.ellipse((C-R,C-R,C+R,C+R), outline=(*rgb,rim_alpha), width=15)
    gd.ellipse((C-R+10,C-R+10,C+R-10,C+R-10), outline=(235,250,255,205), width=4)
    gd.arc((C-R+13,C-R+13,C+R-13,C+R-13), 198, 258,
           fill=(255,255,255,int(190+65*pulse)), width=7)
    gd.arc((C-R+8,C-R+8,C+R-8,C+R-8), 280, 340,
           fill=(*rgb,int(210+45*pulse)), width=8)
    im = Image.alpha_composite(im, glass)

    # Dense, clearly visible interior lightning: many independent medium-sized,
    # branching bolts cross the center and change position at 24 frames per second.
    inner = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    idraw = ImageDraw.Draw(inner)
    for j in range(15):
        a = frame*.79 + j*math.tau/15 + rng.uniform(-.34,.34)
        radius = R*rng.uniform(.08,.58)
        start = (C+math.cos(a)*radius, C+math.sin(a)*radius)
        direction = a + math.pi + rng.uniform(-1.0,1.0)
        length = R*rng.uniform(.58,1.18)
        draw_branching_bolt(idraw, start, direction, length, rng, rgb,
                            width=rng.uniform(6.2,8.4)*SCALE, depth=2, spread=16*SCALE)

    # Extra short zigzag discharges fill the core so the lightning is visible
    # as many separate strokes rather than one large central symbol.
    for j in range(9):
        a = frame*.91 + j*math.tau/9 + rng.uniform(-.3,.3)
        radius = R*rng.uniform(.05,.43)
        start = (C+math.cos(a)*radius, C+math.sin(a)*radius)
        end = (C+math.cos(a+math.pi+rng.uniform(-.65,.65))*R*rng.uniform(.18,.46),
               C+math.sin(a+math.pi+rng.uniform(-.65,.65))*R*rng.uniform(.18,.46))
        bolt(idraw, jagged_path(start,end,rng,5,12*SCALE), rgb, 5.2*SCALE)

    mask = Image.new("L", (N,N), 0)
    ImageDraw.Draw(mask).ellipse((C-R+13,C-R+13,C+R-13,C+R-13), fill=255)
    inner.putalpha(ImageChops.multiply(inner.getchannel("A"),mask))
    haze = inner.filter(ImageFilter.GaussianBlur(9))
    haze.putalpha(haze.getchannel("A").point(lambda value:int(value*.78)))
    im = Image.alpha_composite(im,haze)
    im = Image.alpha_composite(im,inner)

    # A subtle rhythmic contour pulse, always luminous and never fully extinguished.
    pulse_layer = Image.new("RGBA",(N,N),(0,0,0,0))
    pd = ImageDraw.Draw(pulse_layer)
    pulse_alpha = int(55 + 115*pulse)
    pd.ellipse((C-R-5,C-R-5,C+R+5,C+R+5), outline=(*rgb,pulse_alpha), width=10)
    pulse_layer = pulse_layer.filter(ImageFilter.GaussianBlur(7))
    im = Image.alpha_composite(im,pulse_layer)

    shine = Image.new("RGBA",(N,N),(0,0,0,0))
    sd = ImageDraw.Draw(shine)
    sd.arc((C-R+17,C-R+17,C+R-17,C+R-17),205,250,fill=(255,255,255,245),width=6)
    sd.ellipse((C-53*SCALE,C-79*SCALE,C-12*SCALE,C-69*SCALE),fill=(255,255,255,115))
    im = Image.alpha_composite(im,shine)
    return im.resize((S,S),Image.Resampling.LANCZOS)

for idx,(name,color) in enumerate(PALETTES,1):
    sheet = Image.new("RGBA",(S*4,S*3),(0,0,0,0))
    for frame in range(FRAMES):
        sheet.alpha_composite(orb_frame(color,frame,idx*1000),
                              ((frame%4)*S,(frame//4)*S))
    sheet.save(f"{OUT}/orbe-eletrico-fase-{idx:02d}-{name}-12frames.png",optimize=True)
