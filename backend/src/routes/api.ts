/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Router } from "express";

import { z } from "zod";

import {
  AuthUserOut,
  BookDeleteOut,
  BookOut,
  BookReadStatusIn,
  BooksListOut,
  ErrorOut,
  ShelfDeleteOut,
  ShelfIn,
  ShelfOut,
  ShelfRenameIn,
  ShelvesListOut,
  SigninIn,
  SigninOut,
  SignoutOut,
} from "../api-models.js";
import {
  bearerToken,
  findUserBySessionToken,
  requireAuth,
  revokeSession,
} from "../auth/session-service.js";
import {
  BOOK_NOT_FOUND,
  BOOK_READ_STATUS_REQUIRED,
  NOT_SIGNED_IN,
  SHELF_NAME_ALREADY_IN_USE,
  SHELF_NAME_REQUIRED,
  SHELF_NAME_TOO_LONG,
  SHELF_NOT_FOUND,
  SIGNIN_FAILED,
} from "../errors.js";
import { registry } from "../openapi.js";
import { signin } from "../services/authService.js";
import {
  addBookToShelf,
  createShelf,
  deleteBook,
  deleteShelf,
  listBooksForShelf,
  listShelves,
  renameShelf,
  setBookReadStatus,
} from "../shelves/service.js";

/** Request body of POST /shelves/:shelfId/books: a book's title and author. */
const BookIn = z.object({
  title: z.string().openapi({ example: "Dune" }),
  author: z.string().openapi({ example: "Frank Herbert" }),
});

export const router = Router();

/** Sign in with email and password. Failure message does not reveal which field was wrong. */
registry.registerPath({
  method: "post",
  path: "/auth/signin",
  operationId: "post_auth_signin",
  summary:
    "Sign in with email and password. Failure message does not reveal which field was wrong.",
  request: {
    body: { content: { "application/json": { schema: SigninIn } } },
  },
  responses: {
    200: {
      description: "Signed in.",
      content: { "application/json": { schema: SigninOut } },
    },
    [SIGNIN_FAILED.status]: {
      description: SIGNIN_FAILED.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/auth/signin", async (req, res) => {
  const parsed = SigninIn.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(SIGNIN_FAILED.status)
      .json({ code: SIGNIN_FAILED.code, message: SIGNIN_FAILED.message });
    return;
  }

  const result = await signin(parsed.data);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }

  res.status(200).json(result.value);
});

