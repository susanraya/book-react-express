/**
 * Drizzle tables.
 */
import { pgTable, text, uuid } from "drizzle-orm/pg-core";

/** One row per account: the email that signs in and the password's hash, never the plain text. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

/** One row per live session: the token the client holds and the account it signs in as. */
export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
});
