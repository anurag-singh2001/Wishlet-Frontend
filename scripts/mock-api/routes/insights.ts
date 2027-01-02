import { daysBetween, indiaDate } from "@/features/admin/lib/dates";
import { HttpError, type Route } from "../http";
import { overview, sources } from "../insights/audience-reports";
import { festivals } from "../insights/festival-report";
import { journey, likes } from "../insights/maker-reports";
import { mockVisits } from "../insights/visits";
import { adminCatalog } from "../site-config";
import { adminOnly } from "./admin-only";

const invalid = (message: string): HttpError => new HttpError(400, "VALIDATION_ERROR", message);

/** The server's rules: real `YYYY-MM-DD` dates, `from` not after `to`, at most 400 days. */
function readDate(value: string | null): string {
  const real =
    value !== null &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    value >= "2000-01-01" &&
    value <= "2999-12-31" &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;
  if (!real) throw invalid("Expected a real date as YYYY-MM-DD");
  return value;
}

const routes: Route[] = [
  {
    method: "GET",
    path: /^\/api\/v1\/admin\/insights\/(overview|sources|likes|journey|festivals)$/,
    handle: ({ state, url, params: [kind] }) => {
      const from = readDate(url.searchParams.get("from"));
      const to = readDate(url.searchParams.get("to"));
      if (from > to) throw invalid("`from` must not be after `to`");
      if (daysBetween(from, to) + 1 > 400) throw invalid("At most 400 days");
      const visits = mockVisits(state.insights, indiaDate(new Date()));
      const countingSince = visits.map((v) => v.date).sort()[0] ?? null;
      const header = { from, to, countingSince };
      const report = {
        overview: () => overview(visits, from, to, countingSince),
        sources: () => sources(visits, from, to),
        likes: () => likes(visits, from, to),
        journey: () => journey(visits, from, to),
        festivals: () => ({
          festivals: festivals(visits, adminCatalog(state).occasions, countingSince),
        }),
      }[kind as "overview"]();
      return { body: { ...header, ...report } };
    },
  },
];

export const insightRoutes: Route[] = adminOnly(routes);
