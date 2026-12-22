import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  createSessionToken,
  resetSessionsForTests,
  revokeAllSessionsForEmail,
  revokeSessionToken,
  verifyAdminCredentials,
  verifySessionToken,
} from "@/lib/auth";
import { checkLoginRateLimit, resetLoginRateLimit } from "@/lib/rate-limit";

const SESSIONS_FILE = path.join(process.cwd(), "data", "sessions.json");

describe("admin session tokens and server-side store", () => {
  beforeEach(() => {
    resetSessionsForTests();
    if (fs.existsSync(SESSIONS_FILE)) {
      fs.unlinkSync(SESSIONS_FILE);
    }
  });

  afterEach(() => {
    resetSessionsForTests();
    if (fs.existsSync(SESSIONS_FILE)) {
      fs.unlinkSync(SESSIONS_FILE);
    }
  });

  it("signs, persists (hashed), and verifies a valid admin token", () => {
    const token = createSessionToken("admin@biaziniveiculos.com.br", "Vitest Agent");
    const session = verifySessionToken(token);
    expect(session?.email).toBe("admin@biaziniveiculos.com.br");
    expect(session?.expiresAt).toBeGreaterThan(Date.now());

    // Ensure raw token is never stored in disk file
    const rawFile = fs.readFileSync(SESSIONS_FILE, "utf-8");
    expect(rawFile).not.toContain(token);
    expect(rawFile).toContain("idHash");
  });

  it("revokes a single session server-side", () => {
    const token = createSessionToken("admin@biaziniveiculos.com.br");
    expect(verifySessionToken(token)).not.toBeNull();
    expect(revokeSessionToken(token)).toBe(true);
    expect(verifySessionToken(token)).toBeNull();
  });

  it("revokes all sessions for an email", () => {
    const tokenA = createSessionToken("admin@biaziniveiculos.com.br");
    const tokenB = createSessionToken("admin@biaziniveiculos.com.br");
    expect(revokeAllSessionsForEmail("admin@biaziniveiculos.com.br")).toBe(2);
    expect(verifySessionToken(tokenA)).toBeNull();
    expect(verifySessionToken(tokenB)).toBeNull();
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
