import { useLiveQuery } from "dexie-react-hooks";
import { startOfDay, subDays } from "date-fns";
import { db } from "../../db/db";
import { Chip, Icon } from "../../lib/icons";


/**
 * Baba paneli: gece nöbeti (kayıtlardan ölçülür: 23-06 arası kim kalkmış), bu gecenin nöbetçisi,
 * annenin dün gece uykusu. Gider defteri ve "bu gece nöbetçi" seçimi kaldırıldı: biri bebek takibiyle ilgisizdi,
 * öteki yazılıyor ama hiçbir ekranda okunmuyordu.
 */
export default function FatherPage({ onClose }: { onClose: () => void }) {
  const from = startOfDay(subDays(Date.now(), 7)).getTime();
  const events = useLiveQuery(() => db.events.where("start").aboveOrEqual(from).toArray(), [from]) ?? [];
  const motherLogs = useLiveQuery(() => db.motherLog.where("at").aboveOrEqual(from).toArray(), [from]) ?? [];

  // Gece kalkışları: 23:00-06:00 arasındaki beslenme/bez/uyanma kayıtları, etikete göre
  const night = events.filter((e) => { const h = new Date(e.start).getHours(); return (h >= 23 || h < 6) && (e.type === "emzirme" || e.type === "biberon" || e.type === "bez"); });
  const byRole = (r: string) => night.filter((e) => e.by === r).length;
  const anne = byRole("anne"), baba = byRole("baba"), other = night.length - anne - baba;
  const lastNightSleep = motherLogs.filter((l) => l.kind === "uyku").sort((a, b) => b.at - a.at)[0]?.value;



  return (
    <div className="fixed inset-0 z-30 overflow-y-auto" style={{ background: "var(--bg)" }}>
      <div className="max-w-2xl mx-auto px-4 pb-8 safe-top flex flex-col gap-4">
        <div className="flex items-center justify-between py-3">
          <h1 className="text-xl font-bold flex items-center gap-2"><Chip name="clock" tone="uyku" size={32} /> Gece nöbeti</h1>
          <button className="muted px-2" onClick={onClose}><Icon name="x" size={22} /></button>
        </div>

        {/* Nöbet */}
        <section className="card flex flex-col gap-3">
          <div className="section-title" style={{ margin: 0 }}>Son 7 gece (23:00–06:00) kim kalktı</div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Anne" v={anne} />
            <Stat label="Baba" v={baba} />
            <Stat label="Diğer / etiketsiz" v={other} />
          </div>
          <Bar a={anne} b={baba} />
          <p className="text-xs muted">
            {anne + baba === 0 ? "Gece kayıtları anne/baba etiketiyle biriktikçe burada görünür (Ayarlar → Aile senkronu → Bu telefonda ben)." :
              anne > baba * 2 ? "Gece yükü annede. Bir biberon ya da bez nöbetini almak annenin 2-3 saat kesintisiz uykusunu sağlar — doğum sonrası ruh sağlığı için en etkili tek şey." :
              "Yük dengeli görünüyor. Devam."}
          </p>
          {lastNightSleep !== undefined && <p className="text-sm">Annenin dün gece uykusu: <b>{lastNightSleep} sa</b>{lastNightSleep < 5 ? " — bu gece nöbet sende olsun" : ""}</p>}
        </section>

      </div>
    </div>
  );
}

function Stat({ label, v }: { label: string; v: number }) {
  return (
    <div className="card py-2 text-center" style={{ background: "var(--card-2)" }}>
      <div className="hero-num" style={{ fontSize: 24 }}>{v}</div>
      <div className="text-[10px] muted">{label}</div>
    </div>
  );
}
function Bar({ a, b }: { a: number; b: number }) {
  const t = a + b || 1;
  return (
    <div className="h-2.5 rounded-full overflow-hidden flex" style={{ background: "var(--line)" }}>
      <div style={{ width: `${(a / t) * 100}%`, background: "var(--c-emzirme)" }} />
      <div style={{ width: `${(b / t) * 100}%`, background: "var(--c-uyku)" }} />
    </div>
  );
}
