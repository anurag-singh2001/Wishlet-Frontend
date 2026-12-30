import { startMock, type MockApi } from "./server";
import { createState, parseFestival, setCustom, setFestival } from "./state";

/** Starts the mock from MOCK_API_PORT, MOCK_CUSTOM and MOCK_FESTIVAL. */
export async function startFromEnv(): Promise<MockApi> {
  const port = Number(process.env.MOCK_API_PORT || 4001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("MOCK_API_PORT must be a port number.");
  }
  const festival = parseFestival(process.env.MOCK_FESTIVAL ?? "none");
  if (festival === undefined) {
    throw new Error("MOCK_FESTIVAL must be none, diwali, christmas or newyear.");
  }
  const state = createState();
  setCustom(state, process.env.MOCK_CUSTOM === "1");
  setFestival(state, festival);
  const mock = await startMock(port, state);
  console.log(
    `[mock-api] http://localhost:${mock.port} (switches: /__mock?custom=1&festival=newyear)`,
  );
  return mock;
}
