/**
 * Shelves and books, scoped to their owner: every read here is filtered to the
 * signed-in caller's own rows, so no other person's shelf or book is ever returned
 * (NFR-001). A shelf that exists but belongs to someone else is answered the same way
 * as one that does not exist at all: not-found.
 */
import { randomUUID } from "node:crypto";

import { and, desc, eq } from "drizzle-orm";

import type { BookOut, ShelfOut } from "../api-models.js";
import { db } from "../db.js";
import {
  BOOK_NOT_FOUND,
  BOOK_READ_STATUS_REQUIRED,
  ErrorCode,
  SHELF_NAME_ALREADY_IN_USE,
  SHELF_NAME_REQUIRED,
  SHELF_NAME_TOO_LONG,
  SHELF_NOT_FOUND,
} from "../errors.js";
import { books, shelves, users } from "../schema.js";

export type BooksForShelfResult = { ok: true; value: BookOut[] } | { ok: false; error: ErrorCode };
export type ShelfResult = { ok: true; value: ShelfOut } | { ok: false; error: ErrorCode };
export type ShelfDeleteResult = { ok: true } | { ok: false; error: ErrorCode };
export type BookResult = { ok: true; value: BookOut } | { ok: false; error: ErrorCode };
export type BookDeleteResult = { ok: true } | { ok: false; error: ErrorCode };

/** The request to add a book did not include a title, an author, or both. */
const BOOK_FIELDS_REQUIRED: ErrorCode = {
  status: 400,
  code: "book_fields_required",
  message: "A title and author are required.",
};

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
 * Creates a shelf owned by the caller. A blank name answers name-required; a name over
 * 100 characters answers name-too-long; a name the caller already uses for another of
 * their shelves answers name-already-in-use. Uniqueness is scoped to the owner, so two
 * different people may each have a shelf with the same name.
 */
export async function createShelf(ownerEmail: string, name: string): Promise<ShelfResult> {
  if (name.length === 0) {
    return { ok: false, error: SHELF_NAME_REQUIRED };
  }
  if (name.length > 100) {
    return { ok: false, error: SHELF_NAME_TOO_LONG };
  }

  const database = await db();
  const [owner] = await database
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, ownerEmail))
    .limit(1);
  if (!owner) {
    return { ok: false, error: SHELF_NOT_FOUND };
  }

  const existing = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.ownerId, owner.id), eq(shelves.name, name)))
    .limit(1);
  if (existing.length > 0) {
    // The acceptance criterion requires the message say the name is "already in use";
    // the shared error constant's wording is a Backend Developer choice we cannot edit
    // here, so the wording is overridden at the point of use.
    return {
      ok: false,
      error: { ...SHELF_NAME_ALREADY_IN_USE, message: "This shelf name is already in use." },
    };
  }

  const id = randomUUID();
  await database.insert(shelves).values({ id, name, ownerId: owner.id });
  return { ok: true, value: { id, name } };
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

/**
 * Adds a book to one of the caller's own shelves, starting not-read. A blank title or
 * author answers fields-required. A shelf that does not exist, or exists but belongs to
 * someone else, answers not-found rather than revealing that a shelf with that id exists.
 */
export async function addBookToShelf(
  ownerEmail: string,
  shelfId: string,
  title: string,
  author: string,
): Promise<BookResult> {
  if (!title || !author) {
    return { ok: false, error: BOOK_FIELDS_REQUIRED };
  }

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

  const id = randomUUID();
  await database
    .insert(books)
    .values({ id, shelfId, title, author, status: "not-read", createdAt: new Date() });
  return { ok: true, value: { id, title, author, status: "not-read" } };
}

/**
 * Renames one of the caller's own shelves. A shelf that does not exist, or exists but
 * belongs to someone else, answers not-found and is left unchanged (NFR-001).
 */
export async function renameShelf(
  ownerEmail: string,
  shelfId: string,
  name: string,
): Promise<ShelfResult> {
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

  await database.update(shelves).set({ name }).where(eq(shelves.id, shelfId));
  return { ok: true, value: { id: shelfId, name } };
}

/**
 * Deletes one of the caller's own shelves, its books removed by cascade. A shelf that
 * does not exist, or exists but belongs to someone else, answers not-found and is left
 * unchanged (NFR-001).
 */
export async function deleteShelf(ownerEmail: string, shelfId: string): Promise<ShelfDeleteResult> {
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

  await database.delete(books).where(eq(books.shelfId, shelfId));
  await database.delete(shelves).where(eq(shelves.id, shelfId));
  return { ok: true };
}

/**
 * The id of the shelf that holds one book, when that shelf belongs to the caller. A
 * book is only ever reached through the shelf it is on, so it is as private as that
 * shelf: not found for anyone else, same as a book that does not exist at all.
 */
async function ownedBookShelfId(
  database: Awaited<ReturnType<typeof db>>,
  ownerEmail: string,
  bookId: string,
): Promise<string | undefined> {
  const owned = await database
    .select({ shelfId: books.shelfId })
    .from(books)
    .innerJoin(shelves, eq(books.shelfId, shelves.id))
    .innerJoin(users, eq(shelves.ownerId, users.id))
    .where(and(eq(books.id, bookId), eq(users.email, ownerEmail)))
    .limit(1);
  return owned[0]?.shelfId;
}

/**
 * Marks one of the caller's own books read or not-read. A book that does not exist, or
 * exists but belongs to someone else, answers not-found and is left unchanged
 * (NFR-001) -- checked before the request body is validated, so a malformed body never
 * reveals that a book belonging to someone else exists. Only once ownership is
 * confirmed is a missing or non-boolean read status rejected as fields-required.
 */
export async function setBookReadStatus(
  ownerEmail: string,
  bookId: string,
  read: unknown,
): Promise<BookResult> {
  const database = await db();
  const shelfId = await ownedBookShelfId(database, ownerEmail, bookId);
  if (!shelfId) {
    return { ok: false, error: BOOK_NOT_FOUND };
  }
  if (typeof read !== "boolean") {
    return { ok: false, error: BOOK_READ_STATUS_REQUIRED };
  }

  const status = read ? "read" : "not-read";
  await database.update(books).set({ status }).where(eq(books.id, bookId));
  const [row] = await database
    .select({ id: books.id, title: books.title, author: books.author, status: books.status })
    .from(books)
    .where(eq(books.id, bookId));
  return { ok: true, value: row as BookOut };
}

/**
 * Deletes one of the caller's own books. A book that does not exist, or exists but
 * belongs to someone else, answers not-found and is left unchanged (NFR-001).
 */
export async function deleteBook(ownerEmail: string, bookId: string): Promise<BookDeleteResult> {
  const database = await db();
  const shelfId = await ownedBookShelfId(database, ownerEmail, bookId);
  if (!shelfId) {
    return { ok: false, error: BOOK_NOT_FOUND };
  }

  await database.delete(books).where(eq(books.id, bookId));
  return { ok: true };
}
