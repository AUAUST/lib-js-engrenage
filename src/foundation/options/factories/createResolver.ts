import { isError, isSelf } from "@auaust/toolkit";
import { filter, indexOf, join, map } from "@auaust/toolkit/array";
import { cacheAsync } from "@auaust/toolkit/function";
import { getOrSet } from "@auaust/toolkit/maplike";
import { keys } from "@auaust/toolkit/object";
import { addIfAbsent } from "@auaust/toolkit/setlike";
import type {
  Declaration,
  OptionOrigin,
  OptionPath,
  OptionSource,
  Package,
} from "@auaust/nexus/options";

import { assertUnderInput } from "#foundation/options/utils/assertUnderInput.ts";
import { createSourceReader } from "#foundation/options/utils/createSourceReader.ts";
import type { InputResolver, Resolver } from "#foundation/options/apis";
import type {
  FindingReporter,
  KeyedSection,
  SectionSource,
} from "#foundation/options/types";

interface Resolved {
  readonly value: unknown;
  readonly live: ReadonlyMap<string, unknown>;
}

interface Chain<Config> {
  readonly key: string;
  readonly trail: readonly string[];
  readonly live: Map<string, unknown>;
  readonly reader: Config;
  settled: boolean;
}

/**
 * Caches each section's value, reads its input with its default layers applied,
 * and rejects keys depending on each other in a cycle.
 */
export function createResolver<
  Context,
  Sections extends object = Readonly<Record<string, unknown>>,
