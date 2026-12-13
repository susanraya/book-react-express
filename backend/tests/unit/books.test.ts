import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../../src/db.js";
import { books, shelves, users } from "../../src/schema.js";
import { setBookReadStatus } from "../../src/shelves/service.js";
import { signup } from "../../src/services/authService.js";

/** A fresh, unpredictable password for a test account, made at run time. */
function freshPassword(): string {
  return `Pw-${randomUUID()}`;
}

/** The internal account id for a signed-up email, needed to own a seeded shelf row. */
async function userIdFor(email: string): Promise<string> {
  const database = await db();
  const [row] = await database.select({ id: users.id }).from(users).where(eq(users.email, email));
  return row.id;
}

/** Creates a shelf row owned by the given account, returning its id. */
async function createShelf(ownerId: string, name: string): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(shelves).values({ id, name, ownerId });
  return id;
}

/** Creates a book row on the given shelf with the given starting status, returning its id. */
async function createBook(
  shelfId: string,
  title: string,
  author: string,
  status: "read" | "not-read",
): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database
    .insert(books)
    .values({ id, shelfId, title, author, status, createdAt: new Date() });
  return id;
}

/** The current read status of a book row, read straight from the database. */
async function bookStatus(bookId: string): Promise<string | undefined> {
  const database = await db();
  const [row] = await database
    .select({ status: books.status })
    .from(books)
    .where(eq(books.id, bookId));
  return row?.status;
}

describe("setBookReadStatus", () => {
  it("ac032 marks a not-read book the caller owns as read", async () => {
    const luis = await signup({ email: "luis.books@example.com", password: freshPassword() });
    if (!luis.ok) throw new Error("expected signup to succeed");
    const luisId = await userIdFor(luis.value.user.email);
    const shelfId = await createShelf(luisId, "Fantasy");
    const bookId = await createBook(shelfId, "Dune", "Frank Herbert", "not-read");

    const result = await setBookReadStatus(luis.value.user.email, bookId, true);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.status).toBe("read");
    expect(await bookStatus(bookId)).toBe("read");
  }, 20000);

  it("ac033 marks a read book the caller owns as not-read", async () => {
    const luis = await signup({ email: "luis.books2@example.com", password: freshPassword() });
    if (!luis.ok) throw new Error("expected signup to succeed");
    const luisId = await userIdFor(luis.value.user.email);
    const shelfId = await createShelf(luisId, "Fantasy");
    const bookId = await createBook(shelfId, "The Hobbit", "J.R.R. Tolkien", "read");

    const result = await setBookReadStatus(luis.value.user.email, bookId, false);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.status).toBe("not-read");
    expect(await bookStatus(bookId)).toBe("not-read");
  }, 20000);

  it("ac032 refuses to mark another person's not-read book as read, and leaves it unchanged", async () => {
    const luis = await signup({ email: "luis.books3@example.com", password: freshPassword() });
    const ana = await signup({ email: "ana.books@example.com", password: freshPassword() });
    if (!luis.ok || !ana.ok) throw new Error("expected signup to succeed");
    const anaId = await userIdFor(ana.value.user.email);
    const shelfId = await createShelf(anaId, "Classics");
    const bookId = await createBook(shelfId, "Moby Dick", "Herman Melville", "not-read");

    const result = await setBookReadStatus(luis.value.user.email, bookId, true);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("book_not_found");
    expect(await bookStatus(bookId)).toBe("not-read");
  }, 20000);

  it("ac033 refuses to mark another person's read book as not-read, and leaves it unchanged", async () => {
    const luis = await signup({ email: "luis.books4@example.com", password: freshPassword() });
    const ana = await signup({ email: "ana.books2@example.com", password: freshPassword() });
    if (!luis.ok || !ana.ok) throw new Error("expected signup to succeed");
    const anaId = await userIdFor(ana.value.user.email);
    const shelfId = await createShelf(anaId, "Classics");
    const bookId = await createBook(shelfId, "War and Peace", "Leo Tolstoy", "read");

    const result = await setBookReadStatus(luis.value.user.email, bookId, false);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("book_not_found");
    expect(await bookStatus(bookId)).toBe("read");
  }, 20000);

  it("ac032 answers not-found for a book id that does not exist at all", async () => {
    const luis = await signup({ email: "luis.books5@example.com", password: freshPassword() });
    if (!luis.ok) throw new Error("expected signup to succeed");

    const result = await setBookReadStatus(luis.value.user.email, randomUUID(), true);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("book_not_found");
  }, 20000);
});
