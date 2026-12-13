import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../app.js";

describe("POST /auth/signup", () => {
  it("ac001 creates an account and returns a signed-in session", async () => {
    const password = "StrongPass!23";
    const response = await request(createApp())
      .post("/auth/signup")
      .send({ email: "alice.new@example.com", password });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({ email: "alice.new@example.com" });
    expect(response.body.sessionToken).toEqual(expect.any(String));
  }, 20000);

  it("ac002 rejects an email already registered", async () => {
    const app = createApp();
    await request(app)
      .post("/auth/signup")
      .send({ email: "carol@example.com", password: "OldPass!23" });

    const response = await request(app)
      .post("/auth/signup")
      .send({ email: "carol@example.com", password: "NewPass!23" });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("email_already_in_use");
  }, 20000);

  it("ac003 rejects a blank email", async () => {
    const response = await request(createApp())
      .post("/auth/signup")
      .send({ email: "", password: "Password1!" });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("signup_fields_required");
  });

  it("ac003 rejects a blank password", async () => {
    const response = await request(createApp())
      .post("/auth/signup")
      .send({ email: "emma@example.com", password: "" });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("signup_fields_required");
  });
});
