import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  bearerToken,
  findUserBySessionToken,
  revokeSession,
} from "../../src/auth/session-service.js";
import { signup } from "../../src/services/authService.js";

/** A fresh, unpredictable password for a test account, made at run time. */
function freshPassword(): string {
  return `Pw-${randomUUID()}`;
}

describe("session-service.bearerToken", () => {
  it("ac006 reads the token out of a Bearer header", () => {
    expect(bearerToken("Bearer abc123")).toBe("abc123");
  });

  it("ac006 returns an empty string for a missing or malformed header", () => {
    expect(bearerToken(undefined)).toBe("");
    expect(bearerToken("abc123")).toBe("");
    expect(bearerToken("")).toBe("");
  });
});

describe("session-service.revokeSession", () => {
  it("ac006 ends a live session so its token no longer identifies a signed-in user", async () => {
    const result = await signup({ email: "dana.c1@example.com", password: freshPassword() });
    if (!result.ok) throw new Error("expected success");
    const token = result.value.sessionToken;

    const before = await findUserBySessionToken(token);
    expect(before?.email).toBe("dana.c1@example.com");

    const ended = await revokeSession(token);
    expect(ended).toBe(true);

    const after = await findUserBySessionToken(token);
    expect(after).toBeUndefined();
  }, 20000);

  it("ac006 revoking the same token twice reports the session already ended", async () => {
    const result = await signup({ email: "eli.c2@example.com", password: freshPassword() });
    if (!result.ok) throw new Error("expected success");
    const token = result.value.sessionToken;

    expect(await revokeSession(token)).toBe(true);
    expect(await revokeSession(token)).toBe(false);
  }, 20000);

  it("ac007 reports no session ended for a token that was never valid", async () => {
    const ended = await revokeSession("invalid-or-missing-token");
    expect(ended).toBe(false);
  });

  it("ac007 reports no session ended for an empty token", async () => {
    const ended = await revokeSession("");
    expect(ended).toBe(false);
  });
});

describe("session-service.findUserBySessionToken", () => {
  it("ac007 returns undefined for a revoked token, so no data can be fetched with it", async () => {
    const result = await signup({ email: "frank.c4@example.com", password: freshPassword() });
    if (!result.ok) throw new Error("expected success");
    const token = result.value.sessionToken;

    await revokeSession(token);

    const user = await findUserBySessionToken(token);
    expect(user).toBeUndefined();
  }, 20000);

  it("ac007 returns undefined for an empty token", async () => {
    const user = await findUserBySessionToken("");
    expect(user).toBeUndefined();
  });
});
