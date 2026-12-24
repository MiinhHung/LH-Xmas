"""Hộp quà dựng 3D bằng three.js rồi chụp thành ảnh -> img/art/gifts.webp (6 thân hộp, 6 nắp), giftR/G/Y.webp,
bows.webp (6 nơ) và paper0..5.webp (giấy gói) cho tấm thiệp
Chạy: python tools/gifts.py   (cần Chrome, Pillow và mạng để tải three.js từ jsdelivr)"""
import base64, io, re, subprocess, tempfile
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "img" / "art"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
CELL, SS = 360, 3   # cỡ mỗi ô trong ảnh, số lần phóng to khi dựng để khử răng cưa

PAGE = r"""<!doctype html><meta charset=utf-8>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<body><script type="module">
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const N = __N__;
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, u = (a, b) => a + (b - a) * rnd();
const ren = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
ren.setSize(N, N); ren.setClearColor(0, 0); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = .74;
const env = new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(), .03).texture;

const HW = 1, BH = 1.3, LW = 1.07, LH = .36, LY = BH - .24;      // nửa rộng thân, cao thân, nửa rộng nắp, cao nắp, chân nắp
const tex = (size, draw, srgb = true) => {
  const c = document.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
};
// giấy hơi nhăn
const wrinkle = tex(1024, (g, s) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 90; i++) { const x = u(0, s), y = u(0, s), r = u(60, 220), q = g.createRadialGradient(x, y, 0, x, y, r), v = rnd() < .5 ? 0 : 255; q.addColorStop(0, `rgba(${v},${v},${v},.10)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},128,.05)`; g.fillRect(u(0, s), u(0, s), u(1, 5), 1); }
}, false);
// thớ lụa của ruy băng
const weave = tex(256, (g, s) => { g.fillStyle = "#808080"; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 2) { const v = 118 + u(0, 26) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, s, 1); } }, false);
wrinkle.repeat.set(.5, .5);

// ---- hoạ tiết giấy gói, mỗi ô 1 đơn vị
const flake = (g, x, y, r, w) => { g.lineWidth = w; for (let k = 0; k < 6; k++) { g.save(); g.translate(x, y); g.rotate(k * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); for (const q of [.45, .72]) { g.moveTo(-r * .24, -r * (q + .2)); g.lineTo(0, -r * q); g.lineTo(r * .24, -r * (q + .2)); } g.stroke(); g.restore(); } };
const star = (g, x, y, r) => { g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * .42 : r, a = k * Math.PI / 5; g.lineTo(x + q * Math.sin(a), y - q * Math.cos(a)); } g.fill(); };
const pine = (g, x, y, r) => { g.beginPath(); for (const [a, b] of [[0, -1], [.42, -.35], [.2, -.35], [.62, .25], [.3, .25], [.8, .85], [.1, .85], [.1, 1.1], [-.1, 1.1], [-.1, .85], [-.8, .85], [-.3, .25], [-.62, .25], [-.2, -.35], [-.42, -.35]]) g.lineTo(x + a * r, y + b * r); g.fill(); };
const deer = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = g.lineJoin = "round"; g.lineWidth = 1.1; g.fill(new Path2D("M-4 -.6Q-1 -1.8 2 -1L3.4 -3.6L5 -3L4.2 -2L3 1L-3.4 1Z")); g.stroke(new Path2D("M2.2 .8L4 3M3 .6L3.4 3.6M-3 .6L-5.4 2.6M-2.4 .6L-4 3.8M3.6 -3.6L2.6 -6M3 -5L1.8 -5.4M3.9 -3.6L5 -6M4.5 -5L5.8 -5.2")); g.restore(); };
const half = (g, s, n, f) => { const d = s / n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) f((i + (j % 2 ? .5 : 0)) * d, j * d, i, j); };
const PAPERS = [
  { base: "#a5121f", rib: "#e2b04c", draw(g, s) { g.fillStyle = "#e7bd68"; half(g, s, 4, (x, y, i, j) => (i + j) % 2 ? star(g, x, y, s * .035) : star(g, x, y, s * .018)); } },
  { base: "#14513a", rib: "#f3ead6", draw(g, s) { g.strokeStyle = "#e9dfc2"; g.lineCap = "round"; half(g, s, 2, (x, y) => flake(g, x, y, s * .115, 6)); g.fillStyle = "#d8b469"; half(g, s, 2, (x, y) => { g.beginPath(); g.arc(x + s * .25, y, s * .012, 0, 7); g.fill(); }); } },
  { base: "#b98a56", rib: "#a3101d", kraft: 1, draw(g, s) { for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() < .5 ? "#6e481f22" : "#f3d9aa26"; g.fillRect(u(0, s), u(0, s), u(2, 12), 1.4); } g.fillStyle = g.strokeStyle = "#8d1c18"; half(g, s, 2, (x, y, i, j) => j % 2 ? pine(g, x, y, s * .075) : deer(g, x, y, s * .021)); } },
  { base: "#28508f", rib: "#dfe5f0", draw(g, s) { g.strokeStyle = "#dbe6fb"; g.fillStyle = "#dbe6fb"; g.lineCap = "round"; half(g, s, 2, (x, y) => star(g, x, y, s * .05)); half(g, s, 4, (x, y) => { g.beginPath(); g.arc(x + s * .125, y, s * .009, 0, 7); g.fill(); }); } },
  { base: "#efe6d4", rib: "#7c1326", draw(g, s) { g.fillStyle = "#c0924a"; for (let i = 0; i < 8; i++) { g.fillRect(i * s / 8, 0, s * .012, s); g.fillRect(i * s / 8 + s * .026, 0, s * .004, s); } } },
  { base: "#b01824", rib: "#1c5a3d", draw(g, s) { const d = s / 2; for (let k = 0; k < 2; k++) for (const v of [0, 1]) { const b = (c, o, w) => { g.fillStyle = c; v ? g.fillRect(k * d + o * d, 0, w * d, s) : g.fillRect(0, k * d + o * d, s, w * d); }; b("#0d2f2499", .1, .3); b("#f4e6c6cc", .56, .035); b("#f4e6c6cc", .66, .035); b("#e2b04ccc", .235, .025); } } },
];

function uvBox(geo) { // trải giấy theo hướng mặt, không bị kéo giãn
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.copy(b).sub(a).cross(c.clone().sub(a));
    const m = Math.abs(n.y) > Math.abs(n.x) && Math.abs(n.y) > Math.abs(n.z) ? 0 : Math.abs(n.x) > Math.abs(n.z) ? 1 : 2;
    [a, b, c].forEach((q, k) => { uv[(i + k) * 2] = m === 1 ? q.z + .13 : q.x; uv[(i + k) * 2 + 1] = m === 0 ? q.z : q.y; });
  }
  g.setAttribute("uv", new T.BufferAttribute(uv, 2)); return g;
}
const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };

function strip(pts, width, seg = 90, cut = 0, fold = .05) { // dải ruy băng chạy theo đường cong trong mặt phẳng (x, y), rộng theo z
  const cur = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0))), W = 16, pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = cur.getPointAt(t), d = cur.getTangentAt(t), nx = -d.y, ny = d.x, w = width(t);
    for (let j = 0; j <= W; j++) {
      const s = j / W * 2 - 1, f = fold * (1 - Math.min(1, w / .27)) * Math.cos(s * 9) + .035 * w * Math.cos(s * 3 + t * 5) + .02 * Math.sin(t * 9 + s * 2) * w;
      const back = cut && t > .8 ? (t - .8) / .2 * cut * (1 - Math.abs(s)) : 0;
      pos.push(p.x + nx * f - d.x * back, p.y + ny * f - d.y * back, s * w); uv.push(t * 5, j / W);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + W + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

function bow(mat, front) { // front: nơ nhìn thẳng, hai đuôi xoè đều, để thắt trên thiệp
  const G = new T.Group(), add = (g, az, y = 0, tilt = 0) => { const h = new T.Group(), m = mesh(g, mat); m.rotation.z = tilt; h.add(m); h.rotation.y = az; h.position.y = y; G.add(h); };
  const loop = (L, H, w) => strip([[.03, .05], [.3 * L, .05 * H], [.68 * L, .16 * H], [.96 * L, .42 * H], [.98 * L, .74 * H], [.76 * L, .92 * H], [.44 * L, .72 * H], [.17 * L, .34 * H], [.03, .14]], t => .075 + (w - .075) * Math.pow(Math.sin(Math.PI * t), .75), 110);
  const yaw = front ? 0 : .12; // trục nơ quay về phía máy ảnh cho thấy rõ hai cánh
  add(loop(1, .86, .33), yaw, .02, .02); add(loop(1, .86, .33), yaw + Math.PI, .02, .02);
  add(loop(.82, .78, .28), yaw + .8, .05, .16); add(loop(.82, .78, .28), yaw + Math.PI + .75, .05, .16);
  add(loop(.6, .7, .24), yaw - .75, .1, .34); add(loop(.6, .7, .24), yaw + Math.PI - .8, .1, .34);
  const tail = (a, L, y) => strip([[.02, .09], [.3, .1], [.62, .035], [a, .04], [a + .1, -.1], [a + .12, -.34], [a + .17, y]], t => .08 + .13 * Math.min(1, t * 2.6), 90, .16);
  if (front) { add(tail(1.16, 1, -.6), -Math.PI / 2 + .5); add(tail(1.16, 1, -.6), -Math.PI / 2 - .5); }
  else { add(tail(1.16, 1, -.6), -Math.PI / 2 + .36); add(tail(1.2, 1, -.5), -Math.PI / 2 + 1.32 + .02); }
  const k = new T.SphereGeometry(1, 48, 32), p = k.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + .06 * Math.cos(Math.atan2(z, y) * 1 + x * 11); p.setXYZ(i, x * .15 * f, y * .135 * f, z * .17 * f); }
  k.computeVertexNormals(); const kn = mesh(k, mat); kn.position.y = .15; kn.rotation.y = yaw; G.add(kn);
  return G;
}

function build(i) {
  const P = PAPERS[i];
  const map = tex(1024, (g, s) => { g.fillStyle = P.base; g.fillRect(0, 0, s, s); P.draw(g, s); });
  const pm = { map, bumpMap: wrinkle, bumpScale: P.kraft ? 1.6 : 1.1, roughness: P.kraft ? .82 : .42, clearcoat: P.kraft ? 0 : .35, clearcoatRoughness: .35, envMap: env, envMapIntensity: .75 };
  const paper = new T.MeshPhysicalMaterial(pm), rib = new T.Color(P.rib);
  const satin = new T.MeshPhysicalMaterial({ color: rib, bumpMap: weave, bumpScale: .5, roughness: .36, metalness: i === 0 ? .35 : i === 3 ? .3 : .05, sheen: 1, sheenRoughness: .35, sheenColor: rib.clone().multiplyScalar(.45), envMap: env, envMapIntensity: .7, side: T.DoubleSide });
  // thân: thành hộp rỗng, bo góc
  const rr = (s, h, r) => { s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r); s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h); s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h); return s; };
  const sh = rr(new T.Shape(), HW, .035); sh.holes.push(rr(new T.Path(), HW - .045, .02));
  const wall = new T.ExtrudeGeometry(sh, { depth: BH, bevelEnabled: false, curveSegments: 8 }); wall.rotateX(-Math.PI / 2);
  const wg = uvBox(wall), wp = wg.attributes.position; wg.computeVertexNormals();
  // tối dần ngay dưới mép nắp và sát đất (bóng tiếp xúc) — chia nhỏ bằng shader cho mượt
  const bodyMat = paper.clone(); bodyMat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vYY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvYY = position.y;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vYY;").replace("#include <map_fragment>", `#include <map_fragment>\ndiffuseColor.rgb *= mix(1., .38, smoothstep(${(LY - .2).toFixed(2)}, ${LY.toFixed(2)}, vYY)) * mix(.55, 1., smoothstep(0., .22, vYY));`); };
  const body = new T.Group(); body.add(mesh(wg, bodyMat));
  const ribBody = satin.clone(); ribBody.onBeforeCompile = bodyMat.onBeforeCompile;
  for (let k = 0; k < 4; k++) { const b = mesh(new RoundedBoxGeometry(.36, BH - .01, .026, 3, .012), ribBody), h = new T.Group(); b.position.set(0, BH / 2, HW + .006); h.add(b); h.rotation.y = k * Math.PI / 2; body.add(h); }
  // giấy lụa vàng vò nhẹ trong lòng hộp
  const tis = new T.PlaneGeometry(1.9, 1.9, 15, 15); tis.rotateX(-Math.PI / 2); const tp = tis.attributes.position;
  for (let q = 0; q < tp.count; q++) { const x = tp.getX(q), z = tp.getZ(q), e = Math.max(Math.abs(x), Math.abs(z)) > .93 ? 0 : 1; tp.setXYZ(q, x + e * u(-.045, .045), BH - .2 + u(-.09, .12), z + e * u(-.045, .045)); }
  const tg = tis.toNonIndexed(); tg.computeVertexNormals(); body.add(mesh(tg, new T.MeshStandardMaterial({ color: "#d99a35", emissive: "#a34a08", emissiveIntensity: .5, roughness: .5, side: T.DoubleSide, envMap: env })));
  // nắp + ruy băng + nơ
  const lid = new T.Group(), lg = new RoundedBoxGeometry(LW * 2, LH, LW * 2, 5, .035), n0 = lg.toNonIndexed(); n0.translate(0, LY + LH / 2, 0);
  lid.add(mesh(uvBox(n0), paper));
  for (let k = 0; k < 2; k++) { const b = mesh(new RoundedBoxGeometry(.36, LH + .02, LW * 2 + .03, 4, .02), satin); b.position.y = LY + LH / 2 + (k ? .004 : 0); b.rotation.y = k * Math.PI / 2; lid.add(b); }
  const bw = bow(satin); bw.position.y = LY + LH; lid.add(bw);
  return { body, lid, bow: bow(satin, true), paper: map.image };
}

const cam = new T.PerspectiveCamera(20, 1, .1, 60), YAW = .5, PIT = .36, D = 10.9, CY = 1.1;
cam.position.set(Math.sin(YAW) * Math.cos(PIT) * D, CY + Math.sin(PIT) * D, Math.cos(YAW) * Math.cos(PIT) * D); cam.lookAt(0, CY, 0);
const cam2 = new T.PerspectiveCamera(20, 1, .1, 60); cam2.position.set(0, 6.6, 5.6); cam2.lookAt(0, .02, .2);
function shot(parts, ground, view = cam) {
  const s = new T.Scene(); s.environment = null;
  const key = new T.DirectionalLight("#ffe6c0", 3.1); key.position.set(-2.6, 6, 5); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 7; key.shadow.bias = -.0004; key.shadow.normalBias = .012;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.4, bottom: -3 }); s.add(key);
  const rim = new T.DirectionalLight("#9db8ff", 2.2); rim.position.set(4, 3, -5); s.add(rim); const fill = new T.DirectionalLight("#ffc98a", .55); fill.position.set(5, 1.5, 4); s.add(fill);
  if (ground) { // bóng mềm sát đất
    const c = tex(256, (g, z) => { const q = g.createRadialGradient(z / 2, z / 2, z * .2, z / 2, z / 2, z / 2); q.addColorStop(0, "rgba(2,4,20,.85)"); q.addColorStop(.55, "rgba(2,4,20,.5)"); q.addColorStop(1, "rgba(2,4,20,0)"); g.fillStyle = q; g.fillRect(0, 0, z, z); });
    const m = new T.Mesh(new T.PlaneGeometry(3.7, 3.7), new T.MeshBasicMaterial({ map: c, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(.12, -.002, .05); s.add(m);
  }
  parts.forEach(p => s.add(p)); ren.render(s, view); return ren.domElement.toDataURL("image/png");
}
const out = [], extra = [];
try { for (let i = 0; i < 6; i++) { const g = build(i); out.push(shot([g.body], true)); out.push(shot([g.lid], false)); extra.push(shot([g.bow], false, cam2)); extra.push(g.paper.toDataURL("image/png")); } } catch (e) { out.push("ERR " + e.stack); }
document.body.innerHTML = out.concat(extra).map(d => `<pre>${d}</pre>`).join("");
</script>"""

