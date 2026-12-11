/**
 * Signup logic: validates input, rejects an already-registered email, hashes the
 * password and creates the account together with a new session.
 */
import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";

import type { SigninIn, SigninOut, SignupIn, SignupOut } from "../api-models.js";
import { db } from "../db.js";
import {
  EMAIL_ALREADY_IN_USE,
  ErrorCode,
  SIGNIN_FAILED,
  SIGNUP_FIELDS_REQUIRED,
} from "../errors.js";
import { sessions, users } from "../schema.js";

const BCRYPT_ROUNDS = 10;

export type SignupResult = { ok: true; value: SignupOut } | { ok: false; error: ErrorCode };
export type SigninResult = { ok: true; value: SigninOut } | { ok: false; error: ErrorCode };

/** Validates the signup body, creates the account with a hashed password, and starts a session. */
export async function signup(input: Partial<SignupIn>): Promise<SignupResult> {
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!email || !password) {
    return { ok: false, error: SIGNUP_FIELDS_REQUIRED };
  }

  const database = await db();
  const existing = await database.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    return { ok: false, error: EMAIL_ALREADY_IN_USE };
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const [user] = await database
    .insert(users)
    .values({ id: randomUUID(), email, passwordHash })
    .returning({ id: users.id, email: users.email });

  const sessionToken = randomUUID();
  await database.insert(sessions).values({ token: sessionToken, userId: user.id });

  return { ok: true, value: { user: { email: user.email }, sessionToken } };
}

/**
 * Validates the signin body, checks it against the stored account, and starts a new
 * session on a match. Any mismatch -- unknown email or wrong password -- answers with the
 * same generic failure, so neither field is revealed as the one that was wrong.
 */
export async function signin(input: Partial<SigninIn>): Promise<SigninResult> {
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!email || !password) {
    return { ok: false, error: SIGNIN_FAILED };
  }

  const database = await db();
  const existing = await database.select().from(users).where(eq(users.email, email)).limit(1);
  const user = existing[0];
  const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !matches) {
    return { ok: false, error: SIGNIN_FAILED };
  }

  const sessionToken = randomUUID();
  await database.insert(sessions).values({ token: sessionToken, userId: user.id });

  return { ok: true, value: { user: { email: user.email }, sessionToken } };
}

/** The signed-in account for a live session token, or undefined when the token is unknown. */
export async function findUserBySessionToken(
  token: string,
): Promise<{ email: string } | undefined> {
  const database = await db();
  const rows = await database
    .select({ email: users.email })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.token, token))
    .limit(1);
  return rows[0];
}
