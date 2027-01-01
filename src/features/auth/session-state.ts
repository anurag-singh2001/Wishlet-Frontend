import type { AuthSession, AuthUser } from "@/lib/auth-token";

export type SessionState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; token: string; user: AuthUser };

/** `me` and `meRejected` carry the token they were asked with, so late answers can be dropped. */
export type SessionAction =
  | { type: "signedIn"; session: AuthSession }
  | { type: "signedOut" }
  | { type: "me"; token: string; user: AuthUser }
  | { type: "meRejected"; token: string };

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  if (action.type === "signedOut") return { status: "signedOut" };
  if (action.type === "signedIn") {
    const { token, user } = action.session;
    // `isAdmin` is only trusted from `GET /me`, never from sign-in or storage.
    return { status: "signedIn", token, user: { ...user, isAdmin: undefined } };
  }
  if (state.status !== "signedIn" || state.token !== action.token) return state;
  if (action.type === "meRejected") return { status: "signedOut" };
  return { ...state, user: action.user };
}

/** False until `/me` has said this account is an admin. */
export function showsAdminLink(user: AuthUser | null): boolean {
  return user?.isAdmin === true;
}

/** Where the admin's "Back" links lead: the app home inside the Android app. */
export function homeHref(native: boolean): "/app" | "/" {
  return native ? "/app" : "/";
}
