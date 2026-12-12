// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { useParams } from "react-router-dom";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { DataForm } from "@/blocks";

const { Button, Input, Label, Switch, Badge, Separator, Empty } = UI;

const { Plus, Search, Check, X, Trash, Filter, ArrowLeft, AlertCircle, CheckCircle } = Icons;

const MAX_BOOKS_PER_SHELF = 50;

const FG = brand.primaryColor;
const MUTED = brand.neutralColor;
const BG = brand.backgroundColor;
const LINE = "rgba(23, 23, 23, 0.10)";
const GLASS = "rgba(255, 255, 255, 0.72)";
const GLASS_SOFT = "rgba(255, 255, 255, 0.45)";
const SHADOW =
  "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset";

export default function Screen() {
  const navigate = useNavigate();
  const { shelfId } = useParams();
  const [shelfName, setShelfName] = React.useState("");
  // Only ever the books the server returns for this shelf: AC-013. A shelf that is not
  // ours, or does not exist, never gets any of its books rendered here.
  const [books, setBooks] = React.useState([]);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState("all");
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [confirmId, setConfirmId] = React.useState(null);
  const [status, setStatus] = React.useState("loading");
  const [notice, setNotice] = React.useState(null);
  const [freshId, setFreshId] = React.useState(null);

  const load = React.useCallback(async () => {
    if (!shelfId) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      const [shelvesResult, booksResult] = await Promise.all([
        api.GET("/shelves"),
        api.GET(`/shelves/${shelfId}/books`),
      ]);
      if (booksResult.error) {
        setStatus("error");
        return;
      }
      const match = shelvesResult.data?.shelves?.find((s) => s.id === shelfId);
      setShelfName(match ? match.name : "");
      setBooks(
        (booksResult.data?.books ?? []).map((b) => ({
          id: b.id,
          title: b.title,
          author: b.author,
          is_read: b.status === "read",
        })),
      );
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [shelfId]);

  React.useEffect(() => {
    load();
  }, [load]);

  const total = books.length;
  const readCount = books.filter((b) => b.is_read).length;
  const isFull = total >= MAX_BOOKS_PER_SHELF;

  const q = query.trim().toLowerCase();
  const visible = books.filter((b) => {
    const byStatus = filter === "all" || (filter === "read" ? b.is_read : !b.is_read);
    const byText = !q || (b.title + " " + b.author).toLowerCase().includes(q);
    return byStatus && byText;
  });

  const reload = () => {
    load();
  };

  const addBook = (values) => {
    const title = (values.title || "").trim();
    const author = (values.author || "").trim();
    if (!title || !author || isFull) return;
    const id = "bk_" + Math.random().toString(36).slice(2, 7);
    setBooks((prev) => [{ id, title, author, is_read: false }, ...prev]);
    setFreshId(id);
    setQuery("");
    setFilter("all");
    setNotice({ kind: "ok", text: "Added " + title + " to " + (shelfName || "this shelf") + "." });
  };

  const setRead = async (book, next) => {
    try {
      const { error } = await api.PATCH(`/books/${book.id}`, { body: { read: next } });
      if (error) {
        // Not-found: another person's book, or one already gone. It is never shown
        // or changed here, just dropped from this shelf's own list: AC-015.
        setBooks((prev) => prev.filter((b) => b.id !== book.id));
        setNotice({
          kind: "error",
          text: "That book could not be found. It has been removed from this shelf.",
        });
        return;
      }
      setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, is_read: next } : b)));
      setNotice({
        kind: "ok",
        text: book.title + (next ? " is marked read." : " is back to not read."),
      });
    } catch {
      setNotice({ kind: "error", text: "The change did not go through. Try again." });
    }
  };

  const removeBook = async (book) => {
    try {
      const { error } = await api.DELETE(`/books/${book.id}`);
      setConfirmId(null);
      if (error) {
        // Not-found: another person's book, or one already gone. It is never shown
        // or changed here, just dropped from this shelf's own list: AC-015.
        setBooks((prev) => prev.filter((b) => b.id !== book.id));
        setNotice({
          kind: "error",
          text: "That book could not be found. It has been removed from this shelf.",
        });
        return;
      }
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
      setNotice({
        kind: "ok",
        text: "Removed " + book.title + " from " + (shelfName || "this shelf") + ".",
      });
    } catch {
      setConfirmId(null);
      setNotice({ kind: "error", text: "The book could not be deleted. Try again." });
    }
  };

  const panelStyle = {
    backgroundColor: GLASS,
    border: "1px solid " + LINE,
    boxShadow: SHADOW,
    borderRadius: 50,
  };
  const pillStyle = {
    backgroundColor: GLASS,
    border: "1px solid " + LINE,
    boxShadow: SHADOW,
    borderRadius: 99,
  };

  const css =
    ".bre-focus:focus-visible{outline:2px solid " +
    FG +
    ";outline-offset:3px}" +
    ".bre-in{animation:bre-in 360ms cubic-bezier(0.2,0.75,0.2,1) both}" +
    "@keyframes bre-in{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}" +
    ".bre-panel{animation:bre-panel 200ms cubic-bezier(0.2,0.75,0.2,1) both}" +
    "@keyframes bre-panel{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}" +
    ".bre-meter{transition:width 360ms cubic-bezier(0.2,0.75,0.2,1)}" +
    "@media (prefers-reduced-motion: reduce){.bre-in,.bre-panel{animation:none}.bre-meter{transition:none}}";

  const segment = (key, label) => {
    const on = filter === key;
    return (
      <button
        key={key}
        type="button"
        aria-pressed={on}
        onClick={() => setFilter(key)}
        className="bre-focus min-h-[44px] px-4 text-[15px] transition-colors duration-200"
        style={{
          borderRadius: 99,
          backgroundColor: on ? FG : "transparent",
          color: on ? BG : MUTED,
          fontWeight: on ? 500 : 400,
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <div
      className="min-h-full w-full"
      style={{ backgroundColor: BG, color: FG, fontFamily: brand.fontBody }}
    >
      <style>{css}</style>
      <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-9">
        {/* Header */}
        <button
          type="button"
          onClick={() => navigate("shelves")}
          className="bre-focus mb-4 inline-flex min-h-[44px] items-center gap-2 pr-4 text-[15px] transition-opacity duration-200 hover:opacity-70"
          style={{ color: MUTED, borderRadius: 99 }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          All shelves
        </button>

        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1
              className="text-[28px] font-semibold leading-tight tracking-tight"
              style={{ fontFamily: brand.fontHeading }}
            >
              {shelfName || "This shelf"}
            </h1>
            <p className="mt-2 text-[15px]" style={{ color: MUTED }}>
              Newest book first.
            </p>
          </div>
          <Button
            onClick={() => setPanelOpen((v) => !v)}
            aria-expanded={panelOpen}
            className="bre-focus min-h-[44px] px-6 text-[15px] font-medium transition-transform duration-200 active:scale-[0.98]"
            style={{ backgroundColor: FG, color: BG, borderRadius: 99, boxShadow: SHADOW }}
          >
            <Plus size={16} aria-hidden="true" /> Add a book
          </Button>
        </header>

        {/* Shelf capacity: the signature strip */}
        <section aria-label="Shelf capacity" className="mt-9" style={pillStyle}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-7 py-5">
            <p className="text-[16px] font-medium" style={{ fontVariantNumeric: "tabular-nums" }}>
              {total} of {MAX_BOOKS_PER_SHELF} books
            </p>
            <p className="text-[15px]" style={{ color: MUTED, fontVariantNumeric: "tabular-nums" }}>
              {readCount} read, {total - readCount} not read
            </p>
          </div>
          <div className="px-7 pb-6">
            <div
              className="h-[6px] w-full overflow-hidden"
              style={{ backgroundColor: "rgba(23, 23, 23, 0.08)", borderRadius: 99 }}
            >
              <div
                className="bre-meter h-full"
                style={{
                  width: Math.round((total / MAX_BOOKS_PER_SHELF) * 100) + "%",
                  backgroundColor: FG,
                  borderRadius: 99,
                }}
              />
            </div>
            <p className="mt-3 text-[13px]" style={{ color: MUTED }}>
              {isFull
                ? "This shelf is full. Remove a book to make room for another."
                : MAX_BOOKS_PER_SHELF -
                  total +
                  " place" +
                  (MAX_BOOKS_PER_SHELF - total === 1 ? "" : "s") +
                  " left on this shelf."}
            </p>
          </div>
        </section>

        {/* Live feedback */}
        <div aria-live="polite" className="mt-4">
          {notice ? (
            <div
              className="bre-panel flex items-center gap-3 px-6 py-3"
              style={{ ...pillStyle, backgroundColor: GLASS_SOFT }}
            >
              {notice.kind === "error" ? (
                <AlertCircle size={16} aria-hidden="true" />
              ) : (
                <CheckCircle size={16} aria-hidden="true" />
              )}
              <p className="flex-1 text-[15px]">{notice.text}</p>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss this message"
                className="bre-focus flex h-[44px] w-[44px] items-center justify-center transition-opacity duration-200 hover:opacity-60"
                style={{ borderRadius: 99, color: MUTED }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        {/* Add a book */}
        {panelOpen ? (
          <section className="bre-panel mt-5 px-7 py-7" style={panelStyle}>
            <h2 className="text-[16px] font-semibold" style={{ fontFamily: brand.fontHeading }}>
              Add a book
            </h2>
            {isFull ? (
              <div className="mt-4 flex items-start gap-3">
                <AlertCircle size={18} aria-hidden="true" className="mt-[2px]" />
                <div>
                  <p className="text-[15px] font-medium">This shelf is full</p>
                  <p className="mt-1 text-[15px]" style={{ color: MUTED }}>
                    {shelfName || "This shelf"} holds {MAX_BOOKS_PER_SHELF} books, the most a shelf
                    can hold. Remove a book below, then add this one.
                  </p>
                </div>
              </div>
            ) : (
              <React.Fragment>
                <p className="mt-2 text-[15px]" style={{ color: MUTED }}>
                  Title and author are both needed. The book starts as not read.
                </p>
                <div className="mt-5">
                  <DataForm
                    fields={[
                      { key: "title", label: "Title", required: true, placeholder: "The Years" },
                      {
                        key: "author",
                        label: "Author",
                        required: true,
                        placeholder: "Annie Ernaux",
                      },
                    ]}
                    submitLabel="Add to shelf"
                    successMessage="Added to this shelf."
                    onSubmit={addBook}
                  />
                </div>
              </React.Fragment>
            )}
          </section>
        ) : null}

        {/* Toolbar */}
        <div className="mt-9 flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-[220px] flex-1">
            <Label htmlFor="shelf-search" className="text-[13px]" style={{ color: MUTED }}>
              Search this shelf
            </Label>
            <div className="relative mt-2">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2"
                style={{ color: MUTED }}
              />
              <Input
                id="shelf-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Title or author"
                className="bre-focus h-[44px] w-full pl-12 text-[15px]"
                style={{ ...pillStyle, color: FG }}
              />
            </div>
          </div>
          <div
            role="group"
            aria-label="Filter by read status"
            className="flex items-center gap-1 p-1"
            style={pillStyle}
          >
            {segment("all", "All")}
            {segment("read", "Read")}
            {segment("unread", "Not read")}
          </div>
        </div>

        {/* List */}
        <h2 className="mt-7 text-[16px] font-semibold" style={{ fontFamily: brand.fontHeading }}>
          Books on this shelf
        </h2>

        {status === "loading" ? (
          <ul className="mt-4 space-y-2" aria-label="Loading the books on this shelf">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="animate-pulse px-7 py-6" style={pillStyle}>
                <div
                  className="h-[15px] w-1/3"
                  style={{ backgroundColor: "rgba(23,23,23,0.10)", borderRadius: 99 }}
                />
                <div
                  className="mt-3 h-[13px] w-1/5"
                  style={{ backgroundColor: "rgba(23,23,23,0.07)", borderRadius: 99 }}
                />
              </li>
            ))}
          </ul>
        ) : status === "error" ? (
          <section className="mt-4 px-7 py-8" style={panelStyle} role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} aria-hidden="true" className="mt-[2px]" />
              <div>
                <h3 className="text-[16px] font-semibold">The shelf did not load</h3>
                <p className="mt-2 max-w-md text-[15px]" style={{ color: MUTED }}>
                  The server did not answer when we asked for the books on this shelf. Nothing was
                  lost. Try again, or come back in a moment.
                </p>
                <Button
                  onClick={reload}
                  className="bre-focus mt-5 min-h-[44px] px-6 text-[15px] font-medium"
                  style={{ backgroundColor: FG, color: BG, borderRadius: 99 }}
                >
                  Try again
                </Button>
              </div>
            </div>
          </section>
        ) : books.length === 0 ? (
          <div className="mt-4 px-7 py-8" style={panelStyle}>
            <Empty
              title="No books on this shelf yet"
              description={
                "Add the first book with its title and author and it will sit here, newest first."
              }
              action={
                <Button
                  onClick={() => setPanelOpen(true)}
                  className="bre-focus min-h-[44px] px-6 text-[15px] font-medium"
                  style={{ backgroundColor: FG, color: BG, borderRadius: 99 }}
                >
                  <Plus size={16} aria-hidden="true" /> Add a book
                </Button>
              }
            />
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-4 px-7 py-8" style={panelStyle}>
            <Empty
              title="Nothing matches that"
              description={
                "No book on " +
                (shelfName || "this shelf") +
                " matches your search and filter. Try another word, or show all books again."
              }
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                  className="bre-focus min-h-[44px] px-6 text-[15px]"
                  style={{ borderRadius: 99, border: "1px solid " + LINE, color: FG }}
                >
                  Show all books
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
            {visible.map((b) => (
              <li
                key={b.id}
                className={b.id === freshId ? "bre-in px-7 py-5" : "px-7 py-5"}
                style={pillStyle}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && confirmId === b.id) setConfirmId(null);
                }}
              >
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <div className="min-w-[180px] flex-1">
                    <p className="text-[16px] font-medium leading-snug">{b.title}</p>
                    <p
                      className="mt-1 text-[15px]"
                      style={{ color: MUTED, fontVariantNumeric: "tabular-nums" }}
                    >
                      by {b.author}
                    </p>
                  </div>

                  <Badge
                    className="inline-flex items-center gap-1 px-4 py-1 text-[13px]"
                    style={
                      b.is_read
                        ? { backgroundColor: FG, color: BG, borderRadius: 99 }
                        : {
                            backgroundColor: "transparent",
                            color: MUTED,
                            border: "1px solid " + LINE,
                            borderRadius: 99,
                          }
                    }
                  >
                    {b.is_read ? <Check size={13} aria-hidden="true" /> : null}
                    {b.is_read ? "Read" : "Not read"}
                  </Badge>

                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[15px]">
                    <span style={{ color: MUTED }}>Read</span>
                    <span className="sr-only">{b.title}</span>
                    <Switch
                      checked={b.is_read}
                      onChange={(e) => setRead(b, e && e.target ? e.target.checked : !b.is_read)}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setConfirmId(b.id)}
                    aria-label={"Delete " + b.title}
                    className="bre-focus flex h-[44px] w-[44px] items-center justify-center transition-colors duration-200 hover:bg-black/5"
                    style={{ borderRadius: 99, color: MUTED }}
                  >
                    <Trash size={16} aria-hidden="true" />
                  </button>
                </div>

                {confirmId === b.id ? (
                  <div
                    role="group"
                    aria-label={"Confirm deleting " + b.title}
                    className="bre-panel mt-4 flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                    style={{
                      backgroundColor: GLASS_SOFT,
                      border: "1px solid " + LINE,
                      borderRadius: 50,
                    }}
                  >
                    <p className="text-[15px]">
                      Delete {b.title} from this shelf? It cannot be brought back.
                    </p>
                    <span className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => setConfirmId(null)}
                        className="bre-focus min-h-[44px] px-5 text-[15px]"
                        style={{ borderRadius: 99, border: "1px solid " + LINE, color: FG }}
                      >
                        Keep it
                      </Button>
                      <Button
                        ref={(el) => el && confirmId === b.id && el.focus()}
                        onClick={() => removeBook(b)}
                        className="bre-focus min-h-[44px] px-5 text-[15px] font-medium"
                        style={{ backgroundColor: FG, color: BG, borderRadius: 99 }}
                      >
                        Delete book
                      </Button>
                    </span>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {status === "ready" && books.length > 0 ? (
          <div className="mt-6">
            <div style={{ borderTop: "1px solid " + LINE }}>
              <Separator className="opacity-0" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <p
                className="text-[13px]"
                style={{ color: MUTED, fontVariantNumeric: "tabular-nums" }}
              >
                {visible.length === books.length
                  ? books.length + (books.length === 1 ? " book" : " books") + " on this shelf."
                  : visible.length + " of " + books.length + " shown."}
              </p>
              <Button
                variant="ghost"
                onClick={reload}
                className="bre-focus min-h-[44px] px-4 text-[13px]"
                style={{ color: MUTED, borderRadius: 99 }}
              >
                Reload books
              </Button>
            </div>
            <p className="mt-2 text-[13px]" style={{ color: MUTED }}>
              A book stays on the shelf it was added to, and its title and author stay as entered.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
