# Mock API

An in-memory stand-in for the backend. It never contacts the real one and reads no `.env` file.
Data is lost when it stops.

| Command            | Starts                                                                    |
| ------------------ | ------------------------------------------------------------------------- |
| `npm run mock:api` | the mock on `localhost:4001` (`MOCK_API_PORT` overrides)                  |
| `npm run dev:mock` | the mock plus `next dev` on :3000 (`PORT` overrides), pointed at the mock |

Use `dev:mock` to work on the site: a plain `npm run dev` still talks to the real local backend on
port 3001, which writes to production.

Stop a running `npm run dev` first: Next allows one dev server per folder.

## Sign in

Open the site, run this in the browser console, then reload. The mock user is an admin by default;
<http://localhost:4001/__mock?admin=0> makes it an ordinary account (`admin=1` restores it). Reload
the site afterwards, because `/me` is asked once per load or sign-in.

```js
localStorage.setItem(
  "wishlet:auth",
  JSON.stringify({
    token: "mock-token",
    user: { id: "mock-user", name: "Mock User", email: "mock@example.com", avatarUrl: null },
  }),
);
```

## Switches

`custom` and `festival` start off; `admin` starts on; `insights` starts as `full`.

- At start: `MOCK_CUSTOM=1`, `MOCK_FESTIVAL=diwali|christmas|newyear|none`
  (bash: `MOCK_CUSTOM=1 npm run dev:mock`; PowerShell: `$env:MOCK_CUSTOM="1"; npm run dev:mock`).
- While running: <http://localhost:4001/__mock?custom=1&festival=newyear> (returns the current state).

The Next server caches `/config` for 60 s, so server-rendered parts (branding, festival look)
can lag behind a switch by a minute, plus one reload. Browser requests see it at once.

## Admin reports

The five `/api/v1/admin/insights/*` calls are worked out from made-up visits (`insights/`), so the
screens agree with each other. Switch with <http://localhost:4001/__mock?insights=full|empty|tiny>,
then reload the admin:

- `full`: the last 30 days, about 2,300 visits. The 7 day range has an earlier period to compare
  with; 30 and 90 days say when counting started.
- `empty`: nothing counted yet.
- `tiny`: 12 visitors, so no percentages are shown.

Dates are checked as the backend does, and the reports need an admin. A festival counts the made-up
visits inside its dates; `?festival=newyear` makes one live for the "Festival" range. The mock keeps
no 5 minute cache. The wish list takes `filter=all|today|unopened|blocked`.

## Counting

`dev:mock` gives the site a dummy `EVENTS_KEY` and counts on localhost. The browser posts to the
site's `/api/e`, which forwards to `POST /api/v1/events` here. See what arrived (newest last) at
<http://localhost:4001/__mock/events>. A browser signed in as the mock admin sends nothing: open
`/__mock?admin=0` first, and remove `wishlet:no-insights` from localStorage if it is already set.

## Keeping it in step

`catalog.ts` is a copy of `backend/src/config/catalog.ts` (plus `custom`). Update both together.
Sample "Make your own" wishes (`seed-custom.ts`) show every look choice, plus one saved without the newer ones.

The mock does not rate limit or validate as strictly as the backend (for example `content.theme`).
