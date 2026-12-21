import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/lib/auth";

describe("admin session tokens", () => {
  it("signs and verifies a valid admin token", () => {
    const token = createSessionToken("admin@biaziniveiculos.com.br");
    const session = verifySessionToken(token);
    expect(session).toEqual({ email: "admin@biaziniveiculos.com.br" });
  });

  it("rejects tampered tokens", () => {
    const token = createSessionToken("admin@biaziniveiculos.com.br");
    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(verifySessionToken(tampered)).toBeNull();
    expect(verifySessionToken(undefined)).toBeNull();
  });
});