/** End the current session by revoking the token server-side. */
registry.registerPath({
  method: "post",
  path: "/auth/signout",
  operationId: "post_auth_signout",
  summary: "End the current session by revoking the token server-side.",
  responses: {
    200: {
      description: "The session has been ended.",
      content: { "application/json": { schema: SignoutOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/auth/signout", async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const ended = await revokeSession(token);
  if (!ended) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  res.status(200).json({ signedOut: true });
});

/** Return the signed-in user, used by the SPA to confirm a live session. */
registry.registerPath({
  method: "get",
  path: "/auth/me",
  operationId: "get_auth_me",
  summary: "Return the signed-in user, used by the SPA to confirm a live session.",
  responses: {
    200: {
      description: "The signed-in user.",
      content: { "application/json": { schema: AuthUserOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.get("/auth/me", async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  res.status(200).json(user);
});

/** List the caller's own shelves. */
registry.registerPath({
  method: "get",
  path: "/shelves",
  operationId: "get_shelves",
  summary: "List the caller's own shelves.",
  responses: {
    200: {
      description: "The caller's own shelves.",
      content: { "application/json": { schema: ShelvesListOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.get("/shelves", requireAuth, async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  const shelves = await listShelves(user.email);
  res.status(200).json({ shelves });
});

/** Create a shelf. Name required, max 100 chars, unique per person. */
registry.registerPath({
  method: "post",
  path: "/shelves",
  operationId: "post_shelves",
  summary: "Create a shelf. Name required, max 100 chars, unique per person.",
  request: {
    body: { content: { "application/json": { schema: ShelfIn } } },
  },
  responses: {
    201: {
      description: "The shelf has been created.",
      content: { "application/json": { schema: ShelfOut } },
    },
    [SHELF_NAME_REQUIRED.status]: {
      description: `${SHELF_NAME_REQUIRED.message} ${SHELF_NAME_TOO_LONG.message}`,
      content: { "application/json": { schema: ErrorOut } },
    },
    [SHELF_NAME_ALREADY_IN_USE.status]: {
      description: SHELF_NAME_ALREADY_IN_USE.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/shelves", requireAuth, async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  const parsed = ShelfIn.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(SHELF_NAME_REQUIRED.status)
      .json({ code: SHELF_NAME_REQUIRED.code, message: SHELF_NAME_REQUIRED.message });
    return;
  }
  const result = await createShelf(user.email, parsed.data.name);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }
  res.status(201).json(result.value);
});

/** Rename a shelf the caller owns. Same name rules as create. */
registry.registerPath({
  method: "patch",
  path: "/shelves/:shelfId",
  operationId: "patch_shelves_shelfid",
  summary: "Rename a shelf the caller owns. Same name rules as create.",
  request: {
    body: { content: { "application/json": { schema: ShelfRenameIn } } },
  },
  responses: {
    200: {
      description: "The shelf, renamed.",
      content: { "application/json": { schema: ShelfOut } },
    },
    [SHELF_NAME_REQUIRED.status]: {
      description: SHELF_NAME_REQUIRED.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [SHELF_NOT_FOUND.status]: {
      description: SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.patch("/shelves/:shelfId", requireAuth, async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  const parsed = ShelfRenameIn.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(SHELF_NAME_REQUIRED.status)
      .json({ code: SHELF_NAME_REQUIRED.code, message: SHELF_NAME_REQUIRED.message });
    return;
  }
  const result = await renameShelf(user.email, req.params.shelfId, parsed.data.name);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }
  res.status(200).json(result.value);
});

/** Delete a shelf the caller owns; its books are removed by cascade. */
registry.registerPath({
  method: "delete",
  path: "/shelves/:shelfId",
  operationId: "delete_shelves_shelfid",
  summary: "Delete a shelf the caller owns; its books are removed by cascade.",
  responses: {
    200: {
      description: "The shelf has been deleted.",
      content: { "application/json": { schema: ShelfDeleteOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [SHELF_NOT_FOUND.status]: {
      description: SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.delete("/shelves/:shelfId", requireAuth, async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  const result = await deleteShelf(user.email, req.params.shelfId);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }
  res.status(200).json({ deleted: true });
});

/** List books on a shelf the caller owns, newest-first, with title, author and read status. */
registry.registerPath({
  method: "get",
  path: "/shelves/:shelfId/books",
  operationId: "get_shelves_shelfid_books",
  summary:
    "List books on a shelf the caller owns, newest-first, with title, author and read status.",
  responses: {
    200: {
      description: "The shelf's books, newest-first.",
      content: { "application/json": { schema: BooksListOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [SHELF_NOT_FOUND.status]: {
      description: SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.get("/shelves/:shelfId/books", requireAuth, async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  const result = await listBooksForShelf(user.email, req.params.shelfId);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }
  res.status(200).json({ books: result.value });
});

/** Add a book to a shelf the caller owns. Title and author required; starts not-read. */
registry.registerPath({
  method: "post",
  path: "/shelves/:shelfId/books",
  operationId: "post_shelves_shelfid_books",
  summary: "Add a book to a shelf the caller owns. Title and author required; starts not-read.",
  request: {
    body: { content: { "application/json": { schema: BookIn } } },
  },
  responses: {
    201: {
      description: "The book has been added.",
      content: { "application/json": { schema: BookOut } },
    },
    400: {
      description: "A title and author are required.",
      content: { "application/json": { schema: ErrorOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [SHELF_NOT_FOUND.status]: {
      description: SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/shelves/:shelfId/books", requireAuth, async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  const parsed = BookIn.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ code: "book_fields_required", message: "A title and author are required." });
    return;
  }
  const result = await addBookToShelf(
    user.email,
    req.params.shelfId,
    parsed.data.title,
    parsed.data.author,
  );
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }
  res.status(201).json(result.value);
});

/** Mark a book the caller owns read or not-read. */
registry.registerPath({
  method: "patch",
  path: "/books/:bookId",
  operationId: "patch_books_bookid",
  summary: "Mark a book the caller owns read or not-read.",
  request: {
    body: { content: { "application/json": { schema: BookReadStatusIn } } },
  },
  responses: {
    200: {
      description: "The book, with its read status updated.",
      content: { "application/json": { schema: BookOut } },
    },
    [BOOK_READ_STATUS_REQUIRED.status]: {
      description: BOOK_READ_STATUS_REQUIRED.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [BOOK_NOT_FOUND.status]: {
      description: BOOK_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.patch("/books/:bookId", requireAuth, async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  // The book's ownership is checked before its body: a malformed body for a book
  // belonging to someone else must still answer not-found, never fields-required.
  const requestedRead: unknown = (req.body as { read?: unknown } | undefined)?.read;
  const result = await setBookReadStatus(user.email, req.params.bookId, requestedRead);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }
  res.status(200).json(result.value);
});

/** Delete a book the caller owns. */
registry.registerPath({
  method: "delete",
  path: "/books/:bookId",
  operationId: "delete_books_bookid",
  summary: "Delete a book the caller owns.",
  responses: {
    200: {
      description: "The book has been deleted.",
      content: { "application/json": { schema: BookDeleteOut } },
    },
    [NOT_SIGNED_IN.status]: {
      description: NOT_SIGNED_IN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    [BOOK_NOT_FOUND.status]: {
      description: BOOK_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.delete("/books/:bookId", requireAuth, async (req, res) => {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  const result = await deleteBook(user.email, req.params.bookId);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ code: result.error.code, message: result.error.message });
    return;
  }
  res.status(200).json({ deleted: true });
});
