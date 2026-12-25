"""Hình vẽ cho trang chính, cùng nét với màn mở đầu -> img/art/*.webp
Chạy: python tools/art.py [village|tree|items|boxes|bonus|card|envelope]   (dùng chung nét vẽ trong tools/church.py)"""
import math, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
import church as C
from church import P, R, u, snow, pine, bulbs, hsl

OUT = C.ROOT / "img" / "art"
GR = []

def grad(*stops, x2=1, y2=0):
    i = f"g{len(GR)}"
    GR.append(f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">' + "".join(f'<stop offset="{k/(len(stops)-1):.2f}" stop-color="{c}"/>' for k, c in enumerate(stops)) + "</linearGradient>")
    return f"url(#{i})"

def rad(*stops, cx=.35, cy=.3, r=.8):
    i = f"g{len(GR)}"
    GR.append(f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}">' + "".join(f'<stop offset="{k/(len(stops)-1):.2f}" stop-color="{c}"/>' for k, c in enumerate(stops)) + "</radialGradient>")
    return f"url(#{i})"

GOLD = grad("#8a5414", "#ffe7a0", "#e0a035", "#fff0be", "#9a6118")
GOLDV = grad("#ffe9a8", "#e0a035", "#8a5414", x2=0, y2=1)

def fluff(cx, cy, rx, ry, n=26, s=2.2):
    """Lông trắng xù."""
    o = ""
    for _ in range(n):
        a, d = u(0, 6.283), math.sqrt(u(0, 1))
        o += f'<circle cx="{cx+rx*d*math.cos(a):.1f}" cy="{cy+ry*d*math.sin(a):.1f}" r="{s*u(.7,1.2):.1f}" fill="url(#ball)"/>'
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#dfe6fb"/>' + o

# ------------------------------------------------ hộp quà
PAPERS = [("#e2434b", "#8e1524", "#ffd98a", "star"), ("#3a9a6c", "#125039", "#f6f0e2", "flake"), ("#e9ad45", "#a4631a", "#b5202c", "dot"),
          ("#4a78cf", "#1d3575", "#eaf0ff", "flake"), ("#8d5cc4", "#43236f", "#ffd98a", "star"), ("#f3ead8", "#b9a88c", "#c22a34", "stripe")]

def star(cx, cy, r, fill, inner=.42):
    q = [(cx + (r if k % 2 == 0 else r * inner) * math.sin(k * math.pi / 5), cy - (r if k % 2 == 0 else r * inner) * math.cos(k * math.pi / 5)) for k in range(10)]
    return P("M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in q) + "Z", fill=fill)

def flake(cx, cy, r, c, w=.8):
    return "".join(f'<g transform="rotate({60*k} {cx} {cy})">' + P(f"M{cx} {cy}V{cy-r}M{cx-r*.28} {cy-r*.88}L{cx} {cy-r*.6}L{cx+r*.28} {cy-r*.88}", stroke=c, stroke_width=w, fill="none", stroke_linecap="round") + "</g>" for k in range(6))

def pattern(kind, x0, y0, x1, y1, c):
    o, row, y = "", 0, y0 + 5
    if kind == "stripe":
        return "".join(P(f"M{x} {y1+2}l{y1-y0+4} {-(y1-y0+4)}", stroke=c, stroke_width=3.4, opacity=.85) for x in range(int(x0 - (y1 - y0) - 4), int(x1), 9))
    while y < y1 + 4:
        x = x0 + (4 if row % 2 else 10)
        while x < x1 + 3:
            o += star(x, y, 2.5, c) if kind == "star" else flake(x, y, 3.4, c, .7) if kind == "flake" else f'<circle cx="{x}" cy="{y}" r="1.7" fill="{c}"/>'
            x += 12
        y += 9; row += 1
    return f'<g opacity=".8">{o}</g>'

def bow(cx, cy, s, c, dark):
    g, h = grad(dark, c, c, dark, x2=1, y2=1), grad(c, dark, x2=0, y2=1)
    o = ""
    for q in (-1, 1):
        o += P(f"M0 0Q{q*8} 6 {q*13} 14L{q*8.5} 13.4L{q*6} 17.5Q{q*3} 8 0 0Z", fill=h)
        o += P(f"M0 0C{q*4} -14 {q*21} -20 {q*23} -9C{q*24} 0 {q*9} 3 0 0Z", fill=g, stroke=dark, stroke_width=.5)
        o += P(f"M{q*3} -2C{q*8} -9 {q*17} -13 {q*18.5} -7.5C{q*18} -3 {q*9} -1 {q*3} -2Z", fill=dark, opacity=.55)
        o += P(f"M{q*5} -8Q{q*13} -16 {q*20} -12.500".replace(".500", ".5"), stroke="#fff", stroke_width=1, fill="none", opacity=.55, stroke_linecap="round")
    o += f'<rect x="-4" y="-4.4" width="8" height="8.400" rx="2.6" fill="{g}" stroke="{dark}" stroke-width=".5"/>'.replace("8.400", "8.4") + P("M-1.6 -3v5M1.2 -3v5", stroke=dark, stroke_width=.5, opacity=.7)
    return f'<g transform="translate({cx} {cy}) scale({s})">{o}</g>'

def shade(c, k):
    return "#" + "".join(f"{max(0,min(255,round(int(c[i:i+2],16)*k))):02x}" for i in (1, 3, 5))

def giftbox(i, part):
    a, dark, rib, kind = PAPERS[i]; k = f"b{i}{part}"; rd = shade(rib, .62)
    x0, y0, x1, y1 = (14, 45, 86, 94) if part == "box" else (9, 29, 91, 47)
    o = ""
    if part == "box":
        o += '<ellipse cx="50" cy="94.5" rx="44" ry="4" fill="#050822" opacity=".55" filter="url(#b1)"/>'
        o += P("M14 46L21 38H79L86 46Z", fill=grad("#fff3c4", "#ffb950", x2=0, y2=1))
    paper = grad(a, a, dark, x2=1, y2=.7)
    o += f'<clipPath id="{k}"><rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="2"/></clipPath><g clip-path="url(#{k})"><rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="{paper}"/>'
    o += pattern(kind, x0, y0, x1, y1, rib if kind != "dot" else "#fff3cf")
    o += f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="url(#boxshade)"/>'
    if part == "box": o += f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="7" fill="#050822" opacity=".38"/>'
    o += f'<rect x="43.500" y="{y0}" width="13" height="{y1-y0}" fill="{grad(rd, rib, shade(rib,1.12), rib, rd)}"/>'.replace("43.500", "43.5")
    o += f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height=".9" fill="#fff" opacity=".5"/></g>'
    if part == "lid":
        o += snow([(8.5, 29), (91.5, 29)], 7, .1) + bow(50, 27, 1.05, rib, rd)
    else:
        o += snow([(8, 95), (30, 95.5)], 4) + snow([(72, 95.5), (93, 95)], 4)
    return o

# ------------------------------------------------ kẹo, chuông, sao…
def lolli(cx, cy, r, stick=30):
    o = f'<rect x="{cx-1.7}" y="{cy}" width="3.4" height="{r+stick}" rx="1.6" fill="{grad("#c9cfe6","#fff","#b4bcdc")}"/>'
    o += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff6ee"/>'
    for k in range(7):
        a = k * 2 * math.pi / 7; f = lambda t, d: (cx + r * d * math.cos(t), cy + r * d * math.sin(t))
        w = math.pi / 7; q = [f(a + 1.1, .55), f(a + 1.7, 1), f(a + 1.7 + w, 1), f(a + 1.1 + w, .55)]
        o += P(f"M{cx} {cy}Q{q[0][0]:.1f} {q[0][1]:.1f} {q[1][0]:.1f} {q[1][1]:.1f}A{r} {r} 0 0 1 {q[2][0]:.1f} {q[2][1]:.1f}Q{q[3][0]:.1f} {q[3][1]:.1f} {cx} {cy}Z", fill="#d92f40")
    o += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{rad("#ffffff00","#ffffff00","#5a0a2a88")}"/><circle cx="{cx}" cy="{cy}" r="{r-.5}" fill="none" stroke="#8e1524" stroke-width="1" opacity=".6"/>'
    o += P(f"M{cx-r*.68} {cy-r*.2}A{r*.7} {r*.7} 0 0 1 {cx-r*.1} {cy-r*.7}", stroke="#fff", stroke_width=r * .13, fill="none", opacity=.8, stroke_linecap="round")
    return o + bow(cx, cy + r + 2, r / 26, "#3a9a6c", "#125039")

def snack(x, y, s):
    o = P("M0 4L2 0L4 3L6 0L8 3L10 0L12 3L14 0L16 3L18 0L20 3L22 0L24 3L26 0L28 4Q30 22 28 40L26 43L24 40L22 43L20 40L18 43L16 40L14 43L12 40L10 43L8 40L6 43L4 40L2 43L0 40Q-2 22 0 4Z", fill=grad("#a4631a", "#ffc95c", "#e9a23a", "#8a4f12"))
    o += P("M0 5H28M0 38H28", stroke="#7a4310", stroke_width=.6, opacity=.6) + '<rect x="2.500" y="10" width="23" height="11" rx="2" fill="#b5202c"/>'.replace("2.500", "2.5") + '<text x="14" y="18" text-anchor="middle" font-family="Cambria,serif" font-weight="700" font-size="7.4" fill="#fff0c4">Snack</text>'
    for a, b, t in ((9, 29, 20), (17, 27, -30), (19, 33, 40)): o += f'<ellipse transform="rotate({t} {a} {b})" cx="{a}" cy="{b}" rx="5" ry="3.2" fill="#fff0b8" stroke="#c78427" stroke-width=".5"/>'
    return f'<g transform="translate({x} {y}) scale({s})">{o}{P("M4 7Q3 22 4.5 36", stroke="#fff", stroke_width=1.2, fill="none", opacity=.5)}</g>'

def holly(cx, cy, s):
    o = ""
    for a in (-62, 62, 180):
        leaf = "M0 -2Q-4 -4 -5 -8Q-9 -9 -7 -13Q-10 -16 -6 -18Q-6 -22 0 -25Q6 -22 6 -18Q10 -16 7 -13Q9 -9 5 -8Q4 -4 0 -2Z"
        o += f'<g transform="rotate({a})">' + P(leaf, fill=grad("#1a5638", "#3f9a63", "#14432d", x2=1, y2=.4), stroke="#0d2f20", stroke_width=.5) + P("M0 -3V-23M0 -8l-4 -2M0 -8l4 -2M0 -14l-4 -2M0 -14l4 -2", stroke="#9fd6ac", stroke_width=.6, fill="none", opacity=.7) + "</g>"
    b = rad("#ff9d94", "#d3202f", "#6d0a18")
    for x, y in ((-3, -1), (3.4, -2), (0, 3.6)): o += f'<circle cx="{x}" cy="{y}" r="3.7" fill="{b}"/><circle cx="{x-1.2}" cy="{y-1.3}" r=".9" fill="#fff" opacity=".8"/>'
    return f'<g transform="translate({cx} {cy}) scale({s})">{o}</g>'

def sprite(k):
    if k in ("giftR", "giftG", "giftY"):
        i = "RGY".index(k[-1]); return f'<g transform="translate(1.500 -2) scale(.61)">{giftbox(i,"box")}{giftbox(i,"lid")}</g>'.replace("1.500", "1.5").replace(f'b{i}box', f's{i}box').replace(f'b{i}lid', f's{i}lid')
    if k == "lolli": return lolli(32, 23, 18, 19)
    if k == "cane":
        d = "M25 58V22a10.500 10.500 0 0 1 21 0v5".replace(".500", ".5")
        return P(d, stroke="#7d8bc4", stroke_width=11, fill="none", stroke_linecap="round") + P(d, stroke="#fffaf4", stroke_width=9.6, fill="none", stroke_linecap="round") + P(d, stroke="#d3303c", stroke_width=9.6, fill="none", stroke_dasharray="5 6") + P(d, stroke="#5a0a1e", stroke_width=9.6, fill="none", opacity=.12) + P("M22.500 56V22a13 13 0 0 1 14 -13".replace(".500", ".5"), stroke="#fff", stroke_width=2, fill="none", opacity=.75, stroke_linecap="round") + bow(26, 38, .72, "#3a9a6c", "#125039")
    if k == "star":
        o = ""
        for q in range(10):
            pt = lambda n: ((27 if n % 2 == 0 else 11.5) * math.sin(n * math.pi / 5), -(27 if n % 2 == 0 else 11.5) * math.cos(n * math.pi / 5))
            a, b = pt(q), pt(q + 1); o += P(f"M32 34L{32+a[0]:.1f} {34+a[1]:.1f}L{32+b[0]:.1f} {34+b[1]:.1f}Z", fill="#fff0b4" if q % 2 else "#dc9a2c", stroke="#ffe08a", stroke_width=.4)
        return '<circle cx="32" cy="34" r="30" fill="url(#warm)"/>' + o
    if k == "bell":
        return P("M12 48C18 42 18 34 19 26C20 15 26 11 32 11C38 11 44 15 45 26C46 34 46 42 52 48Q32 54 12 48Z", fill=GOLD, stroke="#7a4a14", stroke_width=.8) + '<circle cx="32" cy="53" r="4.6" fill="#8a5414"/>' + P("M12 48Q32 54 52 48M17 40Q32 45 47 40", stroke="#7a4a14", stroke_width=1.2, fill="none") + P("M25 18Q22 26 21.500 36".replace(".500", ".5"), stroke="#fff", stroke_width=2.4, fill="none", opacity=.75, stroke_linecap="round") + holly(32, 13, .62)
    if k == "heart":
        return P("M32 57S6 42 6 23A13.500 13.500 0 0 1 32 17a13.500 13.500 0 0 1 26 6c0 19-26 34-26 34z".replace(".500", ".5"), fill=rad("#ff9aa2", "#dc2f44", "#7d0f24"), stroke="#6d0a18", stroke_width=.8) + P("M13 24a8 8 0 0 1 9 -8", stroke="#fff", stroke_width=3.2, fill="none", opacity=.75, stroke_linecap="round")
    if k == "flake": return flake(32, 32, 27, "#8fa6ea", 5.4) + flake(32, 32, 27, "#f2f7ff", 3.4)
    if k == "orn":
        return f'<rect x="26" y="7" width="12" height="9" rx="2" fill="{GOLD}"/>' + P("M32 8a4 4 0 1 1 .1 0", stroke="#e0a035", stroke_width=1.4, fill="none") + f'<circle cx="32" cy="38" r="22" fill="{rad("#ff9d94","#cf2434","#5e0a1a")}"/><clipPath id="oc"><circle cx="32" cy="38" r="22"/></clipPath><g clip-path="url(#oc)">' + P("M8 34Q32 46 56 34V44Q32 56 8 44Z", fill="#ffe3a0", opacity=.9) + "".join(star(x, y, 2.8, "#b5202c") for x, y in ((17, 43.5), (27, 46), (37, 46), (47, 43.5))) + '</g><ellipse cx="24" cy="28" rx="5" ry="3.6" transform="rotate(-35 24 28)" fill="#fff" opacity=".75"/>' + snow([(20, 20), (32, 16.5), (44, 20)], 3.4)
    if k == "ginger":
        d = "M32 4a10 10 0 0 1 9 14l12 4a5 5 0 0 1-2 9l-10-2 2 12 7 11a5 5 0 0 1-8 5l-10-11-10 11a5 5 0 0 1-8-5l7-11 2-12-10 2a5 5 0 0 1-2-9l12-4A10 10 0 0 1 32 4z"
        return P(d, fill="#6d3c14", transform="translate(.8 1.2)") + P(d, fill=rad("#e2a25a", "#c07a36", "#8e5120", r=.9)) + P("M13 26.500l6 -2M51 26.500l-6 -2M17 52l5 3.500M47 52l-5 3.500".replace(".500", ".5"), stroke="#fff", stroke_width=1.8, stroke_linecap="round") + '<circle cx="28" cy="12.5" r="1.7" fill="#2c1608"/><circle cx="36" cy="12.5" r="1.7" fill="#2c1608"/>' + P("M27.500 17q4.500 3.600 9 0".replace("00", ""), stroke="#fff", stroke_width=1.6, fill="none", stroke_linecap="round") + bow(32, 24, .4, "#d92f40", "#7d0f24") + '<circle cx="32" cy="33" r="2" fill="#3a9a6c"/><circle cx="32" cy="40" r="2" fill="#d92f40"/>'
    if k == "treat": return f'<g transform="rotate(-10 24 30)">{lolli(23,21,15,21)}</g>' + snack(32, 18, .96)
    if k == "holly": return holly(32, 30, 1.1)
    if k == "seal":
        q = [(32 + rr * math.cos(a), 32 + rr * math.sin(a)) for a in [t * 6.283 / 72 for t in range(72)] for rr in [28.4 + 1.1 * math.sin(a * 5 + 1) + .8 * math.sin(a * 8) + .7 * math.sin(a * 3)]]
        d = "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in q) + "Z"; h = 34 * C.LOGO.height / C.LOGO.width
        return P(d, fill="#4d0712", transform="translate(.6 1.4)") + P(d, fill=rad("#f0606a", "#b81e2c", "#74101c")) + f'<circle cx="32" cy="32" r="22.5" fill="{rad("#8e1524","#ad1c2a","#d23a46",cx=.35,cy=.3,r=.9)}" stroke="#6d0a18" stroke-width=".8"/><circle cx="32" cy="32" r="20.6" fill="none" stroke="#ffd98a" stroke-width=".6" opacity=".7"/>' + f'<image href="{C.logo_uri()}" x="15" y="{32-h/2}" width="34" height="{h}"/>' + P("M11 22Q16 11 27 8.500".replace(".500", ".5"), stroke="#fff", stroke_width=2, fill="none", opacity=.5, stroke_linecap="round")

SPR = ["lolli", "cane", "star", "bell", "heart", "flake", "orn", "ginger", "treat", "holly", "seal"]

# ------------------------------------------------ xe trượt + ông già Noel (khung 190x142, gốc -10 -18)
def sleigh():
    red = grad("#e0404a", "#b5182a", "#6d0c1c", x2=.3, y2=1); coat = rad("#f05a5e", "#c9202f", "#7a0f1e")
    o = P("M40 92V109M112 92V109M76 94V108", stroke="#7a4a14", stroke_width=4.6) + P("M40 92V109M112 92V109M76 94V108", stroke="#f2c25e", stroke_width=2.6)
    run = "M2 110H140Q166 110 166 92Q166 81 156 83Q150 85 153 91"
    o += P(run, stroke="#6d420f", stroke_width=6, fill="none", stroke_linecap="round") + P(run, stroke="#e9b04a", stroke_width=4, fill="none", stroke_linecap="round") + P("M3 108.8H140Q164 108.6 164.600 92".replace("4.600", "4.6"), stroke="#fff3c4", stroke_width=1, fill="none")
    o += snow([(8, 107), (36, 107)], 3.4, .1) + snow([(80, 107), (108, 107)], 3, .1)
    # túi quà
    o += lolli(31, 7, 8.5, 16) + f'<g transform="translate(34 -6) scale(.33) rotate(8 50 50)">{giftbox(1,"box")}{giftbox(1,"lid")}</g><g transform="translate(6 4) scale(.31) rotate(-10 50 50)">{giftbox(2,"box")}{giftbox(2,"lid")}</g><g transform="translate(21 3) scale(.3)">{giftbox(3,"box")}{giftbox(3,"lid")}</g>'
    o += f'<path d="M20 28Q6 44 8 66Q12 84 40 84Q68 84 70 64Q70 44 58 28Q40 34 20 28Z" fill="{rad("#c98f58","#93602f","#4a2a12",r=.85)}"/>'
    for _ in range(90):
        a, d = u(0, 6.283), math.sqrt(u(0, 1)); x, y = 39 + 28 * d * math.cos(a), 57 + 24 * d * math.sin(a)
        o += P(f"M{x:.1f} {y:.1f}l{u(1.5,3):.1f} {u(-.6,.6):.1f}", stroke=R.choice(["#e0b27a", "#4a2a12"]), stroke_width=.45, opacity=.5)
    o += P("M20 29Q39 36 58 29M28 36Q22 50 24 66M50 37Q58 50 56 66M39 37Q38 50 40 60", stroke="#4a2a12", stroke_width=1, fill="none", opacity=.65) + P("M19 27.5Q39 35 59 27.500".replace(".500", ".5"), stroke=GOLD, stroke_width=3.2, fill="none", stroke_linecap="round")
    o += f'<rect x="27" y="48" width="13" height="11" rx="1" fill="#a3262f" transform="rotate(-6 33 53)"/>' + P("M27 49l13 -1.4M27.6 60l13 -1.4", stroke="#ffe3a0", stroke_width=.8, stroke_dasharray="1.6 1.4")
    # ông già Noel
    o += P("M76 80Q74 48 92 44H108Q124 48 122 80Z", fill=coat) + P("M116 56Q121 66 120 80", stroke="#5e0a18", stroke_width=1, fill="none", opacity=.6)
    o += P("M80 58Q72 66 84 74", stroke="#a81a28", stroke_width=9, fill="none", stroke_linecap="round") + f'<circle cx="86" cy="74" r="4.8" fill="{rad("#5a6a9a","#28325e","#141a3a")}"/>' + fluff(99, 66, 3, 12, 22, 1.8)
    o += f'<circle cx="100" cy="30" r="12.500" fill="{rad("#ffe3cc","#f3bd98","#c47f5e")}"/>'.replace("12.500", "12.5")
    beard = "M86.5 29Q83 46 92 55Q100 63 108 55Q117 46 113.500 29Q111 37 106 36.500Q100 40 94 36.500Q89 37 86.500 29Z".replace("3.500", "3.5").replace("6.500", "6.5")
    o += P(beard, fill=grad("#ffffff", "#dfe6fb", "#a9b6e2", x2=.3, y2=1))
    for k in range(16):
        x = 88 + k * 1.6; o += P(f"M{x:.1f} {38+u(-1,1):.1f}Q{x+u(-2,2):.1f} 46 {100+(x-100)*.6:.1f} {53+u(-2,3):.1f}", stroke=R.choice(["#fff", "#b9c5ec"]), stroke_width=.7, fill="none", opacity=.8)
    o += P("M100 36.500Q93 32.500 90 37Q95 41 100 38Q105 41 110 37Q107 32.500 100 36.500Z".replace(".500", ".5"), fill="#fff", stroke="#c3cff2", stroke_width=.4) + P("M97.500 41.500Q100 43.500 102.500 41.500".replace(".500", ".5"), stroke="#a33a3a", stroke_width=1.1, fill="none", stroke_linecap="round")
    o += '<circle cx="95.5" cy="28.5" r="1.5" fill="#1c1430"/><circle cx="105" cy="28.5" r="1.5" fill="#1c1430"/><circle cx="96" cy="28" r=".45" fill="#fff"/><circle cx="105.5" cy="28" r=".45" fill="#fff"/><circle cx="91.500" cy="32.500" r="2.4" fill="#f0776e" opacity=".5"/><circle cx="109" cy="32.500" r="2.4" fill="#f0776e" opacity=".5"/>'.replace(".500", ".5") + f'<circle cx="100.4" cy="32.4" r="2.5" fill="{rad("#ffc4b4","#ee8272","#c25548")}"/>'
    o += P("M93 25.500q2.500 -1.600 5 -.4M103 25.100q2.500 -1.200 5 .4".replace("00", ""), stroke="#fff", stroke_width=1.6, fill="none", stroke_linecap="round")
    o += P("M87 22Q90 -2 108 2Q118 6 114 22Z", fill=coat) + P("M108 2Q92 -4 82 9Q84 14 89 14Q96 4 108 2Z", fill="#b51a2a") + P("M94 8Q100 4 107 6M92 14Q99 9 110 12", stroke="#7a0f1e", stroke_width=.9, fill="none", opacity=.6)
    o += fluff(100.5, 22.5, 14.5, 2.2, 34, 2.1) + fluff(82, 11.5, 2.6, 2.6, 14, 1.8)
    # thân xe
    body = "M10 54Q8 93 46 95H122Q151 95 155 65L157 41Q158 29 148 29Q138 30 142 42L141 57Q76 66 10 54Z"
    o += P(body, fill=red) + f'<clipPath id="sl"><path d="{body}"/></clipPath><g clip-path="url(#sl)">' + P("M8 90Q80 108 158 78V100H8Z", fill="#3f0610", opacity=.5) + P("M12 60Q76 71 142 62", stroke="#ff9a94", stroke_width=1.6, fill="none", opacity=.6) + "</g>"
    o += P(body, stroke="#7a4a14", stroke_width=3.6, fill="none", stroke_linejoin="round") + P(body, stroke=GOLD, stroke_width=2.4, fill="none", stroke_linejoin="round")
    for x, q in ((34, 1), (122, -1)):  # hoa văn vàng
        o += P(f"M{x} 78q{10*q} -10 {22*q} -2q{6*q} 6 0 9q{-6*q} 1 {-5*q} -4M{x+22*q} 76q{8*q} -6 {14*q} -1M{x} 78q{-4*q} 5 {-9*q} 2M{x+8*q} 73q{2*q} -5 {7*q} -5", stroke="#ffd67a", stroke_width=1.5, fill="none", stroke_linecap="round")
    o += star(78, 78, 6, "#ffe08a") + bulbs([(12, 58), (76, 66), (141, 60)], 6.4, 1.1) + snow([(142, 30.500), (149, 28), (157.500, 32)], 4).replace("500", "5") + snow([(9, 54.5), (24, 56.5)], 3.4, .1)
    return o

def arm():
    c = rad("#f05a5e", "#c9202f", "#7a0f1e")
    return P("M107 60Q104 50 112 46Q120 40 121 26L131 27Q132 48 119 58Q112 64 107 60Z", fill=c) + P("M112 56Q124 48 126 32", stroke="#7a0f1e", stroke_width=.8, fill="none", opacity=.5) + fluff(126, 26, 5.4, 1.8, 16, 1.7) + f'<path d="M121 23Q118 12 124 11Q127 7 130 12Q136 12 132.500 23Z" fill="{rad("#5a6a9a","#28325e","#141a3a")}"/>'.replace("2.500", "2.5") + P("M121.500 18Q117 17 118 13.500Q121 12 123 16".replace(".500", ".5"), fill="#28325e")

def moon():
    o = f'<circle cx="100" cy="100" r="96" fill="{rad("#fffdf0","#fdeec2","#d9b872",cx=.38,cy=.34,r=.78)}"/><clipPath id="mc"><circle cx="100" cy="100" r="96"/></clipPath><g clip-path="url(#mc)" filter="url(#rough2)">'
    for x, y, a, b in ((70, 66, 30, 20), (120, 88, 26, 30), (88, 128, 34, 18), (140, 140, 18, 14), (50, 104, 14, 18)):
        o += f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="#c9a765" opacity=".28" filter="url(#b4)"/>'
    for _ in range(34):
        x, y, r = u(18, 182), u(18, 182), u(1.5, 8) * u(.4, 1)
        o += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#b8935a" opacity=".3"/>' + P(f"M{x-r:.1f} {y:.1f}A{r:.1f} {r:.1f} 0 0 0 {x+r*.5:.1f} {y+r*.86:.1f}", stroke="#fffbe6", stroke_width=.9, fill="none", opacity=.65)
    return o + "</g>"

def cloud():
    q = [(u(50, 350), u(66, 104), u(18, 40)) for _ in range(26)]
    o = "".join(f'<ellipse cx="{x:.0f}" cy="{y+8:.0f}" rx="{r*1.5:.0f}" ry="{r*.7:.0f}" fill="#27337c"/>' for x, y, r in q)
    o += "".join(f'<ellipse cx="{x:.0f}" cy="{y-2:.0f}" rx="{r*1.3:.0f}" ry="{r*.55:.0f}" fill="#5a6bb8" opacity=".6"/>' for x, y, r in q)
    o += "".join(f'<ellipse cx="{x:.0f}" cy="{y-r*.36:.0f}" rx="{r*.9:.0f}" ry="{r*.22:.0f}" fill="#dfe6ff" opacity=".5"/>' for x, y, r in q if y < 88)
    return f'<g filter="url(#b4)">{o}</g>'

# ------------------------------------------------ cây thông (vẽ theo cây thật ở công ty)
CX, TOP, BOT = 200, 26, 378                                  # đỉnh và chân tán lá
FACES = [(200, 122), (132, 212), (268, 212), (94, 318), (306, 318)]   # tâm 5 quả châu có mặt team, chừa chỗ
half = lambda y: 17 + 158 * ((y - TOP) / (BOT - TOP)) ** 1.04

def foliage():
    """Cành nhựa rậm: mỗi cành là một chùm lá kim, tán trên đè tán dưới."""
    o = P(f"M{CX-10} {TOP+8}L{CX-half(BOT)*.9:.0f} {BOT-8}Q{CX} {BOT+8} {CX+half(BOT)*.9:.0f} {BOT-8}L{CX+10} {TOP+8}Z", fill="#07180f")
    tiers = 30
    for t in range(tiers, -1, -1):
        f = t / tiers; y = TOP + 4 + (BOT - TOP - 16) * f; w = half(y); nb = max(5, int(w / 4.6))
        if t % 3 == 0 and t < tiers: o += f'<ellipse cx="{CX}" cy="{y+13+w*.1:.0f}" rx="{w*.95:.0f}" ry="{5+w*.09:.0f}" fill="#020b07" opacity=".5" filter="url(#b4)"/>'
        for k in sorted(range(-nb, nb + 1), key=lambda k: -abs(k)):
            s = (k + u(-.3, .3)) / nb; reach = u(.92, 1.1)
            ex, ey = CX + w * s * reach, y + (4 + w * .1) * (1.25 - abs(s)) + u(-3, 3)
            bx, by = CX + w * s * .45, y - 5 - w * .05
            lit = .62 + .38 * (1 - max(0, s)) ; L = math.hypot(ex - bx, ey - by) or 1; dx, dy = (ex - bx) / L, (ey - by) / L
            if abs(s) < .3: dx, dy, L = s * 1.4, .92, max(L, 13)
            back, front = "", ""
            for m in range(int(9 + L * (.9 + .9 * abs(s)))):
                q = u(0, 1); px, py = ex - dx * L * (1 - q), ey - dy * L * (1 - q); n = u(3.4, 6.4) * (1.1 - .4 * q); a = u(.45, 1.05) * R.choice((-1, 1))
                nx, ny = dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)
                seg = f"M{px:.1f} {py:.1f}l{nx*n:.1f} {ny*n+.5:.1f}"
                if R.random() < .55: back += seg
                else: front += seg
            h = u(138, 156)
            o += P(back, stroke=hsl(h, 42, 12 * lit + u(0, 3)), stroke_width=1.25, fill="none") + P(front, stroke=hsl(h, u(30, 42), (19 + 6 * abs(s) + (7 if t % 3 == 2 else 0)) * lit + u(-3, 7)), stroke_width=.8, fill="none")
    return f'<g stroke-linecap="round">{o}</g>'

def ball(x, y, r, kind="gold"):
    a = {"gold": ("#fff3c4", "#eebb4a", "#b97a1c", "#5f3a0c"), "matte": ("#ffdf8a", "#e2a125", "#b87412", "#6b400a"), "glit": ("#f5dc8c", "#cfa040", "#97701f", "#4f3a10"),
         "champ": ("#fff6df", "#dcbf86", "#a08044", "#53401d"), "silver": ("#ffffff", "#cdd3e0", "#8d95ab", "#454c66")}[kind]
    o = f'<ellipse cx="{x+r*.18:.1f}" cy="{y+r*.3:.1f}" rx="{r*1.12:.1f}" ry="{r*1.1:.1f}" fill="#020a06" opacity=".5" filter="url(#b1)"/>'
    o += P(f"M{x} {y-r}v{-r*.7-2:.1f}", stroke="#d8c48a", stroke_width=.35) + f'<rect x="{x-r*.2:.1f}" y="{y-r*1.2:.1f}" width="{r*.4:.1f}" height="{r*.32:.1f}" rx=".5" fill="{a[1]}" stroke="{a[3]}" stroke-width=".3"/>'
    if kind not in BG: BG[kind] = rad(*a, cx=.36, cy=.3, r=.78)
    o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{BG[kind]}"/>'
    if kind in ("glit", "silver"):
        for _ in range(int(r * r * 1.3)):
            t, d = u(0, 6.283), r * .95 * math.sqrt(u(0, 1)); o += f'<circle cx="{x+d*math.cos(t):.1f}" cy="{y+d*math.sin(t):.1f}" r="{u(.18,.42):.2f}" fill="{R.choice(("#fff", a[0], a[3]))}" opacity="{u(.35,.9):.2f}"/>'
    else:
        o += f'<ellipse cx="{x-r*.34:.1f}" cy="{y-r*.4:.1f}" rx="{r*.24:.1f}" ry="{r*.15:.1f}" fill="#fff" opacity="{.35 if kind=="matte" else .9}" transform="rotate(-35 {x-r*.34:.1f} {y-r*.4:.1f})"/>'
        o += P(f"M{x-r*.55:.1f} {y+r*.6:.1f}A{r*.82:.1f} {r*.82:.1f} 0 0 0 {x+r*.7:.1f} {y+r*.42:.1f}", stroke=a[0], stroke_width=f"{r*.1:.2f}", fill="none", opacity=.55, stroke_linecap="round")
    return o

BG = {}

def voan(x, y, s, rot=0):
    """Nơ voan vàng, hơi trong, hai đuôi dài."""
    if "voan" not in BG: BG["voan"], BG["voan2"] = grad("#fff2a0", "#e9bd2e", "#b98a14", x2=1, y2=1), grad("#f6d650", "#a87a10", x2=0, y2=1)
    a, b = BG["voan"], BG["voan2"]; o = ""
    for q, L in ((-1, 21), (1, 25)):
        o += P(f"M0 0C{q*2} 7 {q*9} {L*.5} {q*8} {L}L{q*11.500} {L-3.5}L{q*15} {L-1}C{q*15} {L*.45} {q*6} 4 0 0Z", fill=b, opacity=.86) + P(f"M0 0C{q*3} 7 {q*11} {L*.5} {q*11} {L-4}", stroke="#fff3b0", stroke_width=.6, fill="none", opacity=.7)
        o += P(f"M0 0C{q*5} -11 {q*17} -13 {q*20} -7C{q*22} 0 {q*9} 5 0 0Z", fill=a, opacity=.93) + P(f"M{q*3} -1.500C{q*8} -6 {q*15} -8 {q*17} -4.800C{q*17} -1 {q*9} 1 {q*3} -1.500Z", fill="#8a620c", opacity=.45)
        o += P(f"M{q*4} -6Q{q*12} -12 {q*18} -8.500", stroke="#fffbd8", stroke_width=.8, fill="none", opacity=.9)
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{o}<ellipse rx="3" ry="3.300" fill="{a}" stroke="#94690e" stroke-width=".5"/></g>'

def trangnguyen(x, y, r, rot=0):
    """Hoa trạng nguyên bạc nhũ."""
    if "petal" not in BG: BG["petal"], BG["petal2"] = grad("#8f97ad", "#eef1f8", "#a9b1c6", x2=1, y2=0), grad("#6f7790", "#c6ccdb", "#7e869e", x2=1, y2=0)
    o = f'<circle r="{r*.9}" fill="#020a06" opacity=".5" filter="url(#b1)"/>'
    for n, L, off, g in ((6, 1.05, 0, "petal2"), (6, .8, 30, "petal"), (5, .45, 10, "petal")):
        for k in range(n):
            l = r * L * u(.92, 1.08); w = l * .3
            o += f'<g transform="rotate({360/n*k+off+u(-6,6):.0f})">' + P(f"M0 0C{-w*1.3:.1f} {-l*.35:.1f} {-w:.1f} {-l*.7:.1f} 0 {-l:.1f}C{w:.1f} {-l*.7:.1f} {w*1.3:.1f} {-l*.35:.1f} 0 0Z", fill=BG[g], stroke="#5b637c", stroke_width=.35) + P(f"M0 0V{-l*.88:.1f}M0 {-l*.35:.1f}l{w*.6:.1f} {-l*.2:.1f}M0 {-l*.35:.1f}l{-w*.6:.1f} {-l*.2:.1f}", stroke="#68708a", stroke_width=.35, fill="none")
            for _ in range(7): o += f'<circle cx="{u(-w*.6,w*.6):.1f}" cy="{-l*u(.2,.8):.1f}" r="{u(.2,.45):.2f}" fill="#fff"/>'
            o += "</g>"
    for k in range(6): o += f'<circle cx="{r*.1*math.cos(k):.1f}" cy="{r*.1*math.sin(k):.1f}" r="{r*.06:.2f}" fill="#e8c25a"/>'
    return f'<g transform="translate({x} {y}) rotate({rot})">{o}</g>'

def star3d(x, y, r, rot=0):
    q = [((r if k % 2 == 0 else r * .43) * math.sin(k * math.pi / 5), -(r if k % 2 == 0 else r * .43) * math.cos(k * math.pi / 5)) for k in range(10)]
    o = "".join(P(f"M0 0L{q[k][0]:.1f} {q[k][1]:.1f}L{q[(k+1)%10][0]:.1f} {q[(k+1)%10][1]:.1f}Z", fill="#ffd968" if k % 2 else "#b97d16") for k in range(10))
    return f'<g transform="translate({x} {y}) rotate({rot})">{o}</g>'

def tuyet(x, y, r, rot=0):
    o = "".join(f'<g transform="rotate({60*k})">' + P(f"M0 0V{-r}" + "".join(f"M0 {-r*q:.1f}l{r*l:.1f} {-r*l:.1f}M0 {-r*q:.1f}l{-r*l:.1f} {-r*l:.1f}" for q, l in ((.3, .16), (.5, .24), (.7, .18)))) + "</g>" for k in range(6))
    return f'<g transform="translate({x} {y}) rotate({rot})" fill="none" stroke-linecap="round"><g stroke="#04120b" stroke-width="1.900" opacity=".45">{o}</g><g stroke="#f4f8ff" stroke-width=".95">{o}</g></g>'

def kraft(x, base, w, h, art, col="#d3a468", side=7, top=4):
    """Hộp quà gói giấy, thấy mặt trước, cạnh phải và mặt trên."""
    i = f"k{len(GR)}"; g = grad(shade(col, 1.08), col, shade(col, .86), x2=1, y2=1); y = base - h
    o = f'<ellipse cx="{x+w/2+3}" cy="{base+.5}" rx="{w*.62:.1f}" ry="3.500" fill="#050d08" opacity=".5" filter="url(#b1)"/>'
    o += P(f"M{x+w} {y}l{side} {-top}V{base-top}L{x+w} {base}Z", fill=shade(col, .58)) + P(f"M{x} {y}l{side} {-top}h{w}l{-side} {top}Z", fill=shade(col, 1.16))
    o += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{g}"/><clipPath id="{i}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath><g clip-path="url(#{i})">{art(x, y, w, h)}</g>'
    return o + P(f"M{x} {y+.3}h{w}M{x+w*.3:.1f} {y}V{base}", stroke="#fff", stroke_width=.4, opacity=.35)

def rep(fn, sx, sy):
    def f(x, y, w, h):
        o, r, yy = "", 0, y + sy * .55
        while yy < y + h + sy / 2:
            xx = x + (sx * .5 if r % 2 == 0 else sx)
            while xx < x + w + sx / 2: o += f'<g transform="translate({xx:.1f} {yy:.1f})">{fn(r, int(xx / sx))}</g>'; xx += sx
            yy += sy; r += 1
        return o
    return f

DEER = lambda r, k: P("M-4 -.6Q-1 -1.800 2 -1L3.400 -3.600L5 -3L4.200 -2L3 1L3.600 3.600M2.200 .8L4 3M-3 .6L-5.400 2.600M-2.400 .6L-4 3.800M3.600 -3.600L2.800 -5.800M3.900 -3.600L4.800 -5.800", stroke="#a5381f", stroke_width=.9, fill="#a5381f", stroke_linejoin="round", stroke_linecap="round")
def XMAS(r, k):
    c = "#a63a26"; q = (r * 2 + k) % 4
    if q == 0: return f'<g fill="#7c3b22"><circle r="2.300" cy="-1.400"/><circle cx="-1.900" cy="-3.300" r=".9"/><circle cx="1.900" cy="-3.300" r=".9"/><ellipse cy="2.200" rx="2.300" ry="2.600"/></g><path d="M-1.800 .6h3.600" stroke="{c}" stroke-width="1.100"/>'
    if q == 1: return P("M0 -4L2.800 3H-2.800Z", fill="#d98a22") + f'<circle cy="-4" r=".9" fill="{c}"/>'
    if q == 2: return P("M-1.600 -4H1.600V1L4 2.600Q4 4 2.600 4H-1.600Z", fill=c) + P("M-2 -4h4", stroke="#fff3dc", stroke_width=1.3)
    return star(0, 0, 2.6, "#d98a22")
PINES = lambda r, k: P("M0 -4L2 -1H1.200L2.800 2H.5V3.500H-.5V2H-2.800L-1.200 -1H-2Z", fill="#2f5a3a")
def NEWS(x, y, w, h):
    o = ""
    for j in range(int(h / 6) + 1):
        o += f'<text x="{x+1.5+j%2*3}" y="{y+5.500+j*6}" font-family="Arial" font-weight="700" font-size="{(5.6,3.600,4.600)[j%3]}" fill="{("#c22a34","#3b3f52","#3b3f52")[j%3]}">{("XMAS","MERRY XMAS","JOY ♥ NOEL")[j%3]}</text>'
    return o
def LACE(x, y, w, h):
    return "".join(P(f"M{x+u(0,w):.1f} {y+u(0,h):.1f}q{u(-4,4):.1f} {u(-4,4):.1f} {u(-5,5):.1f} {u(-2,2):.1f}", stroke="#5d7a68", stroke_width=.6, fill="none") for _ in range(70)) + P(f"M{x+w*.7:.1f} {y}v{h}", stroke="#1f6a42", stroke_width=3.4)

def ribbon(c):
    """Ruy băng chữ thập trên mặt hộp."""
    return lambda x, y, w, h: "".join(P(f"M{x+w/2} {y}v{h}M{x} {y+h*.45:.1f}h{w}", stroke=q, stroke_width=z) for q, z in ((shade(c, .6), 5), (c, 4)))

def wreath(x, y):
    o = ""
    for k in range(620):
        t = u(0, 6.283); q = u(.66, 1.16); px, py = x + 20 * q * math.cos(t), y + 9 * q * math.sin(t); o += P(f"M{px:.1f} {py:.1f}l{u(-4,4):.1f} {u(-4,3):.1f}", stroke=hsl(u(138, 155), 40, u(13, 32)), stroke_width=.9, stroke_linecap="round")
    for k in range(9):
        t = k * .72 + u(-.2, .2); o += f'<circle cx="{x+19*math.cos(t):.1f}" cy="{y-1+8.5*math.sin(t):.1f}" r="{u(1.7,2.7):.1f}" fill="{BG["red"]}"/>'
    return f'<ellipse cx="{x}" cy="{y+7}" rx="25" ry="6" fill="#050d08" opacity=".5" filter="url(#b1)"/>' + o

def bigtree():
    BG.clear(); BG["red"] = rad("#ffb3ac", "#d62c33", "#6d0f18")
    o = '<ellipse cx="200" cy="419" rx="190" ry="15" fill="#26327e" filter="url(#b4)"/><ellipse cx="200" cy="419" rx="182" ry="13" fill="#8796d6" filter="url(#b4)"/>'
    o += '<circle cx="200" cy="230" r="200" fill="url(#warm)" opacity=".3"/><ellipse cx="200" cy="418" rx="174" ry="12" fill="#dfe7ff" filter="url(#b4)"/><ellipse cx="200" cy="410" rx="140" ry="10" fill="#1a2358" opacity=".55" filter="url(#b4)"/>'
    o += P("M200 400L166 416M200 400L236 416M200 400V418", stroke="#10201a", stroke_width=3.4, stroke_linecap="round") + f'<rect x="195" y="366" width="10" height="42" fill="{grad("#14251a","#3d5a40","#101d14")}"/>'
    o += foliage()
    # món lớn đặt tay, bám theo ảnh chụp
    big = [(150, 172, 17, "p"), (124, 236, 15, "p"), (55, 304, 13, "p"), (226, 216, 11, "p"), (150, 210, .8, "v"), (176, 236, .85, "v"), (122, 298, .85, "v"), (243, 296, .8, "v"), (128, 60, .5, "v"), (78, 216, .55, "v"),
           (152, 262, 13, "t"), (170, 58, 7, "t"), (186, 300, 12, "t"), (92, 308, 10, "t"), (108, 134, 8, "t"),
           (150, 290, 10, "matte"), (168, 312, 8.5, "gold"), (134, 314, 7.5, "glit"), (150, 60, 5.5, "gold"), (136, 78, 5, "glit"), (188, 128, 6.5, "champ"), (150, 238, 7, "silver"), (212, 316, 8, "glit"), (70, 322, 8.5, "glit"), (42, 318, 5.5, "gold"), (108, 324, 7, "silver"), (259, 314, 5.5, "gold")]
    big = [(CX + (x - 150) * 1.46, TOP + (y - 26) * 1.19, r * 1.3, k) for x, y, r, k in big]
    big = [b for b in big if all(math.hypot(b[0] - x, b[1] - y) > 44 + (b[2] if b[3] != "v" else 12) * .3 for x, y in FACES)]
    rr = lambda b: b[2] * (1 if b[3] not in "v" else 17)
    put = [(x, y, rr((x, y, r, k)) * .8) for x, y, r, k in big]; small = []
    for _ in range(9000):
        y = u(46, 372); x = CX + u(-1, 1) * (half(y) - 9); r = u(3.2, 7.6)
        if any(math.hypot(x - a, y - b) < 45 + r * .5 for a, b in FACES) or any(abs(x - a) < 24 and 44 < y - b < 64 for a, b in FACES): continue
        if any(math.hypot(x - a, y - b) < c + r + 1 for a, b, c in put): continue
        put.append((x, y, r)); small.append((round(x, 1), round(y, 1), round(r, 1), R.choice(("gold", "gold", "glit", "matte", "champ", "silver", "s", "s", "t"))))
    draw = lambda x, y, r, k: trangnguyen(x, y, r, u(0, 60)) if k == "p" else voan(x, y, r, u(-14, 14)) if k == "v" else tuyet(x, y, r * (1 if r > 6.5 else 1.4), u(0, 60)) if k == "t" else star3d(x, y, r * 1.25, u(-20, 20)) if k == "s" else ball(x, y, r, k)
    o += "".join(draw(*b) for b in small) + "".join(draw(*b) for b in sorted(big, key=lambda b: b[3] in "pv"))
    # quà dưới gốc: mấy hộp trong ảnh, thêm vài hộp thắt ruy băng cho đầy
    red, green, gold, cream = "#b3232e", "#24704a", "#e3ae3c", "#f1e8d6"
    o += '<g transform="translate(200 420) scale(1.36 1.2) translate(-150 -374)">'
    for x, b, w, h, art, col, rib in (
        (28, 352, 26, 28, rep(DEER, 13, 11), "#dcb176", None), (56, 350, 36, 37, LACE, "#dfe3da", None), (96, 349, 28, 31, ribbon(gold), red, gold), (126, 348, 26, 24, rep(PINES, 8, 10), "#cfa066", None),
        (164, 349, 30, 36, ribbon(gold), green, gold), (198, 350, 34, 30, NEWS, "#eceae6", None), (236, 352, 26, 32, ribbon(red), cream, red),
        (18, 364, 22, 19, ribbon(gold), green, gold), (44, 366, 25, 34, NEWS, "#eceae6", None), (73, 369, 36, 44, rep(XMAS, 11, 12), "#d3a468", None), (115, 371, 26, 20, ribbon(red), cream, red),
        (146, 372, 35, 45, rep(DEER, 13, 11), "#dcb176", None), (187, 371, 24, 21, ribbon(gold), red, gold), (215, 368, 26, 30, rep(PINES, 8, 10), "#cfa066", None)):
        o += kraft(x, b, w, h, art, col, 5, 3)
        if rib: o += bow(x + w / 2 + 2, b - h - 1, .42, rib, shade(rib, .55))
    return o + wreath(262, 366) + ball(112, 366, 5, "glit") + ball(184, 369, 4, "gold") + "</g>"

def forest():
    o = "".join(pine(k * 47 + u(-16, 16), 172 + u(-6, 6), h, h * .46, far=True) for k in range(-1, 36) for h in (u(70, 150),))
    o += P("M0 168Q200 146 420 166T860 160T1240 168T1600 158V230H0Z", fill="url(#fg)")
    for k in range(9): o += pine(60 + k * 186 + u(-40, 40), 186 + u(-4, 6), h := u(70, 110), h * .5, lights=k % 2 == 0)
    return o + P("M0 190Q260 174 520 188T1040 184T1600 188V230H0Z", fill="url(#fg)")

def village():
    """Phố Noel chân trang: 1600x330."""
    o = '<ellipse cx="800" cy="250" rx="800" ry="130" fill="url(#warm)" opacity=".35"/>'
    d = "M0 330V150"
    for k in range(14): d += f"Q{60+k*120} {u(90,140):.0f} {120+k*120} {u(130,160):.0f}"
    o += P(d + "V330Z", fill="#1a2260") + "".join(pine(k * 64 + u(-20, 20), 236, h, h * .46, far=True) for k in range(26) for h in (u(110, 175),))
    o += P("M0 236Q400 224 800 238T1600 232V330H0Z", fill="url(#vg)")
    names, x, k = C.SHOPS[:], 6, 0; R.shuffle(names); order = ["timber", "step", "eave", "timber", "eave", "step"]; gap = []
    while x < 1600:
        w, z = u(56, 68), .86 + .16 * math.cos((x - 800) / 800 * math.pi) * -1; base = 246 + 8 * abs(x - 800) / 800
        o += f'<ellipse cx="{x+w*z/2:.0f}" cy="{base+8:.0f}" rx="{w*z*.62:.0f}" ry="8" fill="url(#warm)" opacity=".85"/>' + C.house(x + w * z / 2, base, z, 1 if k % 2 else -1, names[k % 9] if k % 3 != 1 else None, order[k % 6], w)
        x += w * z + (u(3, 8) if k % 4 != 3 else 34); gap.append(x - 4); k += 1
    near = lambda q: min(gap, key=lambda g: abs(g - q))
    for q, y, z in ((150, 282, 1.05), (430, 274, .95), (640, 276, 1), (985, 278, 1.05), (1210, 274, .95), (1470, 284, 1.1)):
        q = near(q); o += f'<g transform="translate({q:.0f} {y}) scale({z})">{pine(0,0,128,60,lights=True)}{star(0,-126,7,"#ffe08a")}<circle cy="-126" r="14" fill="url(#warm)"/><ellipse cy="3" rx="33" ry="4.6" fill="#a3b1e6" filter="url(#b1)"/></g>'
    for q in (270, 540, 800, 1090, 1340): o += f'<g transform="translate({near(q):.0f} 272) scale(1.05)">{C.lamp(0,0)}</g>'
    o += C.stall(560, 282, .95, "Ca cao nóng") + C.stall(1130, 284, .95, "Kẹo gậy") + C.snowman(745, 284, .95) + C.snowman(330, 286, .9) + C.gifts(890, 284, 1) + C.gifts(1390, 288, 1.1)
    for x, z, a, b in ((705, .95, "#6d2b3a", "#e0b04a"), (718, .66, "#31594a", "#c8343c"), (860, .98, "#2f4c7a", "#c8343c"), (505, .95, "#5d3a63", "#e8e2d2"), (1040, 1, "#7a4a2a", "#3f7fae"), (1052, .7, "#b5313a", "#efe6d8"), (240, 1, "#31594a", "#e0b04a"), (1280, 1, "#6d2b3a", "#efe6d8")): o += C.person(x, 288, z, a, b)
    return f'<g mask="url(#vm)">{o}</g>'

ADEFS = """<linearGradient id="boxshade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#050822" stop-opacity=".42"/></linearGradient>
<linearGradient id="fg" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="228"><stop offset="0" stop-color="#6f7fc6"/><stop offset=".4" stop-color="#38458f"/><stop offset="1" stop-color="#0e1540" stop-opacity="0"/></linearGradient>
<linearGradient id="vg" gradientUnits="userSpaceOnUse" x1="0" y1="228" x2="0" y2="330"><stop offset="0" stop-color="#a9b7ea"/><stop offset=".25" stop-color="#6d7dc4"/><stop offset="1" stop-color="#2c3782"/></linearGradient>
<linearGradient id="vf" x1="0" y1="0" x2="0" y2="1"><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="vm" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="330"><rect width="1600" height="330" fill="url(#vf)"/></mask>
<filter id="rough2" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="4" seed="9" result="n"/><feColorMatrix in="n" values="0 0 0 0 .55  0 0 0 0 .4  0 0 0 0 .2  1.2 0 0 0 -.5" result="s"/><feComposite in="s" in2="SourceAlpha" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter>"""

def sheet(items):
    """items: (tên, svg, x, y, w, h, tỉ lệ, chất lượng) — chụp một lần rồi cắt ra từng ảnh."""
    y, html, box = 0, "", []
    for n, s, vx, vy, w, h, k, q in items:
        W, H = round(w * k), round(h * k)
        html += f'<svg style="position:absolute;left:0;top:{y}px" viewBox="{vx} {vy} {w} {h}" width="{W}" height="{H}">{s}</svg>'; box.append((n, y, W, H, q)); y += H + 4
    defs = f'<svg width="0" height="0" style="position:absolute">{C.DEFS}{C.TDEFS}<defs>{ADEFS}{"".join(GR)}</defs></svg>'
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = Path(t); (t / "a.html").write_text(f"<!doctype html><meta charset=utf-8><style>*{{margin:0}}</style>{defs}{html}", encoding="utf-8")
        subprocess.run([C.CHROME, "--headless=new", "--disable-gpu", "--no-first-run", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--hide-scrollbars", f"--user-data-dir={t/'p'}", "--default-background-color=00000000",
                        f"--window-size={max(b[2] for b in box)+20},{y+200}", f"--screenshot={t/'a.png'}", (t / "a.html").as_uri()], check=True, capture_output=True)
        im = Image.open(t / "a.png").convert("RGBA"); im.load()
    OUT.mkdir(exist_ok=True)
    for n, y, W, H, q in box:
        im.crop((0, y, W, y + H)).save(OUT / f"{n}.webp", quality=q, method=4)
        print(n, (W, H), (OUT / f"{n}.webp").stat().st_size // 1024, "KB")

def items():
    L = [("sleigh", sleigh(), -10, -22, 190, 146, 3.6, 84), ("arm", arm(), -10, -22, 190, 146, 3.6, 84), ("moon", moon(), 0, 0, 200, 200, 3, 80),
         ("cloud", cloud(), 0, 20, 400, 140, 1.6, 70), ("forest", forest(), 0, 0, 1600, 230, 1.2, 70), ("snowcap", snow([(3, 12), (397, 12)], 10, .1), 0, 0, 400, 30, 2.5, 84)]
    return L + [(k, sprite(k), 0, 0, 64, 64, 4 if k in ("treat", "seal", "holly") else 2.5, 84) for k in SPR]

# ------------------------------------------------ 6 hộp quà màn bốc quà, cùng nét với hộp dưới gốc thông
PLAIN = [("#b3232e", "#e3ae3c"), ("#24704a", "#f1e8d6"), ("#dcb176", "#b3232e"), ("#2f5fa8", "#e6ebf5"), ("#f1e8d6", "#a3202c"), ("#c22f38", "#24704a")]   # màu giấy, màu ruy băng
def PLAID(x, y, w, h):
    o = ""
    for c, q, z, a in (("#1d5a3c", 0, 5, .55), ("#f4e6c6", 6.5, .8, .8), ("#f4e6c6", -6.5, .8, .8)):
        o += "".join(P(f"M{x+k*16+8+q} {y}v{h}", stroke=c, stroke_width=z, opacity=a) for k in range(-1, int(w / 16) + 2)) + "".join(P(f"M{x} {y+k*16+8+q}h{w}", stroke=c, stroke_width=z, opacity=a) for k in range(-1, int(h / 16) + 2))
    return o
WRAP = [rep(lambda r, k: star(0, 0, 2.6 if (r + k) % 2 else 1.7, "#f0c768"), 11, 9), rep(lambda r, k: flake(0, 0, 4, "#e9f2ea", .8), 13, 11), rep(lambda r, k: f'<g transform="scale(1.15)">{DEER(r, k) if r % 2 else PINES(r, k)}</g>', 14, 11),
        rep(lambda r, k: star(0, 0, 2.4, "#dbe6fb") if r % 2 else f'<circle r="1.1" fill="#dbe6fb"/>', 11, 8), lambda x, y, w, h: "".join(P(f"M{x+k*7+3.5} {y}v{h}", stroke="#c9973f", stroke_width=1.3) for k in range(int(w / 7) + 1)), PLAID]

def glint(x, y, r, c="#fffbe8"):
    """Ngôi sao 4 cánh lấp lánh."""
    q = r * .13
    return P(f"M{x} {y-r}Q{x+q} {y-q} {x+r} {y}Q{x+q} {y+q} {x} {y+r}Q{x-q} {y+q} {x-r} {y}Q{x-q} {y-q} {x} {y-r}Z", fill=c)

def dust(x, y, w, h, n):
    """Kim tuyến rắc trên giấy, dày ở phía trên rồi thưa dần."""
    return "".join(f'<circle cx="{u(x,x+w):.1f}" cy="{y+h*u(0,1)**1.6:.1f}" r="{u(.18,.5):.2f}" fill="{R.choice(("#fff6d2","#ffe08a","#ffffff"))}" opacity="{u(.45,1):.2f}"/>' for _ in range(n))

def satin(c, x2=1, y2=0):
    """Màu lụa bóng: sáng tối xen kẽ."""
    return grad(shade(c, .72), c, mix(c, "#ffffff", .62), c, shade(c, .8), mix(c, "#ffffff", .35), shade(c, .72), x2=x2, y2=y2)

def mix(a, b, k):
    return "#" + "".join(f"{round(int(a[j:j+2],16)*(1-k)+int(b[j:j+2],16)*k):02x}" for j in (1, 3, 5))

TRIM = "#ffe39a"
def richbow(x, y, s, c):
    """Nơ lụa nhiều cánh, viền nhũ vàng, nút đính đá."""
    dark = shade(c, .5); g, h = satin(c, 1, 1), grad(mix(c, "#ffffff", .3), c, dark, x2=0, y2=1); o = ""
    def loop(q, a, k):
        t = f'<g transform="rotate({a}) scale({q*k} {k})">'
        t += P("M0 0C4 -14 21 -20 23 -9C24 0 9 3 0 0Z", fill=g, stroke=TRIM, stroke_width=.9, stroke_linejoin="round")
        t += P("M3 -2C8 -9 17 -13 18.5 -7.5C18 -3 9 -1 3 -2Z", fill=dark, opacity=.75) + P("M4.5 -7.5Q12 -15.5 19.5 -13", stroke="#fff", stroke_width=1.3, fill="none", opacity=.8, stroke_linecap="round")
        return t + "</g>"
    for q in (-1, 1):
        o += P(f"M0 0Q{q*8} 6 {q*14} 16L{q*9} 14.5L{q*6} 19Q{q*3} 8 0 0Z", fill=h, stroke=TRIM, stroke_width=.7, stroke_linejoin="round")
    o += loop(-1, 34, .82) + loop(1, -34, .82) + loop(-1, 0, 1) + loop(1, 0, 1)
    o += f'<circle cy="-.6" r="5" fill="{grad("#fff3c0", "#e0a035", "#8a5414", x2=1, y2=1)}"/><circle cy="-.6" r="3.6" fill="{rad("#ffffff", mix(c, "#ffffff", .55), c, dark)}"/>' + P("M-3.6 -.6L0 -4.2L3.6 -.6L0 3ZM-1.8 -2.4L1.8 1.2M1.8 -2.4L-1.8 1.2", stroke="#fff", stroke_width=.35, fill="none", opacity=.7) + glint(-1.2, -2, 2.6)
    return f'<g transform="translate({x} {y}) scale({s})">{o}</g>'

def drawbox(i, part):
    """Ô 100x100, đáy hộp ở y=83. Thân và nắp chồng khít nhau khi hộp đóng."""
    col, rib = PLAIN[i]; w, h = ((60, 44), (56, 49), (62, 46), (58, 48), (56, 45), (62, 42))[i]
    B, D, T = 83, 12, 6.5; x = 50 - (w + D) / 2; y = B - h; rd = shade(rib, .6); cx = x + w / 2
    if part == "box":
        front = kraft(x, B, w, h, lambda *a: WRAP[i](*a) + "".join(P(d, stroke=c, stroke_width=z) for c, z in ((rd, 10.4), (TRIM, 9.4)) for d in (f"M{x} {y+h*.58:.1f}h{w}", f"M{cx} {y}v{h}"))
                      + f'<rect x="{x}" y="{y+h*.58-3.8:.1f}" width="{w}" height="7.6" fill="{satin(rib, 1, .12)}"/><rect x="{cx-3.8}" y="{y}" width="7.6" height="{h}" fill="{satin(rib)}"/>'
                      + dust(x, y, w, h, 90) + P(f"M{x+w*.62:.1f} {y}h{w*.13:.1f}L{x+w*.45:.1f} {y+h}h{-w*.13:.1f}Z", fill="#fff", opacity=.13) + P(f"M{x+w*.8:.1f} {y}h{w*.04:.1f}L{x+w*.54:.1f} {y+h}h{-w*.04:.1f}Z", fill="#fff", opacity=.13), col, D, T)
        front = front.replace(P(f"M{x} {y}l{D} {-T}h{w}l{-D} {T}Z", fill=shade(col, 1.16)), inside(x, y, w, D, T, col))   # mặt trên thay bằng lòng hộp
        yy = y + h * .58
        side = P(f"M{x+w} {yy-3.7:.1f}l{D} {-T}v7.4l{-D} {T}Z", fill=shade(rib, .55))
        return front + side + f'<rect x="{x}" y="{y}" width="{w}" height="16" fill="{grad("#05082299", "#05082233", "#05082200", x2=0, y2=1)}"/>'
    o, lx, lw, lh, ly = "", x - 2, w + 4, 12, y - 4
    o += P(f"M{lx+lw} {ly}l{D} {-T}v{lh}l{-D} {T}Z", fill=shade(col, .62)) + P(f"M{lx} {ly}l{D} {-T}h{lw}l{-D} {T}Z", fill=shade(col, 1.18))
    k = f"l{len(GR)}"; g = grad(shade(col, 1.1), col, shade(col, .88), x2=1, y2=1)
    o += f'<clipPath id="{k}"><rect x="{lx}" y="{ly}" width="{lw}" height="{lh}"/></clipPath><rect x="{lx}" y="{ly}" width="{lw}" height="{lh}" fill="{g}"/><g clip-path="url(#{k})">{WRAP[i](lx, ly, lw, lh)}{dust(lx, ly, lw, lh, 50)}</g>'
    o += P(f"M{cx-4.7} {ly+lh}V{ly}l{D} {-T}h9.4l{-D} {T}V{ly+lh}Z", fill=TRIM) + P(f"M{cx-3.8} {ly+lh}V{ly}h7.6V{ly+lh}Z", fill=satin(rib)) + P(f"M{cx-3.7} {ly}l{D} {-T}h7.4l{-D} {T}Z", fill=shade(rib, 1.12))
    # viền nhũ vàng quanh mép nắp
    o += f'<rect x="{lx}" y="{ly+lh-1.7}" width="{lw}" height="1.7" fill="{GOLD}"/>' + P(f"M{lx+lw} {ly+lh-1.7}l{D} {-T}v1.7l{-D} {T}Z", fill="#a8701f") + P(f"M{lx} {ly+.3}h{lw}l{D} {-T}", stroke="#fff3c4", stroke_width=.7, fill="none", opacity=.9)
    return o + richbow(cx + D / 2, ly - T / 2 - 1.5, 1.12, rib) + glint(lx + 5, ly + 1, 3.4) + glint(lx + lw - 7, ly + 6, 2.2)

def inside(x, y, w, D, T, col):
    """Lòng hộp có giấy lụa vàng ló lên."""
    o = P(f"M{x} {y}l{D} {-T}h{w}l{-D} {T}Z", fill=shade(col, .4)); n = 5
    for r, (c, dy) in enumerate((("#d9962f", 3.4), ("#f3c563", 0), ("#ffe3a0", -2.2))):
        a, b = x + D * (1 - r * .42) - 1 + r, x + w + D * (1 - r * .42) - 2; q = (b - a) / n
        o += P(f"M{a:.1f} {y}" + "".join(f"Q{a+q*(j+.15):.1f} {y-T-dy-1+(j*5+r*3)%4*.7:.1f} {a+q*(j+.55):.1f} {y-T-dy+(j*5+r*3)%4*.7:.1f}T{a+q*(j+1):.1f} {y-3.5-dy*.7:.1f}" for j in range(n)) + f"L{min(b, x+w):.1f} {y}Z", fill=c)
    return o

def boxes():
    R.seed(24); cells = lambda f: "".join(f'<svg x="{i*100}" y="{r*100}" width="100" height="100" viewBox="0 0 100 100">{drawbox(i, p)}</svg>' for i in range(6) for r, p in enumerate(("box", "lid")) if f(i, r))
    return [("gifts", cells(lambda i, r: True), 0, 0, 600, 200, 3.6, 86)] + [(n, drawbox(i, "box") + drawbox(i, "lid"), 6, 2, 88, 88, 160 / 88, 84) for n, i in (("giftR", 0), ("giftG", 1), ("giftY", 2))]

def bonus():
    """Bảng giải đặc biệt là một hộp quà lớn: ô giấy gói lặp, nơ, dải tuyết dưới chân (máy tính, điện thoại)."""
    R.seed(7); red, gold = PLAIN[0]; tile = f'<rect width="66" height="54" fill="{red}"/>'
    for r_ in range(7):
        for k in range(7): tile += star(k * 11 + (5.5 if r_ % 2 else 0), r_ * 9, 2.6 if (r_ // 2 + k) % 2 and k % 6 else 1.7, "#f0c768")
    tile += dust(2, 2, 62, 50, 60)
    def foot(W):
        big = W > 500; G = 92; T = lambda x, h, li=True: pine(x, G, h, h * .5, lights=li)
        o = T(26, 84) + T(58, 56, False) + box3(2, 98 if big else 84, G + 8, 58 if big else 46) + T(W - 24, 80) + box3(1, W - 74 if big else W - 66, G + 8, 62 if big else 46)
        if big: o += put("cane", 142, G + 6, .7, -8) + put("lolli", W - 122, G + 6, .7, 8) + put("ginger", W - 150, G + 7, .58, -5)
        a = W // (8 if big else 4)
        return o + P(f"M0 120Q1 {G+4} 14 {G+3}L{a//2} {G+3}" + "".join(f"Q{x+a/2} {G+3-u(3,9):.0f} {x+a} {G+3+u(-2,2):.0f}" for x in range(a // 2, W - a, a)) + f"L{W-14} {G+3}Q{W-1} {G+4} {W} 120Z", fill=grad("#ffffff", "#dfe8fb", "#aebfec", x2=0, y2=1)) + "".join(f'<circle cx="{u(4,W-4):.0f}" cy="{u(G+3,118):.0f}" r="{u(.5,1.3):.1f}" fill="#fff"/>' for _ in range(W // 6))
    return [("wrap", tile, 0, 0, 66, 54, 4, 84), ("bow", richbow(28, 26, 1, gold), 0, 0, 56, 48, 6, 86), ("bonus-foot", foot(760), 0, 0, 760, 120, 2, 82), ("bonus-footm", foot(380), 0, 0, 380, 120, 2, 82)]

# ------------------------------------------------ trang trí 6 tấm phiếu quà (cùng thứ tự với 6 hộp)
#        màu hai loại quả châu, màu nơ
CARD = [(("#ff8d84", "#cf2434", "#5e0a1a"), ("#fff0b8", "#e2a533", "#6b400a"), "#e3b23f"), (("#fff0b8", "#e2a533", "#6b400a"), ("#ffffff", "#cdd3e0", "#5a627e"), "#f1ead9"),
        (("#ff8d84", "#cf2434", "#5e0a1a"), ("#f0bd80", "#b8742f", "#5a3210"), "#d3202f"), (("#a9ccff", "#3566bd", "#13264f"), ("#ffffff", "#cdd3e0", "#5a627e"), "#dfe5f1"),
        (("#f0808f", "#96182c", "#3f0712"), ("#fff0b8", "#e2a533", "#6b400a"), "#a5172f"), (("#7fd6a5", "#1f7a4d", "#0b3220"), ("#ff8d84", "#cf2434", "#5e0a1a"), "#1d7a4b")]

def swag(W, n):
    """Đường võng của cành thông: x -> y."""
    L = (W - 44) / n
    return lambda x: 26 + 17 * (1 - (2 * (((x - 22) / L) % 1) - 1) ** 2)

def lamps(W, n):
    f = swag(W, n); m = n * 6
    return [(x, f(x) + (5 if k % 2 else 15), k) for k in range(m) for x in [22 + (W - 44) * (k + .5) / m]]

def garland(i, W, n):
    f, o, tip = swag(W, n), "", []
    ca, cb, rib = CARD[i]
    for lay in range(3):                               # lớp sau tối, lớp trước sáng
        x = 8.0
        while x < W - 8:
            y = f(x) + u(-3, 3); a = u(-.5, .5) + R.choice((0, math.pi)) + R.choice((-1, 1)) * u(.15, .75); L = u(13, 22) * (1.08 - lay * .16)
            dx, dy = math.cos(a), math.sin(a) * .8; d1 = d2 = ""
            for q in range(17):
                t = q / 16; px, py = x + dx * L * t, y + dy * L * t; g = u(5, 8.5) * (1.1 - .55 * t)
                for sg in (-1, 1):
                    b = a + sg * u(.45, .85); seg = f"M{px:.1f} {py:.1f}l{math.cos(b)*g:.1f} {math.sin(b)*g:.1f}"
                    if R.random() < .5: d1 += seg
                    else: d2 += seg
            h, l = u(140, 156), (10, 19, 27)[lay]
            o += P(d1, stroke=hsl(h, 42, l), stroke_width=1.35, fill="none", stroke_linecap="round") + P(d2, stroke=hsl(h, 38, l + u(3, 10)), stroke_width=.95, fill="none", stroke_linecap="round")
            if lay == 2 and R.random() < .5: tip.append((x + dx * L * .6, y + dy * L * .6 - 3))
            x += u(4.4, 6.6)
    for x, y in tip: o += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{u(2.5,5):.1f}" ry="{u(1.1,1.9):.1f}" fill="#f6f9ff" opacity="{u(.75,.95):.2f}"/>'
    A, B = rad(*ca), rad(*cb); Ls = (W - 44) / n
    for k in range(n):                                  # quả châu treo chỗ võng nhất, dài ngắn khác nhau
        for dx, dl, r, g in ((-26, 18, 7.5, B), (0, 27, 10.5, A), (27, 15, 6.5, B)):
            x = 22 + Ls * (k + .5) + dx; y = f(x) + dl
            o += P(f"M{x:.1f} {f(x):.1f}V{y:.1f}", stroke="#c9a24a", stroke_width=.7) + f'<rect x="{x-2.2:.1f}" y="{y-1:.1f}" width="4.4" height="3.6" rx=".8" fill="#d9a53e"/><circle cx="{x:.1f}" cy="{y+r+2:.1f}" r="{r}" fill="{g}"/><ellipse cx="{x-r*.35:.1f}" cy="{y+r*.6+2:.1f}" rx="{r*.26:.1f}" ry="{r*.16:.1f}" fill="#fff" opacity=".85" transform="rotate(-35 {x-r*.35:.1f} {y+r*.6+2:.1f})"/>'
    for x, y, k in lamps(W, n): o += f'<rect x="{x-1.5:.1f}" y="{y-5.5:.1f}" width="3" height="3.4" rx=".8" fill="#1d3a28"/><path d="M{x-2.6:.1f} {y-2.4:.1f}Q{x-3.2:.1f} {y+2:.1f} {x:.1f} {y+5.4:.1f}Q{x+3.2:.1f} {y+2:.1f} {x+2.6:.1f} {y-2.4:.1f}Z" fill="#ffd469"/><ellipse cx="{x:.1f}" cy="{y+.4:.1f}" rx="1.2" ry="2.4" fill="#fffbe6"/>'
    return o + "".join(bow3(k, 22 + Ls * k, 34, 62, i) for k in range(n + 1))

def bow3(k, x, y, s, i):
    """Nơ 3D cắt từ bows.webp."""
    return f'<svg x="{x-s/2:.1f}" y="{y-s*.46:.1f}" width="{s}" height="{s}" viewBox="{i*360} 0 360 360"><image href="{(OUT/"bows.webp").as_uri()}" width="2160" height="360"/></svg>'

def shine(W, n):
    """Quầng sáng của bóng đèn, để riêng cho CSS làm nhấp nháy."""
    g = rad("#fff3c0", "#ffc94fcc", "#ffb52e44", "#ffb52e00", cx=.5, cy=.5, r=.5)
    return "".join(f'<circle cx="{x:.1f}" cy="{y+1:.1f}" r="13" fill="{g}"/>' for x, y, k in lamps(W, n))

def box3(i, x, base, s):
    """Hộp quà cắt từ gifts.webp (thân hàng trên, nắp hàng dưới)."""
    im = lambda r: f'<svg x="{x-s/2}" y="{base-s*.83}" width="{s}" height="{s}" viewBox="{i*360} {r*360} 360 360"><image href="{(OUT/"gifts.webp").as_uri()}" width="2160" height="720"/></svg>'
    return im(0) + im(1)

def put(k, x, base, s, rot=0):
    return f'<g transform="translate({x} {base}) rotate({rot}) scale({s})"><g transform="translate(-32 -60)">{sprite(k)}</g></g>'

def bigtree3(x, base, h):
    w = h * 400 / 440
    return f'<image href="{(OUT/"tree.webp").as_uri()}" x="{x-w/2:.1f}" y="{base-h*.985:.1f}" width="{w:.1f}" height="{h}"/>' + star(x, base - h * .94, h * .055, "#ffd766")

def scene(i, W):
    """Chân phiếu: gò tuyết, cây thông, kẹo, hộp quà. W=760 cho máy tính, 380 cho điện thoại. Cao 170, đáy 170."""
    big = W > 500; G = 142; T = lambda x, h, li=True: pine(x, G, h, h * .5, lights=li)
    left = [lambda: T(96, 108, False) + T(52, 128) + put("cane", 126, G + 2, .95, -8) + put("cane", 150, G + 4, .8, 12),
            lambda: bigtree3(62, G + 4, 136) + T(128, 78, False) + C.snowman(158, G + 2, 1.25),
            lambda: T(40, 122) + put("ginger", 92, G + 3, 1.05, -6) + put("ginger", 136, G + 5, .8, 8),
            lambda: T(36, 116, False) + T(76, 134) + T(114, 84, False) + C.snowman(150, G + 2, 1.35),
            lambda: bigtree3(62, G + 4, 138) + put("cane", 134, G + 3, .85, 10),
            lambda: T(46, 128) + T(88, 84, False) + put("lolli", 122, G + 5, 1.05, -8) + put("lolli", 152, G + 6, .82, 12)][i]
    right = [("lolli", 10), ("cane", 12), ("ginger", 6), ("cane", 10), ("lolli", 10), ("cane", 12)][i]
    o = left() + box3(i, W - 62, G + 8, 84) + put(right[0], W - 116, G + 4, .82, -right[1])
    if big:
        mid = [("cane", 268, .7, -10), ("lolli", 292, .62, 8), ("ginger", 452, .66, -6), ("cane", 480, .6, 12)] if i % 2 == 0 else [("lolli", 262, .66, -9), ("ginger", 290, .62, 7), ("cane", 456, .66, -10), ("lolli", 482, .58, 9)]
        o += T(368, 74) + T(398, 52, False) + T(338, 46, False) + "".join(put(k, x, G + 6, s, r) for k, x, s, r in mid) + T(588, 88, False)
    top = lambda y, a: f"M0 {y}" + "".join(f"Q{x+a/2} {y-u(4,13):.0f} {x+a} {y+u(-3,3):.0f}" for x in range(0, W, a))
    front = top(G + 3, W // (8 if big else 4)) + "V170H0Z"
    o += P(front, fill=grad("#ffffff", "#dfe8fb", "#b9c8ee", x2=0, y2=1))
    for _ in range(W // 5): o += f'<circle cx="{u(4,W-4):.0f}" cy="{u(G+2,166):.0f}" r="{u(.5,1.3):.1f}" fill="#fff"/>'
    for _ in range(W // 14): o += f'<circle cx="{u(6,W-6):.0f}" cy="{u(20,G-20):.0f}" r="{u(.8,1.9):.1f}" fill="#fff" stroke="#b9c8ee" stroke-width=".3"/>'
    return o

def card():
    L = []
    for i in range(6):
        L += [(f"garland{i}", garland(i, 800, 4), 0, 0, 800, 100, 2, 82), (f"garland{i}m", garland(i, 420, 2), 0, 0, 420, 100, 2, 82), (f"scene{i}", scene(i, 760), 0, 0, 760, 170, 2, 82), (f"scene{i}m", scene(i, 380), 0, 0, 380, 170, 2, 82)]
    return L + [("shine", shine(800, 4), 0, 0, 800, 100, 1, 70), ("shinem", shine(420, 2), 0, 0, 420, 100, 1, 70)]

# ------------------------------------------------ phong bì thư Bắc Cực (thân 440x300, chừa lề 20 mỗi bên)
EW, EH, TIP = 440, 300, 178
FLAP = f"M8 0H432Q441 0 435 7L232 {TIP-6}Q220 {TIP+6} 208 {TIP-6}L5 7Q-1 0 8 0Z"
EBODY = "M0 9Q0 0 9 0H431Q440 0 440 9V288Q440 300 428 300H12Q0 300 0 288Z"
GRAIN = '<filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9 .5" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.36"/><feComposite in2="SourceAlpha" operator="in"/></filter>'

def foil(cid, y1, c="#f0c265", op=.5):
    """Hoa tuyết và chấm nhũ in trên giấy."""
    o = ""
    for r in range(10):
        for k in range(12):
            x, y = 6 + k * 40 + (20 if r % 2 else 0), 10 + r * 32
            if y < y1: o += (flake(x, y, 8.5, c, .85) if (k + r) % 2 else flake(x, y, 5, c, .7)) + star(x + 20, y, 2, c)
    return f'<g clip-path="url(#{cid})" opacity="{op}">{o}</g>'

def fir(pts, n=1.0, w=(12, 19)):
    """Cành thông phủ tuyết chạy theo một đường gấp khúc."""
    o, tip = "", []
    for lay in range(3):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            D = math.hypot(x1 - x0, y1 - y0); d = 0.0
            while d < D:
                x, y = x0 + (x1 - x0) * d / D + u(-1.5, 1.5), y0 + (y1 - y0) * d / D + u(-1.5, 1.5)
                a = math.atan2(y1 - y0, x1 - x0) + R.choice((0, math.pi)) + R.choice((-1, 1)) * u(.15, .8); L = u(*w) * (1.05 - lay * .15); d1 = d2 = ""
                for q in range(13):
                    t = q / 12; px, py = x + math.cos(a) * L * t, y + math.sin(a) * L * t; g = u(3.6, 6) * (1.1 - .55 * t)
                    for sg in (-1, 1):
                        b = a + sg * u(.45, .85); s = f"M{px:.1f} {py:.1f}l{math.cos(b)*g:.1f} {math.sin(b)*g:.1f}"
                        if R.random() < .5: d1 += s
                        else: d2 += s
                h, l = u(140, 156), (10, 19, 27)[lay]
                o += P(d1, stroke=hsl(h, 42, l), stroke_width=1, fill="none", stroke_linecap="round") + P(d2, stroke=hsl(h, 38, l + u(3, 10)), stroke_width=.7, fill="none", stroke_linecap="round")
                if lay == 2 and R.random() < .45: tip.append((x + math.cos(a) * L * .5, y + math.sin(a) * L * .5 - 2))
                d += u(3.6, 5.4) / n
    return o + "".join(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{u(1.8,3.6):.1f}" ry="{u(.8,1.4):.1f}" fill="#f6f9ff" opacity="{u(.75,.95):.2f}"/>' for x, y in tip)

EDGE = [(14, 9), (212, TIP - 8), (228, TIP - 8), (426, 9)]
def elamps():
    L = []
    for k in range(9):
        t = (k + .55) / 9.6; q = -4 if k % 2 else 7
        L += [(14 + 198 * t, 9 + (TIP - 17) * t + q), (426 - 198 * t, 9 + (TIP - 17) * t + q)]
    return L

def bauble(x, y, r, g):
    return f'<rect x="{x-1.6}" y="{y-r-2.4}" width="3.2" height="3" rx=".6" fill="#d9a53e"/><circle cx="{x}" cy="{y}" r="{r}" fill="{g}"/><ellipse cx="{x-r*.35:.1f}" cy="{y-r*.4:.1f}" rx="{r*.26:.1f}" ry="{r*.16:.1f}" fill="#fff" opacity=".85" transform="rotate(-35 {x-r*.35:.1f} {y-r*.4:.1f})"/>'

def envelope():
    clip = f'{GRAIN}<clipPath id="cb"><path d="{EBODY}"/></clipPath><clipPath id="cf"><path d="{FLAP}"/></clipPath>'
    red, red2, side = grad("#c3202f", "#8f1020", x2=0, y2=1), grad("#d42c3a", "#a81626", x2=0, y2=1), grad("#a51525", "#7d0c1a", x2=0, y2=1)
    green, gold = grad("#175a3d", "#0a3524", x2=0, y2=1), GOLD
    # trong lòng phong bì: giấy lót xanh lá, thông và sao nhũ vàng
    def lining(op):
        o = ""
        for r in range(9):
            for k in range(13):
                x, y = 2 + k * 37 + (18 if r % 2 else 0), 18 + r * 30
                o += P(f"M{x} {y-11}l5 7h-2.600l4.400 6h-3l4 6h-15.600l4 -6h-3l4.400 -6h-2.600Z", fill="#e8bd5c") if (r + k) % 2 else star(x, y, 4.6, "#f3cf7a")
        return f'<g opacity="{op}">{o}</g>'
    back = clip + P(EBODY, fill=side) + f'<g clip-path="url(#cb)"><rect x="9" y="9" width="422" height="290" rx="5" fill="{green}"/><g clip-path="url(#cb)">{lining(.55)}</g><rect y="0" width="440" height="300" fill="{grad("#00000000", "#000000aa", x2=0, y2=1)}"/></g>' + f'<rect x="9" y="9" width="422" height="300" rx="5" fill="none" stroke="{gold}" stroke-width="1.4" clip-path="url(#cb)"/>'
    # mặt trong của nắp: vẽ lộn ngược vì khi mở nắp lật lên
    inner = "M22 9H418L228 " + f"{TIP-18}Q220 {TIP-10} 212 {TIP-18}Z"
    fin = f'<defs><clipPath id="ci"><path d="{inner}"/></clipPath></defs>' + P(FLAP, fill=side) + P(inner, fill=green) + f'<g clip-path="url(#ci)"><g transform="translate(0 {TIP+6}) scale(1 -1)">{lining(.75)}</g><rect width="440" height="40" fill="{grad("#000000aa", "#00000000", x2=0, y2=1)}"/></g>' + P(inner, fill="none", stroke=gold, stroke_width=1.4)
    # thân trước: hai cánh bên, cánh dưới gấp chồng lên
    V = 152
    L, Rr = f"M0 4L{EW/2+6} {V+6}L0 300Z", f"M440 4L{EW/2-6} {V+6}L440 300Z"
    low = f"M0 300L205 {V+7}Q220 {V-7} 235 {V+7}L440 300Z"
    f = '<g clip-path="url(#cb)">' + P(L, fill=side) + P(Rr, fill=side) + P(L, filter="url(#grain)") + P(Rr, filter="url(#grain)")
    f += P(low, fill="#2b0309", opacity=.6, filter="url(#b3)", transform="translate(0 -2)") + P(low, fill=red) + P(low, filter="url(#grain)")
    f += f'<g mask="url(#pk)">{foil("cb", 300, op=.42)}</g>' + P(f"M0 4L205 {V-6}M440 4L235 {V-6}", stroke=gold, stroke_width=1.6, fill="none") + P(f"M0 300L205 {V+7}Q220 {V-7} 235 {V+7}L440 300", stroke=gold, stroke_width=1.6, fill="none")
    # gò tuyết với thông, kẹo, hộp quà ở góc phải
    B = 284
    f += pine(398, B, 50, 26) + pine(423, B, 76, 38, lights=True) + pine(319, B, 42, 21) + put("cane", 339, B + 3, .6, -10) + box3(0, 368, B + 6, 50)
    f += P("M0 293Q60 286 130 290T240 284T330 281T440 278V300H0Z", fill=grad("#ffffff", "#c9d6f6", x2=0, y2=1))
    for _ in range(60): f += f'<circle cx="{u(3,437):.0f}" cy="{u(288,299):.0f}" r="{u(.4,1):.1f}" fill="#fff"/>'
    f += "</g>"
    # tem răng cưa + dấu bưu điện
    w, h, r = 62, 76, 2.3; holes = "".join(f'<circle cx="{x:.1f}" cy="{y}" r="{r}"/>' for k in range(11) for x in (-w/2 + w * k / 10,) for y in (-h/2, h/2)) + "".join(f'<circle cx="{x}" cy="{y:.1f}" r="{r}"/>' for k in range(13) for y in (-h/2 + h * k / 12,) for x in (-w/2, w/2))
    st = f'<mask id="pf" maskUnits="userSpaceOnUse" x="-40" y="-45" width="80" height="90"><rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" fill="#fff"/><g fill="#000">{holes}</g></mask>'
    paper = f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" fill="#fbf4e2" mask="url(#pf)"/>'
    st += f'<g opacity=".45" transform="translate(1.500 2.500)" filter="url(#b1)"><rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" fill="#1c0206"/></g>' + paper + f'<image href="{(OUT/"stamp.webp").as_uri()}" x="-25" y="-32" width="50" height="64" preserveAspectRatio="xMidYMid slice"/>'
    pm = f'<g transform="translate(-38 20) rotate(-14)" fill="none" stroke="#fff3d6" opacity=".8"><circle r="17" stroke-width="1.300"/><circle r="13" stroke-width=".7"/>{flake(0, 0, 9, "#fff3d6", 1)}</g>'
    f += f'<g transform="translate(386 158) rotate(6)">{st}{pm}</g>'
    # nắp: viền cành thông, đèn vàng, châu đỏ và vàng
    A, G = rad("#ff8d84", "#cf2434", "#5e0a1a"), rad("#fff0b8", "#e2a533", "#6b400a")
    fo = P(FLAP, fill="#1c0206", opacity=.75, filter="url(#b3)", transform="translate(0 5)") + P(FLAP, fill=red2) + P(FLAP, filter="url(#grain)") + foil("cf", 190, op=.55) + P(FLAP, stroke=gold, stroke_width=1.6, fill="none")
    fo += f'<g opacity=".55" filter="url(#b3)" transform="translate(0 5)">' + P("M" + "L".join(f"{x} {y}" for x, y in EDGE), stroke="#1c0206", stroke_width=13, fill="none") + "</g>" + fir(EDGE)
    for k, t in enumerate((.2, .43, .66)):
        for q in (1, -1): fo += bauble(round(220 - q * (206 - 198 * t)), round(9 + (TIP - 17) * t + 7), 5.6 if k % 2 else 6.6, G if k % 2 else A)
    for x, y in elamps(): fo += f'<g transform="translate({x:.1f} {y:.1f}) scale(.82)"><rect x="-1.5" y="-5.5" width="3" height="3.400" rx=".8" fill="#1d3a28"/><path d="M-2.6 -2.4Q-3.2 2 0 5.4Q3.2 2 2.6 -2.4Z" fill="#ffd469"/><ellipse cy=".4" rx="1.2" ry="2.4" fill="#fffbe6"/></g>'
    g = rad("#fff3c0", "#ffc94fcc", "#ffb52e44", "#ffb52e00", cx=.5, cy=.5, r=.5)
    sh = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="12" fill="{g}"/>' for x, y in elamps())
    f = '<mask id="pk" maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="300"><path d="M0 4L220 152L440 4V300H0Z" fill="#fff"/></mask>' + f
    d = '<filter id="b3" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="3.500"/></filter>'
    fr = (-20, -20, 480, 340)
    return [("env-back", d + back, *fr, 2.5, 84), ("env-front", d + clip + f, *fr, 2.8, 86), ("env-flap", d + clip + fo, *fr[:3], 230, 2.8, 86), ("env-lining", d + clip + fin, *fr[:3], 230, 2.5, 84), ("env-shine", sh, *fr[:3], 230, 1, 70),
            ("env-sprig", d + fir([(12, 17), (82, 15), (83, 70)], .9, (9, 14)) + bauble(40, 27, 5, A) + bauble(75, 48, 4.4, G) + bow3(0, 79, 20, 40, 0), 0, 0, 100, 90, 3, 86)]

def stamp():
    """Tem thư: nhà thờ trong đêm, cắt từ ảnh màn mở đầu."""
    k = C.SCALE; im = Image.open(C.ROOT / "img" / "church.webp").convert("RGBA").crop(((0 - C.VX) * k, 2 * k, (320 - C.VX) * k, 402 * k))
    bg = Image.new("RGBA", im.size, "#1b2560"); bg.alpha_composite(im)
    bg.convert("RGB").resize((240, 300), Image.LANCZOS).save(OUT / "stamp.webp", quality=80); print("stamp")

if __name__ == "__main__":
    for k in sys.argv[1:] or ["village", "tree", "items", "boxes", "bonus", "card", "envelope"]:
        R.seed(24); GR[2:] = []
        if k == "items": stamp()
        sheet([("village", village(), 0, 0, 1600, 330, 1.7, 72)] if k == "village" else [("tree", bigtree(), 0, 0, 400, 440, 3.2, 80)] if k == "tree" else boxes() if k == "boxes" else bonus() if k == "bonus" else card() if k == "card" else envelope() if k == "envelope" else items())
