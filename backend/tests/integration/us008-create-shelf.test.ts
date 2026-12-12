import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-008 create a shelf", () => {
  it("TC-033 Create shelf with a valid unique name", async () => {
    const app = createApp();
    const email = "alice@example.com";
    const pw = "Password123!";

    const signup = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({ email, password: pw });
    expect(signin.status).toBe(200);
    const token = signin.body.sessionToken as string;
    expect(typeof token).toBe("string");
    expect(token.length).toBeGreaterThan(0);

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Sci-Fi Favorites" });

    expect(createShelf.status).toBe(201);
    expect(createShelf.body.name).toBe("Sci-Fi Favorites");

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${token}`);

    expect(shelvesResponse.status).toBe(200);
    const names = (shelvesResponse.body.shelves as Array<{ name: string }>).map((s) => s.name);
    expect(names).toContain("Sci-Fi Favorites");
  });

  it("TC-035 Reject a shelf name already in use by the same person", async () => {
    const app = createApp();
    const email = "alice@example.com";
    const pw = "Password123!";

    const signup = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signup.status).toBe(201);
    const signupToken = signup.body.sessionToken as string;

    const firstShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${signupToken}`)
      .send({ name: "Sci-Fi Favorites" });
    expect(firstShelf.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({ email, password: pw });
    expect(signin.status).toBe(200);
    const token = signin.body.sessionToken as string;

    const duplicateShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Sci-Fi Favorites" });

    expect(duplicateShelf.status).toBeGreaterThanOrEqual(400);
    expect(duplicateShelf.body.message).toMatch(/already in use/i);

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${token}`);

    expect(shelvesResponse.status).toBe(200);
    const matching = (shelvesResponse.body.shelves as Array<{ name: string }>).filter(
      (s) => s.name === "Sci-Fi Favorites",
    );
    expect(matching.length).toBe(1);
  });

  it("TC-036 Reject a shelf name over 100 characters", async () => {
    const app = createApp();
    const email = "carl@example.com";
    const pw = "Password123!";
    const longName = "A".repeat(101);

    const signup = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({ email, password: pw });
    expect(signin.status).toBe(200);
    const token = signin.body.sessionToken as string;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: longName });

    expect(createShelf.status).toBeGreaterThanOrEqual(400);
    expect(createShelf.body.message).toMatch(/100 characters/i);

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${token}`);

    expect(shelvesResponse.status).toBe(200);
    const names = (shelvesResponse.body.shelves as Array<{ name: string }>).map((s) => s.name);
    expect(names).not.toContain(longName);
  });

  it("TC-038 Reject an empty shelf name", async () => {
    const app = createApp();
    const email = "erin@example.com";
    const pw = "Password123!";

    const signup = await request(app).post("/auth/signup").send({ email, password: pw });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({ email, password: pw });
    expect(signin.status).toBe(200);
    const token = signin.body.sessionToken as string;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "" });

    expect(createShelf.status).toBeGreaterThanOrEqual(400);
    expect(createShelf.body.message).toMatch(/required/i);

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${token}`);

    expect(shelvesResponse.status).toBe(200);
    const shelves = shelvesResponse.body.shelves as Array<{ name: string }>;
    expect(shelves.length).toBe(0);
  });
});