>(
  input: Readonly<Record<string, unknown>>,
  context: Context,
  {
    owner,
    source = "config",
    sections,
    defaults,
    unknownNote,
    report,
    parent,
  }: {
    /**
     * The tool whose options the input sets, as errors name it.
     */
    owner: Package;
    /**
     * Where the input comes from, such as a config file, as messages name it.
     */
    source?: string;
    /**
     * Loads the section of each key, and refuses keys.
     */
    sections: SectionSource<Resolver<NoInfer<Context>, NoInfer<Sections>>>;
    /**
     * What supplies defaults to an input name, highest precedence first, each
     * value holding inputs by name.
     */
    defaults?(
      name: string,
      reader: Resolver<Context, Sections>,
    ): Promise<readonly OptionSource[]>;
    /**
     * A line closing the unknown-key error.
     */
    unknownNote?: string;
    /**
     * Receives each finding on the options that fails no resolution.
     */
    report: FindingReporter;
    /**
     * A resolver answering some keys in place of this one.
     */
    parent?: {
      /**
       * The resolver answering the delegated keys.
       */
      readonly resolver: Resolver;
      /**
       * Whether `resolver` answers `key`.
       */
      delegates(key: string): boolean;
    };
  },
): InputResolver<Context, Sections> {
  type Config = Resolver<Context, Sections>;

  const waits = new Map<string, Set<string>>();

  const readInput = createSourceReader<Config>(input, {
    owner,
    source,
    defaults,
    report,
  });

  async function loadSection(
    key: string,
    reader?: string,
  ): Promise<KeyedSection<Config>> {
    const keyed = await sections.load(key);

    if (keyed === undefined) {
      throw new Error(
        reader === undefined
          ? `Unknown config key "${key}"`
          : `Unknown config key "${key}", read by "${reader}"`,
      );
    }

    if (keyed.input !== undefined && keyed.section.declaration === undefined) {
      throw new Error(
        `Config key "${key}" names input "${keyed.input}", but its section declares none`,
      );
    }

    if (keyed.input === undefined && keyed.section.declaration !== undefined) {
      throw new Error(
        `Config key "${key}" has a declared section but names no input`,
      );
    }

    return keyed;
  }

  const load = cacheAsync(loadSection);

  async function readKeyInput(key: string, reader: Config): Promise<unknown> {
    if (parent?.delegates(key) === true) {
      return parent.resolver.input(key);
    }

    const { input: name, section } = await load(key);

    if (name === undefined || section.declaration === undefined) {
      return;
    }

    const reading = await readInput(name, section.declaration, reader);

    return reading.entry(name).input;
  }

  async function readKeyOrigin(
    key: string,
    path: OptionPath,
    reader: Config,
    item?: string,
  ): Promise<OptionOrigin> {
    if (parent?.delegates(key) === true) {
      return parent.resolver.origin(key, path, item);
    }

    const { input: name, section } = await load(key);

    if (name === undefined || section.declaration === undefined) {
      return { kind: "declaration" };
    }

    assertUnderInput(path, name);

    const reading = await readInput(name, section.declaration, reader);

    return reading.origin(path, item);
  }

  function findPath(from: string, to: string): string[] | undefined {
    const visited = new Set<string>();

    function walk(key: string, path: string[]): string[] | undefined {
      if (key === to) {
        return path;
      }

      if (!addIfAbsent(visited, key)) {
        return;
      }

      for (const next of waits.get(key) ?? []) {
        const found = walk(next, [...path, next]);

        if (found !== undefined) {
          return found;
        }
      }
    }

    return walk(from, [from]);
  }

  function track(key: string, dependent: Chain<Config>) {
    const cycle = findPath(key, dependent.key);

    if (cycle !== undefined) {
      const trail = [...dependent.trail, dependent.key];
      const entry = indexOf(trail, key);
      const leading = entry === -1 ? [] : trail.slice(0, entry);

      throw new Error(
        `Config keys depend on each other: ${join([...leading, ...cycle, key], " -> ")}`,
      );
    }

    const dependencies = getOrSet(waits, dependent.key, () => {
      return new Set();
    });

    dependencies.add(key);
  }

  function createReader(readKey: (key: string) => Promise<unknown>): Config {
    function resolve<Key extends keyof Sections & string>(
      key: Key,
    ): Promise<Sections[Key]>;
    function resolve(key: string): Promise<unknown> {
      return readKey(key);
    }

    const reader: Config = {
      context,
      resolve,
      input(key) {
        return readKeyInput(key, reader);
      },
      origin(key, path, item) {
        return readKeyOrigin(key, path, reader, item);
      },
    };

    return reader;
  }

  async function compute(
    key: string,
    trail: readonly string[],
  ): Promise<Resolved> {
    const { input: name, section } = await load(key);

    async function readDependency(dependency: string): Promise<unknown> {
      const { value } = await read(dependency, chain);

      return value;
    }

    const config = createReader(readDependency);

    const chain: Chain<Config> = {
      key,
      trail,
      live: new Map(),
      reader: config,
      settled: false,
    };

    try {
      const { declaration } = section;

      const whole = name === undefined || declaration === undefined
        ? undefined
        : await readInput(name, declaration, config);

      const reading = name === undefined ? undefined : whole?.entry(name);

      const value = await section.resolve(reading?.input, config, reading);

      return { value, live: chain.live };
    } finally {
      chain.settled = true;
    }
  }

  const readings = cacheAsync(compute);

  async function isStale({ live }: Resolved): Promise<boolean> {
    for (const [key, value] of live) {
      const fresh = await settle(key, []);

      if (!isSelf(fresh.value, value)) {
        return true;
      }
    }

    return false;
  }

  async function settle(
    key: string,
    trail: readonly string[],
  ): Promise<Resolved> {
    if (parent?.delegates(key) === true) {
      return { value: await parent.resolver.resolve(key), live: new Map() };
    }

    const { section } = await load(key);

    if (section.live) {
      return compute(key, trail);
    }

    const reading = await readings(key, trail);

    if (!(await isStale(reading))) {
      return reading;
    }

    if (readings.value(key) === reading) {
      readings.delete(key);
    }

    return readings(key, trail);
  }

  async function read(
    key: string,
    chain: Chain<Config> | undefined,
  ): Promise<Resolved> {
    const active = chain === undefined || chain.settled ? undefined : chain;

    if (parent?.delegates(key) === true) {
      const reading = await settle(key, []);

      active?.live.set(key, reading.value);

      return reading;
    }

    const refusal = await sections.refuse?.(key, active?.reader ?? reader);

    if (refusal !== undefined) {
      throw new Error(
        active === undefined ? refusal : `${refusal}, read by "${active.key}"`,
      );
    }

    if (active !== undefined) {
      track(key, active);
    }

    const { section } = await load(key, active?.key);

    const reading = await settle(
      key,
      active === undefined ? [] : [...active.trail, active.key],
    );

    if (active !== undefined) {
      if (section.live) {
        active.live.set(key, reading.value);
      } else {
        for (const [live, value] of reading.live) {
          active.live.set(live, value);
        }
      }
    }

    return reading;
  }

  async function findInputFailure(
    name: string,
    declaration: Declaration<unknown, unknown, never>,
  ): Promise<string | undefined> {
    try {
      await readInput(name, declaration, reader);
    } catch (error) {
      if (!isError(error)) {
        throw error;
      }

      return error.message;
    }
  }

  async function validateKeys(names: readonly string[]): Promise<void> {
    const failures: string[] = [];
    const known = new Set<string>();

    for (const key of names) {
      if (parent?.delegates(key) === true) {
        continue;
      }

      const { input: name, section } = await load(key);

      if (name === undefined || section.declaration === undefined) {
        continue;
      }

      for (const stated of [name, ...(section.declaration.formerNames ?? [])]) {
        known.add(stated);
      }

      const failure = await findInputFailure(name, section.declaration);

      if (failure !== undefined) {
        failures.push(failure);
      }
    }

    const unknown = filter(keys(input), (key) => !known.has(key));

    if (unknown.length > 0) {
      const lines = map(unknown, (key) => `Unknown key "${key}"`);

      if (unknownNote !== undefined) {
        lines.push(unknownNote);
      }

      failures.push(`Invalid ${source}:\n${join(lines, "\n")}`);
    }

    if (failures.length > 0) {
      throw new Error(join(failures, "\n\n"));
    }
  }

  async function readValue(key: string): Promise<unknown> {
    const { value } = await read(key, undefined);

    return value;
  }

  function forget() {
    readings.clear();
    waits.clear();
  }

  const reader = createReader(readValue);

  return {
    ...reader,
    validate: validateKeys,
    forget,
  };
}
