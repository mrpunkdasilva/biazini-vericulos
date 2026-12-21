import { describe, expect, it } from "vitest";
import {
  createSessionToken,
  verifyAdminCredentials,
  verifySessionToken,
} from "@/lib/auth";
import { checkLoginRateLimit, resetLoginRateLimit } from "@/lib/rate-limit";

describe("admin session tokens and credentials", () => {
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

  it("verifies valid dev credentials and rejects invalid ones", () => {
    expect(verifyAdminCredentials("admin@biaziniveiculos.com.br", "biazini2026")).toEqual({
      email: "admin@biaziniveiculos.com.br",
    });
    expect(verifyAdminCredentials("admin@biaziniveiculos.com.br", "wrong")).toBeNull();
  });

  it("rate limits repeated login attempts", () => {
    const key = "127.0.0.1:test@example.com";
    resetLoginRateLimit(key);
    for (let i = 0; i < 5; i += 1) {
      expect(checkLoginRateLimit(key, 1000).allowed).toBe(true);
    }
    const blocked = checkLoginRateLimit(key, 1000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    resetLoginRateLimit(key);
  });
});
