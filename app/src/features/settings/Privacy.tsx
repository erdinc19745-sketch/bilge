import { useState } from "react";
import { cloudEnabled } from "../../db/db";
import { APP_NAME } from "../../lib/brand";

/**
 * "Verilerin nerede?" — uygulamanın gerçekte ne tuttuğunu, nerede tuttuğunu ve kimin görebildiğini anlatır.
 * Buradaki maddeler kodun bugünkü davranışıdır; veri akışı değişirse bu metin de değişmeli.
 * Mağazaya çıkılırsa ayrıca hukukçu tarafından yazılmış bir gizlilik politikası ve KVKK aydınlatma metni
 * gerekir (bebeğin sağlık verisi KVKK'da özel nitelikli veridir); onların bağlantısı aşağıya eklenecek.
 */
const ITEMS: { t: string; d: string }[] = [
  {
    t: "Kayıtlar telefonda durur",
    d: "Emzirme, uyku, bez, ölçüm, ilaç — hepsi önce telefonun kendi deposuna yazılır. İnternet olmadan da çalışır.",
  },
  {
    t: "Aile defteri bulutta eşlenir",
    d: "Aile kodunu giren telefonlar aynı defteri görsün diye kayıtlar Dexie Cloud sunucularında (Avrupa Birliği) tutulur. Aile kodunu bilen herkes defterin tamamını görebilir — kodu paylaşırken bunu hatırla.",
  },
  {
    t: "Anne taraması telefondan çıkmaz",
    d: "Doğum sonrası depresyon taraması (EPDS) yanıtları ve puanı buluta gönderilmez, yalnız girildiği telefonda kalır.",
  },
  {
    t: "Sesli kayıtta ses sunucuya gitmez",
    d: "Söylediğin cümle telefonda metne çevrilir, kurallara göre ayrıştırılır. Not: iPhone'da klavyenin dikte tuşunu kullanırsan sesi Apple işler — bu uygulamanın değil, iOS'un davranışıdır.",
  },
  {
    t: "Bildirimler için ne gönderiliyor",
    d: "Hatırlatma zamanı geldiğinde bildirim metni ve telefonun bildirim adresi, zamanlayıcı servis (QStash, AB bölgesi) üzerinden geçer. Bildirim metninde bebeğin adı ve hatırlatma türü bulunur.",
  },
  {
    t: "Takvim aboneliği",
    d: "iPhone Takvimi'ne abone olursan aşı/izlem günleri herkese açık bir adresten okunur. Beslenme ve ilaç hatırlatmaları ise yalnız imzalı anahtarı olan adrese verilir.",
  },
  {
    t: "Girişler kaydedilir",
    d: "Aile koduyla her yeni girişte cihaz türü, şehir ve IP'nin son bölümü gizlenmiş hali yazılır. Amacı, kod başkasının eline geçerse görebilmen. Ayarlar → Aile senkronu'nda listelenir.",
  },
  {
    t: "Reklam ve izleme yok",
    d: "Reklam ağı, analitik ya da üçüncü taraf izleyici kullanılmıyor. Veriler satılmıyor, pazarlama için kullanılmıyor.",
  },
  {
    t: "Silmek istersen",
    d: "Ayarlar → Gelişmiş → Sıfırla → \"Hesabı ve tüm verileri sil\": aile defterindeki kayıtlar silinir, silme diğer telefonlara da gider, bu telefonun bağlantısı kesilir. Öncesinde yedek almayı unutma.",
  },
];

export default function Privacy() {
  const [open, setOpen] = useState(false);
  return (
    <section className="card flex flex-col gap-2">
      <button className="flex items-center justify-between text-left" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <h2 className="font-semibold">Verilerin nerede?</h2>
        <span className="text-xs muted">{open ? "gizle ▲" : "oku ▼"}</span>
      </button>
      {open && (
        <>
          <p className="text-xs muted">
            {APP_NAME} bebeğinin sağlık kayıtlarını tutuyor. Aşağıda uygulamanın bugün ne yaptığı yazılı; bir şey değişirse bu liste de değişir.
          </p>
          <ul className="flex flex-col gap-2">
            {ITEMS.filter((i) => cloudEnabled || !i.t.includes("bulutta")).map((i) => (
              <li key={i.t} className="text-sm">
                <div className="font-medium">{i.t}</div>
                <div className="text-xs muted">{i.d}</div>
              </li>
            ))}
          </ul>
          <p className="text-[10px] muted">
            Bu metin uygulamanın veri akışını anlatır, hukuki bir aydınlatma metni değildir. Uygulama mağazadan dağıtılırsa
            ayrıca gizlilik politikası ve KVKK aydınlatma metni yayımlanacaktır.
          </p>
        </>
      )}
    </section>
  );
}
