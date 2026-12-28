import { createServer } from "vite";
import { afterEach, expect, test, vi } from "vitest";

import { createLiveProject } from "#tests/helpers/createLiveProject.ts";
import { defineViteConfig } from "#tools/vite/config/defineViteConfig";

const waiting = { timeout: 10_000 };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test.each([
  { moment: "while the server runs", isEarly: false },
  { moment: "before its watcher runs", isEarly: true },
])(
  "restarts the dev server once per edit of a file its config read, made $moment",
  async ({ isEarly }) => {
    vi.stubEnv("VITEST", undefined);
    vi.stubGlobal("defineLiveConfig", defineViteConfig);

    const { resolve, write, initial, edits } = createLiveProject((reader) => {
      return {
        "app/vite.config.ts": `const read = ${reader};

export default defineLiveConfig.at(import.meta.url)({}, async (config) => {
  const live = await read(config);

  onLiveRead();

  return { define: { live } };
});
`,
      };
    });

    const onLiveRead = vi.fn(() => {
      if (isEarly) {
        edits[onLiveRead.mock.calls.length - 1]?.apply();
      }
    });

    vi.stubGlobal("onLiveRead", onLiveRead);

    const server = await createServer({
      root: resolve("app"),
      configFile: resolve("app/vite.config.ts"),
      configLoader: "native",
      logLevel: "silent",
      server: { port: 0, ws: false },
    });

    try {
      await server.listen();

      if (!isEarly) {
        expect(server.config.define).toMatchObject({ live: initial });
      }

      for (const { apply, expected } of isEarly ? edits.slice(-1) : edits) {
        if (!isEarly) {
          apply();
        }

        await vi.waitFor(() => {
          expect(server.config.define).toMatchObject({ live: expected });
        }, waiting);
      }

      const seen = vi.fn();

      server.watcher.on("change", seen);

      await vi.waitFor(() => {
        write("app/src/index.ts", `export const value = ${Date.now()};\n`);

        expect(seen).toHaveBeenCalled();
      }, waiting);

      expect(onLiveRead).toHaveBeenCalledTimes(1 + edits.length);
    } finally {
      await server.close();
    }
  },
  40_000,
);
