/**
 * Uygulamanın görünen adı — tek kaynak. Ad değişince yalnız burası, index.html ve vite.config.ts manifest'i değişir.
 *
 * İç kimlikler BİLEREK eski adda ("bilge") bırakıldı ve DEĞİŞTİRİLMEMELİ:
 *  - Dexie veritabanı adı (db.ts: "bilge" / "bilge-demo")
 *  - localStorage anahtarları ("bilge.familyCode", "bilge.layout", "bilge.onboarded" …)
 * Bunlar değişirse telefonlardaki ayarlar sıfırlanır, yerel veritabanı boş açılır (bulut yeniden inene kadar
 * uygulama "kayıt yok" gösterir) ve aile kodu kaybolur. Kullanıcıya görünmeyen bu adların ürün adıyla aynı
 * olması gerekmiyor.
 */
export const APP_NAME = "Dadı";

/** Başlık altı / paylaşım metinlerinde kullanılan kısa tanım */
export const APP_TAGLINE = "Bebek defteri";
