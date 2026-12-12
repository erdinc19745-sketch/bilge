# GÖREV: BILGE — iki ajanlı geliştirme

Klasör: `app/` (PC-A: `C:\Users\erdinckoseoglu\Desktop\yazilimdosyalari\BILGE`, PC-B: `C:\Users\erdin\projeler\bilge`)
Doğrulama: `cd app && npm test`   ← yeşilse iş doğru. Tip: `npx tsc -b --noEmit`. Build: `npm run build`.

## Hedef
Codex (PC-B) ve Claude (PC-A) aynı repoda paralel çalışır: biri yazarken diğeri test/review yapar.
Canlı sürüm iPhone'da gerçek kullanımda — **kırmayan, küçük, doğrulanmış adımlar.**

## Tamamlananlar
- [x] Kayıt yolları eşitlendi: URL kısayolu da "memede uyudu" kuralını uyguluyor ve D vitamini çift dozunu reddediyor (d944663)
- [x] "Verilerin nerede?" bölümü (Ayarlar): verinin nerede durduğu, EPDS'in telefondan çıkmadığı, dikte sesinin Apple'a gittiği, bildirimde ne taşındığı, silme yolu (387b470)
- [x] Ek gıda ve EPDS atıfları düzeltildi: her madde kendi kurumuyla (WHO / ESPGHAN / AAP); kaynaksız yaygınlık sayısı ve "10-12 sınır" iddiası kaldırıldı (d986615)
- [x] Aşı kartı doğrulandı (PDF 200 dpi görüntüye çevrilip gözle okundu): 10 aşı satırı kodla birebir eşleşiyor; Hep-B 2-3. doz altılı karma içinde, rotavirüs ulusal takvimde yok. Kaynak kütüğü kuruldu: kaynaklar/KAYNAK-KUTUGU.md (hangi kural -> hangi belge -> son doğrulama -> kontrol sıklığı) (d2ba59e, claude, 12 Ara 2026)
- [x] Sağlık denetimi düzeltmeleri + eklemeler: sarılıkta bilirubin yönlendirmesi, D vitamini 1. gün, ateş ölçüm yolu, kilo kalibrasyonu (WHO velocity), K vitamini, demir/prematüre notu, araç koltuğu, aşı-ateş notu (0da63c6, 9e83b37)
- [x] Hesap ve tüm verileri silme (mağaza şartı) — DataReset içinde, 3 onay + yedek uyarısı (claude, 12 Ara 2026)
- [x] Sadeleştirme 2-4 + kritik düzeltmeler (claude, 12 Ara 2026): senkron inmeden bebek formu kilitlendi (ikinci defter hatası); Durdur/Ertele bekleyen push salvosunu iptal ediyor, ön planda bildirim sessiz, salvo tek etiket; /api/takvim imzalı anahtar ister (+/api/takvim-anahtar); gider defteri + "bu gece nöbetçi" + Anlaşılmayanlar listesi kaldırıldı; Ayarlar "Gelişmiş" altında toplandı; sesli kayıt düğmelerle aynı kuralları uyguluyor; gece ekranına Çiş+Kaka. Commit 2f6ed50, d97268f, f9cf5b1, cfed7c6, 650532e. 127 test.
- [x] Sadeleştirme 1 — ekran sayısı: Kayıt bölmeleri Hızlı/**Sağlık**/Aile (ateş, belirti, ilaç, ölçüm, sarılık, gelişim, aktivite tek yerde); Özet sekmesi [Bugün][Hafta][Rapor] oldu, "Gece özeti" Hızlı'dan ve Aile'den kalkıp Bugün'e taşındı (claude, 12 Ara 2026).
- [x] Üç hata: ateş eşiği iki ekranda farklıydı → fever.ts tek tablo (d7e4aa3); oturum çerezi regex (7683504); bayat auto-wake bayrağı (eea6488) — 126 test (claude, 12 Ara 2026).
- [x] Ürün adı **Bilge → Dadı**: görünen ad tek sabitte (src/lib/brand.ts APP_NAME), index.html + manifest ("Dadı — Bebek Takibi" / short_name "Dadı"); iç kimlikler (Dexie "bilge", localStorage bilge.*) bilerek değişmedi (commit ed63693 + bu commit, claude, 12 Ara 2026).
- [x] Aday 6: İsteğe bağlı birthTime, Ayarlar alanı ve sarılık saat hesabı eklendi; saat yoksa ±12 sa notu, 9 regresyon testi; Dexie v9 korundu (commit `7b96d79`, codex, 20 Eyl 2026).
- [x] Aday 1: Mevcut prn alanıyla PRN aralığı %100, kür %85; kart metni ve 9 doz aralığı regresyon testi (commit `5184758`, codex, 20 Eyl 2026).
- [x] Aday 7: Kilo kaybı dal önceliği ve 14 gün sonrası doğum kilosuna dönüş uyarısı düzeltildi; saf fonksiyon ve 14 regresyon testi (commit `424b58d`, codex, 20 Eyl 2026).
- [x] Aday 3: Abonelik açılınca msgId boş yerel hatırlatma sunucuda zamanlanıyor; saf karar fonksiyonu için 8 test (geçiş, yeniden deneme ve ±60 saniye sınırı), api/ değişmedi (commit `50bc40d`, codex, 20 Eyl 2026).
- [x] Aday 5: Kür sayacı ilgili medId için sınırsız ilaç geçmişinden hesaplanıyor; kart ve bitirme onayı ortak sayıyı kullanıyor. Mevcut saf dosesGiven için 4 test; 250 başka olay, farklı kür ve geri alma dahil (commit `60f3e46`, codex, 20 Eyl 2026).
- [x] Aday 10: Dört modül ortak ageDays/ageMonths yardımcısını kullanıyor; tam gün hesabı, 30.4375 böleni ve NaN davranışı korundu, 9 sınır testi (commit `e482bfe`, codex, 20 Eyl 2026).
- [x] Aday 8: Takvim değiştirilmeden 36 kaydın açık tarihleri, benzersiz anahtarlar, izlem ve ay sonu/artık yıl sınırları 8 regresyon testiyle sabitlendi (commit `30f3429`, codex, 20 Eyl 2026).
- [x] Aday 9: Select-String taraması yalnız tanımları buldu; `minutesSince`, `inviteMember` ve gereksiz `differenceInMinutes` importu kaldırıldı; son taramada eşleşme yok (commit `cbc0302`, codex, 20 Eyl 2026).
- [x] Aday 4: Haftalık özet saf fonksiyona taşındı; bitmiş/devam eden gece uykusu gün aralığıyla kesiştiriliyor, 4 regresyon testi (commit `1ee5b08`, codex, 20 Eyl 2026).
- [x] Aday 2: Rapor ekranı ve paylaşımında ortak persentil yardımcısı; veri aralığı dışında “hesaplanamadı”, 3 regresyon testi (commit `d2775af`, codex, 20 Eyl 2026).
- [x] Repo iki PC'ye açıldı, kural/görev dosyaları eklendi (commit `e4ff50b`, claude, 19 Eyl 2026)

