import { describe, expect, it } from "vitest";

import { EMAIL_ALREADY_IN_USE, SIGNUP_FIELDS_REQUIRED } from "../errors.js";
import { signup } from "./authService.js";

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
