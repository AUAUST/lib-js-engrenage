import { resolve } from "node:path";

import type { ViteDevServer } from "vite";

import { getOrSet } from "@auaust/toolkit/maplike";

import { describeThrown } from "#foundation/thrown";
import type { ReadFiles } from "#project/config/apis";
import type { Plugin } from "#tools/vite/types";
import type { File } from "#types";

type Restart = () => Promise<void>;

const pollInterval = 1000;

const restarts = new WeakMap<ViteDevServer, Restart>();

/**
 * Restarts the server once for the requests made until another replaces it,
 * whose config reads the files again, and once more for those made during a
 * restart that failed.
 */
function createRestart(
  server: ViteDevServer,
  isReplaced: () => boolean,
): Restart {
  let isRestarting = false;
  let isRequested = false;

  return async function restart() {
    isRequested = true;

    if (isRestarting) {
      return;
    }

    isRestarting = true;

    while (isRequested && !isReplaced()) {
      isRequested = false;

      try {
        await server.restart();
      } catch (error) {
        server.config.logger.error(
          `Restarting after a config change failed: ${describeThrown(error)}`,
        );
      }
    }

    isRestarting = false;
  };
}

/**
 * Restarts the watching dev server, or Vitest's when `isTesting`, once one of
 * `readFiles` is edited, created or removed since its first read.
 */
export function createConfigRestartPlugin(
  name: string,
  { readFiles, isTesting }: { readFiles: ReadFiles; isTesting: boolean },
): Plugin {
  let polling: NodeJS.Timeout | undefined;

  /**
   * Listens to the server's watcher, returning what starts polling the files
   * once the server may restart, until a first change: the watcher misses those
   * made before the system reports any, at a time it does not tell.
   */
  function attach(
    server: ViteDevServer,
    isReplaced: () => boolean,
  ): () => void {
    const restart = getOrSet(restarts, server, () => {
      return createRestart(server, isReplaced);
    });

    async function check(): Promise<void> {
      try {
        if (await readFiles.haveChanged()) {
          clearInterval(polling);

          await restart();
        }
      } catch (error) {
        server.config.logger.error(
          `Checking the files the config read failed: ${describeThrown(error)}`,
        );
      }
    }

    async function checkFile(file: File): Promise<void> {
      if (readFiles.has(resolve(file))) {
        await check();
      }
    }

    server.watcher.add([...readFiles.list()]);

    for (const event of ["change", "add", "unlink"] as const) {
      server.watcher.on(event, checkFile);
    }

    return function start() {
      polling ??= setInterval(check, pollInterval).unref();

      void check();
    };
  }

  return {
    name,
    apply: "serve",
    ...(isTesting
      ? {
          configureVitest({ vitest }) {
            const { vite: server, config } = vitest;

            if (!config.watch) {
              return;
            }

            const start = attach(server, () => vitest.vite !== server);

            config.reporters.push({ onWatcherStart: start });
          },
        }
      : {
          configureServer(server) {
            const { watcher, httpServer } = server;

            const start = attach(server, () => server.watcher !== watcher);

            if (httpServer === null) {
              watcher.once("ready", start);
            } else {
              httpServer.once("listening", start);
            }
          },
        }),
    closeBundle() {
      clearInterval(polling);
    },
  };
}
