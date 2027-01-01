// Kuşatma tabloları: yapı, asker, kart ve kale düzeni. Yeni kule, takım ya da kale eklemek için yalnız burası değişir.
KURAL.kale = {
  en: 28, boy: 36, sure: 150,
  // Seviye 1'den 50'ye gider. art: her seviyede çarpan. Görünüm 10, 20, 30 ve 40. seviyede değişir. pay: konağın kaç seviye üstüne çıkılabilir
  seviye: { cok: 50, art: 1.045, bedel: 1.15, pay: 1, gorunum: ['Ahşap', 'Taş temel', 'Kesme taş', 'Bey konağı', 'Altın çağ'], asker: ['Köylü', 'Akıncı', 'Zırhlı', 'Seçme', 'Altın'] },
  // en: kaç kare kaplar. can, vur: birinci seviyedeki değer, ötesini deg() bulur. bek: iki atış arası saniye. agir: yüzde hesabındaki payı
  yapi: {
    konak: { ad: 'Konak', en: 4, tur: 'konak', can: 2700, bedel: 260, sabit: 1, agir: 4, uret: 'ev', bilgi: 'Köyün kalbi. Öteki yapılar onu geçemez. Savaşta düşerse bir sancak gider.' },
    kule: { ad: 'Okçu kulesi', kisa: 'Kule', en: 2, tur: 'savunma', can: 935, agir: 2, menzil: 7, vur: 28, bek: .75, hava: 2, bedel: 120, cok: [1, 1, 1, 1, 8, 16, 28, 39, 49], bilgi: 'Tek hedefe hızlı ok atar.' },
    mancinik: { ad: 'Mancınık', en: 3, tur: 'savunma', can: 1010, agir: 2, menzil: 10, enaz: 3.2, vur: 80, alan: 1.75, bek: 3.6, bedel: 200, cok: [1, 10, 30, 46], bilgi: 'Uzaktan taş atar, toplu duranı dağıtır. Dibine gireni vuramaz.' },
    zemberek: { ad: 'Zemberek', en: 2, tur: 'savunma', can: 865, agir: 2, menzil: 9, vur: 118, bek: 2.7, bedel: 180, cok: [1, 14, 32, 48], bilgi: 'Dev oku önüne dizilen herkesi delip geçer.' },
    kazan: { ad: 'Kızgın yağ', en: 1, tur: 'savunma', can: 540, agir: 1, menzil: 2.7, vur: 87, alan: 1.35, bek: 1.7, bedel: 90, cok: [1, 1, 6, 12, 24, 38], bilgi: 'Yanına yaklaşanı yakar ve yavaşlatır.' },
    kisla: { ad: 'Kışla', en: 3, tur: 'savunma', can: 1115, agir: 2, menzil: 6.5, cikan: 4, bedel: 160, cok: [5, 22, 42], bilgi: 'Yaklaşınca muhafızlar çıkar. Kışladan sekiz kareden uzağa gitmez, surun dışına çıkmazlar.' },
    yuva: { ad: 'Kartal yuvası', kisa: 'Kartal', en: 2, tur: 'savunma', can: 900, agir: 2, menzil: 10, vur: 125, bek: 1.3, hava: 1, bedel: 260, cok: [10, 24, 44], bilgi: 'Eğitimli kartallar yalnız havadakine saldırır. Zümrüdüanka’nın korktuğu tek yer.' },
    evren: { ad: 'Evren ocağı', kisa: 'Evren', en: 2, tur: 'savunma', can: 1150, agir: 2, menzil: 5.6, vur: 66, alan: 1.5, bek: 1.55, hava: 2, bedel: 420, cok: [20, 36, 50], bilgi: 'Evren, masalların ejderidir. Ağzından alev çıkar, yerdekini de havadakini de yakar.' },
    ambar: { ad: 'Ambar', en: 3, bedel: 140, uret: 'ambar', tur: 'hazine', can: 1010, agir: 2, pay: 2, bilgi: 'Ganimetin çoğu burada durur.' },
    carsi: { ad: 'Çarşı', en: 3, bedel: 120, sabit: 1, uret: 'pazar', tur: 'hazine', can: 865, agir: 2, pay: 1.5, bilgi: 'Ganimet verir.' },
    ev: { ad: 'Ev', en: 2, bedel: 60, sabit: 1, tur: 'ev', can: 540, agir: 1, bilgi: 'Savunması yoktur ama yüzdeye sayılır.' },
    zeytin: { ad: 'Zeytinlik', en: 3, tur: 'uretim', can: 420, agir: 1, uret: 'zeytin', bilgi: 'Zeytin verir.' }, biber: { ad: 'Biber tarlası', en: 3, tur: 'uretim', can: 340, agir: 1, uret: 'biber', bilgi: 'Biber verir.' }, sogan: { ad: 'Soğan tarlası', en: 3, tur: 'uretim', can: 340, agir: 1, uret: 'sogan', bilgi: 'Soğan verir.' }, bugday: { ad: 'Buğday tarlası', en: 3, tur: 'uretim', can: 340, agir: 1, uret: 'bugday', bilgi: 'Buğday verir.' },
    islik: { ad: 'Zeytinyağı işliği', kisa: 'İşlik', en: 3, tur: 'uretim', can: 700, agir: 1, uret: 'islik', bilgi: 'Zeytini yağa çevirir.' }, degirmen: { ad: 'Yel değirmeni', kisa: 'Değirmen', en: 3, tur: 'uretim', can: 760, agir: 1, uret: 'degirmen', bilgi: 'Buğdayı una çevirir.' }, aricilik: { ad: 'Arılık', en: 2, tur: 'uretim', can: 320, agir: 1, uret: 'aricilik', bilgi: 'Bal verir.' }, ahir: { ad: 'Ahır', en: 3, tur: 'uretim', can: 640, agir: 1, uret: 'ahir', bilgi: 'Peynir verir.' }, talim: { ad: 'Talimhane', en: 4, tur: 'uretim', can: 980, agir: 2, uret: 'talim', bilgi: 'Askerler burada yetişir.' },
    demirci: { ad: 'Demirci', en: 3, tur: 'uretim', can: 900, agir: 1, uret: 'demirci', bilgi: 'Kılıçları biler, bütün askerlerin güçlenir.' }, kervan: { ad: 'Kervansaray', kisa: 'Kervan', en: 3, tur: 'uretim', can: 1000, agir: 1, uret: 'kervan', bilgi: 'Uğrayan kervanlar ürününü çarşıdan pahalıya alır.' },
    cukur: { ad: 'Kazıklı çukur', kisa: 'Çukur', en: 1, tur: 'tuzak', tuzak: 1, can: 1, agir: 0, vur: 170, alan: 1.15, bedel: 60, cok: [1, 1, 6, 6, 14, 14, 28, 28], bilgi: 'Gizli tuzak. Saldıran, üstüne basana kadar görmez.' },
    sur: { ad: 'Sur', en: 1, tur: 'sur', sur: 1, can: 755, agir: 0, bedel: 0, ytk: .7, cok: 130, tas: [19, 23, 27, 29, 33, 37, 41, 47], bilgi: 'Yolu keser. Kırılır, merdivenle aşılır ya da altından geçilir.' },
    kapi: { ad: 'Kapı', en: 1, tur: 'sur', sur: 1, can: 540, agir: 0, bedel: 0, ytk: 3.5, cok: 6, bilgi: 'Surun en zayıf yeri. Koçbaşı hep buraya gelir.' }
  },
  // hedef: önce neye gider. sinif: suru nasıl aşar. sur: sura vurduğu katsayı. adet: bir takımdan çıkan asker
  asker: {
    pehlivan: { ad: 'Pehlivan', adet: 8, can: 250, vur: 27, bek: 1, hiz: 2.3, menzil: .7, hedef: 'her', sinif: 'yaya', sur: 1, bedel: 60, bilgi: 'Dayanıklı. Yürüyerek en yakın yapıya gider, bulunduğu bölme bitmeden sur kırmaz.' },
    okcu: { ad: 'Okçu', adet: 8, can: 92, vur: 21, bek: 1.05, hiz: 2.6, menzil: 5, hedef: 'her', sinif: 'yaya', sur: .8, bedel: 70, bilgi: 'Beş kareden, surun üstünden atar. Çabuk yorulur, önünde pehlivan ister.' },
    atli: { ad: 'Atlı', adet: 5, can: 235, vur: 42, bek: .95, hiz: 5.2, menzil: .9, hedef: 'hazine', carp: { hazine: 2 }, sinif: 'at', sur: .7, bedel: 90, bilgi: 'Çok hızlı. Önce ambara ve çarşıya gider. Merdivenden geçemez.' },
    merdiven: { ad: 'Merdivenci', adet: 2, can: 330, vur: 16, bek: 1, hiz: 2.7, menzil: .7, hedef: 'her', sinif: 'yaya', sur: 1, bedel: 80, bilgi: 'En yakın yapıya dümdüz yürür, önüne çıkan ilk sura merdiven dayar. Yayalar oradan aşar.' },
    koc: { ad: 'Koçbaşı', adet: 1, okaz: .35, can: 1600, vur: 85, bek: 1.5, hiz: 1.55, menzil: .95, hedef: 'konak', sinif: 'koc', sur: 4.6, bedel: 120, bilgi: 'En yakın dış kapıya gider, kapıdan kapıya konağa ilerler. Oklar ona az işler.' },
    lagim: { ad: 'Lağımcı', adet: 4, can: 190, vur: 34, bek: .95, hiz: 2.5, menzil: .7, hedef: 'savunma', sinif: 'lagim', sur: 1, bedel: 110, talim: 8, bilgi: 'Surun altından geçer, en yakın savunmanın dibinden çıkar.' },
    // Özel karakterler: her birinin bir gücü, bir zaafı var. zaaf: hangi savunma ona kaç kat vurur. konak ya da talim: açıldığı seviye
    deli: { ad: 'Deli', adet: 1, ozel: 1, can: 540, vur: 66, bek: .72, hiz: 3.1, menzil: .8, hedef: 'her', sinif: 'yaya', sur: 1.6, bedel: 130, talim: 3, zaaf: { kule: 1.7 }, zayif: 'okçu kulesi', bilgi: 'Tek başına dalar. Yaralandıkça hızlanır, daha sert vurur.' },
    tepegoz: { ad: 'Tepegöz', adet: 1, ozel: 1, encok: 2, can: 4300, vur: 175, alan: 1.7, bek: 2, hiz: 1.25, menzil: 1.1, hedef: 'her', sinif: 'dev', sur: 5.2, bedel: 260, talim: 6, zaaf: { kule: 1.35 }, zayif: 'okçu kulesi', bilgi: 'Dümdüz yürür, önündeki suru tek vuruşta ezer. Çok yavaştır.' },
    sahmaran: { ad: 'Şahmaran', adet: 1, ozel: 1, encok: 2, can: 1250, vur: 46, bek: 1, hiz: 2, menzil: 4.6, hedef: 'savunma', sinif: 'yaya', sur: .8, bedel: 240, talim: 9, kilit: 4.6, kilitR: 8.5, kilitBek: 6.5, zaaf: { kazan: 2.6 }, zayif: 'kızgın yağ', bilgi: 'Yılanlarını yollar, en yakın savunmayı sarıp susturur.' },
    anka: { ad: 'Zümrüdüanka', kisa: 'Anka', adet: 1, ozel: 1, encok: 2, can: 1500, vur: 150, alan: 1.6, bek: 1.9, hiz: 3.3, menzil: .7, hedef: 'savunma', sinif: 'hava', hava: 1, sur: .4, bedel: 300, talim: 12, zaaf: { yuva: 1.6 }, zayif: 'kartal yuvası', bilgi: 'Surun üstünden uçar, ateş bırakır. Düşünce bir kez küllerinden doğar.' },
    // Kahramanlar: orduyu biri yönetir. Gücünü savaşta bir kez kullanır
    koroglu: { ad: 'Köroğlu', adet: 1, kahraman: 1, can: 1150, vur: 78, bek: .9, hiz: 5.4, menzil: 1, hedef: 'her', sinif: 'at', sur: 1.4, konak: 4, guc: ['Kırat', 7], zaaf: { cukur: 3 }, zayif: 'kazıklı çukur', bilgi: 'Kırat surların üstünden atlar, bütün atlılar coşar.' },
    battal: { ad: 'Battal Gazi', kisa: 'Battal', adet: 1, kahraman: 1, can: 2100, vur: 88, bek: 1.1, hiz: 2.5, menzil: 1, hedef: 'her', sinif: 'yaya', sur: 4, konak: 8, guc: ['Siper', 8], zaaf: { mancinik: 2 }, zayif: 'mancınık', bilgi: 'Bütün okları üstüne çeker. Yanındakiler az yaralanır.' },
    malkoc: { ad: 'Malkoçoğlu', kisa: 'Malkoç', adet: 1, kahraman: 1, can: 1200, vur: 84, bek: .9, hiz: 4.8, menzil: 1, hedef: 'hazine', carp: { hazine: 2 }, sinif: 'at', sur: 1.4, konak: 12, guc: ['Akın', 5], zaaf: { zemberek: 2 }, zayif: 'zemberek', bilgi: 'Akıncılarını çağırır, hep birlikte ganimete dalarlar.' },
    bey: { ad: 'Bey', adet: 1, kahraman: 1, guc: ['Nara', 7], can: 1250, vur: 74, bek: .95, hiz: 3, menzil: 1, hedef: 'her', sinif: 'at', sur: 1.5, bilgi: 'Nara atınca çevresindekiler hızlanır ve güçlenir.' },
    muhafiz: { ad: 'Muhafız', can: 170, vur: 19, bek: 1, hiz: 2.7, menzil: .8 }
  },
  sira: ['pehlivan', 'okcu', 'atli', 'merdiven', 'koc', 'lagim', 'deli', 'tepegoz', 'sahmaran', 'anka'], kahraman: ['bey', 'koroglu', 'battal', 'malkoc'], siper: { r: 4.5, az: .35 }, kirat: { hiz: 1.35, guc: 1.6 },
  kart: {
    ok: { ad: 'Ok yağmuru', kisa: 'Oklar', r: 2.7, n: 2.4, vur: 125, bilgi: 'Bir bölgeye ok yağar, yapıları yıpratır.' },
    hekim: { ad: 'Hekim', r: 3, n: 8, vur: 52, bilgi: 'İçinde duran askerler toparlanır.' },
    sis: { ad: 'Sis', r: 3.4, n: 7, bilgi: 'Sisin içini kimse göremez, savunmalar ateş edemez.' },
    davul: { ad: 'Davul', r: 3.8, n: 8, guc: 1.35, hiz: 1.3, bilgi: 'Davulun sesini duyan asker coşar, hızlı yürür, sert vurur.' },
    zelzele: { ad: 'Zelzele', r: 2.3, n: 1.6, vur: 70, bilgi: 'Yer sarsılır, çemberin içindeki surlar çöker.' }
  }, nara: { n: 7, r: 5.5, guc: 1.45, hiz: 1.35 }, gozcu: 25,
  // Konak yolu. Üretim yapıları ve kartlar konağın hangi seviyesinde açılır. kart: her sayı bir kart daha demek
  acilis: { bugday: 2, talim: 3, ambar: 3, degirmen: 4, aricilik: 6, ahir: 7, demirci: 11, kervan: 15 }, kartAc: { ok: [1, 13, 31], hekim: [3, 17, 35], sis: [5, 21, 43], davul: [9, 25, 45], zelzele: [18, 34] },
  // Konağın şartları sırayla bu listelerden gelir, en uzun süredir istenmeyen seçilir. Talimhane her dördüncü seviyede gelir. zafer: her beşinci seviyede istenen toplam yağma zaferi
  sartlar: { uret: ['zeytin', 'carsi', 'islik', 'ev', 'biber', 'bugday', 'sogan', 'ambar', 'degirmen', 'aricilik', 'ahir', 'demirci', 'kervan'], savun: ['kule', 'mancinik', 'sur', 'zemberek', 'kazan', 'kisla', 'yuva', 'evren'], asker: ['pehlivan', 'okcu', 'atli', 'merdiven', 'koc'], zafer: [3, 8, 15, 25, 35, 45, 55, 65, 75, 85], cagPay: 4 },
  // Kaleler. d: dikdörtgen sur [x, y, en, boy], y: yatay sıra [x, y, boy], v: dikey sıra. kapi: sura açılan kapılar. yapi: [tip, x, y, seviye farkı]
  duzen: {
    uclu: { ad: 'Üç bölme', d: [[5, 6, 16, 22]], y: [[6, 13, 14], [6, 20, 14]], v: [], kapi: [[12, 27], [13, 27], [12, 13], [13, 20]], yapi: [['konak', 11, 15], ['mancinik', 7, 15], ['zemberek', 17, 16], ['kule', 7, 22], ['kule', 17, 22], ['kule', 12, 8], ['kazan', 11, 25], ['kazan', 14, 25], ['ambar', 6, 8], ['carsi', 17, 8], ['ev', 11, 22], ['ev', 14, 22], ['ev', 2, 12], ['ev', 22, 18], ['ev', 11, 30], ['cukur', 12, 26], ['cukur', 16, 14], ['cukur', 9, 12], ['cukur', 4, 28]] },
    ic: { ad: 'İç kale', d: [[4, 7, 18, 21], [8, 12, 10, 10]], y: [], v: [[13, 8, 4], [13, 22, 5]], kapi: [[12, 21], [4, 17], [21, 17], [13, 24]], yapi: [['konak', 11, 14], ['mancinik', 9, 18], ['zemberek', 15, 18], ['kule', 9, 9], ['kule', 16, 9], ['kule', 5, 19], ['kule', 19, 19], ['kazan', 9, 13], ['kazan', 16, 13], ['kisla', 15, 24], ['ambar', 6, 24], ['carsi', 18, 11], ['ambar', 5, 13], ['ev', 10, 24], ['ev', 6, 9], ['ev', 11, 3], ['ev', 1, 24], ['ev', 23, 9], ['cukur', 12, 23], ['cukur', 6, 17], ['cukur', 19, 17], ['cukur', 15, 11]] },
    arka: { ad: 'Derin kale', d: [[5, 5, 16, 24]], y: [[6, 11, 14], [6, 22, 14]], v: [[13, 12, 10]], kapi: [[9, 28], [16, 28], [13, 17], [9, 22], [14, 11]], yapi: [['konak', 11, 6], ['mancinik', 9, 13], ['mancinik', 15, 18], ['kule', 6, 24], ['kule', 18, 24], ['kule', 17, 13], ['zemberek', 7, 7], ['zemberek', 17, 7], ['kisla', 11, 24], ['kazan', 9, 26], ['kazan', 16, 26], ['ambar', 6, 18], ['carsi', 9, 18], ['ev', 15, 24], ['ev', 2, 8], ['ev', 22, 8], ['ev', 22, 20], ['ev', 12, 1], ['cukur', 9, 23], ['cukur', 16, 23], ['cukur', 10, 12], ['cukur', 16, 12]] },
    petek: { ad: 'Petek', d: [[4, 8, 9, 9], [12, 8, 10, 9], [4, 16, 9, 10], [12, 16, 10, 10]], y: [], v: [], kapi: [[8, 25], [17, 25], [12, 12], [12, 20], [10, 16], [20, 16]], yapi: [['konak', 14, 10], ['mancinik', 8, 12], ['zemberek', 18, 13], ['kule', 5, 9], ['kule', 19, 18], ['kule', 5, 22], ['kule', 9, 18], ['kazan', 13, 18], ['kazan', 11, 15], ['kisla', 14, 21], ['ambar', 5, 17], ['carsi', 18, 21], ['ambar', 8, 9], ['ev', 19, 10], ['ev', 9, 22], ['ev', 1, 14], ['ev', 23, 24], ['ev', 12, 28], ['ev', 12, 4], ['cukur', 14, 17], ['cukur', 7, 21], ['cukur', 10, 24], ['cukur', 17, 15]] }
  },
  // Senin köyünün ilk hâli. yer: sonradan kurulan yapıların hazır duran yerleri
  benim: { d: [[4, 4, 20, 26]], y: [[5, 12, 18], [5, 21, 18]], v: [], kapi: [[13, 29], [14, 29], [11, 21], [17, 12], [23, 16]], yapi: [['konak', 12, 15], ['zeytin', 5, 5], ['biber', 9, 5], ['sogan', 13, 5], ['islik', 5, 13], ['carsi', 19, 13], ['kule', 21, 5], ['kule', 9, 14], ['kule', 21, 18], ['kule', 9, 25], ['mancinik', 17, 17], ['zemberek', 9, 18], ['kazan', 15, 13], ['kazan', 12, 27], ['ev', 14, 9], ['ev', 13, 23], ['ev', 5, 26], ['ev', 21, 27], ['cukur', 15, 27], ['cukur', 19, 11]] },
  yer: { demirci: [14, 21], kervan: [1, 32], bugday: [17, 5], degirmen: [20, 9], aricilik: [5, 9], ahir: [9, 9], ambar: [5, 17], talim: [17, 22], kisla: [5, 22] }
};
{
  const K = KURAL.kale, S = K.seviye;
  K.deg = (v, s) => Math.round(v * TIPKI.us(S.art, s - 1)); // bir değerin s. seviyedeki hali
  K.cikan = s => Math.min(12, 4 + Math.floor((s - 1) / 7)); // kışladan çıkan muhafız
  Object.values(K.duzen).forEach(q => { [q.d, q.y, q.v].forEach(l => l.forEach(b => { b[0]++; b[1]++; })); q.kapi.forEach(b => { b[0]++; b[1]++; }); q.yapi.forEach(b => { b[1]++; b[2]++; }); }); // eski düzenler yeni karenin ortasına
  K.cok = (tip, konak) => { const c = K.yapi[tip].cok, t = K.yapi[tip].tas; return t ? c + 5 * t.filter(n => konak >= n).length : Array.isArray(c) ? c.filter(n => konak >= n).length : c || 1; }; // konak büyüdükçe daha çok kule, tuzak
  K.sonra = (tip, konak) => { const c = K.yapi[tip].cok; return Array.isArray(c) ? c.find(n => n > konak) || 0 : 0; }; // bir sonrakinin açıldığı konak seviyesi
  K.yukselt = (tip, s) => { const p = K.yapi[tip]; if (p.uret) return KURAL.bedel(p.uret, s); const b = (p.ytk || p.bedel * .32) * S.bedel ** (s - 2); return p.ytk ? b : Math.max(5, Math.round(b / 5) * 5); }; // s. seviyeye çıkmanın bedeli (surda taş başına)
  K.askerBedel = (t, s) => Math.max(5, Math.round((K.asker[t].bedel || 100) * .45 * S.bedel ** (s - 2) / 5) * 5);
  K.askerTavan = talim => talim ? Math.min(S.cok, talim + S.pay) : 1; // talimhane kaçsa asker en çok iki üstü
  K.kilit = tip => K.acilis[tip] || (Array.isArray(K.yapi[tip].cok) ? K.yapi[tip].cok[0] : 1); // yapının açıldığı konak seviyesi
  K.kartSay = (k, konak) => K.kartAc[k].filter(n => konak >= n).length; // o seviyede savaşa kaç kart girer
  // n. seviyeye çıkmanın şartları: [{ t: 'yapi', tip, sev, say }, { t: 'asker', tip, sev }, { t: 'hepsi', sev }, { t: 'zafer', say }]
  const Q = K.sartlar, son = {}, SART = [[], [], []], sec = (l, n, ac) => { const t = l.filter(t => ac(t) < n - 1).sort((a, b) => (son[a] || 0) - (son[b] || 0))[0]; if (t) son[t] = n; return t; };
  for (let n = 3; n <= S.cok; n++) {
    const r = Object.keys(K.yapi).filter(t => K.kilit(t) === n - 1 && !K.yapi[t].sabit).map(tip => { son[tip] = n; return { t: 'yapi', tip, sev: 1, say: 1 }; }), cag = n % 10 === 0, yapi = (l, k = n - 1) => { const tk = l === Q.uret && n % 4 === 1 && !r.some(q => q.tip === 'talim'), tip = tk ? 'talim' : sec(l, n, K.kilit); if (!tip) return; const say = tip === 'ev' ? 4 : tip === 'sur' ? 1 : Math.min(4, K.cok(tip, n - 1)); r.push({ t: 'yapi', tip, sev: k, say }); };
    if (cag) r.push({ t: 'hepsi', sev: n - Q.cagPay }); if (n % 5 === 0) r.push({ t: 'zafer', say: Q.zafer[n / 5 - 1] });
    yapi(Q.savun); yapi(Q.uret); if (n > 5 && r.length < 4 && !cag) yapi(Q.uret); if (n > 6 && n % 2 && r.length < 4) { const tip = sec(Q.asker, n, () => 1); r.push({ t: 'asker', tip, sev: Math.max(2, n - 4) }); } SART[n] = r;
  }
  K.sart = n => SART[n] || [];
  // n. seviyede açılanlar: [{ t, tip, k }] k: kaçıncısı
  K.acilan = n => { const r = []; if (KURAL.seviye.usta.includes(n)) r.push({ t: 'usta', k: KURAL.usta(n) }); Object.keys(K.acilis).forEach(tip => K.acilis[tip] === n && r.push({ t: 'yapi', tip, k: 1 })); Object.keys(K.yapi).forEach(tip => { const c = K.yapi[tip].cok, a = Array.isArray(c) && n > 1 ? c.filter(q => q === n).length : 0; if (a) r.push({ t: 'yapi', tip, k: K.cok(tip, n), kac: a }); if (K.yapi[tip].tas?.includes(n)) r.push({ t: 'tas', tip, kac: 5 }); }); K.kahraman.forEach(tip => K.asker[tip].konak === n && r.push({ t: 'asker', tip })); Object.keys(K.kartAc).forEach(tip => K.kartAc[tip].includes(n) && n > 1 && r.push({ t: 'kart', tip, k: K.kartSay(tip, n) })); if (n % 10 === 0 && n < 50) r.push({ t: 'gor', k: n / 10 }); return r; };
  K.gorunumAd = s => S.gorunum[Math.min(4, Math.floor(s / 10))];
}
