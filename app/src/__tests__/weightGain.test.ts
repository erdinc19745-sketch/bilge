import { describe, expect, it } from "vitest";
import { gainVerdict, medianGainPerDay } from "../features/stats/weightGain";

/**
 * Eski sabit hedefler (20/15/8/5 g/gün, %70 altı "dikkat") sağlıklı bebeklerin önemli bölümünü
 * hekime yönlendiriyordu. Buradaki testler yanlış alarmın geri gelmesini engelliyor.
 */
describe("gainVerdict", () => {
  it("kilo kaybı her yaşta dikkat", () => {
    expect(gainVerdict(-3, 30, 2).status).toBe("dikkat");
    expect(gainVerdict(-0.5, 21, 8).status).toBe("dikkat");
    expect(gainVerdict(-3, 30, 2).note).toContain("kilo kaybı");
  });

  it("WHO ortancasının altındaki sağlıklı artış DİKKAT değil", () => {
    // 5-6 ayda ortanca ~13 g/gün; 8 g/gün P15 civarı, sağlıklı bebeklerin çoğunda görülür.
    expect(gainVerdict(8, 30, 5.5).status).toBe("izle");
    // Eski kural 5-6 ayda 10,5 g/gün altını "dikkat" yapıyordu; artık yapmıyor.
    expect(gainVerdict(10, 30, 5.5).status).not.toBe("dikkat");
    // 8-9 ayda ortanca ~9; 5 g/gün hâlâ dikkat değil.
    expect(gainVerdict(5, 30, 8.5).status).not.toBe("dikkat");
  });

  it("ortancanın üstü iyi", () => {
    expect(gainVerdict(26, 30, 2).status).toBe("iyi");
    expect(gainVerdict(13, 28, 5.5).status).toBe("iyi");
    expect(gainVerdict(26, 30, 2).note).toContain("24 g/gün");
  });

  it("kısa aralıkta hız hesaplanmaz", () => {
    expect(gainVerdict(2, 3, 2).status).toBe("izle");
    expect(gainVerdict(2, 3, 2).note).toContain("en az 14 gün");
    expect(gainVerdict(-5, 2, 2).status).toBe("izle"); // kısa aralıkta kayıp bile tartı gürültüsü olabilir
  });

  it("yaşa göre ortanca düşüyor", () => {
    expect(medianGainPerDay(1)).toBeGreaterThan(medianGainPerDay(4));
    expect(medianGainPerDay(4)).toBeGreaterThan(medianGainPerDay(8));
    expect(medianGainPerDay(11)).toBeGreaterThan(0);
  });
});
