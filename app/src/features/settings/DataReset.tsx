import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { cloudEnabled, db } from "../../db/db";
import { ask } from "../../lib/confirm";

/**
 * Deneme verilerini sıfırlama. Senkron açık olduğundan silme tüm aile telefonlarına yayılır;
 * o yüzden iki adımlı onay ve "önce yedek al" hatırlatması.
 */
export default function DataReset() {
  const counts = useLiveQuery(async () => ({
    events: await db.events.count(),
    measurements: await db.measurements.count(),
    photos: await db.photos.count(),
    schedule: await db.scheduleDone.count(),
    milestones: await db.milestones.count(),
  }), []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  /** Zamanlanmış bildirimleri de iptal et (QStash) */
  const cancelReminders = async () => {
    const rs = await db.reminders.toArray();
    for (const r of rs) {
      await fetch("/api/remind", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "cancel", msgId: r.msgId }) }).catch(() => undefined);
    }
    await db.reminders.clear();
  };

  const clearEvents = async () => {
    if (!(await ask({ title: "Tüm kayıtlar silinsin mi?", text: `${counts?.events ?? 0} kayıt (emzirme, bez, uyku, ateş, ilaç, not) silinir. Bebek bilgisi, ölçümler, fotoğraflar ve takvim işaretleri kalır. Aile telefonlarından da silinir.`, ok: "Kayıtları sil", danger: true }))) return;
    if (!(await ask({ title: "Emin misin?", text: "Bu işlem geri alınamaz. Gerekirse önce 'Yedeği paylaş / indir' ile yedek al.", ok: "Evet, sil", danger: true }))) return;
    setBusy(true);
    try { await cancelReminders(); await db.events.clear(); setMsg("Kayıtlar silindi."); } finally { setBusy(false); }
  };

  const clearAll = async () => {
    if (!(await ask({ title: "Her şey sıfırlansın mı?", text: "Kayıtlar, ölçümler, fotoğraflar, takvim ve gelişim işaretleri ve bebek bilgisi silinir; uygulama ilk açılış haline döner. Aile telefonlarından da silinir.", ok: "Sıfırla", danger: true }))) return;
    if (!(await ask({ title: "Son kez: emin misin?", text: "Geri alınamaz.", ok: "Evet, sıfırla", danger: true }))) return;
    setBusy(true);
    try {
      await cancelReminders();
      await db.transaction("rw", [db.events, db.measurements, db.photos, db.scheduleDone, db.milestones, db.baby, db.motherLog, db.epds, db.meds, db.expenses], async () => {
        await db.events.clear(); await db.measurements.clear(); await db.photos.clear();
        await db.scheduleDone.clear(); await db.milestones.clear(); await db.baby.clear();
        await db.motherLog.clear(); await db.epds.clear(); await db.meds.clear(); await db.expenses.clear();
      });
      try { localStorage.removeItem("bilge.doctorQuestions"); } catch { /* */ }
      setMsg("Sıfırlandı.");
    } finally { setBusy(false); }
  };

  /**
   * Hesabı ve tüm verileri sil. "Her şeyi sıfırla"dan farkı: bulut defterindeki kayıtlar silindikten sonra
   * cihazın aile bağlantısı da kesilir, cihazdaki ayarlar (aile kodu, rol, düzen, tercihler) temizlenir ve
   * yerel veritabanı silinir. Mağaza kuralı: hesap açılabilen uygulamada hesap uygulama içinden silinebilmeli.
   */
  const deleteAccount = async () => {
    if (!(await ask({
      title: "Hesap ve tüm veriler silinsin mi?",
      text: "Aile defterindeki bütün kayıtlar (bebek bilgisi, kayıtlar, ölçümler, fotoğraflar) silinir ve AİLEDEKİ DİĞER TELEFONLARDAN da silinir. Bu telefonun aile bağlantısı kesilir, ayarlar sıfırlanır. Geri alınamaz.",
      ok: "Devam", danger: true,
    }))) return;
    if (!(await ask({ title: "Yedek aldın mı?", text: "Silmeden önce Ayarlar → Gelişmiş → Yedek'ten dosyayı almanı öneririm. Yedek olmadan kayıtlar geri getirilemez.", ok: "Yedeğim var, sil", danger: true }))) return;
    if (!(await ask({ title: "Son kez: emin misin?", text: "Hesap ve tüm veriler kalıcı olarak silinecek.", ok: "Evet, hesabı sil", danger: true }))) return;
    setBusy(true);
    try {
      await cancelReminders();
      // Önce bulut defterini boşalt ki silme diğer telefonlara da gitsin
      await db.transaction("rw", [db.events, db.measurements, db.photos, db.scheduleDone, db.milestones, db.baby, db.motherLog, db.epds, db.meds, db.expenses, db.pushSubs, db.reminders], async () => {
        for (const t of [db.events, db.measurements, db.photos, db.scheduleDone, db.milestones, db.baby, db.motherLog, db.epds, db.meds, db.expenses, db.pushSubs, db.reminders]) await t.clear();
      });
      if (cloudEnabled) {
        try { await db.cloud.sync({ purpose: "push", wait: true }); } catch { /* ağ yoksa yerel silme yine geçerli */ }
        try { await db.cloud.logout({ force: true }); } catch { /* */ }
      }
      // Cihazdaki her şey: aile kodu, rol, düzen, tercihler, günlükler
      try {
        for (const k of Object.keys(localStorage)) if (k.startsWith("bilge.")) localStorage.removeItem(k);
      } catch { /* özel mod */ }
      try { await db.delete(); } catch { /* */ }
      location.replace("/");
    } finally { setBusy(false); }
  };

  return (
    <section className="card flex flex-col gap-2">
      <h2 className="font-semibold">Sıfırla</h2>
      <p className="text-xs muted">
        Şu an: {counts?.events ?? 0} kayıt · {counts?.measurements ?? 0} ölçüm · {counts?.photos ?? 0} fotoğraf · {counts?.schedule ?? 0} takvim işareti · {counts?.milestones ?? 0} gelişim işareti.
        Yanlış girilen tek kaydı Şerit'ten sil; burası toplu silme içindir (aile telefonlarına da yayılır).
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn text-sm" style={{ minHeight: 48 }} disabled={busy} onClick={clearEvents}>🧹 Kayıtları sil</button>
        <button className="btn text-sm text-danger" style={{ minHeight: 48 }} disabled={busy} onClick={clearAll}>⚠ Her şeyi sıfırla</button>
      </div>
      <button className="btn text-sm text-danger" style={{ minHeight: 48 }} disabled={busy} onClick={deleteAccount}>
        Hesabı ve tüm verileri sil
      </button>
      <p className="text-[10px] muted">
        Hesabı silmek: aile defterindeki bütün kayıtlar silinir, bu telefonun aile bağlantısı kesilir ve ayarlar sıfırlanır.
        Tekrar kullanmak için aile kodunu yeniden girmen gerekir.
      </p>
      {msg && <p className="text-xs muted">{msg}</p>}
    </section>
  );
}
