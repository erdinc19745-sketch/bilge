import { ageDays as getAgeDays, ageMonths as getAgeMonths } from "../../lib/age";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { differenceInDays, startOfDay, subDays } from "date-fns";
import { db } from "../../db/db";
import type { Baby, BabyEvent } from "../../db/types";
import { Chip, type IconName } from "../../lib/icons";
import { fmtDuration } from "../../lib/time";
import { percentile, zScore } from "../growth/percentile";
import { weightAssessment } from "./weightAssessment";
import { FEVER_SOURCE, feverVerdict } from "./fever";
import { gainVerdict, MIN_INTERVAL_DAYS } from "./weightGain";

/**
 * "Her şey yolunda mı?" — son 24 saat / 7 gün ve tartılar, yaşa göre yayımlanmış eşiklerle karşılaştırılır.
 *
 * Durumlar: iyi · izle (yumuşak sinyal / kayıt eksik olabilir) · dikkat (güçlü kanıtlı eşik) · veri yok.
 * "dikkat" yalnızca AAP / WHO / Sağlık Bakanlığı'nın açık eşiklerinde verilir; kalan her şey "izle".
 * Bu bir tarama yardımcısıdır; teşhis koymaz, hekimin yerine geçmez. Kaynaklar aşağıda (SOURCES).
 */
type Status = "iyi" | "izle" | "dikkat" | "veri-yok";
interface Row { icon: IconName; tone: "uyku" | "emzirme" | "bez" | "biberon" | "accent" | "danger" | "muted"; title: string; value: string; status: Status; note?: string; src: string }

/**
 * Kaynakların en son ne zaman asıl belgeyle karşılaştırıldığı. Takip kütüğü: kaynaklar/KAYNAK-KUTUGU.md
 * (hangi kural hangi belgeye dayanıyor, ne sıklıkla kontrol edilmeli).
 */
export const SOURCES_CHECKED = "12 Aralık 2026";

const SOURCES: Record<string, string> = {
  SB: "T.C. Sağlık Bakanlığı, Bebek-Çocuk-Ergen İzlem Protokolleri (2018): 24 saatte ≥8 emme; 1 günden büyük bebek günde ≥6 idrar.",
  AAP_FEED: "AAP HealthyChildren.org — How Often and How Much Should Your Baby Eat: yenidoğan günde 8-12 kez.",
  AAP_DIAPER: "AAP HealthyChildren.org — Baby's First Days: Bowel Movements & Urination: 1. gün 1-2 ıslak bez, 5-7. günden sonra ≥6; ilk günlerde günde 3-4 kaka.",
  AAP_WEIGHT: "AAP / WHO: doğumdan sonra %7-10'a kadar kayıp normal, 10-14. günde doğum kilosuna dönüş. Sonraki artış WHO kilo artış standardına göre değerlendirilir: ortanca ilk 3 ayda ~24 g/gün, 5-6. ayda ~13, 8-9. ayda ~9 (kız); ortancanın altında olmak tek başına sorun değildir.",
  WHO: "WHO Child Growth Standards (2006): persentil ve z-skor.",
  NSF: "National Sleep Foundation (2015): 0-3 ay 14-17 sa, 4-11 ay 12-15 sa (uygun aralık; 11-19 / 10-18 kabul edilebilir).",
  AAP_FEVER: FEVER_SOURCE,
  SB_DVIT: "T.C. Sağlık Bakanlığı D Vitamini Uygulama Rehberi: yaşamın ilk günlerinden başlayarak 1 yaşına kadar her gün 400 IU (3 damla); başlamak için haftalar beklenmez. 1 yaşından sonra 600 IU. (İzlem protokolünde D vitamini 2. izlemde, ilk 48 saatte anneye verilir.)",
  TND: "Türk Neonatoloji Derneği, Yenidoğan Sarılıklarında Yaklaşım, İzlem ve Tedavi Rehberi: taburculuk yaşına göre 72/96/120. saat kontrol; term >2 hafta uzamış sarılık; açık kaka + koyu idrar → kolestaz.",
  TAIWAN: "Kaka rengi kartı (Tayvan Ulusal Tarama, Japonya): soluk/kil rengi → biliyer atrezi şüphesi, 60 gün içinde tanı kritik.",
};

const STYLE: Record<Status, { bg: string; label: string }> = {
  iyi: { bg: "color-mix(in srgb, var(--c-bez) 14%, transparent)", label: "iyi" },
  izle: { bg: "color-mix(in srgb, #e2b93b 18%, transparent)", label: "izle" },
  dikkat: { bg: "color-mix(in srgb, #e8703f 18%, transparent)", label: "dikkat" },
  "veri-yok": { bg: "var(--line)", label: "veri yok" },
};

