import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-006 see only my own shelves and books", () => {
  it("TC-025 Listing shelves returns only the caller's own shelves", async () => {
    const app = createApp();
    const alicePw = "Password123!";
    const bobPw = "Password123!";

    const aliceSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignup.status).toBe(201);
    const aliceSignupToken = aliceSignup.body.sessionToken as string;

    const fictionShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceSignupToken}`)
      .send({ name: "Fiction" });
    expect(fictionShelf.status).toBe(201);

    const sciFiShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceSignupToken}`)
      .send({ name: "Sci-Fi" });
    expect(sciFiShelf.status).toBe(201);

    const bobSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignup.status).toBe(201);
    const bobSignupToken = bobSignup.body.sessionToken as string;

    const cookingShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${bobSignupToken}`)
      .send({ name: "Cooking" });
    expect(cookingShelf.status).toBe(201);

    const aliceSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignin.status).toBe(200);
    const aliceToken = aliceSignin.body.sessionToken as string;
    expect(typeof aliceToken).toBe("string");
    expect(aliceToken.length).toBeGreaterThan(0);

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(shelvesResponse.status).toBe(200);
    const names = (shelvesResponse.body.shelves as Array<{ name: string }>).map((s) => s.name);
    expect(names.sort()).toEqual(["Fiction", "Sci-Fi"]);
    expect(names).not.toContain("Cooking");
  });

  it("TC-026 Renaming another person's shelf is refused as not-found", async () => {
    const app = createApp();
    const alicePw = "Password123!";
    const bobPw = "Password123!";

    const aliceSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignup.status).toBe(201);

    const bobSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignup.status).toBe(201);
    const bobSignupToken = bobSignup.body.sessionToken as string;

    const cookingShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${bobSignupToken}`)
      .send({ name: "Cooking" });
    expect(cookingShelf.status).toBe(201);
    const bobShelfId = cookingShelf.body.id as string;
    expect(typeof bobShelfId).toBe("string");
    expect(bobShelfId.length).toBeGreaterThan(0);

    const aliceSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignin.status).toBe(200);
    const aliceToken = aliceSignin.body.sessionToken as string;

    const renameResponse = await request(app)
      .patch(`/shelves/${bobShelfId}`)
      .set("Authorization", `Bearer ${aliceToken}`)
      .send({ name: "Hacked" });

    expect(renameResponse.status).toBe(404);
    expect(renameResponse.body.name).toBeUndefined();
    expect(renameResponse.body.id).toBeUndefined();

    const bobSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignin.status).toBe(200);
    const bobToken = bobSignin.body.sessionToken as string;

    const bobShelves = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${bobToken}`);

    expect(bobShelves.status).toBe(200);
    const bobShelf = (bobShelves.body.shelves as Array<{ id: string; name: string }>).find(
      (s) => s.id === bobShelfId,
    );
    expect(bobShelf?.name).toBe("Cooking");
  });

  it("TC-027 Deleting another person's shelf is refused as not-found", async () => {
    const app = createApp();
    const alicePw = "Password123!";
    const bobPw = "Password123!";

    const aliceSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignup.status).toBe(201);

    const bobSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignup.status).toBe(201);
    const bobSignupToken = bobSignup.body.sessionToken as string;

    const cookingShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${bobSignupToken}`)
      .send({ name: "Cooking" });
    expect(cookingShelf.status).toBe(201);
    const bobShelfId = cookingShelf.body.id as string;

    const bobBook = await request(app)
      .post(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobSignupToken}`)
      .send({ title: "Salt Fat Acid Heat", author: "Samin Nosrat" });
    expect(bobBook.status).toBe(201);

    const aliceSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignin.status).toBe(200);
    const aliceToken = aliceSignin.body.sessionToken as string;

    const deleteResponse = await request(app)
      .delete(`/shelves/${bobShelfId}`)
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(deleteResponse.status).toBe(404);

    const bobSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignin.status).toBe(200);
    const bobToken = bobSignin.body.sessionToken as string;

    const booksResponse = await request(app)
      .get(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobToken}`);

    expect(booksResponse.status).toBe(200);
    const titles = (booksResponse.body.books as Array<{ title: string }>).map((b) => b.title);
    expect(titles).toContain("Salt Fat Acid Heat");
  });

  it("TC-029 Listing books on an owned shelf returns only that shelf's books", async () => {
    const app = createApp();
    const alicePw = "Password123!";

    const aliceSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignup.status).toBe(201);
    const aliceSignupToken = aliceSignup.body.sessionToken as string;

    const fictionShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceSignupToken}`)
      .send({ name: "Fiction" });
    expect(fictionShelf.status).toBe(201);
    const fictionShelfId = fictionShelf.body.id as string;

    const duneBook = await request(app)
      .post(`/shelves/${fictionShelfId}/books`)
      .set("Authorization", `Bearer ${aliceSignupToken}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(duneBook.status).toBe(201);

    const foundationBook = await request(app)
      .post(`/shelves/${fictionShelfId}/books`)
      .set("Authorization", `Bearer ${aliceSignupToken}`)
      .send({ title: "Foundation", author: "Isaac Asimov" });
    expect(foundationBook.status).toBe(201);

    const sciFiShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceSignupToken}`)
      .send({ name: "Sci-Fi" });
    expect(sciFiShelf.status).toBe(201);
    const sciFiShelfId = sciFiShelf.body.id as string;

    const hyperionBook = await request(app)
      .post(`/shelves/${sciFiShelfId}/books`)
      .set("Authorization", `Bearer ${aliceSignupToken}`)
      .send({ title: "Hyperion", author: "Dan Simmons" });
    expect(hyperionBook.status).toBe(201);

    const aliceSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignin.status).toBe(200);
    const aliceToken = aliceSignin.body.sessionToken as string;

    const booksResponse = await request(app)
      .get(`/shelves/${fictionShelfId}/books`)
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(booksResponse.status).toBe(200);
    const titles = (booksResponse.body.books as Array<{ title: string }>).map((b) => b.title);
    expect(titles.sort()).toEqual(["Dune", "Foundation"]);
    expect(titles).not.toContain("Hyperion");
  });

  it("TC-030 Listing books on another person's shelf is refused as not-found", async () => {
    const app = createApp();
    const alicePw = "Password123!";
    const bobPw = "Password123!";

    const aliceSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignup.status).toBe(201);

    const bobSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignup.status).toBe(201);
    const bobSignupToken = bobSignup.body.sessionToken as string;

    const cookingShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${bobSignupToken}`)
      .send({ name: "Cooking" });
    expect(cookingShelf.status).toBe(201);
    const bobShelfId = cookingShelf.body.id as string;

    const bobBook = await request(app)
      .post(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobSignupToken}`)
      .send({ title: "Salt Fat Acid Heat", author: "Samin Nosrat" });
    expect(bobBook.status).toBe(201);

    const aliceSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignin.status).toBe(200);
    const aliceToken = aliceSignin.body.sessionToken as string;

    const booksResponse = await request(app)
      .get(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(booksResponse.status).toBe(404);
    expect(booksResponse.body.books).toBeUndefined();
  });

  it("TC-032 Changing or deleting another person's book is refused as not-found", async () => {
    const app = createApp();
    const alicePw = "Password123!";
    const bobPw = "Password123!";

    const aliceSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignup.status).toBe(201);

    const bobSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignup.status).toBe(201);
    const bobSignupToken = bobSignup.body.sessionToken as string;

    const cookingShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${bobSignupToken}`)
      .send({ name: "Cooking" });
    expect(cookingShelf.status).toBe(201);
    const bobShelfId = cookingShelf.body.id as string;

    const bobBook = await request(app)
      .post(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobSignupToken}`)
      .send({ title: "Salt Fat Acid Heat", author: "Samin Nosrat" });
    expect(bobBook.status).toBe(201);
    const bobBookId = bobBook.body.id as string;
    expect(typeof bobBookId).toBe("string");
    expect(bobBookId.length).toBeGreaterThan(0);

    const aliceSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignin.status).toBe(200);
    const aliceToken = aliceSignin.body.sessionToken as string;

    const patchResponse = await request(app)
      .patch(`/books/${bobBookId}`)
      .set("Authorization", `Bearer ${aliceToken}`)
      .send({ status: "read" });

    expect(patchResponse.status).toBe(404);
    expect(patchResponse.body.status).toBeUndefined();
    expect(patchResponse.body.id).toBeUndefined();

    const deleteResponse = await request(app)
      .delete(`/books/${bobBookId}`)
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(deleteResponse.status).toBe(404);
    expect(deleteResponse.body.id).toBeUndefined();

    const bobSignin = await request(app)
      .post("/auth/signin")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignin.status).toBe(200);
    const bobToken = bobSignin.body.sessionToken as string;

    const booksResponse = await request(app)
      .get(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobToken}`);

    expect(booksResponse.status).toBe(200);
    const bobBookEntry = (
      booksResponse.body.books as Array<{ id: string; title: string; status: string }>
    ).find((b) => b.id === bobBookId);
    expect(bobBookEntry?.title).toBe("Salt Fat Acid Heat");
    expect(bobBookEntry?.status).toBe("not-read");
  });
});