def main():
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = Path(t); (t / "a.html").write_text(PAGE.replace("__N__", str(CELL * SS)), encoding="utf-8")
        r = subprocess.run([CHROME, "--headless=new", "--no-first-run", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--enable-unsafe-swiftshader", "--enable-logging=stderr",
                            f"--user-data-dir={t/'p'}", "--virtual-time-budget=60000", "--dump-dom", (t / "a.html").as_uri()], capture_output=True, timeout=110)
    dom = r.stdout.decode("utf-8", "replace"); pre = re.findall(r"<pre>(.*?)</pre>", dom, re.S)
    if len(pre) != 24:
        raise SystemExit("Không dựng được: " + "\n".join([p[:600] for p in pre if p.startswith("ERR")] + [l for l in r.stderr.decode("utf-8", "replace").splitlines() if "CONSOLE" in l][:8]))
    im = [Image.open(io.BytesIO(base64.b64decode(p.split(",")[1]))).convert("RGBA") for p in pre]
    papers, bows = im[13::2], [q.resize((CELL, CELL), Image.LANCZOS) for q in im[12::2]]; im = [q.resize((CELL, CELL), Image.LANCZOS) for q in im[:12]]
    strip = Image.new("RGBA", (CELL * 6, CELL))
    for k, q in enumerate(bows): strip.paste(q, (k * CELL, 0))
    strip.save(OUT / "bows.webp", quality=86, method=6)
    for k, q in enumerate(papers): q.convert("RGB").resize((400, 400), Image.LANCZOS).save(OUT / f"paper{k}.webp", quality=80, method=6)
    sheet = Image.new("RGBA", (CELL * 6, CELL * 2))
    for k, q in enumerate(im): sheet.paste(q, (k // 2 * CELL, k % 2 * CELL))
    sheet.save(OUT / "gifts.webp", quality=86, method=6)
    for n, i in (("giftR", 0), ("giftG", 1), ("giftY", 2)):
        a = im[i * 2].copy(); a.alpha_composite(im[i * 2 + 1]); a.resize((160, 160), Image.LANCZOS).save(OUT / f"{n}.webp", quality=84, method=6)
    print("gifts", sheet.size, (OUT / "gifts.webp").stat().st_size // 1024, "KB")

if __name__ == "__main__":
    main()
