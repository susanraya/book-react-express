/**
 * Request and response schemas for the API's endpoints, as zod schemas.
 *
 * Each schema is registered with `.openapi("Name")` so it appears, named, in the
 * generated OpenAPI document that the frontend's typed client is built from.
 */
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

/** Body of every error response: a stable machine-readable code and a short message. */
export const ErrorOut = z
  .object({
    code: z.string().openapi({ example: "email_already_in_use" }),
    message: z.string().openapi({ example: "This email is already in use." }),
  })
  .openapi("ErrorOut");
export type ErrorOut = z.infer<typeof ErrorOut>;

/** Request body of POST /auth/signup: the chosen email address and password. */
export const SignupIn = z
  .object({
    email: z.string().openapi({ example: "alice.new@example.com" }),
    password: z.string().openapi({ example: "StrongPass!23" }),
  })
  .openapi("SignupIn");
export type SignupIn = z.infer<typeof SignupIn>;

/** The signed-in user, as returned by auth endpoints. */
export const AuthUserOut = z
  .object({
    email: z.string().openapi({ example: "alice.new@example.com" }),
  })
  .openapi("AuthUserOut");
export type AuthUserOut = z.infer<typeof AuthUserOut>;

/** Response body of POST /auth/signup: the new account and the session it starts. */
export const SignupOut = z
  .object({
    user: AuthUserOut,
    sessionToken: z.string().openapi({ example: "a1b2c3d4e5f6" }),
  })
  .openapi("SignupOut");
export type SignupOut = z.infer<typeof SignupOut>;

/** Request body of POST /auth/signin: the account's email and password. */
export const SigninIn = z
  .object({
    email: z.string().openapi({ example: "mia@example.com" }),
    password: z.string().openapi({ example: "Passw0rd!1" }),
  })
  .openapi("SigninIn");
export type SigninIn = z.infer<typeof SigninIn>;

/** Response body of POST /auth/signin: the signed-in account and the session it starts. */
export const SigninOut = z
  .object({
    user: AuthUserOut,
    sessionToken: z.string().openapi({ example: "a1b2c3d4e5f6" }),
  })
  .openapi("SigninOut");
export type SigninOut = z.infer<typeof SigninOut>;

/** Response body of POST /auth/signout: confirms the session was ended. */
export const SignoutOut = z
  .object({
    signedOut: z.boolean().openapi({ example: true }),
  })
  .openapi("SignoutOut");
export type SignoutOut = z.infer<typeof SignoutOut>;

/** One of the caller's own shelves, as listed by GET /shelves. */
export const ShelfOut = z
  .object({
    id: z.string().openapi({ example: "shelf-alice-1" }),
    name: z.string().openapi({ example: "Fiction" }),
  })
  .openapi("ShelfOut");
export type ShelfOut = z.infer<typeof ShelfOut>;

/** Response body of GET /shelves: the caller's own shelves. */
export const ShelvesListOut = z
  .object({
    shelves: z.array(ShelfOut),
  })
  .openapi("ShelvesListOut");
export type ShelvesListOut = z.infer<typeof ShelvesListOut>;

/** Whether a book has been read. */
export const ReadStatus = z.enum(["read", "not-read"]).openapi("ReadStatus");
export type ReadStatus = z.infer<typeof ReadStatus>;

/** One book on one of the caller's own shelves. */
export const BookOut = z
  .object({
    id: z.string().openapi({ example: "book-alice-1" }),
    title: z.string().openapi({ example: "Dune" }),
    author: z.string().openapi({ example: "Frank Herbert" }),
    status: ReadStatus,
  })
  .openapi("BookOut");
export type BookOut = z.infer<typeof BookOut>;

/** Response body of GET /shelves/:shelfId/books: the shelf's books, newest-first. */
export const BooksListOut = z
  .object({
    books: z.array(BookOut),
  })
  .openapi("BooksListOut");
export type BooksListOut = z.infer<typeof BooksListOut>;

/** Request body of POST /shelves: the new shelf's name. Required, at most 100 characters. */
export const ShelfIn = z
  .object({
    name: z.string().openapi({ example: "Fiction" }),
  })
  .openapi("ShelfIn");
export type ShelfIn = z.infer<typeof ShelfIn>;

/** Request body of PATCH /shelves/:shelfId: the shelf's new name. Same rules as create. */
export const ShelfRenameIn = z
  .object({
    name: z.string().openapi({ example: "Fiction" }),
  })
  .openapi("ShelfRenameIn");
export type ShelfRenameIn = z.infer<typeof ShelfRenameIn>;

/** Response body of DELETE /shelves/:shelfId: confirms the shelf was deleted. */
export const ShelfDeleteOut = z
  .object({
    deleted: z.boolean().openapi({ example: true }),
  })
  .openapi("ShelfDeleteOut");
export type ShelfDeleteOut = z.infer<typeof ShelfDeleteOut>;

/** Request body of PATCH /books/:bookId: whether the book is now read. */
export const BookReadStatusIn = z
  .object({
    read: z.boolean().openapi({ example: true }),
  })
  .openapi("BookReadStatusIn");
export type BookReadStatusIn = z.infer<typeof BookReadStatusIn>;

/** Response body of DELETE /books/:bookId: confirms the book was deleted. */
export const BookDeleteOut = z
  .object({
    deleted: z.boolean().openapi({ example: true }),
  })
  .openapi("BookDeleteOut");
export type BookDeleteOut = z.infer<typeof BookDeleteOut>;
