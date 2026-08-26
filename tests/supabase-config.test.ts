import { describe, expect, it } from "vitest";

describe("Supabase public client configuration", () => {
  it("can read the Supabase authentication settings using the configured public key", async () => {
    const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    expect(url).toMatch(/^https:\/\/.+/);
    expect(anonKey).toBeTruthy();

    const response = await fetch(`${url!.replace(/\/$/, "")}/auth/v1/settings`, {
      headers: { apikey: anonKey! },
    });

    expect(response.status).toBe(200);
    const settings = await response.json();
    expect(settings).toBeTypeOf("object");
  }, 20_000);
});
