import { useEffect, useState } from "react";
import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";

import SignIn from "@/screens/SignIn";
import SignUp from "@/screens/SignUp";
import Shelves from "@/screens/Shelves";
import ShelfDetail from "@/screens/ShelfDetail";
import { getSessionToken } from "@/lib/api";
import { hasLiveSession } from "@/lib/session";

// Screens behind sign-in need a live session, confirmed against the server, not just
// a token left in storage. With no token (never signed in, or signed out), or with a
// token the server no longer honours (the session expired or was revoked), the person
// is sent to sign-in and no shelf or book data ever renders: AC-007, AC-008, AC-009,
// NFR-003.
function RequireAuth() {
  const [state, setState] = useState<"checking" | "live" | "expired">(
    getSessionToken() ? "checking" : "expired",
  );

  useEffect(() => {
    if (!getSessionToken()) {
      setState("expired");
      return;
    }
    let cancelled = false;
    hasLiveSession().then((live) => {
      if (!cancelled) setState(live ? "live" : "expired");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "checking") return null;
  if (state === "expired") return <Navigate to="/sign-in" replace />;
  return <Outlet />;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
  return (
    <div className="flex min-h-screen">
      <aside
        className="w-56 shrink-0 border-r p-4"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"book react express"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/shelves" className={navLinkClass}>
            {"My shelves"}
          </NavLink>
          <NavLink to="/shelf-detail" className={navLinkClass}>
            {"Shelf"}
          </NavLink>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/sign-up" element={<SignUp />} />
      <Route element={<RequireAuth />}>
        <Route element={<Shell />}>
          <Route path="/shelves" element={<Shelves />} />
          <Route path="/shelf-detail/:shelfId" element={<ShelfDetail />} />
          <Route path="/shelf-detail" element={<ShelfDetail />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
  );
}
