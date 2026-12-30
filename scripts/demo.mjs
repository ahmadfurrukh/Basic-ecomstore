// Practice mode: the whole shop on your computer with pretend data. No keys needed and no real orders.
// Run it with: npm run demo, then open http://localhost:3201
import { spawn } from "node:child_process";
import { startMockApi } from "./mock-api.mjs";

const port = 4010;
await startMockApi({ port, filled: true });
const next = new URL("../node_modules/next/dist/bin/next", import.meta.url);
const child = spawn(process.execPath, [next.pathname.replace(/^\/([A-Za-z]:)/, "$1"), "dev", "--port", "3201"], {
  cwd: new URL("../", import.meta.url),
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_API_URL: `http://localhost:${port}`, NEXT_PUBLIC_STORE_KEY: "pk_demo", STORE_SECRET_KEY: "sk_demo" },
});
child.on("exit", (code) => process.exit(code ?? 0));
