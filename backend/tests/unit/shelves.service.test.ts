import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../../src/db.js";
import { books, shelves, users } from "../../src/schema.js";
import { listBooksForShelf, listShelves } from "../../src/shelves/service.js";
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

/** Creates a book row on the given shelf, added at the given moment. */
async function createBook(
  shelfId: string,
  title: string,
  author: string,
  addedAt: Date,
): Promise<void> {
  const database = await db();
  await database
    .insert(books)
    .values({ id: randomUUID(), shelfId, title, author, status: "not-read", createdAt: addedAt });
}

describe("listShelves", () => {
  it("ac012 lists only the shelves the caller created", async () => {
    const alice = await signup({ email: "alice.shelves@example.com", password: freshPassword() });
    const bob = await signup({ email: "bob.shelves@example.com", password: freshPassword() });
    if (!alice.ok || !bob.ok) throw new Error("expected signup to succeed");

    const aliceId = await userIdFor(alice.value.user.email);
    const bobId = await userIdFor(bob.value.user.email);
    await createShelf(aliceId, "Fiction");
    await createShelf(aliceId, "Sci-Fi");
    await createShelf(bobId, "Cooking");

    const result = await listShelves(alice.value.user.email);

    expect(result.map((shelf) => shelf.name).sort()).toEqual(["Fiction", "Sci-Fi"]);
  }, 20000);

  it("ac012 returns no shelves for a caller who created none", async () => {
    const carol = await signup({ email: "carol.shelves@example.com", password: freshPassword() });
    if (!carol.ok) throw new Error("expected signup to succeed");

    const result = await listShelves(carol.value.user.email);

    expect(result).toEqual([]);
  }, 20000);
});

describe("listBooksForShelf", () => {
  it("ac013 lists only the books added to that shelf", async () => {
    const alice = await signup({ email: "alice.books@example.com", password: freshPassword() });
    if (!alice.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);

    const fictionId = await createShelf(aliceId, "Fiction");
    const sciFiId = await createShelf(aliceId, "Sci-Fi");
    await createBook(fictionId, "Dune", "Frank Herbert", new Date("2024-01-01"));
    await createBook(fictionId, "Foundation", "Isaac Asimov", new Date("2024-02-01"));
    await createBook(sciFiId, "Hyperion", "Dan Simmons", new Date("2024-01-15"));

    const result = await listBooksForShelf(alice.value.user.email, fictionId);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.map((book) => book.title).sort()).toEqual(["Dune", "Foundation"]);
  }, 20000);

  it("ac013 lists a shelf's books newest-first", async () => {
    const alice = await signup({ email: "alice.order@example.com", password: freshPassword() });
    if (!alice.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);

    const shelfId = await createShelf(aliceId, "Fiction");
    await createBook(shelfId, "Dune", "Frank Herbert", new Date("2020-01-01"));
    await createBook(shelfId, "Foundation", "Isaac Asimov", new Date("2024-01-01"));

    const result = await listBooksForShelf(alice.value.user.email, shelfId);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.map((book) => book.title)).toEqual(["Foundation", "Dune"]);
  }, 20000);

  it("ac012 answers not-found for a shelf owned by someone else, instead of revealing it exists", async () => {
    const alice = await signup({ email: "alice.other@example.com", password: freshPassword() });
    const bob = await signup({ email: "bob.other@example.com", password: freshPassword() });
    if (!alice.ok || !bob.ok) throw new Error("expected signup to succeed");
    const bobId = await userIdFor(bob.value.user.email);

    const bobShelfId = await createShelf(bobId, "Cooking");
    await createBook(bobShelfId, "Salt Fat Acid Heat", "Samin Nosrat", new Date());

    const result = await listBooksForShelf(alice.value.user.email, bobShelfId);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("shelf_not_found");
  }, 20000);

  it("ac013 answers not-found for a shelf id that does not exist at all", async () => {
    const alice = await signup({ email: "alice.missing@example.com", password: freshPassword() });
    if (!alice.ok) throw new Error("expected signup to succeed");

    const result = await listBooksForShelf(alice.value.user.email, randomUUID());

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("shelf_not_found");
  }, 20000);
});
