import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./SignUp";
import { api } from "@/api/client";
import { getSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

describe("SignUp screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    window.localStorage.clear();
  });

  it("[AC-001] creates the account and signs the user in on a valid submission", async () => {
    const user = userEvent.setup();
    const sessionToken = crypto.randomUUID();
    vi.mocked(api.POST).mockResolvedValue({
      data: { user: { email: "alice.new@example.com" }, sessionToken },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();

    await user.type(screen.getByTestId("signup-email"), "alice.new@example.com");
    await user.type(screen.getByTestId("signup-password"), crypto.randomUUID());
    await user.click(screen.getByTestId("signup-submit"));

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith(
        "/auth/signup",
        expect.objectContaining({
          body: expect.objectContaining({ email: "alice.new@example.com" }),
        }),
      );
    });
    await waitFor(() => expect(getSessionToken()).toBe(sessionToken));
  });

  it("[AC-002] shows the already-in-use message and does not sign the user in", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "email_already_in_use", message: "This email is already in use." },
      response: new Response(),
    } as never);

    renderScreen();

    await user.type(screen.getByTestId("signup-email"), "rina.okafor@fastmail.com");
    await user.type(screen.getByTestId("signup-password"), crypto.randomUUID());
    await user.click(screen.getByTestId("signup-submit"));

    expect(await screen.findByTestId("signup-error")).toHaveTextContent(
      "This email is already in use.",
    );
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-003] tells the user both email and password are required when either is blank", async () => {
    const user = userEvent.setup();

    renderScreen();

    await user.click(screen.getByTestId("signup-submit"));

    expect(await screen.findByTestId("signup-error")).toHaveTextContent(
      "Both email and password are required.",
    );
    expect(api.POST).not.toHaveBeenCalled();
  });
});
