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
