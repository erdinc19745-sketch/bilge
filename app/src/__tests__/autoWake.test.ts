import { describe, expect, it } from "vitest";
import { autoWakeFresh } from "../db/db";

/**
 * "Uyurken emzirme/bez girildi → uyku biter" bayrağını yalnız kaydı alan ekranın kendi mesajı okur.
 * Geçmişe kayıt, düzenleme ve sesli kayıt bayrağı okumuyordu; bayat bayrak sonraki işlemde yanlış
 * "uyandı" mesajına ve Geri al'ın başka bir uykuyu açmasına yol açıyordu.
 */
describe("autoWakeFresh", () => {
  const now = 1_000_000;

  it("kaydın hemen ardından taze", () => {
    expect(autoWakeFresh(now, now)).toBe(true);
    expect(autoWakeFresh(now - 50, now)).toBe(true);
    expect(autoWakeFresh(now - 1999, now)).toBe(true);
  });

  it("2 saniyeden eski bayrak yok sayılır", () => {
    expect(autoWakeFresh(now - 2001, now)).toBe(false);
    expect(autoWakeFresh(now - 60_000, now)).toBe(false);
    expect(autoWakeFresh(now - 3_600_000, now)).toBe(false);
  });

  it("tam sınır (2000 ms) hâlâ taze sayılır", () => {
    expect(autoWakeFresh(now - 2000, now)).toBe(true);
  });
});
