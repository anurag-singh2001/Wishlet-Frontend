import { cleanEvent, cleanVisit, MAX_EVENTS } from "@/lib/insights/contract";
import { HttpError, readJson, type Route } from "../http";
import { MOCK_EVENTS_KEY } from "../state";

const KEPT = 200;

/** Refuses the whole batch for one bad event, as the backend does. */
export const eventRoutes: Route[] = [
  {
    method: "POST",
    path: /^\/api\/v1\/events$/,
    handle: async ({ req, state }) => {
      if (req.headers["x-events-key"] !== MOCK_EVENTS_KEY) {
        throw new HttpError(401, "UNAUTHORIZED", "Wrong events key.");
      }
      const body = await readJson(req);
      const { events } = body;
      if (
        !cleanVisit(body.visit) ||
        !Array.isArray(events) ||
        events.length > MAX_EVENTS ||
        events.some((e) => !cleanEvent(e))
      ) {
        throw new HttpError(400, "VALIDATION_ERROR", "Invalid request payload");
      }
      state.events = [...state.events, body].slice(-KEPT);
      return { status: 202, body: { accepted: events.length } };
    },
  },
  {
    method: "GET",
    path: /^\/__mock\/events$/,
    handle: ({ state }) => ({ body: state.events }),
  },
];
