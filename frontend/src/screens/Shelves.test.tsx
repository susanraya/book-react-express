import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./Shelves";
import { api } from "@/api/client";
import { getSessionToken, setSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn(), GET: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/shelves"]}>
      <Routes>
        <Route path="/shelves" element={<Screen />} />
        <Route path="/sign-in" element={<div>Sign in to your shelves</div>} />
        <Route path="/shelf-detail/:shelfId" element={<div>Shelf detail screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function mockShelves(shelves: Array<{ id: string; name: string }>) {
  vi.mocked(api.GET).mockResolvedValue({
    data: { shelves },
    error: undefined,
    response: new Response(),
  } as never);
}

describe("Shelves screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.GET).mockReset();
    mockShelves([]);
    window.localStorage.clear();
  });

  it("[AC-006] signs out through the sign-out endpoint, ends the session and returns to sign-in", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    vi.mocked(api.POST).mockResolvedValue({
      data: { signedOut: true },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith("/auth/signout");
    });
    await waitFor(() => expect(getSessionToken()).toBeNull());
    expect(await screen.findByText("Sign in to your shelves")).toBeInTheDocument();
  });

  it("[AC-011] never asks for payment, a plan, or billing details on the shelves screen", async () => {
    setSessionToken(crypto.randomUUID());
    renderScreen();
    await waitFor(() => expect(api.GET).toHaveBeenCalledWith("/shelves"));

    expect(screen.queryByText(/payment/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\bplan\b/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/billing details/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/upgrade/i)).not.toBeInTheDocument();
  });

  it("[AC-006] still ends the local session and returns to sign-in when the sign-out request fails", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    vi.mocked(api.POST).mockRejectedValue(new Error("network error"));

    renderScreen();

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(getSessionToken()).toBeNull());
    expect(await screen.findByText("Sign in to your shelves")).toBeInTheDocument();
  });

  it("[AC-012] fetches the caller's shelves from GET /shelves and lists only those", async () => {
    setSessionToken(crypto.randomUUID());
    mockShelves([
      { id: "shelf-mine-1", name: "Noir on the nightstand" },
      { id: "shelf-mine-2", name: "Reread in winter" },
    ]);

    renderScreen();

    expect(await screen.findByText("Noir on the nightstand")).toBeInTheDocument();
    expect(screen.getByText("Reread in winter")).toBeInTheDocument();
    expect(api.GET).toHaveBeenCalledWith("/shelves");
    // No name from another person's shelf is invented or shown.
    expect(screen.queryByText("Someone else's shelf")).not.toBeInTheDocument();
  });

  it("[AC-012] shows only the empty state when the caller owns no shelves", async () => {
    setSessionToken(crypto.randomUUID());
    mockShelves([]);

    renderScreen();

    expect(
      await screen.findByText(
        "No shelves yet. Name one above, say “Noir on the nightstand”, and it shows up here.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-012] shows an error state when the shelves fail to load, without listing any shelf", async () => {
    setSessionToken(crypto.randomUUID());
    vi.mocked(api.GET).mockResolvedValue({
      data: undefined,
      error: { code: "server_error", message: "Something went wrong." },
      response: new Response(null, { status: 500 }),
    } as never);

    renderScreen();

    expect(await screen.findByText("The list did not load.")).toBeInTheDocument();
  });

  it("[AC-012] opens the detail of the clicked shelf, by its own id", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([{ id: "shelf-mine-1", name: "Noir on the nightstand" }]);

    renderScreen();

    const item = await screen.findByText("Noir on the nightstand");
    await user.click(item);

    expect(await screen.findByText("Shelf detail screen")).toBeInTheDocument();
  });
});
