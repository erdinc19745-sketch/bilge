import { describe, expect, it } from "vitest";
import { feverVerdict } from "../features/stats/fever";

/**
 * Ateş eşikleri tek tablodan okunuyor (fever.ts). Burada sınırları kilitliyoruz ki
 * Özet kartı ile Bilgi kartı bir daha ayrışmasın ve eşikler sessizce gevşemesin.
 */
describe("feverVerdict", () => {
  it("3 aydan küçük: 38,0 °C acil, altı izle", () => {
    expect(feverVerdict(2, 38.0).status).toBe("dikkat");
    expect(feverVerdict(2, 38.0).note).toContain("hemen hekim");
    expect(feverVerdict(2, 37.9).status).toBe("izle");
    expect(feverVerdict(2, 37.4).status).toBe("iyi");
    expect(feverVerdict(0.5, 38.1).status).toBe("dikkat");
  });

  it("3-6 ay: 38,0 üstü dikkat, 39,0 üstü aynı gün hekim", () => {
    expect(feverVerdict(4, 37.9).status).toBe("izle");
    expect(feverVerdict(4, 38.0).status).toBe("dikkat");
    expect(feverVerdict(4, 38.5).note).toContain("hekime danış");
    expect(feverVerdict(4, 39.0).note).toContain("aynı gün");
  });

  it("6 aydan büyük: derece tek başına yeterli değil notu", () => {
    expect(feverVerdict(9, 38.2).status).toBe("dikkat");
    expect(feverVerdict(9, 38.2).note).toContain("tek başına yeterli değil");
    expect(feverVerdict(9, 39.0).status).toBe("dikkat");
    expect(feverVerdict(9, 37.2).status).toBe("iyi");
  });

  it("hipotermi her yaşta acil ve ateşin önüne geçer", () => {
    expect(feverVerdict(2, 37.0, 35.9).status).toBe("dikkat");
    expect(feverVerdict(2, 37.0, 35.9).note).toContain("hipotermi");
    expect(feverVerdict(10, 38.5, 35.5).note).toContain("hipotermi");
    expect(feverVerdict(2, 37.0, 36.0).status).toBe("iyi");
  });

  it("38,0 °C hiçbir yaşta 'iyi' değil", () => {
    for (const ay of [0, 1, 2, 3, 5, 6, 9, 12, 24]) {
      expect(feverVerdict(ay, 38.0).status).not.toBe("iyi");
    }
  });
});
