/**
 * Ateş değerlendirmesi — uygulamadaki TEK ateş eşiği tablosu.
 * Hem Özet'teki değerlendirme kartı hem Bilgi kartları buradan okur; daha önce iki ekran farklı eşik
 * gösteriyordu (Özet 3-6 ayda 38,3 °C, Bilgi kartı 38,0 °C) ve aynı ölçüm bir ekranda "izle", ötekinde
 * "acil" görünebiliyordu.
 *
 * Kaynaklar:
 *  - NICE NG143 "Fever in under 5s" trafik ışığı tablosu: <3 ay ≥38 °C kırmızı; 3-6 ay ≥39 °C amber;
 *    6 aydan büyükte ateşin DERECESİ tek başına ciddi hastalık göstergesi olarak kullanılmamalı.
 *  - NICE NG194 (doğum sonrası bakım) kırmızı bayrak: 38 °C ve üstü ya da 36 °C altı.
 *  - AAP: 3 aydan küçük bebekte 38 °C ve üstü her zaman acil değerlendirme.
 * Eşikler bilerek koruyucu yönde tutuldu: 38 °C üstü hiçbir yaşta "iyi" denmez.
 */
export const FEVER_SOURCE =
  "NICE NG143 (ateşli çocuk trafik ışığı: <3 ay ≥38 °C kırmızı, 3-6 ay ≥39 °C amber, 6 ay+ derece tek başına yeterli değil), " +
  "NICE NG194 kırmızı bayraklar (≥38 °C / <36 °C), AAP: 3 aydan küçükte ≥38 °C acil.";

/**
 * NICE NG143 (1.1.1-1.1.3): 0-5 yaşta rektal ve oral ölçüm rutin kullanılmaz. 4 haftadan küçükte elektronik
 * koltuk altı; 4 hafta - 5 yaş arasında koltuk altı ya da kulaktan kızılötesi. Aşağıdaki eşikler bu yollara göredir.
 */
export const FEVER_C = 38.0;
export const HIGH_FEVER_C = 39.0;
export const HYPOTHERMIA_C = 36.0;

export type FeverStatus = "iyi" | "izle" | "dikkat";

export interface FeverVerdict {
  status: FeverStatus;
  /** Kullanıcıya gösterilecek kısa gerekçe/öneri — teşhis değil, yönlendirme. */
  note: string;
}

/**
 * @param ageMonths bebeğin ay cinsinden yaşı
 * @param maxTempC son 24 saatin en yüksek ölçümü
 * @param minTempC son 24 saatin en düşük ölçümü (hipotermi için)
 */
export function feverVerdict(ageMonths: number, maxTempC: number, minTempC = maxTempC): FeverVerdict {
  // Hipotermi her yaşta acil; yenidoğanda ciddi enfeksiyon ateşsiz de seyredebilir.
  if (minTempC < HYPOTHERMIA_C) {
    return { status: "dikkat", note: `${HYPOTHERMIA_C.toFixed(0)} °C altı: yenidoğanda hipotermi de acildir — hemen hekim/acil.` };
  }
  if (ageMonths < 3) {
    if (maxTempC >= FEVER_C) return { status: "dikkat", note: "3 aydan küçükte ≥ 38,0 °C: hemen hekim/acil (NICE kırmızı bayrak)." };
    if (maxTempC >= 37.5) return { status: "izle", note: "37,5-37,9 °C: tekrar ölç, bebeğin emmesine ve uyanıklığına bak." };
    return { status: "iyi", note: "Eşik 38,0 °C. Ölçüm: 4 haftadan küçükte elektronik koltuk altı, sonrasında koltuk altı ya da kulaktan (NICE)." };
  }
  if (maxTempC >= HIGH_FEVER_C) {
    return ageMonths < 6
      ? { status: "dikkat", note: "≥ 39,0 °C (3-6 ay): aynı gün hekime başvur — NICE'ta en az orta risk." }
      : { status: "dikkat", note: "≥ 39,0 °C: hekime danış. NICE: 6 aydan büyükte derece tek başına ciddiyeti göstermez; emme, uyanıklık, genel durum ve ateşin kaç gündür sürdüğü belirleyicidir." };
  }
  if (maxTempC >= FEVER_C) {
    return {
      status: "dikkat",
      note: ageMonths < 6
        ? "38,0-38,9 °C: hekime danış; ≥ 39,0 °C olursa aynı gün başvur."
        : "38,0-38,9 °C: hekime danış. NICE: 6 aydan büyükte ateşin derecesi tek başına yeterli değil — emme, uyanıklık ve genel durum daha önemli.",
    };
  }
  if (maxTempC >= 37.5) return { status: "izle", note: "37,5-37,9 °C: tekrar ölç, genel duruma bak." };
  return { status: "iyi", note: "Eşik 38,0 °C. Ölçüm: 4 haftadan küçükte elektronik koltuk altı, sonrasında koltuk altı ya da kulaktan (NICE)." };
}
