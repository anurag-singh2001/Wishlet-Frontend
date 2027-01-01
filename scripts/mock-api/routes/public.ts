import { HttpError, type Route } from "../http";
import { publicConfig } from "../site-config";
import { parseFestival, setCustom, setFestival, type MockState } from "../state";

interface Switches {
  custom: boolean;
  festival: string;
  admin: boolean;
}

function switches(state: MockState): Switches {
  return {
    custom: state.occasions.some((o) => o.id === "custom" && o.enabled),
    festival: publicConfig(state).activeFestival ?? "none",
    admin: state.admin,
  };
}

export const publicRoutes: Route[] = [
  {
    method: "GET",
    path: /^\/health$/,
    handle: () => ({ body: { status: "ok", service: "wishlet-mock-api" } }),
  },
  {
    method: "GET",
    path: /^\/api\/v1\/config$/,
    handle: ({ state }) => ({ body: publicConfig(state) }),
  },
  {
    method: "GET",
    path: /^\/api\/v1\/templates$/,
    handle: ({ state }) => ({ body: { templates: publicConfig(state).templates } }),
  },
  {
    method: "GET",
    path: /^\/__mock$/,
    handle: ({ state, url }) => {
      const custom = url.searchParams.get("custom");
      const festival = url.searchParams.get("festival");
      const admin = url.searchParams.get("admin");
      const next = festival === null ? undefined : parseFestival(festival);
      if (custom !== null && custom !== "0" && custom !== "1") {
        throw new HttpError(400, "VALIDATION_ERROR", "custom must be 0 or 1");
      }
      if (admin !== null && admin !== "0" && admin !== "1") {
        throw new HttpError(400, "VALIDATION_ERROR", "admin must be 0 or 1");
      }
      if (festival !== null && next === undefined) {
        throw new HttpError(400, "VALIDATION_ERROR", "festival: none, diwali, christmas, newyear");
      }
      if (custom !== null) setCustom(state, custom === "1");
      if (next !== undefined) setFestival(state, next);
      if (admin !== null) state.admin = admin === "1";
      return { body: switches(state) };
    },
  },
];
