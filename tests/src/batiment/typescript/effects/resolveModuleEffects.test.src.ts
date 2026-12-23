import { describe, expect, test } from "vitest";

import { rankMember, rankUnit } from "#batiment/effects";
import { resolveModuleEffects } from "#batiment/typescript/effects";

describe("module ranks", () => {
  test("ranks the bare twin of a `node:` specifier unless it is keyed too", () => {
    const effects = resolveModuleEffects({
      modules: {
        "node:fs": "pure",
        "node:path": "effectful",
        "path": "confined",
      },
      shipped: {
        "node:os": "observing",
      },
    });

    expect(rankUnit(effects, "fs").level).toBe("pure");
    expect(rankUnit(effects, "path").level).toBe("confined");
    expect(rankUnit(effects, "node:path").level).toBe("effectful");
    expect(rankUnit(effects, "os").level).toBe("observing");
  });

  test("ranks configured modules over the shipped table, keeping its members", () => {
    const effects = resolveModuleEffects({
      modules: {
        "node:fs": "effectful",
      },
      shipped: {
        "node:fs": {
          level: "pure",
          symbols: { readFileSync: "observing" },
        },
      },
    });

    expect(rankUnit(effects, "fs").level).toBe("effectful");

    expect(rankMember(effects, "fs", ["readFileSync"]).level).toBe("observing");
  });

  test("rejects a shipped table holding no ranks", () => {
    expect(() => {
      return resolveModuleEffects({
        shipped: { "node:fs": 1 },
      });
    }).toThrow();
  });
});
