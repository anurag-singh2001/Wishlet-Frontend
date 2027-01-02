import { createServer, type RequestListener, type Server } from "node:http";
import { connect, type AddressInfo } from "node:net";
import { HttpError, send, type Route } from "./http";
import { accountRoutes } from "./routes/account";
import { adminRoutes } from "./routes/admin";
import { eventRoutes } from "./routes/events";
import { insightRoutes } from "./routes/insights";
import { publicRoutes } from "./routes/public";
import { uploadRoutes } from "./routes/uploads";
import { wishRoutes } from "./routes/wishes";
import { createState, type MockState } from "./state";

const ROUTES: Route[] = [
  ...publicRoutes,
  ...accountRoutes,
  ...wishRoutes,
  ...uploadRoutes,
  ...adminRoutes,
  ...insightRoutes,
  ...eventRoutes,
];

function handler(state: MockState): RequestListener {
  return async (req, res) => {
    try {
      if (req.method === "OPTIONS") return send(req, res, { status: 204 });
      const url = new URL(req.url ?? "/", "http://mock");
      // The backend accepts a trailing slash on prefixed routes.
      const path = url.pathname.replace(/(.)\/+$/, "$1");
      for (const route of ROUTES) {
        const match = route.method === req.method ? route.path.exec(path) : null;
        if (match)
          return send(req, res, await route.handle({ req, state, url, params: match.slice(1) }));
      }
      console.warn(`[mock-api] unknown route: ${req.method} ${url.pathname}`);
      send(req, res, { status: 404, body: { error: "NOT_FOUND", message: "Route not found" } });
    } catch (err) {
      const known = err instanceof HttpError ? err : null;
      if (!known) console.error("[mock-api]", err);
      const body = {
        error: known?.code ?? "INTERNAL_ERROR",
        message: known?.message ?? "Mock error",
      };
      send(req, res, { status: known?.status ?? 500, body });
    }
  };
}

/** Windows lets a second process bind 127.0.0.1 beside a 0.0.0.0 listener, so ask first. */
function inUse(port: number, host: string): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ port, host });
    const done = (used: boolean): void => {
      socket.destroy();
      resolve(used);
    };
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
    socket.setTimeout(1000, () => done(false));
  });
}

function listen(server: Server, port: number, host: string): Promise<number> {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => resolve((server.address() as AddressInfo).port));
  });
}

export interface MockApi {
  port: number;
  state: MockState;
  close: () => Promise<void>;
}

/**
 * Listens on 127.0.0.1 and, where IPv6 exists, on ::1 too, so `localhost` reaches the mock
 * whichever way it resolves. Port 0 picks a free port. Rejects if the port is taken.
 */
export async function startMock(port: number, state: MockState = createState()): Promise<MockApi> {
  const taken = new Error(
    `Port ${port} is already in use. Stop that process or set MOCK_API_PORT.`,
  );
  if (port && ((await inUse(port, "127.0.0.1")) || (await inUse(port, "::1")))) throw taken;
  const servers = [createServer(handler(state))];
  const close = async (): Promise<void> => {
    await Promise.all(
      servers.map(
        (s) =>
          new Promise<void>((resolve) => {
            s.closeAllConnections();
            s.close(() => resolve());
          }),
      ),
    );
  };
  const actual = await listen(servers[0], port, "127.0.0.1");
  const v6 = createServer(handler(state));
  try {
    await listen(v6, actual, "::1");
    servers.push(v6);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EADDRINUSE") {
      await close();
      throw taken;
    }
  }
  return { port: actual, state, close };
}
