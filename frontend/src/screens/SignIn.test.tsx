import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./SignIn";
import { api } from "@/api/client";
import { getSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/sign-in"]}>
      <Routes>
        <Route path="/sign-in" element={<Screen />} />
        <Route path="/shelves" element={<div>My shelves</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("SignIn screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    window.localStorage.clear();
  });

  it("[AC-004] signs the user in and redirects to the shelves view on a correct submission", async () => {
    const user = userEvent.setup();
    const sessionToken = crypto.randomUUID();
    vi.mocked(api.POST).mockResolvedValue({
      data: { user: { email: "rina.okafor@fastmail.com" }, sessionToken },
      error: undefined,
      response: new Response(),
    } as never);

    const { container } = renderScreen();

    await user.type(screen.getByLabelText("Email address"), "rina.okafor@fastmail.com");
    await user.type(screen.getByLabelText("Password"), crypto.randomUUID());
    await user.click(container.querySelector('button[type="submit"]'));

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith(
        "/auth/signin",
        expect.objectContaining({
          body: expect.objectContaining({ email: "rina.okafor@fastmail.com" }),
        }),
      );
    });
    await waitFor(() => expect(getSessionToken()).toBe(sessionToken));
    expect(await screen.findByText("My shelves")).toBeInTheDocument();
  });

  it("[AC-010] offers no password-reset or email-verification option anywhere on the sign-in screen", () => {
    renderScreen();

    expect(screen.queryByText(/forgot password/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/reset password/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/verify your email/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /reset|forgot|verify/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /reset|forgot|verify/i })).not.toBeInTheDocument();
  });

  it("[AC-005][NFR-004] shows one generic sign-in failed message and does not sign in on a wrong email or password", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "signin_failed", message: "Sign-in failed." },
      response: new Response(),
    } as never);

    const { container } = renderScreen();

    await user.type(screen.getByLabelText("Email address"), "unknown@example.com");
    await user.type(screen.getByLabelText("Password"), crypto.randomUUID());
    await user.click(container.querySelector('button[type="submit"]'));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(
      "We could not sign you in. Check your email and password, then try again.",
    );
    expect(getSessionToken()).toBeNull();
    expect(screen.queryByText("My shelves")).not.toBeInTheDocument();
  });
});
