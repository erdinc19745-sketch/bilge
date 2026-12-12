import { addEvent, consumeAutoWake, db, endEvent, startEvent } from "../../db/db";
import { parseTurkishMulti } from "./parseTurkish";
import { fmtDuration } from "../../lib/time";
import { applyParsed, askDb } from "./VoiceSheet";
import { isQuestion } from "./askTurkish";

/**
 * URL ile hızlı kayıt: bilge-omega.vercel.app/?act=emzir-sol
 * iOS Kısayolları → "URL aç" → kilit ekranı / ana ekran widget'ından tek dokunuşla kayıt.
 * Değerler: emzir-sol · emzir-sag · emzir-bitir · uyku · uyandi · bez-islak · bez-kaka · dvit
 * ?say=<cümle>: Siri kısayolu ("Metni dikte et" → "URL aç") — cümle ayrıştırılıp kaydedilir.
 */
export async function runQuickAct(): Promise<string | null> {
  const q = new URLSearchParams(location.search);
  const act = q.get("act"), say = q.get("say");
  if (!act && !say) return null;
  history.replaceState(null, "", location.pathname); // yenilemede tekrar çalışmasın
  if (!(await db.baby.get("me"))) return "Önce bebek bilgisi gerekli";
  if (say) {
    if (isQuestion(say)) return await askDb(say);
    const parsed = parseTurkishMulti(say);
    if (!parsed.length) return `Anlaşılmadı: "${say}"`;
    const labels: string[] = [];
    for (const p of parsed) labels.push((await applyParsed(p)).label);
    return `Siri: ${labels.join(" · ")}`;
  }
  const recent = await db.events.orderBy("start").reverse().limit(50).toArray();
  const runFeed = recent.find((e) => e.type === "emzirme" && e.end == null);
  const runSleep = recent.find((e) => e.type === "uyku" && e.end == null);
  switch (act) {
    case "emzir-sol": case "emzir-sag":
      if (runFeed) { await endEvent(runFeed.id); return "Önceki emzirme bitirildi"; }
      await startEvent("emzirme", { side: act === "emzir-sol" ? "sol" : "sag" }); return `Kısayol: ${act === "emzir-sol" ? "sol" : "sağ"} emzirme başladı${consumeAutoWake() ? " · uyandı" : ""}`;
    case "emzir-bitir":
      if (!runFeed) return "Devam eden emzirme yok";
      await endEvent(runFeed.id); return "Kısayol: emzirme bitti";
    case "uyku": {
      if (runSleep) return "Zaten uyuyor";
      // Düğmelerdeki kuralın aynısı: memede uyuduysa emzirme de biter
      if (runFeed) await endEvent(runFeed.id);
      await startEvent("uyku");
      return runFeed ? "Kısayol: uyku başladı · emzirme bitti" : "Kısayol: uyku başladı";
    }
    case "uyandi":
      if (!runSleep) return "Devam eden uyku yok";
      await endEvent(runSleep.id); return "Kısayol: uyandı";
    case "bez-islak": await addEvent({ type: "bez", start: Date.now(), diaper: "islak" }); return `Kısayol: çiş bezi${consumeAutoWake() ? " · uyandı" : ""}`;
    case "bez-kaka": await addEvent({ type: "bez", start: Date.now(), diaper: "kaka" }); return `Kısayol: kaka${consumeAutoWake() ? " · uyandı" : ""}`;
    case "dvit": {
      // Düğmede çift doz uyarısı var; kısayolda onay penceresi açamadığımız için kaydetmeden uyarıyoruz
      const sonDvit = recent.find((e) => e.type === "ilac" && e.medName === "D vitamini");
      if (sonDvit && Date.now() - sonDvit.start < 20 * 3600_000) {
        return `D vitamini ${fmtDuration(Date.now() - sonDvit.start)} önce zaten verilmiş — kaydedilmedi. Gerçekten ikinci doz verildiyse uygulamadan işaretle.`;
      }
      await addEvent({ type: "ilac", start: Date.now(), medName: "D vitamini" });
      return "Kısayol: D vitamini";
    }
    default: return null;
  }
}
