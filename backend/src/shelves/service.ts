/**
 * Shelves and books, scoped to their owner: every read here is filtered to the
 * signed-in caller's own rows, so no other person's shelf or book is ever returned
 * (NFR-001). A shelf that exists but belongs to someone else is answered the same way
 * as one that does not exist at all: not-found.
 */
import { and, desc, eq } from "drizzle-orm";

import type { BookOut, ShelfOut } from "../api-models.js";
import { db } from "../db.js";
import { ErrorCode, SHELF_NOT_FOUND } from "../errors.js";
import { books, shelves, users } from "../schema.js";

export type BooksForShelfResult = { ok: true; value: BookOut[] } | { ok: false; error: ErrorCode };

/** The signed-in caller's own shelves; a shelf created by anyone else is never included. */
export async function listShelves(ownerEmail: string): Promise<ShelfOut[]> {
  const database = await db();
  return database
    .select({ id: shelves.id, name: shelves.name })
    .from(shelves)
    .innerJoin(users, eq(shelves.ownerId, users.id))
    .where(eq(users.email, ownerEmail));
}

/**
 * The books on one shelf, newest-first, when that shelf belongs to the caller.
 * When the shelf does not exist, or exists but belongs to someone else, answers
 * not-found rather than revealing that a shelf with that id exists.
 */
export async function listBooksForShelf(
  ownerEmail: string,
  shelfId: string,
): Promise<BooksForShelfResult> {
  const database = await db();
  const owned = await database
    .select({ id: shelves.id })
    .from(shelves)
    .innerJoin(users, eq(shelves.ownerId, users.id))
    .where(and(eq(shelves.id, shelfId), eq(users.email, ownerEmail)))
    .limit(1);
  if (owned.length === 0) {
    return { ok: false, error: SHELF_NOT_FOUND };
  }

  const rows = await database
    .select({
      id: books.id,
      title: books.title,
      author: books.author,
      status: books.status,
    })
    .from(books)
    .where(eq(books.shelfId, shelfId))
    .orderBy(desc(books.createdAt));

  return { ok: true, value: rows as BookOut[] };
}
