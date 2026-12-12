# Sağlık kaynakları kütüğü

Uygulamanın ekranda gösterdiği her sayısal eşik ve tıbbi yönlendirme burada kayıtlı: hangi kurala hangi kaynak
dayanak, en son ne zaman doğrulandı, ne sıklıkla yeniden bakılmalı.

**Kural:** eşik icat edilmez. Kaynağı olmayan bir sayı ya ekrandan kaldırılır ya da "genel öneri, kaynak yok"
diye etiketlenir. Kaynak değiştiyse önce bu dosya, sonra kod güncellenir.

**Doğrulama yöntemi:** mümkünse `kaynaklar/` içindeki resmî belgeden (PDF/metin) satır göstererek. PDF metni
bozuksa sayfayı görüntüye çevirip gözle oku:
```
python -c "import fitz; d=fitz.open('sb-asi-karti-2026.pdf'); [p.get_pixmap(dpi=200).save(f'sayfa-{i}.png') for i,p in enumerate(d)]"
```

---

## Kontrol takvimi

| Ne zaman | Ne yapılacak |
|---|---|
| **Her yıl 1 Eylül'den sonra** | Bakanlık aşı takvimi (asi.saglik.gov.tr) — kart yenilenmiş mi? Yenilendiyse PDF'i indir, `schedule.ts` ile satır satır karşılaştır, `schedule.test.ts` beklentilerini güncelle. |
| **Yılda bir** | AAP HealthyChildren sayfaları (beslenme, bez, kaka, güvenli uyku, ateş), NICE NG143/NG194 güncellemeleri. |
| **İki yılda bir** | WHO büyüme standartları ve ek gıda rehberi, CDC süt saklama, NSF/AASM uyku süreleri. |
| **Duyulduğunda** | TİTCK tıbbi yazılım sınıflandırması, KVKK kararları (ürünleşme gündeme gelirse). |

---

## Kütük

