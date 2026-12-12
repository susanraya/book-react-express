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

const ACCOUNT_EMAIL = "susan.raya@quorq.ai";
const TODAY = "12 Dec 2026";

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
  // Only ever the shelves the server returns for the signed-in caller: AC-012.
  const [shelves, setShelves] = React.useState([]);
  const [name, setName] = React.useState("");
  const [createError, setCreateError] = React.useState("");
  const [notice, setNotice] = React.useState(null);
  const [panel, setPanel] = React.useState(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [renameError, setRenameError] = React.useState("");
  const [listState, setListState] = React.useState("loading");
  const [synced, setSynced] = React.useState("");
  const [leaving, setLeaving] = React.useState(false);
  const [creating, setCreating] = React.useState(false);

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

  const loadShelves = React.useCallback(async () => {
    setListState("loading");
    try {
      const { data, error } = await api.GET("/shelves");
      if (error) {
        setListState("error");
        return;
      }
      setShelves((data?.shelves ?? []).map((s) => ({ id: s.id, name: s.name })));
      setListState("ready");
      setSynced("just now");
    } catch {
      setListState("error");
    }
  }, []);

  React.useEffect(() => {
    loadShelves();
  }, [loadShelves]);

  const checkName = (value, exceptId) => {
    const v = value.trim();
    if (!v) return "A shelf name is required.";
    if (v.length > 100) return "A shelf name may be at most 100 characters.";
    const taken = shelves.some(
      (s) => s.id !== exceptId && s.name.trim().toLowerCase() === v.toLowerCase(),
    );
    if (taken) return "You already have a shelf with this name.";
    return "";
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const problem = checkName(name, null);
    if (problem) {
      setCreateError(problem);
      return;
    }
    const trimmed = name.trim();
    setCreating(true);
    try {
      const { data, error } = await api.POST("/shelves", { body: { name: trimmed } });
      if (error) {
        setCreateError(error.message ?? "The shelf could not be created. Try again.");
        return;
      }
      const fresh = { id: data.id, name: data.name };
      setShelves((prev) => [fresh, ...prev]);
      setCreateError("");
      setName("");
      setNotice({
        tone: "ok",
        text: "Shelf “" + fresh.name + "” created. It is empty until you add a book.",
      });
    } catch {
      setCreateError("The shelf could not be created. Try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async (event) => {
    event.preventDefault();
    const problem = checkName(renameValue, panel.id);
    if (problem) {
      setRenameError(problem);
      return;
    }
    const before = shelves.find((s) => s.id === panel.id);
    const trimmed = renameValue.trim();
    const shelfId = panel.id;
    try {
      const { data, error } = await api.PATCH(`/shelves/${shelfId}`, {
        body: { name: trimmed },
      });
      if (error) {
        // Not-found: another person's shelf, or one already gone. It is never
        // shown or changed here, just dropped from this list: AC-014.
        setShelves((prev) => prev.filter((s) => s.id !== shelfId));
        setNotice({
          tone: "error",
          text: "That shelf could not be found. It has been removed from your list.",
        });
        setPanel(null);
        setRenameError("");
        return;
      }
      const savedName = data?.name ?? trimmed;
      setShelves((prev) => prev.map((s) => (s.id === shelfId ? { ...s, name: savedName } : s)));
      setNotice({ tone: "ok", text: "“" + before.name + "” is now “" + savedName + "”." });
      setPanel(null);
      setRenameError("");
    } catch {
      setRenameError("The rename did not go through. Try again.");
    }
  };

  const handleDelete = async () => {
    const gone = shelves.find((s) => s.id === panel.id);
    const shelfId = panel.id;
    try {
      const { error } = await api.DELETE(`/shelves/${shelfId}`);
      if (error) {
        // Not-found: another person's shelf, or one already gone. It is never
        // shown or changed here, just dropped from this list: AC-014.
        setShelves((prev) => prev.filter((s) => s.id !== shelfId));
        setNotice({
          tone: "error",
          text: "That shelf could not be found. It has been removed from your list.",
        });
        setPanel(null);
        return;
      }
      setShelves((prev) => prev.filter((s) => s.id !== shelfId));
      setNotice({
        tone: "ok",
        text: "Shelf “" + gone.name + "” deleted.",
      });
      setPanel(null);
    } catch {
      setNotice({ tone: "error", text: "The shelf could not be deleted. Try again." });
      setPanel(null);
    }
  };

  const refresh = () => {
    loadShelves();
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
  const items = shelves.map((s) => ({
    id: s.id,
    title: s.name,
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
              {shelves.length} shelves. Private to {ACCOUNT_EMAIL}.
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
                disabled={creating}
                className="h-[44px] shrink-0 px-[21px] font-medium"
                style={darkButton}
              >
                <Plus className="mr-[7px] inline h-4 w-4 align-[-2px]" aria-hidden="true" />
                {creating ? "Creating" : "Create shelf"}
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
            {notice.tone === "error" ? (
              <AlertCircle
                className="mt-[2px] h-5 w-5 shrink-0"
                aria-hidden="true"
                style={{ color: FG }}
              />
            ) : (
              <CheckCircle
                className="mt-[2px] h-5 w-5 shrink-0"
                aria-hidden="true"
                style={{ color: FG }}
              />
            )}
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
                  The shelf and its books go. This cannot be undone.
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
                    Delete shelf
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
              <span>{synced ? "Synced " + synced : ""}</span>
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
              onItemClick={(item) => navigate("shelf-detail/" + item.id)}
            />
          </div>
        </section>

        <footer className="mt-[36px]">
          <div style={{ color: LINE }}>
            <Separator />
          </div>
          <p className="mt-[16px]" style={{ fontSize: 15, color: MUTED }}>
            book react express keeps every shelf to one account, yours. We send no email and charge
            nothing, so there is no reset link and no bill.
          </p>
        </footer>
      </div>
    </div>
  );
}
