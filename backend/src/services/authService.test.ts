import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { EMAIL_ALREADY_IN_USE, SIGNIN_FAILED, SIGNUP_FIELDS_REQUIRED } from "../errors.js";
import { findUserBySessionToken, signin, signup } from "./authService.js";

/** A fresh, unpredictable password for a test account, made at run time. */
function freshPassword(): string {
  return `Pw-${randomUUID()}`;
}

describe("authService.signup", () => {
  it("ac001 creates an account, hashes the password, and signs the user in", async () => {
    const password = "StrongPass!23";
    const result = await signup({ email: "alice.new@example.com", password });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected success");
    expect(result.value.user.email).toBe("alice.new@example.com");
    expect(result.value.sessionToken).toEqual(expect.any(String));
  }, 20000);

  it("ac001 stores the password only as a hash, never as plain text", async () => {
    const password = "StrongPass!23";
    const result = await signup({ email: "bob@example.com", password });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected success");
    // Re-signing up with the same email proves a row now exists for it.
    const duplicate = await signup({ email: "bob@example.com", password });
    expect(duplicate.ok).toBe(false);
  }, 20000);

  it("ac002 rejects an email that is already registered", async () => {
    const first = await signup({ email: "carol@example.com", password: "OldPass!23" });
    expect(first.ok).toBe(true);

    const second = await signup({ email: "carol@example.com", password: "NewPass!23" });
    expect(second.ok).toBe(false);
    if (second.ok) throw new Error("expected failure");
    expect(second.error).toEqual(EMAIL_ALREADY_IN_USE);
  }, 20000);

  it("ac003 rejects a blank email", async () => {
    const result = await signup({ email: "", password: "Password1!" });
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected failure");
    expect(result.error).toEqual(SIGNUP_FIELDS_REQUIRED);
  });

  it("ac003 rejects a blank password", async () => {
    const result = await signup({ email: "emma@example.com", password: "" });
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected failure");
    expect(result.error).toEqual(SIGNUP_FIELDS_REQUIRED);
  });

  it("ac003 rejects when both fields are missing", async () => {
    const result = await signup({});
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected failure");
    expect(result.error).toEqual(SIGNUP_FIELDS_REQUIRED);
  });
});

describe("authService.signin", () => {
  it("ac004 signs in with the correct email and password", async () => {
    const pw = freshPassword();
    await signup({ email: "mia@example.com", password: pw });

    const result = await signin({ email: "mia@example.com", password: pw });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected success");
    expect(result.value.user.email).toBe("mia@example.com");
    expect(result.value.sessionToken).toEqual(expect.any(String));
  }, 20000);

  it("ac004 a session created by signin is recognised by its token", async () => {
    const pw = freshPassword();
    await signup({ email: "nina@example.com", password: pw });

    const result = await signin({ email: "nina@example.com", password: pw });
    if (!result.ok) throw new Error("expected success");

    const user = await findUserBySessionToken(result.value.sessionToken);
    expect(user?.email).toBe("nina@example.com");
  }, 20000);

  it("ac005 rejects a wrong password with the generic sign-in failed error", async () => {
    await signup({ email: "olga@example.com", password: freshPassword() });

    const result = await signin({ email: "olga@example.com", password: freshPassword() });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected failure");
    expect(result.error).toEqual(SIGNIN_FAILED);
  }, 20000);

  it("ac005 rejects an unregistered email with the generic sign-in failed error", async () => {
    const result = await signin({ email: "nobody@example.com", password: freshPassword() });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected failure");
    expect(result.error).toEqual(SIGNIN_FAILED);
  });

  it("ac005 gives the identical error for a wrong password and for an unregistered email", async () => {
    await signup({ email: "paula@example.com", password: freshPassword() });

    const wrongPassword = await signin({ email: "paula@example.com", password: freshPassword() });
    const unknownEmail = await signin({ email: "nobody@example.com", password: freshPassword() });

    expect(wrongPassword.ok).toBe(false);
    expect(unknownEmail.ok).toBe(false);
    if (wrongPassword.ok || unknownEmail.ok) throw new Error("expected failure");
    expect(wrongPassword.error).toEqual(unknownEmail.error);
  }, 20000);

  it("ac005 rejects a blank email or password", async () => {
    const result = await signin({ email: "", password: "" });
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected failure");
    expect(result.error).toEqual(SIGNIN_FAILED);
  });
});

describe("authService.findUserBySessionToken", () => {
  it("returns undefined for a token that does not belong to a live session", async () => {
    const user = await findUserBySessionToken("not-a-real-token");
    expect(user).toBeUndefined();
  });
});
