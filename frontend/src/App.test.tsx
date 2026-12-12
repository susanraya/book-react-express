import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";
import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn() },
}));

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(api.GET).mockReset();
  });

  it("opens on Sign in, with no menu around it", () => {
    const { container } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(container.firstChild).not.toBeNull();
    // The menu belongs to the screens behind sign-in, so none of its links is here.
    expect(screen.queryByRole("link", { name: "My shelves" })).toBeNull();
  });

  it("[AC-008] sends a direct visit to the shelves page to sign-in with no shelf data when there is no session", () => {
    render(
      <MemoryRouter initialEntries={["/shelves"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Sign in to your shelves")).toBeInTheDocument();
    expect(screen.queryByText("My shelves")).not.toBeInTheDocument();
    // With no token at all, the guard never even asks the server.
    expect(api.GET).not.toHaveBeenCalled();
  });

  it("[AC-008] sends a direct visit to a shelf page to sign-in with no book data when there is no session", () => {
    render(
      <MemoryRouter initialEntries={["/shelf-detail"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Sign in to your shelves")).toBeInTheDocument();
    expect(screen.queryByText("The Employees")).not.toBeInTheDocument();
  });

  it("renders the shelves screen behind sign-in when /auth/me confirms the session", async () => {
    setSessionToken(crypto.randomUUID());
    vi.mocked(api.GET).mockResolvedValue({
      data: { id: "user-1", email: "reader@example.com" },
      error: undefined,
      response: new Response(),
    } as never);

    render(
      <MemoryRouter initialEntries={["/shelves"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "My shelves" })).toBeInTheDocument();
    expect(api.GET).toHaveBeenCalledWith("/auth/me");
  });

  it("[AC-009] returns an expired session to sign-in with no shelf data instead of rendering shelves", async () => {
    setSessionToken(crypto.randomUUID());
    vi.mocked(api.GET).mockResolvedValue({
      data: undefined,
      error: { message: "Session expired" },
      response: new Response(null, { status: 401 }),
    } as never);

    render(
      <MemoryRouter initialEntries={["/shelves"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Sign in to your shelves")).toBeInTheDocument();
    expect(screen.queryByText("My shelves")).not.toBeInTheDocument();
  });

  it("[AC-009] returns to sign-in when the live-session check itself fails", async () => {
    setSessionToken(crypto.randomUUID());
    vi.mocked(api.GET).mockRejectedValue(new Error("network error"));

    render(
      <MemoryRouter initialEntries={["/shelf-detail"]}>
        <App />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("Sign in to your shelves")).toBeInTheDocument());
  });
});
