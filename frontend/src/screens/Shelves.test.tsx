import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./Shelves";
import { api } from "@/api/client";
import { getSessionToken, setSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/shelves"]}>
      <Routes>
        <Route path="/shelves" element={<Screen />} />
        <Route path="/sign-in" element={<div>Sign in to your shelves</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Shelves screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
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

  it("[AC-011] never asks for payment, a plan, or billing details on the shelves screen", () => {
    setSessionToken(crypto.randomUUID());
    renderScreen();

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
});
