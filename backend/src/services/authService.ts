/**
 * Signup logic: validates input, rejects an already-registered email, hashes the
 * password and creates the account together with a new session.
 */
import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";

import type { SignupIn, SignupOut } from "../api-models.js";
import { db } from "../db.js";
import { EMAIL_ALREADY_IN_USE, ErrorCode, SIGNUP_FIELDS_REQUIRED } from "../errors.js";
import { sessions, users } from "../schema.js";

const BCRYPT_ROUNDS = 10;

export type SignupResult = { ok: true; value: SignupOut } | { ok: false; error: ErrorCode };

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
