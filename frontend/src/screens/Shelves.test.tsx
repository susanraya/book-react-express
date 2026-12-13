import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./Shelves";
import { api } from "@/api/client";
import { getSessionToken, setSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn(), GET: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() },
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
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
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

  it("[AC-014] does not show or change the shelf when renaming returns not-found", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([{ id: "shelf-not-mine", name: "Someone else's shelf" }]);
    vi.mocked(api.PATCH).mockResolvedValue({
      data: undefined,
      error: { code: "not_found", message: "Shelf not found." },
      response: new Response(null, { status: 404 }),
    } as never);

    renderScreen();

    const item = await screen.findByText("Someone else's shelf");
    await user.click(screen.getByRole("button", { name: "Rename Someone else's shelf" }));
    const input = screen.getByLabelText("New name");
    await user.clear(input);
    await user.type(input, "Mine now");
    await user.click(screen.getByRole("button", { name: "Save name" }));

    await waitFor(() =>
      expect(api.PATCH).toHaveBeenCalledWith("/shelves/shelf-not-mine", {
        body: { name: "Mine now" },
      }),
    );
    // The shelf is neither shown nor changed: it disappears rather than being renamed.
    expect(screen.queryByText("Someone else's shelf")).not.toBeInTheDocument();
    expect(screen.queryByText("Mine now")).not.toBeInTheDocument();
    expect(item).not.toBeInTheDocument();
  });

  it("[AC-014] does not show or change the shelf when deleting returns not-found", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([{ id: "shelf-not-mine", name: "Someone else's shelf" }]);
    vi.mocked(api.DELETE).mockResolvedValue({
      data: undefined,
      error: { code: "not_found", message: "Shelf not found." },
      response: new Response(null, { status: 404 }),
    } as never);

    renderScreen();

    await screen.findByText("Someone else's shelf");
    await user.click(screen.getByRole("button", { name: "Delete Someone else's shelf" }));
    await user.click(screen.getByRole("button", { name: "Delete shelf" }));

    await waitFor(() => expect(api.DELETE).toHaveBeenCalledWith("/shelves/shelf-not-mine"));
    expect(screen.queryByText("Someone else's shelf")).not.toBeInTheDocument();
  });

  it("[AC-016] creates a shelf with a valid name and shows it in the list", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([]);
    vi.mocked(api.POST).mockResolvedValue({
      data: { id: "shelf-new-1", name: "Poetry for the commute" },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();
    await waitFor(() => expect(api.GET).toHaveBeenCalledWith("/shelves"));

    const input = screen.getByLabelText("Shelf name");
    await user.type(input, "Poetry for the commute");
    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    await waitFor(() =>
      expect(api.POST).toHaveBeenCalledWith("/shelves", {
        body: { name: "Poetry for the commute" },
      }),
    );
    expect(await screen.findByText("Poetry for the commute")).toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("[AC-017] does not create the shelf and tells the user the name may be at most 100 characters", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([]);

    renderScreen();
    await waitFor(() => expect(api.GET).toHaveBeenCalledWith("/shelves"));

    const input = screen.getByLabelText("Shelf name");
    await user.type(input, "a".repeat(101));
    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(
      await screen.findByText("A shelf name may be at most 100 characters."),
    ).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-018] does not create the shelf and tells the user a name is required", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([]);

    renderScreen();
    await waitFor(() => expect(api.GET).toHaveBeenCalledWith("/shelves"));

    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(await screen.findByText("A shelf name is required.")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-018] does not create the shelf when the name is only whitespace", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([]);

    renderScreen();
    await waitFor(() => expect(api.GET).toHaveBeenCalledWith("/shelves"));

    const input = screen.getByLabelText("Shelf name");
    await user.type(input, "   ");
    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(await screen.findByText("A shelf name is required.")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-016] shows the server's message and does not add the shelf when the name is already in use", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([]);
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: {
        code: "shelf_name_already_in_use",
        message: "You already have a shelf with this name.",
      },
      response: new Response(null, { status: 409 }),
    } as never);

    renderScreen();
    await waitFor(() => expect(api.GET).toHaveBeenCalledWith("/shelves"));

    const input = screen.getByLabelText("Shelf name");
    await user.type(input, "Reread in winter");
    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(await screen.findByText("You already have a shelf with this name.")).toBeInTheDocument();
    expect(screen.queryByText("Reread in winter")).not.toBeInTheDocument();
  });

  it("[AC-014] renames the shelf shown in the list when renaming succeeds", async () => {
    const user = userEvent.setup();
    setSessionToken(crypto.randomUUID());
    mockShelves([{ id: "shelf-mine-1", name: "Old name" }]);
    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "shelf-mine-1", name: "New name" },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();

    await screen.findByText("Old name");
    await user.click(screen.getByRole("button", { name: "Rename Old name" }));
    const input = screen.getByLabelText("New name");
    await user.clear(input);
    await user.type(input, "New name");
    await user.click(screen.getByRole("button", { name: "Save name" }));

    expect(await screen.findByText("New name")).toBeInTheDocument();
    expect(screen.queryByText("Old name")).not.toBeInTheDocument();
  });
});
