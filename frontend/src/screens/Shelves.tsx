// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { clearSessionToken } from "@/lib/api";
import { api } from "@/api/client";
import { DataList } from "@/blocks";

const { Button, Input, Label, Separator } = UI;

const { Plus, X, Clock, Trash, AlertCircle, CheckCircle } = Icons;

const MAX_BOOKS_PER_SHELF = 50;
const ACCOUNT_EMAIL = "susan.raya@quorq.ai";
const TODAY = "12 Dec 2026";

const INITIAL_SHELVES = [
  { id: "shf_8821", name: "Noir on the nightstand", books: 7, read: 3, created: "9 Dec 2026" },
  { id: "shf_8714", name: "Reread in winter", books: 12, read: 12, created: "4 Dec 2026" },
  { id: "shf_8690", name: "Borrowed from Dad", books: 4, read: 1, created: "28 Nov 2026" },
  {
    id: "shf_8655",
    name: "Cookbooks I actually cook from",
    books: 9,
    read: 2,
    created: "21 Nov 2026",
  },
  { id: "shf_8602", name: "Translated fiction", books: 23, read: 14, created: "9 Nov 2026" },
  { id: "shf_8540", name: "Read aloud with Mira", books: 50, read: 31, created: "30 Oct 2026" },
  { id: "shf_8498", name: "Half finished, no shame", books: 6, read: 0, created: "17 Oct 2026" },
  { id: "shf_8431", name: "Essays and criticism", books: 3, read: 3, created: "2 Oct 2026" },
];

const FG = brand.primaryColor;
const MUTED = brand.neutralColor;
const BG = brand.backgroundColor;
const SURFACE = `color-mix(in srgb, white 72%, ${BG})`;
const SURFACE_SOFT = `color-mix(in srgb, white 46%, ${BG})`;
const LINE = `color-mix(in srgb, ${FG} 13%, transparent)`;
const GLASS =
  "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset";
const EASE = "cubic-bezier(0.2, 0.75, 0.2, 1)";

const CSS = `
.bre :is(button, a, input, [tabindex]):focus-visible { outline: 2px solid ${FG}; outline-offset: 2px; }
.bre .bre-bar:focus-within { outline: 2px solid ${FG}; outline-offset: 2px; }
.bre .bre-bar input:focus-visible { outline: none; }
.bre button { transition: transform 200ms ${EASE}, background-color 200ms ${EASE}, color 200ms ${EASE}, border-color 200ms ${EASE}; }
.bre button:not(:disabled):active { transform: translateY(1px); }
.bre button:disabled { opacity: 0.45; cursor: not-allowed; }
@keyframes bre-rise { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: none; } }
.bre .bre-rise { animation: bre-rise 360ms ${EASE} both; }
@media (prefers-reduced-motion: reduce) {
  .bre .bre-rise { animation-duration: 1ms; }
  .bre button { transition-duration: 1ms; }
}
`;

