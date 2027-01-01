// Rakip köyler ve beylikler: rastgele ama tekrarlanabilir. Aynı tohum hep aynı köyü verir, tekrar izleme ve öç alma buna dayanır.
KURAL.saldiri = {
  // Ordu yeri: talimhane yokken taban, birinci seviyede ilk, ötesinde seviye başına artar. adim: bir dokunuşta eklenen asker. yer: bir askerin tuttuğu yer
  yer: { taban: 45, ilk: 55, art: 1.2 }, asker: { pehlivan: [4, 1], okcu: [4, 1], atli: [1, 3], merdiven: [1, 3], koc: [1, 9], lagim: [1, 3], deli: [1, 4], tepegoz: [1, 16], sahmaran: [1, 11], anka: [1, 14] },
  // Hazır ordular: askerlerin ordu yerinden aldığı pay
  hazir: { denge: ['Dengeli', { koc: .14, merdiven: .09, atli: .23, pehlivan: .27, okcu: .27 }], kapi: ['Kapı kıran', { koc: .28, pehlivan: .4, okcu: .32 }], atli: ['Atlı akın', { atli: .62, merdiven: 0, okcu: .22, pehlivan: .16 }], asan: ['Sur aşan', { merdiven: .19, lagim: .14, pehlivan: .34, okcu: .33 }] },
  // Şan: yağmanın puanı. Sancak sayısına göre kazanılır, eli boş dönünce azalır. lig: [ad, kaç şandan başlar]
  san: { ilk: 100, al: [0, 8, 16, 26], ver: 12 }, lig: [['Yiğit', 0], ['Akıncı', 150], ['Alperen', 300], ['Bey', 500], ['Han', 800], ['Hakan', 1200]],
  // Beylik savaşı: saatler gerçek oyunun, saniyeler denemenin süresi. kisi: iki yandan kaçar köy, hak: herkesin saldırı hakkı
  beylik: { kisi: 5, hak: 2, hazirlikSaat: 12, savasSaat: 24, ara: 3.2, hazirlik: 15, savas: 300, ilk: 9, sik: 13, odul: 300, teselli: 90 },
  uye: [['Elif', 3, '#6a55ea'], ['Hasan', 1, '#0f8f83'], ['Murat', 0, '#d98a12'], ['Zeynep', -1, '#2f78c9']]
};
// Sefer haritası: herkesin kendi haritası. Yurdun dışındaki seksen ili bilgisayar tutar. tekfur: Marmara'daki eski kaleler, kalanı haydut yuvası
// Köylerin seviyesi konağa göre belirlenir, konak büyüyünce harita baştan başlar. boy: il büyüklüğü. kay: konak seviyesine eklenen, küçük illerde konak büyüdükçe biraz daha iner. hazine: yağma ganimetinin katı. vergi: günlük akçe. gun: bitince kaç gün sonra yenilenir, her sefer kat kat zorlaşır
KURAL.sefer = {
  tekfur: 'İstanbul,Edirne,Kırklareli,Tekirdağ,Çanakkale,Balıkesir,Bursa,Yalova,Kocaeli,Sakarya,Bilecik'.split(','), boy: [
    { ad: 'Küçük il', kay: s => -2 - Math.round(s / 10), hazine: .9, vergi: 3, odul: .6, olcek: .7 },
    { ad: 'Orta il', kay: () => 0, hazine: 1.3, vergi: 5, odul: 1, olcek: .82 },
    { ad: 'Büyük il', kay: () => 1, hazine: 1.7, vergi: 8, odul: 1.4, olcek: .92 },
    { ad: 'Büyük şehir', kay: () => 3, hazine: 2.3, vergi: 12, odul: 2, olcek: 1.05 },
    { ad: 'En büyük şehir', kay: () => 5, hazine: 3.5, vergi: 25, odul: 4, olcek: 1.25 }],
  kucuk: 'Bayburt,Tunceli,Ardahan,Gümüşhane,Kilis,Artvin,Çankırı,Iğdır,Bartın,Sinop,Bilecik,Kırşehir,Erzincan,Karabük,Karaman,Burdur,Kırıkkale,Bingöl,Kars,Hakkari,Yalova,Nevşehir,Bolu,Amasya,Siirt,Rize'.split(','),
  buyuk: 'Hatay,Manisa,Kayseri,Samsun,Balıkesir,Tekirdağ,Kahramanmaraş,Aydın,Van,Sakarya,Denizli,Muğla,Eskişehir,Mardin,Trabzon,Malatya,Erzurum,Ordu'.split(','), sehir: 'Ankara,İzmir,Bursa,Antalya,Konya,Adana,Gaziantep,Şanlıurfa,Kocaeli,Mersin,Diyarbakır'.split(','),
  gun: 30, zor: 2, kat: .25, odul: s => 60 + s * 25, bitti: s => 1000 + s * 200,
  nik: ['Tilki', 'Karga', 'Çakal', 'Sansar', 'Kirpi', 'Porsuk', 'Palabıyık', 'Fırtına', 'Gölge', 'Baltalı', 'Kurnaz', 'Uykusuz', 'Tombul'], ad: ['Hamza', 'Musa', 'Bekir', 'Remzi', 'Şaban', 'Dursun', 'Yakup', 'Selim', 'Cafer', 'Kadir', 'Rıfat', 'Nuri']
};
const RAKIP = (() => {
  const Math = TIPKI;
  const Q = KURAL.saldiri, KK = KURAL.kale, YP = KK.yapi, W = KK.en, H = KK.boy, S50 = KK.seviye.cok;
  const rs = t => { t = (t ^ 0x51ED270B) | 0; const f = () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; f.n = (a, b) => a + Math.floor(f() * (b - a + 1)); f.sec = l => l[Math.floor(f() * l.length)]; return f; };
  const ON = ['Ak', 'Kara', 'Gök', 'Kızıl', 'Boz', 'Yeşil', 'Sarı', 'Ulu', 'Taş', 'Çam'], SON = ['pınar', 'kaya', 'tepe', 'dere', 'hisar', 'söğüt', 'bayır', 'yayla', 'ova', 'burun'];
  const KISI = ['Kerem', 'Selin', 'Yusuf', 'Zehra', 'Tolga', 'Derya', 'Cemal', 'Nazlı', 'Barış', 'Esra', 'Orhan', 'Melek', 'Sinan', 'Gül', 'Emre', 'Hatice', 'Volkan', 'Pınar', 'Ramazan', 'Ece', 'İlker', 'Sevgi', 'Harun', 'Buse'];
  const BEYLIK = ['Karaca', 'Şahin', 'Poyraz', 'Yıldız', 'Toros', 'Boran', 'Gökçe', 'Aladağ', 'Kızılırmak', 'Munzur', 'Ihlara', 'Kaçkar'], RENK = ['#6a55ea', '#f59a00', '#1f8fc4', '#2f8f5a', '#c2417c', '#4b5bd0', '#8a5a2b'], SIMGE = ['dag', 'dalga', 'damla'];
  // İl: arazi ve yöresinin ürünü. Yağmada o ürün de gelir
  const DENIZ = 'Rize,Trabzon,Giresun,Ordu,Samsun,Sinop,İzmir,Antalya,Mersin,Muğla,Aydın,Balıkesir,Çanakkale,Hatay,Adana,Artvin,Kocaeli,Tekirdağ,Zonguldak'.split(','), DAG = 'Erzurum,Kars,Ağrı,Van,Bitlis,Hakkâri,Tunceli,Bingöl,Bayburt,Gümüşhane,Bolu,Kastamonu,Isparta,Malatya'.split(','), OVA = 'Konya,Ankara,Eskişehir,Kayseri,Sivas,Yozgat,Aksaray,Niğde,Kütahya,Manisa,Denizli,Afyonkarahisar,Şanlıurfa,Diyarbakır,Gaziantep,Edirne'.split(',');
  const IL = [...DENIZ.map(n => [n, 'deniz']), ...DAG.map(n => [n, 'dag']), ...OVA.map(n => [n, 'ova'])], URUN = { deniz: ['zeytin', 'bal', 'kivi'], dag: ['peynir', 'bal', 'un'], ova: ['bugday', 'biber', 'sogan', 'un'] };

  // Hangi seviyede kaç yapı olur
  const kac = s => ({ kule: 3 + (s >= 5) + (s >= 11) + (s >= 22), mancinik: 1 + (s >= 14), zemberek: (s >= 4) + (s >= 17), kazan: 2 + (s >= 9) + (s >= 20), kisla: +(s >= 7), yuva: (s >= 10) + (s >= 24), evren: (s >= 22) + (s >= 38), ambar: 1 + (s >= 10), carsi: 1, ev: 4 + (s >= 6) + (s >= 12), cukur: Math.min(6, 2 + Math.floor(s / 5)) });
  // Üretim yapıları: rakip köy de çalışan bir köydür. Yarısı surun içinde, kalanı dışarıda durur
  const URET = ['zeytin', 'biber', 'sogan', 'bugday', 'islik', 'ahir', 'aricilik', 'degirmen', 'talim'], uretSay = s => Math.min(9, 4 + Math.floor(s / 4));
  // Sur iskeleti: dış sur, bölmeler ve kapılar. oda: [x, y, en, boy] iç ölçüler, ilki konağın odası
  function iskelet(f, s) {
    const tur = f.sec(s < 3 ? ['tek', 'iki'] : s < 7 ? ['iki', 'iki', 'uc', 'yan'] : ['uc', 'yan', 'hac', 'ic', 'ic']), w = f.n(15, 18), h = f.n(tur === 'uc' ? 20 : 18, 22), x = Math.floor((W - w) / 2) + f.n(-1, 1), y = f.n(6, Math.max(6, 30 - h)), X = x + w - 1, Y = y + h - 1, q = { d: [[x, y, w, h]], y: [], v: [], kapi: [], sil: [], oda: [] };
    const orta = (a, b, kac = []) => { let k; do k = f.n(a + 2, b - 2); while (kac.some(n => Math.abs(n - k) < 2)); return k; }, geri = f() < .7; // geri: konak arkada
    if (tur === 'tek') { q.oda = [[x + 1, y + 1, w - 2, h - 2]]; }
    if (tur === 'iki') { const m = y + Math.round(h * (geri ? .45 : .55)); q.y.push([x + 1, m, w - 2]); q.kapi.push([orta(x, X), m]); const u = [x + 1, y + 1, w - 2, m - y - 1], a = [x + 1, m + 1, w - 2, Y - m - 1]; q.oda = geri ? [u, a] : [a, u]; }
    if (tur === 'uc') { const a = y + 6 + f.n(0, 1), b = Y - 6 - f.n(0, 1); q.y.push([x + 1, a, w - 2], [x + 1, b, w - 2]); q.kapi.push([orta(x, X), a], [orta(x, X), b]); const o = [[x + 1, y + 1, w - 2, a - y - 1], [x + 1, a + 1, w - 2, b - a - 1], [x + 1, b + 1, w - 2, Y - b - 1]]; q.oda = f() < .6 ? [o[1], o[0], o[2]] : [o[0], o[1], o[2]]; }
    if (tur === 'yan') { const m = x + Math.round(w * (geri ? .4 : .6)); q.v.push([m, y + 1, h - 2]); q.kapi.push([m, orta(y, Y)]); const u = [x + 1, y + 1, m - x - 1, h - 2], a = [m + 1, y + 1, X - m - 1, h - 2]; q.oda = u[2] > a[2] ? [u, a] : [a, u]; }
    if (tur === 'hac') { const m = y + Math.round(h * .5), n = x + Math.round(w * .5); q.y.push([x + 1, m, w - 2]); q.v.push([n, y + 1, h - 2]); q.kapi.push([orta(x, n), m], [orta(n, X), m], [n, orta(m, Y)]); q.oda = [[x + 1, y + 1, n - x - 1, m - y - 1], [n + 1, y + 1, X - n - 1, m - y - 1], [x + 1, m + 1, n - x - 1, Y - m - 1], [n + 1, m + 1, X - n - 1, Y - m - 1]]; if (f() < .5) q.oda = [q.oda[1], q.oda[0], q.oda[3], q.oda[2]]; }
    if (tur === 'ic') { const a = x + 4, b = y + 4 + f.n(0, 1), n = w - 8, m = h - 9; q.d.push([a, b, n, m]); q.kapi.push(f() < .5 ? [a + Math.floor(n / 2), b + m - 1] : [f() < .5 ? a : a + n - 1, b + Math.floor(m / 2)]); q.oda = [[a + 1, b + 1, n - 2, m - 2], [x + 1, y + 1, w - 2, h - 2]]; }
    const ks = q.v.map(v => v[0]), ys = q.y.map(v => v[1]); q.kapi.push([orta(x, X, ks), Y]); if (s > 4 || f() < .4) { const t = f(); q.kapi.push(t < .5 ? [f() < .5 ? x : X, orta(y, Y, ys)] : [orta(x, X, ks), y]); }
    return q;
  }
  function dene(tohum, s) {
    const f = rs(tohum), q = iskelet(f, s), l = KUSAT.ac({ ...q, yapi: [] }, s), G = new Uint8Array(W * H), dol = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) G[j * W + i] = Math.max(G[j * W + i], v); };
    l.forEach(b => { G[b.y * W + b.x] = 3; }); q.kapi.forEach(([x, y]) => { dol(x - 2, y, 5, 1, 1); dol(x, y - 2, 1, 5, 1); }); l.forEach(b => { G[b.y * W + b.x] = 3; }); // kapının önü boş kalır
    const olur = (x, y, e, bos) => { if (x < 1 || y < 1 || x + e > W - 1 || y + e > H - 1) return false; for (let j = y; j < y + e; j++) for (let i = x; i < x + e; i++) if (G[j * W + i]) return false; if (bos) for (let j = y - 1; j <= y + e; j++) for (let i = x - 1; i <= x + e; i++) if (G[j * W + i] === 2) return false; return true; }, tut = [];
    const koy = (tip, odalar, puan, sf = 0) => { odalar = odalar.filter(o => o[2] >= YP[tip].en && o[3] >= YP[tip].en); if (!odalar.length) return false; const e = YP[tip].en, tz = YP[tip].tuzak; let en = null; for (let n = 0; n < 150; n++) { const o = f.sec(odalar), x = f.n(o[0], o[0] + o[2] - e), y = f.n(o[1], o[1] + o[3] - e); if (!olur(x, y, e, !tz && n < 110)) continue; const p = puan(x + e / 2, y + e / 2) + f() * 2.5; if (!en || p > en[0]) en = [p, x, y]; if (n > 40 && en) break; } if (!en) return false; const b = { tip, x: en[1], y: en[2], sev: Math.max(1, Math.min(S50, s + sf)) }; l.push(b); if (!tz) dol(b.x, b.y, e, e, 2); else G[b.y * W + b.x] = 1; tut.push({ tip, x: b.x + e / 2, y: b.y + e / 2 }); return b; };
    const ayri = (tip, k = 1) => (x, y) => Math.min(9, ...tut.filter(t => !tip || t.tip === tip).map(t => Math.hypot(t.x - x, t.y - y))) * k, [ana, ...yan] = q.oda, hep = q.oda, n = kac(s), kn = koy('konak', [ana], (x, y) => -Math.hypot(x - ana[0] - ana[2] / 2, y - ana[1] - ana[3] / 2)); if (!kn) return null; const KX = kn.x + 2, KY = kn.y + 2, yakin = (x, y) => -Math.hypot(x - KX, y - KY) * .5;
    let ok = 1; const ekle = (tip, oda, puan) => { for (let i = 0; i < n[tip]; i++) if (!koy(tip, oda, puan, f.n(-1, 1) * (s > 3))) ok = 0; };
    ekle('mancinik', hep, (x, y) => ayri('mancinik')(x, y) + yakin(x, y)); ekle('zemberek', hep, (x, y) => ayri('zemberek')(x, y) + yakin(x, y) * .5); ekle('kule', hep, ayri('kule', 1.4)); ekle('yuva', hep, (x, y) => ayri('yuva')(x, y) + yakin(x, y)); ekle('evren', hep, (x, y) => ayri('evren')(x, y) + yakin(x, y) * .6); ekle('kisla', yan.length ? yan : hep, ayri(0, .5)); ekle('ambar', yan.length ? yan : hep, ayri(0, .6)); ekle('carsi', hep, ayri('ambar')); ekle('kazan', hep, (x, y) => ayri('kazan')(x, y) - Math.min(...q.kapi.map(k => Math.hypot(k[0] - x, k[1] - y))) * .8); if (!ok) return null;
    const [dx, dy, dw, dh] = q.d[0], dis = [[1, 2, W - 2, dy - 3], [1, dy + dh + 1, W - 2, H - dy - dh - 3], [1, 3, dx - 2, H - 6], [dx + dw + 1, 3, W - dx - dw - 2, H - 6]].filter(o => o[2] >= 2 && o[3] >= 2); for (let i = 0; i < n.ev; i++) koy('ev', i < Math.ceil(n.ev / 2) ? hep : dis, ayri('ev', .8));
    const ur = [...URET.slice(0, uretSay(s))].sort(() => f() - .5); ur.forEach((t, i) => { const a = i < ur.length / 2 ? [hep, dis] : [dis, hep]; koy(t, a[0], ayri(0, .5)) || koy(t, a[1], ayri(0, .5)); });
    for (let i = 0; i < n.cukur; i++) { const k = f.sec(q.kapi); koy('cukur', [[Math.max(1, k[0] - 3), Math.max(1, k[1] - 3), 7, 7]], () => 0); }
    koy('kese', [ana], yakin) || koy('kese', hep, yakin); return l; // kese en sonda: eski köylerin yerleşimi değişmez
  }
  // Koçbaşının ve yayanın kapılardan konağa yolu olmalı
  function yolVar(l) { const S = KUSAT.kur(l, { ordu: {} }), G = S.G; return S.disKapi.length > 0 && S.disKapi.every(k => { const O = [k.y * W + k.x], V = new Set(O); while (O.length) { const i = O.pop(), x = i % W, y = (i - x) / W; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, w = y + c, j = w * W + u; if (u < 0 || w < 0 || u >= W || w >= H || V.has(j) || S.disari(u, w)) continue; const b = G[j] >= 0 ? S.yapi[G[j]] : null; if (b?.tip === 'konak') return true; if (b && b.tip !== 'kapi') continue; V.add(j); O.push(j); } } return false; }); }
  const duzen = (tohum, s) => { for (let i = 0; i < 60; i++) { const l = dene(tohum + i * 7919, s); if (l && yolVar(l)) return l; } return KUSAT.ac(KK.duzen.uclu, s, tohum & 1); };
  // Bir oyuncunun köyü: { tohum, sev, ad, kisi, il, yer, renk, simge }
  const koy = (tohum, sev) => { const f = rs(tohum * 31 + 5), [il, yer] = f.sec(IL), a = f.sec(ON), b = f.sec(SON); return { tohum, sev, ad: a + b, kisi: f.sec(KISI), il, yer, urun: f.sec(URUN[yer]), renk: f.sec(RENK), simge: f.sec(SIMGE) }; };
  const beylik = tohum => { const f = rs(tohum * 17 + 3); return { ad: f.sec(BEYLIK), renk: f.sec(RENK), simge: f.sec(SIMGE) }; };
  const kap = t => t ? Math.round(Q.yer.ilk + (t - 1) * Q.yer.art) : Q.yer.taban, yer = o => Object.entries(o).reduce((a, [t, n]) => a + n * Q.asker[t][1], 0);
  // Hazır orduyu verilen yere göre kurar. acik: talimhanenin açtığı askerler
  const hazir = (id, k, acik) => { const o = {}; let kal = k; const p = Q.hazir[id][1], l = Object.keys(p).filter(t => p[t] && acik(t)), top = l.reduce((a, t) => a + p[t], 0); l.forEach(t => { const y = Q.asker[t][1]; let n = Math.floor(k * p[t] / top / y + (t === 'koc' ? .35 : 0)); n = Math.min(n, t === 'koc' ? 3 : 99, Math.floor(kal / y)); if (n) { o[t] = n; kal -= n * y; } }); const d = p.pehlivan >= p.okcu ? 'pehlivan' : 'okcu'; if (kal > 0) o[d] = (o[d] || 0) + kal; return o; };
  // Bilgisayarın ordusuna seviyesine göre bir özel karakter katar, yerini öteki askerlerden açar
  const ozelKat = (o, s, tohum, tek) => { const l = ['tepegoz', 'sahmaran', 'anka', 'deli'].filter(t => KK.asker[t].talim + 2 <= s); if (!l.length) return o; const t = l[tohum % l.length], n = t === 'deli' ? 2 : 1, r = { ...o }; let y = Q.asker[t][1] * n; for (const k of ['pehlivan', 'okcu', 'atli']) { const c = Math.min(r[k] || 0, Math.ceil(y / Q.asker[k][1])); if (c < 1) continue; const al = Math.min(c, Math.ceil((r[k] || 0) * .6)); r[k] -= al; y -= al * Q.asker[k][1]; if (y <= 0) break; } r[t] = tek ? 1 : n; return r; };
  const servet = k => Math.round((110 + k.sev * 45 + 80 * 1.09 ** k.sev) * (.8 + (k.tohum % 9) / 18) / 5) * 5, lig = n => Q.lig.filter(l => n >= l[1]).at(-1)[0];
  return { ozelKat, koy, duzen, beylik, kap, yer, hazir, servet, lig, rs, yolVar };
})();
