// Whether the session this browser holds a token for is still live on the server.
//
// A local token only means someone signed in at some point: it says nothing about
// whether that session is still valid (AC-008) or has since expired or been revoked
// (AC-009, NFR-003). GET /auth/me is the one source of truth for that, so the
// sign-in-only routing guard asks it before it ever lets a protected screen render.
import { api } from "@/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/api";

export async function hasLiveSession(): Promise<boolean> {
  if (!getSessionToken()) return false;
  try {
    const { data, error } = await api.GET("/auth/me");
    if (error || !data) {
      // No longer a valid session server-side: stop holding on to a token that
      // cannot be used, so no later screen treats this browser as signed in.
      clearSessionToken();
      return false;
    }
    return true;
  } catch {
    // A network failure here must not grant access: treat it as signed out.
    clearSessionToken();
    return false;
  }
}
