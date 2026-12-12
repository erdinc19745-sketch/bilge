/**
 * İki tartı arası kilo artışının değerlendirilmesi.
 *
 * Eskiden sabit hedefler vardı (yaşa göre 20/15/8/5 g/gün) ve hedefin %70 altı "dikkat" sayılıyordu.
 * WHO'nun 1 aylık kilo artış standardıyla karşılaştırınca bu eşiklerin sağlıklı bebeklerin önemli bir
 * bölümünü (5-6 ayda yaklaşık P35'e kadar olanları) "hekime söyle" diye işaretlediği görüldü — yani
 * uygulama yanlış alarm üretiyordu. Artık:
 *  - "dikkat" yalnız açık kanıtlı iki durumda: kilo KAYBI, ya da WHO persentili P3 altı (z < -2; çağıran bakar).
 *  - artış beklenenin altında ama pozitifse "izle" denir ve karşılaştırma bilgi olarak gösterilir.
 *  - iki tartı arası 14 günden kısaysa hız hesaplanmaz ("izle"): kısa aralıkta tartı gürültüsü hızı bozar.
 *
 * Beklenen değerler WHO Child Growth Standards "weight velocity" (1 aylık artış) ortancasından, kız bebek
 * tablosundan alınmıştır; erkek bebekte ortanca bir miktar yüksektir. Bu sayılar YALNIZ bilgi olarak
 * gösterilir, durum (iyi/izle/dikkat) üretmek için tek başına kullanılmaz.
 * Kaynak: https://www.who.int/tools/child-growth-standards/standards/weight-velocity
 */
export const MIN_INTERVAL_DAYS = 14;

/** WHO 1 aylık artış ortancası (kız), g/gün — yaş bandına göre yaklaşık değer */
export function medianGainPerDay(ageMonths: number): number {
  if (ageMonths < 3) return 24;
  if (ageMonths < 4) return 19;
  if (ageMonths < 5) return 16;
  if (ageMonths < 6) return 13;
  if (ageMonths < 7) return 11;
  if (ageMonths < 9) return 9;
  return 8;
}

export interface GainVerdict { status: "iyi" | "izle" | "dikkat"; note: string }

/**
 * @param perDay ölçülen artış (g/gün, negatif olabilir)
 * @param days iki tartı arasındaki gün sayısı
 * @param ageMonths son tartıdaki yaş (ay)
 */
export function gainVerdict(perDay: number, days: number, ageMonths: number): GainVerdict {
  const median = medianGainPerDay(ageMonths);
  if (days < MIN_INTERVAL_DAYS) {
    return { status: "izle", note: `iki tartı arası ${days} gün; artış hızı için en az ${MIN_INTERVAL_DAYS} gün ara gerekir (kısa aralıkta tartı farkı yanıltır)` };
  }
  if (perDay < 0) {
    return { status: "dikkat", note: "iki tartı arasında kilo kaybı var — hekime söyle (aynı tartı, çıplak, aynı saat önemli)" };
  }
  if (perDay >= median) {
    return { status: "iyi", note: `bu yaşta WHO ortancası ~${median} g/gün` };
  }
  // Ortancanın altı tek başına sorun değil: bebeklerin yarısı zaten ortancanın altındadır.
  return { status: "izle", note: `WHO ortancasının (~${median} g/gün) altında; tek başına sorun demek değil, sonraki tartıda tekrar bak` };
}
