/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CaseScenario } from '../types';

export const ODA_404_CASE: CaseScenario = {
  id: 'yedinci-kat-oda-404',
  title: '7. Kat, Oda 404',
  subtitle: 'Kar Fırtınasında Kilitli Dağ Oteli, Sembollü Kartlar ve Telefon Tuş Şifresi',
  difficulty: 'Zor',
  estimatedMinutes: 45,
  minPlayers: 1,
  maxPlayers: 6,
  totalEnvelopes: 3,
  status: 'published',
  bannerTag: 'İNTERAKTİF ŞİFRE & KAT PLANI · FIRTINADA MAHSUR',
  synopsis:
    "Şiddetli kar fırtınasının yolları kapattığı Uludağ Zirve Grand Oteli’nde, eski siber güvenlik CEO’su Bülent Arslan (51) ölü bulundu. Ancak tuhaf bir ayrıntı var: Ceset 4. kattaki gerçek 404 numaralı odada değil, 7. kattaki kullanılmayan çatı süitindeydi ve kapısına sahte bir '404' plakası vidalanmıştı.\n\nOtel dış dünyaya kapalı. Katil duvar kasasına, telefon santraline ve koridor kartlarına üç ayrı şifre bıraktı.",
  victim: {
    name: 'Bülent Arslan',
    age: 51,
    title: 'Teknoloji Yatırımcısı & Eski Siber Güvenlik CEO’su',
    timeOfDeath: '6 Aralık Pazar, 23:20 - 23:35 aralığı',
    locationOfBody: 'Uludağ Zirve Grand Oteli, 7. Kat Çatı Süiti (Sahte "404" Plakalı)',
    causeInitial: 'Akut karbonmonoksit zehirlenmesi (kapı eşiği gümüş bantla kapatılmış)',
  },
  suspects: [
    {
      id: 'mert-tunc',
      name: 'Mert Tunç',
      title: 'Yazılım Mühendisi & Eski Ortak',
      age: 34,
      relation: 'Maktulün Patent Davalı Eski Ortağı',
      description:
        'Bülent’in 3 yıl önce ortaklıktan çıkarıp patentini devraldığı yazılımcı. Fırtına akşamı otelde gergin bir toplantı talep etmişti. Olay gecesi 4. katta gerçek 404 numaralı odaya gizlice girdiği görüldü.',
      alibi: 'Saat 22:55’ten sonra kendi odasından çıkmadığını ve 7. kata hiç gitmediğini söylüyor.',
      suspiciousQuotes: [
        '"4. kattaki gerçek 404’e girdim, evet — ama sadece Bülent’in benden çaldığı kaynak kodlu laptopu aldım!"',
        '"7. katta sahte 404 plakası olduğunu polis gelene kadar bilmiyordum."',
        '"Jeneratör 23:08’de kesildiğinde koridor zifiri karanlıktı, herkes hareket edebilirdi."',
      ],
      motiveHypothesis: 'Çalındığını iddia ettiği yazılım patentini ve laptopu geri almak.',
      initialSuspicion: 75,
      photoUrl: '/cases/vaka7/mert-tunc.jpg',
      photoPlaceholder: {
        initials: 'MT',
        tint: 'from-blue-950 to-slate-900',
        silhouetteStyle: 'bg-blue-900/30 border-blue-600/40 text-blue-200',
      },
    },
    {
      id: 'nazli-erdem',
      name: 'Nazlı Erdem',
      title: 'Araştırmacı Gazeteci',
      age: 29,
      relation: 'Sahte İsimle Konaklayan Gazeteci ("Aylin Kaya")',
      description:
        'Bülent’in 2021 yılındaki büyük veri sızıntısı dosyasının peşinde olan gazeteci. Otele "Aylin Kaya" takma adıyla giriş yaptı ve yüzünü şapkasıyla gizledi.',
      alibi: '23:00 - 23:30 arasında 4. kat koridorunda kaynak belgesi beklediğini, 7. kata çıkmadığını belirtiyor.',
      suspiciousQuotes: [
        '"Sahte kimlikle geldim çünkü Bülent ismimi duysa odaya bile çıkmazdı."',
        '"2021 Dosya 404’ün gerçek failini araştırıyordum; o gün suç masum bir mühendisin üstüne yıkılmıştı."',
        '"Oteldeki telefonların kesintide çalışması bana tuhaf geldi."',
      ],
      motiveHypothesis: '2021 veri sızıntısı skandalının gizli USB kanıtını ele geçirip ifşa etmek.',
      initialSuspicion: 65,
      photoUrl: '/cases/vaka7/nazli-erdem.jpg',
      photoPlaceholder: {
        initials: 'NE',
        tint: 'from-amber-950 to-stone-900',
        silhouetteStyle: 'bg-amber-900/30 border-amber-600/40 text-amber-200',
      },
    },
    {
      id: 'tarik-yaman',
      name: 'Tarık Yaman',
      title: 'Otel Gece Müdürü & Eski Teknik Şef',
      age: 48,
      relation: 'Otelin Tüm Anahtar ve Kazan Sistemlerinden Sorumlu Yönetici',
      description:
        'Otelde yalnızca 6 ay önce işe başlamış, kusursuz üniformalı ve sakin tavırlı gece müdürü. Tüm master kartlara, kazan dairesine ve jeneratör panosuna tek başına erişimi var.',
      alibi: 'Gece boyunca resepsiyon arkasındaki ofiste telefonların kesilmesini beklediğini beyan ediyor.',
      suspiciousQuotes: [
        '"Fırtına sırasında jeneratör arızalanması olağandır; ben resepsiyondan hiç ayrılmadım."',
        '"Kazan dairesi Vana #3 yıllardır körlenmiş durumdadır, oradan gaz gitmesi imkânsız."',
        '"Ozan Yaman adını ilk kez sizden duyuyorum; herkes soyadı Yaman olunca akraba mı oluyor?"',
      ],
      motiveHypothesis: '2021 Dosya 404 komplosunda kaybettiği kardeşi Ozan Yaman’ın intikamını almak.',
      initialSuspicion: 55,
      photoUrl: '/cases/vaka7/tarik-yaman.jpg',
      photoPlaceholder: {
        initials: 'TY',
        tint: 'from-stone-900 to-zinc-900',
        silhouetteStyle: 'bg-stone-800/40 border-stone-500/40 text-stone-200',
      },
    },
    {
      id: 'sebnem-arslan',
      name: 'Şebnem Arslan',
      title: 'Maktulün Eşi (Sosyete Koleksiyoneri)',
      age: 44,
      relation: 'Çekişmeli Boşanma Aşamasındaki Eşi',
      description:
        'Bülent’in yurtdışına kaçırmaya çalıştığı nakit fonu ele geçirmek için aynı otelde kalıyordu. 22:30’da resepsiyondan yedek oda kartı istedi.',
      alibi: '23:07’de 4. kattaki gerçek 404’ten çantasını alıp süitine döndüğünü ve gece boyunca şarap içtiğini iddia ediyor.',
      suspiciousQuotes: [
        '"Evet, 400 bin Euro’yu çantama doldurdum — boşanma davasında bana bir kuruş bırakmayacaktı!"',
        '"Ben çıktığımda gerçek 404 boştu; Bülent’in neden 7. katta olduğunu anlamadım."',
        '"Gümüş tamir bandını hayatımda elime almadım."',
      ],
      motiveHypothesis: '400 bin Euro nakit parayı alıp yurtdışı boşanma hamlesini boşa çıkarmak.',
      initialSuspicion: 70,
      photoUrl: '/cases/vaka7/sebnem-arslan.jpg',
      photoPlaceholder: {
        initials: 'ŞA',
        tint: 'from-purple-950 to-stone-900',
        silhouetteStyle: 'bg-purple-900/30 border-purple-600/40 text-purple-200',
      },
    },
  ],
  evidence: [
    // ZARF 1
    {
      id: 'o404-1-1',
      envelope: 1,
      title: 'Olay Yeri Krokisi: Sahte "404" Plakası ve 4 Sembollü Kart',
      category: 'document',
      roleAccess: ['field', 'ballistics', 'profiler'],
      summary:
        'Gerçek Oda 404, otelin 4. katındadır. Ceset ise 7. kattaki kullanılmayan çatı süitinde, kapısına yeni vidalanmış sahte bir "404" plakası ve gümüş bantla kapatılmış kapı eşiğinin ardında bulundu.',
      fullReport:
        'BURSA İL JANDARMA KOMUTANLIĞI — OLAY YERİ TESPİT RAPORU\nYer: Uludağ Zirve Grand Oteli · 7. Kat Çatı Süiti\nTarih: 7 Aralık Pazartesi · 00:40\n\n1. KAT YANILTMACASI: Otelin mimari kat planına göre gerçek "404" numaralı oda 4. KATTADIR. Ancak maktul Bülent Arslan’ın cansız bedeni 7. kattaki bakıma kapalı çatı süitinde bulunmuştur. Kapının üzerine iki yeni vida ile sahte bir pirinç "404" plakası takılmıştır.\n2. KAPI EŞİĞİ: Kapı altındaki havalandırma boşluğu kalın gümüş endüstriyel bantla içeriden değil dışarıdan tamamen kapatılmıştır.\n3. DUVAR KASASI & KARTLAR: Yatağın yanındaki duvar kasasının önüne mat siyah 4 adet kart bırakılmış; kasanın üzerinde 4 haneli dijital şifre kilidi aktif durumdadır.',
      keyDeduction:
        'Katil, otelin teknik yapısına ve kullanılmayan 7. kat süitine hâkim biridir; sahte "404" plakası tesadüf değil, bilinçli bir mesajdır.',
      mediaType: 'image',
      mediaUrl: '/cases/vaka7/kat-plani-kartlar.jpg',
      mediaCaption: 'Olay Yeri Fotoğrafı #1: Otel kat planı, oda anahtarları ve siyah sembollü kartlar',
      narrationUrl: '/cases/vaka7/o404-1-1.mp3',
      metadata: {
        date: '7 Aralık 2026',
        caseRef: 'ULD-404-01',
        confidentiality: 'GİZLİ',
      },
    },
    {
      id: 'o404-1-2',
      envelope: 1,
      title: 'Otel Elektrik, Kazan Dairesi & Duvar Kasası Kilidi',
      category: 'cipher',
      roleAccess: ['archive', 'cryptology', 'forensics'],
      summary:
        'Ana jeneratör tam 23:08’de manuel olarak kesilmiş (11 dk sürdü). 7. kat süitinin eski bacası doğrudan Kazan Dairesi Vana #3’e bağlı. Duvar kasasının 4 haneli şifresi sizi bekliyor.',
      fullReport:
        'OTEL OTOMASYON & TEKNİK SERVİS DÖKÜMÜ:\n• Gerçek Oda 404 → 4. kat doğu kanadı.\n• Cesedin bulunduğu kullanılmayan çatı süiti → 7. kat batı kanadı.\n• Ana Jeneratör Kesintisi → 6 Aralık saat 23:08’de manuel şalterle kapatıldı; 23:19’da tekrar açıldı.\n• Isıtma Hattı: 7. kat süitinin kullanılmayan havalandırma bacası, bodrum kattaki Kazan Dairesi’nde yer alan VANA #3 hattına bağlıdır.\n\nDuvar kasasının yanındaki siyah kartta şu bilmece yazılıdır:\n"Gerçek oda kaçıncı kattadır?\nÖlümün beklediği sahte oda hangi kattadır?\nKaranlığın çöktüğü saatin son rakamı nedir?\nVe sessiz zehri taşıyan kazan vanası hangisidir?"',
      keyDeduction:
        'Kat numaraları (4 ve 7), kesinti saati son rakamı (8) ve vana numarası (3) birleştiğinde duvar kasası açılır.',
      narrationUrl: '/cases/vaka7/o404-1-2.mp3',
      puzzle: {
        id: 'oda404-p1',
        kind: 'visual-cipher',
        badge: 'ŞİFRE #1 · DUVAR KASASI KİLİDİ',
        prompt:
          'Otel kat planı ve teknik arıza kayıtlarını birleştirerek 7. kattaki duvar kasasının 4 haneli şifresini girin:',
        riddleText:
          '1. Gerçek 404’ün bulunduğu kat numarası (?)\n2. Cesedin bulunduğu gizli kat numarası (?)\n3. Jeneratörün kesildiği saatin son rakamı (23:08 → ?)\n4. 7. kata bağlı kazan vanası numarası (?)',
        placeholder: '4 haneli şifre...',
        inputMode: 'numeric',
        maxLength: 4,
        acceptedAnswers: ['4783'],
        hints: [
          'İlk iki hane: gerçek 404 (4. kat) ve cesedin bulunduğu çatı süiti (7. kat) → 47..',
          'Jeneratör 23:08’de kesildi; son rakamı 8’dir.',
          '7. katın bacası Kazan Dairesi Vana #3’e bağlıdır. Tüm haneleri sırayla yazın.',
        ],
        unlockStamp: 'MÜHÜR KIRILDI · DUVAR KASASI AÇILDI',
        unlockTitle: 'Yanmış 2021 Dava Fişi & Kardeş İntikam Notu',
        unlockBody:
          'Duvar kasasının içinden köşesi yanmış resmi bir mahkeme fişi ve el yazısı bir not çıktı:\n\n• BELGE: "Dosya No: 404 / 2021 — Ağır Ceza Veri Sızıntısı Davası"\n• NOT: "Kardeşimi bir 404 hatası gibi hayattan sildin Bülent. Bu fırtına bu gece senin adını silecek."\n\nNOT: Fişin üzerindeki dosya numarası olan "404", odanın neden özellikle sahte "404" plakasıyla işaretlendiğini açıklıyor!',
        unlockKeyDeduction:
          'Cinayetin sebebi güncel bir para veya patent kavgası değil; 2021 yılındaki "Dosya 404/2021" kaynaklı bir kardeş intikamıdır!',
        shareExcerpt:
          'Duvar kasası şifresi 4783 kırıldı! "Dosya 404/2021" fişi ve kardeş intikam notu ortaya çıktı.',
      },
      metadata: {
        date: '7 Aralık 2026',
        caseRef: 'ULD-404-02',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
    {
      id: 'o404-1-3',
      envelope: 1,
      title: 'Karantina Listesi & İlk Resepsiyon Sorguları',
      category: 'interrogation',
      roleAccess: ['profiler', 'field', 'archive'],
      summary:
        'Kar fırtınası nedeniyle yollar 21:00’den beri kapalı. Mert, Nazlı ("Aylin Kaya"), Şebnem ve gece müdürü Tarık Yaman aynı bina içindedir.',
      fullReport:
        'JANDARMA — KARANTİNA VE İLK İFADE TUTANAĞI:\n• Yükseklik ve fırtına sebebiyle Uludağ bağlantı yolu saat 21:00’de ulaşıma kapanmış; otele dışarıdan giriş-çıkış imkânsızdır.\n• Şüpheli 1 — Mert Tunç: Akşam yemekte Bülent ile "patent davası" yüzünden tartıştı.\n• Şüpheli 2 — Nazlı Erdem: Resepsiyona "Aylin Kaya" adıyla kayıt yaptırdı; 2021 veri sızıntısıyla ilgili sorular sordu.\n• Şüpheli 3 — Şebnem Arslan: 22:30’da "anahtarımı kaybettim" diyerek 404 için yedek kart aldı.\n• Şüpheli 4 — Tarık Yaman (Gece Müdürü): "22:00’den sonra resepsiyonda evrak işledim. Elektrik 23:08’de gidince sadece acil mumları yaktım."',
      keyDeduction:
        'Fırtına dışarıdan fail ihtimalini sıfırlar; katil kesinlikle bu dört kişiden biridir.',
      narrationUrl: '/cases/vaka7/o404-1-3.mp3',
      metadata: {
        date: '7 Aralık 2026',
        caseRef: 'SORGU-404-01',
        confidentiality: 'GİZLİ',
      },
    },
    // ZARF 2
    {
      id: 'o404-2-1',
      envelope: 2,
      title: 'Otopsi & Gaz Spektrometri Raporu',
      category: 'toxicology',
      roleAccess: ['forensics', 'ballistics', 'profiler'],
      summary:
        'Kanda %64 karboksihemoglobin bulundu. Gazın kaynağı şömine değil, saf dizel yanma izli Kazan #3 egzozudur. Kapıdaki gümüş bant otel bakım deposundaki 3M-770 rulosuyla eşleşti.',
      fullReport:
        'ADLİ TIP & KİMYA İHTİSAS RAPORU:\n1. ÖLÜM SEBEBİ: Akut karbonmonoksit (CO) zehirlenmesi. Kan karboksihemoglobin (COHb) oranı %64.\n2. GAZ KAYNAĞI: Odadaki şömine soğuktu. Hava numunesinde bulunan mikro kükürt ve dizel kurum partikülleri, otelin bodrum katındaki Kazan #3 (Vana #3 hattı) egzoz gazıyla birebir örtüşmektedir.\n3. BANT ANALİZİ: 7. kat kapı eşiğini kapatan gümüş endüstriyel bant, otelin bakım deposunda kilitli tutulan "3M-770" seri numaralı bakım rulosundan koparılmıştır.\n4. ZAMAN ARALIĞI: Yüksek yoğunluklu CO gazının 7. kat süitini ölümcül düzeye çıkarması yaklaşık 20-25 dakika sürmüştür (Vana #3 saat 22:58 civarında açılmıştır).',
      keyDeduction:
        'Hem Kazan #3’ün yönlendirilmesi hem de 3M-770 bakım bandı, teknik depo ve kazan dairesi erişimi olan içeriden birini işaret eder.',
      narrationUrl: '/cases/vaka7/o404-2-1.mp3',
      metadata: {
        date: '7 Aralık 2026',
        caseRef: 'ATK-404-02',
        confidentiality: 'ADLİ TIP RAPORU',
      },
    },
    {
      id: 'o404-2-2',
      envelope: 2,
      title: 'Dahili Santral (PBX) Tuşlama Logu: Telefon Şifresi',
      category: 'cipher',
      roleAccess: ['cryptology', 'archive', 'profiler'],
      summary:
        'Elektrik kesintisi sırasında (23:12) 7. kattaki analog masa telefonundan santrale tuhaf bir tuşlama dizisi düştü: 666 - 9999 - 2 - 66. Tuş şifresini kırıp 2021 arşivini açın.',
      fullReport:
        'OTEL DAHİLİ SANTRAL (PBX) SİSTEM LOGU:\nAnalog hat jeneratörden bağımsız UPS aküsüyle çalıştığı için 23:08 kesintisi sırasında kayıt almaya devam etti.\n\n• 23:12:04 → Hat: 7. Kat Çatı Süiti\n• Gelen DTMF Tuş Dizisi: 666 - 9999 - 2 - 66\n• Çağrı süresi: 4 saniye, ardından hat kapatıldı.',
      keyDeduction:
        'Eski tuşlu telefonlardaki harf eşleşmesini kullanarak bu 4 harfli adı çözdüğünüzde 2021 Dosya 404’ün kilitli kurban kaydı açılır.',
      mediaType: 'image',
      mediaUrl: '/cases/vaka7/telefon-sifresi.jpg',
      mediaCaption: 'Delil Fotoğrafı #2: 7. kat süitindeki klasik tuşlu masa telefonu ve not defteri',
      narrationUrl: '/cases/vaka7/o404-2-2.mp3',
      puzzle: {
        id: 'oda404-p2',
        kind: 'code',
        badge: 'ŞİFRE #2 · KLASİK TELEFON TUŞ ŞİFRESİ',
        prompt:
          '23:12’de gönderilen tuşlama dizisini klasik telefon harflerine çevirerek 4 harfli ismi girin:',
        riddleText:
          'DTMF Dizisi: 666 - 9999 - 2 - 66\n\nTuş Tablosu:\n2=ABC | 3=DEF | 4=GHI | 5=JKL\n6=MNO | 7=PQRS | 8=TUV | 9=WXYZ',
        placeholder: '4 harfli isim...',
        inputMode: 'text',
        maxLength: 16,
        acceptedAnswers: ['OZAN', 'OZAN YAMAN'],
        hints: [
          '6 tuşuna 3 kez basılırsa M-N-O içinden 3. harf çıkar: O.',
          '9 tuşuna 4 kez basılırsa W-X-Y-Z içinden 4. harf çıkar: Z.',
          '2 = A ve 66 = N olduğuna göre isim: O-Z-A-N.',
        ],
        unlockStamp: 'MÜHÜR KIRILDI · 2021 ARŞİVİ AÇILDI',
        unlockTitle: '2021 Siber Suçlar Arşiv Özeti: Ozan Yaman (Dosya 404/2021)',
        unlockBody:
          'ŞİFRE "OZAN" KABUL EDİLDİ — Kapalı dava özeti açıldı:\n\n• 2021 yılında Bülent Arslan’ın şirketinde büyük bir müşteri verisi sızıntısı yaşandı.\n• Bülent, sahte sistem logları üreterek suçu 26 yaşındaki genç mühendis OZAN YAMAN’ın üzerine yıktı.\n• Ozan Yaman 2023 yılında cezaevinde hayatını kaybetti.\n• İSTİHBARAT NOTU: Ozan’ın ağabeyi (eski bir endüstriyel otomasyon ve teknik şef), kardeşinin ölümünden 6 ay önce eski işinden istifa edip izini kaybettirdi.',
        unlockKeyDeduction:
          'Bülent’in 2021’de hapse attırdığı kurbanın adı Ozan Yaman’dır ve ağabeyi eski bir teknik şeftir!',
        shareExcerpt:
          'Telefon şifresi "OZAN" kırıldı! 2021 Dosya 404 kurbanı Ozan Yaman ve ağabeyinin teknik şef geçmişi ortaya çıktı.',
      },
      metadata: {
        date: '7 Aralık 2026',
        caseRef: 'PBX-404-05',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
    {
      id: 'o404-2-3',
      envelope: 2,
      title: '4. Kat Koridor Kamerası & Sahte Kimlik İncelemesi',
      category: 'document',
      roleAccess: ['field', 'profiler', 'archive'],
      summary:
        'Kesinti öncesindeki (23:08 öncesi) 4. kat koridor kamerası Mert, Nazlı ve Şebnem’in aynı dakikalarda 4. kattaki gerçek 404 çevresinde olduğunu kanıtladı!',
      fullReport:
        'OTEL CCTV GÖRÜNTÜ ÇÖZÜMÜ (4. KAT DOĞU KANADI):\n• 22:55:10 → Mert Tunç gerçek 404 odasından siyah bir laptop çantasıyla çıktı. (Oysa Vana #3, 22:58’de bodrum kazan dairesinde açıldı!)\n• 23:02:44 → Gazeteci Nazlı Erdem ("Aylin Kaya") 4. kat yangın kapısı yanında şapkasını düzeltip bekliyordu.\n• 23:07:18 → Şebnem Arslan gerçek 404’ten büyük bir nakit çantasıyla çıkıp asansöre bindi.\n• 23:08:00 → Tüm kameralar eşzamanlı olarak kapandı (manuel jeneratör kesintisi).',
      keyDeduction:
        'Mert, Nazlı ve Şebnem’in üçü de kritik dakikalarda 4. katta kendi işlerinin peşindeydi; bodrum kazan dairesine ve 7. kata hiçbirinin gitmediği anlaşıldı.',
      narrationUrl: '/cases/vaka7/o404-2-3.mp3',
      metadata: {
        date: '7 Aralık 2026',
        caseRef: 'CCTV-404-06',
        confidentiality: 'GİZLİ',
      },
    },
    // ZARF 3
    {
      id: 'o404-3-1',
      envelope: 3,
      title: 'Kazan Dairesi Vana #3 & Gümüş Bant Lif Analizi',
      category: 'document',
      roleAccess: ['ballistics', 'forensics', 'field'],
      summary:
        'Vana #3 üzerindeki kurum ve makine yağı, otel yöneticisi üniforması kumaşı lifleriyle birebir eşleşti. Kazan dairesi ve 7. kat servis kapağı yalnızca MGR-01 master kartıyla açılabiliyor.',
      fullReport:
        'KRİMİNALİSTİK LABORATUVAR RAPORU:\n1. Vana #3’ün ağır pirinç çarkı üzerinde lacivert yün-polyester karışımı üniforma kol lifleri ve temizlenmiş gümüş bant tutkalı bulundu.\n2. Otel güvenlik politikası uyarınca bodrum kazan dairesi, jeneratör şalter odası ve 7. kat teknik servis kapağı yalnızca "MGR-01" master kartı ve mekanik anahtarıyla açılabilmektedir.\n3. Misafir oda kartları veya resepsiyon yedek kartları bu üç kapının hiçbirinde çalışmaz.',
      keyDeduction:
        'Cinayet aleti olan Kazan #3 vanasına ve jeneratör şalterine ulaşabilen tek kart MGR-01 master kartıdır.',
      mediaType: 'image',
      mediaUrl: '/cases/vaka7/kazan-vanasi-delil.jpg',
      mediaCaption: 'Kriminal Fotoğraf #3: Pirinç kazan vanası, MGR-01 master kart ve gümüş bant parçası',
      narrationUrl: '/cases/vaka7/o404-3-1.mp3',
      metadata: {
        date: '8 Aralık 2026',
        caseRef: 'KRM-404-07',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
    {
      id: 'o404-3-2',
      envelope: 3,
      title: 'Katilin 5 Saatli Kartı: Kronolojik Şifre',
      category: 'cipher',
      roleAccess: ['cryptology', 'field', 'profiler', 'archive'],
      summary:
        '7. kat koridorunda her birinin üzerinde bir saat ve tek bir harf yazılı 5 siyah kart bulundu. Kartları kronolojik sıraya dizip şifreyi kırın; RFID ve nüfus kaydı açılsın.',
      fullReport:
        'SON MÜHÜRLÜ EMANET — 7. KAT KORİDOR KARTLARI & RFID LOGU\nKatil, olay gecesinin izini silmek yerine 7. kat servis koridoruna karışık sırada 5 mat siyah kart dizdi. Emniyet’in şifreli RFID ve nüfus eşleştirme dosyasını açmak için bu 5 kartı doğru kronolojik sıraya koyun.',
      keyDeduction:
        'En erken saatten (22:45) en geç saate (23:19) dizildiğinde ortaya çıkan 5 harfli kelime, cinayet yöntemini tarif eder.',
      narrationUrl: '/cases/vaka7/o404-3-2.mp3',
      puzzle: {
        id: 'oda404-p3',
        kind: 'word',
        badge: 'ŞİFRE #3 · KRONOLOJİK KART ŞİFRESİ',
        prompt:
          'Aşağıdaki 5 kartı SAAT SIRASINA (en erken → en geç) dizin ve oluşan 5 harfli kelimeyi girin:',
        riddleText:
          '• Kart I   (23:08) → M\n• Kart II  (22:45) → D\n• Kart III (23:19) → N\n• Kart IV  (22:58) → U\n• Kart V   (23:12) → A',
        placeholder: '5 harfli kelime...',
        inputMode: 'text',
        maxLength: 10,
        acceptedAnswers: ['DUMAN'],
        hints: [
          'En erken saat 22:45 (D), ikinci saat 22:58 (U).',
          'Üçüncü saat 23:08 (M), dördüncü saat 23:12 (A).',
          'Son saat 23:19 (N). Kelimeyi birleştirin: D-U-M-A-N.',
        ],
        unlockStamp: 'MÜHÜR KIRILDI · RFID & NÜFUS EŞLEŞMESİ AÇILDI',
        unlockTitle: 'RFID Master Kart MGR-01 Logu & Nüfus Kayıt Eşleşmesi',
        unlockBody:
          'ŞİFRE "DUMAN" KABUL EDİLDİ — Son mühür açıldı:\n\n• 22:58:14 → Kazan Dairesi (Vana #3): MGR-01 (Tarık Yaman)\n• 23:08:00 → Jeneratör Şalter Odası: MGR-01 (Tarık Yaman)\n• 23:10:22 → 7. Kat Servis Kapağı: MGR-01 (Tarık Yaman)\n• 23:19:05 → Jeneratör Tekrar Açılış: MGR-01 (Tarık Yaman)\n\nNÜFUS KAYIT ÖRNEĞİ:\n• Ozan Yaman (1995 - 2023) → Kardeşi: TARIK YAMAN (1978, Eski Otomasyon/Teknik Şef)!',
        unlockKeyDeduction:
          'Tarık Yaman, 2021’de hapse attırılıp cezaevinde ölen Ozan Yaman’ın ağabeyidir ve tüm kritik kapıları bizzat MGR-01 master kartıyla açmıştır!',
        shareExcerpt:
          'Kart şifresi "DUMAN" kırıldı! MGR-01 master kart logu ve Tarık Yaman’ın Ozan’ın ağabeyi olduğu doğrulandı.',
      },
      metadata: {
        date: '8 Aralık 2026',
        caseRef: 'RFID-404-08',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
    {
      id: 'o404-3-3',
      envelope: 3,
      title: 'Son Çapraz Sorgu: Gece Müdürü Tarık Yaman',
      category: 'interrogation',
      roleAccess: ['profiler', 'archive', 'field'],
      summary:
        'Tarık Yaman kartının kopyalandığını iddia ediyor ve suçu Mert’in laptopuna, Nazlı’nın sahte kimliğine ve Şebnem’in çantasına atmaya çalışıyor — ta ki nüfus kaydı masaya konana kadar.',
      fullReport:
        'JANDARMA — SON ÇAPRAZ SORGU ZAPTI\nŞüpheli: Tarık Yaman (48)\n\n"Bir gece müdürünün master kartı her an kopyalanabilir! Otelde sahte isimle dolaşan bir gazeteci var, laptop çalan eski ortak var, nakit kaçıran eş var! Neden hepsini bırakıp bana geldiniz?\n...Ozan’ın ağabeyi olduğumu nereden buldunuz? 2021’de Bülent tek bir sahte logla kardeşimin hayatını bitirdi. Cezaevinden cenazesi çıktığında adalet çoktan susmuştu. Ben de 6 ay bekledim... Bu fırtına çıkana kadar."',
      keyDeduction:
        'Diğer üç şüphelinin hepsi 4. kattaydı; Kazan #3 vanasını açıp 7. kata sahte "404" plakası takan ve MGR-01 kartını kullanan tek kişi Tarık Yaman’dır.',
      narrationUrl: '/cases/vaka7/o404-3-3.mp3',
      metadata: {
        date: '8 Aralık 2026',
        caseRef: 'SORGU-404-03',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
  ],
  gates: {
    1: {
      envelope: 1,
      title: 'Zarf 1 Doğrulama: Sahte Oda 404 ve Kasa Şifresi',
      instructions: 'Otel kat planı ile duvar kasasından (4783) çıkan belgeyi değerlendirin.',
      question:
        'Katil, Bülent’i neden özellikle sahte "404" plakalı 7. kat süitine çekmiştir?',
      options: [
        {
          id: 'o404-g1-a',
          text: 'Cinayet 2021 yılındaki "Dosya 404/2021" kaynaklı bir kardeş intikamıdır ve 7. kat bacası Kazan Vana #3’e bağlıdır.',
          isCorrect: true,
        },
        {
          id: 'o404-g1-b',
          text: 'Mert Tunç laptopu bulabilmek için yanlışlıkla 7. kata çıkmış ve plakayı orada unutmuştur.',
          isCorrect: false,
        },
        {
          id: 'o404-g1-c',
          text: 'Şebnem Arslan boşanma avukatlarını şaşırtmak için sahte kapı numarası yaptırmıştır.',
          isCorrect: false,
        },
      ],
      explanation:
        '4783 şifresiyle açılan duvar kasasındaki "Dosya 404/2021" fişi ve intikam notu, cinayetin geçmişten gelen hesaplaşma olduğunu kanıtlar.',
      hintByRole: {
        archive: 'Kasa şifresi için gerçek kat (4), gizli kat (7), kesinti son rakamı (8) ve vana numarasını (3) birleştirin.',
        field: 'Sahte "404" plakası bilinçli bir mesajdır; kasa içindeki yanmış dava fişini okuyun.',
      },
    },
    2: {
      envelope: 2,
      title: 'Zarf 2 Doğrulama: Telefon Şifresi ve 4. Kat Kamerası',
      instructions: 'PBX telefon tuş şifresi (OZAN) ile 4. kat CCTV kaydını karşılaştırın.',
      question:
        'Telefon tuş şifresi hangi ismi ortaya çıkardı ve 4. kat kamerası kimi/kimleri eledi?',
      options: [
        {
          id: 'o404-g2-a',
          text: '"OZAN" (2021 Dosya 404 kurbanı) ortaya çıktı; 4. kat kamerası Mert, Nazlı ve Şebnem’in aynı saatlerde 4. katta olduğunu gösterdi.',
          isCorrect: true,
        },
        {
          id: 'o404-g2-b',
          text: 'Telefon şifresi Mert’in patent kodunu verdi ve Şebnem’in kazan dairesine indiğini gösterdi.',
          isCorrect: false,
        },
        {
          id: 'o404-g2-c',
          text: 'Telefon logu bozuk olduğu için çözülemedi ve tüm şüpheliler 7. katta görüldü.',
          isCorrect: false,
        },
      ],
      explanation:
        '666-9999-2-66 dizisi "OZAN" adını verir; 4. kat CCTV ise Mert, Nazlı ve Şebnem’i kazan dairesi saatinde 4. katta yakalar.',
      hintByRole: {
        cryptology: '666=O, 9999=Z, 2=A, 66=N eşleşmesini kullanın.',
        field: '22:55-23:07 arası 4. kat CCTV kayıtlarında diğer üç şüpheli zaten görünmektedir.',
      },
    },
    3: {
      envelope: 3,
      title: 'Zarf 3 Doğrulama: Master Kart ve Nüfus Eşleşmesi',
      instructions: 'Vana #3 kriminal raporu ve DUMAN şifresiyle açılan RFID logunu birleştirin.',
      question:
        'Zarf 3’teki hangi kanıt zinciri faili tartışmasız şekilde kesinleştirmiştir?',
      options: [
        {
          id: 'o404-g3-a',
          text: 'Üniforma lifi Vana #3’te bulundu, MGR-01 master kartı tüm kritik kapıları açtı ve Tarık Yaman’ın Ozan Yaman’ın ağabeyi olduğu doğrulandı.',
          isCorrect: true,
        },
        {
          id: 'o404-g3-b',
          text: 'Nazlı Erdem’in sahte basın kartı kazan dairesi kapısında takılı kaldı.',
          isCorrect: false,
        },
        {
          id: 'o404-g3-c',
          text: 'Mert Tunç’un laptopundaki virüs jeneratörü ve kazan vanasını uzaktan kapattı.',
          isCorrect: false,
        },
      ],
      explanation:
        'MGR-01 kart logu (22:58 Vana, 23:08 Jeneratör, 23:10 7. Kat) ve nüfus kaydındaki kardeşlik bağı faili kesinleştirir.',
      hintByRole: {
        ballistics: 'Vana #3 üzerinde lacivert üniforma kumaş lifi ve 3M-770 gümüş bant tutkalı var.',
        cryptology: 'Saatleri sıraya koyunca "DUMAN" kelimesi çıkar ve MGR-01 logu açılır.',
      },
    },
  },
  solution: {
    culpritId: 'tarik-yaman',
    culpritName: 'Tarık Yaman',
    motiveTitle: '2021 Dosya 404 Komplosunda Kaybettiği Kardeşi Ozan Yaman’ın İntikamını Almak',
    keyEvidenceTitle: 'Kazan Dairesi Vana #3 & Gümüş Bant Lif Analizi',
    fullChronology: [
      {
        time: '22:30 - 22:55',
        action: 'Şebnem yedek kart alır; Mert gerçek 404’ten patent laptopunu alıp 22:55’te çıkar.',
        proof: '4. kat CCTV kaydı',
      },
      {
        time: '22:58',
        action: 'Tarık Yaman MGR-01 kartıyla Kazan Dairesi’ne girip Vana #3’ü 7. kat süit bacasına yönlendirir.',
        proof: 'RFID MGR-01 logu ve üniforma lifi',
      },
      {
        time: '23:02 - 23:07',
        action: 'Nazlı 4. katta belge bekler; Şebnem 404’ten nakit çantasını alıp 23:07’de ayrılır.',
        proof: '4. kat CCTV kaydı',
      },
      {
        time: '23:08 - 23:12',
        action: 'Tarık jeneratörü manuel keser, 7. kat kapısına gümüş bant çeker ve telefondan santrale "OZAN" (666-9999-2-66) tuşlar.',
        proof: 'Jeneratör logu, 3M-770 bant ve PBX kaydı',
      },
      {
        time: '23:20 - 23:35',
        action: 'Karbonmonoksit yoğunluğu ölümcül düzeye ulaşır ve Bülent Arslan hayatını kaybeder.',
        proof: 'Adli Tıp COHb %64 raporu',
      },
    ],
    verdictSummary:
      '7. katta sahte "404" plakasıyla kurgulanan kusursuz fırtına cinayetinin faili Gece Müdürü Tarık Yaman’dır. 2021’de Bülent Arslan’ın sahte loglarla hapse attırdığı kardeşi Ozan Yaman’ın intikamını almak için 6 ay boyunca bu otelde beklemiştir.',
    confessionAudioTranscript:
      'İtiraf Kaydı: "Kardeşimi bir sistem hatası gibi silip attılar. Oteldeki herkes bir şey çalmaya gelmişti ama ben sadece adaletin unuttuğu bir faturayı tahsil ettim."',
    confessionLetter: `[JANDARMA ADLİ EMANET — TARIK YAMAN'IN İTİRAF MEKTUBU]

"2021’de Bülent Arslan veri sızıntısını örtmek için 26 yaşındaki kardeşim Ozan’ı seçti. Sahte loglar, susturulmuş tanıklar, ağır ceza... 2023’te Ozan’ın cenazesini cezaevinden aldım. Dosya numarası hâlâ aklımda: 404 / 2021.

Eski teknik şef olduğum için bu otelin kazan dairesini ve körlenmiş 7. kat bacasını öğrenmek zor olmadı. 6 ay bekledim. Kar fırtınası yolları kapattığında kapısına sahte ‘404’ plakasını vidaladım. Vana #3’ü çevirdim, elektriği kestim ve o karanlıkta telefondan kardeşimin adını tuşladım: O-Z-A-N.

Diğerleri 4. katta para ve laptop peşindeydi; ben 7. katta bir hesabı kapattım. Şimdi sıram geldiyse, teslim olmaya hazırım."`,
  },
};
