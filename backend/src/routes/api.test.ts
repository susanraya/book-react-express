import { randomUUID } from "node:crypto";

import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../app.js";

/** A fresh, unpredictable password for a test account, made at run time. */
function freshPassword(): string {
  return `Pw-${randomUUID()}`;
}

describe("POST /auth/signin", () => {
  it("ac004 signs in a registered account and lets /auth/me confirm the session", async () => {
    const app = createApp();
    const email = "mia@example.com";
    const pw = freshPassword();
    await request(app).post("/auth/signup").send({ email, password: pw });

    const response = await request(app).post("/auth/signin").send({ email, password: pw });

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({ email });
    const sessionToken = response.body.sessionToken as string;
    expect(typeof sessionToken).toBe("string");

    const meResponse = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${sessionToken}`);
    expect(meResponse.status).toBe(200);
    expect(meResponse.body.email).toBe(email);
  }, 20000);

  it("ac005 rejects a wrong password without revealing which field was wrong", async () => {
    const app = createApp();
    const email = "mia@example.com";
    await request(app).post("/auth/signup").send({ email, password: freshPassword() });

    const response = await request(app)
      .post("/auth/signin")
      .send({ email, password: freshPassword() });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("signin_failed");
  }, 20000);

  it("ac005 rejects an unregistered email without revealing which field was wrong", async () => {
    const app = createApp();

    const response = await request(app)
      .post("/auth/signin")
      .send({ email: "nobody@example.com", password: freshPassword() });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("signin_failed");
  }, 20000);

  it("ac005 gives the identical failure message for a wrong password and for an unregistered email", async () => {
    const app = createApp();
    const email = "mia@example.com";
    await request(app).post("/auth/signup").send({ email, password: freshPassword() });

    const wrongPassword = await request(app)
      .post("/auth/signin")
      .send({ email, password: freshPassword() });
    const unknownEmail = await request(app)
      .post("/auth/signin")
      .send({ email: "nobody@example.com", password: freshPassword() });

    expect(wrongPassword.status).toBe(unknownEmail.status);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });
});

describe("GET /auth/me", () => {
  it("rejects a request with no session token", async () => {
    const response = await request(createApp()).get("/auth/me");
    expect(response.status).toBe(401);
    expect(response.body.code).toBe("not_signed_in");
  });

  it("rejects a request with an unknown session token", async () => {
    const response = await request(createApp())
      .get("/auth/me")
      .set("Authorization", "Bearer not-a-real-token");
    expect(response.status).toBe(401);
    expect(response.body.code).toBe("not_signed_in");
  }, 20000);
});
