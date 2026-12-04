import { expect, test, vi } from "vitest";

import { argument, command, option } from "#nexus/cli/index.ts";
import { loadCommandLayers } from "#nexus/cli/operations/loadCommandLayers.ts";

test("keeps every layer that loads beside the first failing one", async () => {
  const declared = option({ name: "declared", type: "boolean" });
  const loaded = option({ name: "loaded", type: "boolean" });

  const declaration = command({
    name: "leaf",
    arguments: [
      argument({
        name: "first",
        choices: () => {
          return Promise.resolve(() => {
            return ["a", "b"];
          });
        },
      }),
      argument({
        name: "second",
        choices: () => {
          return Promise.reject(new Error("unreadable choices"));
        },
      }),
    ],
    options: [
      declared,
      () => {
        return Promise.reject(new Error("unreadable options"));
      },
      () => {
        return Promise.resolve(() => {
          return [loaded];
        });
      },
    ],
    action: vi.fn(),
  });

  if (declaration.kind !== "parsing") {
    throw new TypeError("Expected a parsing command");
  }

  await expect(loadCommandLayers(declaration, [])).resolves.toEqual({
    options: [declared, loaded],
    choices: [["a", "b"], undefined],
    failure: { error: new Error("unreadable options") },
  });
});
