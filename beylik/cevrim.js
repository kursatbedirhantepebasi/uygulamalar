// Çevrimiçi oyun: giriş, kayıt, gerçek rakipler, beylik, savaş, harita. Kuralları sunucu/kurulum.sql koyar, burası yalnız konuşur ve çizer.
// ayar.js içinde sunucu yazmıyorsa null olur ve oyun tek kişilik denemesine döner.
const CEVRIM = (() => {
  if (!self.AYAR?.sunucu) return null;
  const SURUM = 1, KR = KURAL, KL = KR.kale, YP = KL.yapi, W = KL.en, H = KL.boy, AD = KR.urunAd, $ = i => document.getElementById(i), A62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // Köy yazısı bu sıraya dayanır: yeni yapı türü yalnız sona eklenir
  const TUR = ['konak', 'kule', 'mancinik', 'zemberek', 'kazan', 'kisla', 'yuva', 'ambar', 'carsi', 'ev', 'zeytin', 'biber', 'sogan', 'bugday', 'islik', 'degirmen', 'aricilik', 'ahir', 'talim', 'cukur', 'sur', 'kapi', 'demirci', 'kervan', 'evren', 'kese'];
  const ILK = {}; KL.benim.yapi.forEach(([t]) => ILK[t] = (ILK[t] || 0) + 1);
  const RENK = ['#d63a26', '#e07b00', '#2f8f5a', '#0f8f97', '#1f7fc4', '#5b4bd6', '#c2417c', '#8a5a2b'], SIMGE = { dag: ['Dağ', '<path d="M2 20 9 7 13 13 15.500 9.500 22 20Z" fill="currentColor"/>'], dalga: ['Dalga', '<path d="M2 9q2.500-3 5 0t5 0 5 0 5 0M2 15.500q2.500-3 5 0t5 0 5 0 5 0" stroke="currentColor" stroke-width="2.800" fill="none" stroke-linecap="round"/>'], damla: ['Damla', '<path d="M12 2.500Q19 11 19 15T12 21.500 5 15 12 2.500Z" fill="currentColor"/>'] };
  let O, D, IK; // oyun.js içinden gelen işlevler
  const C = { ben: null, b: null, hal: 'bekle', tab: 'savas', mesaj: [], koyler: {}, gec: [], sonM: 0, kutu: 0, son: '', t: 1, form: null, liste: null, ara: '', sira: null, emin: '', mSec: 0, kod: '', yeni: 0 };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), svg = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, sakin = () => !O.savasta();
  const oku = (k, y) => { try { return JSON.parse(localStorage.getItem(k)) ?? y; } catch { return y; } }, koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  // Cihazın gizli anahtarı: ilk açılışta burada üretilir
  const JET = 'bahce-sancak-jeton', KYR = 'bahce-sancak-kuyruk', DVT = 'bahce-sancak-davet'; let jeton = oku(JET, ''); if (!/^[0-9a-f]{64}$/.test(jeton)) { jeton = [...crypto.getRandomValues(new Uint8Array(32))].map(n => n.toString(16).padStart(2, '0')).join(''); koy(JET, jeton); }

  // Davet: linkten (?davet=beylik) ya da sunucudaki kutudan gelir. Katılana ya da vazgeçene kadar cihazda durur
  const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/; try { const d = new URLSearchParams(location.search).get('davet'); if (UUID.test(d)) { koy(DVT, { id: d }); history.replaceState(null, '', location.pathname); } } catch { }
  C.davet = oku(DVT, null); if (!UUID.test(C.davet?.id)) C.davet = null; const davetYaz = d => { C.davet = d; koy(DVT, d); }, davetLink = () => `${location.origin}${location.pathname}?davet=${C.b.id}`;
  navigator.storage?.persist?.().catch(() => { });

  /* ---- Sunucuya tek kapı ---- */
  async function cagir(is, v = {}, sn = 12, son) {
    const k = new AbortController(), z = setTimeout(() => k.abort(), sn * 1000); let d, r;
    try { r = await fetch(`${AYAR.sunucu}/rest/v1/rpc/oyun`, { method: 'POST', signal: k.signal, keepalive: !!son, headers: { 'content-type': 'application/json', apikey: AYAR.anahtar }, body: JSON.stringify({ p_jeton: jeton, p_is: is, p_veri: v }) }); d = await r.json().catch(() => null); }
    catch { hal('yok'); throw new Error('Bağlantı yok, yeniden dene'); } finally { clearTimeout(z); }
    if (r.ok) { hal('acik'); return d; } if (d?.code === 'P0001') { hal('acik'); throw Object.assign(new Error(d.message), { kural: 1 }); } hal(d?.code ? 'acik' : 'yok'); throw new Error('Sunucu yanıt vermedi, yeniden dene');
  }
  function hal(h) { if (C.hal === h) return; const e = C.hal; C.hal = h; if (O) { O.ayarYaz(); if (e === 'yok' && h === 'acik') bosalt(); } }
  // Düğmeye basılan işler: sürerken düğme kapanır, olmazsa nedeni yazılır
  async function dene(b, f) { if (b) b.disabled = true; try { return await f(); } catch (e) { O.bildir(e.message); return null; } finally { if (b?.isConnected) b.disabled = false; } }
  // Savaş sonuçları: bağlantı koparsa cihazda bekler, gelince yollanır
  let akiyor = 0; const kuyruk = oku(KYR, []); async function bosalt() {
    if (akiyor) return; akiyor = 1;
    while (kuyruk.length) { const q = kuyruk[0]; if (Date.now() - q.an < 15e5) { try { const r = await cagir(q.is, q.v); if (r?.toplam != null) { D().san = r.toplam; } } catch (e) { if (!e.kural) break; if (e.message.startsWith('Çok hızlı')) { setTimeout(bosalt, 8000); break; } if (Date.now() - q.an < 3e4) O.bildir(e.message); } } kuyruk.shift(); koy(KYR, kuyruk); }
    akiyor = 0;
  }
  const yolla = (is, v) => { kuyruk.push({ is, v, an: Date.now() }); koy(KYR, kuyruk); return bosalt(); };

  /* ---- Köyün yazısı: her yapı dört harf (tür, x, y, seviye) ---- */
  const kodla = l => l.map(b => A62[TUR.indexOf(b.tip)] + A62[b.x] + A62[b.y] + A62[b.sev]).join('');
  // kendi değilse kurallara uymayan köy geri çevrilir: çakışan yapı, fazla kule, konağı aşan seviye
  function coz(s, kendi) {
    if (typeof s !== 'string' || s.length % 4 || s.length > 4000) return null; const l = [], G = new Uint8Array(W * H), n = {}; let konak = 0;
    for (let i = 0; i < s.length; i += 4) { const [t, x, y, sev] = [...s.slice(i, i + 4)].map(c => A62.indexOf(c)), tip = TUR[t], p = YP[tip]; if (!p || sev < 1 || sev > KL.seviye.cok || x < 1 || y < 1 || x + p.en > W - 1 || y + p.en > H - 1) return null; for (let a = 0; a < p.en; a++) for (let b = 0; b < p.en; b++) { const g = (y + b) * W + x + a; if (G[g]) return null; G[g] = 1; } n[tip] = (n[tip] || 0) + 1; if (tip === 'konak') konak = sev; l.push({ tip, x, y, sev }); }
    if (n.konak !== 1 || !kendi && l.some(b => b.sev > konak + KL.seviye.pay || n[b.tip] > Math.max(ILK[b.tip] || 1, KL.cok(b.tip, konak)))) return null; return l;
  }
  const paket = () => { const { savaslar, soh, istek, bs, sav, istedim, kale, ...d } = O.sakla(); return { ...d, kale: kodla(kale), yeni: kale.flatMap((b, i) => b.yeni ? [i] : []) }; };
  const ac = k => { const { yeni, ...d } = JSON.parse(k); d.kale = coz(d.kale, 1); if (!d.kale) throw 0; (yeni || []).forEach(i => { if (d.kale[i]) d.kale[i].yeni = 1; }); return d; }, ozu = d => JSON.stringify({ ...d, zaman: 0, ekran: 0, ag: 0 });

  /* ---- Kayıt ---- */
  async function yaz(son) {
    if (!C.ben || C.yaziyor || C.sil) return; const d = paket(), oz = ozu(d), kt = D().ag.kutu; if (oz === C.son && kt === C.kutu) return; C.yaziyor = 1;
    try { const r = await cagir('kaydet', { kayit: JSON.stringify(d), taban: D().ag.taban, kale: d.kale, konak: O.konakSev(), asker: O.askSev() }, 12, son); if (r.cakisma) C.oteki = r; else { D().ag.taban = r.an; C.son = oz; C.kutu = kt; O.kaydet(); } } catch { } C.yaziyor = 0;
  }
  function otekiAc(r) { let d; try { d = ac(r.kayit); } catch { return; } d.ag = { ...d.ag, taban: r.an }; O.devral(d); sifirla(); C.son = ozu(paket()); C.kutu = D().ag.kutu; }
  const sifirla = () => { const d = D(); d.ag = { taban: 0, kutu: 0, saldiri: 0, ...d.ag }; Object.assign(d, { soh: [], istek: [], bs: null, engel: d.engel || {} }); if (C.b) beylikYaz(); };

  /* ---- Giriş: köy varsa gelir, yoksa öğretici ad ve il sorar ---- */
  async function basla() {
    sifirla(); basYaz(); try { const r = await cagir('giris', { an: D().ag.taban }); if (r.surum > SURUM) return kart(`<h2>Oyun yenilendi</h2><p>Yeni sürüme geçmek için sayfayı yenile.</p><button class="ana" data-c="yenile">Yenile</button>`); C.sureler = r;
      if (r.yok) { C.ben = null; if (D().say.yurt) adSor(); O.ogrTaze(); } else { C.ben = r; C.kutu = D().ag.kutu; if (r.kayit) { if (sakin()) otekiAc(r); else C.oteki = r; } D().san = r.san; if (!D().say.yurt && !r.kayit) O.yurt(r.il); D().say.yurt = 1; basYaz(); bosalt(); durum(); } C.hazir = 1;
    } catch { setTimeout(basla, 8000); O.ogrTaze(); }
  }
  // Ad kutusunun altındaki uyarı: neden ilerlemediği kartın içinde yazar, imleç kutuya gider
  function adHata(m) { const e = $('ogrAd') || $('agAd'), p = e?.nextElementSibling; if (!e) return O.bildir(m); e.classList.add('hatali'); if (p?.classList.contains('hta')) { p.textContent = m; p.hidden = false; } e.focus(); }
  async function kur(ad, il, b) {
    ad = (ad || '').trim().replace(/\s+/g, ' '); if (ad.length < 3) { adHata(ad ? 'Adın en az 3 harf olsun' : 'Önce buraya adını yaz'); return false; } const y = b?.textContent; if (b) { b.disabled = true; b.textContent = 'Köyün kuruluyor…'; }
    try { C.ben = await cagir('koy_kur', { ad, il }); } catch (e) { if (b?.isConnected) { b.disabled = false; b.textContent = y; } adHata(e.message); return false; } C.hazir = 1; basYaz(); C.son = ''; yaz().then(() => { durum(); }); return true;
  }
  const kart = h => { const k = $('yeni'); k.innerHTML = `<div class="kart ag">${h}</div>`; k.hidden = false; k.querySelector('input')?.focus?.(); };
  const adGir = (id, yer, v = '', n = 16) => `<input id="${id}" class="yz" maxlength="${n}" placeholder="${yer}" value="${esc(v)}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done">`, HTA = '<p class="hta" role="alert" hidden></p>';
  const adSor = () => kart(`<h2>Adın ne olsun?</h2><p>Öteki oyuncular seni bu adla görür.</p>${adGir('agAd', 'Adın')}${HTA}<button class="ana" data-c="adVer">Tamam</button><button class="gc" data-c="anahtarGir">Köyüm var, anahtarımla gir</button>`);

  /* ---- Durum: beylik, savaş, gelen saldırılar, hediyeler. Aralıklı sorulur ---- */
  async function durum() {
    if (!C.ben || C.dur) return; C.dur = 1; try { const d = await cagir('durum', { kutu: C.kutu, saldiri: D().ag.saldiri, mesaj: C.sonM }); if (!C.sil) uygula(d); } catch { } C.dur = 0; C.t = O.sure() + (D().klan ? 12 : D().bs && D().bs.faz !== 'son' ? 25 : 45);
  }
  function uygula(d) {
    const g = D(), eB = C.b, yeniB = eB?.id !== d.b?.id; const { b, kutu, gelen, ...ben } = d; C.ben = { ...C.ben, ...ben }; g.ag.ad = d.ad; if (!kuyruk.length && sakin()) g.san = d.san;
    if (yeniB) { C.mesaj = []; C.sonM = 0; if (eB && !b) O.bildir(`${eB.ad} Beyliği’nden ayrıldın`); } C.b = b || null; if (b) { b.mesaj.forEach(m => { if (m.id > C.sonM) { C.mesaj.push({ ...m, an: Date.now() - m.dk * 6e4 }); C.sonM = m.id; if (m.kim !== C.ben.id && !(g.klan && C.tab === 'sohbet')) C.yeni++; } }); C.mesaj.splice(0, C.mesaj.length - 60); if (yeniB) C.yeni = 0; }
    C.sonD = 1; beylikYaz(); if (C.rk !== KR.klan.U[1]) { C.rk = KR.klan.U[1]; O.haritaTaze(); } hediye(kutu); saldirilar(gelen); basYaz(); O.gorevCiz(); if (g.klan) ciz(); if (O.savasta() !== 'vur') O.isler(); 
  }
  // Sunucudaki beyliği oyunun kendi alanlarına yazar
  function beylikYaz() {
    const g = D(), b = C.b; KR.klan.U = b ? [b.ad, b.renk] : ['Senin', RENK[0]]; SAHNE.renkEkle('U', KR.klan.U[1]); if (!b) { g.bs = null; g.emek = 0; g.hafta = { is: { un: 0, peynir: 0, akin: 0 }, tamam: {} }; return; }
    const ben = b.uye.find(q => q.ben), is = {}, tamam = {}; C.bey = !!ben?.bey; g.emek = ben?.emek || 0; for (const k in KR.hafta.is) { is[k] = b.isler[k] || 0; KR.hafta.is[k].hedef = b.hedef[k]; if (b.isler['t_' + k]) tamam[k] = 1; } g.hafta = { is, tamam };
    g.bs = b.ara != null ? { faz: 'ara', kal: 99 } : savasYaz(b.savas);
  }
  const koyYap = q => { const h = ILLER2.H(q.ad + q.il), yer = O.yurtYer(q.il), u = { deniz: ['zeytin', 'bal', 'kivi'], dag: ['peynir', 'bal', 'un'], ova: ['bugday', 'biber', 'sogan', 'un'] }[yer]; return { id: q.id, gercek: 1, ad: q.ad, kisi: q.ad, il: ILLER2.ad(q.il), sev: q.sev, tohum: 1 + h % 99999, yer, urun: u[h % u.length], renk: q.b?.renk || q.renk || RENK[h % 8], simge: q.b?.simge || q.simge || 'dag', beylik: q.b?.ad }; };
  function savasYaz(w) {
    if (!w) return null; const bot = w.bot && RAKIP.beylik(w.bot), ad = bot ? bot.ad : w.ad, renk = bot ? bot.renk : w.renk, simge = bot ? bot.simge : w.simge, kk = w.id + (w.faz === 'hazir' ? 'h' : 's'), L = C.koyler[kk]; if (!L && w.faz !== 'son') koyleriAl(w.id, kk);
    const biz = w.biz.map((q, i) => ({ ...q, renk: C.b.renk, tohum: 1, duzen: L?.biz[i] })), onlar = w.onlar.map((q, i) => ({ ...(q.tohum ? RAKIP.koy(q.tohum, q.sev) : koyYap(q)), renk, simge, hak: q.hak, al: q.al, yz: q.yz, duzen: q.tohum ? undefined : L?.onlar[i] })), ben = biz.find(q => q.ben);
    return { id: w.id, faz: w.faz, kal: w.kal, sure: w.sure, ad, renk, simge, kaz: w.kaz, biz, onlar, odul: ben ? w.kaz ? 300 + ben.sev * 40 : 90 + ben.sev * 10 : 0, olay: w.olay.map(([b, k, h, s, yz]) => ({ biz: b, s, yz, kim: b ? biz[k].ben ? 'Sen' : biz[k].ad : onlar[k].kisi, kime: b ? O.koyAd(onlar[h]) : biz[h].ben ? 'Senin köyün' : O.koyAd({ ...biz[h], gercek: 1 }) })) };
  }
  async function koyleriAl(id, kk) { if (C.koyT === kk) return; C.koyT = kk; try { const r = await cagir('savas_koyler', { id }), c = l => (l || []).map(k => k && coz(k) || null); C.koyler = { [kk]: { biz: c(r.biz), onlar: c(r.onlar) } }; if (C.b) { beylikYaz(); if (D().klan) ciz(); } } catch { } C.koyT = ''; }
  function hediye(l) {
    const g = D(), y = []; (l || []).forEach(q => { if (q.id <= g.ag.kutu) return; g.ag.kutu = q.id; if (q.ne === 'davet') { const [id, kim, ad] = q.kim.split('|'); if (UUID.test(id) && !C.b) davetYaz({ id, kim, ad }); return; } if (q.ne === 'akce') { g.para += q.n; y.push(q.kim === 'savas' ? `Savaştan payına ${q.n} akçe düştü` : `Beylik sandığından ${q.n} akçe geldi`); } else if (q.ne.startsWith('as_') && KL.asker[q.ne.slice(3)]) { g.destek = [esc(q.kim), q.ne.slice(3), q.n]; y.push(`${q.kim} sana ${q.n} ${KL.asker[q.ne.slice(3)].ad.toLocaleLowerCase('tr')} yolladı, bir sonraki saldırıda yanında`); } else if (AD[q.ne]) { O.ekle(q.ne, q.n); y.push(`${q.kim} sana ${miktar(q.ne, q.n)} yolladı`); } });
    if (y.length) { O.stok(1); O.bildir(y.length > 2 ? `Beylikten ${y.length} hediye geldi` : y.join('. ')); O.kaydet(); C.yazT = 0; }
  }
  function saldirilar(l) {
    const g = D(), s = []; let al = 0; (l || []).forEach(q => { if (q.id <= g.ag.saldiri) return; g.ag.saldiri = q.id; const yg = q.tur === 'yagma', pay = q.g ?? q.s * 33, n = yg && q.s ? Math.round(Math.min(g.para * .12, 60 + 25 * O.konakSev()) * pay / 100) : 0; // giden akçe, kesenin ve ambarın ne kadarının yıkıldığına bağlı
      if (yg) { g.para += q.s ? -n : 40; al += n; } s.push(q); g.savaslar.unshift({ ad: q.ad, sancak: q.s, yuzde: q.y, uzak: q.id, izle: q.tekrar, ek: { savunma: 1, renk: q.renk || RENK[ILLER2.H(q.ad) % 8], simge: q.simge || 'dag', oc: yg ? q.id : 0, bs: !yg } }); }); if (!s.length) return; g.savaslar.length = Math.min(12, g.savaslar.length); O.stok(1); O.kaydet(); C.yazT = 0;
    const q = s[0]; O.bildir(s.length > 1 ? `Sen yokken köyüne ${s.length} saldırı geldi, ${s.filter(k => !k.s).length} tanesini püskürttün${al ? `. ${al} akçe gitti` : ''}` : q.s ? `${q.ad} sana saldırdı, ${q.s} sancak${al ? ` ve ${al} akçe` : ''} aldı` : `Köyün dayandı! ${q.ad} eli boş döndü`);
  }

  /* ---- Savaşlar ---- */
  async function rakip(sev) { try { const q = await cagir('rakip_bul', { sev, gec: C.gec }, 6); if (!q || q.yok) { C.gec = C.gec.slice(-3); return null; } C.gec.push(q.id); C.gec = C.gec.slice(-30); const l = coz(q.kale); return l && { k: koyYap(q), duzen: l }; } catch { return null; } }
  const tekrarYaz = k => JSON.stringify({ ...k, duzen: kodla(k.duzen) });
  const miktar = (k, n) => `${n} ${k === 'odun' || k === 'tas' ? '' : 'koli '}${AD[k]}`, yagmaBitir = (h, s, k, g) => yolla('yagma_bitir', { rakip: h.k.gercek ? h.k.id : null, s: s.sancak, y: s.yuzde, g, kayit: h.k.gercek ? tekrarYaz(k) : null });
  const vur = i => cagir('savas_vur', { i }).then(() => true, e => { O.bildir(e.message); return false; }), savasBitir = async (soz, s, k) => { if (await soz) { await yolla('savas_bitir', { s: s.sancak, y: s.yuzde, kayit: tekrarYaz(k) }); durum(); } };
  async function oc(q, b) { const r = await dene(b, () => cagir('oc_al', { id: q.uzak })); const l = r && coz(r.kale); if (r && !l) O.bildir('Köyü bulunamadı'); if (l) O.ordugah({ tur: 'yagma', oc: q, k: koyYap(r), duzen: l }); }
  // Başkasının yolladığı tekrar: sayıları denetlenmeden oynatılmaz
  function tekrarOku(t) {
    const k = JSON.parse(t), say = (v, a, b) => typeof v === 'number' && v >= a && v <= b, tablo = (o, c) => Object.fromEntries(Object.entries(o || {}).filter(([t, n]) => (KL.asker[t] || KL.kart[t] || t === 'bey') && say(n, 0, c))), duzen = coz(k.duzen, 1), o = k.o || {};
    if (!duzen || k.surum !== 4 || !Array.isArray(k.kom) || k.kom.length > 900) return null; const kom = k.kom.filter(q => Array.isArray(q) && say(q[0], 0, 1e4) && (q[1] === 'b' ? (KL.asker[q[2]] || q[2] === 'bey') && say(q[3], -9, 99) && say(q[4], -9, 99) : q[1] === 'k' ? KL.kart[q[2]] && say(q[3], -9, 99) && say(q[4], -9, 99) : true));
    return { duzen, kom, surum: 4, sancak: k.sancak | 0, yuzde: k.yuzde | 0, o: { tohum: say(o.tohum, 1, 1e6) ? o.tohum : 1, bas: KL.asker[o.bas]?.kahraman ? o.bas : 'bey', guc: say(o.guc, .5, 3) ? o.guc : 1, as: tablo(o.as, 50), ordu: tablo(o.ordu, 200), kart: tablo(o.kart, 9), servet: 0, sevM: say(o.sevM, 0, 50) ? o.sevM : 0 } };
  }
  async function izle(q, b) { if (!q.k) { const r = await dene(b, () => cagir('tekrar', { id: q.uzak })); try { q.k = r && tekrarOku(r.kayit); } catch { } if (!q.k) return r && O.bildir('Bu savaşın tekrarı açılamadı'); } O.tekrarAc(q); }

  /* ---- Beylik penceresi ---- */
  const once = dk => dk < 3 ? 'şimdi burada' : dk < 60 ? `${dk} dakika önce` : dk < 1440 ? `${Math.floor(dk / 60)} saat önce` : `${Math.floor(dk / 1440)} gün önce`, bay = (r, s) => `<i style="background:${r}">${svg((SIMGE[s] || SIMGE.dag)[1])}</i>`;
  function katilPanel() {
    const f = C.form; if (f) return `<div class="sat"><h2>Beylik kur</h2><button class="kap" data-c="formKapa">Geri</button></div><p class="kucuk" style="margin:4px 0 10px">Kuran bey olur. Arkadaşların adından bulup katılır.</p>${adGir('agBey', 'Beyliğin adı', f.ad, 14)}<h3>Sancağın rengi</h3><div class="rnk">${RENK.map(r => `<button data-c="renk" data-k="${r}" class="${r === f.renk ? 'v' : ''}" style="background:${r}" aria-label="Renk ${r}"></button>`).join('')}</div><h3>Sancağın işareti</h3><div class="smg">${Object.entries(SIMGE).map(([k, [a, d]]) => `<button data-c="simge" data-k="${k}" class="${k === f.simge ? 'v' : ''}" style="${k === f.simge ? `background:${f.renk}` : ''}">${svg(d)}${a}</button>`).join('')}</div><button class="ana gen" data-c="beylikKur">${IK.sancak}Beyliği kur</button>`;
    const l = C.liste; return `<h2>Beyliğini seç</h2><p class="kucuk" style="margin:4px 0 10px">Beylikte arkadaşlarınla savaşa girer, birbirinize asker ve ürün yollarsınız.</p><button class="ana gen" style="margin-top:0" data-c="formAc">${IK.sancak}Kendi beyliğini kur</button><h3>Ya da birine katıl</h3><div class="ybn">${adGir('agAra', 'Beylik ara', C.ara, 14)}<button data-c="ara">Ara</button></div>${!l ? '<p class="kucuk">Beylikler getiriliyor…</p>' : l.length ? l.map(b => `<div class="uye">${bay(b.renk, b.simge)}<div><p>${esc(b.ad)} Beyliği</p><small>${b.kisi} kişi, ${esc(ILLER2.ad(b.il))}. Konaklar ortalama ${b.sev}. seviye, ${b.galip} zafer</small></div><button data-c="katil" data-k="${b.id}" ${b.dolu ? 'disabled' : ''}>${b.dolu ? 'Dolu' : 'Katıl'}</button></div>`).join('') : `<p class="kucuk">${C.ara ? 'Bu adda beylik yok.' : 'Henüz beylik kurulmamış. İlkini sen kur!'}</p>`}`;
  }
  const sohCiz = () => { const g = D(), l = C.mesaj.filter(m => !g.engel[m.kim]); return l.length ? l.map(m => !m.ad ? `<p class="sis">${esc(m.m)}</p>` : `<p class="${m.kim === C.ben.id ? 'b' : ''}" ${m.kim !== C.ben.id ? `data-m="${m.id}"` : ''}>${m.kim === C.ben.id ? '' : `<b>${esc(m.ad)}</b>`}${esc(m.m)}${C.mSec === m.id ? `<span class="mis"><button data-c="sikayet" data-k="${m.id}">Şikâyet et</button><button data-c="engelle" data-k="${esc(m.kim)}">Engelle</button></span>` : ''}</p>`).join('') : '<p class="sis">Henüz mesaj yok. İlk sözü sen söyle.</p>'; };
  const istekN = () => C.sureler?.istek || 5; // bir kerede istenen miktarı sunucu söyler, eski sunucuda beştir ve odun ile taş istenmez
  const ASK = [['okcu', 8], ['pehlivan', 8], ['atli', 4]];
  function istekler() {
    const l = C.b.istek, g = D(); return (l.length ? `<h3>Yardım bekleyenler</h3>${l.map(q => { const as = q.ne === 'asker', t = q.n >= q.m, v = Math.min(q.m - q.n, Math.floor((g.stok[q.ne] || 0) + .001)); return `<div class="uye ist"><i style="background:${q.ben ? 'var(--red)' : 'var(--vio)'}">${as ? IK.kilic : IK[q.ne]}</i><div><p>${q.ben ? 'Sen' : esc(q.ad)}, ${as ? 'savaş için asker' : miktar(q.ne, q.m)} ${q.ben ? 'istedin' : 'istiyor'}</p>${as ? '' : `<div class="cub"><i style="width:${q.n / q.m * 100}%"></i></div>`}</div>${t ? '<button disabled>Geldi</button>' : q.ben ? '<button disabled>Bekliyor</button>' : as ? `<span class="ucl">${ASK.map(([a, n]) => `<button data-c="ver" data-k="${q.id}" data-n="${a}">${n} ${KL.asker[a].ad.toLocaleLowerCase('tr')}</button>`).join('')}</span>` : v ? `<button data-c="ver" data-k="${q.id}" data-n="${v}">${q.ne === 'odun' || q.ne === 'tas' ? v : `${v} koli`} ver</button>` : `<button disabled>${AD[q.ne]} yok</button>`}</div>`; }).join('')}` : '') + `<h3>Sen iste</h3><div class="dug"><button data-c="iste" data-k="asker">${IK.kilic}Asker</button>${[...(C.sureler?.istek ? ['odun', 'tas'] : []), 'zeytin', 'biber', 'sogan', 'bugday', 'yag', 'un', 'bal', 'peynir'].map(k => `<button data-c="iste" data-k="${k}">${IK[k]}${miktar(k, istekN())}</button>`).join('')}</div><p class="kucuk" style="margin-top:8px">${C.sureler?.istek ? `${C.sureler.istek_dk} dakikada` : 'Dört saatte'} bir malzeme isteyebilirsin.</p>`;
  }
  // Davet kartı: kim hangi beyliğe çağırıyor
  async function davetBak() {
    const d = C.davet; if (C.b) return davetYaz(null); if (!d.b) { if (d.ara) return; d.ara = 1; try { const l = await cagir('beylik_listele', { id: d.id }); if (!l[0] || l[0].dolu) { davetYaz(null); return O.bildir(l[0] ? `${l[0].ad} Beyliği dolmuş` : 'Davet edildiğin beylik dağılmış'); } d.b = l[0]; } catch { } finally { setTimeout(() => d.ara = 0, 8e3); } return; }
    C.davetT = 1; kart(`<h2>${d.kim ? `${esc(d.kim)} seni çağırıyor` : 'Bir beylik seni çağırıyor'}</h2><div class="uye">${bay(d.b.renk, d.b.simge)}<div><p>${esc(d.b.ad)} Beyliği</p><small>${d.b.kisi} kişi, ${esc(ILLER2.ad(d.b.il))}, ${d.b.galip} zafer</small></div></div><p>Beylikte birlikte savaşa girer, birbirinize asker ve ürün yollarsınız.</p><button class="ana" data-c="davetKatil">Katıl</button><button class="gc" data-c="davetSil">Şimdi değil</button>`);
  }
  const cagirKutu = () => `<h3>Arkadaşını çağır</h3><div class="ybn">${adGir('agDavet', 'Oyuncunun adı', C.dAd || '')}<button data-c="davet">Çağır</button></div><button class="gorbt" data-c="davetLink">${IK.klan}Oynamayana davet linki yolla</button>`;
  function uyeler() {
    const b = C.b, m = Math.max(1, ...b.uye.map(q => q.emek)); return cagirKutu() + `<h3>Üyeler</h3>` + `<p class="kucuk" style="margin:10px 0">Bey her pazar gecesi oyla seçilir. Beylik savaşının eşleşmesini o başlatır. Üç gün uğramazsa yerine başkası geçer.</p>${b.uye.map(q => { const oy = b.oyum === q.id, em = C.emin === q.id; return `<div class="uye">${`<i style="background:${q.bey ? b.renk : 'var(--mint)'}">${q.bey ? IK.bey : esc(q.ad[0])}</i>`}<div><p>${esc(q.ad)}${q.bey || q.ben ? ` <span>${[q.bey && 'bey', q.ben && 'sen'].filter(Boolean).join(', ')}</span>` : ''}</p><div class="cub"><i style="width:${q.emek / m * 100}%"></i></div><small>Konak ${q.sev}, ${q.san} şan. Emek ${q.emek}, ${q.oy} oy. ${q.ben || q.dk < 3 ? 'Şimdi burada' : once(q.dk)[0].toLocaleUpperCase('tr') + once(q.dk).slice(1)}</small></div><span class="kb2"><button data-c="oy" data-k="${q.id}" ${oy ? 'disabled' : ''}>${oy ? 'Oyun onda' : 'Oy ver'}</button>${C.bey && !q.ben ? `<button class="${em ? 'sal' : 'sil2'}" data-c="cikar" data-k="${q.id}">${em ? 'Evet, çıkar' : 'Çıkar'}</button>` : ''}</span></div>`; }).join('')}<button class="ince2 gen" data-c="ayril">${C.emin === 'ayril' ? 'Eminim, beylikten ayrıl' : 'Beylikten ayrıl'}</button>`;
  }
  function sirala() {
    const s = C.sira; if (!s) return '<p class="kucuk">Sıralama getiriliyor…</p>'; const ol = C.siraT === 'beylik'; return `<div class="tab iki3" role="tablist"><button data-c="siraT" data-k="" aria-selected="${!ol}">Oyuncular</button><button data-c="siraT" data-k="beylik" aria-selected="${ol}">Beylikler</button></div>${ol ? s.beylik.map((q, i) => `<p class="ol ${q.ben ? 'b' : 'n'}"><span>${i + 1}. ${esc(q.ad)} Beyliği<small>${q.kisi} kişi</small></span><b>${q.galip} zafer</b></p>`).join('') || '<p class="kucuk">Henüz beylik yok.</p>' : `<p class="kucuk" style="margin:6px 0 8px">${s.toplam} oyuncu içinde ${s.sira}. sıradasın.</p>` + s.oyuncu.map((q, i) => `<p class="ol ${q.ben ? 'b' : 'n'}"><span>${i + 1}. ${esc(q.ad)}<small>${esc(ILLER2.ad(q.il))}${q.b ? `, ${esc(q.b)} Beyliği` : ''}</small></span><b>${q.san} şan</b></p>`).join('')}`;
  }
  const TAB = [['savas', 'Savaş'], ['sohbet', 'Sohbet'], ['isler', 'İşler'], ['uye', 'Üyeler'], ['sira', 'Sıra']];
  function icerik() {
    if (!C.ben) return `<h2>Beylik</h2><p class="kucuk">${C.hal === 'yok' ? 'Sunucuya ulaşılamıyor. Bağlantın gelince kendiliğinden açılır.' : 'Önce köyünü kur.'}</p>`; const b = C.b; if (!b) return katilPanel() + `<h3>Saldırı kayıtların</h3>${O.kayitListe()}`; const t = C.tab;
    return `<div class="sat bgb"><h2>${bay(b.renk, b.simge)}${esc(b.ad)} Beyliği</h2><span style="color:var(--mut)">${b.uye.length} / ${b.cok} kişi</span></div><div class="tab bes" role="tablist">${TAB.map(([k, a]) => `<button role="tab" data-c="tab" data-k="${k}" aria-selected="${k === t}">${a}${k === 'sohbet' && C.yeni ? `<em>${Math.min(9, C.yeni)}</em>` : ''}</button>`).join('')}</div>${C.hal === 'yok' ? '<p class="kopuk">Bağlantı koptu, gelince sürer.</p>' : ''}${t === 'savas' ? (b.uye.length < 3 ? `<button class="gorbt" data-c="tab" data-k="uye">${IK.klan}Arkadaşını çağır</button>` : '') + O.bsPanel() + `<h3>Saldırı kayıtların</h3>${O.kayitListe()}` : t === 'isler' ? O.islerTab() : t === 'uye' ? uyeler() : t === 'sira' ? sirala() : `<div id="soh" class="ag">${sohCiz()}</div><div class="ybn">${adGir('agMesaj', 'Mesaj yaz', C.yazi || '', 160).replace('words', 'sentences').replace('done', 'send')}<button data-c="mesaj">Yolla</button></div><div class="dug hzl">${['Eşleşmeyi başlatalım', 'Ordunuzu hazırlayın', 'Güzel savaştı'].map(s => `<button data-c="hazir">${s}</button>`).join('')}</div>${Object.keys(D().engel).length ? `<button class="ince" data-c="engelKaldir">Engellediğin ${Object.keys(D().engel).length} kişiyi geri al</button>` : ''}${istekler()}`}`;
  }
  let sonCiz = '', sonGor = ''; function ciz(zor) {
    const k = $('klan'), a = document.activeElement, yz = a?.tagName === 'INPUT' && k.contains(a), gor = [!!C.b, C.tab, !!C.form].join(); if (yz && !zor && gor === sonGor) { const s = $('soh'); if (s) { s.innerHTML = sohCiz(); s.scrollTop = 1e6; } return; }
    if (C.tab === 'sohbet' && C.b) { C.yeni = 0; basYaz(); } const h = icerik(); if (h === sonCiz && k.firstChild && !zor) return; const y0 = k.scrollTop, s0 = $('soh'), alt = !s0 || s0.scrollHeight - s0.scrollTop - s0.clientHeight < 40, sy = s0?.scrollTop; sonCiz = h; sonGor = gor; k.innerHTML = h; k.scrollTop = y0; const s = $('soh'); if (s) s.scrollTop = alt ? 1e6 : sy; if (listeEski(8e3)) listele();
  }
  // Beyliği olmayan, pencereyi her açtığında ve açık tutarken yeni kurulan beylikleri görür
  const listeEski = ms => !C.b && C.ben && !C.listeT && (!C.liste || Date.now() - C.listeAn > ms);
  async function listele() { C.listeT = 1; C.listeAn = Date.now(); try { C.liste = await cagir('beylik_listele', { ara: C.ara }); } catch { C.liste = C.liste || []; } C.listeT = 0; if (D().klan) ciz(); }
  function basYaz() { const b = $('ben'), y = C.b ? `${C.b.ad} Beyliği` : C.ben?.ad || D().ag?.ad || 'Köyüm', e = b.querySelector('b'); if (e.textContent !== y) e.textContent = y; b.querySelector('i').style.background = C.b?.renk || RENK[0]; const n = $('nav').querySelector('[data-e=klan]'); if (n) n.classList.toggle('nk', C.yeni > 0 && !D().klan); }
  const birak = () => { C.b = null; C.mesaj = []; C.sonM = 0; C.liste = null; beylikYaz(); C.rk = KR.klan.U[1]; O.haritaTaze(); };

  /* ---- Düğmeler ---- */
  async function tik(a, d, b) {
    const g = D(), v = i => $(i)?.value || ''; if (a !== 'cikar' && a !== 'ayril') C.emin = '';
    if (a === 'yenile') return location.reload(); if (a === 'tab') { C.tab = d.k; $('klan').scrollTop = 0; ciz(1); if (d.k === 'sira') { try { C.sira = await cagir('siralama'); } catch { } if (g.klan) ciz(); } return; } if (a === 'siraT') { C.siraT = d.k; return ciz(1); }
    if (a === 'formAc') { C.form = { ad: '', renk: RENK[ILLER2.H(C.ben.ad) % 8], simge: 'dag' }; $('klan').scrollTop = 0; return ciz(1); } if (a === 'formKapa') { C.form = null; return ciz(1); } if ((a === 'renk' || a === 'simge' || a === 'beylikKur') && !C.form) return ciz(1); if (a === 'renk' || a === 'simge') { C.form.ad = v('agBey'); C.form[a] = d.k; return ciz(1); } if (a === 'ara') { C.ara = v('agAra'); C.liste = null; ciz(1); return listele(); }
    if (a === 'beylikKur') { C.form.ad = v('agBey'); const ad = C.form.ad.trim(), r = await dene(b, () => cagir('beylik_kur', C.form)); if (!r) return; O.bildir(`${ad} Beyliği kuruldu`); C.form = null; C.tab = 'savas'; O.ses('sancak3'); C.dur = 0; await durum(); return }
    if (a === 'katil') { const r = await dene(b, () => cagir('beylik_katil', { id: d.k })); if (!r) return listele(); C.tab = 'sohbet'; O.ses('sancak1'); C.dur = 0; await durum(); return }
    if (a === 'davet') { const r = await dene(b, () => cagir('davet', { ad: v('agDavet') })); if (!r) return; C.dAd = ''; if ($('agDavet')) { $('agDavet').value = ''; $('agDavet').blur(); } O.ses('sancak1'); return O.bildir(`Davet gitti. ${r.ad} oyunu açınca görecek`); }
    if (a === 'davetLink') { const url = davetLink(), text = `${C.b.ad} Beyliği’ne gel, köyünü kur, birlikte savaşalım!`; if (navigator.share) { try { await navigator.share({ title: 'Beylik', text, url }); return; } catch (e) { if (e?.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(`${text} ${url}`); O.bildir('Davet linki kopyalandı, arkadaşına yapıştır'); } catch { O.bildir(url); } return; }
    if (a === 'davetSil') { davetYaz(null); $('yeni').hidden = true; return; }
    if (a === 'davetKatil') { const d = C.davet, r = d && await dene(b, () => cagir('beylik_katil', { id: d.id })); davetYaz(null); $('yeni').hidden = true; if (!r) return; O.ses('sancak1'); O.bildir(`${d.b.ad} Beyliği’ne katıldın`); C.tab = 'sohbet'; C.dur = 0; return durum(); }
    if (a === 'ayril' || a === 'cikar') { const k = a === 'ayril' ? a : d.k; if (C.emin !== k) { C.emin = k; return ciz(1); } C.emin = ''; const r = await dene(b, () => cagir(a === 'ayril' ? 'beylik_cik' : 'uye_cikar', { id: d.k })); if (r && a === 'ayril') { birak(); basYaz(); ciz(1); } return durum(); }
    if (a === 'oy') { if (await dene(b, () => cagir('oy_ver', { id: d.k }))) { C.b.oyum = d.k; O.bildir('Oyunu verdin'); } return durum(); }
    if (a === 'mesaj' || a === 'hazir') { const e = $('agMesaj'), m = a === 'hazir' ? b.textContent : e.value.trim(); if (!m) return; const r = await dene(b, () => cagir('mesaj_yaz', { m })); if (!r) return; if (a === 'mesaj') { e.value = ''; C.yazi = ''; } C.dur = 0; return durum(); }
    if (a === 'sikayet') { C.mSec = 0; await dene(b, () => cagir('mesaj_sikayet', { id: +d.k })); C.mesaj = C.mesaj.filter(m => m.id !== +d.k); O.bildir('Mesaj şikâyet edildi ve sende gizlendi'); return ciz(1); } if (a === 'engelle') { g.engel[d.k] = 1; C.mSec = 0; O.bildir('Bu kişinin mesajlarını artık görmeyeceksin'); return ciz(1); } if (a === 'engelKaldir') { g.engel = {}; return ciz(1); }
    if (a === 'iste') { if (await dene(b, () => cagir('istek_ac', { ne: d.k }))) O.bildir(d.k === 'asker' ? 'Asker istedin, beyliğin görecek' : `${miktar(d.k, istekN())} istedin`); return durum(); }
    if (a === 'ver') { const q = C.b.istek.find(k => k.id === +d.k), as = q?.ne === 'asker'; if (!q) return; const r = await dene(b, () => cagir('istek_ver', as ? { id: q.id, asker: d.n } : { id: q.id, n: Math.min(+d.n, Math.floor(g.stok[q.ne] + .001)) })); if (r) { if (!as) { g.stok[q.ne] = Math.max(0, g.stok[q.ne] - r.al); O.stok(1); g.say.yardim = (g.say.yardim || 0) + (+r.al || 0); } O.bildir(`${q.ad} için yolladın, eline sağlık`); } return durum(); }
    if (a === 'adVer') { if (await kur(v('agAd'), g.yurt, b)) $('yeni').hidden = true; return; }
    if (a === 'anahtar') { const r = await dene(b, () => cagir('anahtar_al')); if (r) { C.kod = r.kod; C.ben.anahtar = true; if (d.k === 'kart') anahtarKart(); else O.ayarYaz(); } return; } if (a === 'kopya') { try { await navigator.clipboard.writeText(C.kod); O.bildir('Anahtar kopyalandı'); } catch { O.bildir('Kopyalanamadı, elle yaz'); } return; } if (a === 'kartKapa') { $('yeni').hidden = true; return; }
    if (a === 'anahtarGir') return kart(`<h2>Köyünü getir</h2><p>Öteki cihazında Ayarlar’daki köy anahtarını yaz.${C.ben ? ' Bu cihazdaki köyün yerine o açılır.' : ''}</p>${adGir('agKod', 'XXXX-XXXX-XXXX', '', 14).replace('words', 'characters')}<button class="ana" data-c="anahtarVer">Köyümü aç</button><button class="gc" data-c="${C.ben || !g.say.yurt ? 'kartKapa' : 'adDon'}">Vazgeç</button>`); if (a === 'adDon') return adSor();
    if (a === 'anahtarVer') { const r = await dene(b, () => cagir('anahtar_kullan', { kod: v('agKod') })); if (!r) return; if (r.hata) return O.bildir(r.hata); C.ben = r; C.b = null; C.mesaj = []; C.sonM = 0; C.koyler = {}; g.say.yurt = 1; $('yeni').hidden = true; if (r.kayit) otekiAc(r); else O.yurt(r.il); O.ogrBitir(); basYaz(); O.bildir('Köyün geldi, hoş geldin'); durum(); return }
    if (a === 'bsVazgec') { if (await dene(b, () => cagir('savas_vazgec'))) { C.b.ara = null; g.bs = null; ciz(1); } return durum(); }
  }
  document.addEventListener('click', e => { const m = e.target.closest?.('#soh.ag [data-m]'); if (m && !e.target.closest('button')) { C.mSec = C.mSec === +m.dataset.m ? 0 : +m.dataset.m; ciz(1); } });
  document.addEventListener('input', e => { if (e.target.classList?.contains('hatali')) { e.target.classList.remove('hatali'); const p = e.target.nextElementSibling; if (p?.classList.contains('hta')) p.hidden = true; } if (e.target.id === 'agMesaj') C.yazi = e.target.value; if (e.target.id === 'ogrAd') C.ogrAd = e.target.value; if (e.target.id === 'agAra') C.ara = e.target.value; if (e.target.id === 'agDavet') C.dAd = e.target.value; if (e.target.id === 'agBey' && C.form) C.form.ad = e.target.value; });
  // iPhone klavyeyi kapatınca sayfa kayık kalabiliyor: yerine alınır
  document.addEventListener('focusout', e => { if (e.target.tagName === 'INPUT') setTimeout(() => { if (document.activeElement?.tagName !== 'INPUT') scrollTo(0, 0); }, 60); });
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return; if (e.target.id === 'ogrAd') { e.preventDefault(); return e.target.blur(); } const q = { agMesaj: 'mesaj', agAra: 'ara', agAd: 'adVer', agKod: 'anahtarVer', agBey: 'beylikKur', agDavet: 'davet' }[e.target.id]; if (q) { e.preventDefault(); document.querySelector(`[data-c=${q}]`)?.click(); if (q !== 'mesaj') e.target.blur(); } });

  /* ---- Ayarlar ve köy anahtarı ---- */
  const kodKutu = () => `<p class="kod">${C.kod}</p><button class="gorbt" data-c="kopya">Kopyala</button>`;
  const ayarEk = () => `<p class="bilgi">${{ bekle: 'Köyüne bağlanıyor.', acik: 'Köyün sunucuda saklanıyor.', yok: 'Şu an bağlantı yok. Köyün bu cihazda sürüyor, bağlantı gelince kaydolur.' }[C.hal]}</p>${C.ben ? `<div class="yuk"><p><b>Köy anahtarı.</b> Telefonun değişirse köyünü bu anahtar geri getirir. Bir yere yaz, kimseye verme.</p>${C.kod ? kodKutu() : `<button class="gorbt" data-c="anahtar">${IK.kilit}${C.ben.anahtar ? 'Yeni anahtar al, eskisi geçmez olur' : 'Köy anahtarımı göster'}</button>`}</div><button class="gorbt" data-c="anahtarGir">Başka cihazdaki köyümü getir</button>` : ''}`;
  const anahtarKart = () => kart(`<h2>Köyünü koru</h2><p>Telefonun değişirse ya da tarayıcın temizlenirse köyünü bu anahtar geri getirir. Bir yere yaz, kimseye verme.</p>${C.kod ? kodKutu() + '<button class="ana" data-c="kartKapa">Yazdım</button>' : `<button class="ana" data-c="anahtar" data-k="kart">Köy anahtarımı göster</button><button class="gc" data-c="kartKapa">Sonra</button>`}`);
  async function sil() { if (C.ben) await cagir('hesap_sil'); C.sil = 1; try { [JET, KYR].forEach(k => localStorage.removeItem(k)); } catch { } }

  /* ---- Oyun döngüsünden çağrılır ---- */
  function kare(s) {
    if (!C.ben) return; if (C.oteki && sakin()) { const r = C.oteki; C.oteki = null; otekiAc(r); O.bildir('Köyün öteki cihazında ilerlemiş, oradan sürüyor'); durum(); }
    if (s > (C.yazT ||= s + 12)) { C.yazT = s + 20; yaz(); } if (s > C.t) { C.t = s + 45; durum(); if (kuyruk.length) bosalt(); }
    if (D().klan && listeEski(15e3)) listele();
    if (C.davet && C.sonD && !C.davetT && D().say.yurt && D().ekran === 'koy' && !D().klan && sakin() && $('yeni').hidden && $('kutu').hidden) davetBak();
    if (!C.kartT && !C.ben.anahtar && O.konakSev() > 2 && D().say.zafer && D().ekran === 'koy' && !D().klan && sakin() && $('yeni').hidden && $('dede').hidden && $('kutu').hidden) { C.kartT = 1; anahtarKart(); }
  }
  const bagla = o => { O = o; D = o.D; IK = o.IK; };
  return { bagla, basla, kare, ciz, tik, yaz, durum, kur, sil, rakip, yagmaBitir, vur, savasBitir, oc, izle, ayarEk, basYaz, esc, coz, kodla, C, get ben() { return C.ben; }, get b() { return C.b; },
    ogrAd: () => `<label class="adl" for="ogrAd">Adın</label>${adGir('ogrAd', 'Buraya adını yaz', C.ogrAd || '')}${HTA}<p class="adl">Köyünün ili</p>`, ogrAdi: () => C.ogrAd || '',
    async isVer(k, n) { const r = await dene(null, () => cagir('is_ver', { ne: k, n })); if (r) durum(); return r?.al || 0; }, async ara(b) { if (await dene(b, () => cagir('savas_ara'))) { D().bs = { faz: 'ara', kal: 99 }; O.gorevCiz(); if (D().klan) ciz(); C.dur = 0; setTimeout(durum, 1500); } }, async iste() { if (await dene(null, () => cagir('istek_ac', { ne: 'asker' }))) { D().destekT = 1; O.bildir('Beyliğine haber gitti, biri asker yollayınca burada görünür'); O.isler(); } } };
})();
