/**
 * Drizzle tables.
 */
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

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

/** One row per shelf: its name and the account that created it, who alone can see it. */
export const shelves = pgTable("shelves", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id),
});

/** One row per book on a shelf: its title, author, read status, and when it was added
 * (so a shelf's books can be listed newest-first). A book is only ever reached through
 * the shelf it is on, so it is as private as that shelf. */
export const books = pgTable("books", {
  id: text("id").primaryKey(),
  shelfId: text("shelf_id")
    .notNull()
    .references(() => shelves.id),
  title: text("title").notNull(),
  author: text("author").notNull(),
  status: text("status").notNull(),
  createdAt: timestamp("created_at").notNull(),
});
