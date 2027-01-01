// Bahçe ve sancak: üç boyutlu sahneler (bahçe, bölge haritası, Türkiye). Kurallar ve arayüz oyun.js içinde.
const SAHNE = (() => {
  const T = THREE, RENK = {}, KOYU = { '': '#e6cb9c' }, ACIK = {}; const renkEkle = (k, c) => { const h = f => '#' + new T.Color(c).lerp(new T.Color(f > 0 ? '#ffffff' : '#1c1410'), Math.abs(f)).getHexString(); RENK[k] = c; KOYU[k] = h(-.38); ACIK[k] = h(.5); }; Object.entries(KURAL.klan).forEach(([k, [, c]]) => k && renkEkle(k, c));
  const TOP = new T.IcosahedronGeometry(1, 3), TOPS = new T.IcosahedronGeometry(1, 2);
  let tohum = 11; const rs = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647, ar = (a, b) => a + rs() * (b - a), sec = a => a[Math.floor(rs() * a.length)];
  const mats = {}, mat = (c, o) => o ? new T.MeshLambertMaterial({ color: c, ...o }) : mats[c] ??= new T.MeshLambertMaterial({ color: c });
  const ag = (g, m, x = 0, y = 0, z = 0, p) => { const k = new T.Mesh(g, typeof m === 'string' ? mat(m) : m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; p?.add(k); return k; };
  const top = (r, c, x, y, z, p, sx = 1, sy = 1, sz = 1) => { const k = ag(r > .3 ? TOP : TOPS, c, x, y, z, p); k.scale.set(r * sx, r * sy, r * sz); return k; };
  const sil = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n);
  const golge = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(20,60,50,.42)'); r.addColorStop(1, 'rgba(20,60,50,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); return new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); })();
  const leke = (w, d, p, y = .02) => { const k = new T.Mesh(new T.PlaneGeometry(w, d), golge); k.rotation.x = -Math.PI / 2; k.position.y = y; p.add(k); return k; };

  // Köşeleri yuvarlak kutu, tabanı y=0
  function kutu(w, h, d, r = .1) {
    r = Math.min(r, w / 2 - .002, d / 2 - .002, h / 2 - .002); const b = r * .75, x = w / 2 - b, y = d / 2 - b, q = r - b + .001, s = new T.Shape();
    s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
    const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g;
  }
  function cati(w, h, d, b = .07) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelThickness: b, bevelSize: b, bevelSegments: 3 }); g.translate(0, b, -d / 2); return g; }

  function isik(sc, e, x = 0, z = 0) {
    sc.add(new T.HemisphereLight('#ffffff', '#cdeab4', 1.95)); const s = new T.DirectionalLight('#fff0d0', 1.95);
    s.position.set(x - e * .75, e * 1.35, z + e * .55); s.target.position.set(x, 0, z); s.castShadow = true; s.shadow.mapSize.set(2048, 2048);
    Object.assign(s.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: .1, far: e * 4 }); s.shadow.normalBias = e * .0016; s.shadow.bias = -.0004; sc.add(s, s.target);
  }
  // Dünya biriminde çizim yapılan tuval; y yukarı (kuzey) bakar
  function tuval(x0, y0, x1, y1, W, ciz) {
    const c = document.createElement('canvas'), s = W / (x1 - x0); c.width = W; c.height = Math.round((y1 - y0) * s);
    const g = c.getContext('2d'); g.setTransform(s, 0, 0, -s, -x0 * s, y1 * s); ciz(g); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    t.repeat.set(1 / (x1 - x0), 1 / (y1 - y0)); t.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0)); t.g2 = g; return t;
  }
  const yolu = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
  const hare = (g, x, y, r, c, a) => { const k = g.createRadialGradient(x, y, 0, x, y, r), h = Math.round(a * 255).toString(16).padStart(2, '0'); k.addColorStop(0, c + h); k.addColorStop(1, c + '00'); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const levha = (p, kalin, ust, yan, del) => { const s = new T.Shape(p.map(q => new T.Vector2(q[0], q[1]))); (del || []).forEach(h => s.holes.push(new T.Path(h.map(q => new T.Vector2(q[0], q[1]))))); const g = new T.ExtrudeGeometry(s, { depth: kalin, bevelThickness: .1, bevelSize: .07, bevelSegments: 2 }); g.translate(0, 0, -kalin - .1); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, [ust, yan]); m.castShadow = m.receiveShadow = true; return m; };
  const egri = p => new T.CatmullRomCurve3(p.map(q => new T.Vector3(q[0], 0, -q[1])), false, 'centripetal');
  function cok(g, m, liste, sc, golgeli = true) { // liste: [x,y,z,sx,sy,sz,ry,renk]
    const k = new T.InstancedMesh(g, m, liste.length), o = new T.Object3D(), c = new T.Color();
    liste.forEach((a, i) => { o.position.set(a[0], a[1], a[2]); o.scale.set(a[3], a[4], a[5]); o.rotation.set(0, a[6] || 0, 0); o.updateMatrix(); k.setMatrixAt(i, o.matrix); if (a[7]) k.setColorAt(i, c.set(a[7])); });
    k.castShadow = golgeli; k.receiveShadow = true; k.frustumCulled = false; sc.add(k); return k;
  }
  const beyaz = () => new T.MeshLambertMaterial({ color: '#ffffff' });

  function kamyon(renk, yuk = '#7d5a9e') {
    const g = new T.Group(), b = new T.Group(); g.add(b); leke(3.1, 1.9, g);
    ag(kutu(2.3, .2, .92, .08), '#3d4a52', 0, .26, 0, b);
    ag(kutu(.86, .88, 1.04, .22), renk, .72, .32, 0, b); ag(kutu(.5, .36, .98, .12), '#29454f', .84, .72, 0, b); ag(kutu(.72, .12, .96, .05), '#ffffff', .68, 1.14, 0, b);
    ag(kutu(.14, .14, .98, .05), '#ffffff', 1.13, .3, 0, b); [-.34, .34].forEach(z => top(.085, '#fff2b0', 1.15, .54, z, b, .6));
    ag(kutu(1.36, .1, 1.06, .04), '#d79f62', -.46, .42, 0, b); [-.5, .5].forEach(z => [.56, .78].forEach(y => ag(kutu(1.36, .13, .07, .03), '#e9b97c', -.46, y, z, b)));
    [-1.12, .2].forEach(x => ag(kutu(.07, .42, 1.02, .03), '#d79f62', x, .5, 0, b));
    for (let i = 0; i < 14; i++) top(.17, yuk, -1 + (i % 5) * .26, .76 + (i % 3) * .06, -.3 + Math.floor(i / 5) * .3, b);
    const w = sil(.25, .25, .2, 18).rotateX(Math.PI / 2), h = sil(.12, .12, .22, 12).rotateX(Math.PI / 2);
    g.teker = []; [[-.72, .46], [-.72, -.46], [.7, .46], [.7, -.46]].forEach(q => { const t = ag(w, '#2b3439', q[0], .25, q[1], g); ag(h, '#dfe8ea', q[0], .25, q[1], g); g.teker.push(t); });
    g.kasa = b; return g;
  }
  function bayrak(renk, boy = 2.5) {
    const g = new T.Group(); ag(sil(.05, .06, boy, 8), '#ffffff', 0, boy / 2, 0, g); top(.11, '#ffd76a', 0, boy + .04, 0, g);
    const k = new T.PlaneGeometry(1.25, .78, 8, 1); k.translate(.625, 0, 0); const m = ag(k, new T.MeshLambertMaterial({ color: renk, side: T.DoubleSide, emissive: renk, emissiveIntensity: .18 }), .05, boy - .46, 0, g); g.bez = m; return g;
  }
  const salla = (geo, t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 4 - t * 4.5) * .13 * p.getX(i)); p.needsUpdate = true; };
  function bulutlar(sc, yer) {
    const g = new T.Group(); yer.forEach(([x, z, s]) => { const b = new T.Group(); [[0, 0, 0, 1.5], [1.5, -.15, .2, 1.1], [-1.5, -.2, .1, 1.15], [.6, .55, -.2, 1.05], [-.7, .35, .3, 1], [2.5, -.35, 0, .7], [-2.5, -.4, 0, .7]].forEach(q => { const k = new T.Mesh(TOPS, bulutM); k.position.set(q[0], q[1], q[2]); k.scale.set(q[3], q[3] * .72, q[3] * .85); b.add(k); }); b.position.set(x, 5 + rs() * 2, z); b.scale.setScalar(s); b.x0 = x; b.f = rs() * 6; g.add(b); }); sc.add(g); return g;
  }
  const bulutM = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#dff3fa', emissiveIntensity: .32 });

  /* ---------- Bölge haritası: Bursa ve Yalova ---------- */
  function harita(V = VERI) {
    const sc = new T.Scene(), ana = V === VERI, KENT = i => i.buyuk ?? /Osman|Nilüfer|Yıldırım|merkez/.test(i.n); sc.background = new T.Color('#2f9dc2'); isik(sc, 44, 0, 2);
    const yollar = Object.fromEntries(Object.entries(V.yol).map(([k, p]) => [k, egri(p)])), S = { sc, yollar, ilce: V.ilce, bez: [], bulut: null };
    let x0 = 99, x1 = -99, y0 = 99, y1 = -99; V.ilce.forEach(i => i.p.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); })); x0 -= .5; x1 += .5; y0 -= .5; y1 += .5;
    const boya = tuval(x0, y0, x1, y1, 2560, g => {
      g.fillStyle = '#acdb78'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.lineJoin = g.lineCap = 'round';
      for (let i = 0; i < 300; i++) hare(g, ar(x0, x1), ar(y0, y1), ar(2, 6), sec(['#c6ea8e', '#93cf6a', '#d8ec98', '#86c767', '#b9e37e']), .4);
      V.dag.forEach(d => hare(g, d[0], d[1], d[2] * 2.1, '#6db565', .75));
      const P = [['#f6dc86', '#ebc867'], ['#9bd667', '#80c553'], ['#dcb58a', '#cb9d6d'], ['#d5e985', '#bcd968'], ['#f3c98d', '#e6b26c']];
      V.tarla.forEach(([x, y, w, h, a, k]) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect ? g.roundRect(-w, -h, 2 * w, 2 * h, .22) : g.rect(-w, -h, 2 * w, 2 * h); g.fillStyle = P[k][0]; g.fill(); g.clip(); g.strokeStyle = P[k][1]; g.lineWidth = .13; for (let q = -w; q < w; q += .34) { g.beginPath(); g.moveTo(q, -h); g.lineTo(q, h); g.stroke(); } g.restore(); });
      Object.entries(yollar).forEach(([k, e]) => { const p = e.getPoints(120), b = k === 'ana' || k === 'sahil' ? 1.45 : 1; [['#cfae7e', .66], ['#fff4db', .46]].forEach(([c, w]) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q.x, -q.z) : g.moveTo(q.x, -q.z)); g.strokeStyle = c; g.lineWidth = w * b; g.stroke(); }); });
      V.ilce.forEach(i => { g.beginPath(); g.arc(i.t[0], i.t[1], KENT(i) ? 1.35 : 1.05, 0, 7); g.fillStyle = '#f7ead0'; g.fill(); });
    });
    const ust = new T.MeshLambertMaterial({ map: boya }), yanM = { '': mat(KOYU[''], {}) }, yanR = { [KOYU['']]: yanM[''] };
    V.ilce.forEach(i => { const m = levha(i.p, 1.35, ust, yanM['']); m.ilce = i; sc.add(m); i.m = m; });
    // Klan sınırları: arazinin temiz kopyası saklanır, ilçe el değiştirince üstüne yeniden çizilir
    const asil = document.createElement('canvas'); asil.width = boya.image.width; asil.height = boya.image.height; asil.getContext('2d').drawImage(boya.image, 0, 0);
    S.boyaSahip = sahip => {
      const g = boya.g2; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(asil, 0, 0); g.restore(); g.lineJoin = g.lineCap = 'round';
      V.ilce.forEach(i => { const o = sahip(i.n), c = RENK[o]; g.save(); yolu(g, i.p); g.clip(); if (c) { const a = ACIK[o]; g.fillStyle = a + '5c'; g.fill(); [[3.4, a + '55'], [2.4, a + '88'], [1.15, c]].forEach(([w, r]) => { yolu(g, i.p); g.strokeStyle = r; g.lineWidth = w; g.stroke(); }); yolu(g, i.p); g.strokeStyle = '#ffffffd0'; g.lineWidth = .3; g.stroke(); } else { g.fillStyle = '#ffffff2e'; g.fill(); yolu(g, i.p); g.strokeStyle = '#fffbe9'; g.lineWidth = .62; g.stroke(); } g.restore(); i.m.material = [ust, yanR[KOYU[o || '']] ??= mat(KOYU[o || ''], {})]; if (i.b) { i.b.visible = !!o; if (o) { i.b.bez.material.color.set(c); i.b.bez.material.emissive.set(c); } } });
      boya.needsUpdate = true;
    };
    const kom = mat('#cfe6c6', { }), kyan = mat('#dfe3c8', {}); V.komsu.forEach(k => { const m = levha(k[0], 1, kom, kyan, k.slice(1)); m.position.y = k.alt ? -.56 : -.4; sc.add(m); });
    const deniz = tuval(-95, -80, 95, 80, 2048, g => {
      const r = g.createRadialGradient(0, 12, 8, 0, 8, 70); r.addColorStop(0, '#56c6d9'); r.addColorStop(.6, '#3fb2ce'); r.addColorStop(1, '#2f9dc2'); g.fillStyle = r; g.fillRect(-95, -80, 190, 160); g.lineJoin = 'round';
      const h = [...V.ilce.map(i => i.p), ...V.komsu.map(k => k[0])], kl = V.kalin || 0; [6.4, 5.2, 4.1, 3.1, 2.2].forEach(w => { g.strokeStyle = '#a8f0e440'; g.lineWidth = w + kl; h.forEach(p => { yolu(g, p); g.stroke(); }); }); g.strokeStyle = '#ffffffb0'; g.lineWidth = .75 + kl; h.forEach(p => { yolu(g, p); g.stroke(); }); g.fillStyle = '#c3d8a0'; V.ara.forEach(p => { yolu(g, p); g.fill(); }); if (V.dolgu) { g.strokeStyle = '#c3d8a0'; g.lineWidth = kl; V.dolgu.forEach(p => { yolu(g, p); g.fill(); g.stroke(); }); }
    });
    const dz = new T.PlaneGeometry(190, 160), su = new T.Mesh(dz, new T.MeshBasicMaterial({ map: deniz })); { const uv = dz.attributes.uv, p = dz.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); } su.rotation.x = -Math.PI / 2; su.position.y = -1.12; sc.add(su);
    cok(TOPS, beyaz(), V.uzak.map(a => [a[0], .38 * a[2] - .35, -a[1], .42 * a[2], .4 * a[2], .42 * a[2], 0, sec(['#bcdda6', '#aed39a', '#c8e3b0'])]), sc);
    dagYap(sc, V.dag); golYap(sc, V.gol);
    // Ağaçlar, evler
    cok(TOPS, beyaz(), V.agac.map(a => [a[0], .46 * a[2], -a[1], .36 * a[2], .4 * a[2], .36 * a[2], 0, sec(['#5fb35a', '#74c163', '#4fa45a', '#8acb63'])]), sc);
    cok(new T.ConeGeometry(.36, 1.05, 9), beyaz(), V.cam.map(a => [a[0], .62 * a[2], -a[1], a[2], a[2], a[2], 0, sec(['#3f9463', '#4ba36a', '#368760'])]), sc);
    const ev = [], ct = []; V.ilce.forEach(i => { const b = KENT(i), n = b ? 8 : 5; for (let q = 0; q < n; q++) { const a = q / n * 6.283 + ar(0, .5), r = (b ? 1.02 : .8) * (q % 2 ? 1 : .72) + ar(-.05, .05), s = ar(.82, 1.12), h = b && q % 3 === 0 ? 1.7 : 1, x = i.t[0] + Math.cos(a) * r, z = -i.t[1] + Math.sin(a) * r, d = sec([0, .4, 1.57, -.3]); ev.push([x, 0, z, s, s * h, s, d, sec(['#fffaf0', '#fff1dc', '#f5f8ff'])]); ct.push([x, .4 * s * h, z, s, s, s, d, sec(['#ff8f6b', '#f77f63', '#ffab70', '#f4947d'])]); } });
    cok(kutu(.5, .44, .42, .06), beyaz(), ev, sc); cok(cati(.56, .3, .46, .03), beyaz(), ct, sc);
    // Saat kulesi (Bursa)
    if (ana) { const q = V.ilce.find(i => i.n === 'Osmangazi').t, k = new T.Group(); ag(kutu(.5, 1.9, .5, .08), '#fff4e0', 0, 0, 0, k); ag(kutu(.62, .5, .62, .1), '#ffe3b8', 0, 1.7, 0, k); ag(new T.ConeGeometry(.5, .6, 4).rotateY(.785), '#e9684f', 0, 2.5, 0, k); k.position.set(q[0], 0, -q[1]); sc.add(k); }
    // Sancaklar
    V.ilce.forEach(i => { const b = bayrak(RENK.U, i.n === 'Osmangazi' ? 4.2 : 3.3); b.bez.scale.setScalar(1.35); b.position.set(i.t[0] + (i.n === 'Osmangazi' ? .7 : 0), 0, -i.t[1]); sc.add(b); S.bez.push(b.bez); i.b = b; });
    S.halka = [0, .5].map(f => { const k = new T.Mesh(new T.RingGeometry(.84, 1, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); k.rotation.x = -Math.PI / 2; k.position.y = .07; k.f = f; sc.add(k); return k; });
    // Ordu: üç atlı ve sancak
    S.atliG = []; const atlilar = S.atliOrdu = SAHNE.asker.ordu(sc, { atli: 18 }, .62); S.atliCiz = sure => atlilar.ciz(S.atliG.flatMap(g => { if (!g.visible) return []; const t = g.rotation.y, c = Math.cos(t), s = Math.sin(t), k = g.scale.x; return g.atli.map((a, i) => Object.assign(a, { x: g.position.x + (a.ox * c + a.oz * s) * k, z: g.position.z + (a.oz * c - a.ox * s) * k, y: g.position.y, yon: Math.atan2(c, -s), v: g.v, faz: g.faz + i * 1.1, hal: g.v ? 'yuru' : 'bekle' })); }), sure);
    S.ordu = (c, buyuk) => { const g = new T.Group(); g.v = g.faz = 0; g.atli = [[.7, 0], [-.75, .8], [-.75, -.8]].map(([x, z], n) => Object.assign(SAHNE.asker.yeni('atli', { ton: [.62, .1, .3][n], renk: new T.Color(c), boy: .82 * (buyuk ? 1.05 : .84) }), { ox: x, oz: z })); S.atliG.push(g); const f = bayrak(c, 3.5); f.position.set(-.5, 0, 0); f.bez.scale.setScalar(1.1); g.add(f); S.bez.push(f.bez); g.bez = f.bez; const d = new T.Mesh(new T.CircleGeometry(1.95, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false })); d.position.y = .05; g.add(d); const e = new T.Mesh(new T.RingGeometry(1.85, 2.1, 44).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', depthWrite: false })); e.position.y = .06; g.add(e); g.scale.setScalar(buyuk ? 1.05 : .8); sc.add(g); return g; };
    // Sürüklerken çizilen ok
    const okG = [1, 0].map(k => { const g = new T.BufferGeometry(), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: k ? '#ffffff' : '#e8412c', transparent: true, opacity: k ? .95 : 1, depthTest: false, side: T.DoubleSide })); m.renderOrder = 20 + (k ? 0 : 1); m.frustumCulled = false; m.visible = false; sc.add(m); return m; });
    S.okCiz = (p, c) => { okG.forEach((m, n) => { m.visible = !!p; if (!p) return; if (n) m.material.color.set(c); const w = n ? .3 : .5, uc = n ? 1.0 : 1.3, P = [], I = [], L = p.length - 1; let y = 0; const son = p[L], bas = p[Math.max(0, L - 3)]; for (let i = 0; i <= L; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(L, i + 1)], dx = b.x - a.x, dz = b.z - a.z, u = Math.hypot(dx, dz) || 1, k = Math.min(1, .35 + i / L); P.push(p[i].x - dz / u * w * k, .3, p[i].z + dx / u * w * k, p[i].x + dz / u * w * k, .3, p[i].z - dx / u * w * k); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q - 1, q + 1, q); } } const dx = son.x - bas.x, dz = son.z - bas.z, u = Math.hypot(dx, dz) || 1, vx = dx / u, vz = dz / u, q = P.length / 3; P.push(son.x - vz * uc, .3, son.z + vx * uc, son.x + vz * uc, .3, son.z - vx * uc, son.x + vx * uc * 1.55, .3, son.z + vz * uc * 1.55); I.push(q, q + 1, q + 2); m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); m.geometry.setIndex(I); }); };
    // Feribot
    { const f = new T.Group(); ag(kutu(3, .5, 1.15, .24), '#ffffff', 0, 0, 0, f); ag(kutu(2.8, .16, 1.18, .07), '#ff6552', 0, .16, 0, f); ag(kutu(1.7, .4, .8, .12), '#eaf6fb', -.1, .5, 0, f); ag(kutu(.7, .34, .62, .1), '#ffffff', .2, .9, 0, f); ag(sil(.12, .14, .5), '#ffb52e', -.6, 1.05, 0, f); if (ana) { sc.add(f); S.feribot = f; } }
    // Köpükler
    S.dalga = []; const dm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false }); for (let i = 0; i < 34; i++) { const k = new T.Mesh(kapsul, dm); k.rotation.x = -Math.PI / 2; k.position.set(ar(-34, 10), -1.08, -ar(9, 34)); k.f = rs() * 6; k.s = ar(.5, 1.1); sc.add(k); S.dalga.push(k); }
    S.bulut = bulutlar(sc, [[-46, -16, 1.5], [-40, 6, 1.7], [-44, 22, 1.9], [-30, 32, 1.8], [-12, 38, 2], [8, 37, 1.8], [25, 32, 1.9], [38, 20, 2], [43, 4, 1.8], [40, -14, 1.7], [30, -34, 1.7], [48, -28, 2], [-52, -34, 1.7], [-22, -48, 1.8], [55, 14, 2.2], [-58, 8, 2.2], [0, 50, 2.2], [36, 42, 2.4], [25, -21, 1.15], [28, -9, 1.2], [23, -29, 1.3], [-37, -9, 1.1], [-40, 46, 2.4]]);
    S.kamyonlar = []; return S;
  }
  function dagYap(sc, L) {
    L.forEach(([x, y, r, h, s]) => {
      const n = 26, k = 11, pos = [], col = [], idx = [], a1 = ar(0, 6), a2 = ar(0, 6), c = new T.Color(), A = new T.Color('#8fcf6c'), B = new T.Color(s ? '#8fae86' : '#74b85f'), C = new T.Color(s === 2 ? '#ffffff' : s ? '#a7b79b' : '#86c76a');
      for (let i = 0; i <= k; i++) for (let j = 0; j < n; j++) { const t = i / k, q = j / n * 6.2832, e = 1 + .16 * Math.sin(3 * q + a1) + .1 * Math.sin(5 * q + a2), yy = h * Math.pow(Math.max(0, Math.cos(t * 1.5708)), 1.35) * (1 + .22 * Math.sin(4 * q + a2) * Math.sin(t * 3.14)); pos.push(Math.cos(q) * r * t * e, yy - .03, Math.sin(q) * r * t * e); const f = yy / h; f > .55 + .07 * Math.sin(6 * q + a1) ? c.copy(C) : c.copy(A).lerp(B, Math.min(1, f * 1.9)); col.push(c.r, c.g, c.b); }
      for (let i = 0; i < k; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); ag(g, dagM, x, 0, -y, sc);
    });
  }
  // Göl: kumlu kenarı ve suyu olan ince yüzey, ilçe aralığını da örter
  function golYap(sc, L) { L.forEach(l => [[.34, '#f7e6bb', .02], [0, '#4cc3d9', .035], [-.6, '#74d8e8', .05]].forEach(([e, c, y]) => { const s = new T.Shape(); s.absellipse(0, 0, l.a / 2 + 1.1 + e, l.b / 2 + .7 + e, 0, Math.PI * 2); const k = new T.Mesh(new T.ShapeGeometry(s, 40), new T.MeshLambertMaterial({ color: c })); k.rotation.set(-Math.PI / 2, 0, l.r); k.position.set(l.x, y, -l.y); k.receiveShadow = true; sc.add(k); })); }
  const kapsul = (() => { const s = new T.Shape(); s.absarc(-.7, 0, .06, 1.57, 4.71); s.absarc(.7, 0, .06, -1.57, 1.57); return new T.ShapeGeometry(s, 6); })();
  const dagM = new T.MeshLambertMaterial({ vertexColors: true });

  /* ---------- Türkiye ---------- */
  function turkiye() {
    const sc = new T.Scene(), V = VERI.tr; sc.background = new T.Color('#2f9dc2'); isik(sc, 50);
    const R = ['#8adccf', '#b6e283', '#ffc284', '#fae59d', '#74cc92', '#cdbdf7', '#ffaa99'], yan = mat('#f3dcb2'), LL = (lo, la) => [(lo - 35.25) * 4.352, (la - 39) * 5.6];
    const boya = tuval(-44, -20, 44, 20, 2560, g => {
      g.lineJoin = 'round'; V.forEach(i => { yolu(g, i.p); g.fillStyle = g.strokeStyle = R[i.b]; g.lineWidth = .3; g.fill(); g.stroke(); });
      for (let i = 0; i < 260; i++) hare(g, ar(-42, 42), ar(-18, 18), ar(1.5, 5), sec(['#ffffff', '#ffffff', '#7ac46a', '#ffe9a0']), .2);
      for (let i = 0; i < 90; i++) { const x = ar(-17, 9), y = ar(-9, 6); g.save(); g.translate(x, y); g.rotate(ar(-.5, .5)); g.fillStyle = sec(['#f3d27a', '#e9c566', '#cfe28a']) + '88'; g.fillRect(-.6, -.4, 1.2, .8); g.restore(); }
      V.forEach(i => { yolu(g, i.p); g.strokeStyle = '#ffffffb8'; g.lineWidth = .16; g.stroke(); });
    }), ust = new T.MeshLambertMaterial({ map: boya });
    V.forEach(i => { const m = levha(i.p, 1.2, ust, yan); sc.add(m); i.m = m; });
    const asil = document.createElement('canvas'); asil.width = boya.image.width; asil.height = boya.image.height; asil.getContext('2d').drawImage(boya.image, 0, 0);
    dagYap(sc, [[44.3, 39.7, 1.5, 3, 2], [42.83, 38.95, .9, 1.5, 2], [35.45, 38.55, 1.1, 2.1, 2], [34.15, 38.12, .8, 1.3, 1], [41.1, 40.85, 1.1, 2, 2], [40.5, 40.65, 1, 1.5, 1], [39.3, 39.35, 1.2, 1.7, 2], [32.4, 37, 1.2, 1.7, 1], [33.4, 36.75, 1.1, 1.5, 1], [35.1, 37.55, 1.1, 1.9, 2], [30.4, 37.1, 1, 1.4, 1], [33.75, 41.05, 1, 1.3, 1], [36.6, 40.45, 1, 1, 0], [29.3, 37.55, .9, 1.2, 0], [43.9, 37.45, 1, 1.9, 2], [42.6, 37.85, 1, 1.4, 1], [28.1, 38.35, .8, 1, 0], [31.2, 40.65, .9, 1.1, 0], [38.3, 37.95, .9, 1.2, 0], [41.4, 39.5, .9, 1.2, 0], [43.4, 40.7, .8, 1, 0]].map(([a, b, r, h, k]) => [...LL(a, b), r, h, k]));
    golYap(sc, [[43, 38.62, 2.9, 1.5, .5], [33.4, 38.78, .9, 2.2, 0], [31.45, 37.75, .4, 1.1, .3], [30.87, 38.05, .1, .9, 0]].map(([a, b, w, h, q]) => { const [x, y] = LL(a, b); return { x, y, a: w, b: h, r: q }; }));
    { const ic = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }, L = []; for (let i = 0; i < 1500 && L.length < 330; i++) { const x = ar(-42, 40), y = ar(-17, 17), t = V.find(q => ic(x, y, q.p)); if (!t || [[43, 38.62, 3], [33.4, 38.78, 2], [31.45, 37.75, 1.9], [30.87, 38.05, 1.8]].some(g => Math.hypot(x - LL(g[0], g[1])[0], y - LL(g[0], g[1])[1]) < g[2]) || rs() > [.4, .45, .55, .06, 1, .16, .08][t.b]) continue; L.push([x, y, ar(.75, 1.15), t.b === 4 || t.b === 5 ? 1 : 0]); }
      cok(new T.ConeGeometry(.34, 1, 9), beyaz(), L.filter(q => q[3]).map(a => [a[0], .5 * a[2], -a[1], a[2], a[2], a[2], 0, sec(['#3f9463', '#4ba36a', '#368760'])]), sc); cok(TOPS, beyaz(), L.filter(q => !q[3]).map(a => [a[0], .34 * a[2], -a[1], .33 * a[2], .36 * a[2], .33 * a[2], 0, sec(['#5fb35a', '#74c163', '#4fa45a'])]), sc); }
    const d = tuval(-85, -60, 85, 60, 2048, g => { const r = g.createRadialGradient(0, 0, 10, 0, 0, 58); r.addColorStop(0, '#56c6d9'); r.addColorStop(1, '#2f9dc2'); g.fillStyle = r; g.fillRect(-85, -60, 170, 120); g.lineJoin = 'round';[5.4, 4.2, 3.1, 2.1].forEach(w => { g.strokeStyle = '#a8f0e440'; g.lineWidth = w; V.forEach(p => { yolu(g, p.p); g.stroke(); }); }); g.strokeStyle = '#ffffffb0'; g.lineWidth = .7; V.forEach(p => { yolu(g, p.p); g.stroke(); }); });
    const z = new T.PlaneGeometry(170, 120), uv = z.attributes.uv, p = z.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); const su = new T.Mesh(z, new T.MeshBasicMaterial({ map: d })); su.rotation.x = -Math.PI / 2; su.position.y = -1; sc.add(su);
    const S = { sc, il: V, bez: [], sancak: {} };
    // oz: { il: { o: öne çıkan beylik, n: bizim ilçe sayımız } }
    S.boyaIl = oz => {
      const g = boya.g2; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(asil, 0, 0); g.restore(); g.lineJoin = 'round'; V.forEach(i => { const q = oz[i.n], c = q.n ? RENK.U : q.r || RENK[q.o]; if (!c) return; g.save(); yolu(g, i.p); g.clip(); g.fillStyle = q.r ? q.r + '59' : (q.n ? ACIK.U : ACIK[q.o]) + (q.n ? 'b0' : '4d'); g.fill(); yolu(g, i.p); g.strokeStyle = c + (q.n ? 'ff' : '9c'); g.lineWidth = q.n ? .62 : .42; g.stroke(); yolu(g, i.p); g.strokeStyle = '#ffffffd0'; g.lineWidth = .16; g.stroke(); g.restore(); });
      boya.needsUpdate = true; V.forEach(i => { const n = oz[i.n].n, e = S.sancak[i.n]; if (n && !e) { const k = bayrak(RENK.U, 2.9); k.position.set(i.t[0], 0, -i.t[1]); k.bez.scale.setScalar(1.25); sc.add(k); S.bez.push(k.bez); S.sancak[i.n] = k; } if (e) { e.visible = !!n; e.bez.material.color.set(RENK.U); e.bez.material.emissive?.set(RENK.U); } });
    };
    // Haydut çadırları ve tekfur kaleleri: il kurtulunca kalkar, yerine sancak gelir. durum: { il: 'haydut' | 'tekfur' | '' }
    const kmp = {}; S.kamplar = durum => { const P = SAHNE.paket, D = (ad, K) => { const l = V.filter(i => durum[i.n] === ad), m = kmp[ad] ??= (() => { const q = new T.InstancedMesh(K().bit(), P.mal, 81); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; sc.add(q); return q; })(), O = new T.Object3D(); l.forEach((i, n) => { O.position.set(i.t[0], 0, -i.t[1]); O.rotation.y = (n % 5 - 2) * .22; O.scale.setScalar(ad === 'tekfur' ? .8 : .86); O.updateMatrix(); m.setMatrixAt(n, O.matrix); }); m.count = l.length; m.instanceMatrix.needsUpdate = true; };
      D('haydut', () => { const K = P.yap({ 1: '#5d4636', 5: '#7a4f30', 6: '#d8c39a', 7: '#8a5a38' }); K.m('y_tent', { s: 1.25, x: -.25, z: -.3, r: .3 }).m('y_tent', { s: .9, x: .95, z: .35, r: -.6 }); [[0, 0, .17, .42], [.08, .06, .1, .3]].forEach(([a, b, r, h], i) => K.k(r, h, 6, i ? '#ffc04a' : '#ff8a28', -.1 + a, .04, 1 + b)); for (let i = 0; i < 6; i++) K.g(new T.IcosahedronGeometry(.09, 0), '#8d8478', { x: -.1 + Math.sin(i * 1.05) * .27, y: .05, z: 1 + Math.cos(i * 1.05) * .27 }); return K.s(.035, .045, 1.9, 5, '#6e4526', -1, 0, .5).b(.62, .4, .04, '#2f2622', -.68, 1.4, .5, {}, .01); });
      D('tekfur', () => P.yap({ 1: '#7a4fb0', 3: '#8d99a0', 4: '#c9bda6', 5: '#7a4f30', 6: '#eadfc4' }).m('y_castle', { s: [.8, .8, .8] })); };
    S.bulut = bulutlar(sc, [[-50, -20, 1.1], [-30, 27, 1.2], [8, -23, 1], [38, 25, 1.3], [52, -20, 1.2], [-8, 27, 1]]); return S;
  }

  return { renkEkle, harita, turkiye, kamyon, salla, RENK, kutu, ag, sil };
})();
