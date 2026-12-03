import { posix } from "node:path";

import { iterable } from "@auaust/toolkit";
import { filter } from "@auaust/toolkit/array";

import {
  collectStructureNodes,
  type NamespaceStructure,
} from "#batiment/structure/index";
import { packages } from "#constants";
import {
  runGateBinary,
  type GateChanges,
  type GateResult,
} from "#project/gate/index";
import { ensureNativeConfigLoader } from "#tools/vitest/operations/ensureNativeConfigLoader";
import type { LoadedConfig } from "#project/config/index";
import type { Directory } from "#types/Directory";
import type { File } from "#types/File";
import type { Files } from "#types/Files";

interface GateTests {
  readonly owned: readonly string[];
  readonly related: Files;
}

function listMirrors(
  tests: NamespaceStructure | undefined,
): ReadonlyMap<Directory, Directory> {
  const nodes = tests === undefined ? [] : collectStructureNodes(tests.root);

  return new Map(
    nodes.flatMap(({ path, mirror }) => {
      return mirror === undefined ? [] : [[mirror.path, path] as const];
    }),
  );
}

// @debt a file with a mirrored domain runs only its mirror's tests, so tests elsewhere asserting its behavior through dependents (`tests/bin`, other domains) run only in CI
async function partitionFiles(
  config: LoadedConfig,
  files: Files,
): Promise<GateTests> {
  const [tests, entities, structure] = await Promise.all([
    config.resolve("tests"),
    config.resolve("entities"),
    config.resolve("structure"),
  ]);

  if (!tests.mirror) {
    return { owned: [], related: files };
  }

  const mirrors = listMirrors(structure.tests);

  function ownerOf(file: File): Iterable<string> | undefined {
    const entity = entities.entityOf(file);

    if (entity?.variant !== undefined) {
      return [file];
    }

    if (entity?.domain === undefined) {
      return;
    }

    const { namespace, domain } = entity;

    const dirs = namespace === undefined
      ? []
      : (structure[namespace]?.dirs ?? []);

    if (!dirs.some((directory) => mirrors.has(directory))) {
      return;
    }

    const owners = iterable.map(dirs, (directory) => {
      return mirrors.get(posix.join(directory, domain));
    });

    // @debt Mirror directories reach Vitest as substring filters, kept from matching sibling directories only by a trailing `/`; `owned` mixes those filters with test files as plain strings.
    return iterable.map(
      iterable.filter(owners, (mirror) => mirror !== undefined),
      (mirror) => `${mirror}/`,
    );
  }

  const owned = new Set<string>();
  const related: File[] = [];

  for (const file of files) {
    const owner = ownerOf(file);

    if (owner === undefined) {
      related.push(file);
    } else {
      for (const entry of owner) {
        owned.add(entry);
      }
    }
  }

  return { owned: [...owned], related };
}

function mergeResults(results: readonly GateResult[]): GateResult {
  const outputs = iterable.map(results, ({ output }) => output);

  return {
    ok: results.every(({ ok }) => ok),
    output: iterable.join(
      iterable.filter(outputs, (output) => output !== ""),
      "\n",
    ),
  };
}

export async function runGateTests(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  const { root } = config.context;

  const { owned, related } = await partitionFiles(config, files);

  const runs = [
    owned.length === 0
      ? undefined
      : runGateBinary(
          root,
          packages.vitest,
          ensureNativeConfigLoader(["run", "--passWithNoTests", ...owned]),
        ),
    related.length === 0
      ? undefined
      : runGateBinary(
          root,
          packages.vitest,
          ensureNativeConfigLoader([
            "related",
            "--run",
            "--passWithNoTests",
            ...related,
          ]),
        ),
  ];

  return mergeResults(
    await Promise.all(filter(runs, (run) => run !== undefined)),
  );
}
