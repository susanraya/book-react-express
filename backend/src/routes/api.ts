/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Router } from "express";

import {
  AuthUserOut,
  BooksListOut,
  ErrorOut,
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
import { NOT_SIGNED_IN, SHELF_NOT_FOUND, SIGNIN_FAILED } from "../errors.js";
import { registry, stubResponses } from "../openapi.js";
import { signin } from "../services/authService.js";
import { listBooksForShelf, listShelves } from "../shelves/service.js";
import { notImplemented } from "../stubs.js";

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
  responses: stubResponses,
});
router.post("/shelves", requireAuth, (_req, res) => {
  res.json(notImplemented("POST /shelves"));
});

/** Rename a shelf the caller owns. Same name rules as create. */
registry.registerPath({
  method: "patch",
  path: "/shelves/:shelfId",
  operationId: "patch_shelves_shelfid",
  summary: "Rename a shelf the caller owns. Same name rules as create.",
  responses: stubResponses,
});
router.patch("/shelves/:shelfId", requireAuth, (_req, res) => {
  res.json(notImplemented("PATCH /shelves/:shelfId"));
});

/** Delete a shelf the caller owns; its books are removed by cascade. */
registry.registerPath({
  method: "delete",
  path: "/shelves/:shelfId",
  operationId: "delete_shelves_shelfid",
  summary: "Delete a shelf the caller owns; its books are removed by cascade.",
  responses: stubResponses,
});
router.delete("/shelves/:shelfId", requireAuth, (_req, res) => {
  res.json(notImplemented("DELETE /shelves/:shelfId"));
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

/** Add a book to a shelf the caller owns. Title and author required; refused with shelf-is-full at MAX_BOOKS_PER_SHELF; starts not-read. */
registry.registerPath({
  method: "post",
  path: "/shelves/:shelfId/books",
  operationId: "post_shelves_shelfid_books",
  summary:
    "Add a book to a shelf the caller owns. Title and author required; refused with shelf-is-full at MAX_BOOKS_PER_SHELF; starts not-read.",
  responses: stubResponses,
});
router.post("/shelves/:shelfId/books", requireAuth, (_req, res) => {
  res.json(notImplemented("POST /shelves/:shelfId/books"));
});

/** Mark a book the caller owns read or not-read. */
registry.registerPath({
  method: "patch",
  path: "/books/:bookId",
  operationId: "patch_books_bookid",
  summary: "Mark a book the caller owns read or not-read.",
  responses: stubResponses,
});
router.patch("/books/:bookId", requireAuth, (_req, res) => {
  res.json(notImplemented("PATCH /books/:bookId"));
});

/** Delete a book the caller owns. */
registry.registerPath({
  method: "delete",
  path: "/books/:bookId",
  operationId: "delete_books_bookid",
  summary: "Delete a book the caller owns.",
  responses: stubResponses,
});
router.delete("/books/:bookId", requireAuth, (_req, res) => {
  res.json(notImplemented("DELETE /books/:bookId"));
});
