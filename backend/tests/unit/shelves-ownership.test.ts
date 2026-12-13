import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../../src/db.js";
import { shelves, users } from "../../src/schema.js";
import { deleteShelf, renameShelf } from "../../src/shelves/service.js";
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

/** The current name of a shelf row, read straight from the database. */
async function shelfName(shelfId: string): Promise<string | undefined> {
  const database = await db();
  const [row] = await database
    .select({ name: shelves.name })
    .from(shelves)
    .where(eq(shelves.id, shelfId));
  return row?.name;
}

/** Whether a shelf row still exists, read straight from the database. */
async function shelfExists(shelfId: string): Promise<boolean> {
  return (await shelfName(shelfId)) !== undefined;
}

describe("renameShelf", () => {
  it("ac014 renames a shelf the caller owns", async () => {
    const alice = await signup({ email: "alice.rename@example.com", password: freshPassword() });
    if (!alice.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);
    const shelfId = await createShelf(aliceId, "Classics");

    const result = await renameShelf(alice.value.user.email, shelfId, "My Classics");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.name).toBe("My Classics");
    expect(await shelfName(shelfId)).toBe("My Classics");
  }, 20000);

  it("ac014 answers not-found for a shelf owned by someone else, and leaves it unchanged", async () => {
    const alice = await signup({ email: "alice.rename2@example.com", password: freshPassword() });
    const bob = await signup({ email: "bob.rename@example.com", password: freshPassword() });
    if (!alice.ok || !bob.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);
    const shelfId = await createShelf(aliceId, "Classics");

    const result = await renameShelf(bob.value.user.email, shelfId, "Bob's Classics");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("shelf_not_found");
    expect(await shelfName(shelfId)).toBe("Classics");
  }, 20000);

  it("ac014 answers not-found for a shelf id that does not exist at all", async () => {
    const alice = await signup({ email: "alice.rename3@example.com", password: freshPassword() });
    if (!alice.ok) throw new Error("expected signup to succeed");

    const result = await renameShelf(alice.value.user.email, randomUUID(), "Anything");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("shelf_not_found");
  }, 20000);
});

describe("deleteShelf", () => {
  it("ac014 deletes a shelf the caller owns", async () => {
    const alice = await signup({ email: "alice.delete@example.com", password: freshPassword() });
    if (!alice.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);
    const shelfId = await createShelf(aliceId, "Classics");

    const result = await deleteShelf(alice.value.user.email, shelfId);

    expect(result.ok).toBe(true);
    expect(await shelfExists(shelfId)).toBe(false);
  }, 20000);

  it("ac014 answers not-found for a shelf owned by someone else, and does not delete it", async () => {
    const alice = await signup({ email: "alice.delete2@example.com", password: freshPassword() });
    const bob = await signup({ email: "bob.delete@example.com", password: freshPassword() });
    if (!alice.ok || !bob.ok) throw new Error("expected signup to succeed");
    const aliceId = await userIdFor(alice.value.user.email);
    const shelfId = await createShelf(aliceId, "Classics");

    const result = await deleteShelf(bob.value.user.email, shelfId);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("shelf_not_found");
    expect(await shelfExists(shelfId)).toBe(true);
  }, 20000);
});
