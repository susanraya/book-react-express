/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Router } from "express";

import { registry, stubResponses } from "../openapi.js";
import { notImplemented } from "../stubs.js";

export const router = Router();

/** Sign in with email and password. Failure message does not reveal which field was wrong. */
registry.registerPath({
  method: "post",
  path: "/auth/signin",
  operationId: "post_auth_signin",
  summary:
    "Sign in with email and password. Failure message does not reveal which field was wrong.",
  responses: stubResponses,
});
router.post("/auth/signin", (_req, res) => {
  res.json(notImplemented("POST /auth/signin"));
});

/** End the current session by revoking the token server-side. */
registry.registerPath({
  method: "post",
  path: "/auth/signout",
  operationId: "post_auth_signout",
  summary: "End the current session by revoking the token server-side.",
  responses: stubResponses,
});
router.post("/auth/signout", (_req, res) => {
  res.json(notImplemented("POST /auth/signout"));
});

/** Return the signed-in user, used by the SPA to confirm a live session. */
registry.registerPath({
  method: "get",
  path: "/auth/me",
  operationId: "get_auth_me",
  summary: "Return the signed-in user, used by the SPA to confirm a live session.",
  responses: stubResponses,
});
router.get("/auth/me", (_req, res) => {
  res.json(notImplemented("GET /auth/me"));
});

/** List the caller's own shelves. */
registry.registerPath({
  method: "get",
  path: "/shelves",
  operationId: "get_shelves",
  summary: "List the caller's own shelves.",
  responses: stubResponses,
});
router.get("/shelves", (_req, res) => {
  res.json(notImplemented("GET /shelves"));
});

/** Create a shelf. Name required, max 100 chars, unique per person. */
registry.registerPath({
  method: "post",
  path: "/shelves",
  operationId: "post_shelves",
  summary: "Create a shelf. Name required, max 100 chars, unique per person.",
  responses: stubResponses,
});
router.post("/shelves", (_req, res) => {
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
router.patch("/shelves/:shelfId", (_req, res) => {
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
router.delete("/shelves/:shelfId", (_req, res) => {
  res.json(notImplemented("DELETE /shelves/:shelfId"));
});

/** List books on a shelf the caller owns, newest-first, with title, author and read status. */
registry.registerPath({
  method: "get",
  path: "/shelves/:shelfId/books",
  operationId: "get_shelves_shelfid_books",
  summary:
    "List books on a shelf the caller owns, newest-first, with title, author and read status.",
  responses: stubResponses,
});
router.get("/shelves/:shelfId/books", (_req, res) => {
  res.json(notImplemented("GET /shelves/:shelfId/books"));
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
router.post("/shelves/:shelfId/books", (_req, res) => {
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
router.patch("/books/:bookId", (_req, res) => {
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
router.delete("/books/:bookId", (_req, res) => {
  res.json(notImplemented("DELETE /books/:bookId"));
});
