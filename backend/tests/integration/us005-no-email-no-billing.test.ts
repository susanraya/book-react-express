import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

/** None of these words, nor "verify"/"verification"/"reset", should ever appear in a response body. */
function assertNoPaymentOrPlanOrBilling(body: unknown): void {
  const text = JSON.stringify(body ?? {}).toLowerCase();
  expect(text).not.toMatch(/payment/);
  expect(text).not.toMatch(/\bplan\b/);
  expect(text).not.toMatch(/billing/);
}

describe("US-005 no password-reset or email flow", () => {
  it("TC-044 New account works instantly with no email verification gate", async () => {
    const app = createApp();
    const email = "dana.reader@example.com";
    const pw = "N3wUser$2026";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });

    expect(signupResponse.status).toBe(201);
    expect(signupResponse.body.user).toEqual({ email });
    const bodyText = JSON.stringify(signupResponse.body).toLowerCase();
    expect(bodyText).not.toMatch(/pending/);
    expect(bodyText).not.toMatch(/verif/);

    const sessionToken = signupResponse.body.sessionToken as string;
    expect(typeof sessionToken).toBe("string");
    expect(sessionToken.length).toBeGreaterThan(0);

    const meResponse = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.email).toBe(email);
    const meBodyText = JSON.stringify(meResponse.body).toLowerCase();
    expect(meBodyText).not.toMatch(/pending/);
    expect(meBodyText).not.toMatch(/verif/);
  });

  it("TC-045 Wrong password gives a generic failure with no reset hint", async () => {
    const app = createApp();
    const email = "alice.carter@example.com";
    const pw = "Secr3tPass!1";
    const wrongPw = "WrongPass1!";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signupResponse.status).toBe(201);

    const signinResponse = await request(app)
      .post("/auth/signin")
      .send({ email, password: wrongPw });

    expect(signinResponse.status).toBeGreaterThanOrEqual(400);
    expect(signinResponse.body.message).toBeDefined();
    expect(signinResponse.body.message).not.toMatch(/password/i);
    expect(signinResponse.body.message).not.toMatch(/email/i);

    const bodyText = JSON.stringify(signinResponse.body).toLowerCase();
    expect(bodyText).not.toMatch(/reset/);
    expect(bodyText).not.toMatch(/token/);
    expect(signinResponse.body.sessionToken).toBeUndefined();
  });

  it("TC-048 Full account and shelf lifecycle never asks for payment", async () => {
    const app = createApp();
    const email = "liam.walker@example.com";
    const pw = "StrongPwd#77";
    const shelfName = "Mystery Reads";
    const title = "The Silent Patient";
    const author = "Alex Michaelides";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signupResponse.status).toBe(201);
    assertNoPaymentOrPlanOrBilling(signupResponse.body);
    const sessionToken = signupResponse.body.sessionToken as string;
    expect(typeof sessionToken).toBe("string");
    expect(sessionToken.length).toBeGreaterThan(0);

    const shelfResponse = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${sessionToken}`)
      .send({ name: shelfName });
    expect(shelfResponse.status).toBe(201);
    assertNoPaymentOrPlanOrBilling(shelfResponse.body);
    const shelfId = shelfResponse.body.id as string;
    expect(typeof shelfId).toBe("string");
    expect(shelfId.length).toBeGreaterThan(0);

    const bookResponse = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${sessionToken}`)
      .send({ title, author });
    expect(bookResponse.status).toBe(201);
    assertNoPaymentOrPlanOrBilling(bookResponse.body);
    const bookId = bookResponse.body.id as string;
    expect(typeof bookId).toBe("string");
    expect(bookId.length).toBeGreaterThan(0);

    const markReadResponse = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${sessionToken}`)
      .send({ read: true });
    expect(markReadResponse.status).toBe(200);
    assertNoPaymentOrPlanOrBilling(markReadResponse.body);

    const deleteBookResponse = await request(app)
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${sessionToken}`);
    expect(deleteBookResponse.status).toBe(200);
    assertNoPaymentOrPlanOrBilling(deleteBookResponse.body);

    const deleteShelfResponse = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${sessionToken}`);
    expect(deleteShelfResponse.status).toBe(200);
    assertNoPaymentOrPlanOrBilling(deleteShelfResponse.body);
  });
});
