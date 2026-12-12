import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../../src/db.js";
import { books, shelves, users } from "../../src/schema.js";
import { deleteBook, setBookReadStatus } from "../../src/shelves/service.js";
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

/** Creates a book row on the given shelf, not-read, returning its id. */
async function createBook(shelfId: string, title: string, author: string): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database
    .insert(books)
    .values({ id, shelfId, title, author, status: "not-read", createdAt: new Date() });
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

/** Whether a book row still exists, read straight from the database. */
async function bookExists(bookId: string): Promise<boolean> {
  return (await bookStatus(bookId)) !== undefined;
}

describe("setBookReadStatus", () => {
  it("ac015 marks a book the caller owns as read", async () => {
    const alice = await signup({ email: "alice.read@example.com", password: freshPassword() });
    if (!alice.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);
    const shelfId = await createShelf(aliceId, "Classics");
    const bookId = await createBook(shelfId, "Dune", "Frank Herbert");

    const result = await setBookReadStatus(alice.value.user.email, bookId, true);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.status).toBe("read");
    expect(await bookStatus(bookId)).toBe("read");
  }, 20000);

  it("ac015 answers not-found for a book owned by someone else, and leaves it unchanged", async () => {
    const alice = await signup({ email: "alice.read2@example.com", password: freshPassword() });
    const bob = await signup({ email: "bob.read@example.com", password: freshPassword() });
    if (!alice.ok || !bob.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);
    const shelfId = await createShelf(aliceId, "Classics");
    const bookId = await createBook(shelfId, "Dune", "Frank Herbert");

    const result = await setBookReadStatus(bob.value.user.email, bookId, true);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("book_not_found");
    expect(await bookStatus(bookId)).toBe("not-read");
  }, 20000);

  it("ac015 answers not-found for a book id that does not exist at all", async () => {
    const alice = await signup({ email: "alice.read3@example.com", password: freshPassword() });
    if (!alice.ok) throw new Error("expected signup to succeed");

    const result = await setBookReadStatus(alice.value.user.email, randomUUID(), true);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("book_not_found");
  }, 20000);
});

describe("deleteBook", () => {
  it("ac015 deletes a book the caller owns", async () => {
    const alice = await signup({
      email: "alice.bookdelete@example.com",
      password: freshPassword(),
    });
    if (!alice.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);
    const shelfId = await createShelf(aliceId, "Classics");
    const bookId = await createBook(shelfId, "Dune", "Frank Herbert");

    const result = await deleteBook(alice.value.user.email, bookId);

    expect(result.ok).toBe(true);
    expect(await bookExists(bookId)).toBe(false);
  }, 20000);

  it("ac015 answers not-found for a book owned by someone else, and does not delete it", async () => {
    const alice = await signup({
      email: "alice.bookdelete2@example.com",
      password: freshPassword(),
    });
    const bob = await signup({ email: "bob.bookdelete@example.com", password: freshPassword() });
    if (!alice.ok || !bob.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);
    const shelfId = await createShelf(aliceId, "Classics");
    const bookId = await createBook(shelfId, "Dune", "Frank Herbert");

    const result = await deleteBook(bob.value.user.email, bookId);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("book_not_found");
    expect(await bookExists(bookId)).toBe(true);
  }, 20000);
});
