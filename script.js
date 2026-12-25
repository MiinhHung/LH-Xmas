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
  // Thứ tự = thứ tự thẻ điểm danh, đổi chỗ thoải mái vì mỗi người có ảnh riêng ở img. front: true → đứng đầu hàng kéo xe trượt
  const TEAM = [
    { nick: "Trựn", full: "Trượng", role: "Rudolph mũi đỏ soi đường", color: "#ff5a6e", img: "img/team/tl-1.webp", nose: [43.7, 66.2],
      wish: "Em là Trượng AKA Trựn AKA Trượng có gì vui. Nhân dịp NOEL em xin phép làm vài miếng thơ:",
      verse: ["Noel gõ cửa an lành,", "Light Human rộn rã, lung linh sắc màu.", "Bé Trựn xin chúc mọi người,", "Ấm vui, hạnh phúc, năm sau phát tài! 🎄"] },
    { nick: "Kẹt", full: "Kiệt", role: "Chuyên gia gỡ kẹt", color: "#c39bff", img: "img/team/tl-2.webp", nose: [49.2, 66.0],
      wish: "Em là Kiệt aka Kẹt aka BOM BIẾT TUỐT. Nhân dịp Giáng sinh, em xin làm vài câu thơ:",
      verse: ["Noel rực rỡ ánh đèn,", "Chúc nhà Light mãi vững bền, vươn xa.", "Giáng sinh ấm áp cả nhà,", "Bình an, hạnh phúc, chan hòa yêu thương."] },
    { nick: "Bống", full: "Bảo", role: "Người giữ kho báu", color: "#6fd2ff", img: "img/team/tl-3.webp", nose: [46.7, 70.3],
      wish: "Em là Bảo aka Lê Báo aka Lê Bống. Nhân dịp Noel, em xin góp vài câu thơ:",
      verse: ["Kho em quà chất đầy sân,", "Mà em quý nhất người thân nhà mình.", "Noel ấm áp nghĩa tình,", "Ai ai cũng khỏe, lung linh nụ cười!"] },
    { nick: "Fuc", full: "Phúc", role: "Đại sứ chữ Phúc", color: "#3ee08f", img: "img/team/tl-5.webp", nose: [57.5, 67.4],
      wish: "Lại là Phúc đây! Đẹp trai, nhiều tiền, vui tính, hoàn hảo... là những thứ em không có. Nhưng được cái luôn biết cách tự tạo niềm vui cho mình, thỉnh thoảng cũng có vài pha xử lý đi vào lòng đất. Merry Christmas, Chít mớt, Chít mớt 🎄" },
    { nick: "Hùm", full: "Hùng", role: "Hổ giả dạng tuần lộc", front: true, color: "#ffd27a", img: "img/team/tl-4.webp", nose: [48.8, 70.6],
      wish: "Em là Hùng aka LeeMinHoo aka Hùm. Nhân dịp Noel, em xin thả vài câu thơ:",
      verse: ["Hùm nay đội gạc kéo xe,", "Đường xa tuyết lạnh vẫn khoe miệng cười.", "Chúc cho tất cả mọi người", "Có nhau sưởi ấm, rạng ngời đêm đông!"] },
  ];

  // Sếp Minh, ông già Noel cầm cương: đứng đầu ở phần điểm danh, thư và màn kết
  const SANTA = {
    nick: "Sếp Minh", full: "Ông già Noel", role: "Quyền lực nhất đoàn xe", color: "#ffd27a", img: "img/art/santa-head.webp",
    wish: "Ho ho ho! Anh là Minh aka Sếp Minh aka Ông già Noel. Giáng sinh tới, anh tặng cả nhà vài câu thơ:",
    verse: ["Xe anh chở nặng tình thương,", "Đưa nhà Light vượt gió sương đêm nay.", "Quà vui chia đủ mỗi tay,", "Cả nhà hạnh phúc, tháng ngày an yên!"],
  };

  // Thứ tự treo trên cây thông: [x, y] là tâm quả châu, trong khung 400×440. Hùm ở trên cùng.
  const ORN_POS = { Trựn: [132, 212], Hùm: [200, 122], Fuc: [268, 212], Bống: [94, 318], Kẹt: [306, 318] };

  // Canh mặt vào giữa quả châu: [tâm mặt theo chiều ngang, vành mũ, cằm], tính theo % bề ngang ảnh. Đổi ảnh thì đo lại
  const ORN_FACE = { Trựn: [48.7, 26, 95], Kẹt: [49, 26.7, 99.3], Bống: [49.7, 28.3, 105], Hùm: [50.3, 34.3, 126.7], Fuc: [50, 26.7, 105] };

  // Phần quà trong thiệp: bật / tắt và sửa tên món quà ở đây.
  // Tên và số lượng món quà, bánh kẹo nằm ở kho quà chung trên Supabase, xem tools/gifts.sql
  const VOUCHER = {
    enabled: true,
    how: "Tải ảnh thiệp (hoặc chụp màn hình) rồi tìm team Ma Cà Tưng để nhận quà nha!",
    howImage: "Đưa thiệp cho team Ma Cà Tưng để nhận quà nha!",
  };

  // Kho quà chung: khóa này là khóa công khai, chỉ gọi được 2 hàm draw_gift và my_gift
  const POOL = { url: "https://yahllihcerhnuaygyirh.supabase.co/rest/v1/rpc/", key: "sb_publishable_Rsc-yK5CmXszMrQJdqxAFA_kEW0kLip" };

  // Lời chúc lục bát in trong thiệp: [câu 6 chữ, câu 8 chữ]
  const FORTUNES = [
    ["Chúc cho lương thưởng về mau", "Về rồi ở lại cùng nhau tới hè!"],
    ["Noel tuyết chẳng rơi đâu", "Chỉ mong thưởng rớt trúng đầu là vui!"],
    ["Ting ting điện thoại reo vang", "Lương về gõ cửa, cả làng cùng vui!"],
    ["Ví ta năm cũ gầy gò", "Sang năm chúc ví ăn no tròn mình!"],
    ["Lương về ăn phở, ăn nem", "Chúc cho cuối tháng vẫn kèm trà chanh!"],
    ["Giỏ hàng đầy ắp từ lâu", "Chúc cho chốt hết, chẳng đau ví tiền!"],
    ["Chúc cho hạn chót biết điều", "Thấy ta vừa ngáp là chiều ta ngay!"],
    ["Việc nhiều như lá mùa thu", "Chúc cho gió thổi cái vù, sạch trơn!"],
    ["Khách vui, khách dễ, khách hiền", "Duyệt ngay bản một, khỏi phiền bản hai!"],
    ["Họp hành gói gọn một trang", "Nói xong cái rụp, cả làng đi chơi!"],
    ["Máy ngoan, mạng khỏe, chữ bay", "Gõ đâu trúng đó, xong ngay khỏi chờ!"],
    ["Số đâu số đẹp như mơ", "Sếp xem xong cứ ngẩn ngơ mỉm cười!"],
    ["Việc trôi êm ái ro ro", "Chiều về đúng bữa, khỏi lo tối mò!"],
    ["Đơn xin nghỉ phép vừa trình", "Sếp cười: “Đi nhé!”, thình lình duyệt luôn!"],
    ["Sếp vui là cả phòng tươi", "Chúc cho sếp cứ cười cười quanh năm!"],
    ["Sếp kêu qua gặp chút nha", "Chúc cho chỉ để chia quà, vậy thôi!"],
    ["Cuối tuần điện thoại ngủ ngoan", "Khách yên, sếp nghỉ, mình an giấc nồng!"],
    ["Chúc nhau bớt mụn, bớt sầu", "Tóc trên đầu vẫn ở đầu, đừng rơi!"],
    ["Chúc cho đồng nghiệp dễ thương", "Thấy mình đói bụng là nhường gói xôi!"],
    ["Đói thì chia bánh, chia trà", "Vui thì chia tiếng cười ra cả phòng!"],
    ["Noel ăn uống thả ga", "Cân thương nên báo vẫn là số xưa!"],
    ["Sáng ra thang máy mở liền", "Chấm công vừa kịp, hồn nhiên bước vào!"],
    ["Đường về chẳng kẹt chút nào", "Đèn xanh mở lối đón chào tới nơi!"],
    ["Cà phê thơm nức đầu ngày", "Uống vô tỉnh ngủ, hăng say tới chiều!"],
    ["Đêm nằm ngủ một giấc say", "Sớm ra da đẹp, mặt mày sáng trưng!"],
    ["Ông già cưỡi tuyết tới chơi", "Hỏi ai ngoan nhất, tức thời chỉ nhau!"],
    ["Đêm nay tất đã treo rồi", "Sáng mai ắt có tiền lòi ra nha!"],
    ["Noel ấm áp bên nhau", "Sang năm gặp lại vẫn giàu niềm vui!"],
    ["Xui thì gói lại gửi đi", "Hên thì ở lại lì xì quanh năm!"],
    ["Tất niên ăn uống tưng bừng", "Chúc cho ảnh xấu xin đừng ai đăng!"],
  ];

  /* Hình rơi: vẽ bằng tools/art.py, nằm trong img/art */
  const SPRITES = ["giftR", "giftG", "giftY", "lolli", "cane", "star", "bell", "heart", "flake", "orn", "ginger"];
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
  for (const k of SPRITES) { const im = new Image(); im.src = `img/art/${k}.webp`; SPRITE_IMG[k] = im; }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(pointer: coarse)").matches;

  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); else scrollTo(0, 0); });

  /* ----------------------------------------------------------
     3. ÂM THANH (Web Audio cho hiệu ứng + YouTube playlist cho nhạc nền)
     ---------------------------------------------------------- */
  const Sound = (() => {
    let ctx, master, sfx, noiseBuf;
    const bellAudio = new Audio("sound/tieng_chuong_nha_tho.mp3");
    bellAudio.preload = "auto";
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function init() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
      sfx = ctx.createGain(); sfx.gain.value = .85; sfx.connect(master);
      // tiếng vang nhẹ
      const delay = ctx.createDelay(); delay.delayTime.value = .27;
      const fb = ctx.createGain(); fb.gain.value = .28;
      const wet = ctx.createGain(); wet.gain.value = .22;
      sfx.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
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

    return {
      init, resume,
      suspend() { if (ctx) ctx.suspend(); },
      bell() {
        bellAudio.currentTime = 0;
        bellAudio.play().catch(() => {});
      },
      stopBell() {
        bellAudio.pause();
        bellAudio.currentTime = 0;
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
    // giữ dưới dạng ảnh thường: canvas vẽ sẵn sẽ bị xóa trắng nếu card đồ họa khởi động lại (máy ngủ dậy), ảnh thì không
    const keep = (cv) => { const im = new Image(); im.src = cv.toDataURL(); return im; };
    const blob = (c, x, y, r, a) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.45, `rgba(246,250,255,${a * .6})`); g.addColorStop(1, "rgba(226,238,255,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    };
    // bông xốp: vài cụm mờ chồng lên nhau nên méo nhẹ, không tròn vo
    const puffs = Array.from({ length: 6 }, () => make(64, (c, R) => {
      blob(c, 0, 0, R * .85, .9);
      for (let i = 0; i < 6; i++) { const a = rand(0, 6.283), d = rand(.1, .32) * R; blob(c, Math.cos(a) * d, Math.sin(a) * d, rand(.4, .65) * R, .5); }
    })).map((cv) => keep(shrink(cv, 12)));
    // hạt sát ống kính: nhòe, ngoài vùng nét
    const bokeh = keep(make(128, (c, R) => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, "rgba(255,255,255,.8)"); g.addColorStop(.5, "rgba(240,246,255,.55)"); g.addColorStop(1, "rgba(220,234,255,0)");
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.fill();
    }));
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
    })).map((cv) => keep(shrink(cv, 28)));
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
    cv.addEventListener("contextrestored", resize);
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
    cv.addEventListener("contextrestored", resize);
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
          if (img && img.complete && img.naturalWidth) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size); c.restore(); }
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
    if (document.hidden) Sound.suspend(); else Sound.resume();
  });

  // Nhạc nền YouTube playlist
  const Music = (() => {
    // [mã video YouTube, tên bài, ca sĩ]. Thêm / bớt / đổi thứ tự bài ở đây
    const PLAYLIST = [
      ["aAkMkVFwAoo", "All I Want for Christmas Is You", "Mariah Carey"],
      ["E8gmARGvPlI", "Last Christmas", "Wham!"],
      ["gset79KMmt0", "Snowman", "Sia"],
      ["nlR0MkrRklg", "Santa Tell Me", "Ariana Grande"],
      ["CQ9q5DD-oUI", "Jingle Bell Rock", "Bobby Helms"],
      ["cRbLtqbPYjU", "Feliz Navidad", "José Feliciano"],
      ["DiDlmn2tHWM", "It’s Beginning to Look a Lot Like Christmas", "Michael Bublé"],
      ["iikUeWvZrTU", "White Christmas", "Timeless Music"],
      ["TFsZy9t-qDc", "Rockin’ Around the Christmas Tree", "Brenda Lee"],
      ["Rnil5LyK_B0", "Let It Snow! Let It Snow! Let It Snow!", "Dean Martin"],
      ["DkXIJe8CaIc", "Sleigh Ride", "The Ronettes"],
      ["ks4xy_HVD9I", "Underneath the Tree", "Kelly Clarkson"],
    ].map(([id, title, artist]) => ({ id, title, artist }));
    let player = null, ready = false, wantPlay = false, warmed = false, playing = false, idx = 0, errors = 0, apiLoaded = false;
    const api = {
      onChange: null, onTrack: null, onBlocked: null,
      list: PLAYLIST,
      get playing() { return playing; },
      get wanted() { return wantPlay; },
      get index() { return idx; },
      init() {
        if (apiLoaded) return;
        apiLoaded = true;
        const playerVars = { autoplay: 0, controls: 0, disablekb: 1, fs: 0, modestbranding: 1, playsinline: 1, rel: 0, enablejsapi: 1 };
        if (location.origin && location.origin !== "null") playerVars.origin = location.origin;
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof prev === "function") prev();
          player = new YT.Player("ytMusicHost", {
            width: 200,
            height: 200,
            videoId: PLAYLIST[idx].id,
            playerVars,
            events: {
              onReady() {
                ready = true;
                player.setVolume(65);
                if (wantPlay) {
                  player.unMute();
                  player.playVideo();
                } else if (warmed) {
                  player.mute();
                  player.playVideo();
                }
              },
              onStateChange(e) {
                if (e.data === YT.PlayerState.PLAYING) {
                  errors = 0;
                  if (wantPlay) {
                    player.unMute();
                    player.setVolume(65);
                    playing = true;
                    api.onChange?.(true);
                  } else {
                    player.mute();
                  }
                } else if (e.data === YT.PlayerState.PAUSED) {
                  playing = false;
                  if (wantPlay) api.onChange?.(false);
                } else if (e.data === YT.PlayerState.ENDED) {
                  api.next();
                }
              },
              onError() {
                errors++;
                api.onBlocked?.(idx);
                if (errors < PLAYLIST.length) api.next();
                else { playing = false; wantPlay = false; api.onChange?.(false); }
              },
            },
          });
        };
        if (window.YT && window.YT.Player) {
          window.onYouTubeIframeAPIReady();
        } else {
          const s = document.createElement("script");
          s.src = "https://www.youtube.com/iframe_api";
          s.async = true;
          document.head.appendChild(s);
        }
      },
      warmup() {
        if (warmed || wantPlay || playing) return;
        warmed = true;
        api.init();
        if (ready && player) {
          player.mute();
          player.playVideo();
        }
      },
      play() {
        wantPlay = true;
        api.init();
        if (ready && player) {
          player.unMute();
          player.setVolume(65);
          player.playVideo();
        }
      },
      pause() {
        wantPlay = false;
        playing = false;
        if (ready && player) player.pauseVideo();
        api.onChange?.(false);
      },
      select(i) {
        idx = (i + PLAYLIST.length) % PLAYLIST.length;
        api.onTrack?.(idx);
        if (!ready || !player) return;
        if (wantPlay) player.loadVideoById(PLAYLIST[idx].id); else player.cueVideoById(PLAYLIST[idx].id);
      },
      next() { api.select(idx + 1); },
      prev() { api.select(idx - 1); },
    };
    api.init();
    const unlock = () => {
      if (wantPlay && !playing && ready && player) {
        player.unMute();
        player.setVolume(65);
        player.playVideo();
      }
    };
    addEventListener("pointerdown", unlock, { passive: true });
    addEventListener("keydown", unlock, { passive: true });
    return api;
  })();

  /* ----------------------------------------------------------
     8. DỰNG HTML CHO CÁC THÀNH VIÊN
     ---------------------------------------------------------- */
  const DEER_SVG = `
    <svg viewBox="0 0 112 80" aria-hidden="true">
      <defs>
        <linearGradient id="deerFur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98d56"/><stop offset=".55" stop-color="#94602f"/><stop offset="1" stop-color="#5b3417"/></linearGradient>
        <linearGradient id="deerLeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5629"/><stop offset="1" stop-color="#4a2812"/></linearGradient>
        <linearGradient id="deerRug" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dc3f49"/><stop offset="1" stop-color="#7a0f1e"/></linearGradient>
        <radialGradient id="deerBell" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#e9ad3f"/><stop offset="1" stop-color="#8a5414"/></radialGradient>
      </defs>
      <g class="leg leg--b"><path d="M25 42 Q31 46 29 56 L26 71 H30.5 L34 57 Q38 48 36 42Z" fill="#4a2a14"/><path d="M25.4 69.5h5.4l.6 5h-7z" fill="#1c1018"/></g>
      <g class="leg"><path d="M62 42 Q66 50 65 57 L66 71 H70.5 L70.5 57 Q73 48 71 42Z" fill="#4a2a14"/><path d="M65.4 69.5h5.6l.8 5h-7z" fill="#1c1018"/></g>
      <path d="M15 33 Q5 28 7 18 Q15 22 21 30Z" fill="#fbeedd"/><path d="M14 30 Q9 26 9 21" stroke="#94602f" stroke-width="1.8" fill="none"/>
      <path d="M13 38 Q13 26 30 25 Q46 27 60 25 Q68 22 70 8 L87 10 Q88 26 80 38 Q76 52 60 53 Q46 50 34 53 Q14 54 13 38Z" fill="url(#deerFur)"/>
      <path d="M34 52.5 Q46 48 60 52.5 Q74 51 78 40 Q66 47 48 46 Q34 46 34 52.5Z" fill="#e2b98a" opacity=".75"/>
      <path d="M80 14 Q85 24 78 36 Q74 30 76 18Z" fill="#f3dcc0" opacity=".8"/>
      <path d="M19 32 q3 -2 6 -1.5 M22 40 q3 1 6 0 M62 32 q3 -2 5 -6" stroke="#e2b27c" stroke-width=".9" fill="none" opacity=".7" stroke-linecap="round"/>
      <path d="M33 24.5 Q45 27 57 24.5 L58.5 44 Q46 48.5 32 44Z" fill="url(#deerRug)"/>
      <path d="M32.2 41.5 Q46 46 58.3 41.5 M33 26.5 Q45 29 57 26.5" stroke="#ffd67a" stroke-width="1.5" fill="none"/>
      <path d="M45 30.5l1.5 3 3.2.4-2.3 2.2.6 3.2-3-1.5-3 1.5.6-3.2-2.3-2.2 3.2-.4z" fill="#ffd67a"/>
      <path d="M65 24 Q73 38 87 25" stroke="#7a0f1e" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="M65 24 Q73 38 87 25" stroke="#d3303c" stroke-width="3.8" fill="none" stroke-linecap="round"/>
      <g fill="url(#deerBell)" stroke="#7a4a14" stroke-width=".4"><circle cx="69" cy="31" r="2.3"/><circle cx="75" cy="34.5" r="3"/><circle cx="82" cy="31.5" r="2.3"/></g>
      <g class="leg"><path d="M30 42 Q36 47 34 57 L31 72 H36 L39.5 57 Q43 48 41 42Z" fill="url(#deerLeg)"/><path d="M30.4 70.5h6l.7 5h-7.6z" fill="#241420"/></g>
      <g class="leg leg--b"><path d="M56 42 Q60 50 59 57 L60 72 H65 L65 57 Q69 48 67 42Z" fill="url(#deerLeg)"/><path d="M59.3 70.5h6.2l.8 5h-7.6z" fill="#241420"/></g>
    </svg>`;

  // Xe trượt: tuần lộc #1 dẫn đầu (bên phải ngoài cùng)
  // bạn có front: true đứng ngoài cùng bên phải (đi đầu), các bạn còn lại theo sau
  const sleighOrder = TEAM.map((m, i) => ({ m, i })).sort((a, b) => (b.m.front ? 1 : 0) - (a.m.front ? 1 : 0));
  $("#deers").innerHTML = sleighOrder.reverse().map(({ m, i }) => `
    <span class="deer" style="--i:${i}">
      ${DEER_SVG}
      <span class="deer__head"><img src="${m.img}" alt="" decoding="async" /><i class="nose-glow" style="left:${m.nose[0]}%;top:${m.nose[1]}%"></i></span>
    </span>`).join("");

  // 5 anh em lúc còn là người thường: đầu là ảnh thật (bản bỏ sừng tl-N-h.webp), thân vẽ SVG.
  // top/dark/pants: màu đồ · w: bề ngang đầu so với thân · chin: cằm nằm ở đâu theo chiều ngang ảnh · drop: hạ đầu xuống (ảnh có cổ)
  // arms: góc tay [trái, phải], 0 là buông xuôi, 100 là giơ ngang vai · wave: tay nào vẫy (0 trái, 1 phải) · say: câu nói khi nhảy ra
  const BROS = {
    Fuc: { top: "#23935f", dark: "#0f5538", pants: "#3a4470", boot: "#6b4022", knit: "band", w: .82, chin: .54, arms: [102, 14], wave: 0, item: "lixi", say: "Có phúc cùng hưởng, có xe cùng kéo!" },
    Bống: { top: "#f58ab8", dark: "#b8447c", pants: "#4a3a34", boot: "#2f3a63", knit: "puff", w: .82, chin: .46, arms: [-48, -44], item: "gift", say: "Quà cứ để em ôm, rớt một món em đền!" },
    Kẹt: { top: "#8b62cf", dark: "#4c2f86", pants: "#2b3358", boot: "#e9e4da", knit: "hood", w: .8, chin: .485, drop: 5, arms: [12, 112], wave: 1, item: "wrench", say: "Kẹt xe hả? Nghề của em là gỡ kẹt!" },
    Trựn: { top: "#d3343f", dark: "#8a1422", pants: "#5a4632", boot: "#2c2430", knit: "star", w: .84, chin: .46, arms: [22, 10], item: "lantern", say: "Trời tối đã có em soi đường!" },
    Hùm: { top: "#e0a63c", dark: "#97631a", pants: "#2c3a4f", boot: "#7a2230", knit: "plain", scarf: "#c8202f", w: .72, chin: .5, arms: [18, 104], wave: 1, say: "Đủ 5 anh em rồi, lên đồ thôi!" },
  };
  function broSvg(o, id) {
    const SKIN = "#f0c09a", ARM = "M42 31 Q31 45 27 62", LEG = "M50 86 L47.500 150", BOOT = "M38 144h19v17q0 4-4 4H31q-5 0-4-6 1.500-6 11-8z";
    const TORSO = "M43 20 Q60 13 77 20 Q86 24 86 36 L83 90 Q60 97 37 90 L34 36 Q34 24 43 20Z";
    const flip = (s, right) => right ? `<g transform="translate(120 0) scale(-1 1)">${s}</g>` : s;
    const items = {
      lixi: `<g transform="rotate(-102 24 76)"><rect x="13" y="62" width="22" height="30" rx="2.500" fill="#d9202e" stroke="#ffd67a" stroke-width="1.500"/><circle cx="24" cy="77" r="7.500" fill="#ffd67a"/><text x="24" y="80" font-size="7.500" font-weight="800" text-anchor="middle" fill="#b5121f" font-family="Be Vietnam Pro, sans-serif">Phúc</text></g>`,
      gift: `<g transform="rotate(48 25 73)"><rect x="4" y="52" width="42" height="36" rx="3" fill="#d9303c"/><path d="M4 55a3 3 0 0 1 3-3h36a3 3 0 0 1 3 3v7H4z" fill="#ee5560"/><path d="M21 52h8v36h-8z" fill="#ffe2a0"/><path d="M25 52c-5-13-19-10-14-3 3 4 10 4 14 3zm0 0c5-13 19-10 14-3-3 4-10 4-14 3z" fill="#ffd67a" stroke="#c98a2c" stroke-width=".8"/></g>`,
      wrench: `<g transform="rotate(-14 25 74)"><path d="M25 66v32" stroke="#c9d2e6" stroke-width="6" stroke-linecap="round"/><path d="M25 91a10 10 0 1 0 .1 0zm-3.500 21v-9h7v9z" fill="#c9d2e6"/><path d="M21.500 103h7v11h-7z" fill="#4c2f86" opacity="0"/><path d="M23.500 68v26" stroke="#fff" stroke-width="1.500" opacity=".7"/></g>`,
      lantern: `<g transform="rotate(-22 24 76)"><circle cx="24" cy="98" r="34" fill="url(#${id}l)"/><path d="M16 86q8-14 16 0" stroke="#7a4a14" stroke-width="2.200" fill="none"/><path d="M14 87h20l-2 5H16z" fill="#8a5414"/><path d="M15.500 92h17l1.500 18h-20z" fill="#ffe9a8" stroke="#8a5414" stroke-width="2"/><path d="M24 107c-5-3-4-8 0-12 4 4 5 9 0 12z" fill="#ff9148"/><path d="M12.500 110h23v4h-23z" fill="#8a5414"/></g>`,
    };
    const limbs = (out) => {
      const arm = (right) => `<g class="b-arm b-arm--${right ? "r" : "l"}">${out
        ? `<path d="${ARM}" stroke="#fff" stroke-width="23"/><circle cx="25" cy="73" r="11.500" fill="#fff"/>`
        : `<path d="M31 69q6 3 4 9" stroke="${SKIN}" stroke-width="5"/><circle cx="25" cy="73" r="7.800" fill="${SKIN}"/><path d="M21.500 77v3M25 78v3M28.500 77v2.500" stroke="#c98d66" stroke-width="1.100"/>
          <path d="${ARM}" stroke="${o.dark}" stroke-width="17"/><path d="${ARM}" stroke="${o.top}" stroke-width="14"/><path d="M37 33Q28 46 24.500 58" stroke="#fff" stroke-width="2.500" opacity=".28"/>
          <path d="M20 61.500L33.500 65" stroke="${o.dark}" stroke-width="7.500"/><path d="M20 61.500L33.500 65" stroke="#fff" stroke-width="5" opacity=".82"/>${o.item && right === (o.item === "wrench") ? items[o.item] : ""}`}</g>`;
      const leg = (right) => `<g class="b-leg b-leg--${right ? "r" : "l"}">${out
        ? `<path d="${LEG}" stroke="#fff" stroke-width="27"/><path d="${BOOT}" fill="#fff" stroke="#fff" stroke-width="8"/>`
        : `<path d="${LEG}" stroke="${o.pants}" stroke-width="20"/><path d="M45 92L42.500 140" stroke="#fff" stroke-width="2.500" opacity=".16"/><path d="M57 96L55 142" stroke="#000" stroke-width="3" opacity=".18"/>
          <path d="${BOOT}" fill="${o.boot}"/><path d="M28 163.500h29" stroke="#0005" stroke-width="3"/><path d="M37 146h21" stroke="#fff" stroke-width="6.500" opacity=".92"/>`}</g>`;
      return { arms: flip(arm(true), true) + arm(false), legs: flip(leg(true), true) + leg(false) };
    };
    const knit = {
      band: `<path d="M30 44h60M30 60h60" stroke="#fff" stroke-width="2"/><path d="M32 52l5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4" stroke="#ffd67a" stroke-width="2.200" fill="none"/><path d="M38 70l4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5" stroke="#e8505b" stroke-width="2.400" fill="none"/>`,
      puff: `<path d="M32 36q28 8 56 0M32 50q28 8 56 0M32 64q28 8 56 0M32 78q28 8 56 0" stroke="${o.dark}" stroke-width="2" fill="none"/><path d="M34 40q26 7 52 0M34 54q26 7 52 0M34 68q26 7 52 0" stroke="#fff" stroke-width="1.500" fill="none" opacity=".35"/><path d="M60 18v76" stroke="#ffe2a0" stroke-width="2.500"/>`,
      hood: `<path d="M44 66h32l5 20H39z" fill="${o.dark}" opacity=".55"/><path d="M53 24v20M67 24v16" stroke="#fff" stroke-width="2"/><g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M60 45v15M53.500 48.800l13 7.500M66.500 48.800l-13 7.500"/></g>`,
      star: `<path d="M60 38l4.500 9.300 10.200 1.300-7.500 7 1.900 10.100-9.100-5-9.100 5 1.900-10.100-7.500-7 10.200-1.300z" fill="#ffd67a"/><path d="M30 76h60M30 82h60" stroke="#fff" stroke-width="2.600"/><path d="M34 34h2m6 4h2m32-4h2m6 6h2M38 62h2m40 2h2" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>`,
      plain: `<path d="M46 30v60M53 30v62M67 30v62M74 30v60" stroke="${o.dark}" stroke-width="1.600" opacity=".55"/><path d="M57 36l6 6-6 6 6 6-6 6 6 6-6 6 6 6-6 6M63 36l-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6" stroke="#fff" stroke-width="1.700" fill="none" opacity=".6"/>`,
    };
    const a = limbs(true), b = limbs(false);
    return `<svg class="bro__body" viewBox="0 0 120 170" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <defs><clipPath id="${id}c"><path d="${TORSO}"/></clipPath><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>${o.item === "lantern" ? `<radialGradient id="${id}l"><stop offset="0" stop-color="#ffd67a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb23e" stop-opacity="0"/></radialGradient>` : ""}</defs>
      ${a.legs}${a.arms}<path d="${TORSO}" fill="#fff" stroke="#fff" stroke-width="8"/>
      ${b.legs}<path d="${TORSO}" fill="${o.top}"/><g clip-path="url(#${id}c)">${knit[o.knit]}<path d="M34 88q26 9 52 0" stroke="${o.dark}" stroke-width="9"/><path d="M30 10h60v90H30z" fill="url(#${id}g)"/></g>
      <path d="M46 20q14 10 28 0" stroke="${o.scarf || o.dark}" stroke-width="${o.scarf ? 11 : 8}"/>${o.scarf ? `<path d="M69 24l5 30" stroke="${o.scarf}" stroke-width="11"/><path d="M69 36l9-1.500M70.500 44l9-1.500" stroke="#ffd67a" stroke-width="2.200"/>` : ""}
      ${b.arms}</svg>`;
  }
  $("#bros").innerHTML = sleighOrder.map(({ m }, k) => {
    const o = BROS[m.nick], human = m.img.replace(".webp", "-h.webp");
    return `<div class="bro" style="--hw:${o.w};--hx:${o.chin};--hd:${o.drop || 0}"><i class="bro__shadow"></i><div class="bro__in">${broSvg(o, "bro" + k)}
      <span class="bro__head"><img src="${human}" alt="" decoding="async" /><img class="bro__horn" src="${m.img}" alt="" decoding="async" /></span></div></div>`;
  }).join("");

  // Thẻ điểm danh
  $("#rail").innerHTML = `
    <article class="card card--santa" style="--c:${SANTA.color}">
      <span class="card__badge">${icon("crown")} Sếp lớn</span>
      <button class="card__face" type="button" id="santaFace" aria-label="Bấm vào Sếp Minh để nhận mưa quà">
        <img src="${SANTA.img}" width="406" height="582" alt="Sếp Minh hóa trang ông già Noel, đội mũ đỏ, râu trắng" decoding="async" />
      </button>
      <h3 class="card__name">${SANTA.nick}<small>${SANTA.full}</small></h3>
      <p class="card__role">${SANTA.role}</p>
      <p class="card__wish">${SANTA.wish}</p>
      <p class="card__verse">${SANTA.verse.map((l) => `<span>${l}</span>`).join("")}</p>
    </article>` + TEAM.map((m, i) => `
    <article class="card" style="--c:${m.color}" data-i="${i}">
      <span class="card__no">0${i + 1} / 0${TEAM.length}</span>
      <div class="card__face">
        <img src="${m.img}" alt="${m.full} (${m.nick}) đội mũ Noel, gắn sừng và mũi đỏ tuần lộc" decoding="async" />
        <button class="nose" type="button" style="left:${m.nose[0]}%;top:${m.nose[1]}%" aria-label="Bấm vào mũi của ${m.nick}"></button>
      </div>
      <h3 class="card__name">${m.nick}<small>${m.full}</small></h3>
      <p class="card__role">${m.role}</p>
      <p class="card__wish">${m.wish}</p>
      ${m.verse ? `<p class="card__verse">${m.verse.map((l) => `<span>${l}</span>`).join("")}</p>` : ""}
    </article>`).join("");
  $("#dots").innerHTML = $$(".card").map(() => "<i></i>").join("");

  // Quả châu
  $("#orns").innerHTML = TEAM.map((m, i) => {
    const [x, y] = ORN_POS[m.nick] || [200, 230], [fx, brim, chin] = ORN_FACE[m.nick] || [50, 28, 106];
    const z = 86 / (chin - brim); // vành mũ ở 6%, cằm ở 92% quả châu
    return `
    <button class="orn" type="button" style="--c:${m.color};--i:${i};left:${x / 4}%;top:${y / 4.4}%" aria-label="Thắp quả châu của ${m.nick}">
      <span class="orn__ball"><img src="${m.img}" style="width:${(z * 100).toFixed(1)}%;left:${(50 - fx * z).toFixed(1)}%;top:${(92 - chin * z).toFixed(1)}%" alt="" decoding="async" /></span>
      <span class="orn__name">${m.nick}</span>
    </button>`;
  }).join("");

  // Mặt cả team ở thư & màn kết
  $("#paperFaces").innerHTML = `<img class="is-santa" src="${SANTA.img}" alt="" decoding="async" />` + TEAM.map((m, i) => `<img src="${m.img}" alt="" style="--i:${i}" decoding="async" />`).join("");
  $("#finaleFaces").innerHTML = `<figure class="is-santa" style="--i:5;--c:${SANTA.color}"><img src="${SANTA.img}" alt="" decoding="async" /><figcaption>${SANTA.nick}</figcaption></figure>` + TEAM.map((m, i) => `<figure style="--i:${i};--c:${m.color}"><img src="${m.img}" alt="" decoding="async" /><figcaption>${m.nick}</figcaption></figure>`).join("");

  // Đèn cây thông: đèn trên dây + đèn rải trong tán + tia lấp lánh trên đồ treo.
  // Gom vào 4 lớp, mỗi lớp nháy một nhịp, để trình duyệt chỉ phải đổi độ mờ 4 lần thay vì cả trăm bóng.
  (() => {
    const layers = ["", "", "", ""];
    let n = 0, seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const light = (x, y, r) => {
      const at = `cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"`;
      layers[n++ % 4] += `<g class="bulb"><circle ${at} r="${(r * 4.2).toFixed(1)}" fill="url(#bulbGlow)"/><circle ${at} r="${r.toFixed(1)}" fill="#fff4cf"/></g>`;
    };
    const glint = (x, y, r) => {
      const k = r * .12;
      layers[n++ % 4] += `<path class="bulb" fill="#fffbe9" d="M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}Z"/>`;
    };
    $$(".garland").forEach((p, gi) => {
      const [x0, y0, cx, cy, x1, y1] = p.getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number);
      const count = [8, 13, 18, 22, 26][gi];
      for (let i = 0; i < count; i++) {
        const t = (i + .5) / count, u = 1 - t;
        light(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1 + 1.5, 2.1);
      }
    });
    for (let i = 0; i < 90; i++) {
      const f = Math.sqrt(rnd()), y = 42 + 326 * f;
      light(200 + (rnd() * 2 - 1) * (12 + 148 * f), y, 1.2 + rnd() * .7);
    }
    [[147, 57], [139, 291], [147, 287], [165, 309], [147, 235], [150, 172], [124, 236], [55, 304], [226, 216], [186, 126], [69, 319], [210, 313], [152, 262], [134, 76], [150, 208], [243, 295], [176, 235], [122, 297]]
      .forEach(([x, y], i) => glint(200 + (x - 150) * 1.46, 26 + (y - 26) * 1.19, 8 + (i % 3) * 2.5));
    $("#bulbs").innerHTML = layers.map((l, i) => `<svg viewBox="0 0 400 440">${i ? "" : '<defs><radialGradient id="bulbGlow"><stop offset="0" stop-color="#ffd67a" stop-opacity=".85"/><stop offset=".4" stop-color="#ffb23e" stop-opacity=".32"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient></defs>'}${l}</svg>`).join("");
  })();

  // Đèn trên dây giăng ngang phố ở màn mở đầu
  (() => {
    const g = $("#streetBulbs"), colors = ["#ffe29a", "#ff8a6e", "#ffe29a", "#8fe0a6", "#ffe29a", "#9ccfff"];
    const layers = ["", "", ""]; // 3 lớp nhấp nháy lệch nhịp, GPU chỉ đổi độ trong suốt
    let n = 0;
    $$(".street-wires path").forEach((p) => {
      const len = p.getTotalLength(), count = Math.round(len / 13);
      for (let i = 0; i < count; i++) {
        const { x, y } = p.getPointAtLength(len * (i + .5) / count), c = colors[n % colors.length];
        layers[n++ % 3] += `<g fill="${c}"><circle cx="${x.toFixed(1)}" cy="${(y + 2.4).toFixed(1)}" r="6" opacity=".18"/><circle cx="${x.toFixed(1)}" cy="${(y + 2.4).toFixed(1)}" r="1.9"/></g>`;
      }
    });
    g.innerHTML = layers.map((b) => `<svg viewBox="0 0 320 380">${b}</svg>`).join("");
  })();

  /* ----------------------------------------------------------
     9. MÀN 0 — NHÀ THỜ: kéo chuông, mở cửa
     ---------------------------------------------------------- */
  const intro = $("#intro"), church = $("#church"), rope = $("#rope"), ropePath = $("#ropePath"), ropeTwist = $("#ropeTwist"), bellEl = $("#bell");
  const ropeState = { pull: 0 };
  let rings = 0, opened = false;

  gsap.set(bellEl, { svgOrigin: "160 107" });
  function renderRope() {
    const scale = 320 / church.offsetWidth;
    const p = ropeState.pull;
    const d = `M168 113 Q192 ${114 + p * scale * .15} 210 140 L210 ${246 + p * scale}`;
    ropePath.setAttribute("d", d); ropeTwist.setAttribute("d", d);
    gsap.set(rope, { y: p });
  }
  function springBack() { gsap.to(ropeState, { pull: 0, duration: 1, ease: "elastic.out(1, .3)", onUpdate: renderRope }); }

  function ring() {
    if (opened) return;
    rings++;
    Music.warmup();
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

    const hint = $("#introHint");
    const msgs = ["Boong! Thêm <b>2 lần</b> nữa nào!", "Boong boong! <b>Một lần</b> cuối thôi…", "Cửa nhà thờ đang mở…"];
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
    .from([".intro__hint", ".intro__note"], { y: 14, opacity: 0, duration: .6, stagger: .1 }, "-=.5")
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
      .to(["#introStage .intro__head", ".intro__hint", ".intro__note"], { opacity: 0, y: -20, duration: .6, stagger: .05 }, 1.1)
      .to("#introStage", { scale: 11, duration: 1.7, ease: "power3.in", transformOrigin: `${ox}px ${oy}px` }, 1.3)
      .to(".intro__flash", { opacity: 1, duration: .8, ease: "power2.in" }, 2.15)
      .add(enterMain, 2.9)
      .to(intro, { autoAlpha: 0, duration: 1.1, ease: "power1.out" }, 2.95)
      .add(() => intro.remove());
  }

  /* ----------------------------------------------------------
     10. VÀO TRANG CHÍNH
     ---------------------------------------------------------- */
  const musicBtn = $("#music"), musicPanel = $("#musicPanel"), musicOpen = $("#musicOpen"), musicPlay = $("#musicPlay"), musicList = $("#musicList");
  function showMusic(on) {
    musicBtn.classList.toggle("is-off", !on);
    musicPlay.classList.toggle("is-on", on);
    $("#musicLabel").textContent = on ? "Đang phát" : "Đang chọn";
    musicPlay.setAttribute("aria-label", on ? "Tạm dừng nhạc" : "Phát nhạc");
  }
  function showTrack(i) {
    const t = Music.list[i];
    $("#musicNow").textContent = $("#musicTitle").textContent = t.title;
    $("#musicArtist").textContent = t.artist;
    musicOpen.setAttribute("aria-label", `Chọn nhạc. Đang chọn: ${t.title}, ${t.artist}`);
    $$("button", musicList).forEach((b, k) => { b.classList.toggle("is-now", k === i); if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    gsap.fromTo("#musicNow", { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
  }
  musicList.innerHTML = Music.list.map((t, i) => `<li><button type="button" data-track="${i}"><i>${i + 1}</i><span><b>${t.title}</b><small>${t.artist}</small></span></button></li>`).join("");
  Music.onChange = showMusic;
  Music.onTrack = showTrack;
  Music.onBlocked = (i) => { const b = $$("button", musicList)[i]; b.classList.add("is-blocked"); b.querySelector("small").textContent = "Bài này không phát được ở đây"; };
  function setMusic(on) {
    if (on) Music.play(); else Music.pause();
    showMusic(on);
  }
  function openMusic(open) {
    if (open === !musicPanel.hidden) return;
    musicPanel.hidden = !open; musicOpen.setAttribute("aria-expanded", String(open));
    if (!open) return;
    gsap.fromTo(musicPanel, { y: -10, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .3, ease: "back.out(1.6)" });
    const now = $(".is-now", musicList); musicList.scrollTop = now.offsetTop - musicList.clientHeight / 2 + now.offsetHeight / 2;
  }
  musicOpen.addEventListener("click", () => openMusic(musicPanel.hidden));
  musicPlay.addEventListener("click", () => setMusic(!Music.playing));
  $$("[data-music]", musicBtn).forEach((b) => b.addEventListener("click", () => { Music.play(); showMusic(true); Music[b.dataset.music](); }));
  musicList.addEventListener("click", (e) => { const b = e.target.closest("[data-track]"); if (b) { Music.play(); showMusic(true); Music.select(+b.dataset.track); } });
  addEventListener("pointerdown", (e) => { if (!e.target.closest("#music")) openMusic(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !musicPanel.hidden) { openMusic(false); musicOpen.focus(); } });
  showTrack(0); showMusic(false);

  // Dây đèn giăng trên đầu màn Merry Christmas + tia lấp lánh quanh chữ.
  // Mỗi thứ gom vào 3 lớp nháy lệch nhịp, trình duyệt chỉ phải đổi độ mờ của lớp.
  (() => {
    const cols = ["#ffd27a", "#ffe2a0", "#ffc252"];
    const swags = [[-20, 8, 150, 96, 320, 34], [320, 34, 600, 104, 880, 34], [880, 34, 1050, 96, 1220, 8]];
    const layers = ["", "", ""];
    let n = 0, caps = "";
    swags.forEach(([x0, y0, cx, cy, x1, y1], s) => {
      const count = s === 1 ? 17 : 10;
      for (let i = 0; i < count; i++) {
        const t = (i + .5) / count, u = 1 - t, c = cols[n % cols.length];
        const x = (u * u * x0 + 2 * u * t * cx + t * t * x1).toFixed(1), y = u * u * y0 + 2 * u * t * cy + t * t * y1;
        caps += `<path d="M${x} ${(y - 1).toFixed(1)}v6" stroke="#2c3468" stroke-width="4"/>`;
        layers[n++ % 3] += `<circle cx="${x}" cy="${(y + 10).toFixed(1)}" r="19" fill="${c}" opacity=".13"/><circle cx="${x}" cy="${(y + 10).toFixed(1)}" r="11" fill="${c}" opacity=".22"/><ellipse cx="${x}" cy="${(y + 10).toFixed(1)}" rx="4.4" ry="6.2" fill="${c}"/><ellipse cx="${x}" cy="${(y + 9).toFixed(1)}" rx="1.8" ry="3" fill="#fff"/>`;
      }
    });
    const wire = swags.map(([a, b, c, d, e, f]) => `M${a} ${b}Q${c} ${d} ${e} ${f}`).join("");
    $("#heroString").innerHTML = `<svg viewBox="0 0 1200 130"><path d="${wire}" fill="none" stroke="#2c3468" stroke-width="2"/>${caps}</svg>` + layers.map((l) => `<svg class="tw" viewBox="0 0 1200 130">${l}</svg>`).join("");

    // [x%, y%, cỡ] trong khung chữ
    const spots = [[5, 6, 28], [13, 8, 20], [35, 40, 20], [47, 8, 30], [54, 12, 22], [66, 24, 26], [75, 20, 28], [20, 38, 18], [30, 92, 20], [43, 76, 22], [82, 44, 20], [97, 58, 26]];
    $("#heroGlints").innerHTML = spots.map(([x, y, r], i) => `<svg viewBox="-10 -10 20 20" style="left:${x}%;top:${y}%;width:${r / 16}em;--i:${i}"><path fill="#fffdf2" d="M0-10L1-1L10 0L1 1L0 10L-1 1L-10 0L-1-1Z"/></svg>`).join("");
  })();

  // Viết tay "Merry Christmas": kéo dần từng nét trong mặt nạ theo đúng thứ tự bút,
  // ngòi bút là đốm sáng chạy theo và rắc tia lấp lánh.
  function writeSign() {
    const svg = $("#heroWrite"), pen = $("#heroPen"), tl = gsap.timeline();
    if (reduceMotion) return tl.from(svg, { opacity: 0, duration: .8 });
    let total = 0;
    const strokes = $$("#heroWrite mask path").map((el) => {
      const len = el.getTotalLength(), s = { el, len, from: total };
      total += len + 45; // nhấc bút giữa hai nét
      el.style.strokeDasharray = `${len} ${len + 200}`;
      el.style.strokeDashoffset = len;
      el.style.visibility = "hidden";
      return s;
    });
    const vb = svg.viewBox.baseVal, st = { d: 0 };
    let cur = 0, lastSpark = 0;
    svg.classList.remove("is-done");
    gsap.set([pen, ".hero__glints"], { opacity: 0 });
    const draw = () => {
      while (cur < strokes.length - 1 && st.d >= strokes[cur + 1].from) {
        strokes[cur].el.style.visibility = "visible"; strokes[cur].el.style.strokeDashoffset = 0; cur++;
      }
      const s = strokes[cur], at = clamp(st.d - s.from, 0, s.len);
      s.el.style.visibility = "visible"; s.el.style.strokeDashoffset = s.len - at;
      const p = s.el.getPointAtLength(at);
      const x = (p.x - vb.x) / vb.width, y = (p.y - vb.y) / vb.height;
      pen.style.left = `${x * 100}%`; pen.style.top = `${y * 100}%`;
      if (st.d - lastSpark > 190) {
        lastSpark = st.d;
        const r = svg.getBoundingClientRect();
        FX.sparkle(r.left + x * r.width, r.top + y * r.height, 2);
      }
    };
    return tl
      .fromTo(".hero__pool", { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: 3, ease: "power1.out" }, 0)
      .to(pen, { opacity: 1, duration: .25 }, 0)
      .to(st, { d: total, duration: 4.6, ease: "sine.inOut", onUpdate: draw }, .15)
      .add(() => {
        svg.classList.add("is-done");
        const r = svg.getBoundingClientRect();
        for (let i = 1; i < 8; i++) FX.sparkle(r.left + r.width * i / 8, r.top + r.height * .55, 7);
      })
      .to(pen, { opacity: 0, scale: 2.4, duration: .5 })
      .fromTo(svg, { scale: 1.035 }, { scale: 1, duration: .8, ease: "back.out(2.5)", immediateRender: false }, "<")
      .to(".hero__glints", { opacity: 1, duration: .8 }, "<.2");
  }

  function enterMain() {
    document.body.classList.remove("is-locked");
    scrollTo(0, 0);
    lenis?.start();
    lenis?.scrollTo(0, { immediate: true });
    ScrollTrigger.refresh();
    Sound.stopBell();
    setMusic(true);
    musicBtn.hidden = false;
    gsap.from(musicBtn, { scale: 0, duration: .6, ease: "back.out(2)", delay: 1 });

    gsap.timeline({ delay: .35 })
      .from(".hero__string", { yPercent: -110, duration: 1.1, ease: "back.out(1.4)" }, 0)
      .from(".hero .kicker", { y: 16, opacity: 0, duration: .6 }, .2)
      .add(writeSign(), .5)
      .from(".hero__lead", { y: 20, opacity: 0, duration: .8 }, 4.4)
      .from(".scroll-cue", { y: 10, opacity: 0, duration: .6 }, "-=.3")
      .from(".hero .village", { yPercent: 40, opacity: 0, duration: 1.4, ease: "power3.out" }, 0);
  }

  /* ----------------------------------------------------------
     11. CUỘN KỂ CHUYỆN (GSAP ScrollTrigger)
     ---------------------------------------------------------- */
  // thanh tiến độ
  gsap.to("#progressFill", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });

  // hero: chữ trôi chậm (parallax)
  gsap.to(".hero__inner", { y: -80, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // --- MÀN 2: chuyến bay ---
  // Cuộn tới mốc nào thì cảnh đó tự diễn trọn vẹn: 5 anh em lần lượt nhảy ra → biến thành tuần lộc → xe tới đón, cả đàn nhảy vào dây kéo → bay.
  // Cuộn ngược lên thì diễn lùi lại. Riêng đoạn bay chạy theo tay cuộn.
  const train = $("#train"), sleighEl = $(".sleigh"), wagonsEl = $(".wagons"), deersEl = $("#deers"), ground = $("#flightGround"), sayEl = $("#broSay"), broCount = $("#broCount");
  const flightTl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: "#flightTrack", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
  });
  flightTl.fromTo(".flight__moon", { scale: .55, y: 120 }, { scale: 1.08, y: -30, duration: 1 }, 0);
  $$("#flightCaps .cap").forEach((cap, i, all) => {
    const a = +cap.dataset.a, b = +cap.dataset.b;
    flightTl.fromTo(cap, { autoAlpha: 0, y: 30, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: .022, ease: "power2.out" }, Math.max(0, a));
    if (i < all.length - 1) flightTl.to(cap, { autoAlpha: 0, y: -30, filter: "blur(6px)", duration: .02, ease: "power2.in" }, b - .02);
  });
  flightTl.fromTo(".flight__tip", { autoAlpha: 0 }, { autoAlpha: 1, duration: .02 }, .76).to(".flight__tip", { autoAlpha: 0, duration: .02 }, .9);
  flightTl.set({}, {}, 1);

  (() => {
    const MARKS = [.17, .23, .29, .35, .41, .57, .665];        // mốc cuộn (0..1) của 5 cú nhảy, biến hình, xe tới
    const TIME = [.95, .95, .95, .95, .95, 2.300, 2.100];      // mỗi cảnh diễn mấy giây
    const FLY = [.76, .95];                                    // đoạn cuộn dành cho chuyến bay
    const bros = $$(".bro").map((el, k) => ({
      el, o: BROS[sleighOrder[k].m.nick], inner: $(".bro__in", el), head: $(".bro__head", el), horn: $(".bro__horn", el), shadow: $(".bro__shadow", el),
      armL: $$(".b-arm--l", el), armR: $$(".b-arm--r", el), legL: $$(".b-leg--l", el), legR: $$(".b-leg--r", el), deer: $$(".deer")[k],
    }));
    const ease = (t) => t * t * (3 - 2 * t), out = (t) => 1 - Math.pow(1 - t, 3), back = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
    const seg = (v, a, d) => clamp((v - a) / d, 0, 1), mix = (a, b, t) => a + (b - a) * t;
    let L = null, S = 0, fly = 0, said = -1, visible = false, lastX = 0, lastS = -1;

    // vị trí đứng của từng người và chỗ của từng chú trong dây kéo
    function layout() {
      const W = $(".flight__stage").clientWidth, H = $(".flight__stage").clientHeight, b = bros[0].el.offsetWidth, h = bros[0].el.offsetHeight;
      const gap = Math.min(b * 1.14, (W - b * 1.25) / 4), tight = gap < b * .9; // màn hẹp: đứng so le hai hàng như chụp ảnh nhóm
      const tw = train.offsetWidth, th = train.offsetHeight, cw = -wagonsEl.offsetLeft; // cw: hai xe quà nối đuôi, dài ra phía trái xe trượt
      const nose = bros[0].deer.offsetWidth * .24; // đầu tuần lộc đi đầu nhô ra khỏi khung
      const whole = (W - 44) / (tw + cw + nose) >= .72; // màn rộng: cả đoàn đứng lọt màn hình. Màn hẹp: xe quà chờ ngoài mép trái, lúc bay mới lướt qua
      const fit = Math.min(1, (W - 44) / (tw + nose + (whole ? cw : 0))), x0 = (W - tw + ((whole ? cw : 0) - nose) * fit) / 2, y0 = H * .72 - th / 2;
      const slots = bros.map((_, k) => ({ x: W / 2 + (k - 2) * gap, y: H * .93 - (tight && k % 2 ? b * .62 : 0) }));
      const from = bros.map(({ deer }, k) => {
        const cx = deersEl.offsetLeft + deer.offsetLeft + deer.offsetWidth / 2, by = deersEl.offsetTop + deer.offsetTop + deer.offsetHeight * .94;
        return { x: (slots[k].x - x0 - tw / 2) / fit + tw / 2 - cx, y: (slots[k].y - y0 - th / 2) / fit + th / 2 - by };
      });
      bros.forEach(({ el }, k) => { el.style.zIndex = tight && k % 2 ? 1 : 2; });
      L = { W, H, b, h, tw, th, cw, fit, x0, y0, slots, from, tight };
      said = -1; lastS = -1;
    }
    const burst = (x, y, n) => { FX.snowBurst(x, y, n); FX.sparkle(x, y, Math.round(n * .8)); };
    const stageTop = () => $(".flight__stage").getBoundingClientRect().top;
    // những thứ chỉ xảy ra một lần khi cảnh chạy tới (tuyết bung, tiếng động)
    function events(a, b) {
      const hit = (t) => a < t && b >= t, top = stageTop();
      bros.forEach((_, k) => {
        const p = L.slots[k];
        if (hit(k + .05)) Sound.pop();
        if (hit(k + .62)) { FX.snowBurst(p.x, top + p.y, 12); Sound.chime(k); }
        if (hit(5 + (.12 * k + .1) / 1.9)) Sound.chime(k + 2);
        if (hit(5 + (.95 + .11 * k + .18) / 1.9)) { burst(p.x, top + p.y - L.b * .7, 16); Sound.pop(); }
      });
      if (hit(6.3)) Sound.whoosh();
      if (hit(6.9)) Sound.sparkle();
    }

    function render(time) {
      const { W, H, b, h, fit, slots, from } = L, still = reduceMotion ? 0 : 1;
      const morph = clamp(S - 5, 0, 1) * 1.9, hitch = clamp(S - 6, 0, 1);
      bros.forEach((r, k) => {
        const q = clamp(S - k, 0, 1), p = slots[k], horn = seg(morph, .12 * k, .35), poof = seg(morph, .95 + .11 * k, .4);
        const show = q > 0 && poof < .5;
        r.el.style.visibility = show ? "visible" : "hidden";
        if (show) {
          const t = Math.min(1, q / .62), land = seg(q, .62, .38), air = Math.pow(Math.sin(Math.PI * Math.min(1, q / .8)), .7);
          const y = (1 - t) * h * 1.7 - 4 * t * (1 - t) * h * .95;
          const squash = land < 1 ? Math.sin(land * Math.PI * 2) * (1 - land) * .2 : 0, breathe = Math.sin(time * 2.600 + k * 1.300) * .012 * land * still;
          const shrink = poof * 2;
          r.el.style.transform = `translate(${p.x - b / 2 - (1 - t) * b * .9}px, ${p.y - h + y}px)`;
          r.inner.style.transform = `rotate(${(1 - t) * -26 + Math.sin(shrink * 18) * 5 * Math.sign(shrink)}deg) scale(${(1 + squash * .7 - breathe) * (1 - shrink * .55)}, ${(1 - squash + breathe) * (1 + shrink * .12)})`;
          r.shadow.style.transform = `translateY(${-y}px) scale(${.35 + .65 * t})`; r.shadow.style.opacity = t * .8;
          const w = Math.sin(time * 6.500 + k) * 13 * land * still, up = Math.max(air, seg(morph, .5 + .11 * k, .4));
          const set = (els, ang, o) => { const v = `rotate(${ang.toFixed(1)} ${o})`; if (els.last !== v) { els.last = v; els.forEach((e) => e.setAttribute("transform", v)); } }; // tay chân đứng yên thì khỏi vẽ lại
          set(r.armL, mix(r.o.arms[0] + (r.o.wave === 0 ? w : 0), 120, up), "42 31"); set(r.armR, mix(r.o.arms[1] + (r.o.wave === 1 ? w : 0), 120, up), "42 31");
          set(r.legL, air * 24, "50 86"); set(r.legR, air * 24, "50 86");
          r.head.style.transform = `rotate(${Math.sin(time * 1.700 + k * 2) * 2.500 * still - air * 6}deg) scale(${1 + Math.sin(Math.PI * horn) * .16})`;
          r.horn.style.opacity = horn > .3 ? 1 : 0;
        }
        // tuần lộc: hiện ra đúng chỗ người vừa đứng, rồi nhảy vào dây kéo
        const born = seg(poof, .5, .5), hop = seg(hitch, .06 + .08 * k, .3), e = ease(hop), f = from[k];
        r.deer.style.opacity = born > 0 ? 1 : 0;
        r.deer.style.translate = `${f.x * (1 - e)}px ${f.y * (1 - e) - 4 * hop * (1 - hop) * H * .2 / fit}px`;
        r.deer.style.scale = mix(1.12, 1, e) * (born < 1 ? .3 + .7 * back(born) : 1);
        r.deer.style.rotate = `${Math.sin(hop * Math.PI * 2) * -14}deg`;
      });
      // đàn vào hàng xong thì xe trượt sà xuống từ góc trái, móc dây
      const come = out(seg(hitch, .32, .52));
      sleighEl.style.translate = `${-(L.x0 + L.tw) / fit * (1 - come)}px ${-H * .45 / fit * (1 - come)}px`;
      sleighEl.style.rotate = `${(1 - come) * 14}deg`;
      deersEl.style.setProperty("--rope", seg(hitch, .86, .14));
      train.classList.toggle("is-ground", S < 6.9);
      train.style.pointerEvents = S >= 7 ? "auto" : "none";
      // đường bay: nhấc lên khỏi mặt tuyết, lướt ngang mặt trăng rồi vút ra góc phải
      const P = [[L.x0, L.y0], [L.x0 + W * .03, H * .5 - L.th / 2], [L.x0 + W * .24, H * .46 - L.th / 2], [W + 90 + L.cw, H * .2 - L.th / 2]], u = 1 - fly;
      const at = (i) => u * u * u * P[0][i] + 3 * u * u * fly * P[1][i] + 3 * u * fly * fly * P[2][i] + fly * fly * fly * P[3][i];
      gsap.set(train, { x: at(0), y: at(1), rotation: -12 * ease(seg(fly, 0, .3)), scale: mix(fit, 1, ease(seg(fly, 0, .6))) });
      ground.style.transform = `translateY(${ease(seg(fly, .1, .5)) * 110}%)`;

      // bóng thoại của người vừa nhảy ra
      const idx = S < 5.030 ? Math.floor(S - .7) : -1;
      if (idx !== said) {
        said = idx; sayEl.classList.remove("is-on");
        if (idx >= 0) {
          sayEl.textContent = bros[idx].o.say;
          const p = slots[idx], w = sayEl.offsetWidth, left = clamp(p.x - w / 2, 12, W - w - 12), headTop = (k) => slots[k].y - h - bros[k].head.offsetHeight * .93;
          const top = (L.tight && idx ? Math.min(headTop(1), headTop(idx)) : headTop(idx)) - sayEl.offsetHeight - 8; // hai hàng: nói phía trên hàng sau, khỏi che mặt ai
          sayEl.style.left = left + "px"; sayEl.style.top = top + "px"; sayEl.style.setProperty("--tail", clamp(p.x - left, 18, w - 18) + "px");
          sayEl.classList.add("is-on");
        }
      }
      const n = String(clamp(Math.floor(S + .4), 0, 5)); if (broCount.textContent !== n) broCount.textContent = n;
    }

    ScrollTrigger.create({ trigger: "#flightTrack", start: "top bottom", end: "bottom top", onToggle: (s) => (visible = s.isActive) });
    ScrollTrigger.addEventListener("refresh", () => { layout(); render(0); });
    layout(); render(0);
    tickers.push((time, k) => {
      const p = flightTl.scrollTrigger.progress, goal = MARKS.filter((m) => p >= m).length, before = S;
      if (!visible && S === goal) return;
      if (reduceMotion || !visible) S = goal;
      else if (S < goal || (S > goal && fly < .01)) {
        const dir = Math.sign(goal - S), at = clamp(dir > 0 ? Math.floor(S + 1e-6) : Math.ceil(S - 1e-6) - 1, 0, 6), hurry = 1 + Math.max(0, Math.abs(goal - S) - 1) * .7;
        const next = S + dir * k / 60 / TIME[at] * hurry * (dir < 0 ? 1.8 : 1), edge = dir > 0 ? at + 1 : at;
        S = dir > 0 ? Math.min(next, edge) : Math.max(next, edge);
        if (dir > 0) events(before, S);
      }
      const want = S >= 7 ? clamp((p - FLY[0]) / (FLY[1] - FLY[0]), 0, 1) : 0;
      fly = visible && !reduceMotion ? fly + (want - fly) * (1 - Math.pow(.88, k)) : want;
      if (Math.abs(want - fly) < .0005) fly = want;
      if (S === lastS && (S === 0 || S === 7) && fly === want && lastX === fly) return; // đứng yên thì khỏi vẽ lại
      const moving = Math.abs(fly - lastX) > .0004 || (S > 6.35 && S < 6.8); lastX = fly; lastS = S;
      render(time);
      if (visible && moving && fly < .99) { // vệt sáng sau xe trượt
        const r = [...wagonsEl.children, sleighEl].map((e) => e.getBoundingClientRect()).find((r) => r.left > -r.width * .3) || sleighEl.getBoundingClientRect(), ex = r.left + r.width * .08, ey = r.top + r.height * .9; // từ xe cuối cùng còn thấy trên màn hình
        for (let i = 0; i < 3; i++) FX.add({ x: ex + rand(-6, 6), y: ey + rand(-10, 10), vx: rand(-1.2, -.2), vy: rand(-.3, .6), g: .01, decay: rand(.012, .022), size: rand(1.5, 3.2), type: Math.random() < .4 ? "star" : "dot", color: pick(["#fff", "#ffd27a", "#fff2c4", "#6fd2ff"]), rot: rand(0, 3), drag: .98 });
      }
    });
  })();

  // bấm vào xe: ông già Noel chào + rơi quà
  train.addEventListener("click", () => {
    const b = $("#trainBubble");
    gsap.timeline().fromTo(b, { scale: 0, opacity: 0, rotation: -10 }, { scale: 1, opacity: 1, rotation: 0, duration: .5, ease: "back.out(2.5)" }).to(b, { scale: 0, opacity: 0, duration: .3, delay: 1.3 });
    gsap.fromTo(".deer__head", { rotation: 6 }, { keyframes: [{ rotation: -10 }, { rotation: 14 }, { rotation: 6 }], duration: .6, stagger: .06 });
    const r = $(".sleigh").getBoundingClientRect();
    FX.pop(r.left + r.width * .3, r.top + r.height * .4, GIFT_SET, 12, 3);
    FX.sparkle(r.left + r.width * .5, r.top + r.height * .3, 18);
    for (const w of wagonsEl.children) { const q = w.getBoundingClientRect(); if (q.right > 0) FX.pop(q.left + q.width * .45, q.top + q.height * .35, GIFT_SET, 7, 3); }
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
      onUpdate: (s) => setActive(Math.round(s.progress * (cards.length - 1))),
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

  $("#santaFace").addEventListener("click", (e) => {
    e.stopPropagation(); Sound.chime(4);
    const face = e.currentTarget, r = face.getBoundingClientRect();
    gsap.fromTo(face, { scaleX: 1.1, scaleY: .9 }, { scaleX: 1, scaleY: 1, duration: .8, ease: "elastic.out(1.2, .3)" });
    FX.pop(r.left + r.width / 2, r.top + r.height * .3, GIFT_SET, 12, 3);
    FX.sparkle(r.left + r.width / 2, r.top + r.height * .4, 16);
  });

  // --- MÀN 4: cây thông ---
  const tree = $("#tree");
  gsap.set(".tree__art", { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set(".draw", { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(".bulb", { opacity: 0 });
  gsap.set(".orn", { y: -60, opacity: 0 });
  gsap.set("#topper", { opacity: 0, scale: .3 });
  gsap.timeline({ scrollTrigger: { trigger: tree, start: "top 75%" } })
    .to(".tree__art", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut" })
    .to(".garland", { strokeDashoffset: 0, duration: 1, stagger: .15, ease: "power1.inOut" }, "-=.5")
    .to(".bulb", { opacity: 1, duration: .25, stagger: .008 }, "-=.6")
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
  // 6 mẫu giấy gói nằm chung một ảnh: hàng trên là thân hộp, hàng dưới là nắp
  $("#giftGrid").innerHTML = Array.from({ length: 6 }, (_, i) => `
    <button class="gift" type="button" style="--i:${i}" aria-label="Mở hộp quà số ${i + 1}">
      <span class="gift__box" aria-hidden="true"></span><span class="gift__lid" aria-hidden="true"></span><span class="gift__shine" aria-hidden="true"></span>
      ${[[24, 20, 1], [78, 34, .7], [70, 74, .8]].map(([x, y, s], k) => `<svg class="gift__glint" viewBox="-10 -10 20 20" aria-hidden="true" style="left:${x}%;top:${y}%;width:${17 * s}%;--k:${k}"><path fill="#fffdf2" d="M0-10L1-1L10 0L1 1L0 10L-1 1L-10 0L-1-1Z"/></svg>`).join("")}
    </button>`).join("");
  gsap.from(".gift", { y: 80, scale: .5, opacity: 0, rotation: () => rand(-20, 20), duration: .9, stagger: .08, ease: "back.out(1.8)", scrollTrigger: { trigger: "#giftGrid", start: "top 85%" } });

  // ---- tên người xem + thiệp quà (lưu trên máy bằng localStorage) ----
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem("lhx-" + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("lhx-" + k, JSON.stringify(v)); } catch (e) {} },
  };
  const nameInput = $("#nameInput"), gcard = $("#gcard"), giftStatus = $("#giftStatus"), gifts = $$(".gift");
  store.set("name", null);
  let viewerName = "";
  function applyName() {
    $("#greetName").textContent = viewerName ? `${viewerName} và cả` : "Anh, Chị, Em";
    $("#voucherName").textContent = viewerName || "bạn";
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
    if (viewerName && picked) pool("my_gift", { p_name: viewerName }).catch(() => {}); // bốc xong mới ghi tên thì cập nhật vào kho
    if (viewerName) say(picked ? `Đã ghi tên ${viewerName} lên thiệp rồi nha.` : `Chào ${viewerName}! Giờ chọn một hộp quà nào.`);
  });
  // Mã riêng của máy này, để kho quà nhớ máy nào đã bốc món gì
  let device = store.get("device");
  if (!device) {
    const h = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    device = h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5"); store.set("device", device);
  }
  async function pool(fn, args) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
    try {
      const res = await fetch(POOL.url + fn, { method: "POST", signal: stop.signal, headers: { apikey: POOL.key, "Content-Type": "application/json" }, body: JSON.stringify({ p_device: device, ...args }) });
      if (!res.ok) throw new Error("Kho quà trả lỗi " + res.status);
      return await res.json();
    } finally { clearTimeout(t); }
  }
  // Sáu tấm phiếu quà, thứ tự khớp với sáu hộp: giấy gói, cành thông và cảnh tuyết nằm trong img/art (paper, garland, scene + số 0..5)
  const CARDS = [
    { wish: "Giáng sinh rực rỡ", ink: "#a5121f" }, { wish: "Giáng sinh an lành", ink: "#14513a" }, { wish: "Giáng sinh ấm áp", ink: "#8d1c18" },
    { wish: "Giáng sinh lấp lánh", ink: "#234a86" }, { wish: "Giáng sinh dịu dàng", ink: "#7c1326" }, { wish: "Giáng sinh rộn ràng", ink: "#1c5a3d" },
  ];
  // Mỗi máy chỉ bốc một món, tải lại trang vẫn ra đúng thiệp cũ
  let picked = null, drawing = false;

  function say(text) {
    giftStatus.hidden = false; giftStatus.textContent = text;
    gsap.fromTo(giftStatus, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .4 });
  }
  function fillCard() {
    const t = CARDS[picked.box];
    gcard.style.setProperty("--i", picked.box);
    gcard.style.setProperty("--ink", t.ink);
    for (const [v, f] of [["paper", "paper#"], ["garland", "garland#"], ["garland-m", "garland#m"], ["scene", "scene#"], ["scene-m", "scene#m"]])
      gcard.style.setProperty("--" + v, `url("${new URL(`img/art/${f.replace("#", picked.box)}.webp`, document.baseURI)}")`);
    $("#cardWish").textContent = t.wish;
    $("#fortuneText").replaceChildren(...FORTUNES[picked.fortune].map((line) => Object.assign(document.createElement("span"), { textContent: line })));
    $("#voucherGift").textContent = picked.gift;
    $("#voucherSweet").hidden = !picked.snack; $("#voucherSweet").textContent = picked.snack ? "+ " + picked.snack : "";
    $("#voucherBonus").hidden = !picked.bonus || !VOUCHER.enabled; $("#bonusGift").textContent = picked.bonus || ""; // ôm, cà phê, ăn trưa cùng CEO: chỉ vài người có
    $("#voucherHow").textContent = VOUCHER.how;
    $("#voucherCode").textContent = picked.code;
    $(".gcard__gift").hidden = !VOUCHER.enabled;
    applyName();
    gcard.hidden = false; $("#voucherSave").hidden = false;
  }
  function lockOthers() {
    gifts.forEach((g, i) => {
      if (i === picked.box) { g.classList.add("is-open"); g.setAttribute("aria-label", "Hộp quà bạn đã mở"); }
      else { g.classList.add("is-locked"); g.setAttribute("aria-disabled", "true"); }
    });
  }
  const SECRET = "Năm hộp còn lại xin được giữ bí mật!";
  function toCard() {
    const y = gcard.getBoundingClientRect().top + scrollY - Math.max(48, (innerHeight - gcard.offsetHeight - 40) / 2); // chừa chỗ cho cành thông
    if (lenis) lenis.scrollTo(y, { duration: 1.3 }); else scrollTo({ top: y, behavior: "smooth" });
  }
  applyName();
  function restore(got) {
    picked = got; picked.fortune %= FORTUNES.length;
    if (!viewerName) viewerName = got.name || "";
    fillCard(); lockOthers(); gsap.set(gifts[picked.box].querySelector(".gift__lid"), { opacity: 0 });
    giftStatus.hidden = false; giftStatus.textContent = `Đây là món quà bạn đã bốc. ${SECRET}`;
    ScrollTrigger.refresh();
  }
  if (store.get("drew")) pool("my_gift", {}).then((got) => { if (got && !picked && !drawing) restore(got); else if (!got) store.set("drew", null); }).catch(() => {});

  // ---- Tải ảnh thiệp: vẽ lại thiệp lên canvas rồi xuất PNG ----
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  async function renderCard() {
    if (!picked) return null;
    const F = '"Be Vietnam Pro", system-ui, sans-serif', S = '"Dancing Script", cursive', b = picked.box, t = CARDS[b];
    await Promise.all(["500 30px", "700 30px", "800 30px"].map((w) => document.fonts.load(`${w} "Be Vietnam Pro"`)).concat(document.fonts.load('700 60px "Dancing Script"'))).catch(() => {});
    const [logo, village, treat, seal, garland, shine, scene, paper, ...faces] = await Promise.all(["img/logo-lighthuman-hd.png", ...["village", "treat", "seal", `garland${b}`, "shine", `scene${b}`, `paper${b}`].map((k) => `img/art/${k}.webp`), ...TEAM.map((m) => m.img)].map(loadImg));
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    // nền đêm + sao + phố Noel
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#070b1f"); bg.addColorStop(1, "#141b4d");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 170; i++) { c.globalAlpha = rand(.2, .9); c.fillStyle = "#fff"; c.beginPath(); c.arc(rand(0, W), rand(0, H), rand(.6, 2.4), 0, 6.283); c.fill(); }
    c.globalAlpha = 1;
    c.drawImage(village, (W - 1340) / 2, H - 290, 1340, 1340 * village.height / village.width);
    c.drawImage(logo, W / 2 - 118, 24, 236, 236 * 240 / 570);
    c.textAlign = "center"; c.fillStyle = "#ffe7ae"; c.shadowColor = "#ffb34a"; c.shadowBlur = 24;
    c.font = `700 66px ${S}`; c.fillText("Merry Christmas 2026", W / 2, 202); c.shadowBlur = 0;

    // tấm vé vẽ riêng ra một lớp để bấm răng cưa hai mép
    const x = 48, y = 262, w = W - 96, bonus = VOUCHER.enabled && picked.bonus, h = bonus ? 836 : 758, e = 15, split = w * .75;
    const tk = document.createElement("canvas"); tk.width = w; tk.height = h; const k = tk.getContext("2d");
    k.beginPath(); k.roundRect(0, 0, w, h, 26); k.clip();
    for (let yy = 0; yy < h; yy += 240) for (let xx = 0; xx < w; xx += 240) k.drawImage(paper, xx, yy, 240, 240);
    k.beginPath(); k.roundRect(e, e, w - 2 * e, h - 2 * e, 14); k.clip();
    const cream = k.createLinearGradient(0, 0, w, h); cream.addColorStop(0, "#fffaf0"); cream.addColorStop(1, "#ffeec9");
    k.fillStyle = cream; k.fillRect(0, 0, w, h);
    k.save(); k.beginPath(); k.rect(split, 0, w, h); k.clip(); k.strokeStyle = t.ink; k.globalAlpha = .15; k.lineWidth = 12;
    for (let q = split - h; q < w; q += 34) { k.beginPath(); k.moveTo(q, h); k.lineTo(q + h, 0); k.stroke(); } k.restore();
    k.save(); k.strokeStyle = t.ink; k.globalAlpha = .55; k.lineWidth = 3; k.setLineDash([12, 10]); k.beginPath(); k.moveTo(split, e); k.lineTo(split, h); k.stroke(); k.restore();
    const sw = w - 2 * e, sh = sw * 170 / 760; k.drawImage(scene, e, h - e - sh, sw, sh);
    // chữ
    const lx = 58, iw = split - lx - 34, ty = VOUCHER.enabled ? 0 : 50;
    k.fillStyle = t.ink; k.font = `700 74px ${S}`; k.fillText(t.wish, lx - 4, 172 + ty);
    k.font = `500 29px ${F}`; k.fillStyle = "#5c4a36"; k.fillText("Phiếu quà dành cho ", lx, 222 + ty); const lw = k.measureText("Phiếu quà dành cho ").width;
    k.font = `800 29px ${F}`; k.fillStyle = t.ink; k.fillText(viewerName || "bạn", lx + lw, 222 + ty, iw - lw);
    // hai câu lục bát, cỡ chữ thu nhỏ tới khi câu tám nằm gọn một dòng
    const verse = FORTUNES[picked.fortune]; let fs = 40;
    do k.font = `700 ${fs}px ${F}`; while (Math.max(...verse.map((line) => k.measureText(line).width)) > iw && --fs > 20);
    k.fillStyle = "#6b5a45"; k.font = `500 26px ${F}`; k.fillText("Lời chúc Giáng sinh", lx, 290 + ty);
    k.fillStyle = "#33251a"; k.font = `700 ${fs}px ${F}`; verse.forEach((line, i) => k.fillText(line, lx, 346 + ty + i * fs * 1.55));
    if (VOUCHER.enabled) {
      k.drawImage(treat, lx - 8, 450, 88, 88);
      k.fillStyle = "#33251a"; let gs = 32; do k.font = `800 ${gs}px ${F}`; while (k.measureText(picked.gift).width > iw - 98 && --gs > 20); k.fillText(picked.gift, lx + 98, 474, iw - 98);
      const snack = picked.snack ? "+ " + picked.snack : ""; let ss = 24;
      do k.font = `700 ${ss}px ${F}`; while (k.measureText(snack).width > iw - 98 && --ss > 16);
      k.fillText(snack, lx + 98, 507);
      k.fillStyle = "#6b5a45"; k.font = `500 21px ${F}`; k.fillText(VOUCHER.howImage, lx + 98, snack ? 537 : 508, iw - 98);
      if (bonus) { // dải thưởng thêm, thiệp cao hơn một chút để có chỗ
        k.fillStyle = t.ink; k.beginPath(); k.roundRect(lx - 6, 560, iw + 12, 54, 8); k.fill();
        k.strokeStyle = "#ffe39a"; k.lineWidth = 2; k.beginPath(); k.roundRect(lx - 2, 564, iw + 4, 46, 6); k.stroke();
        k.fillStyle = "#ffe39a"; k.font = `700 32px ${S}`; k.fillText("Thưởng thêm", lx + 14, 597); const bx = lx + 28 + k.measureText("Thưởng thêm").width;
        k.fillStyle = "#fff6df"; let bs = 25; do k.font = `800 ${bs}px ${F}`; while (k.measureText(bonus).width > lx + iw - 12 - bx && --bs > 16); k.fillText(bonus, bx, 596, lx + iw - 12 - bx);
      }
    }
    // cuống vé: mã + con dấu
    const rx = split + (w - e - split) / 2;
    k.save(); k.translate(rx, 252); k.rotate(-Math.PI / 2); k.textAlign = "center"; k.fillStyle = t.ink; k.font = "800 46px ui-monospace, Consolas, monospace"; k.fillText(picked.code, 0, 16); k.restore();
    k.drawImage(seal, rx - 62, 376, 124, 124); k.textAlign = "center"; k.fillStyle = t.ink; k.font = `800 24px ${F}`; k.fillText("Ma Cà Tưng", rx, 532);
    k.globalCompositeOperation = "destination-out";
    const hole = document.createElement("canvas"); hole.width = w; hole.height = h; const q = hole.getContext("2d");
    for (let yy = 34; yy < h - 20; yy += 30) for (const xx of [0, w]) { q.beginPath(); q.arc(xx, yy, 8, 0, 6.283); q.fill(); }
    k.drawImage(hole, 0, 0);
    c.save(); c.shadowColor = "#000b"; c.shadowBlur = 44; c.shadowOffsetY = 20; c.drawImage(tk, x, y); c.restore();
    const gw = w * 800 / 760, gx = W / 2 - gw / 2, gh = gw / 8;
    c.drawImage(garland, gx, y - 44, gw, gh); c.drawImage(shine, gx, y - 44, gw, gh);

    // 5 chú tuần lộc + link
    const fh = 104, gap = 6, ws = faces.map((im) => fh * im.width / im.height);
    let fx = W / 2 - (ws.reduce((p, v) => p + v, 0) + gap * 4) / 2;
    faces.forEach((im, i) => { c.drawImage(im, fx, y + h + 18, ws[i], fh); fx += ws[i] + gap; });
    c.textAlign = "center"; c.fillStyle = "#e6ecff"; c.font = `700 24px ${F}`; c.fillText("lighthuman-noel.vercel.app", W / 2, H - 16);
    return await new Promise((res) => cv.toBlob(res, "image/png"));
  }

  const vmodal = $("#vmodal"), vmodalImg = $("#vmodalImg");
  let voucherUrl = null, voucherFile = null;
  const isPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  $("#voucherSave").addEventListener("click", async () => {
    const btn = $("#voucherSave"); btn.disabled = true;
    try {
      const blob = await renderCard(); if (!blob) throw new Error("no image");
      const name = `thiep-noel-${picked.code}.png`, dl = $("#vmodalDl");
      voucherFile = new File([blob], name, { type: "image/png" });
      if (voucherUrl) URL.revokeObjectURL(voucherUrl);
      voucherUrl = URL.createObjectURL(blob);
      vmodalImg.src = dl.href = voucherUrl; dl.download = name;
      let share = false; try { share = isPhone && !!navigator.canShare?.({ files: [voucherFile] }); } catch (e) {}
      $("#vmodalShare").hidden = !share;
      vmodal.hidden = false; lenis?.stop();
      gsap.fromTo(".vmodal__box", { y: 30, scale: .92, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .5, ease: "back.out(1.7)" });
      Sound.sparkle();
      if (!isPhone) dl.click(); // máy tính (kể cả máy có cảm ứng): tải thẳng. Điện thoại, Zalo, Messenger: hiện ảnh để tự bấm hoặc nhấn giữ
    } catch (e) {
      console.error(e); say("Chưa tạo được ảnh thiệp. Bạn bấm lại, hoặc chụp màn hình tấm thiệp giúp nha!");
    } finally { btn.disabled = false; }
  });
  // bảng chia sẻ của điện thoại chỉ mở khi người xem tự bấm, không bắt nút tải phải chờ
  $("#vmodalShare").addEventListener("click", () => { navigator.share({ files: [voucherFile], title: "Thiệp Giáng sinh" }).catch(() => {}); });
  const closeModal = () => { vmodal.hidden = true; lenis?.start(); };
  $("#vmodalClose").addEventListener("click", closeModal);
  vmodal.addEventListener("click", (e) => { if (e.target === vmodal) closeModal(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !vmodal.hidden) closeModal(); });

  gifts.forEach((g, i) => g.addEventListener("click", async () => {
    if (drawing) return;
    if (picked) { // đã bốc rồi: hộp của mình thì đưa tới thiệp, hộp khác thì lắc đầu
      if (i === picked.box) { toCard(); return; }
      gsap.fromTo(g, { x: 0 }, { keyframes: [{ x: -6 }, { x: 6 }, { x: -4 }, { x: 4 }, { x: 0 }], duration: .4, ease: "none" });
      say(`Mỗi người chỉ được mở một hộp thôi nha. ${SECRET}`);
      return;
    }
    let fortune = Math.floor(Math.random() * FORTUNES.length);
    const lastF = store.get("lastFortune");
    if (FORTUNES.length > 1 && fortune === lastF) fortune = (fortune + 1 + Math.floor(Math.random() * (FORTUNES.length - 1))) % FORTUNES.length;
    store.set("lastFortune", fortune);
    drawing = true;
    const wait = gsap.to(g, { keyframes: [{ rotation: -4 }, { rotation: 4 }, { rotation: 0 }], duration: .45, ease: "none", repeat: -1 });
    let got = null;
    try { got = await pool("draw_gift", { p_name: viewerName, p_box: i, p_fortune: fortune }); } catch (e) {}
    wait.kill(); gsap.set(g, { rotation: 0 }); drawing = false;
    if (!got) { say("Mạng hơi chập chờn, hộp chưa mở được. Bạn bấm lại giúp ông già Noel nha!"); return; }
    if (got.empty) { say("Ông già Noel phát hết quà mất rồi! Hẹn bạn Giáng sinh năm sau nha."); return; }
    store.set("drew", true);
    if (got.box !== i) { restore(got); toCard(); return; } // máy này đã bốc trước đó rồi
    picked = got; picked.fortune %= FORTUNES.length;
    // tải sẵn hình của tấm phiếu trong lúc hộp còn đang lắc
    const m = matchMedia("(max-width: 760px)").matches ? "m" : "";
    [`paper${i}`, `garland${i}${m}`, `scene${i}${m}`, `shine${m}`, "bows", "treat", "seal"].forEach((k) => { new Image().src = `img/art/${k}.webp`; });
    const lid = g.querySelector(".gift__lid"), box = g.querySelector(".gift__box"), inner = $(".gcard__in");
    gsap.timeline()
      .to(g, { keyframes: [{ rotation: -8 }, { rotation: 8 }, { rotation: -6 }, { rotation: 6 }, { rotation: 0 }], duration: .6, ease: "none" })
      .add(() => {
        Sound.pop(); setTimeout(() => Sound.sparkle(), 120);
        lockOthers(); say(SECRET);
        const r = g.getBoundingClientRect();
        FX.confetti(r.left + r.width / 2, r.top + r.height * .35, 40, 8);
        FX.sparkle(r.left + r.width / 2, r.top + r.height * .35, 16);
      })
      .to(lid, { y: -70, x: rand(-20, 20), rotation: rand(-35, 35), opacity: 0, duration: .7, ease: "power2.out" })
      .to(box, { scaleY: .92, transformOrigin: "50% 100%", duration: .12, yoyo: true, repeat: 1 }, "<")
      .add(() => { // thiệp bay ra khỏi hộp, vừa bay vừa lật mặt
        fillCard(); ScrollTrigger.refresh();
        const a = g.getBoundingClientRect(), b = inner.getBoundingClientRect();
        toCard();
        gsap.fromTo(inner, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height * .4 - b.top - b.height / 2, scale: .12, rotationY: reduceMotion ? 0 : -180, rotationZ: -8 },
          { x: 0, y: 0, scale: 1, rotationY: 0, rotationZ: 0, duration: 1.7, ease: "power3.inOut", clearProps: "transform", onComplete: () => {
            const r = inner.getBoundingClientRect();
            FX.confetti(r.left + r.width / 2, r.top + 40, 60, 11); Sound.arp();
          } });
        gsap.fromTo("#voucherSave", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay: 1.7 });
      }, "-=.35");
  }));

  // --- MÀN 6: thư từ Bắc Cực ---
  const paper = $("#paper"), paperBody = $(".paper__body"), envBack = $(".env__back");
  gsap.set(paper, { yPercent: -50, y: () => envBack.offsetHeight * .06 });
  gsap.set("#flap", { transformPerspective: 1100 });
  gsap.set(paperBody, { height: envBack.offsetHeight * .36 });   // phần giấy trắng còn nằm trong phong bì
  gsap.set(".paper__body > *", { opacity: 0, y: 14 });
  const flapHitsTitle = () => { const t = $(".letter__title"); return envBack.offsetTop - envBack.offsetHeight * .64 < t.offsetTop + t.offsetHeight; };
  const paperFull = () => paper.offsetHeight - paperBody.offsetHeight + paperBody.scrollHeight;
  gsap.timeline({ scrollTrigger: { trigger: "#letterTrack", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true } })
    .to("#letterHint", { autoAlpha: 0, duration: .04 }, .03)
    .to("#seal", { scale: 1.7, rotation: -40, autoAlpha: 0, duration: .07, ease: "power2.in" }, .03)
    .to("#flap", { rotationX: 180, duration: .2, ease: "power1.inOut" }, .07)
    // nắp vừa dựng đứng thì đổi sang mặt lót xanh bên trong
    .set("#flap", { zIndex: 0 }, .17).set(".env__cover", { autoAlpha: 0 }, .17).set(".env__lining", { autoAlpha: 1 }, .17)
    .to(paper, { y: () => -envBack.offsetHeight * .34, duration: .22, ease: "power2.out" }, .28)
    // màn hình thấp: nắp mở lên sẽ chạm tiêu đề nên cho tiêu đề mờ đi trước
    .to(".letter__title", { autoAlpha: 0, y: -40, duration: .06 }, flapHitsTitle() ? .1 : .52)
    .to([".env__back", ".env__front", "#flap"], { y: () => innerHeight * 1.1, duration: .16, ease: "power2.in" }, .53)
    .to(paper, { y: () => -innerHeight * .06, scale: () => Math.min(1, (innerHeight - 36) / paperFull()), duration: .26, ease: "power2.inOut" }, .56)
    .to(paperBody, { height: "auto", duration: .26, ease: "power2.inOut" }, .58)
    .to(".paper__body > *", { opacity: 1, y: 0, duration: .1, stagger: .03 }, .7)
    .set({}, {}, 1);

  /* ----------------------------------------------------------
     12. TIÊU ĐỀ CÁC MÀN: chữ bay vào từng ký tự (SplitText)
     ---------------------------------------------------------- */
  document.fonts.ready.then(() => {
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
    let dots = [], rockets = [], bursts = [], startTime = 0, autoTimer = null;
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 1.5); // pháo bông vốn mềm, 1.5 là đủ nét mà nhẹ máy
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
      setTimeout(() => { launch(W * .25, H * .25, "peony"); }, 400);
      setTimeout(() => { launch(W * .75, H * .2, "ring"); }, 900);
      setTimeout(() => { launch(W * .5, H * .14, "lighthuman"); }, 1500);
      autoTimer = setInterval(() => { if (visible && !document.hidden) launch(...spot()); }, 2400);
    }
    // ---- pháo bông: mỗi chùm là một quả cầu tia sáng, vị trí tính thẳng theo thời gian nên đuôi sáng luôn mượt
    const FIRE = ["#ff5468", "#ffc65c", "#5fe39c", "#69bdff", "#cf96ff", "#ff9148", "#ff86c0"], glows = {};
    // chỗ nổ: hai bên và phía trên phần đang nhìn thấy, để chữ ở giữa vẫn dễ đọc
    function spot() {
      const top = Math.max(0, -sec.getBoundingClientRect().top), side = Math.random();
      return [side < .42 ? rand(W * .1, W * .34) : side < .84 ? rand(W * .66, W * .9) : rand(W * .4, W * .6), Math.min(H * .7, top + innerHeight * rand(.14, .44))];
    }
    function glow(col) { // đốm sáng mềm, vẽ sẵn một lần cho mỗi màu
      if (glows[col]) return glows[col];
      const g = document.createElement("canvas"); g.width = g.height = 64;
      const x = g.getContext("2d"), q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, "#fff"); q.addColorStop(.16, col); q.addColorStop(.42, col + "55"); q.addColorStop(1, col + "00");
      x.fillStyle = q; x.fillRect(0, 0, 64, 64);
      return (glows[col] = g);
    }
    const reach = () => clamp(Math.min(W * .5, innerHeight * .46), 170, 460);
    function launch(tx, ty, kind = pick(["peony", "peony", "willow", "ring", "crackle", "heart", "lighthuman"])) {
      if (kind === "lighthuman") { // giữ cả logo nằm trọn trong màn hình
        const [w, h] = lhSize(), top = Math.max(0, -sec.getBoundingClientRect().top);
        if (lhSide()) { tx = tx < W / 2 ? w / 2 + 16 : W - w / 2 - 16; ty = Math.max(ty, top + h / 2 + 70); }
        else { const a = logoBox.getBoundingClientRect(), s = sec.getBoundingClientRect(); tx = a.left - s.left + a.width / 2; ty = a.top - s.top + a.height / 2; }
      }
      const y0 = Math.min(H, innerHeight - sec.getBoundingClientRect().top) + 10;
      rockets.push({ x0: tx + rand(-60, 60), y0: Math.max(y0, ty + 160), tx, ty, t0: performance.now() / 1000, dur: rand(.85, 1.1), col: pick(FIRE), kind });
    }
    // logo LightHuman lấy thẳng từ file logo: chữ trắng, biểu tượng vàng
    let lhNorm = null;
    // máy tính: nổ ở khoảng trống hai bên chữ; điện thoại hẹp thì nổ ngay trên logo của trang, tia sáng ghép lại đúng logo đó
    const lhSide = () => (W - 620) / 2 - 24 >= 200;
    const lhSize = () => { const w = lhSide() ? Math.min(520, (W - 620) / 2 - 24) : logoBox.offsetWidth; return [w, w * logoImg.naturalHeight / logoImg.naturalWidth]; };
    function lhPts(w) {
      if (!lhNorm) {
        lhNorm = [[], []];
        const oc = document.createElement("canvas"), ow = 600, oh = Math.round(ow * logoImg.naturalHeight / logoImg.naturalWidth); oc.width = ow; oc.height = oh;
        const ox = oc.getContext("2d"); ox.drawImage(logoImg, 0, 0, ow, oh);
        try {
          const d = ox.getImageData(0, 0, ow, oh).data;
          const all = [];
          for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
            const o = (y * ow + x) * 4;
            if (d[o + 3] > 120 && !(x > ow * .715 && y > oh * .66)) all.push([x, y, d[o] > 170 && d[o + 2] < 160 ? 1 : 0]); // bỏ dòng chữ nhỏ, đốm sáng không đủ nét
          }
          // rải đốm đều tay, cách nhau một khoảng, nên nét mảnh của chữ vẫn đủ
          for (let i = all.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [all[i], all[j]] = [all[j], all[i]]; }
          const used = new Uint8Array(ow * oh), solid = (x, y) => x >= 0 && y >= 0 && x < ow && y < oh && d[(y * ow + x) * 4 + 3] > 120;
          for (const [x, y, g] of all) {
            if (used[y * ow + x] || (g && !(solid(x - 2, y) && solid(x + 2, y) && solid(x, y - 2) && solid(x, y + 2)))) continue; // chừa khe giữa các nếp gấp của biểu tượng
            const gap = 5;
            for (let v = Math.max(0, y - gap); v <= Math.min(oh - 1, y + gap); v++) for (let u = Math.max(0, x - gap); u <= Math.min(ow - 1, x + gap); u++) if ((u - x) ** 2 + (v - y) ** 2 < gap * gap) used[v * ow + u] = 1;
            lhNorm[g].push([(x - ow / 2) / ow, (y - oh / 2) / ow, rand(0, 6.283), rand(3, 9), rand(0, 1)]);
          }
        } catch (e) { /* mở bằng file:// thì không đọc được điểm ảnh, chỉ còn chùm pháo hoa thường */ }
      }
      return lhNorm.map((l) => l.map(([a, b, ...r]) => [a * w, b * w, ...r]));
    }
    function explode(x, y, col, kind) {
      Sound.boom();
      const R = reach() * rand(.82, 1.15), dense = W < 700 ? .62 : 1, layers = []; let logo = null;
      let alt = pick(FIRE); if (alt === col) alt = "#ffe9b8";
      const ball = (n, r, spread = .08) => Array.from({ length: Math.round(n * dense) }, () => {
        const z = rand(-1, 1), a = rand(0, 6.283), q = Math.sqrt(1 - z * z) * r * rand(1 - spread, 1 + spread);
        return [Math.cos(a) * q, Math.sin(a) * q];
      });
      const layer = (pts, c, life, o = {}) => layers.push({ pts, col: c, life, drag: 3, fall: .13, tail: .05, w: 2.3, head: 13, ...o });
      if (kind === "lighthuman") {
        const [w] = lhSize(), [white, gold] = lhPts(w);
        logo = [[white, "#dfe8ff"], [gold, "#ffd766"]];
        layer(ball(70, w * .62, .1), "#ffc65c", 1.5, { fall: .1, w: 1.6, head: 8 });
        if (!lhSide() && formed) { // nổ ngay chỗ logo của trang: logo nhường chỗ cho đốm sáng rồi hiện lại
          gsap.to(logoImg, { opacity: 0, duration: .25, delay: .1, overwrite: true });
          gsap.to(logoImg, { opacity: 1, duration: 1, delay: 3.1 });
        }
      } else if (kind === "willow") { // liễu rủ vàng, đuôi dài
        layer(ball(95, R * 1.02, .14), "#ffc65c", 3.5, { drag: 2.3, fall: .1, tail: .15, w: 1.9, head: 10, twinkle: true });
        layer(ball(40, R * .6, .3), "#ffe9b8", 2.8, { drag: 2.3, fall: .1, tail: .13, w: 1.6, head: 8, twinkle: true });
      } else if (kind === "ring") { // vòng nhẫn nghiêng quanh nhân
        const tilt = rand(.28, .5), rot = rand(-.6, .6), n = Math.round(64 * dense);
        layer(Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, px = Math.cos(a) * R * 1.08, py = Math.sin(a) * R * tilt; return [px * Math.cos(rot) - py * Math.sin(rot), px * Math.sin(rot) + py * Math.cos(rot)]; }), alt, 2.3);
        layer(ball(85, R * .62), col, 2.2);
      } else if (kind === "heart") {
        const n = Math.round(84 * dense);
        layer(Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [Math.pow(Math.sin(a), 3) * R * .84, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * R * .84]; }), "#ff5468", 2.7, { fall: .07, w: 2.7, head: 16 });
        layer(ball(34, R * .4, .4), "#ff86c0", 2, { fall: .07 });
      } else { // mẫu đơn hai màu; crackle thì cuối cùng lách tách
        layer(ball(125, R), col, 2.5, { twinkle: kind === "crackle" });
        layer(ball(60, R * .56, .2), alt, 2.1);
        if (kind === "crackle") layer(ball(75, R * .95, .3), "#fff4d6", 3, { tail: 0, head: 11, spark: true });
      }
      bursts.push({ x, y, R, col, logo, t0: performance.now() / 1000, layers });
      if (bursts.length > 9) bursts.shift();
    }
    function drawBurst(b, now) {
      const age = now - b.t0;
      if (age < .5) { // chớp sáng lúc nổ, hắt màu ra bầu trời
        const q = age / .5, s = b.R * (1.1 + q * 1.7);
        c.globalAlpha = (1 - q) * (1 - q) * .75; c.drawImage(glow(b.col), b.x - s / 2, b.y - s / 2, s, s);
      }
      let alive = false;
      if (b.logo && age < 4.4) { // đốm lấp lánh xếp thành dáng logo: mỗi đốm nháy một nhịp, cuối cùng rơi và tắt dần
        alive = true; const z = clamp(lhSize()[0] / 330, .72, 1.4), e = 1 - Math.exp(-4.6 * age), late = Math.max(0, age - 2.7);
        for (const [pts, col] of b.logo) {
          const lv = [[], [], []];
          for (const p of pts) {
            if (late > .3 + p[4] * 1.3) continue;
            const tw = .5 + .5 * Math.sin(now * p[3] + p[2]);
            lv[tw > .95 ? 2 : tw > .3 ? 1 : 0].push(b.x + p[0] * e, b.y + p[1] * e + late * late * (8 + 26 * p[4]));
          }
          lv.forEach((q, i) => {
            c.beginPath(); for (let j = 0; j < q.length; j += 2) { c.moveTo(q[j], q[j + 1]); c.lineTo(q[j] + .1, q[j + 1]); }
            c.strokeStyle = col; c.globalAlpha = [0, .13, .4][i]; c.lineWidth = [3, 3.6, 7][i] * z; c.stroke();
            c.strokeStyle = i === 2 ? "#fff" : col; c.globalAlpha = [.6, 1, 1][i]; c.lineWidth = [1.4, 1.8, 2.2][i] * z; c.stroke();
          });
          // vài đốm loé tia chữ thập
          const q = lv[2]; c.beginPath();
          for (let j = 0; j < q.length; j += 14) { const r = 5; c.moveTo(q[j] - r, q[j + 1]); c.lineTo(q[j] + r, q[j + 1]); c.moveTo(q[j], q[j + 1] - r); c.lineTo(q[j], q[j + 1] + r); }
          c.strokeStyle = "#fff"; c.globalAlpha = .7; c.lineWidth = .7; c.stroke();
        }
      }
      for (const l of b.layers) {
        if (age >= l.life) continue; alive = true;
        const q = age / l.life, fade = q < .5 ? 1 : Math.pow(1 - (q - .5) / .5, 1.4);
        const at = [0, 1, 2, 3].map((j) => { const t = Math.max(0, age - j * l.tail); return [1 - Math.exp(-l.drag * t), l.fall * b.R * t * t * .55]; });
        if (l.tail) {
          c.strokeStyle = l.col;
          for (let j = 0; j < 3; j++) {
            const [e0, g0] = at[j], [e1, g1] = at[j + 1];
            c.globalAlpha = fade * [.95, .5, .22][j]; c.lineWidth = l.w * [1, .8, .55][j]; c.beginPath();
            for (const p of l.pts) { c.moveTo(b.x + p[0] * e0, b.y + p[1] * e0 + g0); c.lineTo(b.x + p[0] * e1, b.y + p[1] * e1 + g1); }
            c.stroke();
          }
        }
        // đầu tia: gộp hết vào một đường rồi tô 2 lượt (quầng màu + lõi trắng), nhẹ hơn vẽ từng đốm
        if (l.spark && q < .3) continue;
        const [e, g] = at[0];
        c.beginPath();
        l.pts.forEach((p, i) => {
          if (l.spark ? Math.random() > .3 : l.twinkle && q > .45 && Math.sin(now * 26 + i * 2.4) < 0) return;
          const px = b.x + p[0] * e, py = b.y + p[1] * e + g;
          c.moveTo(px, py); c.lineTo(px + .1, py);
        });
        c.globalAlpha = fade * .32; c.strokeStyle = l.col; c.lineWidth = l.head * .62; c.stroke();
        c.globalAlpha = fade; c.strokeStyle = "#fff"; c.lineWidth = l.head * .2; c.stroke();
      }
      return alive;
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
      const now = performance.now() / 1000;
      c.lineCap = "round";
      for (let i = rockets.length - 1; i >= 0; i--) { // tên lửa vút lên chậm dần, kéo theo vệt lửa
        const r = rockets[i], pos = (q) => { const e = 1 - Math.pow(1 - clamp(q, 0, 1), 2.2); return [r.x0 + (r.tx - r.x0) * e, r.y0 + (r.ty - r.y0) * e + Math.sin(q * 26) * 1.6]; };
        const q = (now - r.t0) / r.dur;
        if (q >= 1) { rockets.splice(i, 1); explode(r.tx, r.ty, r.col, r.kind); continue; }
        let a = pos(q);
        c.globalAlpha = 1; c.drawImage(glow("#ffc65c"), a[0] - 13, a[1] - 13, 26, 26);
        c.strokeStyle = "#ffdf9a";
        for (let j = 1; j < 9; j++) { const b = pos(q - j * .022); c.globalAlpha = .75 * (1 - j / 9); c.lineWidth = 3 * (1 - j / 10); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); a = b; }
      }
      bursts = bursts.filter((b) => drawBurst(b, now));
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
    return { resize: () => { resize(); }, launch, spot, get W() { return W; }, get H() { return H; } };
  })();

  $("#fireBtn").addEventListener("click", () => {
    ["peony", "lighthuman", "ring", "willow", "crackle", "heart", "lighthuman"].forEach((kind, i) => setTimeout(() => Finale.launch(...Finale.spot(), kind), i * 330));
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
    if (e.target.closest("button, a, .rope, #finale, input, .music")) return;
    FX.snowBurst(e.clientX, e.clientY, 9);
  });
  // gõ "hohoho" để mưa quà
  let typed = "";
  addEventListener("keydown", (e) => {
    if (e.key.length !== 1 || e.target.closest?.("input, textarea")) return;
    typed = (typed + e.key.toLowerCase()).slice(-6);
    if (typed === "hohoho") { typed = ""; FX.rain(); }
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
    lenis?.start(); musicBtn.hidden = false; showMusic(false);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  window.__xmas = { Sound, FX, Snow, Finale, lenis };
})();
