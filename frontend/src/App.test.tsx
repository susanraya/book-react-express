import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import App from "./App";
import { setSessionToken } from "@/lib/api";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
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

  it("[AC-007] sends a direct visit to the shelves page to sign-in with no shelf data when there is no session", () => {
    render(
      <MemoryRouter initialEntries={["/shelves"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Sign in to your shelves")).toBeInTheDocument();
    expect(screen.queryByText("My shelves")).not.toBeInTheDocument();
  });

  it("[AC-007] sends a direct visit to a shelf page to sign-in with no book data when there is no session", () => {
    render(
      <MemoryRouter initialEntries={["/shelf-detail"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Sign in to your shelves")).toBeInTheDocument();
    expect(screen.queryByText("The Employees")).not.toBeInTheDocument();
  });

  it("renders the shelves screen behind sign-in when a session token is present", () => {
    setSessionToken(crypto.randomUUID());
    render(
      <MemoryRouter initialEntries={["/shelves"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "My shelves" })).toBeInTheDocument();
  });
});