| Kural | Kod | Kaynak | Son doğrulama | Durum |
|---|---|---|---|---|
| Aşı takvimi (10 aşı, tüm dozlar) | `calendar/schedule.ts` | SB Ulusal Çocukluk Dönemi Aşılama Takvimi 2026 (kart dipnotu: "1 Eylül 2026 itibarıyla güncellenmiştir") — `sb-asi-karti-2026.pdf` | **12 Ara 2026**: PDF 200 dpi görüntüye çevrilip gözle okundu, 10 satırın hepsi kodla karşılaştırıldı | ✅ birebir uyumlu |
| Hepatit B 2-3. doz | — | Aynı kart: ayrı satır yok; 2. ve 3. dozlar **DaBT-İPA-Hib-HepB (altılı karma)** içinde (2., 4., 6. ay) | 12 Ara 2026 | ✅ kodda doğru (ayrı doz eklenmemeli) |
| Rotavirüs | — | Aynı kart: ulusal takvimde **yok** | 12 Ara 2026 | ✅ kodda yok, doğru |
| Aile hekimi izlemleri (15. gün, 41. gün, aylık) | `calendar/schedule.ts` | SB Bebek-Çocuk-Ergen İzlem Protokolleri 2018 — `bakanlik-bebek-cocuk-izlem-protokolu-2018.txt` | 15 Eyl 2026 | ✅ |
| K vitamini (doğumda 1 mg İM) | `calendar/schedule.ts` | Aynı protokol, sat. 13 ("1 mg. İ.M. K vitamini uygulayın") | **12 Ara 2026** | ✅ eklendi |
| Demir profilaksisi (4. ay; prematürede 2. ay) | `calendar/schedule.ts` | Aynı protokol, sat. 197 (prematüre) ve 278 ("anemisi yoksa 4. aydan itibaren") | **12 Ara 2026** | ✅ düzeltildi |
| Topuk kanı (3-5. gün) | `calendar/schedule.ts` | Aynı protokol, sat. 2691-2700 | 12 Ara 2026 | ✅ kapsam açık uçlu yazıldı (program genişleyebiliyor) |
| D vitamini 400 IU, **ilk günlerden** | `calendar/schedule.ts`, `stats/Assessment.tsx` | SB D Vitamini Uygulama Rehberi ("2-3 hafta beklemeye gerek yoktur"); izlem protokolü sat. 126 (2. izlemde anneye verilir) | **12 Ara 2026** | ✅ düzeltildi (eskiden 15. gündü) |
| Sarılık: gözle değerlendirme güvenilir değil | `jaundice/JaundiceCard.tsx`, `stats/Assessment.tsx` | TND Yenidoğan Sarılığı Rehberi, madde 4 (sat. 850-852) ve sat. 659-661 | **12 Ara 2026** | ✅ düzeltildi (eskiden "günlük izle" diyordu) |
| Sarılık kontrol saatleri 72/96/120, uzamış 14 gün | `jaundice/*` | TND rehberi B2g/B2h | 15 Eyl 2026 | ✅ |
| Ateş eşikleri (<3 ay ≥38; 3-6 ay ≥39; 6 ay+ derece tek başına yetmez) | `stats/fever.ts` | NICE NG143 trafik ışığı tablosu + NG194 (≥38 / <36) + AAP | **12 Ara 2026** | ✅ tek tabloya indirildi |
| Ateş ölçüm yolu (4 haftadan küçükte elektronik koltuk altı) | `stats/fever.ts` | NICE NG143 1.1.1-1.1.3 | **12 Ara 2026** | ✅ düzeltildi (eskiden rektal diyordu) |
| Kilo artışı (dikkat yalnız kayıp ya da P3 altı) | `stats/weightGain.ts` | WHO Child Growth Standards — weight velocity (1 aylık artış), kız tablosu ortancaları | **12 Ara 2026** | ✅ yeniden kalibre edildi (eski sabit hedefler P35'i "dikkat" yapıyordu) |
| Doğum kilosu kaybı %7-10, 10-14. günde dönüş | `stats/weightAssessment.ts` | AAP / WHO | 20 Eyl 2026 (Codex) | ✅ testli |
| Beslenme: yenidoğan 8-12 / ≥8 | `stats/Assessment.tsx` | SB izlem protokolü (≥8 emme) + AAP (8-12) | 12 Ara 2026 | ✅ yalnız <3 ay için kullanılıyor |
| Beslenme 3-6 ay | — | **Yayımlanmış sayı yok.** AAP 6. ayda 4-5 biberon öğününden söz ediyor | **12 Ara 2026** | ✅ eşik kaldırıldı, sayı bilgi olarak gösteriliyor |
| Islak bez (gün sayısı → ≥6) | `stats/Assessment.tsx` | AAP (4-5. günde ≥6) + SB (1 günden büyükte ≥6) | 12 Ara 2026 | ✅ |
| Kaka (ilk haftalar 3-4/gün; 4-6 haftadan sonra seyrek olabilir) | `stats/Assessment.tsx` | AAP Babys First Days / Pooping By the Numbers | **12 Ara 2026** | ✅ metin düzeltildi |
| Soluk/kil rengi kaka → aynı gün hekim | `stool/*`, `stats/Assessment.tsx` | TND + biliyer atrezi taraması | 14 Eyl 2026 | ✅ |
| Uyku süreleri (0-3 ay 14-17; 4-11 ay 12-15/12-16) | `stats/Assessment.tsx`, `sleep/sleepWindow.ts` | NSF 2015 + AASM 2016 | **12 Ara 2026** | ✅ iki ekran hizalandı |
| Uyanıklık penceresi dakikaları | `sleep/sleepWindow.ts` | **Hakemli/kurumsal kaynak yok** — yaygın ebeveyn kaynakları | **12 Ara 2026** | ⚠️ "tahmin" olarak etiketli; ticari atıf kaldırıldı |
| Güvenli uyku (10 kural + araç koltuğu) | `info/InfoCards.tsx` | AAP Safe Sleep 2022; araç koltuğu AAP/NHTSA (ikincil kaynaklarla doğrulandı) | **12 Ara 2026** | ✅ araç koltuğu eklendi |
| Acil / kırmızı bayraklar | `info/InfoCards.tsx` | NICE NG194 öneri 1.4.9 | 14 Eyl 2026 | ✅ |
| Anne sütü saklama (dolap 4 gün, dondurucu 6/12 ay) | `milk/milk.ts` | CDC Breast Milk Storage | 12 Ara 2026 | ✅ (ABM'nin 4-8 gün esnekliği bilerek yazılmadı) |
| Ek gıda (6. ay, emzirmeye devam) | `solids/*` | WHO 2023 Complementary Feeding; "4. aydan önce başlanmaz", alerjen erken tanıtımı ve meyve suyu yasağı ESPGHAN/AAP | **12 Ara 2026** | ✅ her madde kendi kurumuyla etiketlendi |
| EPDS kesme 13 | `mother/epds.ts` | Türkçe geçerlik (Aydın 2004, en iyi kesme 12,5 → ≥13) | **12 Ara 2026** | ✅ 10-12 aralığının yayımlanmış eşik olmadığı ekranda yazıyor; kaynaksız yaygınlık sayısı kaldırıldı |
| Gelişim basamakları | `milestones/milestones.ts` | CDC 2022 + SB GİDR | 14 Eyl 2026 | ✅ |
| D vitamini "7 günde <5 gün" sayımı | `stats/Assessment.tsx` | **Kaynak yok** | 12 Ara 2026 | ⚠️ "genel öneri" diye etiketli |
| Ateş 37,5-37,9 "izle" | `stats/fever.ts` | **Kaynak yok** (koruyucu) | 12 Ara 2026 | ⚠️ etiketli |

---

## Açık işler

- **2027 aşı takvimi**: 12 Ara 2026 itibarıyla duyuru yok. 1 Eylül 2027'den sonra kontrol et.
- **EPDS madde 10**: "asla" dışında bir cevabın tek başına yüksek riske çekilmesi klinik pratikte yaygın, ama
  bunu söyleyen bir rehber metni henüz bulunamadı. Yönlendirme metni (birine söyle, 112) zararsız olduğu için
  duruyor; kaynak bulunursa kütüğe işlenecek.
