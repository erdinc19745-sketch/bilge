import { hasValidSession, makeCalendarToken } from "./_lib/session.js";

/**
 * Takvim aboneliği anahtarını verir. Yalnız aile koduyla giriş yapmış cihaz (imzalı oturum çerezi) alabilir.
 * Anahtar, /api/takvim adresine ?t= olarak eklenir ve dinamik hatırlatmaların görünmesini sağlar.
 */
type Req = { method?: string; headers: Record<string, string | string[] | undefined> };
type Res = { status(c: number): Res; json(b: unknown): void; send(b: string): void };

export default function handler(req: Req, res: Res) {
  if (req.method !== "POST") return res.status(405).send("POST");
  if (!hasValidSession(req.headers.cookie)) return res.status(401).json({ error: "oturum yok" });
  const token = makeCalendarToken();
  if (!token) return res.status(503).json({ error: "sunucu ayarı eksik" });
  return res.status(200).json({ token });
}
