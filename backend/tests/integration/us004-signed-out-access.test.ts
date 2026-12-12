import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-004 signed-out visitors see only the sign-in page", () => {
  it("TC-007 Listing shelves without being signed in is rejected", async () => {
    const app = createApp();

    const shelvesResponse = await request(app).get("/shelves");

    expect(shelvesResponse.status).toBe(401);
    expect(shelvesResponse.body.shelves).toBeUndefined();
  });

  it("TC-008 Listing a shelf's books without being signed in is rejected", async () => {
    const app = createApp();
    const email = "alice@example.com";
    const pw = "Passw0rd!2";
    const shelfName = "Fiction";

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

    const bookResponse = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${sessionToken}`)
      .send({ title: "A Tale", author: "Someone" });
    expect(bookResponse.status).toBe(201);

    const booksResponse = await request(app).get(`/shelves/${shelfId}/books`);

    expect(booksResponse.status).toBe(401);
    expect(booksResponse.body.books).toBeUndefined();
  });

  it("TC-010 Actions after sign-out are rejected", async () => {
    const app = createApp();
    const email = "bob@example.com";
    const pw = "Passw0rd1!";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signupResponse.status).toBe(201);

    const signinResponse = await request(app).post("/auth/signin").send({ email, password: pw });
    expect(signinResponse.status).toBe(200);
    const sessionToken = signinResponse.body.sessionToken as string;
    expect(typeof sessionToken).toBe("string");
    expect(sessionToken.length).toBeGreaterThan(0);

    const signoutResponse = await request(app)
      .post("/auth/signout")
      .set("Authorization", `Bearer ${sessionToken}`);
    expect(signoutResponse.status).toBe(200);

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(shelvesResponse.status).toBe(401);
    expect(shelvesResponse.body.shelves).toBeUndefined();
  });

  it("TC-011 Creating a shelf with an expired session token is rejected", async () => {
    const app = createApp();
    const expiredToken = "expired-token-123";
    const shelfName = "Travel";

    const shelfResponse = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${expiredToken}`)
      .send({ name: shelfName });

    expect(shelfResponse.status).toBe(401);
    expect(shelfResponse.body.id).toBeUndefined();

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${expiredToken}`);
    expect(shelvesResponse.status).toBe(401);
    expect(shelvesResponse.body.shelves).toBeUndefined();
  });
});
