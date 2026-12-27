import { iterable } from "@auaust/toolkit";
import { every, findLast, flatMap, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  collectStructureNodes,
  type NamespaceStructure,
} from "#batiment/structure";
import { packages } from "#constants";
import {
  runGateBinary,
  type GateChanges,
  type GateResult,
} from "#project/gate";
import { ensureNativeConfigLoader } from "#tools/vitest/operations/ensureNativeConfigLoader.ts";
import type { LoadedConfig } from "#project/config";
import type { Directory, File, Files } from "#types";

interface GateTests {
  readonly owned: readonly string[];
  readonly related: Files;
}

function listMirrors(
  tests: NamespaceStructure | undefined,
): ReadonlyMap<Directory, Directory> {
  const nodes = tests === undefined ? [] : collectStructureNodes(tests.root);

  return new Map(
    flatMap(nodes, ({ path, mirror }) => {
      return mirror === undefined ? [] : [[mirror.path, path] as const];
    }),
  );
}

// @debt a file with a mirrored domain runs only its mirror's tests, so tests elsewhere asserting its behavior through dependents (`tests/bin`, other domains) run only in CI
async function partitionFiles(
  config: LoadedConfig,
  files: Files,
): Promise<GateTests> {
  const [tests, entities, structure] = await awaitAll([
    config.resolve("tests"),
    config.resolve("entities.scopes"),
    config.resolve("structure"),
  ]);

  if (!tests.mirror) {
    return { owned: [], related: files };
  }

  const mirrors = listMirrors(structure.tests);

  async function ownerOf(file: File): Promise<Iterable<string> | undefined> {
    const entity = await entities.entityOf(file);

    if (entity?.variant !== undefined) {
      return [file];
    }

    const domain = findLast(entity?.lineage, ({ kind }) => kind === "domain");

    if (entity === undefined || domain === undefined) {
      return;
    }

    const { namespace } = entity;

    const dirs = namespace === undefined
      ? []
      : (structure[namespace]?.dirs ?? []);

    if (!some(dirs, (directory) => mirrors.has(directory))) {
      return;
    }

    const mirror = mirrors.get(domain.path);

    // @debt Mirror directories reach Vitest as substring filters, kept from matching sibling directories only by a trailing `/`; `owned` mixes those filters with test files as plain strings.
    return mirror === undefined ? [] : [`${mirror}/`];
  }

  const owned = new Set<string>();
  const related: File[] = [];

  for (const file of files) {
    const owner = await ownerOf(file);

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
    ok: every(results, ({ ok }) => ok),
    output: iterable.join(
      iterable.filter(outputs, (output) => output !== ""),
      "\n",
    ),
  };
}

/**
 * Runs the tests owning or related to the changed `files`, one Vitest run after
 * the other, since each sizes its workers to the machine.
 */
export async function runGateTests(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  const { root } = config.context;

  const { owned, related } = await partitionFiles(config, files);

  const runs: string[][] = [];

  if (owned.length > 0) {
    runs.push(["run", "--passWithNoTests", ...owned]);
  }

  if (related.length > 0) {
    runs.push(["related", "--run", "--passWithNoTests", ...related]);
  }

  const results: GateResult[] = [];

  for (const args of runs) {
    results.push(
      await runGateBinary(
        root,
        packages.vitest,
        ensureNativeConfigLoader(args),
      ),
    );
  }

  return mergeResults(results);
}
