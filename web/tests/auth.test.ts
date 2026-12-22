import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createSessionToken,
  resetSessionsForTests,
  revokeAllSessionsForEmail,
  revokeSessionToken,
  verifyAdminCredentials,
  verifySessionToken,
  verifyUserCredentials,
} from "@/lib/auth";
import { checkLoginRateLimit, resetLoginRateLimit } from "@/lib/rate-limit";
import { createUser, resetUsersStoreForTests } from "@/lib/users";

const SESSIONS_FILE = path.join(process.cwd(), "data", "sessions.json");
const USERS_FILE = path.join(process.cwd(), "data", "users.json");
const ORIGINAL_ENV = { ...process.env };
let ORIGINAL_USERS_BACKUP: string | null = null;
let ORIGINAL_SESSIONS_BACKUP: string | null = null;

describe("admin and seller session tokens + RBAC credentials", () => {
  beforeAll(() => {
    ORIGINAL_USERS_BACKUP = fs.existsSync(USERS_FILE)
      ? fs.readFileSync(USERS_FILE, "utf-8")
      : null;
    ORIGINAL_SESSIONS_BACKUP = fs.existsSync(SESSIONS_FILE)
      ? fs.readFileSync(SESSIONS_FILE, "utf-8")
      : null;
  });

  afterAll(() => {
    if (ORIGINAL_USERS_BACKUP !== null) {
      fs.writeFileSync(USERS_FILE, ORIGINAL_USERS_BACKUP, { encoding: "utf-8", mode: 0o600 });
    } else if (fs.existsSync(USERS_FILE)) {
      fs.unlinkSync(USERS_FILE);
    }
    if (ORIGINAL_SESSIONS_BACKUP !== null) {
      fs.writeFileSync(SESSIONS_FILE, ORIGINAL_SESSIONS_BACKUP, { encoding: "utf-8", mode: 0o600 });
    } else if (fs.existsSync(SESSIONS_FILE)) {
      fs.unlinkSync(SESSIONS_FILE);
    }
    resetUsersStoreForTests();
    resetSessionsForTests();
  });

  beforeEach(() => {
    process.env.ADMIN_EMAIL = "admin@biaziniveiculos.com.br";
    process.env.ADMIN_PASSWORD = "TestStrong#Password2026";
    process.env.AUTH_SECRET = "test-secret-with-at-least-32-characters-1234";
    resetSessionsForTests();
    resetUsersStoreForTests();
    if (fs.existsSync(SESSIONS_FILE)) {
      fs.unlinkSync(SESSIONS_FILE);
    }
    if (fs.existsSync(USERS_FILE)) {
      fs.unlinkSync(USERS_FILE);
    }
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    resetSessionsForTests();
    resetUsersStoreForTests();
    if (fs.existsSync(SESSIONS_FILE)) {
      fs.unlinkSync(SESSIONS_FILE);
    }
    if (fs.existsSync(USERS_FILE)) {
      fs.unlinkSync(USERS_FILE);
    }
  });

  it("signs, persists (hashed), and verifies a valid admin token", () => {
    const token = createSessionToken("admin@biaziniveiculos.com.br", "Vitest Agent");
    const session = verifySessionToken(token);
    expect(session?.email).toBe("admin@biaziniveiculos.com.br");
    expect(session?.role).toBe("admin");
    expect(session?.expiresAt).toBeGreaterThan(Date.now());

    // Ensure raw token is never stored in disk file
    const rawFile = fs.readFileSync(SESSIONS_FILE, "utf-8");
    expect(rawFile).not.toContain(token);
    expect(rawFile).toContain("idHash");
  });

  it("creates and verifies a seller session keeping role = vendedor", () => {
    createUser({
      name: "Vendedor Teste",
      email: "vendedor.teste@biaziniveiculos.com.br",
      password: "SellerStrongPassword#2026",
      role: "vendedor",
    });

    const verified = verifyUserCredentials(
      "vendedor.teste@biaziniveiculos.com.br",
      "SellerStrongPassword#2026"
    );
    expect(verified).not.toBeNull();
    expect(verified?.role).toBe("vendedor");

    // Seller must not pass admin-only helper
    expect(
      verifyAdminCredentials("vendedor.teste@biaziniveiculos.com.br", "SellerStrongPassword#2026")
    ).toBeNull();

    const token = createSessionToken(verified!);
    const session = verifySessionToken(token);
    expect(session?.role).toBe("vendedor");
    expect(session?.name).toBe("Vendedor Teste");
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

  it("verifies valid credentials and rejects invalid ones", () => {
    expect(
      verifyAdminCredentials("admin@biaziniveiculos.com.br", "TestStrong#Password2026")
    ).toEqual({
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
