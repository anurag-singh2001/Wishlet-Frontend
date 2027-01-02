import { HttpError, requireUser, type Route } from "../http";

/** Every admin route needs the session and an admin (`/__mock?admin=0` switches that off). */
export const adminOnly = (routes: Route[]): Route[] =>
  routes.map((route) => ({
    ...route,
    handle: (ctx) => {
      requireUser(ctx.req);
      if (!ctx.state.admin) throw new HttpError(403, "FORBIDDEN", "Admins only");
      return route.handle(ctx);
    },
  }));
