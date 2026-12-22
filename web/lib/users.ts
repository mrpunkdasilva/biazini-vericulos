import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { AppUser, PublicUser, UserRole } from "@/lib/types";

function getUsersFilePath(): string {
  return path.join(
    process.env.BIAZINI_DATA_DIR || path.join(process.cwd(), "data"),
    "users.json"
  );
}

let memoryUsers: AppUser[] | null = null;

/**
 * Hashes a plain password using scrypt with a random 16-byte salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

/**
 * Verifies a password against a stored `salt:hash` using constant-time comparison.
 */
export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hexHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function toPublicUser(user: AppUser): PublicUser {
  const { passwordHash: _omitted, ...publicData } = user;
  return publicData;
}

function readUsers(): AppUser[] {
  const usersFilePath = getUsersFilePath();
  try {
    if (fs.existsSync(usersFilePath)) {
      const raw = fs.readFileSync(usersFilePath, "utf-8");
      const parsed = JSON.parse(raw) as AppUser[];
      memoryUsers = parsed;
      return parsed;
    }
    memoryUsers = [];
    return [];
  } catch {
    // Fallback to in-memory store in read-only environments
    return memoryUsers ?? [];
  }
}

function writeUsers(users: AppUser[]): void {
  memoryUsers = users;
  const usersFilePath = getUsersFilePath();
  try {
    fs.mkdirSync(path.dirname(usersFilePath), { recursive: true });
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2), {
      encoding: "utf-8",
      mode: 0o600,
    });
  } catch {
    // Keep memoryUsers active if filesystem is read-only
  }
}

export function resetUsersStoreForTests(): void {
  memoryUsers = null;
}

export function listUsers(): PublicUser[] {
  return readUsers()
    .map(toPublicUser)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function findUserByEmail(email: string): AppUser | undefined {
  const target = email.trim().toLowerCase();
  return readUsers().find((u) => u.email.toLowerCase() === target);
}

export function findUserById(id: string): AppUser | undefined {
  return readUsers().find((u) => u.id === id);
}

export function createUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  unit?: string;
  notes?: string;
}): PublicUser {
  const users = readUsers();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error("Já existe um usuário com este e-mail.");
  }

  const now = new Date().toISOString();
  const created: AppUser = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    email: normalizedEmail,
    role: input.role,
    passwordHash: hashPassword(input.password),
    active: true,
    phone: input.phone?.trim() || undefined,
    unit: input.unit?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  writeUsers([...users, created]);
  return toPublicUser(created);
}

export function updateUser(
  id: string,
  patch: {
    name?: string;
    active?: boolean;
    password?: string;
    role?: UserRole;
    phone?: string;
    unit?: string;
    notes?: string;
  }
): PublicUser | null {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;

  const current = users[idx];
  const updated: AppUser = {
    ...current,
    name: patch.name !== undefined ? patch.name.trim() : current.name,
    active: patch.active !== undefined ? patch.active : current.active,
    role: patch.role !== undefined ? patch.role : current.role,
    phone: patch.phone !== undefined ? patch.phone.trim() || undefined : current.phone,
    unit: patch.unit !== undefined ? patch.unit.trim() || undefined : current.unit,
    notes: patch.notes !== undefined ? patch.notes.trim() || undefined : current.notes,
    passwordHash: patch.password ? hashPassword(patch.password) : current.passwordHash,
    updatedAt: new Date().toISOString(),
  };

  const next = [...users];
  next[idx] = updated;
  writeUsers(next);
  return toPublicUser(updated);
}

/**
 * Records the timestamp of the user's most recent successful sign-in.
 */
export function touchUserLastLogin(email: string): void {
  const users = readUsers();
  const target = email.trim().toLowerCase();
  const idx = users.findIndex((u) => u.email.toLowerCase() === target);
  if (idx === -1) return;

  const next = [...users];
  next[idx] = {
    ...next[idx],
    lastLoginAt: new Date().toISOString(),
  };
  writeUsers(next);
}

export function deleteUser(id: string): boolean {
  const users = readUsers();
  const filtered = users.filter((u) => u.id !== id);
  if (filtered.length === users.length) return false;
  writeUsers(filtered);
  return true;
}
