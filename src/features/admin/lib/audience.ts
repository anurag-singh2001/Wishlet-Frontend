import type { SourcesReport } from "../report-types";
import { stateName } from "./labels";

export interface CountRow {
  label: string;
  value: number;
}

const TOP_STATES = 5;

/** The biggest states, then the rest of India, abroad and unknown. Empty lines are left out. */
export function placeRows(places: SourcesReport["places"]): CountRow[] {
  const states = [...places.states].sort((a, b) => b.visitors - a.visitors);
  const rest = states.slice(TOP_STATES).reduce((sum, s) => sum + s.visitors, 0);
  return [
    ...states.slice(0, TOP_STATES).map((s) => ({ label: stateName(s.region), value: s.visitors })),
    { label: "Rest of India", value: rest + places.unknownState },
    { label: "Outside India", value: places.outsideIndia },
    { label: "Place not known", value: places.unknown },
  ].filter((row) => row.value > 0);
}

export function deviceRows(devices: SourcesReport["devices"]): CountRow[] {
  return [
    { label: "Android phone", value: devices.android },
    { label: "iPhone", value: devices.iphone },
    { label: "Computer", value: devices.desktop },
    { label: "Other", value: devices.other },
  ].filter((row) => row.value > 0);
}
