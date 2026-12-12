import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { createShelf, listShelves } from "../../src/shelves/service.js";
import { signup } from "../../src/services/authService.js";

/** A fresh, unpredictable password for a test account, made at run time. */
function freshPassword(): string {
  return `Pw-${randomUUID()}`;
}

describe("createShelf", () => {
  it("ac016 creates a shelf with a valid unique name and it appears in the caller's list", async () => {
    const alice = await signup({
      email: "alice.create@example.com",
      password: freshPassword(),
    });
    if (!alice.ok) throw new Error("expected signup to succeed");

    const result = await createShelf(alice.value.user.email, "Sci-Fi Favorites");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.name).toBe("Sci-Fi Favorites");

    const list = await listShelves(alice.value.user.email);
    expect(list.map((shelf) => shelf.name)).toContain("Sci-Fi Favorites");
  }, 20000);

  it("ac016 rejects a name already used by the same person, leaving their shelves unchanged", async () => {
    const alice = await signup({
      email: "alice.duplicate@example.com",
      password: freshPassword(),
    });
    if (!alice.ok) throw new Error("expected signup to succeed");

    const first = await createShelf(alice.value.user.email, "Sci-Fi Favorites");
    expect(first.ok).toBe(true);

    const second = await createShelf(alice.value.user.email, "Sci-Fi Favorites");

    expect(second.ok).toBe(false);
    if (second.ok) return;
    expect(second.error.code).toBe("shelf_name_already_in_use");

    const list = await listShelves(alice.value.user.email);
    expect(list.filter((shelf) => shelf.name === "Sci-Fi Favorites")).toHaveLength(1);
  }, 20000);

  it("ac016 allows two different people to each have a shelf with the same name", async () => {
    const alice = await signup({ email: "alice.shared@example.com", password: freshPassword() });
    const bob = await signup({ email: "bob.shared@example.com", password: freshPassword() });
    if (!alice.ok || !bob.ok) throw new Error("expected signup to succeed");

    const aliceResult = await createShelf(alice.value.user.email, "Classics");
    const bobResult = await createShelf(bob.value.user.email, "Classics");

    expect(aliceResult.ok).toBe(true);
    expect(bobResult.ok).toBe(true);
  }, 20000);

  it("ac017 rejects a name longer than 100 characters and creates no shelf", async () => {
    const carl = await signup({ email: "carl.toolong@example.com", password: freshPassword() });
    if (!carl.ok) throw new Error("expected signup to succeed");

    const name = "A".repeat(101);
    const result = await createShelf(carl.value.user.email, name);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("shelf_name_too_long");

    const list = await listShelves(carl.value.user.email);
    expect(list).toEqual([]);
  }, 20000);

  it("ac016 accepts a name of exactly 100 characters", async () => {
    const dana = await signup({ email: "dana.exact@example.com", password: freshPassword() });
    if (!dana.ok) throw new Error("expected signup to succeed");

    const name = "B".repeat(100);
    const result = await createShelf(dana.value.user.email, name);

    expect(result.ok).toBe(true);
  }, 20000);

  it("ac018 rejects an empty name and creates no shelf", async () => {
    const erin = await signup({ email: "erin.empty@example.com", password: freshPassword() });
    if (!erin.ok) throw new Error("expected signup to succeed");

    const result = await createShelf(erin.value.user.email, "");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("shelf_name_required");

    const list = await listShelves(erin.value.user.email);
    expect(list).toEqual([]);
  }, 20000);
});