export default function Screen() {
  const navigate = useNavigate();
  const [shelves, setShelves] = React.useState(INITIAL_SHELVES);
  const [name, setName] = React.useState("");
  const [createError, setCreateError] = React.useState("");
  const [notice, setNotice] = React.useState(null);
  const [panel, setPanel] = React.useState(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [renameError, setRenameError] = React.useState("");
  const [listState, setListState] = React.useState("ready");
  const [synced, setSynced] = React.useState("4 minutes ago");
  const [leaving, setLeaving] = React.useState(false);

  const timers = React.useRef([]);
  const renameRef = React.useRef(null);
  const createRef = React.useRef(null);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  React.useEffect(() => {
    if (panel && panel.mode === "rename" && renameRef.current) renameRef.current.focus();
  }, [panel]);

  const after = (ms, fn) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const checkName = (value, exceptId) => {
    const v = value.trim();
    if (!v) return "A name is required.";
    if (v.length > 100) return "A name can be at most 100 characters. Yours is " + v.length + ".";
    const taken = shelves.some(
      (s) => s.id !== exceptId && s.name.trim().toLowerCase() === v.toLowerCase(),
    );
    if (taken) return "That name is taken. One of your shelves already uses it.";
    return "";
  };

  const handleCreate = (event) => {
    event.preventDefault();
    const problem = checkName(name, null);
    if (problem) {
      setCreateError(problem);
      return;
    }
    const fresh = {
      id: "shf_" + (9100 + shelves.length),
      name: name.trim(),
      books: 0,
      read: 0,
      created: TODAY,
    };
    setShelves([fresh, ...shelves]);
    setCreateError("");
    setName("");
    setNotice({
      tone: "ok",
      text: "Shelf “" + fresh.name + "” created. It is empty until you add a book.",
    });
  };

  const handleRename = (event) => {
    event.preventDefault();
    const problem = checkName(renameValue, panel.id);
    if (problem) {
      setRenameError(problem);
      return;
    }
    const before = shelves.find((s) => s.id === panel.id);
    setShelves(shelves.map((s) => (s.id === panel.id ? { ...s, name: renameValue.trim() } : s)));
    setNotice({ tone: "ok", text: "“" + before.name + "” is now “" + renameValue.trim() + "”." });
    setPanel(null);
    setRenameError("");
  };

  const handleDelete = () => {
    const gone = shelves.find((s) => s.id === panel.id);
    setShelves(shelves.filter((s) => s.id !== panel.id));
    setNotice({
      tone: "ok",
      text: "Shelf “" + gone.name + "” deleted, along with its " + gone.books + " books.",
    });
    setPanel(null);
  };

  const refresh = () => {
    setListState("loading");
    after(700, () => {
      setListState("ready");
      setSynced("just now");
    });
  };

  const signOut = async () => {
    setLeaving(true);
    try {
      await api.POST("/auth/signout");
    } catch {
      // Fall through: the session still ends locally below.
    } finally {
      // The session ends locally even if the request fails: no one using this
      // browser afterwards should be able to reach the data behind it.
      clearSessionToken();
      navigate("sign-in");
    }
  };

  const onPanelKeyDown = (event) => {
    if (event.key === "Escape") {
      setPanel(null);
      setRenameError("");
    }
  };

  const target = panel ? shelves.find((s) => s.id === panel.id) : null;
  const totalBooks = shelves.reduce((sum, s) => sum + s.books, 0);
  const items = shelves.map((s) => ({
    id: s.id,
    title: s.name,
    subtitle:
      s.books === 0 ? "No books yet" : s.read + " read, " + (s.books - s.read) + " not read",
    meta: "Created " + s.created,
    badge:
      s.books >= MAX_BOOKS_PER_SHELF
        ? "Full, " + s.books + " of " + MAX_BOOKS_PER_SHELF
        : s.books + (s.books === 1 ? " book" : " books"),
  }));
  const resolvedState =
    listState !== "ready" ? listState : shelves.length === 0 ? "empty" : "ready";

  const pill = {
    borderRadius: 99,
    border: "1px solid " + LINE,
    backgroundColor: SURFACE,
    boxShadow: GLASS,
  };
  const darkButton = {
    borderRadius: 99,
    backgroundColor: FG,
    color: BG,
    fontSize: 15,
    boxShadow: GLASS,
  };
  const quietButton = {
    borderRadius: 99,
    border: "1px solid " + LINE,
    backgroundColor: SURFACE_SOFT,
    color: FG,
    fontSize: 15,
  };

  return (
    <div
      className="bre min-h-full w-full"
      style={{ backgroundColor: BG, color: FG, fontFamily: brand.fontBody, fontSize: 16 }}
    >
      <style>{CSS}</style>

      <div className="mx-auto w-full max-w-[780px] px-[16px] py-[36px]">
        <header className="flex flex-wrap items-start justify-between gap-[16px]">
          <div>
            <h1 className="font-semibold tracking-tight" style={{ fontSize: 36, lineHeight: 1.1 }}>
              My shelves
            </h1>
            <p
              className="mt-[7px]"
              style={{ fontSize: 15, color: MUTED, fontVariantNumeric: "tabular-nums" }}
            >
              {shelves.length} shelves, {totalBooks} books. Private to {ACCOUNT_EMAIL}.
            </p>
          </div>
          <Button
            type="button"
            onClick={signOut}
            disabled={leaving}
            className="h-[44px] px-[21px] font-medium"
            style={quietButton}
          >
            {leaving ? "Signing out" : "Sign out"}
          </Button>
        </header>

        <section className="mt-[35px]" aria-labelledby="new-shelf-heading">
          <h2 id="new-shelf-heading" className="font-semibold" style={{ fontSize: 16 }}>
            Start a shelf
          </h2>
          <form onSubmit={handleCreate} noValidate className="mt-[12px]">
            <Label htmlFor="shelf-name" style={{ fontSize: 15, color: MUTED }}>
              Shelf name
            </Label>
            <div className="bre-bar mt-[7px] flex items-center gap-[7px] p-[7px]" style={pill}>
              <Input
                id="shelf-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (createError) setCreateError("");
                }}
                ref={createRef}
                aria-invalid={createError ? "true" : "false"}
                aria-describedby="shelf-name-help"
                placeholder="Poetry for the commute"
                className="h-[44px] min-w-0 flex-1 border-0 bg-transparent px-[16px]"
                style={{ fontSize: 16, color: FG, boxShadow: "none", borderRadius: 99 }}
              />
              <span
                aria-hidden="true"
                className="hidden shrink-0 sm:inline"
                style={{ fontSize: 15, color: MUTED, fontVariantNumeric: "tabular-nums" }}
              >
                {name.trim().length}/100
              </span>
              <Button
                type="submit"
                className="h-[44px] shrink-0 px-[21px] font-medium"
                style={darkButton}
              >
                <Plus className="mr-[7px] inline h-4 w-4 align-[-2px]" aria-hidden="true" />
                Create shelf
              </Button>
            </div>
            <p
              id="shelf-name-help"
              className="mt-[7px] px-[16px]"
              style={{ fontSize: 15, color: MUTED }}
            >
              Up to 100 characters. Each of your shelves needs its own name.
            </p>
            {createError ? (
              <p
                role="alert"
                className="bre-rise mt-[7px] flex items-start gap-[7px] px-[16px] font-medium"
                style={{ fontSize: 15, color: FG }}
              >
                <AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
                {createError}
              </p>
            ) : null}
          </form>
        </section>

        {notice ? (
          <div
            role="status"
            className="bre-rise mt-[21px] flex items-start gap-[12px] p-[16px]"
            style={{ borderRadius: 10, border: "1px solid " + LINE, backgroundColor: SURFACE }}
          >
            <CheckCircle
              className="mt-[2px] h-5 w-5 shrink-0"
              aria-hidden="true"
              style={{ color: FG }}
            />
            <p className="flex-1" style={{ fontSize: 15 }}>
              {notice.text}
            </p>
            <Button
              type="button"
              aria-label="Dismiss this message"
              onClick={() => setNotice(null)}
              className="h-[44px] w-[44px] shrink-0 items-center justify-center"
              style={{ borderRadius: 99, backgroundColor: "transparent", color: MUTED }}
            >
              <X className="mx-auto h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        ) : null}

        {panel && target ? (
          <section
            className="bre-rise mt-[21px] p-[21px]"
            style={{
              borderRadius: 10,
              border: "1px solid " + LINE,
              backgroundColor: SURFACE,
              boxShadow: GLASS,
            }}
            onKeyDown={onPanelKeyDown}
            aria-labelledby="panel-heading"
          >
            {panel.mode === "rename" ? (
              <form onSubmit={handleRename} noValidate>
                <h2 id="panel-heading" className="font-semibold" style={{ fontSize: 16 }}>
                  Rename “{target.name}”
                </h2>
                <Label
                  htmlFor="rename-input"
                  className="mt-[12px] block"
                  style={{ fontSize: 15, color: MUTED }}
                >
                  New name
                </Label>
                <Input
                  id="rename-input"
                  ref={renameRef}
                  value={renameValue}
                  onChange={(e) => {
                    setRenameValue(e.target.value);
                    if (renameError) setRenameError("");
                  }}
                  aria-invalid={renameError ? "true" : "false"}
                  className="mt-[7px] h-[44px] w-full px-[16px]"
                  style={{ ...pill, fontSize: 16, color: FG }}
                />
                {renameError ? (
                  <p
                    role="alert"
                    className="mt-[7px] flex items-start gap-[7px] font-medium"
                    style={{ fontSize: 15 }}
                  >
                    <AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
                    {renameError}
                  </p>
                ) : null}
                <div className="mt-[16px] flex flex-wrap gap-[7px]">
                  <Button
                    type="submit"
                    className="h-[44px] px-[21px] font-medium"
                    style={darkButton}
                  >
                    Save name
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setPanel(null);
                      setRenameError("");
                    }}
                    className="h-[44px] px-[21px]"
                    style={quietButton}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div>
                <h2 id="panel-heading" className="font-semibold" style={{ fontSize: 16 }}>
                  Delete “{target.name}”?
                </h2>
                <p className="mt-[7px]" style={{ fontSize: 15, color: MUTED }}>
                  The shelf goes, and so do the {target.books} books on it. This cannot be undone.
                </p>
                <div className="mt-[16px] flex flex-wrap gap-[7px]">
                  <Button
                    type="button"
                    onClick={handleDelete}
                    autoFocus
                    className="h-[44px] px-[21px] font-medium"
                    style={darkButton}
                  >
                    <Trash className="mr-[7px] inline h-4 w-4 align-[-2px]" aria-hidden="true" />
                    Delete shelf and {target.books} books
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setPanel(null)}
                    className="h-[44px] px-[21px]"
                    style={quietButton}
                  >
                    Keep shelf
                  </Button>
                </div>
              </div>
            )}
          </section>
        ) : null}

        <section className="mt-[35px]" aria-labelledby="shelves-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-[12px]">
            <h2 id="shelves-heading" className="font-semibold" style={{ fontSize: 16 }}>
              Your shelves
            </h2>
            <p className="flex items-center gap-[7px]" style={{ fontSize: 15, color: MUTED }}>
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Synced {synced}</span>
              <Button
                type="button"
                onClick={refresh}
                disabled={listState === "loading"}
                className="h-[44px] px-[16px]"
                style={quietButton}
              >
                {listState === "loading" ? "Refreshing" : "Refresh"}
              </Button>
            </p>
          </div>

          <div className="mt-[12px]">
            <DataList
              items={items}
              layout="rows"
              searchable
              state={resolvedState}
              emptyText={
                shelves.length === 0
                  ? "No shelves yet. Name one above, say “Noir on the nightstand”, and it shows up here."
                  : "No shelf matches that search. Try part of the name you gave it."
              }
              actions={[
                { key: "rename", label: "Rename" },
                { key: "delete", label: "Delete" },
              ]}
              onAction={(key, item) => {
                setNotice(null);
                if (key === "rename") {
                  setRenameValue(item.title);
                  setRenameError("");
                  setPanel({ mode: "rename", id: item.id });
                } else {
                  setPanel({ mode: "delete", id: item.id });
                }
              }}
              onItemClick={() => navigate("shelf-detail")}
            />
          </div>
        </section>

        <footer className="mt-[36px]">
          <div style={{ color: LINE }}>
            <Separator />
          </div>
          <p className="mt-[16px]" style={{ fontSize: 15, color: MUTED }}>
            book react express keeps every shelf to one account, yours. A shelf holds up to{" "}
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{MAX_BOOKS_PER_SHELF}</span> books.
            We send no email and charge nothing, so there is no reset link and no bill.
          </p>
        </footer>
      </div>
    </div>
  );
}
