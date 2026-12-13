import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-015 mark a book read or not-read", () => {
  it("TC-001 Mark a not-read book as read", async () => {
    const app = createApp();
    const email = "luis@example.com";
    const pw = "Password123!";

    const signup = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signup.status).toBe(201);
    const token = signup.body.sessionToken as string;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Fantasy" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id as string;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(book.status).toBe(201);
    const bookId = book.body.id as string;

    const markRead = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ read: true });

    expect(markRead.status).toBe(200);
    expect(markRead.body.status).toBe("read");

    const booksResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${token}`);

    expect(booksResponse.status).toBe(200);
    const duneEntry = (
      booksResponse.body.books as Array<{ id: string; title: string; status: string }>
    ).find((b) => b.id === bookId);
    expect(duneEntry?.title).toBe("Dune");
    expect(duneEntry?.status).toBe("read");
  });

  it("TC-002 Cannot mark another person's book as read", async () => {
    const app = createApp();
    const luisPw = "Password123!";
    const anaPw = "Password123!";

    const luisSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "luis@example.com", password: luisPw });
    expect(luisSignup.status).toBe(201);
    const luisToken = luisSignup.body.sessionToken as string;

    const anaSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "ana@example.com", password: anaPw });
    expect(anaSignup.status).toBe(201);
    const anaToken = anaSignup.body.sessionToken as string;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${anaToken}`)
      .send({ name: "Classics" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id as string;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${anaToken}`)
      .send({ title: "Moby Dick", author: "Herman Melville" });
    expect(book.status).toBe(201);
    const bookId = book.body.id as string;

    const patchResponse = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${luisToken}`)
      .send({ read: true });

    expect(patchResponse.status).toBeGreaterThanOrEqual(400);
    expect(patchResponse.body.status).toBeUndefined();

    const booksResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${anaToken}`);

    expect(booksResponse.status).toBe(200);
    const mobyDickEntry = (
      booksResponse.body.books as Array<{ id: string; title: string; status: string }>
    ).find((b) => b.id === bookId);
    expect(mobyDickEntry?.status).toBe("not-read");
  });

  it("TC-004 Mark a read book as not-read", async () => {
    const app = createApp();
    const email = "luis@example.com";
    const pw = "Password123!";

    const signup = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signup.status).toBe(201);
    const token = signup.body.sessionToken as string;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Fantasy" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id as string;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });
    expect(book.status).toBe(201);
    const bookId = book.body.id as string;

    const markRead = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ read: true });
    expect(markRead.status).toBe(200);
    expect(markRead.body.status).toBe("read");

    const markNotRead = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ read: false });

    expect(markNotRead.status).toBe(200);
    expect(markNotRead.body.status).toBe("not-read");

    const booksResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${token}`);

    expect(booksResponse.status).toBe(200);
    const hobbitEntry = (
      booksResponse.body.books as Array<{ id: string; title: string; status: string }>
    ).find((b) => b.id === bookId);
    expect(hobbitEntry?.title).toBe("The Hobbit");
    expect(hobbitEntry?.status).toBe("not-read");
  });

  it("TC-005 Cannot mark another person's book as not-read", async () => {
    const app = createApp();
    const luisPw = "Password123!";
    const anaPw = "Password123!";

    const luisSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "luis@example.com", password: luisPw });
    expect(luisSignup.status).toBe(201);
    const luisToken = luisSignup.body.sessionToken as string;

    const anaSignup = await request(app)
      .post("/auth/signup")
      .send({ email: "ana@example.com", password: anaPw });
    expect(anaSignup.status).toBe(201);
    const anaToken = anaSignup.body.sessionToken as string;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${anaToken}`)
      .send({ name: "Classics" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id as string;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${anaToken}`)
      .send({ title: "War and Peace", author: "Leo Tolstoy" });
    expect(book.status).toBe(201);
    const bookId = book.body.id as string;

    const markRead = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${anaToken}`)
      .send({ read: true });
    expect(markRead.status).toBe(200);
    expect(markRead.body.status).toBe("read");

    const patchResponse = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${luisToken}`)
      .send({ read: false });

    expect(patchResponse.status).toBeGreaterThanOrEqual(400);
    expect(patchResponse.body.status).toBeUndefined();

    const booksResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${anaToken}`);

    expect(booksResponse.status).toBe(200);
    const warAndPeaceEntry = (
      booksResponse.body.books as Array<{ id: string; title: string; status: string }>
    ).find((b) => b.id === bookId);
    expect(warAndPeaceEntry?.status).toBe("read");
  });
});
