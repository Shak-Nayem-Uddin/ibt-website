/* IBT virtual tour: interactive 3D concept rooms (Three.js r128, loaded on demand via IBT3D.load).
   Each kind of room (prayer hall, hifz hall, classroom, library, laboratory, dormitory, dining hall,
   lecture theatre, training room, lounge, youth hall, museum gallery, studio, office, computer lab)
   is built from simple shapes with warm materials; visitors drag to look around. Exposes window.IBTRoom. */
(function () {
  "use strict";
  function tex(THREE, w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }

  function mount(canvas, kind, opts) {
    opts = opts || {};
    var THREE = window.THREE; if (!THREE) return null;
    var dark = opts.theme === "dark";
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.8;
    var scene = new THREE.Scene(); scene.background = new THREE.Color(dark ? 0x10221e : 0xeef3ee);
    var camera = new THREE.PerspectiveCamera(62, 1, 0.05, 200);
    var disp = [];
    function G(g) { disp.push(g); return g; }
    function M(c, o) { o = o || {}; o.color = new THREE.Color(c); var m = new THREE.MeshStandardMaterial(o); m.roughness = o.roughness != null ? o.roughness : 0.75; disp.push(m); return m; }
    function T(t) { disp.push(t); return t; }
    var root = new THREE.Group(); scene.add(root);
    function box(w, h, d, m, x, y, z, ry) { var o = new THREE.Mesh(G(new THREE.BoxGeometry(w, h, d)), m); o.position.set(x, y + h / 2, z); if (ry) o.rotation.y = ry; root.add(o); return o; }
    function cyl(r1, r2, h, m, x, y, z, seg) { var o = new THREE.Mesh(G(new THREE.CylinderGeometry(r1, r2, h, seg || 16)), m); o.position.set(x, y + h / 2, z); root.add(o); return o; }

    /* ---------- materials ---------- */
    var woodT = T(tex(THREE, 256, 256, function (g, w, h) { g.fillStyle = "#b98a5a"; g.fillRect(0, 0, w, h); for (var i = 0; i < 18; i++) { g.fillStyle = "rgba(90,55,25," + (0.05 + Math.random() * 0.08) + ")"; g.fillRect(0, i * 14 + Math.random() * 6, w, 2 + Math.random() * 3); } for (var j = 0; j < 4; j++) { g.fillStyle = "rgba(60,35,15,.18)"; g.fillRect(0, j * 64, w, 1); } }));
    woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping;
    var floorT = T(tex(THREE, 512, 512, function (g, w, h) { g.fillStyle = "#d9cdb8"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,100,70,.25)"; g.lineWidth = 2; for (var i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); } }));
    floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping;
    var wood = M(0xffffff, { map: woodT, roughness: 0.55 }), woodDark = M(0x6e4a2e, { roughness: 0.5 });
    var plaster = M(dark ? 0xcfc8b8 : 0xe8e1d3, { roughness: 0.95 }), stone = M(0xe9e2d2, { roughness: 0.6 }), brick = M(0xb5583e, { roughness: 0.9 });
    var green = M(0x235347, { roughness: 0.8 }), sage = M(0x8eb69b, { roughness: 0.85 }), cream = M(0xf3ead8, { roughness: 0.9 }), metal = M(0x8a9496, { roughness: 0.35, metalness: 0.6 });
    var black = M(0x1d2422, { roughness: 0.4 }), white = M(0xfafafa, { roughness: 0.5 }), glass = M(0xcfe8f0, { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.25 });
    var screenM = M(0x0b2b26, { emissive: new THREE.Color(0x2a6b5a), emissiveIntensity: 0.6, roughness: 0.3 });
    var winM = M(0xffffff, { emissive: new THREE.Color(0xfff6e0), emissiveIntensity: 1.25, roughness: 1 });
    var lampM = M(0xffffff, { emissive: new THREE.Color(0xfff1d0), emissiveIntensity: 1.4 });
    var gold = M(0xc9a25a, { roughness: 0.35, metalness: 0.7 });
    var books = T(tex(THREE, 256, 64, function (g, w, h) { var cs = ["#235347", "#8eb69b", "#b5583e", "#c9a25a", "#163832", "#e9e2d2", "#6e4a2e", "#4c7a66"]; var x = 0; while (x < w) { var bw = 6 + Math.random() * 10; g.fillStyle = cs[Math.floor(Math.random() * cs.length)]; g.fillRect(x, 4 + Math.random() * 10, bw - 1, h); x += bw; } }));
    books.wrapS = THREE.RepeatWrapping;
    var bookM = M(0xffffff, { map: books, roughness: 0.8 });

    /* ---------- shell: floor, walls with windows, ceiling lights ---------- */
    function shell(W, D, H, o) {
      o = o || {};
      var fm = o.floor || M(0xffffff, { map: floorT, roughness: 0.7 });
      if (fm.map) { fm.map = fm.map.clone(); fm.map.needsUpdate = true; disp.push(fm.map); fm.map.repeat.set(W / 3, D / 3); }
      var f = new THREE.Mesh(G(new THREE.PlaneGeometry(W, D)), fm); f.rotation.x = -Math.PI / 2; root.add(f);
      var c = new THREE.Mesh(G(new THREE.PlaneGeometry(W, D)), plaster); c.rotation.x = Math.PI / 2; c.position.y = H; root.add(c);
      var wm = o.wall || plaster;
      box(W, H, 0.2, wm, 0, 0, -D / 2 - 0.1); box(W, H, 0.2, wm, 0, 0, D / 2 + 0.1);
      // side walls with tall windows (light comes from the left)
      var nw = Math.max(2, Math.round(D / 3.2)), step = D / nw;
      [-1, 1].forEach(function (s) {
        box(0.2, H, D, wm, s * (W / 2 + 0.1), 0, 0);
        if (s < 0 || o.both) for (var i = 0; i < nw; i++) {
          var z = -D / 2 + step * (i + 0.5), wh = H * 0.55;
          var pane = new THREE.Mesh(G(new THREE.PlaneGeometry(step * 0.55, wh)), winM); pane.rotation.y = -s * Math.PI / 2; pane.position.set(s * (W / 2 - 0.005), H * 0.28 + wh / 2, z); root.add(pane);
          if (o.arch) { var ar = new THREE.Mesh(G(new THREE.CircleGeometry(step * 0.275, 20, 0, Math.PI)), winM); ar.rotation.y = -s * Math.PI / 2; ar.position.set(s * (W / 2 - 0.005), H * 0.28 + wh, z); root.add(ar); }
          box(0.08, 0.06, step * 0.6, stone, s * (W / 2 - 0.04), H * 0.28 - 0.06, z);
        }
      });
      // wood wainscot on the back and side walls, a warm band above it
      if (!o.bare) {
        box(W, 1.0, 0.04, wood, 0, 0, -D / 2 + 0.02); box(W, 0.06, 0.06, woodDark, 0, 1.0, -D / 2 + 0.03);
        [-1, 1].forEach(function (s2) { box(0.04, 1.0, D, wood, s2 * (W / 2 - 0.02), 0, 0); box(0.06, 0.06, D, woodDark, s2 * (W / 2 - 0.03), 1.0, 0); });
        box(W, 0.35, 0.03, o.band || sage, 0, H - 0.6, -D / 2 + 0.015);
      }
      if (!o.noLights) { var nx = Math.max(1, Math.round(W / 4)), nz = Math.max(1, Math.round(D / 4)); for (var a = 0; a < nx; a++) for (var b = 0; b < nz; b++) { var px = -W / 2 + W / nx * (a + 0.5), pz = -D / 2 + D / nz * (b + 0.5); var lp = box(1.1, 0.04, 1.1, lampM, px, H - 0.04, pz); } }
      return { W: W, D: D, H: H };
    }
    function light(S, warm) {
      scene.add(new THREE.HemisphereLight(0xfffaf0, warm ? 0xb8a47f : 0xa9b8ac, dark ? 0.45 : 0.6));
      var sun = new THREE.DirectionalLight(0xffe9c4, dark ? 0.45 : 0.8); sun.position.set(-S.W, S.H * 2, S.D * 0.3); scene.add(sun);
      var p = new THREE.PointLight(0xfff1d6, 0.6, S.W * 2); p.position.set(0, S.H - 0.4, 0); scene.add(p);
    }
    function chair(x, z, ry, m) { var g = new THREE.Group(); var s = new THREE.Mesh(G(new THREE.BoxGeometry(0.45, 0.05, 0.45)), m || wood); s.position.y = 0.45; g.add(s); var b = new THREE.Mesh(G(new THREE.BoxGeometry(0.45, 0.45, 0.05)), m || wood); b.position.set(0, 0.7, -0.2); g.add(b); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(function (l) { var lg = new THREE.Mesh(G(new THREE.BoxGeometry(0.04, 0.45, 0.04)), metal); lg.position.set(l[0], 0.225, l[1]); g.add(lg); }); g.position.set(x, 0, z); g.rotation.y = ry || 0; root.add(g); return g; }
    function table(w, d, x, z, h, m) { h = h || 0.75; box(w, 0.05, d, m || wood, x, h - 0.05, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { box(0.05, h - 0.05, 0.05, metal, x + s[0] * (w / 2 - 0.06), 0, z + s[1] * (d / 2 - 0.06)); }); }
    function shelf(w, h, x, z, ry) { var g = new THREE.Group(); var back = new THREE.Mesh(G(new THREE.BoxGeometry(w, h, 0.35)), woodDark); back.position.y = h / 2; g.add(back); var n = Math.floor(h / 0.38); for (var i = 0; i < n; i++) { var bk = new THREE.Mesh(G(new THREE.BoxGeometry(w - 0.08, 0.3, 0.3)), bookM); bk.position.set(0, 0.2 + i * 0.38, 0.04); g.add(bk); } g.position.set(x, 0, z); g.rotation.y = ry || 0; root.add(g); }
    function plant(x, z) { cyl(0.22, 0.18, 0.45, cream, x, 0, z); var l = new THREE.Mesh(G(new THREE.IcosahedronGeometry(0.42, 1)), sage); l.position.set(x, 0.85, z); root.add(l); }
    function sofa(x, z, ry, w) { var g = new THREE.Group(); w = w || 2; var seat = new THREE.Mesh(G(new THREE.BoxGeometry(w, 0.42, 0.85)), sage); seat.position.y = 0.21; g.add(seat); var bk = new THREE.Mesh(G(new THREE.BoxGeometry(w, 0.5, 0.2)), sage); bk.position.set(0, 0.62, -0.33); g.add(bk); [-1, 1].forEach(function (s) { var a = new THREE.Mesh(G(new THREE.BoxGeometry(0.18, 0.55, 0.85)), green); a.position.set(s * (w / 2 - 0.09), 0.28, 0); g.add(a); }); g.position.set(x, 0, z); g.rotation.y = ry || 0; root.add(g); }
    function board(w, x, z, ry, m) { var b = box(w, 1.2, 0.05, m || white, x, 1.0, z, ry); box(w + 0.1, 0.06, 0.12, metal, x, 0.95, z + (ry ? 0 : 0.04), ry); return b; }
    function rug(w, d, x, z, m) { var r = new THREE.Mesh(G(new THREE.PlaneGeometry(w, d)), m || green); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.01, z); root.add(r); }

    var S, eye = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: -0.05 };
    var K = {
      prayer: function () {
        var cT = T(tex(THREE, 256, 512, function (g, w, h) { g.fillStyle = "#1f5a49"; g.fillRect(0, 0, w, h); for (var i = 0; i < 8; i++) { g.fillStyle = "#2f7a62"; g.fillRect(0, i * 64 + 4, w, 50); g.fillStyle = "#d8c78f"; g.fillRect(0, i * 64 + 2, w, 3); for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(k * 64 + 32, i * 64 + 12); g.lineTo(k * 64 + 50, i * 64 + 26); g.lineTo(k * 64 + 50, i * 64 + 52); g.lineTo(k * 64 + 14, i * 64 + 52); g.lineTo(k * 64 + 14, i * 64 + 26); g.closePath(); g.strokeStyle = "rgba(216,199,143,.6)"; g.lineWidth = 2; g.stroke(); } } }));
        cT.wrapS = cT.wrapT = THREE.RepeatWrapping; cT.repeat.set(6, 3);
        S = shell(24, 18, 6.5, { band: gold, floor: M(0xffffff, { map: cT, roughness: 1 }), arch: true, both: true, noLights: true });
        // qibla wall: mihrab niche with arch, minbar
        box(3.2, 4.4, 0.6, stone, 0, 0, -S.D / 2 + 0.3); box(2.0, 3.0, 0.62, M(0x163832, { roughness: 0.6 }), 0, 0, -S.D / 2 + 0.32);
        var ar = new THREE.Mesh(G(new THREE.CircleGeometry(1.0, 32, 0, Math.PI)), M(0x163832)); ar.position.set(0, 3.0, -S.D / 2 + 0.64); root.add(ar);
        var trim = new THREE.Mesh(G(new THREE.TorusGeometry(1.15, 0.08, 8, 32, Math.PI)), gold); trim.position.set(0, 3.0, -S.D / 2 + 0.66); root.add(trim);
        for (var st = 0; st < 5; st++) box(1.0, 0.25 * (st + 1), 0.5, wood, 2.4, 0, -S.D / 2 + 0.9 + st * 0.5);
        for (var cx = -1; cx <= 1; cx += 2) for (var cz = -1; cz <= 1; cz++) { cyl(0.32, 0.36, S.H, stone, cx * 6, 0, cz * 5); box(0.9, 0.3, 0.9, stone, cx * 6, 0, cz * 5); }
        for (var ch = -1; ch <= 1; ch += 2) { var r = new THREE.Mesh(G(new THREE.TorusGeometry(1.2, 0.05, 8, 40)), gold); r.rotation.x = Math.PI / 2; r.position.set(0, S.H - 1.6, ch * 4); root.add(r); for (var b = 0; b < 12; b++) { var a = b / 12 * Math.PI * 2, bulb = new THREE.Mesh(G(new THREE.SphereGeometry(0.09, 10, 8)), lampM); bulb.position.set(Math.cos(a) * 1.2, S.H - 1.55, ch * 4 + Math.sin(a) * 1.2); root.add(bulb); } box(0.02, 1.6, 0.02, gold, 0, S.H - 1.6, ch * 4); }
        for (var sh = -1; sh <= 1; sh += 2) shelf(2.4, 1.6, sh * 9, S.D / 2 - 0.4, Math.PI);
        light(S, true); eye = { x: 0, y: 1.6, z: S.D / 2 - 2.5, yaw: 0, pitch: 0.02 };
      },
      hifz: function () {
        S = shell(13, 10, 3.6, { floor: M(0x2f7a62, { roughness: 1 }) });
        for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) { var x = -4.5 + c * 1.8, z = -2.4 + r * 1.6; box(0.6, 0.05, 0.6, cream, x, 0, z + 0.45); var g = new THREE.Group(); [0.5, -0.5].forEach(function (s) { var p = new THREE.Mesh(G(new THREE.BoxGeometry(0.5, 0.02, 0.38)), wood); p.rotation.x = s; p.position.y = 0.28; g.add(p); }); g.position.set(x, 0, z); root.add(g); var q = new THREE.Mesh(G(new THREE.BoxGeometry(0.3, 0.04, 0.22)), green); q.position.set(x, 0.42, z - 0.05); q.rotation.x = -0.5; root.add(q); }
        box(1.6, 0.4, 0.8, wood, 0, 0, -S.D / 2 + 1.2); box(1.2, 0.1, 1.2, cream, 0, 0, -S.D / 2 + 2.2); board(3.2, 0, -S.D / 2 + 0.06, 0, green);
        shelf(2, 2, S.W / 2 - 0.4, 0, -Math.PI / 2); shelf(2, 2, S.W / 2 - 0.4, 2.6, -Math.PI / 2);
        light(S, true); eye = { x: 0, y: 1.45, z: S.D / 2 - 1.2, yaw: 0, pitch: -0.12 };
      },
      maktab: function () {
        S = shell(10, 8, 3.4, { floor: M(0x8eb69b, { roughness: 1 }) });
        for (var r = 0; r < 3; r++) { box(6, 0.04, 0.5, wood, 0, 0.32, -1.2 + r * 1.5); box(6, 0.3, 0.05, woodDark, 0, 0, -1.2 + r * 1.5 + 0.2); rug(6, 0.7, 0, -0.55 + r * 1.5, cream); }
        board(3, 0, -S.D / 2 + 0.06, 0); table(1.2, 0.6, 2.6, -2.6); chair(2.6, -2.1, Math.PI);
        shelf(1.6, 1.2, -S.W / 2 + 0.4, 2, Math.PI / 2); plant(S.W / 2 - 0.6, S.D / 2 - 0.6);
        light(S); eye = { x: -0.5, y: 1.5, z: S.D / 2 - 0.8, yaw: 0.05, pitch: -0.12 };
      },
      classroom: function () {
        S = shell(10, 8.5, 3.4, {});
        for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) { var x = -2.8 + c * 2.8, z = -1.4 + r * 1.35; table(1.4, 0.55, x, z); chair(x - 0.35, z + 0.5, Math.PI, green); chair(x + 0.35, z + 0.5, Math.PI, green); }
        board(4.2, 0, -S.D / 2 + 0.06, 0); table(1.4, 0.7, -3, -3.1, 0.78, woodDark); chair(-3, -3.6, 0);
        shelf(1.8, 1.4, S.W / 2 - 0.4, 2.4, -Math.PI / 2); plant(S.W / 2 - 0.6, -S.D / 2 + 0.7);
        light(S); eye = { x: 2.6, y: 1.6, z: S.D / 2 - 0.7, yaw: -0.18, pitch: -0.1 };
      },
      itlab: function () {
        S = shell(11, 9, 3.4, {});
        for (var r = 0; r < 3; r++) { table(7, 0.8, 0.5, -2 + r * 2, 0.75, white); for (var c = 0; c < 6; c++) { var x = -2.4 + c * 1.18, z = -2 + r * 2; box(0.55, 0.36, 0.04, screenM, x, 0.8, z - 0.15); box(0.06, 0.08, 0.06, black, x, 0.75, z - 0.17); box(0.4, 0.02, 0.14, black, x, 0.75, z + 0.1); chair(x, z + 0.6, Math.PI, black); } }
        board(3.6, 0, -S.D / 2 + 0.06, 0, screenM); plant(S.W / 2 - 0.6, S.D / 2 - 0.6);
        light(S); eye = { x: -3.6, y: 1.65, z: S.D / 2 - 0.7, yaw: 0.35, pitch: -0.12 };
      },
      library: function () {
        S = shell(16, 12, 4.2, { floor: M(0xffffff, { map: woodT, roughness: 0.6 }) });
        for (var r = 0; r < 4; r++) { shelf(4.2, 2.3, -4.2, -4.2 + r * 2.2); shelf(4.2, 2.3, -4.2, -4.2 + r * 2.2 + 0.4, Math.PI); }
        for (var s = 0; s < 5; s++) shelf(2.6, 3.2, -S.W / 2 + 1.5 + s * 2.8, -S.D / 2 + 0.25);
        for (var t = 0; t < 3; t++) { var z = -3 + t * 2.6; table(2.4, 1.1, 3.6, z, 0.76, woodDark); [-0.7, 0, 0.7].forEach(function (dx) { chair(3.6 + dx, z - 0.75, 0, green); chair(3.6 + dx, z + 0.75, Math.PI, green); }); cyl(0.05, 0.05, 0.35, gold, 3.6, 0.76, z); cyl(0.16, 0.12, 0.12, lampM, 3.6, 1.1, z); }
        sofa(6.6, 4.4, -Math.PI / 2, 2.2); plant(7.2, -5.2); light(S, true); eye = { x: 1.2, y: 1.65, z: S.D / 2 - 0.8, yaw: 0.1, pitch: -0.05 };
      },
      lab: function () {
        S = shell(12, 9, 3.6, { floor: M(0xdde6e2, { roughness: 0.5 }) });
        for (var r = 0; r < 2; r++) { var z = -1.6 + r * 2.8; box(6.5, 0.9, 1.2, white, 0, 0, z); box(6.6, 0.05, 1.3, black, 0, 0.9, z); for (var k = -2; k <= 2; k++) { cyl(0.05, 0.08, 0.22, glass, k * 1.2, 0.95, z - 0.2); cyl(0.04, 0.04, 0.3, glass, k * 1.2 + 0.3, 0.95, z + 0.2); box(0.05, 0.5, 0.05, metal, k * 1.2 - 0.3, 0.95, z); } for (var c = -2; c <= 2; c++) { cyl(0.2, 0.2, 0.05, black, c * 1.3, 0.62, z + 0.9); cyl(0.03, 0.03, 0.62, metal, c * 1.3, 0, z + 0.9); } }
        box(2.2, 2.2, 0.8, white, -S.W / 2 + 1.4, 0, -S.D / 2 + 0.45); box(1.9, 0.9, 0.05, glass, -S.W / 2 + 1.4, 1.0, -S.D / 2 + 0.86);
        for (var s = 0; s < 3; s++) shelf(1.6, 2.2, S.W / 2 - 0.4, -2.5 + s * 2, -Math.PI / 2);
        board(3, 1.6, -S.D / 2 + 0.06, 0); light(S); eye = { x: 3.2, y: 1.65, z: S.D / 2 - 0.7, yaw: -0.3, pitch: -0.1 };
      },
      dorm: function () {
        S = shell(7, 6, 3.1, { floor: M(0xffffff, { map: woodT, roughness: 0.6 }) });
        [-1, 1].forEach(function (s) { var x = s * 2.4; box(1.0, 0.35, 2.0, wood, x, 0, -1.4); box(0.95, 0.15, 1.9, cream, x, 0.35, -1.4); box(1.0, 0.06, 2.0, wood, x, 1.6, -1.4); box(0.95, 0.15, 1.9, cream, x, 1.66, -1.4); [-1, 1].forEach(function (e) { box(0.06, 2.2, 0.06, woodDark, x - 0.47, 0, -1.4 + e * 0.97); box(0.06, 2.2, 0.06, woodDark, x + 0.47, 0, -1.4 + e * 0.97); }); box(0.5, 0.12, 0.35, white, x, 0.5, -2.2); box(1.0, 2.1, 0.6, woodDark, x, 0, 1.9); table(1.0, 0.55, x, 0.5, 0.75); chair(x, 1.0, Math.PI, green); });
        rug(1.6, 2.4, 0, -0.6, sage); light(S, true); eye = { x: 0, y: 1.6, z: S.D / 2 - 0.4, yaw: 0, pitch: -0.12 };
      },
      dining: function () {
        S = shell(16, 11, 3.6, {});
        for (var r = 0; r < 3; r++) for (var c = 0; c < 2; c++) { var x = -3.4 + c * 6.2, z = -2.4 + r * 2.4; table(4.6, 0.9, x, z, 0.75, woodDark); box(4.4, 0.45, 0.32, wood, x, 0, z - 0.75); box(4.4, 0.45, 0.32, wood, x, 0, z + 0.75); for (var p = -2; p <= 2; p++) { cyl(0.13, 0.11, 0.03, white, x + p * 0.9, 0.75, z - 0.25); cyl(0.13, 0.11, 0.03, white, x + p * 0.9, 0.75, z + 0.25); } }
        box(6, 1.0, 0.8, stone, 0, 0, -S.D / 2 + 0.6); for (var k = -2; k <= 2; k++) cyl(0.25, 0.25, 0.25, metal, k * 1.1, 1.0, -S.D / 2 + 0.6);
        light(S, true); eye = { x: 0, y: 1.65, z: S.D / 2 - 0.6, yaw: 0, pitch: -0.08 };
      },
      lecture: function () {
        S = shell(16, 14, 5.2, {});
        for (var r = 0; r < 6; r++) { var z = -1.6 + r * 1.3, y = r * 0.32; box(14, y + 0.01, 1.3, M(0xd8cfc0), 0, 0, z); for (var c = -6; c <= 6; c++) { var g = chair(c * 1.0, z + 0.2, Math.PI, green); g.position.y = y; } box(13, 0.04, 0.35, wood, 0, y + 0.72, z - 0.35); }
        box(9, 0.45, 3, wood, 0, 0, -S.D / 2 + 1.5); box(1.0, 1.15, 0.6, woodDark, 2.6, 0.45, -S.D / 2 + 2.1); box(7, 3, 0.05, screenM, 0, 1.6, -S.D / 2 + 0.06);
        light(S); eye = { x: 3.8, y: 3.4, z: S.D / 2 - 0.6, yaw: -0.18, pitch: -0.22 };
      },
      training: function () {
        S = shell(12, 9, 3.5, {});
        table(6, 0.8, 0, -0.4, 0.75); table(0.8, 4.6, -3.4, 1.5); table(0.8, 4.6, 3.4, 1.5);
        for (var c = -2; c <= 2; c++) chair(c * 1.15, -1.1, 0, green);
        for (var r = 0; r < 4; r++) { chair(-4.1, 0 + r * 1.1, Math.PI / 2, green); chair(4.1, 0 + r * 1.1, -Math.PI / 2, green); }
        box(4.2, 2.4, 0.05, screenM, 0, 0.8, -S.D / 2 + 0.06); plant(-S.W / 2 + 0.6, -S.D / 2 + 0.6); plant(S.W / 2 - 0.6, -S.D / 2 + 0.6);
        light(S); eye = { x: 0, y: 1.7, z: S.D / 2 - 0.5, yaw: 0, pitch: -0.12 };
      },
      lounge: function () {
        S = shell(11, 9, 3.4, { floor: M(0xffffff, { map: woodT, roughness: 0.6 }) });
        rug(4.4, 3.2, -1.2, -0.6, sage); sofa(-1.2, -2.2, 0, 2.6); sofa(-3.3, -0.4, Math.PI / 2, 1.8); sofa(0.9, -0.4, -Math.PI / 2, 1.8);
        table(1.4, 0.8, -1.2, -0.5, 0.42, woodDark); cyl(0.12, 0.1, 0.18, cream, -1.2, 0.42, -0.5);
        table(1.0, 1.0, 3.2, 2.2, 0.75); chair(3.2, 1.6, 0, green); chair(3.2, 2.8, Math.PI, green); shelf(2.4, 2.2, -S.W / 2 + 0.4, 2, Math.PI / 2);
        plant(S.W / 2 - 0.6, -S.D / 2 + 0.6); plant(-S.W / 2 + 0.7, -S.D / 2 + 0.6);
        light(S, true); eye = { x: 1.6, y: 1.6, z: S.D / 2 - 0.6, yaw: -0.2, pitch: -0.1 };
      },
      youth: function () {
        S = shell(14, 11, 4.2, { floor: M(0x9fb7a5, { roughness: 0.7 }) });
        [-3, 3].forEach(function (x) { box(2.7, 0.05, 1.5, M(0x1f5a49, { roughness: 0.4 }), x, 0.72, -1.5); box(0.02, 0.15, 1.5, white, x, 0.77, -1.5); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { box(0.06, 0.72, 0.06, metal, x + s[0] * 1.2, 0, -1.5 + s[1] * 0.65); }); });
        table(0.9, 0.9, -3, 2.6, 0.6); table(0.9, 0.9, 0, 2.6, 0.6); sofa(4.2, 3.2, -Math.PI / 2, 2.4); box(3.6, 2, 0.05, screenM, 0, 1.0, -S.D / 2 + 0.06);
        shelf(2, 2, S.W / 2 - 0.4, -2.4, -Math.PI / 2); light(S); eye = { x: -1.2, y: 1.65, z: S.D / 2 - 0.6, yaw: 0.1, pitch: -0.1 };
      },
      museum: function () {
        S = shell(16, 12, 5, { bare: true, wall: M(dark ? 0x2a4a42 : 0x35594f, { roughness: 0.95 }), floor: M(0xb9ad97, { roughness: 0.35, metalness: 0.05 }), noLights: true });
        for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) { var x = -4 + c * 4, z = -1.6 + r * 3.4; box(1.0, 0.95, 1.0, white, x, 0, z); box(0.96, 0.6, 0.96, glass, x, 0.95, z); var o = new THREE.Mesh(G(new THREE.TorusKnotGeometry(0.14, 0.04, 60, 8)), gold); o.position.set(x, 1.25, z); root.add(o); var sp = new THREE.SpotLight(0xfff2d6, 1.2, 8, 0.45, 0.6); sp.position.set(x, S.H - 0.2, z); sp.target.position.set(x, 1, z); scene.add(sp); scene.add(sp.target); }
        for (var p = 0; p < 4; p++) { box(2.2, 1.5, 0.06, M(0x163832), -5.4 + p * 3.6, 1.2, -S.D / 2 + 0.05); box(1.9, 1.2, 0.07, M(0xd8c78f, { emissive: new THREE.Color(0x6b5a2a), emissiveIntensity: 0.25 }), -5.4 + p * 3.6, 1.35, -S.D / 2 + 0.06); }
        light(S, true); eye = { x: 0, y: 1.6, z: S.D / 2 - 0.8, yaw: 0, pitch: -0.06 };
      },
      studio: function () {
        S = shell(9, 7, 3.6, { wall: M(0x163832, { roughness: 0.9 }) });
        box(4.2, 3, 0.05, M(0x0b2b26, { roughness: 1 }), 0, 0, -S.D / 2 + 0.06); shelf(2.6, 2.2, 0, -S.D / 2 + 0.3);
        table(1.8, 0.8, 0, -1.6, 0.75, woodDark); chair(-0.5, -1.0, Math.PI, black); chair(0.5, -1.0, Math.PI, black); chair(0, -2.2, 0, black);
        [-1, 1].forEach(function (s) { box(0.05, 1.7, 0.05, metal, s * 2.2, 0, 0.6); box(0.7, 0.7, 0.2, lampM, s * 2.2, 1.7, 0.6); }); box(0.05, 1.3, 0.05, metal, 0, 0, 1.4); box(0.3, 0.2, 0.4, black, 0, 1.3, 1.4);
        light(S); eye = { x: 0.8, y: 1.6, z: S.D / 2 - 0.4, yaw: -0.08, pitch: -0.12 };
      },
      office: function () {
        S = shell(12, 9, 3.4, {});
        for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) { var x = -3.2 + c * 3.2, z = -1.2 + r * 2.4; table(1.6, 0.8, x, z); box(0.55, 0.34, 0.04, screenM, x, 0.78, z - 0.2); chair(x, z + 0.6, Math.PI, black); }
        for (var s = 0; s < 3; s++) shelf(2.4, 2.2, -S.W / 2 + 1.6 + s * 2.6, -S.D / 2 + 0.25);
        box(1.0, 1.0, 0.7, white, S.W / 2 - 0.8, 0, 2.6); plant(S.W / 2 - 0.6, -S.D / 2 + 0.6);
        light(S); eye = { x: 2.8, y: 1.65, z: S.D / 2 - 0.6, yaw: -0.25, pitch: -0.1 };
      }
    };
    (K[kind] || K.classroom)();

    /* ---------- look around ---------- */
    var yaw = eye.yaw, pitch = eye.pitch, fov = 62, t0 = performance.now(), last = t0, drag = null, auto = !opts.reduced;
    camera.position.set(eye.x, eye.y, eye.z);
    function look() { camera.fov = fov; camera.updateProjectionMatrix(); camera.rotation.order = "YXZ"; camera.rotation.y = -yaw; camera.rotation.x = pitch; }
    function resize() { var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; var sh = opts.shift && w > 860 ? opts.shift : 0; if (sh) camera.setViewOffset(w, h, sh, 0, w, h); else camera.clearViewOffset(); look(); }
    function down(e) { drag = { x: e.clientX, y: e.clientY, yaw: yaw, pitch: pitch }; auto = false; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); }
    function move(e) { if (!drag) return; yaw = drag.yaw - (e.clientX - drag.x) * 0.005; pitch = Math.max(-0.7, Math.min(0.6, drag.pitch - (e.clientY - drag.y) * 0.004)); }
    function up() { drag = null; last = performance.now(); }
    function wheel(e) { e.preventDefault(); fov = Math.max(35, Math.min(80, fov + e.deltaY * 0.03)); }
    function key(e) { if (e.key === "ArrowLeft") yaw -= 0.12; else if (e.key === "ArrowRight") yaw += 0.12; else return; auto = false; e.preventDefault(); }
    canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", wheel, { passive: false }); canvas.addEventListener("keydown", key); canvas.tabIndex = 0;
    canvas.style.touchAction = "none"; canvas.style.cursor = "grab";
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (ro) ro.observe(canvas); resize();
    var raf = 0, alive = true, base = yaw;
    function loop(now) {
      if (!alive) return;
      if (!drag && !auto && now - last > 6000 && !opts.reduced) { auto = true; base = yaw; t0 = now; }
      if (auto) yaw = base + Math.sin((now - t0) / 4200) * 0.45;
      look(); renderer.render(scene, camera); raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return { destroy: function () { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); disp.forEach(function (d) { try { d.dispose(); } catch (e) { } }); renderer.dispose(); } };
  }
  window.IBTRoom = { mount: mount };
})();
