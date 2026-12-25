# AGENTS.md — Masadaki Dava

Bu dosya tüm AI araçları (Antigravity, Aider vb.) için tek kaynak kural setidir.

## Proje & Yığın
- **Ürün:** Masadaki Dava (fiziksel belge odaklı dedektiflik web oyunu / PWA).
- **Teknoloji:** React 19, Vite 8, Tailwind CSS 4, TypeScript, Firebase (Firestore, Auth, Storage).

## Doğrulama Komutları
- Tip kontrolü: `npm run lint` (`tsc --noEmit`)
- Birim testleri: `npm test` (`tsx --test src/utils/*.test.ts`)
- Üretim derlemesi: `npm run build` (`vite build`)

## Dizin Yapısı
- `src/components/` — Ekranlar ve modallar (`LobbyView`, `PlayerInboxView`, `AccusationPhase` vb.)
- `src/data/` — Vaka senaryoları ve içerik verileri (`cases.ts`, `kandilliCase.ts`, `sampleCase.ts`)
- `src/services/` — Firebase, indirme ve monetizasyon servisleri
- `src/utils/` — Oyun kuralları, oturum/ilerleme yardımcıları ve birim testleri (`*.test.ts`)
- `.agent/skills/masadaki-dava-design/SKILL.md` — UI/UX tasarım sistemi ve ekran kuralları

## Değişmez Kurallar
1. **İş mantığını koru:** `src/utils/gameRules.ts`, rol filtrelemeleri, Firebase bağlantıları ve `soundManager` çağrılarını istemeden değiştirme.
2. **Tasarım sistemi:** UI/UX değişikliklerinde `.agent/skills/masadaki-dava-design/SKILL.md` kurallarına uy (kağıt/mürekkep paleti, tek odak, alt çubuk navigasyon).
3. **Kapsam disiplini:** Yalnızca istenen ekran veya dosyaya odaklan. Büyük dosyalarda (`CaseWizardEditor.tsx`, `AdminDashboardModal.tsx`, `PlayerInboxView.tsx`, `cases.ts`, `firebase.ts`) kapsam dışı refaktör yapma.
4. **Önce token, sonra ekran:** Görsel değişiklikleri ekran ekran uygula (Lobi → Brifing → Belge İnceleme → Suçlama).
5. **Doğrulama:** Her değişiklikten sonra `npm run lint`, ilgili testler (`npm test`) ve gerekiyorsa `npm run build` çalıştır.
6. **Lean dokümantasyon:** Yeni `.md` dosyası açma; bu dosyayı **< 100 satır** tut. Yeni kalıcı kural eklerken eskiyi sil veya birleştir; tamamlanan planları repoda bırakma.
7. **Yerel medya önceliği:** Görsel üretimlerinde her zaman önce yerel RTX 3090 aracını (`C:\Work\AI-Tools\qwen-image` veya Pinokio `pterm`), ses/anlatım üretimlerinde ise kurulu yerel Türkçe TTS modelini (`C:\Work\AI-Tools\drama-3-tr` + `ffmpeg`) kullan; bulut araçlarına yalnızca yerel araç çalışmazsa veya kullanıcı isterse geç.

## Aider Notu
- Yerel yapılandırma `.aider.conf.yml` içindedir (`auto-commits: false`).
- Değişiklikler commit edilmeden önce test ve derleme kontrolünden geçmelidir.
