import { randomUUID } from "node:crypto";

import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";

import { requireAuth } from "../../src/auth/session-service.js";
import { signup } from "../../src/services/authService.js";

/** A fresh, unpredictable password for a test account, made at run time. */
function freshPassword(): string {
  return `Pw-${randomUUID()}`;
}

/** A minimal request carrying only the header `requireAuth` reads. */
function requestWith(authorization?: string): Request {
  return {
    header: (name: string) => (name.toLowerCase() === "authorization" ? authorization : undefined),
  } as unknown as Request;
}

/** A response double that records the status and body it was sent. */
function fakeResponse(): Response & { statusCode?: number; body?: unknown } {
  const res = {} as Response & { statusCode?: number; body?: unknown };
  res.status = vi.fn((code: number) => {
    res.statusCode = code;
    return res;
  }) as unknown as Response["status"];
  res.json = vi.fn((body: unknown) => {
    res.body = body;
    return res;
  }) as unknown as Response["json"];
  return res;
}

describe("requireAuth", () => {
  it("ac008 rejects a request with no Authorization header and never calls next", async () => {
    const req = requestWith(undefined);
    const res = fakeResponse();
    const next = vi.fn();

    await requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.body).toEqual({ code: "not_signed_in", message: expect.any(String) });
    expect(next).not.toHaveBeenCalled();
  });

  it("ac008 rejects a malformed Authorization header and never calls next", async () => {
    const req = requestWith("not-a-bearer-token");
    const res = fakeResponse();
    const next = vi.fn();

    await requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("ac009 rejects a token whose session has ended (revoked, as expiry does) and never calls next", async () => {
    const result = await signup({ email: "guard.c1@example.com", password: freshPassword() });
    if (!result.ok) throw new Error("expected success");
    const token = result.value.sessionToken;

    const req = requestWith(`Bearer ${token}`);
    const live = fakeResponse();
    const liveNext = vi.fn();
    await requireAuth(req, live, liveNext);
    expect(liveNext).toHaveBeenCalledTimes(1);

    const { revokeSession } = await import("../../src/auth/session-service.js");
    await revokeSession(token);

    const res = fakeResponse();
    const next = vi.fn();
    await requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.body).toEqual({ code: "not_signed_in", message: expect.any(String) });
    expect(next).not.toHaveBeenCalled();
  }, 20000);

  it("ac009 rejects a token that was never issued, the same as an expired one", async () => {
    const req = requestWith("Bearer expired-token-123");
    const res = fakeResponse();
    const next = vi.fn();

    await requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
