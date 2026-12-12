import { beforeAll, describe, expect, it } from "vitest";
import { hasValidSession, makeSessionCookie } from "../../api/_lib/session";

/** Oturum çerezi: /api/remind buna bakıyor. Çerez okunamazsa bildirimler sessizce ölür. */
beforeAll(() => { process.env.SESSION_SECRET = "test-secret"; });

const value = () => makeSessionCookie().split(";")[0]; // "bilge_session=<exp>.<imza>"

describe("hasValidSession", () => {
  it("tek çerez varken geçerli", () => {
    expect(hasValidSession(value())).toBe(true);
  });

  it("başka çerezlerin arasında da bulunur", () => {
    // Asıl hata buydu: desen ";s*" olduğu için araya bir çerez girince oturum görülmüyordu.
    expect(hasValidSession(`ab=1; ${value()}`)).toBe(true);
    expect(hasValidSession(`ab=1;${value()}`)).toBe(true);
    expect(hasValidSession(`ab=1; ${value()}; cd=2`)).toBe(true);
  });

  it("çerez yoksa, boşsa ya da imza bozuksa reddeder", () => {
    expect(hasValidSession(undefined)).toBe(false);
    expect(hasValidSession("")).toBe(false);
    expect(hasValidSession("ab=1; cd=2")).toBe(false);
    expect(hasValidSession(`${value()}x`)).toBe(false);
    expect(hasValidSession("bilge_session=123.imza")).toBe(false);
  });

  it("süresi geçmiş çerezi reddeder", () => {
    const exp = String(Date.now() - 1000);
    expect(hasValidSession(`bilge_session=${exp}.imza`)).toBe(false);
  });

  it("benzer adlı başka çerezi oturum sanmaz", () => {
    expect(hasValidSession(`xbilge_session=${value().split("=")[1]}`)).toBe(false);
  });
});
