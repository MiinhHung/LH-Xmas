"""Vẽ màn mở đầu -> img/church.webp, img/church-door.webp, img/town.webp (phố Noel), img/town-m.webp (bản điện thoại)
Chạy: python tools/church.py [church|door|town]   (cần Chrome và Pillow)
Hệ toạ độ trùng với viewBox 320x380 trong index.html; ảnh phủ rộng hơn: x -110..430, y -30..410."""
import base64, io, math, random, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
R = random.Random(24)
u = R.uniform
VX, VY, VW, VH, SCALE = -110, -30, 540, 440, 3


def P(d, **k):
    return f'<path d="{d}" ' + " ".join(f'{a.replace("_", "-")}="{v}"' for a, v in k.items()) + "/>"

def hsl(h, s, l): return f"hsl({h:.0f} {s:.0f}% {l:.0f}%)"

def stones(x0, y0, x1, y1, h=6.2, light=40):
    """Tường đá xếp hàng, mỗi viên một sắc độ, có gờ sáng phía trên và bóng phía dưới."""
    o = [f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="#23264a"/>']
    y = y0
    while y < y1:
        x = x0 - u(0, 9)
        while x < x1:
            w = u(8, 15)
            l = light + u(-5, 5)
            hue, sat = (u(224, 238), u(15, 24)) if R.random() < .8 else (u(15, 35), u(6, 12))
            o.append(f'<rect x="{x+.3:.2f}" y="{y+.3:.2f}" width="{w-.6:.2f}" height="{h-.6:.2f}" rx=".9" fill="{hsl(hue,sat,l)}"/>')
            o.append(P(f"M{x+1:.2f} {y+.6:.2f}h{w-2:.2f}", stroke=hsl(hue, sat, l + 13), stroke_width=.35, opacity=.8))
            o.append(P(f"M{x+1:.2f} {y+h-.6:.2f}h{w-2:.2f}", stroke="#14173a", stroke_width=.45, opacity=.6))
            x += w
        y += h
    return "".join(o)

def shingles(x0, y0, x1, y1, w=4.6, h=4.2, light=25):
    o, y, r = [], y0, 0
    while y < y1:
        x = x0 - (w / 2 if r % 2 else 0)
        while x < x1:
            l = light + u(-4, 4)
            o.append(P(f"M{x:.2f} {y:.2f}h{w}v{h}q{-w/2} 2 {-w} 0z", fill=hsl(u(226, 240), 30, l), stroke="#0d1030", stroke_width=.4))
            x += w
        y += h; r += 1
    return "".join(o)

def snow(pts, thick=6, ice=0):
    """Lớp tuyết đọng theo đường gấp khúc; mép dưới gợn, có thể treo băng nhũ."""
    dense = []
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(2, int(math.hypot(bx - ax, by - ay) / 3))
        dense += [(ax + (bx - ax) * i / n, ay + (by - ay) * i / n) for i in range(n)]
    dense.append(pts[-1])
    ph = u(0, 6)
    n = len(dense) - 1
    edge = lambda i: min(1, i / 1.5, (n - i) / 1.5)
    top = [(x, y - thick * .42 * edge(i) - .5 * math.sin(i * .8 + ph)) for i, (x, y) in enumerate(dense)]
    bot = [(x, y + thick * edge(i) * (.55 + .3 * math.sin(i * .95 + ph) + u(-.12, .12))) for i, (x, y) in enumerate(dense)]
    def smooth(q):
        s = ""
        for a, b in zip(q, q[1:]):
            s += f"Q{a[0]:.2f} {a[1]:.2f} {(a[0]+b[0])/2:.2f} {(a[1]+b[1])/2:.2f}"
        return s + f"L{q[-1][0]:.2f} {q[-1][1]:.2f}"
    d = f"M{top[0][0]:.2f} {top[0][1]:.2f}" + smooth(top) + smooth(bot[::-1]) + "Z"
    o = ""
    if ice:
        for i in range(1, n):
            if R.random() < ice:
                x, y = bot[i]; L = u(3, 8.5)
                o += P(f"M{x-.8:.2f} {y-1.2:.2f}L{x:.2f} {y+L:.2f}L{x+.8:.2f} {y-1.2:.2f}Z", fill="url(#ice)")
    o += f'<g transform="translate(.6 1.8)" opacity=".5" filter="url(#b1)">{P(d, fill="#0a0d2b")}</g>'
    o += P(d, fill="#a9b8e6")
    o += f'<g clip-path="none" transform="translate(-.3 -1)">{P(d, fill="#f3f6ff")}</g>'
    return o

def arch(cx, y0, y1, r):  # y0 = đỉnh vòm
    return f"M{cx-r} {y1}V{y0+r}A{r} {r} 0 0 1 {cx+r} {y0+r}V{y1}Z"

def voussoirs(cx, cy, r0, r1, n, light=50):
    """Vành đá vòm xếp hình nan quạt."""
    o = ""
    for i in range(n):
        a, b = math.pi * (1 + (i + .06) / n), math.pi * (1 + (i + .94) / n)
        q = [(cx + r * math.cos(t), cy + r * math.sin(t)) for r, t in ((r0, a), (r1, a), (r1, b), (r0, b))]
        l = light + u(-4, 4) + 5 * math.cos((a + b) / 2 + 2.2)
        o += P(f"M{q[0][0]:.2f} {q[0][1]:.2f}L{q[1][0]:.2f} {q[1][1]:.2f}A{r1} {r1} 0 0 1 {q[2][0]:.2f} {q[2][1]:.2f}L{q[3][0]:.2f} {q[3][1]:.2f}A{r0} {r0} 0 0 0 {q[0][0]:.2f} {q[0][1]:.2f}Z", fill=hsl(230, 18, l))
    return o

GLASS = ["#ffd678", "#ffbd4f", "#ffe7a6", "#f5933d", "#e2574a", "#ffcb62", "#5fa8c9", "#ffe19a", "#7cb884"]

def window(cx, y0, y1, r):
    """Cửa sổ vòm: hốc đá, kính màu ghép chì, bậu cửa phủ tuyết."""
    i = f"w{int(cx)}"
    o = f'<ellipse cx="{cx}" cy="{(y0+y1)/2}" rx="{r*2.5}" ry="{(y1-y0)*.75}" fill="url(#warm)" opacity=".6"/>'
    o += P(arch(cx, y0 - 3.5, y1 + 1, r + 3.5), fill="#1b1d40")
    o += voussoirs(cx, y0 + r, r + .4, r + 4.4, 9)
    for s in (-1, 1):
        y = y0 + r
        while y < y1:
            o += f'<rect x="{cx + s*(r+2.4) - 2:.2f}" y="{y+.3:.2f}" width="4" height="6.2" rx=".6" fill="{hsl(230,18,48+u(-5,5))}"/>'
            y += 6.8
    o += f'<clipPath id="{i}"><path d="{arch(cx, y0, y1, r)}"/></clipPath><g clip-path="url(#{i})">'
    y, row = y0 - 2, 0
    while y < y1 + 5:
        for c in range(-3, 4):
            x = cx + c * r / 2 + (r / 4 if row % 2 else 0)
            o += P(f"M{x:.2f} {y-4.6:.2f}l{r/4:.2f} 4.6l{-r/4:.2f} 4.6l{-r/4:.2f} -4.6z", fill=R.choice(GLASS), stroke="#3b2410", stroke_width=.4)
            x += r / 4
            o += P(f"M{x:.2f} {y:.2f}l{r/4:.2f} 4.6l{-r/4:.2f} 4.6l{-r/4:.2f} -4.6z", fill=R.choice(GLASS), stroke="#3b2410", stroke_width=.4)
        y += 9.2; row += 2
    o += f'<rect x="{cx-r}" y="{y0}" width="{2*r}" height="{y1-y0}" fill="url(#glassLight)"/>'
    o += P(arch(cx, y0, y1, r), fill="none", stroke="#150f22", stroke_width=2.4, opacity=.6)
    o += "</g>"
    m = r / 2
    fy = y0 + r + 3
    o += P(f"M{cx} {fy}V{y1}M{cx-r} {fy+m}A{m} {m} 0 0 1 {cx} {fy+m}A{m} {m} 0 0 1 {cx+r} {fy+m}M{cx-r} {(fy+y1)/2+6}H{cx+r}", stroke="#2a2036", stroke_width=1.5, fill="none")
    o += f'<circle cx="{cx}" cy="{y0+r*.72}" r="{r*.36}" stroke="#2a2036" stroke-width="1.3" fill="#e2574a" fill-opacity=".55"/>'
    o += f'<rect x="{cx-r-6}" y="{y1}" width="{2*r+12}" height="4.4" rx=".8" fill="#6d729a"/>'
    return o + snow([(cx - r - 6.5, y1), (cx + r + 6.5, y1)], 3.4, .12)

def _mark():
    """Cắt phần biểu tượng vàng (bỏ chữ trắng) từ logo nét cao."""
    im = Image.open(ROOT / "img" / "logo-lighthuman-hd.png").convert("RGBA")
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and r - b < 40: px[x, y] = (0, 0, 0, 0)
    return im.crop(im.getchannel("A").point(lambda v: 255 * (v > 40)).getbbox())

LOGO = _mark()

def logo_uri():
    b = io.BytesIO(); LOGO.save(b, "PNG")
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

def medallion(cx, cy, r):
    o = f'<circle cx="{cx}" cy="{cy}" r="{r*2.1}" fill="url(#warm)" opacity=".6"/><circle cx="{cx}" cy="{cy}" r="{r+5}" fill="#1b1d40"/>'
    for k in range(20):
        a, b = 2 * math.pi * (k + .05) / 20, 2 * math.pi * (k + .95) / 20
        q = [(cx + d * math.cos(t), cy + d * math.sin(t)) for d, t in ((r + .5, a), (r + 4.8, a), (r + 4.8, b), (r + .5, b))]
        o += P("M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in q) + "Z", fill=hsl(230, 18, 49 + 8 * math.cos(a + 2.3) + u(-3, 3)))
    o += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#241a2c"/>'
    # mặt kính xanh đêm, logo LightHuman vàng sáng ở giữa
    o += f'<circle cx="{cx}" cy="{cy}" r="{r-.8}" fill="url(#medal)" stroke="#e0a848" stroke-width="1"/>'
    w = r * 1.5; h = w * LOGO.height / LOGO.width
    o += f'<ellipse cx="{cx}" cy="{cy}" rx="{r*.95}" ry="{r*.7}" fill="url(#warm)" opacity=".6"/>'
    o += f'<image href="{logo_uri()}" x="{cx-w/2}" y="{cy-h/2+.6}" width="{w}" height="{h}"/>'
    a0, a1 = math.radians(205), math.radians(335)
    return o + snow([(cx + (r + 5) * math.cos(a0 + (a1 - a0) * t / 8), cy + (r + 5) * math.sin(a0 + (a1 - a0) * t / 8)) for t in range(9)], 2.6)

def ledge(x0, x1, y, h=4, dent=True, ice=.12):
    o = f'<rect x="{x0}" y="{y+h}" width="{x1-x0}" height="5" fill="#0c0f2e" opacity=".45"/>'
    if dent:
        x = x0 + 2
        while x < x1 - 3:
            o += f'<rect x="{x:.2f}" y="{y+h}" width="2.6" height="3" fill="#62678f"/>'; x += 5
    o += f'<rect x="{x0}" y="{y}" width="{x1-x0}" height="{h}" rx=".8" fill="#777ca4"/><rect x="{x0}" y="{y+h-1}" width="{x1-x0}" height="1" fill="#3a3e68"/>'
    return o + snow([(x0 - .5, y), (x1 + .5, y)], 3.6, ice)

def pine(cx, base, H, W, far=False, lights=False):
    """Thông: hàng trăm nhánh rủ, tuyết đọng mặt trên từng nhánh."""
    o = f'<rect x="{cx-W*.035}" y="{base-H*.1}" width="{W*.07}" height="{H*.12}" fill="#2a1c1c"/>'
    tiers = max(8, int(H / 7.5))
    bulbs = ""
    for t in range(tiers, -1, -1):
        f = t / tiers
        y = base - H * .08 - H * .9 * (1 - f)
        half = W / 2 * (f ** .85) * u(.9, 1.06) + 1
        drop = H * .07 + half * .2
        nb = max(4, int(half / 1.5))
        for k in sorted(range(-nb, nb + 1), key=lambda k: -abs(k)):
            s = k / nb
            ex, ey = cx + half * s + u(-1, 1), y + drop * (.65 + .5 * (1 - abs(s))) + u(-1.2, 1.2)
            sh = 1 if s < 0 else .72
            col = hsl(u(212, 224), 34, u(15, 20)) if far else hsl(u(152, 172), u(28, 38), u(11, 21) * sh)
            wd = 2.6 if far else 2.3
            o += P(f"M{cx+half*s*.15:.1f} {y-H*.03:.1f}Q{cx+half*s*.7:.1f} {y+drop*.1:.1f} {ex:.1f} {ey:.1f}", stroke=col, stroke_width=wd, fill="none")
            if not far:
                for m in range(3):
                    q = u(.5, 1)
                    bx, by = cx + half * s * q, y + (ey - y) * q * q
                    o += P(f"M{bx:.1f} {by:.1f}l{(1.8 if s>0 else -1.8)*u(.4,1):.1f} {u(1.6,3.4):.1f}", stroke=hsl(160, 30, u(9, 24) * sh), stroke_width=.6)
            if R.random() < (.3 if far else .62):
                c = ("#5a689f" if far else ("#eef3ff" if s < .15 else "#b9c6ee"))
                a = u(.45, .7)
                x1, y1 = cx + half * s * a, y + (ey - y) * a * a - 1.2
                o += P(f"M{x1:.1f} {y1:.1f}Q{(x1+ex)/2:.1f} {(y1+ey)/2-1.6:.1f} {ex:.1f} {ey-1:.1f}", stroke=c, stroke_width=f"{u(1.1,2.3):.1f}", fill="none", opacity=.92)
            if lights and t % 2 == 0 and k % 3 == 0:
                bulbs += f'<circle cx="{ex:.1f}" cy="{ey-1:.1f}" r="4" fill="url(#warm)"/><circle cx="{ex:.1f}" cy="{ey-1:.1f}" r="1" fill="#ffe9ae"/>'
    return f'<g stroke-linecap="round">{o}{bulbs}</g>'

def lamp(x, y):
    o = f'<ellipse cx="{x}" cy="{y}" rx="24" ry="5" fill="url(#warm)" opacity=".8"/>'
    o += P(f"M{x} {y}V{y-40}", stroke="#12132b", stroke_width=2) + P(f"M{x-.5} {y-2}V{y-38}", stroke="#5d6390", stroke_width=.4)
    o += P(f"M{x-3.4} {y}h6.8l-1.6 -5h-3.6zM{x-2.6} {y-40}h5.2l1 -2h-7.2z", fill="#12132b")
    o += P(f"M{x-3} {y-42}h6l1.4 -10h-8.8z", fill="#ffe39b") + P(f"M{x-3} {y-42}h6l1.4 -10h-8.8zM{x} {y-42}v-10", fill="none", stroke="#12132b", stroke_width=.8)
    o += P(f"M{x-5.6} {y-52}h11.2l-4 -4.6h-3.2z", fill="#12132b") + f'<circle cx="{x}" cy="{y-47}" r="24" fill="url(#warm)"/>'
    return o + snow([(x - 5.6, y - 52.6), (x, y - 56.6), (x + 5.6, y - 52.6)], 2.4)

DEFS = """<defs>
<radialGradient id="warm"><stop offset="0" stop-color="#ffc766" stop-opacity=".75"/><stop offset=".45" stop-color="#ff9f3f" stop-opacity=".25"/><stop offset="1" stop-color="#ff8a2b" stop-opacity="0"/></radialGradient>
<radialGradient id="medal"><stop offset="0" stop-color="#2b2f6e"/><stop offset="1" stop-color="#0c0f30"/></radialGradient>
<linearGradient id="glassLight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2316" stop-opacity=".45"/><stop offset=".6" stop-color="#ffd98a" stop-opacity=".3"/><stop offset="1" stop-color="#fff3c8" stop-opacity=".6"/></linearGradient>
<linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eeff"/><stop offset="1" stop-color="#9db4ee" stop-opacity=".5"/></linearGradient>
<linearGradient id="moon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c8ff" stop-opacity=".28"/><stop offset=".35" stop-color="#8fa2ec" stop-opacity=".04"/><stop offset="1" stop-color="#070925" stop-opacity=".5"/></linearGradient>
<linearGradient id="naveShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080a28" stop-opacity=".55"/><stop offset="1" stop-color="#080a28" stop-opacity=".1"/></linearGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3eaff"/><stop offset=".35" stop-color="#a9b8ea"/><stop offset="1" stop-color="#4a59a6"/></linearGradient>
<radialGradient id="belfry" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#8a4d22"/><stop offset=".6" stop-color="#3a2030"/><stop offset="1" stop-color="#14122e"/></radialGradient>
<linearGradient id="fadeX"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="fadeY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".15" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="mx" maskUnits="userSpaceOnUse" x="-110" y="-30" width="540" height="440"><rect x="-110" y="-30" width="540" height="440" fill="url(#fadeX)"/></mask>
<mask id="my" maskUnits="userSpaceOnUse" x="-110" y="-30" width="540" height="440"><rect x="-110" y="-30" width="540" height="376" fill="#fff"/><rect x="-110" y="345" width="540" height="62" fill="url(#fadeY)"/></mask>
<filter id="b1"><feGaussianBlur stdDeviation="1"/></filter><filter id="b4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="rough" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .03  0 0 0 0 .04  0 0 0 0 .14  1.5 0 0 0 -.55" result="s"/><feComposite in="s" in2="SourceAlpha" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter>
<clipPath id="cNave"><path d="M58 360V198L160 118L262 198V360Z"/></clipPath>
<clipPath id="cTower"><path d="M120 360V90H200V360Z"/></clipPath>
<clipPath id="cSpire"><path d="M112 92L160 10L208 92Z"/></clipPath>
</defs>"""

def church():
    o = ""
    # gian chính
    n = stones(58, 114, 262, 360, light=34)
    n += '<rect x="58" y="110" width="204" height="250" fill="url(#naveShade)"/><rect x="58" y="110" width="204" height="250" fill="url(#moon)"/>'
    n += '<rect x="108" y="110" width="12" height="250" fill="#080a28" opacity=".25"/><rect x="200" y="110" width="20" height="250" fill="#080a28" opacity=".5" filter="url(#b4)"/>'
    o += f'<g clip-path="url(#cNave)" filter="url(#rough)">{n}</g>'
    # hàng vòm nhỏ dưới mái
    for s in (-1, 1):
        for k in range(8):
            x = 160 + s * (45 + k * 7.2); y = 118 + abs(x - 160) * .784 + 11
            o += P(f"M{x-3.4:.1f} {y+4:.1f}v-3a3.4 3.4 0 0 1 6.8 0v3", fill="#14173a", stroke="#6b7098", stroke_width=1)
    # trụ tường
    for x in (50, 258):
        o += f'<clipPath id="bt{x}"><rect x="{x}" y="236" width="12" height="122"/></clipPath><g clip-path="url(#bt{x})" filter="url(#rough)">{stones(x, 236, x+12, 358, light=44 if x < 99 else 31)}</g>'
        o += P(f"M{x-1.5} 236L{x+6} 225L{x+13.5} 236Z", fill="#777ca4")
        o += snow([(x - 2, 236), (x + 6, 225), (x + 14, 236)], 5, .12)
    o += window(85, 230, 300, 13) + window(235, 230, 300, 13)
    # mái gian chính
    for s in (-1, 1):
        X = lambda v: 160 + s * v
        o += P(f"M{X(38)} {144}L{X(114)} {204}L{X(114)} {210}L{X(38)} {150.5}Z", fill="#2a1f33")
        o += snow([(X(38), 143), (X(116), 205)], 11, .22)

    # tháp
    t = stones(120, 88, 200, 360, light=43) + '<rect x="120" y="88" width="80" height="272" fill="url(#moon)"/>'
    o += f'<g clip-path="url(#cTower)" filter="url(#rough)">{t}</g>'
    y, k = 97, 0
    while y < 350:
        w = 9 if k % 2 else 6.4
        for x, l in ((119, 60), (201 - w, 37)):
            o += f'<rect x="{x}" y="{y+.3:.1f}" width="{w}" height="6.6" rx=".7" fill="{hsl(230,18,l+u(-3,3))}"/>'
        y += 7.2; k += 1
    # tầng chuông
    o += P(arch(160, 98, 151, 27), fill="#1b1d40") + voussoirs(160, 125, 25.5, 30, 13)
    o += P(arch(160, 100, 151, 25), fill="url(#belfry)")
    o += P("M136 106.5H184", stroke="#4c2f22", stroke_width=3.6) + P("M137 105.4H183", stroke="#8b5a3a", stroke_width=.7)
    o += P("M136 151V125A24 24 0 0 1 160 101", fill="none", stroke="#070818", stroke_width=3, opacity=.5)
    o += ledge(116, 204, 153, 4.4)
    o += medallion(160, 196, 21)
    o += ledge(118, 202, 233, 3.6)

    # cổng vòm nhiều lớp
    o += '<ellipse cx="160" cy="300" rx="58" ry="66" fill="url(#warm)" opacity=".55"/>'
    for r, l in ((36.5, 55), (32.4, 45)):
        o += voussoirs(160, 292, r - 4, r, 17 if r > 34 else 13, l)
        for s in (-1, 1):
            x = 160 + s * (r - 2)
            o += f'<rect x="{x-2+.3}" y="292" width="3.5" height="60" fill="{hsl(230,18,l+(4 if s<0 else -8))}"/><rect x="{x-1.4}" y="292" width=".7" height="60" fill="#cfd8ff" opacity=".35"/>'
            o += f'<rect x="{x-2.6}" y="289.6" width="5.2" height="3.6" rx=".6" fill="#8b90b6"/><rect x="{x-2.6}" y="348" width="5.2" height="5" fill="#6d729a"/>'
    o += P("M131.6 352V292A28.4 28.4 0 0 1 188.4 292V352Z", fill="#1a0d14")
    a0, a1 = math.radians(200), math.radians(340)
    o += snow([(160 + 37.5 * math.cos(a0 + (a1 - a0) * i / 12), 292 + 37.5 * math.sin(a0 + (a1 - a0) * i / 12)) for i in range(13)], 3.4, .08)

    # chóp tháp: ba mặt ngói, mặt trái ăn trăng
    s = shingles(108, 8, 212, 96)
    s += P("M160 10L112 92H138Z", fill="#a9bbff", opacity=".24") + P("M160 10L182 92H208Z", fill="#04051c", opacity=".5")
    s += P("M160 10L138 92M160 10L182 92", stroke="#8390c9", stroke_width=.8, opacity=".7")
    o += f'<g clip-path="url(#cSpire)">{s}</g>'
    # tuyết bám trên ngói: dày ở chân, thưa dần lên đỉnh
    pat, w, h = "", 4.6, 4.2
    for r in range(21):
        y = 8 + r * h
        for c in range(24):
            x = 108 + c * w - (w / 2 if r % 2 else 0)
            f = r / 20
            cover = .5 + .5 * math.sin(x * .16 + r * .55) * math.cos(r * .8 - x * .05)
            if cover * .75 + f * f * .55 + u(-.12, .12) < .58: continue
            left = x + w / 2 < 160 + (y - 10) * .27
            d = u(1.8, 3.4)
            pat += P(f"M{x-.2:.2f} {y+h-d+.6:.2f}q{w/2} -1.4 {w+.4} 0v{d-.4:.2f}q{-w/2} 2.2 {-w-.4} 0z", fill="#eef3ff" if left else "#8f9ed6")
    o += f'<g clip-path="url(#cSpire)">{pat}</g>'
    o += snow([(159, 12), (111, 92)], 5) + snow([(161, 12), (209, 92)], 3.4)
    o += ledge(112, 208, 90, 4.6, ice=.3)
    # chóp nhỏ hai góc
    for x in (117, 203):
        o += f'<rect x="{x-3.4}" y="78" width="6.8" height="12" fill="{"#7d83ad" if x<160 else "#4b507a"}"/>' + P(f"M{x-4.6} 78L{x} 60L{x+4.6} 78Z", fill="#343a6b") + snow([(x - 4.8, 78), (x, 60), (x + 4.8, 78)], 3)
    # thánh giá
    o += '<circle cx="160" cy="-4" r="24" fill="url(#warm)" opacity=".7"/><circle cx="160" cy="10" r="2.6" fill="#d9a441"/>'
    o += P("M160 10V-17M152 -8.5H168", stroke="#8a5a1a", stroke_width=3.4) + P("M159.6 10V-17M152 -8.9H168", stroke="#ffdf94", stroke_width=2)
    # giá sắt đỡ ròng rọc của dây chuông
    o += P("M200 141H212M200 152L209 142", stroke="#0f1026", stroke_width=2, fill="none") + P("M200 140.3H212", stroke="#6f76a6", stroke_width=.5)

    # bậc thềm
    for i, (w, y) in enumerate(((36, 351), (41, 355.4), (46, 359.8))):
        o += f'<rect x="{160-w}" y="{y}" width="{2*w}" height="4.6" fill="{["#7f7a92","#6f6c8b","#5f5f84"][i]}"/><rect x="{160-w}" y="{y}" width="{2*w}" height="1.3" fill="#ffdca6" opacity=".7"/>'
        for q in (-1, 1):
            o += snow(sorted([(160 + q * w, y + .4), (160 + q * (w - 13 + i * 2), y + .4)]), 3)
    o += lamp(100, 368) + lamp(222, 368)
    o += pine(18, 366, 128, 58, lights=True) + pine(302, 367, 132, 60, lights=True)
    for x in (18, 302):
        o += f'<ellipse cx="{x}" cy="370.5" rx="33" ry="4.6" fill="#8e9dd8" filter="url(#b1)"/><ellipse cx="{x-3}" cy="369.4" rx="26" ry="2.6" fill="#c3d0f8" filter="url(#b1)"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VX} {VY} {VW} {VH}" width="{VW}" height="{VH}">{DEFS}{o}</svg>'

def wreath(cx, cy, r):
    o = f'<circle cx="{cx+.6}" cy="{cy+1}" r="{r}" fill="none" stroke="#1a0508" stroke-width="4" opacity=".5"/>'
    for _ in range(260):
        a, d = u(0, 6.283), r + u(-1.5, 1.5)
        x, y, b = cx + d * math.cos(a), cy + d * math.sin(a), a + u(.6, 2.4)
        o += P(f"M{x:.2f} {y:.2f}l{1.7*math.cos(b):.2f} {1.7*math.sin(b):.2f}", stroke=hsl(u(130, 158), 42, u(16, 38)), stroke_width=.5)
    for k in range(7):
        a = k * .9
        o += f'<circle cx="{cx+r*math.cos(a):.2f}" cy="{cy+r*math.sin(a):.2f}" r=".75" fill="{"#ffd67a" if k%2 else "#ff5a50"}"/>'
    y = cy + r
    return o + P(f"M{cx} {y}l-3.2 -1.7v3.6zM{cx} {y}l3.2 -1.7v3.6zM{cx} {y}l-1.8 5M{cx} {y}l1.8 5", fill="#d8323c", stroke="#d8323c", stroke_width=.8)

def door():
    """Cửa gỗ hai cánh, 56x88."""
    o = '<defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0508" stop-opacity=".6"/><stop offset=".4" stop-color="#1a0508" stop-opacity="0"/><stop offset="1" stop-color="#ffb45a" stop-opacity=".18"/></linearGradient><filter id="g" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".5 .03" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .01  0 0 0 0 .02  1.7 0 0 0 -.6"/><feComposite in2="SourceAlpha" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter></defs><g filter="url(#g)">'
    for i in range(10):
        o += f'<rect x="{i*5.6}" y="0" width="5.6" height="88" fill="{hsl(u(354,362),52,u(26,33))}"/>'
    o += "</g>"
    for i in range(10):
        o += f'<rect x="{i*5.6-.25}" width=".5" height="88" fill="#210608"/><rect x="{i*5.6+.3}" width=".25" height="88" fill="#d3756a" opacity=".5"/>'
    for y in (30, 72):  # bản lề sắt rèn
        for m in ("", 'transform="translate(56 0) scale(-1 1)"'):
            o += f"<g {m}>" + P(f"M0 {y}H19M14 {y}q3 -5 7 -4.4M14 {y}q3 5 7 4.4", fill="none", stroke="#120f1c", stroke_width=2, stroke_linecap="round")
            o += P(f"M0 {y-.6}H19", stroke="#767a9c", stroke_width=.35)
            o += "".join(f'<circle cx="{x}" cy="{y}" r=".6" fill="#8d91b3"/>' for x in (3, 8, 13)) + "</g>"
    o += wreath(14.5, 47, 6.6) + wreath(41.5, 47, 6.6)
    o += '<rect width="56" height="88" fill="url(#d)"/><rect x="27.5" width="1" height="88" fill="#0e0305"/>'
    for x in (25, 31):
        o += f'<circle cx="{x}" cy="56" r="1.3" fill="#e0a43a"/><circle cx="{x}" cy="58.4" r="1.9" fill="none" stroke="#ffd98a" stroke-width=".7"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 88" width="56" height="88">{o}</svg>'

# ---------------------------------------------------------------- PHỐ NOEL
TX, TY, TW, TH = -800, 20, 1920, 580      # vùng ảnh phố, cùng hệ toạ độ
MX, MW = -180, 680                        # phần cắt cho điện thoại
WALLS = [("#a8855f", "#5a3826"), ("#93493c", "#3f1f20"), ("#6f8071", "#2f3a38"), ("#6d7ca3", "#2c3355"), ("#b0894a", "#573a1e"), ("#a5907c", "#4a3530"), ("#85505f", "#3b2030")]
SHOPS = ["Tiệm bánh", "Cà phê", "Quà Noel", "Đồ chơi", "Tiệm sách", "Tiệm hoa", "Sô-cô-la", "Tiệm len", "Lò bánh mì"]
BULB = ["#ffe29a", "#ffe29a", "#ff7a62", "#ffe29a", "#7fdc9a", "#ffe29a", "#8cc6ff"]

def bulbs(pts, gap=5, r=.9, sag=0):
    """Dây đèn theo đường gấp khúc."""
    o, k = "", R.randrange(7)
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(1, round(math.hypot(bx - ax, by - ay) / gap))
        for i in range(n):
            t = (i + .5) / n; c = BULB[k % 7]; k += 1
            x, y = ax + (bx - ax) * t, ay + (by - ay) * t + sag * 4 * t * (1 - t)
            o += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*3.6:.1f}" fill="{c}" opacity=".16"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'
    return o

def pane(x, y, w, h, trim, shutter=None, arched=False):
    lit = R.random() < .82
    o = f'<ellipse cx="{x+w/2}" cy="{y+h/2}" rx="{w*1.5}" ry="{h*1.1}" fill="url(#warm)" opacity=".5"/>' if lit else ""
    if shutter:
        for sx in (x - w * .5 - 1, x + w + 1):
            o += f'<rect x="{sx:.1f}" y="{y}" width="{w*.5:.1f}" height="{h}" fill="{shutter}"/>' + "".join(P(f"M{sx+.6:.1f} {y+q:.1f}h{w*.5-1.2:.1f}", stroke="#0a0c22", stroke_width=.35, opacity=.6) for q in range(2, int(h), 2))
    shape = arch(x + w / 2, y - 1.5, y + h, w / 2) if arched else f"M{x} {y}h{w}v{h}h{-w}z"
    o += P(shape, fill="url(#pane)" if lit else "#1c2550", stroke=trim, stroke_width=1.5)
    if lit:  # rèm và bóng đồ vật trong nhà
        o += P(f"M{x+.6} {y+.6}h{w-1.2}q{-w*.05} {h*.3} {-w*.3} {h*.42}q{-w*.1} {-h*.25} {-w*.18} {-h*.36}q{-w*.1} {h*.2} {-w*.2} {h*.36}q{-w*.2} {-h*.1} {-w*.27} {-h*.42}z", fill="#c2562f", opacity=".35")
        if R.random() < .3: o += P(f"M{x+w/2} {y+h*.4}l{w*.24} {h*.55}h{-w*.48}z", fill="#2e4a2c", opacity=".75")
    else:
        o += P(f"M{x+w*.15} {y+h*.8}L{x+w*.7} {y+h*.1}", stroke="#8ea2e8", stroke_width=.8, opacity=.4)
    o += P(f"M{x+w/2} {y}v{h}M{x} {y+h*.42}h{w}", stroke=trim, stroke_width=.8)
    o += f'<rect x="{x-1.6}" y="{y+h}" width="{w+3.2}" height="1.7" fill="{trim}"/>'
    return o + snow([(x - 1.8, y + h), (x + w + 1.8, y + h)], 2)

def ring(cx, cy, r):
    o = "".join(P(f"M{cx+r*math.cos(a)+u(-.5,.5):.2f} {cy+r*math.sin(a)+u(-.5,.5):.2f}l{u(-1,1):.2f} {u(-1,1):.2f}", stroke=hsl(u(130, 155), 38, u(16, 34)), stroke_width=.9) for a in [u(0, 6.28) for _ in range(70)])
    return o + P(f"M{cx} {cy+r}l-2 -1v2.2zM{cx} {cy+r}l2 -1v2.2z", fill="#d8323c")

def house(x, base, s, side, name=None, style=None, w=None):
    """Một căn nhà phố; gốc toạ độ ở giữa chân nhà. side=-1: nằm bên trái nhà thờ."""
    w = w or u(56, 70); style = style or R.choice(["timber", "step", "eave"])
    wall, trim0 = R.choice(WALLS); floors = R.choice([1, 2, 2]); G = 34; F = 25
    H = G + floors * F; hw = w / 2; rh = {"timber": w * .62, "step": w * .55, "eave": 27}[style]
    trim = "#d9cdb8" if style != "timber" else "#3a241c"; i = f"h{int(x*10)}".replace("-", "m")
    o = f'<ellipse cx="0" cy="1" rx="{hw+6}" ry="3" fill="#0b0f33" opacity=".5" filter="url(#b1)"/>'
    # ống khói
    cx = hw * .5 * R.choice((-1, 1)); cy = -H - rh * (.55 if style != "eave" else .95)
    o += f'<path d="M{cx} {cy-15}q-7 -12 2 -22t1 -24q9 10 4 22t2 24z" fill="#aab4e4" opacity=".2" filter="url(#b4)"/>'
    o += f'<rect x="{cx-3.6}" y="{cy-13}" width="7.2" height="26" fill="#5b3434"/><rect x="{cx-4.4}" y="{cy-14}" width="8.8" height="2.6" fill="#7b4c47"/>' + snow([(cx - 4.6, cy - 14), (cx + 4.6, cy - 14)], 3)
    if style == "step":
        n = 5; q = [(-hw, -H)]
        for k in range(n): q += [(-hw + k * hw / n * .86, -H - (k + 1) * rh / n), (-hw + (k + 1) * hw / n * .86, -H - (k + 1) * rh / n)]
        q += [(-a, b) for a, b in q[::-1]]
        body = f"M{-hw} 0L" + "L".join(f"{a:.1f} {b:.1f}" for a, b in q) + f"L{hw} 0Z"
    elif style == "timber": body = f"M{-hw} 0V{-H}L0 {-H-rh:.1f}L{hw} {-H}V0Z"
    else: body = f"M{-hw} 0V{-H}H{hw}V0Z"
    o += f'<clipPath id="{i}"><path d="{body}"/></clipPath><g clip-path="url(#{i})"><g filter="url(#rough)"><rect x="{-hw}" y="{-H-rh}" width="{w}" height="{H+rh}" fill="{wall}"/>'
    if style != "timber":  # gạch
        y = -H - rh
        while y < 0:
            xx = -hw - u(0, 5)
            while xx < hw:
                b = u(4.4, 6); o += f'<rect x="{xx:.1f}" y="{y:.1f}" width="{b-.4:.1f}" height="2.5" fill="{"#fff" if R.random()<.5 else "#000"}" opacity="{u(.02,.13):.2f}"/>'; xx += b
            y += 2.9
    o += "</g>"
    if style == "timber":  # khung gỗ
        d = "".join(f"M{-hw} {-G-k*F}H{hw}" for k in range(floors + 1)) + f"M{-hw+1} 0V{-H}M{hw-1} 0V{-H}M0 {-H}V{-H-rh}M{-hw*.5} {-H}L0 {-H-rh*.62}L{hw*.5} {-H}"
        for k in range(floors):
            y = -G - k * F
            d += f"M{-hw} {y}l{hw*.3} {-F}M{hw} {y}l{-hw*.3} {-F}M{-hw*.03} {y}v{-F}"
        o += P(d, stroke="#2e1b17", stroke_width=2.4, fill="none") + P(d, stroke="#6d4a38", stroke_width=.5, fill="none")
    o += f'<rect x="{-hw}" y="{-H-rh}" width="{w}" height="{H+rh}" fill="url(#night)"/>'
    o += f'<rect x="{-hw if side>0 else hw-w*.2}" y="{-H-rh}" width="{w*.2}" height="{H+rh}" fill="#070925" opacity=".28"/></g>'
    # cửa sổ các tầng
    sh = R.choice([None, "#2f5a48", "#6b2a2c", "#33477a"]) if style != "timber" else None
    n = 3 if w > 64 and not sh else 2; ww = 8.4 if n == 3 else 9.6
    for k in range(floors):
        for c in range(n):
            wx = -hw + w * (c + .5) / n - ww / 2
            o += pane(round(wx, 1), -G - k * F - 19.5, ww, 14, trim, sh, style == "step")
    if style != "eave": o += pane(-4, -H - rh * .42, 8, 10, trim, None, True)
    # mái
    if style == "timber":
        for q in (-1, 1): o += P(f"M0 {-H-rh-2}L{q*(hw+5)} {-H+4}v3.6L0 {-H-rh+3}Z", fill="#2a1a22")
        for q in (-1, 1):
            o += snow([(0, -H - rh - 2), (q * (hw + 5.5), -H + 4)], 6.5, .2)
        o += bulbs([(-hw - 4, -H + 9), (0, -H - rh + 5), (hw + 4, -H + 9)], 5)
    elif style == "step":
        for (ax, ay), (bx, by) in zip(q, q[1:]):
            if ay == by: o += f'<rect x="{min(ax,bx)-.8:.1f}" y="{ay-1.4:.1f}" width="{abs(bx-ax)+1.6:.1f}" height="2" fill="{trim}"/>' + snow([(min(ax, bx) - 1, ay - 1.2), (max(ax, bx) + 1, ay - 1.2)], 3.4, .1)
        o += bulbs([(-hw, -H + 2.4), (hw, -H + 2.4)], 5, sag=2.4)
    else:
        o += f'<clipPath id="r{i}"><path d="M{-hw-4} {-H+2}L{-hw+5} {-H-rh}H{hw-5}L{hw+4} {-H+2}Z"/></clipPath><g clip-path="url(#r{i})">{shingles(-hw-6, -H-rh, hw+6, -H+2)}<rect x="{-hw-6}" y="{-H-rh}" width="{w+12}" height="{rh*.62}" fill="#dfe7ff"/></g>'
        o += snow([(-hw + 4, -H - rh * .42), (hw - 4, -H - rh * .42)], 6) + snow([(-hw + 4.4, -H - rh), (hw - 4.4, -H - rh)], 5) + snow([(-hw - 4.6, -H + 1), (hw + 4.6, -H + 1)], 5, .3)
        for q in (-1, 1):  # cửa sổ mái
            dx = q * w * .24
            o += f'<rect x="{dx-6}" y="{-H-15}" width="12" height="14" fill="{wall}"/><rect x="{dx-6}" y="{-H-15}" width="12" height="14" fill="#0a0d30" opacity=".35"/>' + pane(dx - 3.4, -H - 12.5, 6.8, 8.6, trim)
            o += snow([(dx - 8.5, -H - 13.5), (dx, -H - 21)], 4) + snow([(dx, -H - 21), (dx + 8.5, -H - 13.5)], 4)
        o += bulbs([(-hw - 3, -H + 6), (hw + 3, -H + 6)], 5)
    # tầng trệt: tủ kính, mái hiên, cửa
    ds = side  # cửa ra vào nằm phía xa nhà thờ
    dx = ds * (hw - 10); sx0 = -hw + 4 if ds > 0 else -hw + 19; sw = w - 23
    o += f'<rect x="{-hw}" y="-32" width="{w}" height="32" fill="#1b1022" opacity=".45"/><rect x="{-hw}" y="-33.4" width="{w}" height="2.4" fill="{trim}" opacity=".8"/>'
    o += f'<ellipse cx="{sx0+sw/2}" cy="-10" rx="{sw*.95}" ry="24" fill="url(#warm)"/>'
    o += f'<rect x="{sx0}" y="-19" width="{sw}" height="15.5" fill="url(#pane)" stroke="#3a1d1a" stroke-width="1.6"/>'.replace(".500", ".5")
    for k in range(int(sw / 4.6)):  # hàng bày trong tủ kính
        bx, bh = sx0 + 2 + k * 4.6, u(2.5, 7); c = R.choice(["#a3322f", "#2f6b4c", "#c77a2b", "#6d3a22", "#3d5f93"])
        o += f'<rect x="{bx:.1f}" y="{-3.9-bh:.1f}" width="3.4" height="{bh:.1f}" rx=".6" fill="{c}"/>' + P(f"M{bx+1.7:.1f} {-3.9-bh:.1f}v{bh:.1f}", stroke="#ffe2a0", stroke_width=.5)
    o += P(f"M{sx0+sw/3:.1f} -19v15.5M{sx0+sw*2/3:.1f} -19v15.5", stroke="#3a1d1a", stroke_width=.9)
    a, b, n = sx0 - 2, sx0 + sw + 2, 8; c1 = R.choice(["#b52f34", "#2f7052", "#b5702a", "#3b558f"])
    for k in range(n):
        p0, p1 = a + (b - a) * k / n, a + (b - a) * (k + 1) / n
        o += P(f"M{p0:.2f} -24.5H{p1:.2f}V-18.5a{(p1-p0)/2:.2f} 1.8 0 0 1 {p0-p1:.2f} 0Z", fill=c1 if k % 2 else "#ece3d4")
    o += f'<rect x="{a}" y="-24.5" width="{b-a}" height="8" fill="#0a0d30" opacity=".18"/>' + snow([(a - .6, -24.5), (b + .6, -24.5)], 3, .1)
    if name:
        o += f'<rect x="{sx0+sw/2-18}" y="-34.4" width="36" height="7" rx="1.2" fill="#1c1220" stroke="#d6a14a" stroke-width=".6"/><text x="{sx0+sw/2}" y="-29.2" text-anchor="middle" font-family="Cambria,Times New Roman,serif" font-weight="700" font-size="5.2" fill="#ffe0a0">{name}</text>'
    o += f'<rect x="{dx-6.4}" y="-24" width="12.8" height="24" fill="{trim}"/><rect x="{dx-5}" y="-22.6" width="10" height="22.6" fill="{R.choice(["#6b2226", "#23493d", "#2c3a66", "#5a3420"])}"/><rect x="{dx-3.4}" y="-21" width="6.8" height="7" fill="url(#pane)"/>' + ring(dx, -10.5, 2.4)
    o += f'<rect x="{dx-7.5}" y="-1.8" width="15" height="2.6" fill="#77799c"/>' + snow([(-hw - 1, .6), (dx - 8, .6)] if dx > 0 else [(dx + 8, .6), (hw + 1, .6)], 3.4)
    return f'<g transform="translate({x:.1f} {base:.1f}) scale({s:.3f})">{o}</g>'

def person(x, y, s, coat, hat, flip=1):
    o = '<ellipse cx="0" cy="0" rx="6" ry="1.4" fill="#0b0f33" opacity=".5"/>' + P("M-1.8 0v-7M1.8 0v-7", stroke="#15162e", stroke_width=2.2)
    o += P("M-4.4 -5Q-4 -17 -2 -18.500H2Q4 -17 4.4 -5Z".replace("500", "5"), fill=coat) + P("M1 -18Q4 -16 4.4 -5H1.6Z", fill="#ffb35a", opacity=.28)
    o += P("M-2.8 -16.5Q-5.4 -12 -4 -8.5M2.8 -16.5Q5.4 -12 4.6 -9".replace("800", "8"), stroke=coat, stroke_width=2, fill="none")
    o += '<circle cx="0" cy="-20.8" r="2.7" fill="#d9a684"/>' + P("M-2.9 -21.2Q-2.8 -25 0 -25Q2.8 -25 2.9 -21.2Z", fill=hat) + f'<circle cx="0" cy="-25.2" r="1" fill="#f2f4ff"/><rect x="-3" y="-18.8" width="6" height="1.8" rx=".9" fill="{hat}"/>' + P("M1.6 -18l1.6 5".replace("600", "6"), stroke=hat, stroke_width=1.5)
    return f'<g stroke-linecap="round" transform="translate({x} {y}) scale({s*flip} {s})">{o}</g>'

def snowman(x, y, s):
    o = '<ellipse cx="2" cy="0" rx="11" ry="2" fill="#0b0f33" opacity=".45"/>'
    for cy, r in ((-7, 8), (-18, 5.8), (-26.5, 4.2)): o += f'<circle cx="0" cy="{cy}" r="{r}" fill="url(#ball)"/>'
    o += P("M-5 -19l-7 -5M5 -19l7 -4", stroke="#3a241c", stroke_width=1) + P("M0 -26.5l5 1l-5 .9z", fill="#f08a35")
    o += "".join(f'<circle cx="{a}" cy="{b}" r=".6" fill="#15162e"/>' for a, b in ((-1.5, -28), (1.5, -28), (0, -19.5), (0, -16.5)))
    o += '<rect x="-4.4" y="-23.6" width="8.8" height="2.2" rx="1.1" fill="#cf343c"/><rect x="1.4" y="-23" width="2.2" height="7" rx="1" fill="#b3262f"/>'.replace("200", "2") + P("M-5.6 -29.6h11.2M-3.4 -30v-6h6.800v6z".replace("400", "4").replace("800", "8"), stroke="#191a33", stroke_width=1.2, fill="#191a33") + '<rect x="-3.4" y="-32" width="6.8" height="1.6" fill="#cf343c"/>'
    return f'<g transform="translate({x} {y}) scale({s})">{o}</g>'

def gifts(x, y, s):
    o = '<ellipse cx="0" cy="0" rx="14" ry="2" fill="#0b0f33" opacity=".45"/>'
    for a, w, h, c, r in ((-11, 10, 8, "#b5313a", "#ffd98a"), (0, 11, 6.5, "#2f7052", "#ffe9b8"), (-6, 9, 6, "#d59a3c", "#a3262f")):
        b = -8 - h if a == -6 else -h
        o += f'<rect x="{a}" y="{b}" width="{w}" height="{h}" rx=".6" fill="{c}"/><rect x="{a+w/2-.8}" y="{b}" width="1.6" height="{h}" fill="{r}"/>' + P(f"M{a+w/2} {b}q-3 -4 -3.6 -1t3.6 1q3 -4 3.6 -1t-3.6 1".replace("600", "6"), stroke=r, stroke_width=.8, fill="none")
    return f'<g transform="translate({x} {y}) scale({s})">{o}</g>'

def stall(x, y, s, name):
    """Quầy chợ Noel."""
    o = '<ellipse cx="0" cy="1" rx="34" ry="3.4" fill="#0b0f33" opacity=".5"/><ellipse cx="0" cy="-16" rx="52" ry="34" fill="url(#warm)"/><rect x="-26" y="-34" width="52" height="34" fill="#3c2219"/><rect x="-23" y="-32" width="46" height="18" fill="url(#pane)"/>'
    for k in range(9): o += f'<circle cx="{-20+k*5}" cy="{-27+(k%2)*1.6}" r="1.7" fill="{["#c93a3a","#e2a23c","#3f8a62"][k%3]}"/>' + P(f"M{-20+k*5} -32v3", stroke="#3c2219", stroke_width=.4)
    for k in range(10): o += f'<rect x="{-22+k*4.5}" y="{-14-u(2,5):.1f}" width="3.4" height="5" rx="1" fill="{R.choice(["#a3322f","#8a5426","#d8b27a","#2f6b4c"])}"/>'
    o += "".join(f'<rect x="{-28+k*5.6}" y="-14" width="5.4" height="14" fill="{hsl(18,34,u(20,27))}"/>' for k in range(10)) + '<rect x="-29" y="-15.4" width="58" height="2.4" fill="#8a5a38"/>'
    for k in range(10): o += P(f"M{-32+k*6.4} -34L{-26+k*5.2} -46h5.2L{-25.6+k*6.4} -34v3a3.2 2 0 0 1 -6.4 0z", fill="#b5313a" if k % 2 else "#efe6d8")
    o += snow([(-26.5, -46), (26.5, -46)], 7) + bulbs([(-32, -30), (0, -30), (32, -30)], 4.6, .8, 2)
    o += f'<rect x="-17" y="-43.5" width="34" height="7.4" rx="1.2" fill="#1c1220" stroke="#d6a14a" stroke-width=".6"/><text x="0" y="-38" text-anchor="middle" font-family="Cambria,Times New Roman,serif" font-weight="700" font-size="5.2" fill="#ffe0a0">{name}</text>'
    return f'<g transform="translate({x} {y}) scale({s})">{o}</g>'

TDEFS = """<defs>
<linearGradient id="pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb950"/><stop offset=".6" stop-color="#ffd987"/><stop offset="1" stop-color="#ffeeb9"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101543" stop-opacity=".62"/><stop offset=".6" stop-color="#101543" stop-opacity=".36"/><stop offset="1" stop-color="#4a2216" stop-opacity=".12"/></linearGradient>
<linearGradient id="spill" gradientUnits="userSpaceOnUse" x1="0" y1="362" x2="0" y2="520"><stop offset="0" stop-color="#ffc878" stop-opacity=".6"/><stop offset=".4" stop-color="#ffb35a" stop-opacity=".24"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></linearGradient>
<filter id="b9" filterUnits="userSpaceOnUse" x="-60" y="340" width="440" height="260"><feGaussianBlur stdDeviation="7"/></filter>
<radialGradient id="ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#c3cff6"/><stop offset="1" stop-color="#7383c4"/></radialGradient>
<linearGradient id="plaza" gradientUnits="userSpaceOnUse" x1="0" y1="345" x2="0" y2="600"><stop offset="0" stop-color="#a9b7ea"/><stop offset=".12" stop-color="#7787cb"/><stop offset=".35" stop-color="#424f9c"/><stop offset="1" stop-color="#1d2563"/></linearGradient>
<linearGradient id="tx"><stop offset="0" stop-color="#000"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="ty" x1="0" y1="0" x2="0" y2="1"><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="mtx" maskUnits="userSpaceOnUse" x="-800" y="20" width="1920" height="580"><rect x="-800" y="20" width="1920" height="580" fill="url(#tx)"/></mask>
<mask id="mty" maskUnits="userSpaceOnUse" x="-800" y="20" width="1920" height="580"><rect x="-800" y="20" width="1920" height="580" fill="url(#ty)"/></mask>
</defs>"""

def town():
    M = lambda side, d: 160 + side * d
    floor = lambda d: 350 + 62 * (max(0, d - 130) / 830) ** 1.15      # chân nhà hạ dần khi ra gần người xem
    big = lambda d: .92 + .85 * max(0, d - 130) / 830
    o = '<ellipse cx="160" cy="330" rx="900" ry="190" fill="url(#warm)" opacity=".35"/>'
    # đồi và mái nhà xa
    d = "M-800 360V250"
    for k in range(17): d += f"Q{-740+k*120} {u(170,235):.0f} {-680+k*120} {u(225,262):.0f}"
    o += P(d + "V360Z", fill="#1a2260", opacity=".9")
    for k in range(70):
        x, b = -790 + k * 27.6 + u(-6, 6), u(262, 290); w = u(10, 17); h = u(16, 34)
        o += P(f"M{x-w:.1f} 360V{b-h+10:.1f}L{x:.1f} {b-h-w*.5:.1f}L{x+w:.1f} {b-h+10:.1f}V360Z", fill="#202a6c") + P(f"M{x-w-1:.1f} {b-h+11:.1f}L{x:.1f} {b-h-w*.5:.1f}L{x+w+1:.1f} {b-h+11:.1f}", stroke="#6f7fc6", stroke_width=1.8, fill="none")
        if R.random() < .8: o += f'<rect x="{x-2:.1f}" y="{b-h+14:.1f}" width="3.4" height="4.4" fill="#ffc869" opacity=".8"/>'
    o += "".join(pine(M(s, q), 352, h, h * .46, far=True) for s in (-1, 1) for q, h in ((104, 128), (124, 150), (300, 170), (520, 200)))
    # mặt quảng trường
    g = P("M-800 392Q-420 356 0 349H320Q740 356 1120 392V600H-800Z", fill="url(#plaza)")
    for _ in range(46):
        x, y = u(-780, 1100), u(385, 590)
        g += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{u(30,110):.0f}" ry="{u(2,6):.1f}" fill="{R.choice(["#aebcf0","#1f2869"])}" opacity="{u(.08,.2):.2f}" filter="url(#b4)"/>'
    # đường lát đá dẫn vào cửa, tuyết lấn hai mép
    c, y, h = "", 366, 2.4
    while y < 600:
        t = (y - 366) / 234; hw = 34 + 190 * t; w = 4.5 + 15 * t; x = 160 - hw - u(0, w)
        while x < 160 + hw:
            ww = w * u(.8, 1.25); e = abs(x + ww / 2 - 160) / hw
            if R.random() > e ** 5 * 1.1:
                c += f'<rect x="{x+.4:.1f}" y="{y+.3:.1f}" width="{ww-.9:.1f}" height="{h-.7:.1f}" rx="{h*.3:.1f}" fill="{hsl(u(228,240),u(24,34),u(23,32))}"/>' + P(f"M{x+1.4:.1f} {y+.6:.1f}h{max(.5,ww-2.8):.1f}", stroke="#93a2e0", stroke_width=.4, opacity=.4)
            x += ww
        y += h; h *= 1.075
    g += f'<g opacity=".62">{c}</g>' + P("M130 362H190L262 540H58Z", fill="url(#spill)", filter="url(#b9)")
    o += f'<g mask="url(#mty)">{g}</g>'
    # hai dãy nhà
    names = SHOPS[:]; R.shuffle(names); names = ["Cà phê", "Quà Noel"] + [n for n in names if n not in ("Cà phê", "Quà Noel")]
    order = ["timber", "step", "eave", "timber", "eave", "step", "timber", "step", "eave"]
    gaps = {-1: [], 1: []}
    for s in (-1, 1):
        dist, k = 122, 0
        while dist < 960:
            w = u(56, 68); z = big(dist + 30); at = dist + w * z / 2
            o += f'<ellipse cx="{M(s,at):.0f}" cy="{floor(at)+9:.0f}" rx="{w*z*.62:.0f}" ry="9" fill="url(#warm)" opacity=".85"/>'
            o += house(M(s, at), floor(at), z, s, names[(2 * k + (s > 0)) % len(names)] if k % 3 != 2 else None, order[(k + (2 if s > 0 else 0)) % 9], w)
            dist += w * z + u(3, 9); k += 1; gaps[s].append(dist - 3)
    # thông, đèn đường, quầy hàng, người qua lại
    def tree(x, y, z): return f'<ellipse cx="{x}" cy="{y+2}" rx="{40*z}" ry="{6*z}" fill="#141b52" opacity=".5" filter="url(#b4)"/><g transform="translate({x} {y}) scale({z})">{pine(0,0,132,62,lights=True)}<path d="M0 -141l2.2 5 5.4 .5-4.1 3.6 1.3 5.3-4.8-2.9-4.8 2.9 1.3-5.3-4.1-3.6 5.4-.5z" fill="#ffe08a"/><circle cy="-134" r="13" fill="url(#warm)"/><ellipse cy="3" rx="34" ry="4.5" fill="#a3b1e6" filter="url(#b1)"/></g>'
    def post(x, y, z): return f'<g transform="translate({x} {y}) scale({z})">{lamp(0,0)}</g>'
    for s, a in ((-1, ((330, 402, 1.2), (585, 430, 1.5), (850, 452, 1.8))), (1, ((345, 404, 1.25), (610, 432, 1.5), (870, 452, 1.8)))):
        near = lambda q: min(gaps[s], key=lambda g: abs(g - q))  # đặt vào khe giữa hai nhà để không che bảng tên
        for q, y, z in a: o += tree(M(s, near(q)), y, z)
        for q, y, z in ((205, 384, 1.1), (440, 412, 1.4), (715, 440, 1.75)): o += post(M(s, near(q)), y, z)
    o += stall(-105, 398, 1.05, "Sô-cô-la nóng") if 0 else stall(-112, 402, 1.05, "Ca cao nóng") + stall(684, 424, 1.3, "Kẹo gậy")
    o += snowman(-32, 396, .95) + gifts(350, 390, 1) + snowman(560, 428, 1.25) + gifts(-262, 412, 1.2)
    for x, y, z, c1, c2, f in ((-62, 394, .92, "#6d2b3a", "#e0b04a", 1), (374, 398, .95, "#2f4c7a", "#c8343c", -1), (386, 399, .68, "#a8433a", "#4f9a73", -1), (-150, 416, 1.1, "#31594a", "#c8343c", -1),
                               (452, 416, 1.12, "#5d3a63", "#e8e2d2", 1), (466, 417, 1.16, "#2c3357", "#a83a3a", 1), (-330, 436, 1.35, "#7a4a2a", "#3f7fae", 1), (-316, 437, .95, "#b5313a", "#efe6d8", 1), (650, 442, 1.4, "#31594a", "#e0b04a", 1), (820, 452, 1.5, "#6d2b3a", "#efe6d8", -1)):
        o += person(x, y, z, c1, c2, f)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{TX} {TY} {TW} {TH}" width="{TW}" height="{TH}">{DEFS}{TDEFS}<g mask="url(#mtx)">{o}</g></svg>'

def render(svg, w, h, scale, out, q, final=None):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = Path(t)
        (t / "a.html").write_text(f"<!doctype html><meta charset=utf-8><style>*{{margin:0}}svg{{display:block;zoom:{scale}}}</style>{svg}", encoding="utf-8")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-first-run", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--hide-scrollbars", f"--user-data-dir={t/'p'}", "--default-background-color=00000000",
                        f"--window-size={max(w*scale,600)},{h*scale+200}", f"--screenshot={t/'a.png'}", (t / "a.html").as_uri()], check=True, capture_output=True)
        im = Image.open(t / "a.png").convert("RGBA").crop((0, 0, w * scale, h * scale)); im.load()
    if final:  # ảnh phố: cắt riêng phần giữa, nét hơn, cho điện thoại
        im.crop(((MX - TX) * scale, 0, (MX - TX + MW) * scale, h * scale)).save(ROOT / "img" / "town-m.webp", quality=74, method=4)
        im = im.resize(final, Image.LANCZOS)
    im.save(ROOT / "img" / out, quality=q, method=4)
    print(out, im.size, (ROOT / "img" / out).stat().st_size // 1024, "KB")

def render_town(svg):
    render(svg, TW, TH, 2, "town.webp", 74, final=(3072, 928))

if __name__ == "__main__":
    # python tools/church.py [church] [door] [town] — bỏ trống là xuất hết
    jobs = {"church": lambda: render(church(), VW, VH, SCALE, "church.webp", 80),
            "door": lambda: render(door(), 56, 88, 8, "church-door.webp", 84),
            "town": lambda: render_town(town())}
    for name in sys.argv[1:] or jobs:
        R.seed(24)  # mỗi ảnh luôn ra giống nhau dù xuất riêng hay chung
        jobs[name]()