## Sıradaki adım
- [ ] **YILLIK (1 Eylül sonrası):** Bakanlık aşı takvimini kontrol et (asi.saglik.gov.tr); yöntem ve kütük: kaynaklar/KAYNAK-KUTUGU.md
- [ ] KULLANICI: Vercel deploy + GitHub push (aşağıdaki her şey yayına çıksın), sonra iPhone'larda yeni ad için simgeyi yenile ve takvim aboneliğini yeniden kur
- [ ] Mağaza öncesi: gizlilik politikası + KVKK aydınlatma metni (AVUKAT yazacak). Uygulama içindeki "Verilerin nerede?" bölümü veri akışını anlatıyor, avukata girdi olarak verilebilir
- [ ] kullanıcı: Vercel deploy + GitHub push (ad değişikliği canlıya çıksın)
- [ ] kullanıcı: iPhone ana ekran simgesini yenile — ÖNCE Ayarlar→Yedek al, sonra eski simgeyi sil, siteyi tekrar Ana Ekrana Ekle, aile kodunu gir (iOS simgeyi silince site verisini de silebilir; bulut yeniden iner)
- [ ] mağaza: Play "medical" sınıfı netleştirilecek (kurumsal hesap + D-U-N-S gerekir mi) — araştırma md §24
- [ ] kullanıcı test eder (iPhone): ilaç PRN uyarısı, sarılık saati, kilo değerlendirmesi

## Adaylar
(kalan yok)

## Yarım kaldı / dikkat
- Son doğrulama (7, 1, 6; 2026-09-20): başlangıç 81 test; madde commitleri öncesi 95, 104, 113 test geçti. Son npm test satırı: `Duration  2.23s (import 89%, transform 9%, tests 1%, worker 1%)`; `npx tsc -b --noEmit`: çıktı yok, çıkış kodu 0. Kullanıcının belirttiği kararlar uygulandı; AAP_WEIGHT ve TND kontrol eşikleri korunuyor. iPhone testi bekleniyor.
- Doğrulama (8, 10, 5, 3; 2026-09-20): başlangıç 5 dosya, 52 test; son dolu satır `Duration  2.09s (import 91%, transform 7%, tests 1%)`. Dört madde commit'i öncesi sırasıyla 60, 69, 73, 81 test geçti; tüm `npx tsc -b --noEmit` kontrolleri çıktısız, çıkış kodu 0. Son doğrulama aşağıda. Takvim ve sağlık eşikleri değiştirilmedi.
- Uygulama notu: QuickLog'un son 200 genel olayı artık kür sayacının veri kaynağı değil; MedsBlock mevcut type indeksinden ilgili medId geçmişini ayrı sorgular. Mevcut saf dosesGiven tekrar kullanılmaktadır; şema değişmedi, fake-indexeddb gerekmedi.
- Eşitleme: başlangıç `git pull --rebase 2pc main` ağ zaman aşımıyla başarısız oldu; yerel temiz ağaçtan devam edildi. Deploy, npm install ve GitHub push yapılmadı.
- Ek ölü kod notu (değiştirilmedi): `app/src/features/stats/summarize.ts` içindeki `Day.bottleMl` hesaplanıyor ancak Weekly tarafından okunmuyor; Select-String taramasında haftalık özet için yalnız tanım ve atama bulundu. Report içindeki ayrı `Stats.bottleMl` kullanılıyor.
- Doğrulama (2026-09-20): başlangıç `npm test` → 3 dosya, 45 test; son dolu satır `Duration  2.40s (import 89%, transform 9%, tests 1%, worker 1%)`. Bitiş → 5 dosya, 52 test; son dolu satır `Duration  2.27s (import 91%, transform 7%, tests 1%, worker 1%)`. Başlangıç ve bitiş `npx tsc -b --noEmit` → çıktı yok, çıkış kodu 0. Sağlık eşikleri değiştirilmedi.
- PC-B'de bulut yok (`dexie-cloud.json` yalnız PC-A'da) → orada uygulama yerel modda; test/tsc/build için yeterli.

## Son güncelleyen
Son güncelleyen: claude, 2026-12-12
