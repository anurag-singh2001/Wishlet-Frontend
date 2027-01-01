import assert from "node:assert/strict";
import { test } from "node:test";
import type { AuthUser } from "@/lib/auth-token";
import {
  homeHref,
  sessionReducer,
  showsAdminLink,
  type SessionAction,
  type SessionState,
} from "./session-state";

const user = (id: string, isAdmin?: boolean): AuthUser => ({
  id,
  name: id,
  email: `${id}@example.com`,
  avatarUrl: null,
  isAdmin,
});

const signIn = (id: string, isAdmin?: boolean): SessionAction => ({
  type: "signedIn",
  session: { token: `token-${id}`, user: user(id, isAdmin) },
});

const me = (id: string, isAdmin: boolean): SessionAction => ({
  type: "me",
  token: `token-${id}`,
  user: user(id, isAdmin),
});

const run = (...actions: SessionAction[]): SessionState =>
  actions.reduce(sessionReducer, { status: "loading" } as SessionState);

const admin = (state: SessionState): boolean =>
  showsAdminLink(state.status === "signedIn" ? state.user : null);

test("an admin sees the link once /me has answered", () => {
  assert.equal(admin(run(signIn("a"), me("a", true))), true);
});

test("someone who is not an admin does not", () => {
  assert.equal(admin(run(signIn("b"), me("b", false))), false);
});

test("right after sign-in nothing shows, even if sign-in or storage claims admin", () => {
  assert.equal(admin(run(signIn("a"))), false);
  assert.equal(admin(run(signIn("a", true))), false);
});

test("signed out shows nothing, and a late answer does not bring it back", () => {
  const out = run(signIn("a"), me("a", true), { type: "signedOut" });
  assert.equal(admin(out), false);
  assert.deepEqual(sessionReducer(out, me("a", true)), { status: "signedOut" });
});

test("switching accounts drops the old value and late answers for the old account", () => {
  const switched = run(signIn("a"), me("a", true), { type: "signedOut" }, signIn("b"));
  assert.equal(admin(switched), false);
  assert.equal(sessionReducer(switched, me("a", true)), switched);
  assert.equal(sessionReducer(switched, { type: "meRejected", token: "token-a" }), switched);
  assert.equal(admin(run(signIn("a"), me("a", true), signIn("b"), me("a", true))), false);
});

test("a rejected session signs out only its own account", () => {
  const out = run(signIn("a"), { type: "meRejected", token: "token-a" });
  assert.deepEqual(out, { status: "signedOut" });
});

test("back links lead to /app only inside the app", () => {
  assert.equal(homeHref(true), "/app");
  assert.equal(homeHref(false), "/");
});
