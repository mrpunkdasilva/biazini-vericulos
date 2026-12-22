import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { verifyUserCredentials } from "@/lib/auth";
import {
  createUser,
  deleteUser,
  findUserByEmail,
  hashPassword,
  listUsers,
  resetUsersStoreForTests,
  touchUserLastLogin,
  updateUser,
  verifyPasswordHash,
} from "@/lib/users";
import { validateCreateUserInput, validateUpdateUserInput } from "@/lib/validation";

const USERS_FILE = path.join(process.cwd(), "data", "users.json");
let ORIGINAL_USERS_BACKUP: string | null = null;

describe("multi-tenant users store, scrypt hashing, and validation", () => {
  beforeAll(() => {
    ORIGINAL_USERS_BACKUP = fs.existsSync(USERS_FILE)
      ? fs.readFileSync(USERS_FILE, "utf-8")
      : null;
  });

  afterAll(() => {
    if (ORIGINAL_USERS_BACKUP !== null) {
      fs.writeFileSync(USERS_FILE, ORIGINAL_USERS_BACKUP, { encoding: "utf-8", mode: 0o600 });
    } else if (fs.existsSync(USERS_FILE)) {
      fs.unlinkSync(USERS_FILE);
    }
    resetUsersStoreForTests();
  });

  beforeEach(() => {
    resetUsersStoreForTests();
    if (fs.existsSync(USERS_FILE)) {
      fs.unlinkSync(USERS_FILE);
    }
  });

  afterEach(() => {
    resetUsersStoreForTests();
    if (fs.existsSync(USERS_FILE)) {
      fs.unlinkSync(USERS_FILE);
    }
  });

  it("hashes and verifies passwords with scrypt using unique salts", () => {
    const hashA = hashPassword("StrongPass@2026");
    const hashB = hashPassword("StrongPass@2026");
    expect(hashA).not.toBe(hashB);
    expect(verifyPasswordHash("StrongPass@2026", hashA)).toBe(true);
    expect(verifyPasswordHash("wrong-pass", hashA)).toBe(false);
  });

  it("creates, lists without exposing passwordHash, resets password, tracks login, disables, and deletes users", () => {
    const created = createUser({
      name: "Carlos Vendedor",
      email: "Carlos@BiaziniVeiculos.com.br",
      password: "Password@123",
      role: "vendedor",
      phone: "(11) 99999-0000",
      unit: "Matriz Franco da Rocha",
      notes: "Turno manhã",
    });

    expect(created.email).toBe("carlos@biaziniveiculos.com.br");
    expect(created.phone).toBe("(11) 99999-0000");
    expect(created.unit).toBe("Matriz Franco da Rocha");
    expect("passwordHash" in created).toBe(false);

    const listed = listUsers();
    expect(listed).toHaveLength(1);
    expect(listed[0].role).toBe("vendedor");

    // Active seller authenticates normally and tracks lastLoginAt
    expect(
      verifyUserCredentials("carlos@biaziniveiculos.com.br", "Password@123")?.role
    ).toBe("vendedor");
    touchUserLastLogin("carlos@biaziniveiculos.com.br");
    expect(findUserByEmail("carlos@biaziniveiculos.com.br")?.lastLoginAt).toBeTruthy();

    // Admin resets seller password and updates details
    const resetResult = updateUser(created.id, {
      password: "NewResetPass@2026",
      unit: "Loja 2 — Centro",
    });
    expect(resetResult?.unit).toBe("Loja 2 — Centro");
    expect(
      verifyUserCredentials("carlos@biaziniveiculos.com.br", "Password@123")
    ).toBeNull();
    expect(
      verifyUserCredentials("carlos@biaziniveiculos.com.br", "NewResetPass@2026")?.role
    ).toBe("vendedor");

    // Deactivated seller cannot authenticate
    const disabled = updateUser(created.id, { active: false });
    expect(disabled?.active).toBe(false);
    expect(
      verifyUserCredentials("carlos@biaziniveiculos.com.br", "NewResetPass@2026")
    ).toBeNull();

    // Prevent duplicate email
    expect(() =>
      createUser({
        name: "Outro",
        email: "carlos@biaziniveiculos.com.br",
        password: "Password@123",
        role: "vendedor",
      })
    ).toThrow();

    expect(deleteUser(created.id)).toBe(true);
    expect(findUserByEmail("carlos@biaziniveiculos.com.br")).toBeUndefined();
  });

  it("validates create and update user payloads", () => {
    expect(
      validateCreateUserInput({
        name: "Maria Silva",
        email: "maria@biaziniveiculos.com.br",
        password: "StrongPassword123",
        role: "vendedor",
      }).ok
    ).toBe(true);

    expect(
      validateCreateUserInput({
        name: "A",
        email: "invalid",
        password: "123",
      }).ok
    ).toBe(false);

    expect(validateUpdateUserInput({}).ok).toBe(false);
    expect(validateUpdateUserInput({ active: false }).ok).toBe(true);
  });
});
