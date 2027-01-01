/** Mock API (in this process) plus `next dev` pointed at it. */
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { startFromEnv } from "./env";
import { MOCK_EVENTS_KEY } from "./state";

async function main(): Promise<void> {
  // Throws when the port is taken, before Next starts.
  const mock = await startFromEnv();
  const port = process.env.PORT || "3000";
  const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const child = spawn(process.execPath, [next, "dev", "--webpack", "-p", port], {
    stdio: "inherit",
    // Real environment variables win over every .env file.
    env: {
      ...process.env,
      NEXT_PUBLIC_API_URL: `http://localhost:${mock.port}`,
      NEXT_PUBLIC_APP_URL: `http://localhost:${port}`,
      NEXT_PUBLIC_GA_MEASUREMENT_ID: "",
      EVENTS_KEY: MOCK_EVENTS_KEY,
      NEXT_PUBLIC_INSIGHTS_LOCAL: "1",
    },
  });
  const stop = (): void => {
    if (!child.pid || child.exitCode !== null) return;
    // Next runs its server in a grandchild; on Windows only a tree kill reaches it.
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      child.kill("SIGTERM");
    }
  };
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, stop);
  process.on("exit", stop);
  child.on("error", (err) => {
    console.error(`[dev:mock] could not start Next: ${err.message}`);
    process.exit(1);
  });
  child.on("exit", (code) => process.exit(code ?? 0));
}

main().catch((err: unknown) => {
  console.error(`[dev:mock] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
