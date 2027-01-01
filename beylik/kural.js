// Oyunun kuralları tek yerde: yeni ilçe, yapı ya da fiyat eklemek için yalnızca bu tablolar değişir.
// Her telefonda ve tarayıcıda aynı sonucu veren hesap: yalnız dört işlem ve karekök kullanır. Savaş tekrarı buna dayanır
const TIPKI = (() => {
  const G = globalThis.Math, M = Object.create(G), P = G.PI, sin = x => { x -= 2 * P * G.round(x / (2 * P)); if (x > P / 2) x = P - x; else if (x < -P / 2) x = -P - x; const z = x * x; return x * (1 - z / 6 * (1 - z / 20 * (1 - z / 42 * (1 - z / 72 * (1 - z / 110 * (1 - z / 156 * (1 - z / 210 * (1 - z / 272)))))))); };
  const atan = z => { let b = 0; if (z > .41421356) { b = P / 4; z = (z - 1) / (z + 1); } const q = z * z; let t = 0; for (let k = 27; k > 0; k -= 2) t = 1 / k - q * t; return b + z * t; };
  M.hypot = (x, y) => G.sqrt(x * x + y * y); M.sin = sin; M.cos = x => sin(x + P / 2); M.atan2 = (y, x) => { const a = G.abs(x), b = G.abs(y); if (!a && !b) return 0; let r = b > a ? P / 2 - atan(a / b) : atan(b / a); if (x < 0) r = P - r; return y < 0 ? -r : r; };
  M.us = (a, n) => { let r = n % 1 ? G.sqrt(a) : 1; for (let i = G.floor(n); i > 0; i--) r *= a; return r; }; return M;
})();
const KURAL = {
  fiyat: { zeytin: 8, biber: 14, sogan: 5, bugday: 6, yag: 40, un: 28, bal: 24, peynir: 20, kivi: 14, odun: 6, tas: 7 },
  urunAd: { odun: 'odun', tas: 'taş', zeytin: 'zeytin', biber: 'biber', sogan: 'soğan', bugday: 'buğday', yag: 'zeytinyağı', un: 'un', bal: 'bal', peynir: 'peynir', kivi: 'kivi' },
  bekle: { zeytin: 40, sogan: 25, biber: 30, bugday: 35 }, koli: { zeytin: 6, sogan: 5, biber: 3, bugday: 5 },
  // Kendi kendine üretenler: ürün, ilk seviyede koli, seviye başına artış, saniye
  uretim: { ahir: { cik: 'peynir', ilk: 2, art: .3, sure: 30 }, aricilik: { cik: 'bal', ilk: 2, art: .25, sure: 26 } },
  // İşleyenler: 3 koli girer, 1 koli çıkar. sure: birinci seviyede saniye
  isle: { islik: { gir: 'zeytin', cik: 'yag', sure: 10, ad: 'sık' }, degirmen: { gir: 'bugday', cik: 'un', sure: 9, ad: 'öğüt' } },
  // Bahçedeki her yapı 1'den 50'ye çıkar. bedel: her seviyede bedel çarpanı. sure: gerçek oyundaki süre, dakika = a * (seviye - 1) ^ b.
  // sureler: ayar.js'teki zaman hangisini derse o işler. yapi: n. seviyeye çıkma süresi, saniye. uretim: tarla, ahır, yağ ve un süresinin katı. gun: iller kaç saniyede bir akçe yollar
  // hizli: saniyeler, denemeyi baştan sona gezmek için. orta: 10. seviye beş dakika, 20. seviye yarım saat, 30. seviye bir saat on dakika
  // pay: evin kaç seviye üstüne çıkılabilir
  seviye: { cok: 50, bedel: 1.16, sure: [.094, 2.53], sureler: { hizli: { yapi: n => 4 * 1.17 ** (n - 1), uretim: 1, gun: 90 }, orta: { yapi: n => 8 + 2.1 * (n - 1) ** 2.257, uretim: 3, gun: 300 } }, pay: 1 },
  // Firuze: köyün değerli taşı. Yalnız iki işe yarar: süren işi hemen bitirir, yeni usta getirir. Savaşta hiçbir gücü yoktur.
  // ilk: oyunun başında verilen. usta: üçüncü ustadan başlayarak bedeller. cikan: çevreden toplarken sırayla çıkan, kayada boş çıkmayan her sefer bir fazla. konak: her konak seviyesinin hediyesi, on: 10, 20, 30... gorev: Dede Korkut'un işi
  // hiz: [kat, üs], bedel = kat x kalan dakika ^ üs. basari: [hedef, firuze] basamakları
  // gunluk: çevreden bir günde en çok bu kadar çıkar. Firuze kıymetli kalsın: bedava gelen oyuncuyu büyütür, önde koşmak isteyen ileride satın alır
  firuze: { ilk: 50, gunluk: 15, usta: [0, 0, 500, 1000, 1500, 2000], cikan: [2, 0, 3, 1, 0, 5, 0, 2, 1, 0, 4, 0, 3, 0, 1, 6, 0, 2, 0, 2], konak: 10, on: 50, gorev: 10, hiz: { hizli: [2.5, .85], orta: [1.4, .85], gercek: [.75, .8] }, sor: 10, basari: {
    zafer: { ad: 'Yağma zaferi', ne: 'yağmada sancak al', kad: [[5, 10], [25, 30], [100, 80], [300, 200]] },
    il: { ad: 'Kurtarılan iller', ne: 'il kurtar', kad: [[3, 10], [15, 30], [40, 80], [100, 200]] },
    cevre: { ad: 'Köyün çevresi', ne: 'ağaç, kaya ya da tümsek topla', kad: [[10, 10], [50, 30], [200, 80], [600, 200]] },
    yapi: { ad: 'Kuran el', ne: 'yapı kur ya da büyüt', kad: [[25, 10], [100, 30], [300, 80], [800, 200]] },
    yardim: { ad: 'Beyliğe yardım', ne: 'koli ver', kad: [[5, 10], [50, 30], [200, 80], [500, 200]] },
    istanbul: { ad: 'İstanbul’un kapısı', ne: 'İstanbul’u kurtar', kad: [[1, 100]] } } },
  // Köyün çevresi: ağaç, kaya ve toprak tümseği. Birini toplamak bir ustayı oyalar, toplanan yer sırayla yeniden dolar. ver: konak seviyesine göre çıkan. kat: iş süresinin katı. adim: kaç saniyede bir yenisi çıkar
  cevre: { adim: { hizli: 20, orta: 120, gercek: 7200 }, tur: {
    agac: { ad: 'Ağaç', is: 'Kes', suren: 'Ağaç kesiyor', cik: 'odun', kat: 1, ver: n => 4 + Math.floor(n / 3), bilgi: 'Odunu konağını büyütürken kullanırsın.' },
    kaya: { ad: 'Kaya', is: 'Kır', suren: 'Taş kırıyor', cik: 'tas', kat: 1.4, ver: n => 3 + Math.floor(n / 4), bilgi: 'Taşı konağını ve surlarını büyütürken kullanırsın.' },
    tumsek: { ad: 'Toprak tümseği', is: 'Kaz', suren: 'Toprak kazıyor', cik: 'akce', kat: 1.8, ver: n => 30 + 20 * n, bilgi: 'Toprağın altından eski akçeler çıkar.' } } },
  // Askerin azığı: geliştirirken akçenin yanında bu üründen de ister
  azik: { pehlivan: 'sogan', okcu: 'biber', atli: 'bugday', merdiven: 'zeytin', koc: 'yag', lagim: 'un', deli: 'bal', tepegoz: 'peynir', sahmaran: 'bal', anka: 'peynir' },
  // kur: açmanın akçesi. taban: ikinci seviyenin akçesi. gor: 10, 20, 30 ve 40. seviyede gelen değişiklik
  yapi: {
    ev: { ad: 'Konak', kur: 0, taban: 90, gor: ['Taş konak', 'Bey konağı', 'Kuleli saray', 'Altın burçlar'] },
    pazar: { ad: 'Çarşı', kur: 0, taban: 70, gor: ['Kuyu ve taş avlu', 'Yük arabası', 'Altın kapaklı tezgâh', 'Sancaklı çarşı'] },
    islik: { ad: 'Zeytinyağı işliği', kisa: 'İşlik', kur: 0, taban: 60, gor: ['Taş avlu ve küpler', 'Yağ fıçıları', 'Taş baca', 'Altın alem'] },
    zeytin: { ad: 'Zeytinlik', tarla: 1, kur: 0, taban: 45, gor: ['Sepetler ve fıçılar', 'Taş çanaklar', 'Taş yol', 'Mermer çeşme'] },
    biber: { ad: 'Biber tarlası', tarla: 1, kur: 0, taban: 45, gor: ['Korkuluk', 'Su kanalı', 'Ahşap asma çardak', 'Mermer çeşme'] },
    sogan: { ad: 'Soğan tarlası', tarla: 1, kur: 0, taban: 40, gor: ['Korkuluk', 'Su kanalı', 'Ahşap asma çardak', 'Mermer çeşme'] },
    bugday: { ad: 'Buğday tarlası', tarla: 1, kur: 150, taban: 50, gor: ['Korkuluk', 'Su kanalı', 'Araba ve saman', 'Mermer çeşme'] },
    degirmen: { ad: 'Yel değirmeni', kisa: 'Değirmen', kur: 250, taban: 90, gor: ['Un sandıkları', 'Un arabası', 'Taş kule', 'Altın alem'] },
    aricilik: { ad: 'Arılık', kur: 200, taban: 70, gor: ['Beşinci kovan', 'Taş avlu', 'Sekiz kovan ve gölgelik', 'Altın çatılı kovanlar'] },
    ahir: { ad: 'Ahır', kur: 300, taban: 95, gor: ['İnek ve kara koyun', 'Yem kulesi', 'Taş yalak', 'Altın alem'] },
    talim: { ad: 'Talimhane', kur: 200, taban: 85, gor: ['İkinci nişan tahtası', 'Ok meydanı', 'Taş kışla', 'Altın toplu meydan'] },
    demirci: { ad: 'Demirci', kur: 900, taban: 90, gor: ['Taş ocak', 'Kömürlük', 'Taş baca', 'Altın örs'] },
    kervan: { ad: 'Kervansaray', kisa: 'Kervan', kur: 1500, taban: 95, gor: ['İkinci deve', 'Taş kemer', 'Kuleli kapı', 'Altın alem'] },
    ambar: { ad: 'Ambar', kur: 150, taban: 65, gor: ['Taş temel', 'Kesme taş', 'Bey ambarı', 'Altın çağ'] }
  },
  // Haftalık beylik işleri: savaşmak istemeyen de böyle yardım eder
  hafta: { sandik: 200, is: {
    un: { ad: 'Orduya un', hedef: 12, birim: 'koli', ver: 'Kuşatmaya bir hekim daha gelir.', yok: 'Un için yel değirmeni kur' },
    peynir: { ad: 'Orduya peynir', hedef: 10, birim: 'koli', ver: 'Bütün askerler yüzde 5 güçlenir.', yok: 'Peynir için ahır kur' },
    akin: { ad: 'Sancaklı yağma', hedef: 5, birim: 'yağma', ver: 'Casus bu hafta para istemez.' } } },
  klan: { U: ['Uludağ', '#e8412c'], G: ['Körfez', '#f5a300'], M: ['Göl', '#6a55ea'], K: ['Karaca', '#c2417c'], S: ['Şahin', '#1f7fc4'], P: ['Poyraz', '#2f8f5a'], T: ['Toros', '#8a5a2b'], Y: ['Yıldız', '#4456c8'], B: ['Boran', '#0f8f97'], '': ['Sahipsiz', '#8b9a8c'] },
  // Şehir şablonu: ortak yapılar bütün ilçelerde aynıdır
  ortak: {
    sur: { ad: 'Surlar', ver: ['', 'Beylik savaşının ödülü yüzde 10 artar.', 'Beylik savaşının ödülü yüzde 20 artar.', 'Beylik savaşının ödülü yüzde 30 artar.'] },
    kule: { ad: 'Gözcü kulesi', kisa: 'Kule', ver: ['Tuzakları gören casus 40 akçe ister.', 'Tuzakları gören casus 40 akçe ister.', 'Tuzakları gören casus 20 akçe ister.', 'Tuzakları gören casus para istemez.'] },
    carsi: { ad: 'Çarşı', ver: ['', 'Her üyeye günde 10 akçe getirir.', 'Her üyeye günde 20 akçe getirir.', 'Her üyeye günde 30 akçe getirir.'] }
  }, ortakBedel: [0, 400, 800, 1400],
  simge: {
    iskele: ['İskele', 'Bütün ürünler yüzde 10 pahalıya satılır.'], tersane: ['Tersane', 'Yağmadan bir koli fazla ürün gelir.'], kaplica: ['Kaplıca', 'Saldırıya bir hekim daha gelir.'], cini: ['Çini fırını', 'Bütün yapılar yüzde 5 ucuzlar.'], han: ['Tarihî han', 'Günlük ilçe geliri beşte bir artar.'],
    marangoz: ['Marangoz atölyesi', 'Köydeki yapılar yüzde 10 ucuzlar.'], hara: ['Hara', 'Atlı geliştirmek ucuzlar.'], degirmen: ['Un değirmenleri', 'Değirmen ve işlik iki kat hızlı çalışır.'], cinar: ['Ulu çınar', 'Askerler yüzde 5 güçlenir.']
  },
  // İlçe tablosu: arazi (deniz, gol, dag, ova) ve onarılan simge
  sehir: { Gemlik: ['deniz', 'iskele'], Mudanya: ['deniz', 'iskele'], 'Yalova merkez': ['deniz', 'iskele'], 'Altınova': ['deniz', 'tersane'], Armutlu: ['deniz', 'kaplica'], 'Çınarcık': ['deniz', 'cinar'], 'Çiftlikköy': ['deniz', 'degirmen'], Termal: ['dag', 'kaplica'], 'İznik': ['gol', 'cini'], Orhangazi: ['gol', 'han'], 'Yenişehir': ['ova', 'degirmen'], 'İnegöl': ['dag', 'marangoz'], Karacabey: ['ova', 'hara'], 'Mustafakemalpaşa': ['ova', 'degirmen'], 'Nilüfer': ['ova', 'cinar'], Osmangazi: ['dag', 'han'], 'Yıldırım': ['dag', 'cinar'], Kestel: ['ova', 'marangoz'], 'Gürsu': ['ova', 'han'], Keles: ['dag', 'cinar'], Orhaneli: ['dag', 'marangoz'], 'Büyükorhan': ['dag', 'degirmen'], 'Harmancık': ['dag', 'marangoz'] }
};
{
  const K = KURAL, S = K.seviye, on = n => Math.round(n / 5) * 5; // seviyeden sayıya giden bütün formüller burada
  K.bedel = (id, n) => n === 1 ? K.yapi[id].kur : on(K.yapi[id].taban * S.bedel ** (n - 2));
  K.dakika = n => { const m = Math.max(1, S.sure[0] * Math.max(1, n - 1) ** S.sure[1]); return m > 60 ? on(m) : Math.round(m); }; // gerçek oyunda n. seviyeye çıkma süresi
  const Z = S.sureler[typeof AYAR === 'undefined' ? 'hizli' : AYAR.zaman] || S.sureler.hizli; K.gun = Z.gun; [K.bekle, K.uretim, K.isle].forEach((l, i) => Object.keys(l).forEach(k => i ? l[k].sure *= Z.uretim : l[k] *= Z.uretim));
  K.saniye = (n, kat = 1) => { const s = Z.yapi(n) * kat; return s < 60 ? Math.round(s) : s < 600 ? Math.round(s / 5) * 5 : Math.round(s / 60) * 60; };
  K.kurSure = ac => K.saniye(Math.max(1, Math.ceil(ac / 2))); // yeni yapının kurulması: ileride açılan yapı daha uzun sürer
  // Firuze: kalan saniyeyi bitirmenin bedeli, n. kez toplayınca çıkan, konağın n. seviyesinin hediyesi
  const F = K.firuze, HZ = F.hiz[globalThis.AYAR?.zaman] || F.hiz.hizli; K.hizBedel = sn => Math.max(1, Math.ceil(HZ[0] * (Math.max(0, sn) / 60) ** HZ[1]));
  K.firuzeCikan = (n, tur) => { const v = F.cikan[n % F.cikan.length]; return v && tur === 'kaya' ? v + 1 : v; }; K.firuzeKonak = n => n < 2 ? 0 : n % 10 ? F.konak : F.on;
  K.cevreSn = (tur, ev) => Math.ceil(Math.max(20, .22 * K.saniye(Math.max(2, ev))) * K.cevre.tur[tur].kat / 5) * 5; // bir ağacı kesmenin süresi
  K.cevreAdim = K.cevre.adim[globalThis.AYAR?.zaman] || K.cevre.adim.hizli;
  // n. seviyenin malzemesi: bir iki ağaçla başlar, dört ağaç ve üç kayaya çıkar. Surlar yalnız taş ister
  K.malzeme = (tip, n) => { const a = K.cevre.tur.agac.ver(n - 1), t = K.cevre.tur.kaya.ver(n - 1); return n < 3 ? {} : tip === 'konak' ? { odun: Math.min(4, Math.ceil(n / 3)) * a, tas: Math.min(3, Math.floor(n / 3)) * t } : tip === 'sur' || tip === 'kapi' ? { tas: Math.min(2, Math.ceil(n / 6)) * t } : {}; };
  K.azikSay = (t, n) => Math.min(40, /^(yag|un)$/.test(K.azik[t]) ? 1 + Math.ceil(n / 3) : 2 + n);
  K.kap = s => s ? on(150 * 1.07 ** (s - 1)) : 90;
  K.verim = s => 1 + (Math.max(1, s) - 1) * .08;
  K.kac = (id, s) => { const u = K.uretim[id]; return u.ilk + Math.floor((s - 1) * u.art); };
  K.isle.sure = (id, s) => Math.max(2, Math.round(K.isle[id].sure * .97 ** (s - 1) * 10) / 10);
  // Uzun süreyi okunur yaz: 14 saat 50 dakika
  K.sureYaz = dk => { dk = Math.max(1, Math.round(dk)); const g = Math.floor(dk / 1440), s = Math.floor(dk % 1440 / 60), d = dk % 60; return g ? `${g} gün${s ? ` ${s} saat` : ''}` : s ? `${s} saat${d && s < 10 ? ` ${d} dakika` : ''}` : `${d} dakika`; };
  // Demirci askeri güçlendirir. Kervan bir üründen kaç koli ister, çarşının kaç katını öder
  K.demir = s => s * .005; K.kervan = { dk: 6, ara: 3, koli: s => 4 + Math.floor(s / 3), kat: s => 1.5 + s * .01 };
  // O seviyenin kazandırdığı
  K.ver = (id, s) => { const u = { zeytin: 'zeytin', biber: 'biber', sogan: 'soğan', bugday: 'buğday' }[id], yz = Math.round((K.verim(s) - 1) * 100), sn = n => String(n).replace('.', ',');
    if (u) return s < 2 ? `${u[0].toLocaleUpperCase('tr')}${u.slice(1)} verir${id === 'bugday' ? ', değirmende un olur' : ''}.` : `Yüzde ${yz} fazla ${u} verir.`;
    if (id === 'ev') return `Öteki yapılar ${Math.min(S.cok, s + S.pay)}. seviyeye kadar büyür.`;
    if (id === 'pazar') return s < 2 ? 'Ürün satar, beylikteki arkadaşına yollarsın.' : `Her ürünü yüzde ${(s - 1) * 2} pahalıya satarsın.`;
    if (id === 'islik') return `Üç koli zeytinden bir koli yağ çıkar. Yağ ${sn(K.isle.sure(id, s))} saniyede sıkılır.`; if (id === 'degirmen') return `Üç koli buğdaydan bir koli un çıkar. Un ${sn(K.isle.sure(id, s))} saniyede öğütülür.`;
    if (id === 'aricilik') return `Kendi kendine ${K.kac(id, s)} koli bal verir.`; if (id === 'ahir') return `Kendi kendine ${K.kac(id, s)} koli peynir verir.`;
    if (id === 'demirci') return `Askerlerin yüzde ${sn(Math.round(K.demir(s) * 1000) / 10)} güçlenir.`; if (id === 'kervan') return `Gelen kervanlar çarşıdan yüzde ${Math.round((K.kervan.kat(s) - 1) * 100)} fazla öder.`;
    if (id === 'ambar') return `${K.kap(s)} koliye yer açılır.`; if (id === 'talim') { const q = KURAL.kale; return `Ordunda ${RAKIP.kap(s)} yer olur. Askerler ${Math.min(S.cok, s + q.seviye.pay)}. seviyeye kadar gelişir.`; } return K.yapi[id].yaz; };
}
