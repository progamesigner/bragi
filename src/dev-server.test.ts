import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let server: ViteDevServer;

beforeAll(async () => {
  server = await createServer({
    mode: "development",
    logLevel: "silent",
    server: { host: "127.0.0.1", port: 0, watch: null },
  });
  await server.listen();
}, 60_000);

afterAll(() => server?.close());

describe("development server", () => {
  it.each(["/api/health", "/api/session"])(
    "answers GET %s",
    async (path) => {
      const address = server.httpServer?.address();
      if (!address || typeof address === "string") throw new Error("No development server port");
      const response = await fetch(`http://127.0.0.1:${address.port}${path}`);
      expect(response.status).toBe(200);
    },
    30_000,
  );

  it("refuses a server module in client code", async () => {
    await expect(
      server.environments.client.transformRequest("/src/lib/server/http.ts"),
    ).rejects.toThrow("Attempt to import 'server-only' in a client module");
  }, 30_000);
});
