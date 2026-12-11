import bcrypt from "bcrypt";
import { sql } from "drizzle-orm";
import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";
import { db } from "../../src/db.js";

/**
 * Finds the column that stores the password hash, and reads the stored value for an
 * email directly from the data store. The exact table and column names are the Backend
 * Developer's to choose, so this looks them up by shape (a column whose name mentions
 * "password" or "hash") rather than hard-coding a guess.
 */
async function readStoredPasswordHash(email: string): Promise<string | undefined> {
  const database = await db();

  const columnsResult = (await database.execute(
    sql.raw(
      "select table_name, column_name from information_schema.columns " +
        "where column_name ilike '%password%' or column_name ilike '%hash%'",
    ),
  )) as
    | { rows?: Array<{ table_name: string; column_name: string }> }
    | Array<{ table_name: string; column_name: string }>;
  const columns = Array.isArray(columnsResult) ? columnsResult : (columnsResult.rows ?? []);
  if (columns.length === 0) return undefined;

  const { table_name: table, column_name: column } = columns[0];
  const rowsResult = (await database.execute(
    sql.raw(`select "${column}" as value from "${table}" where email = '${email}'`),
  )) as { rows?: Array<{ value: string }> } | Array<{ value: string }>;
  const rows = Array.isArray(rowsResult) ? rowsResult : (rowsResult.rows ?? []);
  return rows[0]?.value;
}

describe("US-001 sign up with email and password", () => {
  it("TC-050 successful signup creates account, hashes password, and signs user in", async () => {
    const app = createApp();
    const email = "alice.new@example.com";
    const pw = "StrongPass!23";

    const signupResponse = await request(app).post("/auth/signup").send({ email, password: pw });

    expect(signupResponse.status).toBe(201);
    expect(signupResponse.body.user).toEqual({ email });
    const sessionToken = signupResponse.body.sessionToken as string;
    expect(typeof sessionToken).toBe("string");
    expect(sessionToken.length).toBeGreaterThan(0);

    const meResponse = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${sessionToken}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.email).toBe(email);

    const stored = await readStoredPasswordHash(email);

    expect(stored).toBeDefined();
    expect(stored).not.toBe(pw);
    expect(bcrypt.compareSync(pw, stored as string)).toBe(true);
  });

  it("TC-052 signup rejected when email already registered", async () => {
    const app = createApp();
    const email = "carol@example.com";
    const originalPw = "OldPass!23";

    const firstSignup = await request(app)
      .post("/auth/signup")
      .send({ email, password: originalPw });
    expect(firstSignup.status).toBe(201);
    const originalSessionToken = firstSignup.body.sessionToken as string;

    const attemptPw = "AnotherPass!45";
    const secondSignup = await request(app)
      .post("/auth/signup")
      .send({ email, password: attemptPw });

    expect(secondSignup.status).toBe(409);
    expect(secondSignup.body.message).toMatch(/already in use/i);

    // The original account is unchanged: its session still works.
    const meResponse = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${originalSessionToken}`);
    expect(meResponse.status).toBe(200);
    expect(meResponse.body.email).toBe(email);
  });

  it("TC-054 signup rejected when email is blank", async () => {
    const app = createApp();
    const pw = "SomePass!67";

    const response = await request(app).post("/auth/signup").send({ email: "", password: pw });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/email/i);
    expect(response.body.message).toMatch(/password/i);
    expect(response.body.message).toMatch(/required/i);
  });

  it("TC-055 signup rejected when password is blank", async () => {
    const app = createApp();
    const email = "emma@example.com";

    const response = await request(app).post("/auth/signup").send({ email, password: "" });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/email/i);
    expect(response.body.message).toMatch(/password/i);
    expect(response.body.message).toMatch(/required/i);

    // No account was created for emma@example.com: a fresh signup with a real password
    // succeeds instead of being rejected as already in use.
    const retryPw = "FreshPass!89";
    const retrySignup = await request(app).post("/auth/signup").send({ email, password: retryPw });
    expect(retrySignup.status).toBe(201);
  });
});
