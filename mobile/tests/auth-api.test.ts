import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("expo-constants", () => ({
  default: { expoConfig: {} },
}));

vi.mock("@/data/seed-vehicles", () => ({
  SEED_VEHICLES: [],
}));

import { apiLogin, DEMO_ACCOUNTS } from "../src/lib/api";

describe("apiLogin (API-first with offline mock fallback)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses the API response when the server is reachable", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          role: "admin",
          name: "Admin API",
          email: "admin@biaziniveiculos.com.br",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const result = await apiLogin(
      "https://api.example.com",
      "admin@biaziniveiculos.com.br",
      "secret"
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith(
      "https://api.example.com/api/auth/login",
      expect.objectContaining({ method: "POST" })
    );
    expect(result.ok).toBe(true);
    expect(result.offline).toBe(false);
    expect(result.session?.name).toBe("Admin API");
  });

  it("falls back to mock demo account when the API is unreachable", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network error"));

    const result = await apiLogin(
      "http://localhost:3101",
      DEMO_ACCOUNTS.vendedor.email,
      DEMO_ACCOUNTS.vendedor.password
    );

    expect(result.ok).toBe(true);
    expect(result.offline).toBe(true);
    expect(result.session?.role).toBe("vendedor");
  });

  it("returns API error directly when server is online and rejects credentials", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Senha incorreta." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    );

    const result = await apiLogin(
      "https://api.example.com",
      "admin@biaziniveiculos.com.br",
      "wrong"
    );

    expect(result.ok).toBe(false);
    expect(result.offline).toBe(false);
    expect(result.error).toBe("Senha incorreta.");
  });
});
