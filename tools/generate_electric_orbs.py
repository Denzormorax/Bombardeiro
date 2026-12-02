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

def bolt(draw, points, color, width):
    pts = [(int(x), int(y)) for x, y in points]
    if len(pts) < 2:
        return
    draw.line(pts, fill=(*color[:3], 72), width=max(2, int(width * 5)), joint="curve")
    draw.line(pts, fill=(*color[:3], 210), width=max(2, int(width * 2.2)), joint="curve")
    draw.line(pts, fill=(235, 250, 255, 255), width=max(2, int(width * .72)), joint="curve")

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

def draw_branching_bolt(draw, start, angle, length, rng, width=3, depth=2, spread=12):
    end = (start[0] + math.cos(angle)*length, start[1] + math.sin(angle)*length)
    pts = jagged_path(start, end, rng, segments=max(5, int(length/24)), spread=spread)
    bolt(draw, pts, (95, 215, 255), width)
    if depth:
        for index in sorted(set([max(1, len(pts)//3), max(2, 2*len(pts)//3)])):
            if index >= len(pts)-1:
                continue
            branch_angle = angle + rng.choice((-1, 1))*rng.uniform(.62, 1.15)
            draw_branching_bolt(draw, pts[index], branch_angle, length*rng.uniform(.24,.38),
                                rng, max(1.2,width*.68), depth-1, spread*.72)

def orb_frame(rgb, frame, seed):
    rng = random.Random(seed + frame*173)
    im = Image.new("RGBA", (N, N), (0, 0, 0, 0))

    # Soft atmospheric halo behind the glass sphere.
    halo = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    hd = ImageDraw.Draw(halo)
    for rr, alpha in [(R+48, 9), (R+34, 16), (R+22, 30), (R+12, 45), (R+5, 65)]:
        hd.ellipse((C-rr,C-rr,C+rr,C+rr), fill=(*rgb, alpha))
    im = Image.alpha_composite(im, halo.filter(ImageFilter.GaussianBlur(24)))

    # Outer electric corona: visible forks jump around and away from the orb.
    corona = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    cd = ImageDraw.Draw(corona)
    for j in range(8):
        a = frame*.29 + j*math.tau/8 + rng.uniform(-.22,.22)
        start = (C+math.cos(a)*(R+3), C+math.sin(a)*(R+3))
        reach = rng.uniform(18, 37)*SCALE
        end = (C+math.cos(a)* (R+reach), C+math.sin(a)*(R+reach))
        pts = jagged_path(start, end, rng, 4, 8*SCALE)
        bolt(cd, pts, rgb, 3.2*SCALE)
        if j % 2 == 0:
            k = pts[2]
            branch_angle = a + rng.choice((-1,1))*rng.uniform(.7,1.2)
            branch_end = (k[0]+math.cos(branch_angle)*18*SCALE,
                          k[1]+math.sin(branch_angle)*18*SCALE)
            bolt(cd, jagged_path(k, branch_end, rng, 3, 5*SCALE), rgb, 2*SCALE)
    im = Image.alpha_composite(im, corona.filter(ImageFilter.GaussianBlur(7)))
    im = Image.alpha_composite(im, corona)

    # Glass body with deep blue-black core and luminous colored depth.
    glass = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glass)
    gd.ellipse((C-R,C-R,C+R,C+R), fill=(3, 13, 32, 218))
    for k in range(22, 0, -1):
        rr = R*k/22
        alpha = 5 + (22-k)*2
        gd.ellipse((C-rr,C-rr,C+rr,C+rr),
                   fill=(rgb[0]//3, rgb[1]//3, min(255,rgb[2]//2+18), alpha))
    gd.ellipse((C-R,C-R,C+R,C+R), outline=(*rgb,245), width=8)
    gd.ellipse((C-R+9,C-R+9,C+R-9,C+R-9), outline=(220,248,255,170), width=3)
    gd.arc((C-R+14,C-R+14,C+R-14,C+R-14), 198, 258, fill=(255,255,255,235), width=6)
    gd.arc((C-R+11,C-R+11,C+R-11,C+R-11), 280, 340, fill=(*rgb,220), width=5)
    gd.ellipse((C-49*SCALE,C-49*SCALE,C+49*SCALE,C+49*SCALE), fill=(0,5,20,58))
    im = Image.alpha_composite(im, glass)

    # Several independent lightning streams move through the inside of the orb.
    inner = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    idraw = ImageDraw.Draw(inner)
    for j in range(7):
        a = frame*.38 + j*math.tau/7 + rng.uniform(-.38,.38)
        start = (C+math.cos(a)*R*.82, C+math.sin(a)*R*.82)
        direction = a + math.pi + rng.uniform(-.72,.72)
        length = R*rng.uniform(.72,1.42)
        draw_branching_bolt(idraw, start, direction, length, rng,
                            width=rng.uniform(2.1,3.1)*SCALE, depth=2, spread=10*SCALE)

    # A few crossing arcs give the core a constantly changing, charged look.
    for j in range(3):
        a = frame*.22 + j*math.tau/3
        start=(C+math.cos(a)*R*.60,C+math.sin(a)*R*.60)
        end=(C-math.cos(a+.45)*R*.62,C-math.sin(a+.45)*R*.62)
        bolt(idraw,jagged_path(start,end,rng,9,9*SCALE),rgb,2.2*SCALE)

    # Clip internal lightning strictly to the glass interior.
    mask = Image.new("L", (N,N), 0)
    ImageDraw.Draw(mask).ellipse((C-R+12,C-R+12,C+R-12,C+R-12), fill=255)
    inner.putalpha(ImageChops.multiply(inner.getchannel("A"),mask))
    haze = inner.filter(ImageFilter.GaussianBlur(10))
    haze.putalpha(haze.getchannel("A").point(lambda value:int(value*.72)))
    im = Image.alpha_composite(im,haze)
    im = Image.alpha_composite(im,inner)

    # Bright glass reflections and a fine rim on top of the electricity.
    shine = Image.new("RGBA",(N,N),(0,0,0,0))
    sd = ImageDraw.Draw(shine)
    sd.arc((C-R+17,C-R+17,C+R-17,C+R-17),205,250,fill=(255,255,255,245),width=5)
    sd.ellipse((C-53*SCALE,C-79*SCALE,C-12*SCALE,C-69*SCALE),fill=(255,255,255,95))
    im = Image.alpha_composite(im,shine)

    # Keep a clean transparent exterior, including the electrical corona.
    return im.resize((S,S),Image.Resampling.LANCZOS)

for idx,(name,color) in enumerate(PALETTES,1):
    sheet = Image.new("RGBA",(S*4,S*2),(0,0,0,0))
    for frame in range(8):
        sheet.alpha_composite(orb_frame(color,frame,idx*1000),
                              ((frame%4)*S,(frame//4)*S))
    sheet.save(f"{OUT}/orbe-eletrico-fase-{idx:02d}-{name}-8frames.png",optimize=True)
