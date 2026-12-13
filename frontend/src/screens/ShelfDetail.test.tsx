import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./ShelfDetail";
import { api } from "@/api/client";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() },
}));

function renderScreen(shelfId = "shelf-mine-1") {
  return render(
    <MemoryRouter initialEntries={[`/shelf-detail/${shelfId}`]}>
      <Routes>
        <Route path="/shelf-detail/:shelfId" element={<Screen />} />
        <Route path="/shelves" element={<div>My shelves screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function mockApi({
  shelves = [{ id: "shelf-mine-1", name: "Translated fiction" }],
  books,
  booksError,
}: {
  shelves?: Array<{ id: string; name: string }>;
  books?: Array<{ id: string; title: string; author: string; status: "read" | "not-read" }>;
  booksError?: { code: string; message: string };
}) {
  vi.mocked(api.GET).mockImplementation(async (path: string) => {
    if (path === "/shelves") {
      return {
        data: { shelves },
        error: undefined,
        response: new Response(),
      } as never;
    }
    if (booksError) {
      return {
        data: undefined,
        error: booksError,
        response: new Response(null, { status: 404 }),
      } as never;
    }
    return {
      data: { books: books ?? [] },
      error: undefined,
      response: new Response(),
    } as never;
  });
}

describe("ShelfDetail screen", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
  });

  it("[AC-013] fetches the shelf's own books from GET /shelves/:shelfId/books and shows only those", async () => {
    mockApi({
      shelves: [{ id: "shelf-mine-1", name: "Translated fiction" }],
      books: [
        { id: "bk_1", title: "The Employees", author: "Olga Ravn", status: "not-read" },
        { id: "bk_2", title: "Kairos", author: "Jenny Erpenbeck", status: "read" },
      ],
    });

    renderScreen("shelf-mine-1");

    expect((await screen.findAllByText("The Employees")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Kairos").length).toBeGreaterThan(0);
    expect(api.GET).toHaveBeenCalledWith("/shelves/shelf-mine-1/books");
    // No book from a different shelf is invented or shown.
    expect(screen.queryByText("Hurricane Season")).not.toBeInTheDocument();
  });

  it("[AC-013] shows the read status the server returned for each of the shelf's own books", async () => {
    mockApi({
      books: [{ id: "bk_1", title: "Kairos", author: "Jenny Erpenbeck", status: "read" }],
    });

    renderScreen("shelf-mine-1");

    expect((await screen.findAllByText("Kairos")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Read").length).toBeGreaterThan(0);
  });

  it("[AC-013] shows the empty state when this shelf has no books of its own", async () => {
    mockApi({ books: [] });

    renderScreen("shelf-mine-1");

    expect(await screen.findByText("No books on this shelf yet")).toBeInTheDocument();
  });

  it("[AC-013] shows an error, and no book, when the shelf's books cannot be fetched (not this caller's shelf)", async () => {
    mockApi({
      booksError: { code: "not_found", message: "Shelf not found." },
    });

    renderScreen("shelf-not-mine");

    expect(await screen.findByText("The shelf did not load")).toBeInTheDocument();
    expect(screen.queryByText("The Employees")).not.toBeInTheDocument();
  });

  it("[AC-013] reloads this shelf's own books from the server on Try again", async () => {
    const user = userEvent.setup();
    mockApi({
      booksError: { code: "not_found", message: "Shelf not found." },
    });

    renderScreen("shelf-mine-1");

    expect(await screen.findByText("The shelf did not load")).toBeInTheDocument();

    mockApi({
      books: [{ id: "bk_1", title: "Flights", author: "Olga Tokarczuk", status: "not-read" }],
    });
    await user.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => expect(screen.getAllByText("Flights").length).toBeGreaterThan(0));
  });

  it("[AC-015] does not show or change the book when marking it read returns not-found", async () => {
    const user = userEvent.setup();
    mockApi({
      books: [{ id: "bk_1", title: "The Employees", author: "Olga Ravn", status: "not-read" }],
    });
    vi.mocked(api.PATCH).mockResolvedValue({
      data: undefined,
      error: { code: "not_found", message: "Book not found." },
      response: new Response(null, { status: 404 }),
    } as never);

    renderScreen("shelf-mine-1");

    const toggle = await screen.findByRole("checkbox", { name: "Read The Employees" });
    await user.click(toggle);

    await waitFor(() =>
      expect(api.PATCH).toHaveBeenCalledWith("/books/bk_1", { body: { read: true } }),
    );
    // Never shown or changed: the book is dropped from this shelf's own list.
    await waitFor(() => expect(screen.queryByText("The Employees")).not.toBeInTheDocument());
  });

  it("[AC-015] does not show or change the book when deleting it returns not-found", async () => {
    const user = userEvent.setup();
    mockApi({
      books: [{ id: "bk_1", title: "The Employees", author: "Olga Ravn", status: "not-read" }],
    });
    vi.mocked(api.DELETE).mockResolvedValue({
      data: undefined,
      error: { code: "not_found", message: "Book not found." },
      response: new Response(null, { status: 404 }),
    } as never);

    renderScreen("shelf-mine-1");

    await screen.findAllByText("The Employees");
    await user.click(screen.getByRole("button", { name: "Delete The Employees" }));
    await user.click(screen.getByRole("button", { name: "Delete book" }));

    await waitFor(() => expect(api.DELETE).toHaveBeenCalledWith("/books/bk_1"));
    expect(screen.queryByText("The Employees")).not.toBeInTheDocument();
  });

  it("[AC-015] marks the book read through the server when the request succeeds", async () => {
    const user = userEvent.setup();
    mockApi({
      books: [{ id: "bk_1", title: "The Employees", author: "Olga Ravn", status: "not-read" }],
    });
    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "bk_1", title: "The Employees", author: "Olga Ravn", status: "read" },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen("shelf-mine-1");

    const toggle = await screen.findByRole("checkbox", { name: "Read The Employees" });
    await user.click(toggle);

    await waitFor(() =>
      expect(api.PATCH).toHaveBeenCalledWith("/books/bk_1", { body: { read: true } }),
    );
    expect(await screen.findAllByText("Read")).not.toHaveLength(0);
  });

  it("[AC-032] marking a not-read book as read shows a read status", async () => {
    const user = userEvent.setup();
    mockApi({
      books: [{ id: "bk_1", title: "The Employees", author: "Olga Ravn", status: "not-read" }],
    });
    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "bk_1", title: "The Employees", author: "Olga Ravn", status: "read" },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen("shelf-mine-1");

    expect((await screen.findAllByText("Not read")).length).toBeGreaterThan(0);

    const toggle = await screen.findByRole("checkbox", { name: "Read The Employees" });
    expect(toggle).not.toBeChecked();
    await user.click(toggle);

    await waitFor(() =>
      expect(api.PATCH).toHaveBeenCalledWith("/books/bk_1", { body: { read: true } }),
    );
    await waitFor(() => expect(toggle).toBeChecked());
    expect(screen.getAllByText("Read").length).toBeGreaterThan(0);
  });

  it("[AC-033] marking a read book as not-read shows a not-read status", async () => {
    const user = userEvent.setup();
    mockApi({
      books: [{ id: "bk_1", title: "Kairos", author: "Jenny Erpenbeck", status: "read" }],
    });
    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "bk_1", title: "Kairos", author: "Jenny Erpenbeck", status: "not-read" },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen("shelf-mine-1");

    expect((await screen.findAllByText("Kairos")).length).toBeGreaterThan(0);

    const toggle = await screen.findByRole("checkbox", { name: "Read Kairos" });
    expect(toggle).toBeChecked();
    await user.click(toggle);

    await waitFor(() =>
      expect(api.PATCH).toHaveBeenCalledWith("/books/bk_1", { body: { read: false } }),
    );
    await waitFor(() => expect(toggle).not.toBeChecked());
    expect(screen.getAllByText("Not read").length).toBeGreaterThan(0);
  });
});
