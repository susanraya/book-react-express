import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-003 sign out and end the session", () => {
  it("TC-013 Sign out ends the session and revokes the token", async () => {
    const app = createApp();
    const email = "dana.c1@example.com";
    const pw = "Secur3Pass!1";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signupResponse.status).toBe(201);
    const sessionToken = signupResponse.body.sessionToken as string;
    expect(typeof sessionToken).toBe("string");
    expect(sessionToken.length).toBeGreaterThan(0);

    const signoutResponse = await request(app)
      .post("/auth/signout")
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(signoutResponse.status).toBe(200);

    const meResponse = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(meResponse.status).toBe(401);
    expect(meResponse.body.user).toBeUndefined();
  });

  it("TC-015 Signing out without a valid session is rejected", async () => {
    const app = createApp();

    const signoutResponse = await request(app)
      .post("/auth/signout")
      .set("Authorization", "Bearer invalid-or-missing-token");

    expect(signoutResponse.status).toBe(401);
    expect(signoutResponse.body.signedOut).toBeUndefined();
  });

  it("TC-016 After sign-out, shelf and book data cannot be fetched with the old token", async () => {
    const app = createApp();
    const email = "frank.c4@example.com";
    const pw = "Secur3Pass!1";
    const shelfName = "Fantasy";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signupResponse.status).toBe(201);
    const sessionToken = signupResponse.body.sessionToken as string;

    const shelfResponse = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${sessionToken}`)
      .send({ name: shelfName });

    expect(shelfResponse.status).toBe(201);
    const shelfId = shelfResponse.body.id as string;
    expect(typeof shelfId).toBe("string");
    expect(shelfId.length).toBeGreaterThan(0);

    const signoutResponse = await request(app)
      .post("/auth/signout")
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(signoutResponse.status).toBe(200);

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(shelvesResponse.status).toBe(401);
    expect(shelvesResponse.body.shelves).toBeUndefined();

    const booksResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(booksResponse.status).toBe(401);
    expect(booksResponse.body.books).toBeUndefined();
  });
});
