import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-007 another person's shelf or book returns not-found", () => {
  it("TC-040 All actions on another person's shelf return not-found", async () => {
    const app = createApp();
    const alicePw = "Password123!";
    const bobPw = "Password123!";

    const aliceSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignup.status).toBe(201);
    const aliceToken = aliceSignup.body.sessionToken as string;

    const classicsShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceToken}`)
      .send({ name: "Classics" });
    expect(classicsShelf.status).toBe(201);
    const shelfId = classicsShelf.body.id as string;
    expect(typeof shelfId).toBe("string");
    expect(shelfId.length).toBeGreaterThan(0);

    const bobSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignup.status).toBe(201);
    const bobToken = bobSignup.body.sessionToken as string;

    // Step 1: GET /shelves/:shelfId/books
    const listResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${bobToken}`);

    expect(listResponse.status).toBe(404);
    expect(listResponse.body.books).toBeUndefined();

    // Step 2: PATCH /shelves/:shelfId
    const renameResponse = await request(app)
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${bobToken}`)
      .send({ name: "Bob's Classics" });

    expect(renameResponse.status).toBe(404);
    expect(renameResponse.body.name).toBeUndefined();

    // Step 3: POST /shelves/:shelfId/books
    const addBookResponse = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${bobToken}`)
      .send({ title: "New Book", author: "Someone" });

    expect(addBookResponse.status).toBe(404);
    expect(addBookResponse.body.id).toBeUndefined();

    // Step 4: DELETE /shelves/:shelfId
    const deleteResponse = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${bobToken}`);

    expect(deleteResponse.status).toBe(404);
    expect(deleteResponse.body.deleted).toBeUndefined();

    // Post-conditions: the shelf still exists for Alice, unchanged, with no books added.
    const aliceShelves = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(aliceShelves.status).toBe(200);
    const aliceShelf = (aliceShelves.body.shelves as Array<{ id: string; name: string }>).find(
      (s) => s.id === shelfId,
    );
    expect(aliceShelf?.name).toBe("Classics");

    const aliceBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(aliceBooks.status).toBe(200);
    expect((aliceBooks.body.books as Array<{ title: string }>).length).toBe(0);
  });

  it("TC-042 All actions on another person's book return not-found", async () => {
    const app = createApp();
    const alicePw = "Password123!";
    const bobPw = "Password123!";

    const aliceSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "alice@example.com", password: alicePw });
    expect(aliceSignup.status).toBe(201);
    const aliceToken = aliceSignup.body.sessionToken as string;

    const classicsShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceToken}`)
      .send({ name: "Classics" });
    expect(classicsShelf.status).toBe(201);
    const shelfId = classicsShelf.body.id as string;

    const duneBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${aliceToken}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(duneBook.status).toBe(201);
    const bookId = duneBook.body.id as string;
    expect(typeof bookId).toBe("string");
    expect(bookId.length).toBeGreaterThan(0);

    const bobSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "bob@example.com", password: bobPw });
    expect(bobSignup.status).toBe(201);
    const bobToken = bobSignup.body.sessionToken as string;

    // Step 1: GET /shelves/:shelfId/books (shelf is Alice's, not Bob's)
    const listResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${bobToken}`);

    expect(listResponse.status).toBe(404);
    expect(listResponse.body.books).toBeUndefined();

    // Step 2: PATCH /books/:bookId
    const patchResponse = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${bobToken}`)
      .send({ read: true });

    expect(patchResponse.status).toBe(404);
    expect(patchResponse.body.status).toBeUndefined();

    // Step 3: DELETE /books/:bookId
    const deleteResponse = await request(app)
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${bobToken}`);

    expect(deleteResponse.status).toBe(404);
    expect(deleteResponse.body.deleted).toBeUndefined();

    // Post-conditions: the book still exists on Alice's shelf, still not-read, not deleted.
    const aliceBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(aliceBooks.status).toBe(200);
    const aliceBook = (
      aliceBooks.body.books as Array<{ id: string; title: string; author: string; status: string }>
    ).find((b) => b.id === bookId);
    expect(aliceBook?.title).toBe("Dune");
    expect(aliceBook?.author).toBe("Frank Herbert");
    expect(aliceBook?.status).toBe("not-read");
  });
});
