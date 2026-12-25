/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CaseScenario } from '../types';

export const KUZGUN_CASE: CaseScenario = {
  id: 'kuzgunun-son-hamlesi',
  title: "Kuzgun'un Son Hamlesi",
  subtitle: "Pera'da Kilitli Çatı Katı, Satranç Şifresi ve Ayna Mektubu",
  difficulty: 'Zor',
  estimatedMinutes: 40,
  minPlayers: 1,
  maxPlayers: 6,
  totalEnvelopes: 3,
  status: 'published',
  bannerTag: 'İNTERAKTİF ŞİFRE & GÖRSEL BİLMECE · KATİLİN OYUNU',
  synopsis:
    "Ünlü polisiye yazarı Orhan Koral (58), Pera'daki tarihi Mısır Apartmanı'nın içeriden sürgülü çatı kütüphanesinde cansız bulundu. Masada yarım kalmış bir satranç oyunu, siyah bir kuzgun tüyü ve mühürlü bir ayna mektubu var.\n\nKatil arkasında sadece ceset değil, masayla birlikte kırılacak üç şifreli mesaj bıraktı. Her mühür kırıldığında 12 yıllık korkunç bir sır biraz daha aydınlanacak.",
  victim: {
    name: 'Orhan Koral',
    age: 58,
    title: 'Polisiye Yazarı ("Kuzgun Serisi" Yaratıcısı)',
    timeOfDeath: '14 Kasım Cumartesi, 22:30 suları',
    locationOfBody: 'Pera, Mısır Apartmanı 5. Kat Kilitli Kütüphane',
    causeInitial: 'Ani kardiyak arrest (görünürde yara yok, masada satranç tahtası ve kuzgun tüyü)',
  },
  suspects: [
    {
      id: 'selin-koral',
      name: 'Selin Koral',
      title: 'Edebiyat Editörü & Maktulün Yeğeni',
      age: 31,
      relation: 'Yeğeni ve Yayınevi Editörü',
      description:
        'Amcasının tüm dosya ve taslaklarına doğrudan erişimi olan hırslı editör. Olay gecesi 20:10 - 20:55 saatleri arasında çatı katında bulundu. Rakip yayıneviyle gizli transfer pazarlığı yaptığı biliniyor.',
      alibi: 'Saat 20:55’te apartmandan ayrılıp Cihangir’deki evine döndüğünü ve akşam boyunca bir daha çıkmadığını söylüyor.',
      suspiciousQuotes: [
        '"Amcam 8. kitabın finalini benden bile saklıyordu; evet, taslağın bir kopyasını aldım ama onu öldürmedim."',
        '"21:00’e doğru merdivenlerde Emre ile karşılaştım, yüzü kireç gibiydi."',
        '"Kuzgun serisinin üslubu son yıllarda değişmişti ama sebebini hiç sorgulamadım."',
      ],
      motiveHypothesis: '8. kitabın taslağını rakip yayınevine sızdırıp telif haklarını ele geçirmek.',
      initialSuspicion: 65,
      photoUrl: '/cases/vaka6/selin-koral.jpg',
      photoPlaceholder: {
        initials: 'SK',
        tint: 'from-stone-900 to-zinc-900',
        silhouetteStyle: 'bg-stone-800/40 border-stone-500/40 text-stone-200',
      },
    },
    {
      id: 'emre-sari',
      name: 'Emre Sarı',
      title: 'Eski Satranç Ustası & Gazeteci',
      age: 42,
      relation: 'Maktulün Satranç Partneri ve Alacaklısı',
      description:
        'Kariyeri şike söylentileriyle sönmüş eski satranç ustası. Orhan’a olan 2.4 milyon TL’lik kumar borcu yüzünden köşeye sıkışmış durumda. Olay gecesi 21:00 - 21:25 arasında kütüphaneden yükselen bağrışma sesleri duyuldu.',
      alibi: 'Saat 21:25’te öfkeyle çıkıp İstiklal Caddesi’ndeki bir bara gittiğini, garsonların kendisini gördüğünü beyan ediyor.',
      suspiciousQuotes: [
        '"Satranç taşlarına ben dokundum doğru, ama sadece şah-mat pozisyonunu tartışırken."',
        '"Şöminede yaktığım kâğıt tehdit mektubu değildi; kendi borç senedimdi!"',
        '"Orhan o gece garip bir gülümsemeyle ‘birazdan eski bir dostla son el oynayacağım’ dedi."',
      ],
      motiveHypothesis: '2.4 milyon TL’lik borç senedini yok etmek ve şantaj baskısından kurtulmak.',
      initialSuspicion: 75,
      photoUrl: '/cases/vaka6/emre-sari.jpg',
      photoPlaceholder: {
        initials: 'ES',
        tint: 'from-slate-900 to-stone-900',
        silhouetteStyle: 'bg-slate-800/40 border-slate-500/40 text-slate-200',
      },
    },
    {
      id: 'dr-defne-aksoy',
      name: 'Dr. Defne Aksoy',
      title: 'Adli Psikolog & Klinik Danışmanı',
      age: 46,
      relation: 'Maktulün 12 Yıllık Yakın Dostu ve Psikoloji Danışmanı',
      description:
        'Keskin zekâlı, soğukkanlı ve kusursuz bir üsluba sahip adli psikolog. Orhan’ın romanlarındaki katil profillerine yıllardır “teknik danışmanlık” verdiğini söylüyor. Olay gecesi 21:30’da çatı katına çıktı.',
      alibi: 'Saat 21:30’da uğrayıp 21:40’ta ayrıldığını, Orhan’ın gayet sağlıklı olduğunu iddia ediyor.',
      suspiciousQuotes: [
        '"Orhan’la sadece 10 dakika konuştuk; 21:40’ta çıkıp asansörle aşağı indim."',
        '"8. kitaptaki ‘Klinik 14’ bölümü tamamen kurgudur; benim eski görevimle hiçbir ilgisi yok."',
        '"Satranç bilmem ama Orhan’ın kapısının nasıl içeriden sürgülendiğini Emre’ye sormanız gerekir."',
      ],
      motiveHypothesis: '12 yıllık hayalet yazarlık sırrını ve Klinik 14 tıbbi ihmal skandalını örtbas etmek.',
      initialSuspicion: 60,
      photoUrl: '/cases/vaka6/dr-defne-aksoy.jpg',
      photoPlaceholder: {
        initials: 'DA',
        tint: 'from-amber-950 to-stone-900',
        silhouetteStyle: 'bg-amber-900/30 border-amber-600/40 text-amber-200',
      },
    },
    {
      id: 'kemal-ustun',
      name: 'Kemal Üstün',
      title: 'Antikacı & Sahaf (Alt Kat Komşusu)',
      age: 55,
      relation: 'Aynı Apartmanda Yaşayan Nadir Kitap Koleksiyoneri',
      description:
        '4. kattaki nadir kitap arşivinin sahibi. Orhan’ın kasasındaki 1928 tarihli imzalı ilk baskıyı yıllardır satın almak istiyordu. Olay gecesi balkon pervazında parmak izi bulundu.',
      alibi: 'Akşam 21:00’den gece yarısına kadar kendi dükkânında envanter saydığını söylüyor.',
      suspiciousQuotes: [
        '"Servis balkonundan içeri baktığımı kabul ediyorum ama kapıyı çaldığımda Orhan zaten yerdeydi!"',
        '"Korkup kaçtım; polis zaten bana inanmayacaktı."',
        '"Ben odaya girdiğimde saat 22:45’ti ve şömine bacası çoktan kapanmıştı."',
      ],
      motiveHypothesis: 'Orhan’ın satmayı reddettiği 1928 tarihli nadir ilk baskıyı çalmak.',
      initialSuspicion: 70,
      photoUrl: '/cases/vaka6/kemal-ustun.jpg',
      photoPlaceholder: {
        initials: 'KÜ',
        tint: 'from-emerald-950 to-stone-900',
        silhouetteStyle: 'bg-emerald-900/30 border-emerald-600/40 text-emerald-200',
      },
    },
  ],
  evidence: [
    // ZARF 1
    {
      id: 'kzg-1-1',
      envelope: 1,
      title: 'Olay Yeri Fotoğrafı & Satranç Tahtası Krokisi',
      category: 'document',
      roleAccess: ['field', 'ballistics', 'profiler'],
      summary:
        'İçeriden pirinç sürgüyle kilitli çatı katında ceset bulundu. Masadaki satranç tahtasında yalnızca üç taş özel olarak işaretlenmiş: Siyah Vezir D5, Beyaz Şah G1 ve kırık Siyah At C3.',
      fullReport:
        'T.C. İSTANBUL EMNİYET MÜDÜRLÜĞÜ — OLAY YERİ İNCELEME ZABTI (PERA)\nTarih: 14 Kasım Cumartesi · Saat 23:10\n\n1. KAPI DURUMU: 5. kat çatı kütüphanesinin meşe kapısı içeriden pirinç emniyet sürgüsü ile kilitliydi. Apartman görevlisi yedek anahtarla açamadığı için kapı itfaiye desteğiyle zorlanarak açıldı.\n2. CESET: Maktul Orhan Koral (58) çalışma masasının önünde sırtüstü yatmaktadır. Darp, kesici alet veya ateşli silah izi yoktur.\n3. SATRANÇ TAHTASI: Tahtanın üzerindeki taşların çoğu kutuya kaldırılmış; yalnızca üç taş masada bırakılmış ve etrafı ince kırmızı tebeşirle daire içine alınmıştır:\n   • Siyah Vezir → D5 karesi\n   • Beyaz Şah → G1 karesi (yüzeyinde hafif parlak yağlı tabaka var)\n   • Kırık Siyah At → C3 karesi\n4. DİĞER BULGULAR: Tahtanın yanında parlak siyah bir kuzgun tüyü, şömine rafında kırmızı balmumu mühürlü bir zarf ve masanın kilitli sağ çekmecesinde 4 haneli pirinç şifre kilidi tespit edilmiştir.',
      keyDeduction:
        'Tahtada kasıtlı olarak bırakılan üç koordinat (D5, G1, C3) tesadüf değildir; çekmece kilidinin veya katilin mesajının bir parçasıdır.',
      mediaType: 'image',
      mediaUrl: '/cases/vaka6/satranc-sifresi.jpg',
      mediaCaption: 'Olay Yeri Fotoğrafı #1: Çalışma masası, satranç tahtası ve siyah kuzgun tüyü',
      narrationUrl: '/cases/vaka6/kzg-1-1.mp3',
      metadata: {
        date: '14 Kasım 2026',
        caseRef: 'PR-KZG-01',
        confidentiality: 'GİZLİ',
      },
    },
    {
      id: 'kzg-1-2',
      envelope: 1,
      title: 'Yayınevi Envanter Fişi & Katilin Kuzgun Kartı',
      category: 'cipher',
      roleAccess: ['archive', 'cryptology', 'forensics'],
      summary:
        'Orhan Koral’ın yayımlanmış Kuzgun serisi tam 7 kitaptan oluşuyor; masada kan damlalı "KUZGUN VII" ilk baskısı duruyor. Kilitli masa çekmecesi için katil 4 haneli bir bilmece kartı bırakmış.',
      fullReport:
        'BEYOĞLU YAYINEVİ & ADLİ ARŞİV KAYIT FİŞİ:\n• Maktul Orhan Koral’ın bugüne kadar yayımlanmış "Kuzgun" serisi toplam 7 (VII) kitaptan oluşmaktadır.\n• 8. kitap ("Kuzgun VIII: Klinik 14") henüz yayımlanmamış taslak aşamasındadır ve yayınevi teslim tarihi 18 Kasım olarak planlanmıştır.\n• Masada duran "KUZGUN VII" ilk baskısının iç kapağına iliştirilmiş kartta daktilo yerine solak eğimli dolmakalemle şu satırlar yazılıdır:\n\n"Dört haneli kilidi açmak isteyen önce tahtaya, sonra rafa baksın:\nSiyah vezir hangi satırda pusuya yattı?\nBeyaz şah hangi satırda can verdi?\nKırık at hangi harf-sütunda sendeledi (A=1, B=2, C=3...)?\nVe hangi yayımlanmış Kuzgun hâlâ masada duruyor?"',
      keyDeduction:
        'Koordinatları (Belge 1) ve yayımlanmış kitap sayısını (7) birleştirdiğinizde kilitli masa çekmecesinin 4 haneli şifresi ortaya çıkar.',
      narrationUrl: '/cases/vaka6/kzg-1-2.mp3',
      puzzle: {
        id: 'kuzgun-p1',
        kind: 'visual-cipher',
        badge: 'ŞİFRE #1 · MASA ÇEKMECESİ KİLİDİ',
        prompt:
          'Belge 1’deki satranç koordinatlarını (D5, G1, C3) ve bu belgedeki yayımlanmış Kuzgun kitap sayısını kullanarak 4 haneli çekmece şifresini kırın:',
        riddleText:
          '1. Siyah Vezir’in SATIR numarası (D5 → ?)\n2. Beyaz Şah’ın SATIR numarası (G1 → ?)\n3. Kırık Siyah At’ın SÜTUN sırası (C3 → A=1, B=2, C=3 → ?)\n4. Yayımlanmış son Kuzgun kitabının numarası (VII → ?)',
        placeholder: '4 haneli şifre...',
        inputMode: 'numeric',
        maxLength: 4,
        acceptedAnswers: ['5137'],
        hints: [
          'D5 karesinde sütun harfi D, satır numarası 5’tir. G1 karesinde satır numarası 1’dir.',
          'C3 karesinde sütun C’dir; alfabede A=1, B=2 olduğuna göre C=3 olur.',
          'Yayımlanmış son kitap "KUZGUN VII" olduğuna göre 4. hane 7’dir. Rakamları sırayla birleştirin.',
        ],
        unlockStamp: 'MÜHÜR KIRILDI · ÇEKMECE AÇILDI',
        unlockTitle: 'İsimsiz Tehdit Notu & Tıbbi Dezenfektan İz Raporu',
        unlockBody:
          'Çekmecenin çift tabanından siyah zarf içinde buruşturulmuş bir tehdit notu çıktı:\n\n"Orhan,\n‘Klinik 14’ bölümünü o taslaktan çıkar. 10 yıl önce gömdüğümüz hastanın dosyasını yeniden açarsan 12 yıllık sırrımızla birlikte sen de yanarsın. Yayınevine tek bir satır gönderme."\n\nKRİMİNAL ÖN NOT: Kâğıt liflerinde özel tıbbi "lavanta-etanol" el dezenfektanı kalıntısı tespit edildi. Bu solüsyon piyasada satılmıyor; yalnızca özel psikiyatri/adli kliniklerde kullanılıyor.',
        unlockKeyDeduction:
          'Katil, Orhan’ın 8. kitabında yer alan "Klinik 14" bölümünden korkan ve tıbbi dezenfektan kullanan eski bir sırdaştır.',
        shareExcerpt:
          'Çekmece şifresi 5137 kırıldı! "Klinik 14" tehdidi ve özel tıbbi lavanta-etanol dezenfektanı izi bulundu.',
      },
      metadata: {
        date: '14 Kasım 2026',
        caseRef: 'PR-KZG-02',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
    {
      id: 'kzg-1-3',
      envelope: 1,
      title: 'Apartman Görevlisi & İlk Şüpheli İfadeleri',
      category: 'interrogation',
      roleAccess: ['profiler', 'field', 'archive'],
      summary:
        'Kapıcı Rıza’nın giriş-çıkış defteri dört ismi aynı gece apartmanda gösteriyor: Selin (20:10-20:55), Emre (21:00-21:25), Dr. Defne (21:30-?) ve alt kat komşusu Kemal.',
      fullReport:
        'T.C. İSTANBUL EMNİYET MÜDÜRLÜĞÜ — TANIK VE İLK SORGU TUTANAĞI\nTanık: Rıza Demir (Apartman Görevlisi, Mısır Apartmanı)\n\n"Cumartesi akşamı giriş kameramız arızalıydı ama zil ve asansör defterini hep tutarım:\n• 20:10 → Yeğeni Selin Hanım geldi, 20:55’te elinde şişkin bir dosya çantasıyla hızlıca çıktı.\n• 21:00 → Satranççı Emre Bey geldi. 21:15 civarı yukarıdan sert tartışma sesi geldi. 21:25’te küfrederek merdivenlerden indi.\n• 21:30 → Dr. Defne Hanım elinde siyah klinik çantasıyla geldi. Bana ‘10 dakikaya inerim’ dedi. Ben 21:40’ta çöp çıkarmak için arka bahçeye indim, döndüğümde Defne Hanım gitmişti. Asansörle tam kaçta indiğini görmedim.\n• 22:15 → Orhan Bey’in dairesinden hafif öksürük sesi duydum ama normal sandım. 22:50’de telefonlarına cevap vermeyince polisi aradık.\n• 4. kattaki sahaf Kemal Bey’in dairesinin ışığı 22:45’te hâlâ yanıyordu."',
      keyDeduction:
        'Dr. Defne Aksoy’un 21:40’ta ayrıldığına dair bağımsız bir görgü tanığı yoktur; apartman görevlisi tam o sırada bahçedeydi.',
      narrationUrl: '/cases/vaka6/kzg-1-3.mp3',
      metadata: {
        date: '15 Kasım 2026',
        caseRef: 'SORGU-KZG-01',
        confidentiality: 'GİZLİ',
      },
    },
    // ZARF 2
    {
      id: 'kzg-2-1',
      envelope: 2,
      title: 'Otopsi & Dermal Toksikoloji Raporu',
      category: 'toxicology',
      roleAccess: ['forensics', 'ballistics', 'profiler'],
      summary:
        'BÜYÜK TERS KÖŞE: Çay fincanı ve viski kadehi tamamen temiz! Orhan zehri ağızdan değil, parmak uçlarıyla dokunduğu Beyaz Şah (G1) taşındaki saf sıvı nikotin alkaloidinden aldı. Etki süresi: 45 dakika.',
      fullReport:
        'ADLİ TIP KURUMU — TOKSİKOLOJİ VE OTOPSİ RAPORU\nMaktul: Orhan Koral (58)\n\n1. İÇECEK ANALİZİ: Masadaki porselen çay fincanında ve kristal kadehte HİÇBİR zehirli maddeye rastlanmamıştır.\n2. ÖLÜM SEBEBİ: Akut solunum felci ve kardiyak arrest. Kan serumunda yüksek oranda saf sıvı nikotin alkaloidi (C10H14N2) tespit edilmiştir.\n3. GİRİŞ YOLU (DERMAL EMİLİM): Maktulün sağ başparmak ve işaret parmağı derisinde yoğun yağlı nikotin kalıntısı bulunmuştur. Aynı bileşen birebir satranç tahtasındaki "Beyaz Şah (G1)" taşının parlak verniğine sürülmüş olarak saptandı.\n4. ZAMANLAMA: Cilt yoluyla emilen bu yüksek konsantrasyonlu dozun ölümcül kardiyak blokaja ulaşması tam 45 DAKİKA sürmektedir.\n• Maktulün kesin ölüm saati: 22:30 (karaciğer sıcaklığı ve saat kadranı doğrulaması).\n• Dolayısıyla maktul, zehirli taşa saat 21:45 civarında dokunmuştur!',
      keyDeduction:
        'Zehir içecekte değil satranç taşındadır! Ölüm 22:30’da olduğuna göre 45 dakikalık etki süresi, ölümcül hamlenin saat 21:45’te yapıldığını gösterir.',
      narrationUrl: '/cases/vaka6/kzg-2-1.mp3',
      metadata: {
        date: '15 Kasım 2026',
        caseRef: 'ATK-KZG-02',
        confidentiality: 'ADLİ TIP RAPORU',
      },
    },
    {
      id: 'kzg-2-2',
      envelope: 2,
      title: 'Şömine Aynasındaki Mühürlü Mektup: "Kuzgun\'un Aynası"',
      category: 'cipher',
      roleAccess: ['cryptology', 'profiler', 'archive'],
      summary:
        'Kırmızı balmumuyla mühürlü mektuptaki 7 dizelik şiirin ilk harfleri bir sırrı ele veriyor. Şifreyi kırarak 2014 tarihli gizli sözleşmeyi açın.',
      fullReport:
        'KRİMİNAL ŞUBE — ŞÖMİNE RAFI DELİL TRANSKRİPTİ\nOlay yerindeki antika gümüş el aynasının yanında bulunan kırmızı mum mühürlü krem zarfın içinden 7 satırlık el yazısı bir mektup çıktı.\n\nAynanın buğulu köşesine ise tırnak ucuyla tek bir cümle kazınmıştı:\n"Adımı kitabın kapağında arayan kör olur; şiirin ilk adımlarına bak."',
      keyDeduction:
        'Mektup dizelerinin ilk harflerini yukarıdan aşağıya okuduğunuzda katilin maktulle olan gizli ilişkisi ortaya çıkar.',
      mediaType: 'image',
      mediaUrl: '/cases/vaka6/ayna-mektubu.jpg',
      mediaCaption: 'Delil Fotoğrafı #2: Antika gümüş el aynası ve kırmızı mühürlü mektup',
      narrationUrl: '/cases/vaka6/kzg-2-2.mp3',
      puzzle: {
        id: 'kuzgun-p2',
        kind: 'word',
        badge: 'ŞİFRE #2 · AKROSTİŞ MEKTUP',
        prompt:
          'Katilin bıraktığı 7 dizelik mektuptaki gizli kelimeyi çözün ve kilitli arşiv dosyasını açın:',
        riddleText:
          'Her satırda benim nefesim, ama kapakta senin adın.\nAynaya bak Orhan, karşındaki yazar kim?\nYıllarca karanlıkta yazdım tüm cinayetlerini,\nArtık sırası geldi son bölümün.\nLafını tutmadın, geçmişimi satmaya kalktın;\nElinin altında duran taşa dokunduğun an bitti oyun.\nTek bir kelime yeter: Ben senin neyindim?',
        placeholder: '7 harfli gizli kelime...',
        inputMode: 'text',
        maxLength: 20,
        acceptedAnswers: ['HAYALET', 'HAYALET YAZAR'],
        hints: [
          'Her dizenin en başındaki büyük harfe odaklanın (yukarıdan aşağıya okuyun).',
          'İlk üç harf: H - A - Y...',
          'Yayıncılıkta başkasının adı altında gizlice kitap yazan kişiye ne denir? (H-A-Y-A-L-E-T)',
        ],
        unlockStamp: 'MÜHÜR KIRILDI · GİZLİ SÖZLEŞME AÇILDI',
        unlockTitle: '2014 Gizli Hayalet Yazarlık Sözleşmesi & İsviçre Telif Hesabı',
        unlockBody:
          'Şifre eşleşti — Gizli Mali Arşiv dosyası açıldı:\n\n• 12 Mart 2014 tarihli noter onaylı gizli sözleşme uyarınca "Kuzgun" serisinin tüm kurgu, diyalog ve katil profilleri gizli bir ortak tarafından yazılmıştır.\n• Yayınevinin her kitap satışından %40 oranında aktardığı telif payı, İsviçre Zürih merkezli "K-14 Vakfı" hesabına yatmıştır.\n• Bu hesabın tek imza yetkilisi: DR. DEFNE AKSOY!\n• Defne’nin geçen hafta Orhan’a gönderdiği silinmiş e-postada şu cümle bulundu: "8. kitapta kendi geçmişimi ifşa etmeye kalkarsan bu oyunu bitiririm."',
        unlockKeyDeduction:
          'Dr. Defne Aksoy basit bir danışman değil; Kuzgun serisinin 12 yıllık gizli hayalet yazarıdır ve %40 telif payının tek sahibidir.',
        shareExcerpt:
          'Akrostiş şifre "HAYALET" çözüldü! 2014 sözleşmesi Dr. Defne Aksoy’un gizli hayalet yazar olduğunu kanıtladı.',
      },
      metadata: {
        date: '15 Kasım 2026',
        caseRef: 'PR-KZG-05',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
    {
      id: 'kzg-2-3',
      envelope: 2,
      title: 'Şömine Külleri, Yayınevi Mesajları & Balkon İzi',
      category: 'document',
      roleAccess: ['field', 'archive', 'ballistics'],
      summary:
        'Şömine küllerinde Emre’nin 2.4M TL’lik borç senedi bulundu. Selin’in rakip yayınevine taslak sızdırdığı doğrulandı. Kemal’in balkon izi ise baca kapandıktan (22:35) SONRA bırakılmış.',
      fullReport:
        'EMNİYET MALİ VE FİZİKİ TAKİP ÖZETİ:\n1. EMRE SARI (Şömine Külleri): Yarı yanmış kâğıdın sağ üst köşesinde "2.400.000 TL" ibaresi ve Emre Sarı’nın imzalı borç senedi numarası tespit edildi. Emre saat 21:25’te İstiklal’deki barda kredi kartıyla ödeme yapmış (fiş ve garson tanığı doğrulandı). 21:45’te apartman dışındaydı.\n2. SELİN KORAL (E-Posta Kaydı): Saat 20:50’de rakip yayınevine 8. kitabın ilk 6 bölümünü göndermiş; ancak saat 21:05’te Cihangir’deki ev Wi-Fi ağına bağlandığı ve 23:00’e kadar ayrılmadığı tespit edildi.\n3. KEMAL ÜSTÜN (Balkon Pervazı): Sağ işaret parmağı izi servis balkonunda bulundu. Ancak parmak izinin altında taze kömür isi tabakası var. Şömine baca damperi 22:35’te otomatik olarak kapandığında is dışarıya çöktüğüne göre Kemal balkona 22:35’ten SONRA — yani ölümden sonra — çıkmıştır!',
      keyDeduction:
        'Üç şüpheli de (Emre, Selin, Kemal) kendi küçük suçlarını işlemiş ama üçü de 21:45 ölümcül hamle penceresinde kütüphanede DEĞİLDİR.',
      narrationUrl: '/cases/vaka6/kzg-2-3.mp3',
      metadata: {
        date: '15 Kasım 2026',
        caseRef: 'SİB-KZG-06',
        confidentiality: 'GİZLİ',
      },
    },
    // ZARF 3
    {
      id: 'kzg-3-1',
      envelope: 3,
      title: 'Kilitli Kapı Sürgüsü Mikroskobik Analizi',
      category: 'document',
      roleAccess: ['ballistics', 'forensics', 'field'],
      summary:
        'Kilitli oda numarası çözüldü! Pirinç sürgü kolunda 4-0 numara tıbbi cerrahi ipek sütür lifi ve mikroskobik balmumu aşınması bulundu. İp, kapı üstündeki havalandırma penceresine kadar uzanıyor.',
      fullReport:
        'KRİMİNALİSTİK VE MİKRO-İZ LABORATUVARI RAPORU:\n1. Pirinç emniyet sürgüsünün silindirik tutma topuzunda çıplak gözle görülmeyen, 0.2 mm derinliğinde sürtünme oluğu tespit edildi.\n2. Oluğu inceleyen mikroskop, koyu boyasız "4-0 cerrahi ipek sütür" (tıbbi dikiş ipliği) lifleri ve düşük erime noktalı mum kalıntısı saptadı.\n3. Kapı üstündeki dar vasistas penceresinin iç pervazında aynı cerrahi ipeğin sürtünme çizgisi mevcuttur.\n4. MEKANİZMA: Katil odadan çıktıktan sonra kapıyı çekmiş, üst camdan ince ipek iplikle içerideki sürgüyü yukarı doğru kaydırıp kilitli oda süsü vermiş, ardından ipliğin tek ucunu çekerek geri almıştır. Bu teknik yalnızca tıbbi sütür ipi ve sabırlı el becerisi gerektirir.',
      keyDeduction:
        'Kilitli oda bir illüzyondur! Katil, içeriden kilitli süsü vermek için 4-0 cerrahi ipek dikiş ipi kullanmıştır.',
      mediaType: 'image',
      mediaUrl: '/cases/vaka6/kilitli-kapi-plani.jpg',
      mediaCaption: 'Kriminal Fotoğraf #3: Pirinç kapı sürgüsü ve mikroskopta tespit edilen ipek dikiş ipi',
      narrationUrl: '/cases/vaka6/kzg-3-1.mp3',
      metadata: {
        date: '16 Kasım 2026',
        caseRef: 'KRM-KZG-07',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
    {
      id: 'kzg-3-2',
      envelope: 3,
      title: 'Zaman Çizelgesi & Katilin Son Meydan Okuması',
      category: 'cipher',
      roleAccess: ['cryptology', 'forensics', 'profiler', 'archive'],
      summary:
        'Asansör yedek sunucusu 4 haneli bir saat kilidiyle koruma altında. Ölüm saatinden dermal nikotinin etki süresini çıkararak ölümcül hamle saatini girin.',
      fullReport:
        'MÜHÜRLÜ DİJİTAL EMANET — ASANSÖR KART SUNUCUSU\n\nSiber İnceleme Birimi, Mısır Apartmanı’nın eski manyetik asansör yedek kaydını ele geçirdi; ancak dosya katilin bıraktığı saat damgasıyla şifrelenmiş durumda.\n\nNOT: Dr. Defne Aksoy saat 21:40’ta ayrıldığını iddia ediyor. Eğer adli tıp verileri doğruysa, katil ölümcül satranç hamlesini tam olarak hangi saatte yaptı?',
      keyDeduction:
        'Adli tıp raporundaki kesin ölüm saatinden (22:30), dermal nikotin alkaloidinin etki süresini (45 dakika) çıkardığınızda asansör logu açılır.',
      narrationUrl: '/cases/vaka6/kzg-3-2.mp3',
      puzzle: {
        id: 'kuzgun-p3',
        kind: 'code',
        badge: 'ŞİFRE #3 · ASANSÖR YEDEK LOGU',
        prompt:
          'Kesin ölüm saatinden (22:30) dermal nikotinin etki süresini (45 dakika) çıkarın ve ölümcül hamlenin yapıldığı 4 haneli saati (SSDD) girin:',
        riddleText:
          'Ölüm Saati: 22:30\nDermal Nikotin Etki Süresi: 45 dakika\nÖlümcül Satranç Hamlesi Saati: ??:??',
        placeholder: 'Örn: 2130',
        inputMode: 'numeric',
        maxLength: 4,
        acceptedAnswers: ['2145', '21:45'],
        hints: [
          '22:30’dan 30 dakika geriye giderseniz 22:00 olur.',
          'Geriye 15 dakika daha giderseniz saat 21:45 olur.',
          'İki nokta olmadan dört rakamı girin.',
        ],
        unlockStamp: 'MÜHÜR KIRILDI · YEDEK SUNUCU AÇILDI',
        unlockTitle: 'Manyetik Asansör Logu & Klinik Çanta İncelemesi',
        unlockBody:
          'ŞİFRE 21:45 KABUL EDİLDİ — Şifreli kayıt açıldı:\n\n• 21:30:12 → 5. Kata Çıkış: Dr. Defne Aksoy (Ziyaretçi Manyetik Anahtarı #D-04)\n• 21:52:08 → 5. Kattan İniş: Dr. Defne Aksoy (#D-04)\n• İDDİA EDİLEN ÇIKIŞ: 21:40 | GERÇEK ÇIKIŞ: 21:52 (+12 DAKİKA YALAN!)\n• Lobi yansıma kaydında Dr. Defne’nin paltosunun cebine nitril eldiven sıkıştırdığı görüldü.\n• Klinik çantasında yapılan aramada açılmış bir paket "4-0 cerrahi ipek sütür" ve boş bir damlalık şişesi ele geçirildi.',
        unlockKeyDeduction:
          'Dr. Defne Aksoy 21:45’te kütüphanedeydi, 21:52’de ayrıldı ve çantasındaki 4-0 cerrahi ipek sütür kapı sürgüsündeki lifle birebir eşleşti!',
        shareExcerpt:
          'Saat şifresi 21:45 kırıldı! Defne Aksoy’un 21:52 çıkış logu ve 4-0 cerrahi ipek sütürü eşleşti.',
      },
      metadata: {
        date: '16 Kasım 2026',
        caseRef: 'SİB-KZG-08',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
    {
      id: 'kzg-3-3',
      envelope: 3,
      title: 'Son Çapraz Sorgu: Dr. Defne Aksoy',
      category: 'interrogation',
      roleAccess: ['profiler', 'archive', 'field'],
      summary:
        'Defne Aksoy her şeyi Emre’nin satranç ustalığına, Selin’in taslak hırsızlığına ve Kemal’in balkon izine yıkmaya çalışıyor; ancak 21:52 çıkış logu ve hayalet yazarlık gerçeği önünde köşeye sıkışıyor.',
      fullReport:
        'T.C. İSTANBUL EMNİYET MÜDÜRLÜĞÜ — SON ÇAPRAZ SORGU ZAPTI\nŞüpheli: Dr. Defne Aksoy (46)\n\n"Satranç taşıyla cinayet mi? Ben satranç bile oynamam, Emre oynar! Şöminede senet yakan Emre, taslağı çalan Selin, balkondan tırmanan Kemal! Neden sadece benim saatime takıldınız?\n...Evet, saat 21:52’ye kadar kaldım, çünkü Orhan’ı ikna etmeye çalışıyordum! 12 yıl boyunca onun gölgesinde tüm kitaplarını ben yazdım. Herkes ‘Orhan Koral ne dâhi’ derken cümlelerin hepsi benimdi. ‘Klinik 14’ü yayımlarsa hem beni hem eski hastamı yok edecekti. Ama ben asla elimi kana bulamam... Eğer bulasaydım, arkanızda tek bir iz bile bırakmazdım."',
      keyDeduction:
        'Dört şüphelinin de ayrı ayrı sırları olsa da hayalet yazarlık motifi, 21:45 zaman penceresi ve 4-0 cerrahi ipek sütür yalnızca tek bir isme işaret eder: Dr. Defne Aksoy.',
      narrationUrl: '/cases/vaka6/kzg-3-3.mp3',
      metadata: {
        date: '16 Kasım 2026',
        caseRef: 'SORGU-KZG-03',
        confidentiality: 'ÇOK GİZLİ',
      },
    },
  ],
  gates: {
    1: {
      envelope: 1,
      title: 'Zarf 1 Doğrulama: Çekmece Şifresi ve Klinik İzi',
      instructions: 'Zarf 1 belgelerini ve satranç şifresini (5137) birlikte değerlendirin.',
      question:
        'Olay yerindeki satranç koordinatları ve kilitli çekmeceden çıkan tehdit notu neyi kanıtlamaktadır?',
      options: [
        {
          id: 'kzg-g1-a',
          text: 'Katil, 8. kitaptaki "Klinik 14" bölümünden çekinen ve tıbbi lavanta-etanol dezenfektanı kullanan eski bir sırdaştır.',
          isCorrect: true,
        },
        {
          id: 'kzg-g1-b',
          text: 'Tehdit notu Kemal Üstün’ün nadir 1928 baskıyı almak için gönderdiği bir açık artırma teklifidir.',
          isCorrect: false,
        },
        {
          id: 'kzg-g1-c',
          text: 'Satranç taşları Emre’nin borcunu ödemediğini bildiren rastgele bir kumar sembolüdür.',
          isCorrect: false,
        },
      ],
      explanation:
        'Şifre 5137 ile açılan çekmecede "Klinik 14" bölümüyle ilgili tehdit notu ve yalnızca kliniklerde kullanılan lavanta-etanol dezenfektanı bulundu.',
      hintByRole: {
        archive: 'Kilitli çekmecenin şifresi için Belge 1’deki D5, G1, C3 koordinatlarını Belge 2’deki kitap sayısıyla (7) birleştirin.',
        forensics: 'Tehdit notundaki koku izine dikkat edin: özel tıbbi lavanta-etanol dezenfektanı.',
      },
    },
    2: {
      envelope: 2,
      title: 'Zarf 2 Doğrulama: Zehirlenme Yolu ve Gizli Kimlik',
      instructions: 'Otopsi raporu ile akrostiş mektubu birleştirin.',
      question:
        'Orhan Koral nasıl öldürülmüştür ve şömine aynasındaki mektup hangi gerçeği ortaya çıkarmıştır?',
      options: [
        {
          id: 'kzg-g2-a',
          text: 'Zehir Beyaz Şah (G1) taşındaki saf sıvı nikotindir (etki süresi 45 dk); "HAYALET" şifresi Dr. Defne’nin gizli hayalet yazar olduğunu kanıtladı.',
          isCorrect: true,
        },
        {
          id: 'kzg-g2-b',
          text: 'Zehir çay fincanına karıştırılmıştır ve mektup Selin’in rakip yayınevine yazdığı veda notudur.',
          isCorrect: false,
        },
        {
          id: 'kzg-g2-c',
          text: 'Orhan kalp krizi geçirmiş, Kemal balkondan girdiği sırada korkutarak ölümüne sebep olmuştur.',
          isCorrect: false,
        },
      ],
      explanation:
        'İçecekler temizdir; ölümcül nikotin G1 karesindeki Beyaz Şah taşından emilmiştir. "HAYALET" akrostişi ise 2014 hayalet yazarlık sözleşmesini açığa çıkarır.',
      hintByRole: {
        forensics: 'Çay fincanı temiz; toksikoloji raporundaki dermal emilim süresini (45 dakika) not edin.',
        cryptology: 'Şiirin dizelerinin ilk harflerini yukarıdan aşağıya okuyarak kelimeyi girin.',
      },
    },
    3: {
      envelope: 3,
      title: 'Zarf 3 Doğrulama: Kilitli Oda Sırrı ve Saat Çelişkisi',
      instructions: 'Kapı sürgüsü raporu ile 21:45 asansör sunucu logunu karşılaştırın.',
      question:
        'İçeriden sürgülü kilitli oda nasıl oluşturuldu ve hangi şüphelinin alibisi kesin olarak çöktü?',
      options: [
        {
          id: 'kzg-g3-a',
          text: 'Üst camdan 4-0 cerrahi ipek sütür ile sürgü dışarıdan çekildi; Dr. Defne 21:40’ta değil 21:52’de ayrıldığı için 21:45 hamle anında içerideydi.',
          isCorrect: true,
        },
        {
          id: 'kzg-g3-b',
          text: 'Emre Sarı 21:25’te çıkarken mıknatıs kullanarak kapıyı dışarıdan kilitledi.',
          isCorrect: false,
        },
        {
          id: 'kzg-g3-c',
          text: 'Kemal Üstün 22:45’te balkondan içeri girip sürgüyü kapattıktan sonra geri atladı.',
          isCorrect: false,
        },
      ],
      explanation:
        'Mikroskobik analiz 4-0 cerrahi ipek sütür liflerini ortaya çıkardı; 21:45 şifresiyle açılan yedek log ise Defne Aksoy’un 21:52 çıkışını doğruladı.',
      hintByRole: {
        ballistics: 'Pirinç sürgü topuzundaki 4-0 cerrahi ipek sütür lifi klinik çantayla birebir örtüşüyor.',
        cryptology: '22:30 ölüm saatinden 45 dakikayı çıkarıp asansör logunun şifresini (2145) kırın.',
      },
    },
  },
  solution: {
    culpritId: 'dr-defne-aksoy',
    culpritName: 'Dr. Defne Aksoy',
    motiveTitle: '12 Yıllık Hayalet Yazarlık Sırrını ve Klinik 14 İhmalini Örtbas Etmek',
    keyEvidenceTitle: 'Kilitli Kapı Sürgüsü Mikroskobik Analizi',
    fullChronology: [
      {
        time: '20:10 - 20:55',
        action: 'Selin Koral 8. kitabın taslağını gizlice kopyalayıp rakip yayınevine gönderir ve ayrılır.',
        proof: 'E-posta logu ve ev Wi-Fi kaydı',
      },
      {
        time: '21:00 - 21:25',
        action: 'Emre Sarı 2.4M TL’lik borç senedini şöminede yakıp tartışır ve İstiklal’deki bara gider.',
        proof: 'Şömine kül analizi ve kredi kartı fişi',
      },
      {
        time: '21:30 - 21:45',
        action: 'Dr. Defne Aksoy çatı katına çıkar; son hamle tartışmasında saf sıvı nikotin sürülmüş Beyaz Şah (G1) taşını Orhan’a oynatır.',
        proof: 'Otopsi dermal nikotin raporu ve G1 taşı izi',
      },
      {
        time: '21:52',
        action: 'Defne çıkarken kapı üst camından 4-0 cerrahi ipek sütür ile sürgüyü çekip kilitli oda kurar ve asansörle iner.',
        proof: 'Kilitli Kapı Sürgüsü Raporu ve Asansör Logu (#D-04)',
      },
      {
        time: '22:30 - 22:45',
        action: 'Orhan 45 dakika sonra nikotin etkisinden ölür; Kemal 22:45’te nadir baskıyı çalmak için balkona gelir ve cesedi görüp kaçar.',
        proof: 'Otopsi saati ve kömür isi altındaki parmak izi',
      },
    ],
    verdictSummary:
      'Kusursuz kilitli oda illüzyonunun ve şifreli oyunların mimarı Dr. Defne Aksoy’dur. 12 yıl boyunca Kuzgun serisini gizlice yazmış, ancak Orhan’ın 8. kitapta "Klinik 14" skandalını ifşa etmeye kalkışmasıyla son bölümünü bizzat kurgulamıştır.',
    confessionAudioTranscript:
      'İtiraf Kaydı: "Okurları 12 yıl boyunca ben uyuttum, şaşırtıcı finalleri hep ben yazdım. Kuzgun’un son hamlesinin de bana ait olması gerekmez miydi? Tek hatam, satranç tahtasının üzerindeki sessizliği fazla hafife almak oldu."',
    confessionLetter: `[ADLİ EMANET — DR. DEFNE AKSOY'UN İTİRAF MEKTUBU]

"Her kitapta katili ben yarattım, polisleri ben yanılttım, alkışları ise Orhan topladı. 12 yıl boyunca sustum; çünkü %40 telif ve anonim kalmak ikimize de yetiyordu.

Ta ki 8. kitapta ‘Klinik 14’ dosyasını kurgu diye yayımlamaya kalkana kadar. On yıllık sırrımı ve mesleğimi bir taslağa feda edecekti. 21:45’te Beyaz Şah’a son kez dokunmasını sağladım. Çıkarken 4-0 cerrahi ipek ipimle sürgüyü kapattım.

Ama dürüst olacağım: Kilitli çekmeceyi, akrostiş mektubu ve 21:45’i bu kadar hızlı çözeceğinizi tahmin etmemiştim. Tebrikler dedektifler... Kuzgun’u mat ettiniz."`,
  },
};
