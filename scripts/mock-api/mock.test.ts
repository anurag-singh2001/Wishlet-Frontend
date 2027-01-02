import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { SiteConfig } from "@/features/site-config/types";
import { startMock, type MockApi } from "./server";
import { MOCK_TOKEN } from "./state";

let mock: MockApi;
const auth = { Authorization: `Bearer ${MOCK_TOKEN}` };

before(async () => {
  mock = await startMock(0);
});
after(() => mock.close());

async function call<T>(path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const res = await fetch(`http://127.0.0.1:${mock.port}${path}`, init);
  return { status: res.status, body: (await res.json()) as T };
}

const ids = async (): Promise<string[]> =>
  (await call<SiteConfig>("/api/v1/config")).body.occasions.map((o) => o.id);

test("custom is off by default and appears last when switched on", async () => {
  assert.ok(!(await ids()).includes("custom"));
  await call("/__mock?custom=1");
  assert.equal((await ids()).at(-1), "custom");
  await call("/__mock?custom=0");
  assert.ok(!(await ids()).includes("custom"));
});

test("a festival is in the config only while active", async () => {
  assert.ok(!(await ids()).includes("newyear"));
  const on = await call("/__mock?festival=newyear");
  assert.deepEqual(on.body, { custom: false, festival: "newyear", admin: true, insights: "full" });
  const { body } = await call<SiteConfig>("/api/v1/config");
  assert.equal(body.activeFestival, "newyear");
  assert.ok(body.templates.some((t) => t.id === "newyear-midnight"));
  await call("/__mock?festival=none");
  assert.ok(!(await ids()).includes("newyear"));
});

test("creates a wish with its whole content and reads it back", async () => {
  await call("/__mock?custom=1");
  const content = { recipientName: "Asha", theme: { occasionName: "Farewell", palette: "sky" } };
  const made = await call<{ slug: string }>("/api/v1/wishes", {
    method: "POST",
    headers: auth,
    body: JSON.stringify({ templateId: "custom-canvas", occasion: "custom", content }),
  });
  assert.equal(made.status, 201);
  assert.match(made.body.slug, /^farewell-[0-9a-f]{8}$/);
  const read = await call<{ content: unknown }>(`/api/v1/wishes/${made.body.slug}`);
  assert.deepEqual(read.body.content, content);
});

test("GET /me returns { user, isAdmin } and needs the token", async () => {
  const me = await call<{ user: { id: string }; isAdmin: boolean }>("/api/v1/me", {
    headers: auth,
  });
  assert.deepEqual(Object.keys(me.body), ["user", "isAdmin"]);
  assert.equal(me.body.isAdmin, true);
  assert.equal((await call("/api/v1/me")).status, 401);
});

test("the mock user can be switched to a non-admin and back", async () => {
  const isAdmin = async (): Promise<boolean> =>
    (await call<{ isAdmin: boolean }>("/api/v1/me", { headers: auth })).body.isAdmin;
  await call("/__mock?admin=0");
  assert.equal(await isAdmin(), false);
  assert.equal((await call("/api/v1/admin/config", { headers: auth })).status, 403);
  await call("/__mock?admin=1");
  assert.equal(await isAdmin(), true);
});

test("uploads a file through the signed URL", async () => {
  const sig = await call<{ uploadUrl: string }>("/api/v1/uploads/signature", {
    method: "POST",
    headers: auth,
  });
  const form = new FormData();
  form.append("file", new Blob(["pixels"], { type: "image/png" }), "a.png");
  const up = (await (await fetch(sig.body.uploadUrl, { method: "POST", body: form })).json()) as {
    secure_url: string;
  };
  const file = await fetch(up.secure_url);
  assert.equal(file.headers.get("content-type"), "image/png");
  assert.equal(await file.text(), "pixels");
});
