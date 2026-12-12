/**
 * Session lifecycle: looks up the signed-in user for a bearer token, ends a session on
 * sign-out, and guards routes that need a live session. A revoked token, like an unknown
 * one, is treated as not signed in: no shelf or book data is ever returned for it.
 */
import { eq } from "drizzle-orm";
import type { NextFunction, Request, Response } from "express";

import { db } from "../db.js";
import { NOT_SIGNED_IN } from "../errors.js";
import { sessions, users } from "../schema.js";

/** The bearer token from an Authorization header, or "" when the header is missing or malformed. */
export function bearerToken(header: string | undefined): string {
  return header?.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";
}

/** The signed-in account for a live session token, or undefined when the token is unknown or revoked. */
export async function findUserBySessionToken(
  token: string,
): Promise<{ email: string } | undefined> {
  if (!token) return undefined;
  const database = await db();
  const rows = await database
    .select({ email: users.email })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.token, token))
    .limit(1);
  return rows[0];
}

/**
 * Ends a session by deleting its row, so the token no longer identifies a signed-in user.
 * Returns true only when a live session existed for that token.
 */
export async function revokeSession(token: string): Promise<boolean> {
  if (!token) return false;
  const database = await db();
  const deleted = await database
    .delete(sessions)
    .where(eq(sessions.token, token))
    .returning({ token: sessions.token });
  return deleted.length > 0;
}

/**
 * Express middleware that rejects any request with no live session, before its handler
 * runs: used on routes that need a signed-in user, so a revoked or missing token never
 * reaches shelf or book data.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = bearerToken(req.header("authorization"));
  const user = await findUserBySessionToken(token);
  if (!user) {
    res
      .status(NOT_SIGNED_IN.status)
      .json({ code: NOT_SIGNED_IN.code, message: NOT_SIGNED_IN.message });
    return;
  }
  next();
}
