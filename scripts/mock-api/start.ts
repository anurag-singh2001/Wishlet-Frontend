import { startFromEnv } from "./env";

startFromEnv().catch((err: unknown) => {
  console.error(`[mock-api] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
