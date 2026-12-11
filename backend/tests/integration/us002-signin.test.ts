import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-002 sign in to an existing account", () => {
  it("TC-018 sign in with correct email and password", async () => {
    const app = createApp();
    const email = "mia@example.com";
    const pw = "Passw0rd!1";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signupResponse.status).toBe(201);

    const signinResponse = await request(app).post("/auth/signin").send({ email, password: pw });

    expect(signinResponse.status).toBe(200);
    const sessionToken = signinResponse.body.sessionToken as string;
    expect(typeof sessionToken).toBe("string");
    expect(sessionToken.length).toBeGreaterThan(0);

    const meResponse = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.email).toBe(email);
  });

  it("TC-020 sign in fails with wrong password", async () => {
    const app = createApp();
    const email = "mia@example.com";
    const pw = "Passw0rd!1";
    const wrongPw = "WrongPass!99";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signupResponse.status).toBe(201);

    const signinResponse = await request(app)
      .post("/auth/signin")
      .send({ email, password: wrongPw });

    expect(signinResponse.status).toBeGreaterThanOrEqual(400);
    expect(signinResponse.body.message).toBeDefined();
    expect(signinResponse.body.message).not.toMatch(/password/i);
    expect(signinResponse.body.message).not.toMatch(/email/i);
  });

  it("TC-021 sign in fails with unregistered email", async () => {
    const app = createApp();
    const email = "nobody@example.com";
    const pw = "SomePass!12";

    const signinResponse = await request(app).post("/auth/signin").send({ email, password: pw });

    expect(signinResponse.status).toBeGreaterThanOrEqual(400);
    expect(signinResponse.body.message).toBeDefined();
    expect(signinResponse.body.message).not.toMatch(/password/i);
    expect(signinResponse.body.message).not.toMatch(/email/i);
  });

  it("TC-022 wrong-email and wrong-password failures return the identical message", async () => {
    const app = createApp();
    const registeredEmail = "mia@example.com";
    const pw = "Passw0rd!1";
    const wrongPw = "WrongPass!99";
    const unregisteredEmail = "nobody@example.com";

    const signupResponse = await request(app)
      .post("/auth/signup")
      .send({ email: registeredEmail, password: pw });
    expect(signupResponse.status).toBe(201);

    const wrongPasswordAttempt = await request(app)
      .post("/auth/signin")
      .send({ email: registeredEmail, password: wrongPw });

    const wrongEmailAttempt = await request(app)
      .post("/auth/signin")
      .send({ email: unregisteredEmail, password: wrongPw });

    expect(wrongPasswordAttempt.status).toBe(wrongEmailAttempt.status);
    expect(wrongPasswordAttempt.body.message).toBe(wrongEmailAttempt.body.message);
  });
});
