/* ==========================================================
   Đêm Noel nhà LightHuman — Team Ma Cà Tưng
   Thư viện: GSAP (ScrollTrigger, SplitText, MotionPath) + Lenis
   ========================================================== */
(() => {
  "use strict";

  /* ----------------------------------------------------------
     1. DỮ LIỆU — sửa tên / lời chúc ở đây
     nick: biệt danh (hiện to), full: tên thật
     nose: vị trí cái mũi đỏ trong ảnh (% ngang, % dọc)
     ---------------------------------------------------------- */
  // Thứ tự = thứ tự ảnh tl-1 … tl-5. lead: true → tuần lộc đầu đàn (đi đầu xe trượt, có huy hiệu)
  const TEAM = [
    { nick: "Trựn", full: "Trượng", role: "Rudolph mũi đỏ soi đường", color: "#ff5a6e", img: "img/team/tl-1.webp", nose: [43.7, 66.2],
      wish: "Mũi em đỏ để soi đường cho cả xe. Chúc mỗi người nhà LightHuman cũng là một ngọn đèn nhỏ: tự sáng, và soi đường cho người bên cạnh." },
    { nick: "Kẹt", full: "Kiệt", role: "Chuyên gia gỡ kẹt", color: "#c39bff", img: "img/team/tl-2.webp", nose: [49.2, 66.0],
      wish: "Chúc mọi người năm mới không kẹt xe, không kẹt deadline, không kẹt tiền. Chỉ được kẹt mãi trong tình thương của nhà LightHuman thôi!" },
    { nick: "Bống", full: "Bảo", role: "Người giữ kho báu", color: "#6fd2ff", img: "img/team/tl-3.webp", nose: [46.7, 70.3],
      wish: "Bảo là báu vật. Mà ở LightHuman, báu vật lớn nhất chính là con người. Chúc mọi người luôn được trân quý, được lắng nghe và được thương." },
    { nick: "Hùm", full: "Hùng", role: "Tuần lộc đầu đàn", lead: true, color: "#ffd27a", img: "img/team/tl-4.webp", nose: [48.8, 70.6],
      wish: "Năm nay làm lead, mình hiểu ra: xe trượt đi xa không nhờ con tuần lộc đầu đàn, mà nhờ cả đàn cùng kéo về một hướng. Cảm ơn Anh, Chị, Em đã luôn chung tay như thế. Chúc nhà LightHuman một mùa Noel thật ấm, và năm 2027 mình lại cùng nhau đi thật xa nhé!" },
    { nick: "Fuc", full: "Phúc", role: "Đại sứ chữ Phúc", color: "#3ee08f", img: "img/team/tl-5.webp", nose: [57.5, 67.4],
      wish: "Tên em là Phúc nên em xin gửi trọn chữ Phúc: chúc cả nhà Noel an lành, năm mới phúc lộc đầy nhà, hạnh phúc đầy tim, may mắn đầy túi như túi quà ông già Noel. Ai gặp em cũng được thêm chút phúc nha!" },
  ];

  // Thứ tự treo trên cây thông: [x, y] trong khung 300×380. Hùm ở trên cùng.
  const ORN_POS = { Trựn: [102, 176], Hùm: [150, 100], Fuc: [198, 176], Bống: [82, 266], Kẹt: [218, 266] };

  // Phiếu quà: bật / tắt và sửa tên món quà ở đây
  const VOUCHER = {
    enabled: true,
    gift: "1 cây kẹo mút + 1 gói snack",
    how: "Bấm “Tải ảnh phiếu” (hoặc chụp màn hình) rồi tìm team Ma Cà Tưng để nhận quà nha!",
    howImage: "Đưa ảnh phiếu này cho team Ma Cà Tưng để nhận quà nha!",
  };

  // i: tên icon Phosphor (xem sprite trong index.html)
  const FORTUNES = [
    { i: "lightbulb-filament", t: "Cả phòng họp đang bí, bạn buột miệng nói một câu, ai cũng “à” lên. Năm 2027 chuyện này sẽ lặp lại hơi nhiều." },
    { i: "coins", t: "Tiền thưởng sẽ về đúng lúc giỏ hàng đang đầy. Còn nó ở lại với bạn được mấy ngày thì ông già Noel không dám đoán." },
    { i: "hourglass", t: "Sẽ có một deadline tự dời đúng lúc bạn định mở miệng xin dời. Nhớ làm mặt tiếc nuối một chút." },
    { i: "users-three", t: "Bạn than “trời ơi nhiều việc quá”, và có ba người kéo ghế qua phụ thật. Chuẩn bị tiền trà sữa đi là vừa." },
    { i: "heart", t: "Personnel Love phiên bản 2027: hôm bạn mệt mà không nói với ai, vẫn có người nhận ra." },
    { i: "handshake", t: "Người khó tính nhất bạn gặp trong năm 2027 sẽ trả lời bạn bằng đúng hai chữ: “Duyệt nha!”" },
    { i: "sun", t: "Sẽ có một sáng thứ Hai bạn dậy trước báo thức mà không thấy bực. Đừng hoảng, đó là hạnh phúc." },
    { i: "clover", t: "Bạn vừa tới là thang máy mở cửa, vừa tan làm là trời tạnh mưa. May mắn năm 2027 của bạn toàn loại xài được liền." },
    { i: "battery-full", t: "Cuộc họp một tiếng sẽ xong trong 15 phút. Bạn dư hẳn 45 phút, và không ai hỏi bạn làm gì với nó." },
    { i: "chat-circle-dots", t: "11 giờ đêm, nhóm công việc nhắn tin. Bạn hít một hơi rồi mở ra: “Mai ai ăn bún bò không?”" },
    { i: "coffee", t: "Sẽ có người “lỡ mua dư một ly”, mà ly dư đó lần nào cũng đúng món bạn thích. Không phải tình cờ đâu." },
    { i: "bug", t: "Máy treo đúng lúc bạn chưa kịp lưu. Mở lên, file còn nguyên. Phép màu Giáng sinh này có hạn dùng tới hết 2027." },
    { i: "calendar-heart", t: "Điềm lành: 1/1/2027 rơi đúng thứ Sáu. Năm gì mà mới ngày đầu đã cho nghỉ, chắc chắn là hợp mệnh bạn." },
    { i: "crown", t: "Sếp nhắn: “Qua gặp chút nha.” Tim bạn rớt một nhịp. Nhưng lần này là chuyện vui." },
    { i: "star", t: "Ông già Noel dò danh sách bé ngoan, tới tên bạn thì ngập ngừng ba giây, rồi… đóng dấu. Hú hồn, qua rồi nha!" },
    { i: "rocket-launch", t: "Việc bạn cứ hẹn “để năm sau” sẽ thành thật trong 2027. Lỡ kẹt giữa đường thì gọi Kẹt, chú tuần lộc chuyên gỡ kẹt." },
    { i: "camera", t: "Ảnh tập thể cuối năm 2027: người nhắm mắt, người quay đi, riêng bạn đẹp xuất sắc. Và đó là tấm được đăng." },
    { i: "smiley", t: "Giữa một cuộc họp rất nghiêm túc, bạn sẽ phải nhịn cười, và thất bại. Người ngồi cạnh cũng vậy." },
    { i: "moon-stars", t: "Năm 2027 sẽ có nhiều đêm bạn đặt lưng xuống là ngủ, không nhớ ra việc nào chưa xong. Quý gần bằng thưởng Tết." },
    { i: "hand-heart", t: "Cuối năm 2027, có người kể về năm của họ và nhắc tên bạn, vì một lần bạn giúp mà chính bạn đã quên." },
  ];

  /* Hình vẽ (SVG) cho hiệu ứng rơi: thay cho emoji */
  const SPRITES = {
    giftR: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="10" y="27" width="44" height="31" rx="4" fill="#d62839"/><rect x="6" y="19" width="52" height="11" rx="3" fill="#ff4d5e"/><rect x="28" y="19" width="8" height="39" fill="#ffd27a"/><path d="M32 19c-5-11-17-10-13-2 2 4 9 3 13 2zm0 0c5-11 17-10 13-2-2 4-9 3-13 2z" fill="#ffd27a"/><rect x="10" y="27" width="44" height="4" fill="#0002"/></svg>`,
    giftG: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="10" y="27" width="44" height="31" rx="4" fill="#1f8a5a"/><rect x="6" y="19" width="52" height="11" rx="3" fill="#2fbf73"/><rect x="28" y="19" width="8" height="39" fill="#fff"/><path d="M32 19c-5-11-17-10-13-2 2 4 9 3 13 2zm0 0c5-11 17-10 13-2-2 4-9 3-13 2z" fill="#fff"/><rect x="10" y="27" width="44" height="4" fill="#0002"/></svg>`,
    giftY: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="10" y="27" width="44" height="31" rx="4" fill="#e9a62a"/><rect x="6" y="19" width="52" height="11" rx="3" fill="#ffc94d"/><rect x="28" y="19" width="8" height="39" fill="#d62839"/><path d="M32 19c-5-11-17-10-13-2 2 4 9 3 13 2zm0 0c5-11 17-10 13-2-2 4-9 3-13 2z" fill="#d62839"/><rect x="10" y="27" width="44" height="4" fill="#0002"/></svg>`,
    lolli: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="30" y="34" width="4.5" height="28" rx="2" fill="#f6efe2"/><circle cx="32" cy="24" r="19" fill="#ff5a8a"/><path d="M32 24a4 4 0 0 1 4 4a8 8 0 0 1-8 8a12 12 0 0 1-12-12A16 16 0 0 1 32 8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" transform="rotate(30 32 24)"/><circle cx="32" cy="24" r="19" fill="none" stroke="#fff6" stroke-width="2"/><path d="M28 36l-7 6 2 3 9-5zM36 36l7 6-2 3-9-5z" fill="#3ee08f"/></svg>`,
    cane: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M26 60V22a10 10 0 0 1 20 0v5" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M26 60V22a10 10 0 0 1 20 0v5" stroke="#e63946" stroke-width="9" fill="none" stroke-dasharray="5 6"/></svg>`,
    star: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 4l8.2 17.6 19.3 2.3-14.2 13.2 3.8 19.1L32 46.6 14.9 56.2l3.8-19.1L4.5 23.9l19.3-2.3z" fill="#ffd27a" stroke="#fff2c4" stroke-width="2" stroke-linejoin="round"/><path d="M32 14l4 9 9 1" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,
    bell: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M14 46c4-4 4-10 4-18a14 14 0 0 1 28 0c0 8 0 14 4 18z" fill="#ffcf5a" stroke="#e0a43a" stroke-width="2"/><circle cx="32" cy="50" r="5" fill="#c98a1c"/><path d="M22 12c-6-6-12-2-8 2l8 2zm20 0c6-6 12-2 8 2l-8 2z" fill="#e63946"/><path d="M24 26c0-4 3-7 6-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,
    heart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 56S6 41 6 22A13 13 0 0 1 32 16a13 13 0 0 1 26 6c0 19-26 34-26 34z" fill="#ff4d6d"/><path d="M16 20a6 6 0 0 1 7-5" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,
    flake: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke="#e8f4ff" stroke-width="4" stroke-linecap="round" fill="none"><path d="M32 6v52M9.5 19l45 26M9.5 45l45-26"/><path d="M26 10l6 6 6-6M26 54l6-6 6 6M11 27l8-2-2-8M53 37l-8 2 2 8M11 37l8 2-2 8M53 27l-8-2 2-8"/></g></svg>`,
    orn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="26" y="6" width="12" height="9" rx="2" fill="#ffd27a"/><circle cx="32" cy="38" r="22" fill="#6fd2ff"/><path d="M12 34q20 10 40 0" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/><circle cx="24" cy="30" r="5" fill="#fff" opacity=".6"/></svg>`,
    ginger: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 4a10 10 0 0 1 9 14l12 4a5 5 0 0 1-2 9l-10-2 2 12 7 11a5 5 0 0 1-8 5l-10-11-10 11a5 5 0 0 1-8-5l7-11 2-12-10 2a5 5 0 0 1-2-9l12-4A10 10 0 0 1 32 4z" fill="#c07a3a"/><circle cx="28" cy="13" r="1.8" fill="#3a2108"/><circle cx="36" cy="13" r="1.8" fill="#3a2108"/><path d="M28 18q4 3 8 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="32" cy="30" r="2.2" fill="#e63946"/><circle cx="32" cy="38" r="2.2" fill="#3ee08f"/></svg>`,
  };
  const GIFT_SET = ["giftR", "giftG", "giftY", "lolli", "cane", "ginger", "star"];
  const RAIN_SET = ["giftR", "giftG", "giftY", "lolli", "cane", "star", "bell", "flake", "orn", "ginger"];
  const LOVE_SET = ["heart", "heart", "star"];

  /* ----------------------------------------------------------
     2. TIỆN ÍCH
     ---------------------------------------------------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const icon = (n, c = "") => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const SPRITE_IMG = {};
  for (const [k, svg] of Object.entries(SPRITES)) { const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); SPRITE_IMG[k] = im; }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(pointer: coarse)").matches;

  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);

  /* ----------------------------------------------------------
     3. ÂM THANH (Web Audio, tự tổng hợp — không cần file nhạc)
     ---------------------------------------------------------- */
  const Sound = (() => {
    let ctx, master, music, sfx, noiseBuf, timer, playing = false, idx = 0, loopStart = 0;
    const BEAT = 60 / 150;
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    // Jingle Bells (giai điệu dân gian, đã hết bản quyền)
    const A = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4]];
    const MEL = [...A, [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2],
      ...A, [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]];
    const CH = { C: [48, [60,64,67]], F: [41, [60,65,69]], D: [50, [62,66,69]], G: [43, [62,67,71]] };
    const BARS = "CCCCFCDGCCCCFCGC".split("");
    const EVENTS = (() => {
      const ev = []; let b = 0;
      MEL.forEach(([m, d]) => { ev.push({ b, m, d: Math.max(.6, d * BEAT * 1.6), v: .2, k: "box" }); b += d; });
      BARS.forEach((c, i) => {
        const [root, tri] = CH[c], s = i * 4;
        ev.push({ b: s, m: root, d: 1.4, v: .22, k: "bass" }, { b: s + 2, m: root + 7, d: 1.2, v: .16, k: "bass" });
        [1, 3].forEach((o) => tri.forEach((m) => ev.push({ b: s + o, m, d: .5, v: .045, k: "box" })));
        [1, 3].forEach((o) => ev.push({ b: s + o, k: "jingle", v: .05 }));
      });
      return ev.sort((a, b) => a.b - b.b);
    })();
    const LOOP = 64;

    function init() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
      music = ctx.createGain(); music.gain.value = 0; music.connect(master);
      sfx = ctx.createGain(); sfx.gain.value = .85; sfx.connect(master);
      // tiếng vang nhẹ
      const delay = ctx.createDelay(); delay.delayTime.value = .27;
      const fb = ctx.createGain(); fb.gain.value = .28;
      const wet = ctx.createGain(); wet.gain.value = .22;
      music.connect(delay); sfx.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return true;
    }
    const resume = () => { if (ctx && ctx.state !== "running") ctx.resume(); };
    const now = () => ctx.currentTime;

    function env(g, t, peak, a, dur) {
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    }
    function tone(freq, t, dur, vol, type = "sine", dest = sfx, attack = .006) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq; o.connect(g); g.connect(dest);
      env(g, t, vol, attack, dur); o.start(t); o.stop(t + dur + .05);
      return o;
    }
    function box(m, t, dur = 1.2, vol = .2, dest = sfx) {
      tone(hz(m), t, dur, vol, "sine", dest);
      tone(hz(m) * 2, t, dur * .5, vol * .22, "triangle", dest);
      tone(hz(m) * 3.01, t, dur * .25, vol * .08, "sine", dest);
    }
    function bass(m, t, dur, vol) { tone(hz(m), t, dur, vol, "triangle", music, .01); }
    function noise(t, dur, vol, type, f, q = 1, dest = sfx) {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      s.connect(fl); fl.connect(g); g.connect(dest); env(g, t, vol, .004, dur);
      s.start(t, Math.random() * .5); s.stop(t + dur + .05);
      return fl;
    }
    function jingle(t, vol = .06, dest = sfx) {
      noise(t, .14, vol, "highpass", 7000, .7, dest);
      [2637, 3136, 3520].forEach((f, i) => tone(f * rand(.98, 1.02), t + i * .012, .18, vol * .35, "sine", dest));
    }

    // nhạc nền
    function schedule() {
      while (true) {
        const e = EVENTS[idx], t = loopStart + e.b * BEAT;
        if (t > ctx.currentTime + .35) break;
        if (t >= ctx.currentTime - .02) {
          if (e.k === "box") box(e.m, t, e.d, e.v, music);
          else if (e.k === "bass") bass(e.m, t, e.d, e.v);
          else jingle(t, e.v, music);
        }
        idx++;
        if (idx >= EVENTS.length) { idx = 0; loopStart += LOOP * BEAT; }
      }
    }
    function musicOn() {
      if (!init()) return; resume();
      if (playing) return;
      playing = true; idx = 0; loopStart = ctx.currentTime + .15;
      music.gain.cancelScheduledValues(now()); music.gain.setTargetAtTime(.55, now(), .3);
      timer = setInterval(schedule, 60); schedule();
    }
    function musicOff() {
      if (!ctx || !playing) return;
      playing = false; music.gain.cancelScheduledValues(now()); music.gain.setTargetAtTime(0, now(), .15);
      clearInterval(timer);
    }

    return {
      init, resume, musicOn, musicOff,
      get playing() { return playing; },
      suspend() { if (ctx) ctx.suspend(); },
      bell(base = 196) {
        if (!init()) return; resume(); const t = now();
        [[.5, .5, 4.2], [1, 1, 3.4], [1.19, .45, 2.4], [1.56, .3, 2], [2, .45, 1.8], [2.51, .22, 1.3], [2.66, .18, 1.1], [3.01, .14, .9], [4.1, .08, .6]]
          .forEach(([r, a, d]) => tone(base * r, t, d, a * .28, "sine", sfx, .003));
        noise(t, .05, .15, "bandpass", 3000, 2);
      },
      whoosh() {
        if (!init()) return; const t = now();
        const f = noise(t, 1.8, .16, "bandpass", 300, .8);
        f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3000, t + 1.6);
      },
      chime(i = 0) { if (!init()) return; resume(); const t = now(); const sc = [72, 74, 76, 79, 81, 84, 86, 88]; box(sc[i % sc.length], t, 1.4, .25); box(sc[i % sc.length] + 12, t + .07, 1, .1); },
      arp() { if (!init()) return; const t = now(); [72, 76, 79, 84, 88, 91].forEach((m, i) => box(m, t + i * .09, 1.6, .2)); jingle(t, .08); jingle(t + .3, .06); },
      sparkle() { if (!init()) return; const t = now(); [84, 88, 91, 96].forEach((m, i) => box(m, t + i * .05, .6, .08)); },
      pop() {
        if (!init()) return; resume(); const t = now();
        const o = tone(520, t, .22, .3, "sine"); o.frequency.exponentialRampToValueAtTime(110, t + .2);
        noise(t, .08, .2, "lowpass", 1800);
      },
      honk() {
        if (!init()) return; resume(); const t = now();
        [0, .16].forEach((d) => {
          const o = tone(560, t + d, .13, .09, "square"); o.frequency.setValueAtTime(560, t + d); o.frequency.linearRampToValueAtTime(820, t + d + .05);
          tone(280, t + d, .13, .06, "triangle");
        });
      },
      hoho() {
        if (!init()) return; resume(); const t = now();
        [0, .26, .52].forEach((d, i) => {
          const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
          o.type = "sawtooth"; o.frequency.value = [150, 140, 125][i];
          fl.type = "bandpass"; fl.frequency.value = 520; fl.Q.value = 4;
          o.connect(fl); fl.connect(g); g.connect(sfx); env(g, t + d, .32, .02, .22); o.start(t + d); o.stop(t + d + .3);
        });
        for (let i = 0; i < 8; i++) jingle(t + i * .09, .07);
      },
      boom() {
        if (!init()) return; const t = now();
        noise(t, .7, .35, "lowpass", 400); const o = tone(90, t, .5, .25, "sine"); o.frequency.exponentialRampToValueAtTime(40, t + .4);
        for (let i = 0; i < 6; i++) noise(t + .25 + Math.random() * .5, .05, .05, "highpass", 5000);
      },
    };
  })();

  /* ----------------------------------------------------------
     4. LENIS — cuộn mượt
     ---------------------------------------------------------- */
  let lenis = null;
  if (!reduceMotion && typeof Lenis !== "undefined") {
    lenis = new Lenis({ lerp: .085, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* ----------------------------------------------------------
     5. TUYẾT (canvas phía sau) + SAO
     ---------------------------------------------------------- */
  const pointer = { x: -999, y: -999 };
  addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  addEventListener("pointerleave", () => { pointer.x = pointer.y = -999; });

  // Hình hạt tuyết vẽ sẵn một lần ra canvas nhỏ, mỗi khung hình chỉ việc dán lại (nhẹ máy)
  const SnowArt = (() => {
    const make = (size, draw) => {
      const cv = document.createElement("canvas"); cv.width = cv.height = size;
      const c = cv.getContext("2d"); c.translate(size / 2, size / 2); draw(c, size / 2); return cv;
    };
    // thu nhỏ đẹp sẵn về đúng cỡ hiển thị, để lúc tuyết rơi không phải thu nhỏ lại từng khung hình
    const px = Math.min(devicePixelRatio || 1, 2);
    const shrink = (src, size) => make(Math.round(size * px), (c, R) => { c.imageSmoothingQuality = "high"; c.drawImage(src, -R, -R, R * 2, R * 2); });
    const blob = (c, x, y, r, a) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.45, `rgba(246,250,255,${a * .6})`); g.addColorStop(1, "rgba(226,238,255,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    };
    // bông xốp: vài cụm mờ chồng lên nhau nên méo nhẹ, không tròn vo
    const puffs = Array.from({ length: 6 }, () => make(64, (c, R) => {
      blob(c, 0, 0, R * .85, .9);
      for (let i = 0; i < 6; i++) { const a = rand(0, 6.283), d = rand(.1, .32) * R; blob(c, Math.cos(a) * d, Math.sin(a) * d, rand(.4, .65) * R, .5); }
    })).map((cv) => shrink(cv, 12));
    // hạt sát ống kính: nhòe, ngoài vùng nét
    const bokeh = make(128, (c, R) => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, "rgba(255,255,255,.8)"); g.addColorStop(.5, "rgba(240,246,255,.55)"); g.addColorStop(1, "rgba(220,234,255,0)");
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.fill();
    });
    // tinh thể 6 cánh. hex: bản lục giác ở giữa, arms: [vị trí trên cánh, độ dài nhánh]
    const SHAPES = [
      { hex: .14, arms: [[.36, .26], [.56, .32], [.76, .18]] },
      { hex: .1, arms: [[.26, .16], [.41, .26], [.56, .27], [.71, .19], [.85, .1]] },
      { hex: .34, arms: [[.58, .24], [.79, .15]] },
      { hex: .2, arms: [[.64, .3]] },
      { hex: .26, arms: [[.48, .34], [.76, .17]] },
    ];
    const crystals = SHAPES.map(({ hex, arms }) => make(96, (c, R) => {
      const L = R * .86;
      blob(c, 0, 0, R, .22);
      c.lineCap = c.lineJoin = "round";
      const trace = () => {
        for (let i = 0; i < 6; i++) {
          c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L); c.lineWidth = 4.2; c.stroke();
          c.beginPath();
          for (const [t, l] of arms) for (const d of [-1, 1]) { c.moveTo(0, -L * t); c.lineTo(d * L * l * .866, -L * (t + l * .5)); }
          c.lineWidth = 3; c.stroke();
          c.rotate(Math.PI / 3);
        }
      };
      c.shadowColor = "rgba(170,208,255,.9)"; c.shadowBlur = 7; c.strokeStyle = "#dbe9ff"; trace();
      c.shadowBlur = 0; c.strokeStyle = "rgba(255,255,255,.92)"; trace();
      c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.sin(i * Math.PI / 3) * L * hex, -Math.cos(i * Math.PI / 3) * L * hex); c.closePath();
      c.fillStyle = "rgba(214,231,255,.55)"; c.fill(); c.lineWidth = 2.6; c.stroke();
    })).map((cv) => shrink(cv, 28));
    return { puffs, bokeh, crystals };
  })();

  const Snow = (() => {
    const cv = $("#snow"), c = cv.getContext("2d");
    let W = 0, H = 0, dpr, flakes = [], stars = [], boost = 0, lastY = scrollY;
    // z: độ gần. Càng gần càng to, rơi càng nhanh, bị gió đẩy và trôi theo cuộn trang càng nhiều
    const LAYERS = [
      { share: .56, kind: "puff", z: [.15, .4], size: [3, 6], vy: [.3, .6], a: [.35, .7] },
      { share: .27, kind: "puff", z: [.45, .75], size: [7, 12], vy: [.65, 1.05], a: [.65, .95] },
      { share: .13, kind: "crystal", z: [.75, 1], size: [14, 28], vy: [.75, 1.25], a: [.75, 1] },
      { share: .04, kind: "bokeh", z: [1.4, 1.9], size: [26, 54], vy: [1.8, 2.6], a: [.1, .2] },
    ];
    function mk(L) {
      const q = Math.random(), at = ([a, b]) => a + (b - a) * q; // hạt to thì cũng rơi nhanh hơn
      return {
        kind: L.kind, img: L.kind === "puff" ? pick(SnowArt.puffs) : L.kind === "crystal" ? pick(SnowArt.crystals) : SnowArt.bokeh,
        x: rand(0, W), y: rand(0, H), z: at(L.z), s: at(L.size), vy: at(L.vy), a: rand(...L.a), vx: 0,
        p: rand(0, 6.283), w: rand(.5, 1.3), sway: rand(.15, .5), rot: rand(0, 6.283), vr: rand(-.012, .012), tw: rand(.35, .9),
      };
    }
    function resize() {
      const oW = W, oH = H;
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round(clamp(W / 14, 40, 110)) }, () => ({ x: rand(0, W), y: rand(0, H * .7), r: rand(.4, 1.3), p: rand(0, 6.28), s: rand(.5, 2) }));
      // điện thoại ẩn/hiện thanh địa chỉ cũng gọi resize: giữ nguyên tuyết đang rơi, đừng rải lại
      if (oW === W && Math.abs(oH - H) < 160) return;
      const n = Math.round(clamp(W * H / (reduceMotion ? 16000 : 5000), reduceMotion ? 40 : 80, 280));
      flakes = LAYERS.flatMap((L) => Array.from({ length: Math.max(2, Math.round(n * L.share)) }, () => mk(L))).sort((a, b) => a.z - b.z);
    }
    function step(t, k) {
      c.clearRect(0, 0, W, H);
      for (const s of stars) {
        c.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * s.s + s.p));
        c.fillStyle = "#fff8e0"; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.283); c.fill();
      }
      boost *= Math.pow(.985, k);
      const speed = 1 + boost * 2.4;
      const wind = Math.sin(t * .13) * .45 + Math.sin(t * .37 + 1.7) * .25 + Math.sin(t * .9) * .08; // gió đổi hướng từ từ, không đều
      const scrolled = clamp(scrollY - lastY, -90, 90); lastY = scrollY;
      for (const f of flakes) {
        const dx = f.x - pointer.x, dy = f.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < 9000) { const d = Math.sqrt(d2) || 1, push = (1 - d / 95) * 1.6 * k; f.vx += dx / d * push; f.y += dy / d * push * .6; }
        f.vx *= Math.pow(.94, k);
        const flutter = Math.sin(t * f.w + f.p);
        f.x += (flutter * f.sway + wind * f.z + f.vx) * k;
        f.y += f.vy * speed * (1 - Math.abs(flutter) * .18) * k - scrolled * f.z * .2;
        if (f.y > H + f.s) { f.y = -f.s - rand(0, 30); f.x = rand(0, W); f.vx = 0; }
        else if (f.y < -f.s - 40) { f.y = H + f.s * .9; f.x = rand(0, W); f.vx = 0; }
        if (f.x < -f.s) f.x = W + f.s; else if (f.x > W + f.s) f.x = -f.s;
        if (f.kind === "crystal") {
          // lật nghiêng khi rơi như chiếc lá, lúc xoay thẳng mặt thì bắt sáng
          const face = Math.abs(Math.cos(t * f.tw + f.p));
          f.rot += f.vr * k;
          c.globalAlpha = f.a * (.55 + .45 * face);
          c.save(); c.translate(f.x, f.y); c.rotate(flutter * .35); c.scale(1, .4 + .6 * face); c.rotate(f.rot);
          c.drawImage(f.img, -f.s / 2, -f.s / 2, f.s, f.s); c.restore();
        } else { c.globalAlpha = f.a; c.drawImage(f.img, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s); }
      }
      c.globalAlpha = 1;
    }
    resize();
    return { resize, step, bump(v = 1) { boost = Math.min(boost + v, 2.2); } };
  })();

  /* ----------------------------------------------------------
     6. FX (canvas phía trước): lấp lánh, quà rơi, confetti
     ---------------------------------------------------------- */
  const FX = (() => {
    const cv = $("#fx"), c = cv.getContext("2d");
    let W, H, dpr, parts = [];
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function add(p) {
      if (parts.length > 900) parts.shift();
      parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: .985, life: 1, decay: .012, size: 3, color: "#fff", type: "dot", rot: 0, vr: 0 }, p));
    }
    function star(x, y, r, rot) {
      c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
      for (let i = 0; i < 4; i++) { c.lineTo(0, -r); c.rotate(Math.PI / 4); c.lineTo(0, -r * .28); c.rotate(Math.PI / 4); }
      c.closePath(); c.fill(); c.restore();
    }
    function step(k) {
      c.clearRect(0, 0, W, H);
      if (!parts.length) return;
      c.lineCap = "round";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vx *= Math.pow(p.drag, k); p.vy = p.vy * Math.pow(p.drag, k) + p.g * k;
        p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k; p.life -= p.decay * k;
        if (p.life <= 0 || p.y > H + 60) { parts.splice(i, 1); continue; }
        const a = clamp(p.life, 0, 1);
        c.globalAlpha = a;
        c.fillStyle = c.strokeStyle = p.color;
        if (p.type === "dot") {
          c.beginPath(); c.arc(p.x, p.y, p.size, 0, 6.283); c.fill();
          c.globalAlpha = a * .25; c.beginPath(); c.arc(p.x, p.y, p.size * 3, 0, 6.283); c.fill();
        } else if (p.type === "star") { star(p.x, p.y, p.size * (0.6 + a * .4), p.rot); }
        else if (p.type === "snow") { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size); c.restore(); }
        else if (p.type === "confetti") {
          c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.rot * 2)); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore();
        } else if (p.type === "sprite") {
          const img = SPRITE_IMG[p.e];
          if (img && img.complete) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size); c.restore(); }
        }
      }
      c.globalAlpha = 1;
    }
    const COLORS = ["#ffd27a", "#ff5a6e", "#3ee08f", "#6fd2ff", "#ffffff", "#c39bff"];
    resize();
    return {
      resize, step, add, COLORS,
      sparkle(x, y, n = 14, cols = ["#fff", "#ffd27a", "#fff2c4"]) {
        for (let i = 0; i < n; i++) {
          const a = rand(0, 6.283), s = rand(1, 4.5);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .03, decay: rand(.015, .03), size: rand(3, 7), type: Math.random() < .6 ? "star" : "dot", color: pick(cols), rot: rand(0, 3), vr: rand(-.1, .1), drag: .95 });
        }
      },
      snowBurst(x, y, n = 10) {
        for (let i = 0; i < n; i++) {
          const a = rand(0, 6.283), s = rand(1, 3.5), crystal = Math.random() < .55;
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, g: .04, decay: rand(.012, .022), size: crystal ? rand(14, 24) : rand(8, 15), type: "snow", img: pick(crystal ? SnowArt.crystals : SnowArt.puffs), rot: rand(0, 3), vr: rand(-.05, .05), drag: .96 });
        }
      },
      confetti(x, y, n = 60, power = 9) {
        for (let i = 0; i < n; i++) {
          const a = rand(-Math.PI * .95, -Math.PI * .05), s = rand(power * .35, power);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .18, drag: .975, decay: rand(.006, .012), size: rand(7, 12), type: "confetti", color: pick(COLORS), rot: rand(0, 6), vr: rand(-.3, .3) });
        }
      },
      pop(x, y, list, n = 10, spread = 4) {
        for (let i = 0; i < n; i++) add({ x: x + rand(-20, 20), y, vx: rand(-spread, spread), vy: rand(-7, -2.5), g: .2, drag: .99, decay: .006, size: rand(26, 42), type: "sprite", e: pick(list), rot: rand(-.5, .5), vr: rand(-.06, .06) });
      },
      rain(list = RAIN_SET, n = 50) {
        for (let i = 0; i < n; i++) add({ x: rand(0, W), y: rand(-H * .6, -20), vx: rand(-.6, .6), vy: rand(2, 5), g: .05, drag: .995, decay: .0025, size: rand(28, 48), type: "sprite", e: pick(list), rot: rand(-.5, .5), vr: rand(-.04, .04) });
      },
    };
  })();

  /* ----------------------------------------------------------
     7. VÒNG LẶP CHUNG
     ---------------------------------------------------------- */
  const tickers = [];
  gsap.ticker.add((time, dt) => {
    const k = clamp(dt / 16.67, 0, 3);
    Snow.step(time, k);
    FX.step(k);
    for (const fn of tickers) fn(time, k);
  });
  let resizeT;
  addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => { Snow.resize(); FX.resize(); Finale.resize(); }, 150); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) Sound.suspend(); else if (Sound.playing) Sound.resume();
  });

  /* ----------------------------------------------------------
     8. DỰNG HTML CHO CÁC THÀNH VIÊN
     ---------------------------------------------------------- */
  const DEER_SVG = `
    <svg viewBox="0 0 112 80" aria-hidden="true">
      <g class="leg leg--b"><path d="M30 46 L28 70" stroke="#5e3514" stroke-width="6" stroke-linecap="round"/><circle cx="28" cy="72" r="3.6" fill="#2a160a"/></g>
      <g class="leg"><path d="M66 46 L68 70" stroke="#5e3514" stroke-width="6" stroke-linecap="round"/><circle cx="68" cy="72" r="3.6" fill="#2a160a"/></g>
      <path d="M14 34 Q6 28 9 21 Q16 26 21 32 Z" fill="#f4e4cf"/>
      <ellipse cx="44" cy="40" rx="33" ry="15" fill="#9a6233"/>
      <ellipse cx="46" cy="47" rx="21" ry="6" fill="#c99360"/>
      <path d="M66 38 Q76 26 78 12" stroke="#9a6233" stroke-width="15" stroke-linecap="round" fill="none"/>
      <path d="M64 30 Q73 40 84 31" stroke="#e63946" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="74" cy="38" r="4" fill="#ffd27a"/>
      <g class="leg"><path d="M36 48 L33 72" stroke="#8a5428" stroke-width="6.5" stroke-linecap="round"/><circle cx="33" cy="74" r="3.8" fill="#2a160a"/></g>
      <g class="leg leg--b"><path d="M60 48 L62 72" stroke="#8a5428" stroke-width="6.5" stroke-linecap="round"/><circle cx="62" cy="74" r="3.8" fill="#2a160a"/></g>
    </svg>`;

  // Xe trượt: tuần lộc #1 dẫn đầu (bên phải ngoài cùng)
  // tuần lộc đầu đàn đứng ngoài cùng bên phải (đi đầu), các bạn còn lại theo sau
  const sleighOrder = TEAM.map((m, i) => ({ m, i })).sort((a, b) => (b.m.lead ? 1 : 0) - (a.m.lead ? 1 : 0));
  $("#deers").innerHTML = sleighOrder.reverse().map(({ m, i }) => `
    <span class="deer" style="--i:${i}">
      ${DEER_SVG}
      <span class="deer__head"><img src="${m.img}" alt="" decoding="async" /><i class="nose-glow" style="left:${m.nose[0]}%;top:${m.nose[1]}%"></i></span>
    </span>`).join("");

  // Thẻ điểm danh
  $("#rail").innerHTML = TEAM.map((m, i) => `
    <article class="card${m.lead ? " card--lead" : ""}" style="--c:${m.color}" data-i="${i}">
      <span class="card__no">0${i + 1} / 0${TEAM.length}</span>
      ${m.lead ? `<span class="card__badge">${icon("crown")} Lead team</span>` : ""}
      <div class="card__face">
        <img src="${m.img}" alt="${m.full} (${m.nick}) đội mũ Noel, gắn sừng và mũi đỏ tuần lộc" decoding="async" />
        <button class="nose" type="button" style="left:${m.nose[0]}%;top:${m.nose[1]}%" aria-label="Bấm vào mũi của ${m.nick}"></button>
      </div>
      <h3 class="card__name">${m.nick}<small>${m.full}</small></h3>
      <p class="card__role">${m.role}</p>
      <p class="card__wish">“${m.wish}”</p>
    </article>`).join("");
  $("#dots").innerHTML = TEAM.map(() => "<i></i>").join("");

  // Quả châu
  $("#orns").innerHTML = TEAM.map((m, i) => {
    const [x, y] = ORN_POS[m.nick] || [150, 200];
    return `
    <button class="orn" type="button" style="--c:${m.color};--i:${i};left:${x / 3}%;top:${y / 3.8}%" aria-label="Thắp quả châu của ${m.nick}">
      <span class="orn__ball"><img src="${m.img}" alt="" decoding="async" /></span>
      <span class="orn__name">${m.nick}</span>
    </button>`;
  }).join("");

  // Mặt cả team ở thư & màn kết
  $("#paperFaces").innerHTML = TEAM.map((m, i) => `<img src="${m.img}" alt="" style="--i:${i}" decoding="async" />`).join("");
  $("#finaleFaces").innerHTML = TEAM.map((m, i) => `<figure style="--i:${i};--c:${m.color}"><img src="${m.img}" alt="" decoding="async" /><figcaption>${m.nick}</figcaption></figure>`).join("");

  // Đèn trên dây kim tuyến của cây thông
  (() => {
    const g = $("#bulbs"), NS = "http://www.w3.org/2000/svg";
    let n = 0;
    $$(".garland").forEach((p, gi) => {
      const [x0, y0, cx, cy, x1, y1] = p.getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number);
      const count = [7, 9, 11][gi];
      for (let i = 0; i < count; i++) {
        const t = (i + .5) / count, u = 1 - t;
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", (u * u * x0 + 2 * u * t * cx + t * t * x1).toFixed(1));
        c.setAttribute("cy", (u * u * y0 + 2 * u * t * cy + t * t * y1 + 3).toFixed(1));
        c.setAttribute("r", "3.6"); c.setAttribute("class", "bulb"); c.style.setProperty("--i", n++);
        g.appendChild(c);
      }
    });
  })();

  /* ----------------------------------------------------------
     9. MÀN 0 — NHÀ THỜ: kéo chuông, mở cửa
     ---------------------------------------------------------- */
  const intro = $("#intro"), church = $("#church"), rope = $("#rope"), ropePath = $("#ropePath"), bellEl = $("#bell");
  const ropeState = { pull: 0 };
  let rings = 0, opened = false;

  gsap.set(bellEl, { svgOrigin: "160 104" });
  function renderRope() {
    const scale = 320 / church.offsetWidth;
    const p = ropeState.pull;
    ropePath.setAttribute("d", `M172 128 Q200 ${128 + p * scale * .15} 214 150 L214 ${246 + p * scale}`);
    gsap.set(rope, { y: p });
  }
  function springBack() { gsap.to(ropeState, { pull: 0, duration: 1, ease: "elastic.out(1, .3)", onUpdate: renderRope }); }

  function ring() {
    if (opened) return;
    rings++;
    Sound.bell([196, 174.6, 146.8][rings - 1] || 196);
    gsap.timeline()
      .to(bellEl, { rotation: 30, duration: .16, ease: "power2.out" })
      .to(bellEl, { rotation: -24, duration: .34, ease: "sine.inOut" })
      .to(bellEl, { rotation: 15, duration: .34, ease: "sine.inOut" })
      .to(bellEl, { rotation: -7, duration: .32, ease: "sine.inOut" })
      .to(bellEl, { rotation: 0, duration: .4, ease: "sine.out" });
    // sóng âm lan ra
    const waves = $("#waves");
    for (let i = 0; i < 3; i++) {
      const w = document.createElement("i"); waves.appendChild(w);
      gsap.fromTo(w, { scale: .3, opacity: 1 }, { scale: 3.6 + i, opacity: 0, duration: 1.6, delay: i * .18, ease: "power2.out", onComplete: () => w.remove() });
    }
    const r = $("#bellHit").getBoundingClientRect();
    FX.sparkle(r.left + r.width / 2, r.top + r.height / 2, 22);
    FX.snowBurst(r.left + r.width / 2, r.top + r.height / 2, 14);
    Snow.bump(.8);
    gsap.fromTo(church, { x: -3 }, { x: 0, duration: .5, ease: "elastic.out(1.2, .2)" });

    const dots = $$("#introCount i");
    dots[rings - 1]?.classList.add("on");
    gsap.fromTo(dots[rings - 1], { scale: 1.8 }, { scale: 1.15, duration: .6, ease: "back.out(3)" });
    const hint = $("#introHint");
    const msgs = ["Boong! 🔔 Thêm <b>2 lần</b> nữa nào!", "Boong boong! 🔔 <b>Một lần</b> cuối thôi…", "Cửa nhà thờ đang mở… ✨"];
    gsap.to(hint, { opacity: 0, y: -6, duration: .15, onComplete: () => { hint.innerHTML = msgs[rings - 1] || msgs[2]; gsap.to(hint, { opacity: 1, y: 0, duration: .3 }); } });
    if (rings >= 3) setTimeout(openDoors, 700);
  }

  function pullTap() {
    if (opened) return;
    gsap.to(ropeState, { pull: 46, duration: .16, ease: "power2.in", onUpdate: renderRope, onComplete: () => { ring(); springBack(); } });
  }

  // kéo dây bằng chuột / ngón tay
  let drag = null;
  rope.addEventListener("pointerdown", (e) => {
    if (opened) return;
    Sound.init(); Sound.resume();
    drag = { y: e.clientY, moved: false, rung: false };
    rope.setPointerCapture(e.pointerId);
    gsap.killTweensOf(ropeState);
  });
  rope.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (Math.abs(dy) > 5) drag.moved = true;
    ropeState.pull = clamp(dy, 0, 80) * (dy > 60 ? .9 : 1);
    renderRope();
    if (!drag.rung && ropeState.pull > 42) { drag.rung = true; ring(); }
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) pullTap(); else springBack();
  };
  rope.addEventListener("pointerup", endDrag);
  rope.addEventListener("pointercancel", endDrag);
  rope.addEventListener("click", (e) => { if (e.detail === 0) pullTap(); }); // bàn phím
  $("#bellHit").addEventListener("click", () => { Sound.init(); pullTap(); });

  // vào màn: logo, chữ, nhà thờ hiện dần
  gsap.timeline({ delay: .2 })
    .from(".intro__logo", { y: -30, opacity: 0, duration: .9, ease: "power3.out" })
    .from(".intro .kicker", { y: 14, opacity: 0, duration: .6 }, "-=.5")
    .from(".intro__title", { y: 20, opacity: 0, duration: .8, ease: "power3.out" }, "-=.4")
    .from(church, { y: 60, opacity: 0, scale: .92, duration: 1.1, ease: "power3.out" }, "-=.5")
    .from([".intro__hint", ".intro__count", ".intro__note"], { y: 14, opacity: 0, duration: .6, stagger: .1 }, "-=.5")
    .fromTo(rope, { rotation: 0 }, { keyframes: [{ rotation: 10 }, { rotation: -8 }, { rotation: 4 }, { rotation: 0 }], duration: 1.4, transformOrigin: "50% -200%" }, "-=.2");

  function openDoors() {
    opened = true;
    intro.classList.add("rung-3");
    Sound.whoosh(); setTimeout(() => Sound.arp(), 500);
    const dr = $("#doors").getBoundingClientRect(), st = $("#introStage").getBoundingClientRect();
    const ox = dr.left + dr.width / 2 - st.left, oy = dr.top + dr.height * .6 - st.top;
    gsap.timeline()
      .to(".door--l", { rotationY: -108, duration: 1.5, ease: "power2.inOut" }, 0)
      .to(".door--r", { rotationY: 108, duration: 1.5, ease: "power2.inOut" }, 0)
      .to(".doors__light", { opacity: 1, duration: .6 }, .2)
      .add(() => { FX.sparkle(dr.left + dr.width / 2, dr.top + dr.height / 2, 40, ["#fff", "#ffd27a", "#ffe9a8"]); Snow.bump(1.5); }, .6)
      .to(["#introStage .intro__head", ".intro__hint", ".intro__count", ".intro__note"], { opacity: 0, y: -20, duration: .6, stagger: .05 }, 1.1)
      .to("#introStage", { scale: 11, duration: 1.7, ease: "power3.in", transformOrigin: `${ox}px ${oy}px` }, 1.3)
      .to(".intro__flash", { opacity: 1, duration: .8, ease: "power2.in" }, 2.15)
      .add(enterMain, 2.9)
      .to(intro, { autoAlpha: 0, duration: 1.1, ease: "power1.out" }, 2.95)
      .add(() => intro.remove());
  }

  /* ----------------------------------------------------------
     10. VÀO TRANG CHÍNH
     ---------------------------------------------------------- */
  const musicBtn = $("#music");
  function setMusic(on) {
    if (on) Sound.musicOn(); else Sound.musicOff();
    musicBtn.setAttribute("aria-pressed", String(on));
  }
  musicBtn.addEventListener("click", () => setMusic(!Sound.playing));

  let heroSplit;
  function enterMain() {
    document.body.classList.remove("is-locked");
    lenis?.start();
    ScrollTrigger.refresh();
    setMusic(true);
    musicBtn.hidden = false;
    gsap.from(musicBtn, { scale: 0, duration: .6, ease: "back.out(2)", delay: 1 });

    const chars = heroSplit ? heroSplit.chars : ".hero__title";
    gsap.timeline({ delay: .35 })
      .from(".hero__logo", { scale: .6, opacity: 0, duration: 1.2, ease: "expo.out" })
      .from(".hero .kicker", { y: 16, opacity: 0, duration: .6 }, "-=.9")
      .from(chars, { y: 70, opacity: 0, rotationX: -80, transformOrigin: "50% 100%", duration: .9, stagger: .035, ease: "back.out(1.8)" }, "-=.7")
      .from(".hero__lead", { y: 20, opacity: 0, duration: .8 }, "-=.5")
      .from(".scroll-cue", { y: 10, opacity: 0, duration: .6 }, "-=.3")
      .from(".hero__moon", { scale: .3, opacity: 0, duration: 1.6, ease: "expo.out" }, 0)
      .from(".town", { yPercent: 40, opacity: 0, duration: 1.4, ease: "power3.out" }, 0);
  }

  /* ----------------------------------------------------------
     11. CUỘN KỂ CHUYỆN (GSAP ScrollTrigger)
     ---------------------------------------------------------- */
  // thanh tiến độ
  gsap.to("#progressFill", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });

  // hero: mặt trăng và phố trôi chậm (parallax)
  gsap.to(".hero__moon", { y: 140, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__inner", { y: -80, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // --- MÀN 2: chuyến bay ---
  const train = $("#train");
  gsap.set(train, { x: -3000, y: 0 });
  function trainPath() {
    const W = innerWidth, H = innerHeight, tw = train.offsetWidth, th = train.offsetHeight;
    return [
      { x: -tw - 60, y: H * .8 - th / 2 },
      { x: W * .5 - tw / 2, y: H * .5 - th / 2 },
      { x: W + 80, y: H * .12 - th / 2 },
    ];
  }
  const flightTl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: "#flightTrack", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
  });
  flightTl
    .fromTo(".flight__moon", { scale: .55, y: 120 }, { scale: 1.08, y: -30, duration: 1 }, 0)
    .to(".cloud--1", { x: -220, duration: 1 }, 0)
    .to(".cloud--2", { x: -380, duration: 1 }, 0)
    .to(".cloud--3", { x: 160, duration: 1 }, 0)
    .to(train, { motionPath: () => ({ path: trainPath(), curviness: 1.1, autoRotate: true, fromCurrent: false }), duration: .56, ease: "power1.inOut" }, .34);
  $$("#flightCaps .cap").forEach((cap, i, all) => {
    const a = +cap.dataset.a, b = +cap.dataset.b;
    flightTl.fromTo(cap, { autoAlpha: 0, y: 30, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: .05, ease: "power2.out" }, Math.max(0, a));
    if (i < all.length - 1) flightTl.to(cap, { autoAlpha: 0, y: -30, filter: "blur(6px)", duration: .05, ease: "power2.in" }, b - .05);
  });
  flightTl.fromTo(".flight__tip", { autoAlpha: 0 }, { autoAlpha: 1, duration: .04 }, .4).to(".flight__tip", { autoAlpha: 0, duration: .04 }, .88);
  flightTl.set({}, {}, 1);

  // vệt sáng sau xe trượt
  let lastTrainX = null, flightVisible = false;
  ScrollTrigger.create({ trigger: "#flightTrack", start: "top bottom", end: "bottom top", onToggle: (s) => (flightVisible = s.isActive) });
  tickers.push(() => {
    if (!flightVisible) return;
    const x = gsap.getProperty(train, "x");
    if (lastTrainX !== null && Math.abs(x - lastTrainX) > .4) {
      const r = $(".sleigh").getBoundingClientRect();
      const ex = r.left + r.width * .08, ey = r.top + r.height * .9;
      for (let i = 0; i < 3; i++) FX.add({ x: ex + rand(-6, 6), y: ey + rand(-10, 10), vx: rand(-1.2, -.2), vy: rand(-.3, .6), g: .01, decay: rand(.012, .022), size: rand(1.5, 3.2), type: Math.random() < .4 ? "star" : "dot", color: pick(["#fff", "#ffd27a", "#fff2c4", "#6fd2ff"]), rot: rand(0, 3), drag: .98 });
    }
    lastTrainX = x;
  });

  // bấm vào xe: ông già Noel chào + rơi quà
  train.addEventListener("click", () => {
    Sound.hoho();
    const b = $("#trainBubble");
    gsap.timeline().fromTo(b, { scale: 0, opacity: 0, rotation: -10 }, { scale: 1, opacity: 1, rotation: 0, duration: .5, ease: "back.out(2.5)" }).to(b, { scale: 0, opacity: 0, duration: .3, delay: 1.3 });
    gsap.fromTo(".deer__head", { rotation: 6 }, { keyframes: [{ rotation: -10 }, { rotation: 14 }, { rotation: 6 }], duration: .6, stagger: .06 });
    const r = $(".sleigh").getBoundingClientRect();
    FX.pop(r.left + r.width * .3, r.top + r.height * .4, GIFT_SET, 12, 3);
    FX.sparkle(r.left + r.width * .5, r.top + r.height * .3, 18);
  });

  // --- MÀN 3: điểm danh (cuộn dọc → trượt ngang) ---
  const rail = $("#rail"), cards = $$(".card"), dots = $$("#dots i");
  let activeCard = -1;
  function setActive(i) {
    if (i === activeCard) return;
    activeCard = i;
    cards.forEach((c, j) => c.classList.toggle("is-active", j === i));
    dots.forEach((d, j) => d.classList.toggle("on", j === i));
  }
  setActive(0);
  gsap.to(rail, {
    x: () => -(rail.scrollWidth - document.documentElement.clientWidth),
    ease: "none",
    scrollTrigger: {
      trigger: "#rosterTrack", start: "top top", end: "bottom bottom", scrub: .8, invalidateOnRefresh: true,
      onUpdate: (s) => setActive(Math.round(s.progress * (TEAM.length - 1))),
    },
  });
  gsap.from(["#rail"], { opacity: 0, duration: 1, scrollTrigger: { trigger: "#rosterTrack", start: "top 70%", toggleActions: "play none none reverse" } });
  gsap.from([".roster__head > *", "#dots"], {
    y: 50, opacity: 0, duration: .9, stagger: .1, ease: "power3.out",
    scrollTrigger: { trigger: "#rosterTrack", start: "top 70%", toggleActions: "play none none reverse" },
  });
  $$(".nose").forEach((btn, i) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    Sound.honk();
    const face = btn.closest(".card__face");
    gsap.fromTo(face, { scaleX: 1.12, scaleY: .88 }, { scaleX: 1, scaleY: 1, duration: .8, ease: "elastic.out(1.2, .3)" });
    const r = btn.getBoundingClientRect();
    FX.pop(r.left + r.width / 2, r.top, LOVE_SET, 7, 2.5);
    FX.sparkle(r.left + r.width / 2, r.top + r.height / 2, 14, ["#ff5a6e", "#ffb1ba", "#fff"]);
  }));

  // --- MÀN 4: cây thông ---
  const tree = $("#tree");
  gsap.set(".tier", { fillOpacity: 0 });
  gsap.set(".draw", { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set([".tree-snow", ".bulb", ".ground-snow"], { opacity: 0 });
  gsap.set(".orn", { y: -60, opacity: 0 });
  gsap.set("#topper", { opacity: 0, scale: .3 });
  gsap.timeline({ scrollTrigger: { trigger: tree, start: "top 75%" } })
    .to(".tier.draw, rect.draw", { strokeDashoffset: 0, duration: 1.4, stagger: { each: .2, from: "end" }, ease: "power2.inOut" })
    .to(".tier", { fillOpacity: 1, duration: .8 }, "-=.6")
    .to([".tree-snow", ".ground-snow"], { opacity: 1, duration: .6, stagger: .1 }, "-=.4")
    .to(".garland", { strokeDashoffset: 0, duration: 1, stagger: .15, ease: "power1.inOut" }, "-=.5")
    .to(".bulb", { opacity: 1, duration: .25, stagger: .02 }, "-=.6")
    .to("#topper", { opacity: 1, scale: 1, duration: .8, ease: "back.out(2.2)" }, "-=.4")
    .to(".orn", { y: 0, opacity: 1, duration: 1, stagger: .12, ease: "bounce.out" }, "-=.5");

  let litCount = 0;
  const treeStatus = $("#treeStatus");
  $$(".orn").forEach((orn, i) => orn.addEventListener("click", () => {
    if (orn.classList.contains("is-lit")) {
      gsap.fromTo(orn, { rotation: -14 }, { rotation: 0, duration: 1, ease: "elastic.out(1.2, .25)" });
      Sound.chime(i); return;
    }
    orn.classList.add("is-lit");
    litCount++;
    Sound.chime(litCount + 1);
    gsap.fromTo(orn, { scale: 1.35 }, { scale: 1, duration: .9, ease: "elastic.out(1.2, .3)" });
    const r = orn.getBoundingClientRect();
    FX.sparkle(r.left + r.width / 2, r.top + r.height / 2, 20, ["#fff", TEAM[i].color, "#ffd27a"]);
    treeStatus.innerHTML = `Đã thắp <b>${litCount}</b>/5 quả châu · ${icon("hand-heart", "ic--gold")} ${TEAM[i].nick} xin chào!`;
    if (litCount === TEAM.length) setTimeout(lightTree, 450);
  }));
  function lightTree() {
    tree.classList.add("is-lit");
    Sound.arp();
    gsap.fromTo("#topper", { scale: 1.6, rotation: -10 }, { scale: 1, rotation: 0, duration: 1.2, ease: "elastic.out(1, .35)" });
    const r = $("#topper").getBoundingClientRect();
    FX.sparkle(r.left + r.width / 2, r.top + r.height / 2, 50, ["#fff", "#ffd27a", "#ffe9a8"]);
    const tr = tree.getBoundingClientRect();
    FX.confetti(tr.left + tr.width * .2, tr.bottom - 40, 50, 11);
    FX.confetti(tr.right - tr.width * .2, tr.bottom - 40, 50, 11);
    Snow.bump(1.2);
    treeStatus.classList.add("done");
    treeStatus.innerHTML = `${icon("sparkle", "ic--gold")} Cây thông LightHuman đã sáng rực! Mỗi người một chút sáng, gộp lại thành cả một mùa Noel lung linh.`;
    gsap.from(treeStatus, { y: 12, opacity: 0, duration: .6 });
  }

  // --- MÀN 5: bốc quà ---
  const GIFT_COLORS = [["#e63946", "#ffd27a"], ["#2a9d68", "#fff"], ["#f4b740", "#e63946"], ["#3d6fd6", "#e8eefc"], ["#8a5cd6", "#ffd27a"], ["#f4f1ea", "#e63946"]];
  $("#giftGrid").innerHTML = GIFT_COLORS.map(([a, b], i) => `
    <button class="gift" type="button" aria-label="Mở hộp quà số ${i + 1}">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g class="gift__box"><rect x="14" y="44" width="72" height="50" rx="5" fill="${a}"/><rect x="45" y="44" width="10" height="50" fill="${b}"/><rect x="14" y="44" width="72" height="8" fill="#0002"/></g>
        <g class="gift__lid"><rect x="8" y="30" width="84" height="16" rx="4" fill="${a}"/><rect x="45" y="30" width="10" height="16" fill="${b}"/>
          <path d="M50 30 C38 10 22 18 34 28 C40 32 46 31 50 30 Z" fill="${b}"/><path d="M50 30 C62 10 78 18 66 28 C60 32 54 31 50 30 Z" fill="${b}"/><circle cx="50" cy="30" r="4.5" fill="${b}"/></g>
      </svg>
    </button>`).join("");
  gsap.from(".gift", { y: 80, scale: .5, opacity: 0, rotation: () => rand(-20, 20), duration: .9, stagger: .08, ease: "back.out(1.8)", scrollTrigger: { trigger: "#giftGrid", start: "top 85%" } });

  // ---- tên người xem + phiếu quà (lưu trên máy bằng localStorage) ----
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem("lhx-" + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("lhx-" + k, JSON.stringify(v)); } catch (e) {} },
  };
  const nameInput = $("#nameInput"), voucher = $("#voucher");
  let viewerName = store.get("name") || "";
  function applyName() {
    $("#greetName").textContent = viewerName ? `${viewerName} và cả` : "Anh, Chị, Em";
    $("#voucherName").textContent = viewerName || "bạn (nhớ ghi tên ở trên nha)";
    nameInput.value = viewerName;
  }
  $("#nameForm").addEventListener("submit", (e) => {
    e.preventDefault();
    viewerName = nameInput.value.trim().slice(0, 28);
    store.set("name", viewerName);
    applyName();
    nameInput.blur();
    const r = nameInput.getBoundingClientRect();
    FX.sparkle(r.left + r.width * .5, r.top + r.height / 2, 18);
    Sound.chime(3);
    if (viewerName) fortuneText.innerHTML = `${icon("hand-heart")}Chào ${viewerName.replace(/[<>&"]/g, "")}! Giờ chọn một hộp quà nào.`;
  });
  function makeCode() {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let c = ""; for (let i = 0; i < 4; i++) c += abc[(Math.random() * abc.length) | 0];
    return "MCT-" + c;
  }
  function showVoucher(animate) {
    if (!VOUCHER.enabled) return;
    let v = store.get("voucher");
    if (!v) { v = { code: makeCode(), at: Date.now() }; store.set("voucher", v); }
    $("#voucherGift").innerHTML = `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(SPRITES.lolli)}" alt="" />${VOUCHER.gift}`;
    $("#voucherHow").textContent = VOUCHER.how;
    $("#voucherCode").textContent = v.code;
    applyName();
    if (!voucher.hidden) return;
    voucher.hidden = false;
    $("#voucherSave").hidden = false;
    if (animate) {
      gsap.fromTo(voucher, { y: 40, opacity: 0, rotation: -4, scale: .9 }, { y: 0, opacity: 1, rotation: 0, scale: 1, duration: .9, delay: .9, ease: "back.out(1.6)",
        onStart: () => { const r = voucher.getBoundingClientRect(); FX.confetti(r.left + r.width / 2, r.top + 20, 50, 10); Sound.arp(); } });
      gsap.fromTo("#voucherSave", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay: 1.5 });
    }
  }
  applyName();
  if (store.get("voucher")) showVoucher(false);

  // ---- Tải ảnh phiếu quà: vẽ lại phiếu lên canvas rồi xuất PNG ----
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  function wrapText(c, text, x, y, maxW, lh) {
    const words = text.split(" "); let line = "", yy = y;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (c.measureText(test).width > maxW && line) { c.fillText(line, x, yy); line = w; yy += lh; } else line = test;
    }
    if (line) c.fillText(line, x, yy);
    return yy + lh;
  }
  function drawLollipop(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s / 64, s / 64);
    c.fillStyle = "#f6efe2"; c.fillRect(29.8, 34, 4.5, 28);
    c.fillStyle = "#ff5a8a"; c.beginPath(); c.arc(32, 24, 19, 0, 6.283); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 4.5; c.lineCap = "round"; c.beginPath();
    for (let a = 0; a < 14; a += .1) { const r = 1.3 * a, px = 32 + Math.cos(a) * r, py = 24 + Math.sin(a) * r; a === 0 ? c.moveTo(px, py) : c.lineTo(px, py); }
    c.stroke();
    c.fillStyle = "#3ee08f"; c.beginPath(); c.moveTo(28, 36); c.lineTo(21, 42); c.lineTo(23, 45); c.lineTo(32, 40); c.moveTo(36, 36); c.lineTo(43, 42); c.lineTo(41, 45); c.lineTo(32, 40); c.fill();
    c.restore();
  }
  async function renderVoucher() {
    const v = store.get("voucher"); if (!v) return null;
    const F = '"Be Vietnam Pro", system-ui, sans-serif';
    await Promise.all(["400 30px", "700 30px", "800 30px"].map((w) => document.fonts.load(`${w} "Be Vietnam Pro"`)).concat(document.fonts.load('700 60px "Dancing Script"'))).catch(() => {});
    const [logo, ...faces] = await Promise.all(["img/logo-lighthuman-hd.png", ...TEAM.map((m) => m.img)].map(loadImg));
    const W = 1080, H = 900, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    // nền đêm + sao
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#070b1f"); bg.addColorStop(1, "#141b4d");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { c.globalAlpha = rand(.2, .9); c.fillStyle = "#fff"; c.beginPath(); c.arc(rand(0, W), rand(0, H), rand(.6, 2.4), 0, 6.283); c.fill(); }
    c.globalAlpha = 1;
    // logo + tiêu đề
    c.drawImage(logo, W / 2 - 150, 34, 300, 300 * 240 / 570);
    c.textAlign = "center"; c.fillStyle = "#ffe7ae"; c.shadowColor = "#ffb34a"; c.shadowBlur = 24;
    c.font = `700 64px "Dancing Script", cursive`; c.fillText("Merry Christmas 2026", W / 2, 236);
    c.shadowBlur = 0;
    // phiếu
    const tx = 60, ty = 276, tw = W - 120, th = 400, split = tx + tw * .7, notch = 26;
    c.save();
    c.beginPath(); c.roundRect(tx, ty, tw, th, 34); c.clip();
    const tg = c.createLinearGradient(tx, ty, tx + tw, ty + th); tg.addColorStop(0, "#fff8e6"); tg.addColorStop(1, "#ffe9b8");
    c.fillStyle = tg; c.fillRect(tx, ty, tw, th);
    c.strokeStyle = "#e6394614"; c.lineWidth = 12;
    for (let k = -th; k < tw; k += 26) { if (tx + k + th < split) continue; c.beginPath(); c.moveTo(Math.max(split, tx + k), ty + th - Math.max(0, split - tx - k)); c.lineTo(tx + k + th, ty); c.stroke(); }
    c.restore();
    // khoét 2 lỗ vé bằng chính màu nền
    c.fillStyle = bg; c.beginPath(); c.arc(split, ty, notch, 0, 6.283); c.fill();
    c.beginPath(); c.arc(split, ty + th, notch, 0, 6.283); c.fill();
    c.save(); c.strokeStyle = "#c9922f"; c.lineWidth = 3; c.setLineDash([12, 10]);
    c.beginPath(); c.moveTo(split, ty + notch + 8); c.lineTo(split, ty + th - notch - 8); c.stroke(); c.restore();
    // nội dung trái
    const lx = tx + 44; c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = "#b5121f"; c.font = `800 26px ${F}`; c.fillText("PHIẾU QUÀ GIÁNG SINH", lx, ty + 62);
    drawLollipop(c, lx - 6, ty + 92, 92);
    c.fillStyle = "#3a2108"; c.font = `800 46px ${F}`;
    let y = wrapText(c, VOUCHER.gift, lx + 104, ty + 140, split - lx - 140, 56);
    c.font = `400 32px ${F}`; c.fillStyle = "#3a2108"; const lbl = "Dành cho: "; c.fillText(lbl, lx, y + 20); const lblW = c.measureText(lbl).width;
    c.font = `800 32px ${F}`; c.fillStyle = "#b5121f"; c.fillText(viewerName || "bạn", lx + lblW, y + 20);
    c.font = `400 25px ${F}`; c.fillStyle = "#6b4a22"; wrapText(c, VOUCHER.howImage, lx, y + 74, split - lx - 40, 36);
    // nội dung phải: mã + con dấu
    const rx = split + (tx + tw - split) / 2;
    c.save(); c.translate(rx, ty + 150); c.rotate(-Math.PI / 2); c.textAlign = "center";
    c.font = `800 44px ui-monospace, Consolas, monospace`; c.fillStyle = "#3a2108"; c.fillText(v.code, 0, 14); c.restore();
    c.fillStyle = "#2a9d68"; c.beginPath(); c.arc(rx, ty + 290, 34, 0, 6.283); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 7; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(rx - 15, ty + 291); c.lineTo(rx - 4, ty + 302); c.lineTo(rx + 17, ty + 278); c.stroke();
    c.textAlign = "center"; c.font = `800 20px ${F}`; c.fillStyle = "#2a9d68"; c.fillText("MA CÀ TƯNG", rx, ty + 356);
    // 5 chú tuần lộc + link
    const fh = 110, gap = 6; let total = 0; const ws = faces.map((im) => fh * im.width / im.height); total = ws.reduce((a, b) => a + b, 0) + gap * 4;
    let fx = W / 2 - total / 2;
    faces.forEach((im, i) => { c.drawImage(im, fx, ty + th + 26, ws[i], fh); fx += ws[i] + gap; });
    c.fillStyle = "#aab3dd"; c.font = `500 24px ${F}`; c.fillText("lighthuman-noel.vercel.app · Team Ma Cà Tưng", W / 2, H - 34);
    return await new Promise((res) => cv.toBlob(res, "image/png"));
  }

  const vmodal = $("#vmodal"), vmodalImg = $("#vmodalImg");
  let voucherUrl = null;
  $("#voucherSave").addEventListener("click", async () => {
    const btn = $("#voucherSave"); btn.disabled = true;
    try {
      const blob = await renderVoucher(); if (!blob) return;
      const v = store.get("voucher"), name = `phieu-qua-noel-${v.code}.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (isTouch && navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: "Phiếu quà Giáng sinh" }); return; } catch (e) { if (e.name === "AbortError") return; }
      }
      if (voucherUrl) URL.revokeObjectURL(voucherUrl);
      voucherUrl = URL.createObjectURL(blob);
      // máy tính: tải thẳng; điện thoại / Zalo / Messenger: hiện ảnh để nhấn giữ lưu
      if (!isTouch) { const a = document.createElement("a"); a.href = voucherUrl; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
      vmodalImg.src = voucherUrl; $("#vmodalDl").href = voucherUrl; $("#vmodalDl").download = name;
      vmodal.hidden = false; lenis?.stop();
      gsap.fromTo(".vmodal__box", { y: 30, scale: .92, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .5, ease: "back.out(1.7)" });
      Sound.sparkle();
    } finally { btn.disabled = false; }
  });
  const closeModal = () => { vmodal.hidden = true; lenis?.start(); };
  $("#vmodalClose").addEventListener("click", closeModal);
  vmodal.addEventListener("click", (e) => { if (e.target === vmodal) closeModal(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !vmodal.hidden) closeModal(); });

  let pool = [];
  const fortuneText = $("#fortuneText"), giftReset = $("#giftReset");
  function drawFortune() { if (!pool.length) pool = gsap.utils.shuffle([...FORTUNES]); return pool.pop(); }
  $$(".gift").forEach((g) => g.addEventListener("click", () => {
    if (g.disabled) return;
    g.disabled = true;
    const lid = g.querySelector(".gift__lid"), box = g.querySelector(".gift__box");
    const text = drawFortune();
    gsap.timeline()
      .to(g, { keyframes: [{ rotation: -8 }, { rotation: 8 }, { rotation: -6 }, { rotation: 6 }, { rotation: 0 }], duration: .5, ease: "none" })
      .add(() => {
        Sound.pop(); setTimeout(() => Sound.sparkle(), 120);
        g.classList.add("is-open");
        const r = g.getBoundingClientRect();
        FX.confetti(r.left + r.width / 2, r.top + r.height * .35, 40, 8);
        FX.sparkle(r.left + r.width / 2, r.top + r.height * .35, 16);
      })
      .to(lid, { y: -46, x: rand(-14, 14), rotation: rand(-35, 35), opacity: 0, duration: .7, ease: "power2.out" })
      .to(box, { scaleY: .92, transformOrigin: "50% 100%", duration: .12, yoyo: true, repeat: 1 }, "<")
      .to(fortuneText, { opacity: 0, y: -10, duration: .15 }, "<")
      .add(() => { fortuneText.innerHTML = `${icon(text.i)}${text.t}`; })
      .fromTo(fortuneText, { opacity: 0, y: 16, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: "back.out(2)" })
      .fromTo("#fortune", { boxShadow: "0 0 0px #ffd27a00" }, { boxShadow: "0 0 40px #ffd27a55", duration: .4, yoyo: true, repeat: 1 }, "<");
    showVoucher(true);
    if ($$(".gift").every((x) => x.disabled)) { giftReset.hidden = false; gsap.from(giftReset, { y: 10, opacity: 0, duration: .5, delay: 1.2 }); }
  }));
  giftReset.addEventListener("click", () => {
    giftReset.hidden = true;
    $$(".gift").forEach((g, i) => {
      g.disabled = false; g.classList.remove("is-open");
      gsap.set(g.querySelector(".gift__lid"), { clearProps: "all" });
      gsap.from(g, { y: -60, opacity: 0, duration: .7, delay: i * .07, ease: "bounce.out" });
    });
    fortuneText.innerHTML = `${icon("gift")}Quà đã được xếp lại, bốc tiếp nào!`;
  });

  // --- MÀN 6: thư từ Bắc Cực ---
  const paper = $("#paper"), paperBody = $(".paper__body"), envBack = $(".env__back");
  gsap.set(paper, { yPercent: -50, y: () => envBack.offsetHeight * .06 });
  gsap.set("#flap", { transformPerspective: 1100 });
  const paperFull = () => paper.offsetHeight - paperBody.offsetHeight + paperBody.scrollHeight;
  gsap.timeline({ scrollTrigger: { trigger: "#letterTrack", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true } })
    .to("#letterHint", { autoAlpha: 0, duration: .04 }, .03)
    .to("#seal", { scale: 1.7, rotation: -40, autoAlpha: 0, duration: .07, ease: "power2.in" }, .03)
    .to("#flap", { rotationX: 180, duration: .2, ease: "power1.inOut" }, .07)
    .set("#flap", { zIndex: 0 }, .17)
    .to(paper, { y: () => -envBack.offsetHeight * .5, duration: .22, ease: "power2.out" }, .28)
    .to(".letter__title", { autoAlpha: 0, y: -40, duration: .1 }, .52)
    .to([".env__back", ".env__front", "#flap"], { y: () => innerHeight * .8, autoAlpha: 0, duration: .14, ease: "power2.in", stagger: .01 }, .53)
    .to(paper, { y: () => -innerHeight * .06, scale: () => Math.min(1, (innerHeight - 36) / paperFull()), duration: .26, ease: "power2.inOut" }, .56)
    .to(paperBody, { height: "auto", duration: .26, ease: "power2.inOut" }, .58)
    .from(".paper__body > *", { opacity: 0, y: 14, duration: .1, stagger: .03 }, .7)
    .set({}, {}, 1);

  /* ----------------------------------------------------------
     12. TIÊU ĐỀ CÁC MÀN: chữ bay vào từng ký tự (SplitText)
     ---------------------------------------------------------- */
  document.fonts.ready.then(() => {
    heroSplit = new SplitText(".hero__title", { type: "chars", charsClass: "char" });
    $$(".sec-head").forEach((head) => {
      const title = head.querySelector(".sec-title");
      const split = new SplitText(title, { type: "words,chars" });
      gsap.timeline({ scrollTrigger: { trigger: head, start: "top 82%" } })
        .from(head.querySelector(".kicker"), { y: 16, opacity: 0, duration: .5 })
        .from(split.chars, { y: 40, opacity: 0, rotationX: -90, transformOrigin: "50% 100%", duration: .7, stagger: .022, ease: "back.out(2)" }, "-=.3")
        .from(head.querySelector(".sec-lead"), { y: 16, opacity: 0, duration: .6 }, "-=.4");
    });
    ScrollTrigger.refresh();
  });

  /* ----------------------------------------------------------
     13. MÀN KẾT: tuyết tụ thành logo LightHuman + pháo hoa
     ---------------------------------------------------------- */
  const Finale = (() => {
    const sec = $("#finale"), cv = $("#finaleFx"), c = cv.getContext("2d"), logoBox = $("#finaleLogo"), logoImg = logoBox.querySelector("img");
    let W = 0, H = 0, dpr = 1, visible = false, formed = false, started = false;
    let dots = [], rockets = [], sparks = [], startTime = 0, autoTimer = null;
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = sec.offsetWidth; H = sec.offsetHeight;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function form() {
      if (started) return; started = true;
      resize();
      const sr = sec.getBoundingClientRect(), lr = logoBox.getBoundingClientRect();
      const lx = lr.left - sr.left, ly = lr.top - sr.top, lw = lr.width, lh = lr.height;
      const off = document.createElement("canvas"); off.width = Math.round(lw); off.height = Math.round(lh);
      const oc = off.getContext("2d"); oc.drawImage(logoImg, 0, 0, off.width, off.height);
      let data;
      try { data = oc.getImageData(0, 0, off.width, off.height).data; } catch (e) { reveal(); return; }
      const stepPx = Math.max(3, Math.round(lw / 130));
      const viewTop = -sr.top;
      for (let y = 0; y < off.height; y += stepPx) for (let x = 0; x < off.width; x += stepPx) {
        const o = (y * off.width + x) * 4;
        if (data[o + 3] > 140) {
          const gold = data[o] > 200 && data[o + 2] < 160;
          dots.push({ tx: lx + x, ty: ly + y, sx: rand(0, W), sy: viewTop + rand(-80, innerHeight * .4), d: rand(0, .9), dur: rand(1.5, 2.3), sw: rand(20, 60), ph: rand(0, 6.28), col: gold ? "#ffd27a" : "#ffffff", r: rand(1, 1.8) });
        }
      }
      startTime = performance.now() / 1000;
      Sound.sparkle();
    }
    function reveal() {
      if (formed) return; formed = true;
      gsap.to(logoImg, { opacity: 1, duration: 1.2, ease: "power2.out" });
      gsap.fromTo(logoBox, { scale: 1.06 }, { scale: 1, duration: 1.4, ease: "elastic.out(1, .4)" });
      Sound.arp();
      setTimeout(() => { launch(W * .25, H * .25); }, 400);
      setTimeout(() => { launch(W * .75, H * .2); }, 900);
      setTimeout(() => { launch(W * .5, H * .12); }, 1500);
      autoTimer = setInterval(() => { if (visible && !document.hidden) launch(rand(W * .15, W * .85), rand(H * .08, H * .35)); }, 2600);
    }
    function launch(tx, ty) {
      rockets.push({ x: tx + rand(-40, 40), y: H, tx, ty, vy: -rand(9, 12), col: pick(FX.COLORS) });
    }
    function explode(x, y, col) {
      Sound.boom();
      const n = 70, alt = pick(FX.COLORS);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + rand(-.05, .05), s = rand(2, 5.4);
        sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: rand(.01, .016), col: Math.random() < .3 ? alt : col });
      }
    }
    function step(time, k) {
      if (!visible) return;
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = "lighter";
      if (dots.length) {
        const t = performance.now() / 1000 - startTime;
        let done = 0;
        for (const p of dots) {
          const q = clamp((t - p.d) / p.dur, 0, 1), e = 1 - Math.pow(1 - q, 3);
          if (q >= 1) done++;
          const sway = Math.sin(time * 2 + p.ph) * p.sw * (1 - e);
          const x = p.sx + (p.tx - p.sx) * e + sway, y = p.sy + (p.ty - p.sy) * e;
          const fade = formed ? Math.max(0, 1 - (t - p.d - p.dur - .3) * .8) : 1;
          if (fade <= 0) continue;
          c.globalAlpha = (.55 + .45 * Math.sin(time * 4 + p.ph)) * fade;
          c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.r * (q < 1 ? 1.4 : 1), 0, 6.283); c.fill();
        }
        if (done > dots.length * .97 && !formed) reveal();
        if (formed && t > 6) dots = [];
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * k; r.x += (r.tx - r.x) * .04 * k; r.vy *= Math.pow(.985, k);
        c.globalAlpha = 1; c.fillStyle = "#fff2c4"; c.beginPath(); c.arc(r.x, r.y, 2.4, 0, 6.283); c.fill();
        c.globalAlpha = .4; c.fillStyle = r.col; c.beginPath(); c.arc(r.x, r.y + 8, 1.6, 0, 6.283); c.fill();
        if (r.y <= r.ty || r.vy > -1.5) { explode(r.x, r.y, r.col); rockets.splice(i, 1); }
      }
      c.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x; s.py = s.y;
        s.vx *= Math.pow(.975, k); s.vy = s.vy * Math.pow(.975, k) + .05 * k;
        s.x += s.vx * k; s.y += s.vy * k; s.life -= s.decay * k;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        c.globalAlpha = s.life; c.strokeStyle = s.col; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(s.px - s.vx * 2, s.py - s.vy * 2); c.lineTo(s.x, s.y); c.stroke();
      }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    sec.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a")) return;
      const r = sec.getBoundingClientRect();
      launch(e.clientX - r.left, e.clientY - r.top);
    });
    ScrollTrigger.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: (s) => (visible = s.isActive), onRefresh: () => { if (!started) resize(); } });
    ScrollTrigger.create({ trigger: logoBox, start: "top 75%", once: true, onEnter: form });
    tickers.push(step);
    resize();
    return { resize: () => { resize(); }, launch, get W() { return W; }, get H() { return H; } };
  })();

  $("#fireBtn").addEventListener("click", () => {
    for (let i = 0; i < 4; i++) setTimeout(() => Finale.launch(rand(Finale.W * .15, Finale.W * .85), rand(Finale.H * .08, Finale.H * .35)), i * 260);
  });
  $("#replay").addEventListener("click", () => {
    if (lenis) lenis.scrollTo(0, { duration: 3, easing: (t) => 1 - Math.pow(1 - t, 3) });
    else scrollTo({ top: 0, behavior: "smooth" });
  });
  gsap.from([".finale .kicker", ".finale__title", ".countdown", ".finale__faces img", ".finale__sign", ".finale__actions", ".finale__tip"], {
    y: 30, opacity: 0, duration: .8, stagger: .08, ease: "power3.out", scrollTrigger: { trigger: "#finaleLogo", start: "top 70%" },
  });

  // đếm ngược tới 1/1/2027 (giờ Việt Nam)
  (() => {
    const target = new Date("2027-01-01T00:00:00+07:00").getTime();
    const el = { d: $("#cdD"), h: $("#cdH"), m: $("#cdM"), s: $("#cdS") };
    const pad = (n) => String(n).padStart(2, "0");
    function tick() {
      let diff = Math.max(0, target - Date.now());
      if (diff === 0) { $(".countdown__label").textContent = "🎆 Chúc mừng năm mới 2027! 🎆"; }
      const d = Math.floor(diff / 864e5); diff -= d * 864e5;
      const h = Math.floor(diff / 36e5); diff -= h * 36e5;
      const m = Math.floor(diff / 6e4); diff -= m * 6e4;
      el.d.textContent = d; el.h.textContent = pad(h); el.m.textContent = pad(m); el.s.textContent = pad(Math.floor(diff / 1e3));
    }
    tick(); setInterval(tick, 1000);
  })();

  /* ----------------------------------------------------------
     14. NHỎ MÀ VUI
     ---------------------------------------------------------- */
  // chạm vào chỗ trống: tuyết lấp lánh bung ra
  addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, .rope, #finale, input")) return;
    FX.snowBurst(e.clientX, e.clientY, 9);
  });
  // gõ "hohoho" để mưa quà
  let typed = "";
  addEventListener("keydown", (e) => {
    if (e.key.length !== 1 || e.target.closest?.("input, textarea")) return;
    typed = (typed + e.key.toLowerCase()).slice(-6);
    if (typed === "hohoho") { typed = ""; FX.rain(); Sound.hoho(); }
  });
  // lắc điện thoại cũng mưa quà (Android; iOS cần xin quyền nên bỏ qua)
  let lastShake = 0;
  addEventListener("devicemotion", (e) => {
    const a = e.accelerationIncludingGravity; if (!a) return;
    const f = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
    if (f > 38 && Date.now() - lastShake > 2500 && !document.body.classList.contains("is-locked")) { lastShake = Date.now(); FX.rain(undefined, 30); Snow.bump(1.5); }
  });

  // ?skip — bỏ qua màn nhà thờ (dùng khi kiểm tra)
  if (/[?&]skip\b/.test(location.search)) {
    opened = true; intro.remove();
    document.body.classList.remove("is-locked");
    lenis?.start(); musicBtn.hidden = false; musicBtn.setAttribute("aria-pressed", "false");
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  window.__xmas = { Sound, FX, Snow, Finale, lenis };
})();