export default function Assessment({ baby }: { baby: Baby }) {
  const now = Date.now();
  const from7 = startOfDay(subDays(now, 7)).getTime();
  const events = useLiveQuery(() => db.events.where("start").aboveOrEqual(from7).toArray(), [from7]) ?? [];
  const measurements = useLiveQuery(() => db.measurements.orderBy("at").toArray(), []) ?? [];
  const [showSrc, setShowSrc] = useState(false);
  const ageDays = getAgeDays(baby.birthDate, now);
  const ageMonths = getAgeMonths(baby.birthDate, now);
  const last24 = (e: BabyEvent) => e.start >= now - 86_400_000;
  const has = (t: BabyEvent["type"] | BabyEvent["type"][]) => events.some((e) => (Array.isArray(t) ? t.includes(e.type) : e.type === t));
  const rows: Row[] = [];

  /* 1) Beslenme sıklığı (24 sa) */
  const feeds24 = events.filter((e) => (e.type === "emzirme" || e.type === "biberon") && last24(e)).length;
  if (ageMonths < 3) {
    // Yayımlanmış sayı yalnız ilk aylar için var: SB "24 saatte ≥8 emme", AAP "yenidoğan 8-12".
    rows.push({
      icon: "baby", tone: "emzirme", title: "Beslenme (24 sa)", value: `${feeds24} kez`, src: "SB, AAP_FEED",
      status: !has(["emzirme", "biberon"]) ? "veri-yok" : feeds24 >= 8 ? "iyi" : feeds24 >= 6 ? "izle" : "dikkat",
      note: "beklenen 8-12; 6-7 ise izle, ≤5 ise hekime söyle (uykucu bebek 3 saatte bir uyandırılır)",
    });
  } else if (ageMonths < 6) {
    // 3-6 ay için kaynaklarda sayı yok; AAP 6. ayda biberonla beslenen bebek için 4-5 öğünden söz ediyor.
    // Uydurma eşikle "dikkat" vermek yerine sayıyı bilgi olarak gösteriyoruz: bu yaşta ıslak bez ve kilo belirleyici.
    rows.push({
      icon: "baby", tone: "emzirme", title: "Beslenme (24 sa)", value: `${feeds24} kez`, src: "AAP_FEED",
      status: !has(["emzirme", "biberon"]) ? "veri-yok" : "iyi",
      note: "bu yaş için yayımlanmış bir sayı eşiği yok (AAP 6. ayda 4-5 öğünden söz eder) — ıslak bez sayısı ve kilo alımı daha belirleyici",
    });
  }

  /* 2) Islak bez (24 sa): 1-5. gün gün sayısı kadar, 6. günden ≥6 */
  const wet24 = events.filter((e) => e.type === "bez" && e.diaper !== "kaka" && last24(e)).length;
  const wetTarget = ageDays < 6 ? Math.max(1, Math.min(5, ageDays + 1)) : 6;
  rows.push({
    icon: "droplet", tone: "bez", title: "Çiş bezi (24 sa)", value: `${wet24}`, src: "AAP_DIAPER, SB",
    status: !has("bez") ? "veri-yok" : wet24 >= wetTarget ? "iyi" : wet24 >= wetTarget - 1 ? "izle" : "dikkat",
    note: `beklenen ≥ ${wetTarget}${ageDays < 6 ? " (ilk hafta: yaşadığı gün sayısı kadar)" : "; açık sarı/renksiz idrar"} — yeterli süt aldığının en güvenilir göstergesi`,
  });

  /* 3) Kaka: ilk 4 hafta günde ≥1 beklenir; 6 haftadan sonra anne sütüyle seyrek olabilir; soluk renk her yaşta dikkat */
  const poo24 = events.filter((e) => e.type === "bez" && e.diaper !== "islak" && last24(e)).length;
  const poo48 = events.filter((e) => e.type === "bez" && e.diaper !== "islak" && e.start >= now - 2 * 86_400_000).length;
  const pale = events.some((e) => e.type === "bez" && e.stoolColor && e.stoolColor <= 3);
  rows.push({
    icon: "poo", tone: "bez", title: "Kaka", value: `${poo24} / 24 sa`, src: "AAP_DIAPER, TAIWAN",
    status: pale ? "dikkat" : !has("bez") ? "veri-yok" : ageDays < 28 ? (poo24 >= 1 ? "iyi" : poo48 >= 1 ? "izle" : "dikkat") : "iyi",
    note: pale ? "soluk / kil rengi kayıt var — aynı gün hekime (safra yolu taraması)" : ageDays < 28 ? "ilk haftalarda günde 3-4 olağan; 48 saat yoksa hekime söyle" : "4-6 haftadan sonra anne sütüyle beslenen bebekte günlerce olmayabilir; kaka yumuşak, emme ve kilo alımı düzenliyse normaldir (AAP)",
  });

  /* 4) Uyku (dünkü toplam) — kayıt eksikliği çok olası: yalnızca izle */
  const day0 = startOfDay(now).getTime(), dayPrev = day0 - 86_400_000;
  const sleepPrev = events.filter((e) => e.type === "uyku").reduce((s, e) => s + Math.max(0, Math.min(e.end ?? now, day0) - Math.max(e.start, dayPrev)), 0) / 3600_000;
  const rng: [number, number] = ageMonths < 4 ? [14, 17] : ageMonths < 12 ? [12, 15] : [11, 14];
  rows.push({
    icon: "moon", tone: "uyku", title: "Uyku (dün, toplam)", value: sleepPrev ? fmtDuration(sleepPrev * 3600_000) : "—", src: "NSF",
    status: !has("uyku") || sleepPrev === 0 ? "veri-yok" : sleepPrev >= rng[0] - 2 && sleepPrev <= rng[1] + 2 ? "iyi" : "izle",
    note: `uygun aralık ${rng[0]}-${rng[1]} sa; kaydedilmeyen uykular toplamı düşürür — yorumlamadan önce kayıtları kontrol et`,
  });

  /* 5) Kilo: doğum kilosu kaybı, doğum kilosuna dönüş, g/gün (≥5 gün aralıkla) */
  const w = measurements.filter((m) => m.weightG);
  const birthW = w.find((m) => getAgeDays(baby.birthDate, m.at) <= 1);
  if (w.length >= 2) {
    const last = w[w.length - 1];
    const lastAge = getAgeDays(baby.birthDate, last.at);
    const z = zScore(baby.sex, "weight", getAgeMonths(baby.birthDate, last.at), last.weightG! / 1000);
    let status: Status = "iyi", note = "", value = "";
    const birthAssessment = weightAssessment(birthW?.weightG, last.weightG!, lastAge);
    if (birthW && birthAssessment) {
      const loss = (birthW.weightG! - last.weightG!) / birthW.weightG!;
      value = `${loss > 0 ? "−" : "+"}%${Math.abs(loss * 100).toFixed(1)} (doğum ${birthW.weightG} g → ${last.weightG} g, ${lastAge}. gün)`;
      status = birthAssessment.status;
      note = birthAssessment.note;
    } else {
      // Son iki ölçüm arası artış hızı. Eşikler weightGain.ts'te: yanlış alarm üretmemek için "dikkat"
      // yalnız kilo kaybında ya da WHO P3 altında verilir (bkz. o dosyadaki gerekçe).
      let i = w.length - 2;
      while (i > 0 && differenceInDays(last.at, w[i].at) < MIN_INTERVAL_DAYS) i--;
      const prev = w[i];
      const days = Math.max(1, differenceInDays(last.at, prev.at));
      const perDay = (last.weightG! - prev.weightG!) / days;
      value = `${perDay >= 0 ? "+" : ""}${Math.round(perDay)} g/gün (${days} günde) · P${z == null ? "?" : percentile(z)}`;
      const v = gainVerdict(perDay, days, ageMonths);
      status = v.status; note = v.note;
      if (z != null && z < -2) { status = "dikkat"; note += " · WHO'ya göre P3'ün altında, hekime söyle"; }
    }
    rows.push({ icon: "ruler", tone: "accent", title: "Kilo", value, status, note, src: "AAP_WEIGHT, WHO" });
  } else {
    rows.push({ icon: "ruler", tone: "accent", title: "Kilo", value: w.length === 1 ? "tek ölçüm" : "—", status: "veri-yok", src: "AAP_WEIGHT, WHO",
      note: "Doğum kilosunu (sağlık karnesi) doğum tarihiyle, sonra her aile hekimi tartısını gir → kayıp/dönüş ve g/gün hesaplanır" });
  }

  /* 5b) Sarılık (ilk 4 hafta, gözlem kaydı varsa) */
  const jl = events.filter((e) => e.type === "sarilik").sort((a, b) => b.start - a.start)[0];
  if (jl && ageDays <= 28) {
    const z = jl.zone ?? 0;
    // TND: gözle değerlendirme güvenilir değil; sarı görünen bebekte bilirubin ölçülmeli. Görülen her sarılık
    // "dikkat" sayılır, bölge yalnız aciliyeti belirler.
    rows.push({ icon: "sun", tone: "biberon", title: "Sarılık", value: z ? `bölge ${z}` : "yok", src: "TND",
      status: z > 0 ? "dikkat" : "iyi",
      note: z >= 3 ? "kol-bacak/avuç içine inmiş: bugün hekim, bilirubin ölçümü"
        : z > 0 && ageDays >= 14 ? "14 günü geçen sarılık: hekime söyle (uzamış sarılık), bilirubin ölçülmeli"
        : z > 0 ? "sarı görünüyorsa bilirubin ölçülmeli (gözle bakmak düzeyi göstermez)"
        : "gözlemde sarılık yok — gözle bakmak bilirubin yüksekliğini dışlamaz" });
  }

  /* 6) D vitamini — ilk günlerden itibaren (SB rehberi) */
  if (ageDays >= 2) {
    const dvitToday = events.some((e) => e.type === "ilac" && e.medName === "D vitamini" && e.start >= day0);
    const dvit7 = new Set(events.filter((e) => e.type === "ilac" && e.medName === "D vitamini").map((e) => startOfDay(e.start).getTime())).size;
    rows.push({ icon: "pill", tone: "accent", title: "D vitamini", value: `${dvitToday ? "bugün verildi" : "bugün henüz yok"} · ${dvit7}/7 gün`, src: "SB_DVIT",
      status: dvitToday ? "iyi" : new Date().getHours() < 14 ? "iyi" : dvit7 >= 5 ? "izle" : "dikkat", note: "günde 400 IU (3 damla), 1 yaşına kadar her gün. Son 7 günün sayımı genel öneridir, Bakanlık rehberinde böyle bir eşik yok." });
  }

  /* 7) Ateş (24 sa) — yaşa göre AAP eşikleri; düşük ısı da yenidoğanda önemli */
  const temps = events.filter((e) => e.type === "ates" && last24(e));
  if (temps.length) {
    const hi = temps.reduce((a, b) => (b.tempC! > a.tempC! ? b : a));
    const lo = temps.reduce((a, b) => (b.tempC! < a.tempC! ? b : a));
    // Eşikler tek yerde (fever.ts): Bilgi kartlarıyla aynı tabloyu kullanır.
    const v = feverVerdict(ageMonths, hi.tempC!, lo.tempC!);
    rows.push({ icon: "thermometer", tone: "danger", title: "Ateş (24 sa)", value: `${hi.tempC?.toFixed(1)} °C en yüksek`, status: v.status, src: "AAP_FEVER", note: v.note });
  }

  const dikkat = rows.filter((r) => r.status === "dikkat").length;
  const izle = rows.filter((r) => r.status === "izle").length;

  return (
    <section className="card flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <div className="section-title" style={{ margin: 0 }}>Her şey yolunda mı?</div>
        <span className="text-xs muted">{dikkat ? `${dikkat} dikkat` : ""}{dikkat && izle ? " · " : ""}{izle ? `${izle} izle` : ""}{!dikkat && !izle ? "dikkat gerektiren yok" : ""}</span>
      </div>
      <div className="flex flex-col divide-y divide-(--line)">
        {rows.map((r) => {
          const st = STYLE[r.status];
          return (
            <div key={r.title} className="flex items-center gap-3 py-2">
              <Chip name={r.icon} tone={r.status === "dikkat" ? "danger" : r.tone} size={32} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center gap-2 flex-wrap">{r.title} <span className="tabular-nums muted font-normal">{r.value}</span></div>
                {r.note && <div className="text-[11px] muted leading-tight">{r.note}</div>}
              </div>
              <span className="text-[10px] px-2 py-1 rounded-lg font-semibold shrink-0" style={{ background: st.bg }}>{st.label}</span>
            </div>
          );
        })}
      </div>
      <div className="text-[10px] muted leading-snug">
        Tarama yardımcısıdır, teşhis koymaz. <b>dikkat</b> = yayımlanmış eşik aşıldı, hekime bugün söyle · <b>izle</b> = yumuşak sinyal ya da eksik kayıt · yalnız son 24 sa / 7 gün ve tartılara bakar, geçmiş veri gerekmez.
        <button className="underline ml-1" onClick={() => setShowSrc((v) => !v)}>{showSrc ? "kaynakları gizle" : "kaynaklar"}</button>
      </div>
      {showSrc && (
        <>
          <ul className="text-[10px] muted flex flex-col gap-1 pl-3 list-disc">
            {Object.values(SOURCES).map((s, i) => <li key={i}>{s}</li>)}
          </ul>
          {/* Kaynakların ne zaman doğrulandığı görünsün: eşikler yıllar içinde değişiyor (özellikle aşı takvimi) */}
          <p className="text-[10px] muted">
            Kaynaklar son olarak <b>{SOURCES_CHECKED}</b> tarihinde yayımlanmış belgelerle karşılaştırıldı.
            Aşı takvimi Sağlık Bakanlığı tarafından genelde her yıl 1 Eylül'de güncellenir.
          </p>
        </>
      )}
    </section>
  );
}
