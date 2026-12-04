import { isSelf } from "@auaust/toolkit";
import { keys } from "@auaust/toolkit/object";

import { createInputReader } from "#foundation/options/utils/createInputReader.ts";
import type { InputResolver } from "#foundation/options/apis/InputResolver.ts";
import type { Resolver } from "#foundation/options/apis/Resolver.ts";
import type { WarningReporter } from "#foundation/options/ports/WarningReporter.ts";
import type { InputLayer } from "#foundation/options/types/InputLayer.ts";
import type { KeyedSection } from "#foundation/options/types/KeyedSection.ts";
import type { SectionSource } from "#foundation/options/types/SectionSource.ts";
import type { ValueOrigin } from "#foundation/options/types/ValueOrigin.ts";

interface Reading {
  readonly value: unknown;
  readonly live: ReadonlyMap<string, unknown>;
}

interface Chain<Context> {
  readonly key: string;
  readonly trail: readonly string[];
  readonly live: Map<string, unknown>;
  readonly reader: Resolver<Context>;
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
    source,
    sections,
    defaults,
    unknownNote,
    describeUnknown,
    reporter,
    parent,
  }: {
    /**
     * Where the input comes from, such as a config file, named in
     * validation messages.
     */
    source?: string;
    /**
     * Loads the section of each key, and refuses keys.
     */
    sections: SectionSource<Context>;
    /**
     * The default layers of an input name, highest precedence first.
     */
    defaults?(
      name: string,
      reader: Resolver<Context>,
    ): Promise<readonly InputLayer[]>;
    /**
     * A line closing the unknown-key error when `describeUnknown` leaves
     * a key undescribed.
     */
    unknownNote?: string;
    /**
     * Explains an unknown input key in its error, such as why it was removed.
     */
    describeUnknown?(key: string, value: unknown): string | undefined;
    /**
     * Receives the warnings from applying default layers.
     */
    reporter: WarningReporter;
    /**
     * A resolver answering some keys in place of this one.
     */
    parent?: {
      /**
       * The resolver answering the delegated keys.
       */
      readonly resolver: Resolver<Context>;
      /**
       * Whether `resolver` answers `key`.
       */
      delegates(key: string): boolean;
    };
  },
): InputResolver<Context, Sections> {
  const loaded = new Map<string, Promise<KeyedSection>>();
  const memos = new Map<string, Promise<Reading>>();
  const waits = new Map<string, Set<string>>();

  const inputs = createInputReader(input, {
    source,
    defaults,
    reporter,
  });

  async function loadSection(
    key: string,
    reader: string | undefined,
  ): Promise<KeyedSection> {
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

  function load(key: string, reader?: string): Promise<KeyedSection> {
    const cached = loaded.get(key);

    if (cached !== undefined) {
      return cached;
    }

    const pending = loadSection(key, reader);

    loaded.set(key, pending);

    pending.catch(() => {
      if (loaded.get(key) === pending) {
        loaded.delete(key);
      }
    });

    return pending;
  }

  async function readKeyInput(
    key: string,
    reader: Resolver<Context>,
  ): Promise<unknown> {
    if (parent?.delegates(key) === true) {
      return parent.resolver.input(key);
    }

    const { input: name, section } = await load(key);

    if (name === undefined || section.declaration === undefined) {
      return;
    }

    return inputs.read(name, section.declaration, reader);
  }

  async function readKeyOrigin(
    key: string,
    path: string,
    reader: Resolver<Context>,
  ): Promise<ValueOrigin> {
    if (parent?.delegates(key) === true) {
      return parent.resolver.origin(key, path);
    }

    const { input: name, section } = await load(key);

    return name === undefined || section.declaration === undefined
      ? { layer: "declaration" }
      : inputs.origin(name, path, section.declaration, reader);
  }

  function findPath(from: string, to: string): string[] | undefined {
    const visited = new Set<string>();

    function walk(key: string, path: string[]): string[] | undefined {
      if (key === to) {
        return path;
      }

      if (visited.has(key)) {
        return;
      }

      visited.add(key);

      for (const next of waits.get(key) ?? []) {
        const found = walk(next, [...path, next]);

        if (found !== undefined) {
          return found;
        }
      }
    }

    return walk(from, [from]);
  }

  function track(key: string, dependent: Chain<Context>) {
    const cycle = findPath(key, dependent.key);

    if (cycle !== undefined) {
      const trail = [...dependent.trail, dependent.key];
      const entry = trail.indexOf(key);
      const leading = entry === -1 ? [] : trail.slice(0, entry);

      throw new Error(
        `Config keys depend on each other: ${[...leading, ...cycle, key].join(" -> ")}`,
      );
    }

    const dependencies = waits.get(dependent.key) ?? new Set();

    dependencies.add(key);
    waits.set(dependent.key, dependencies);
  }

  async function compute(
    key: string,
    trail: readonly string[],
  ): Promise<Reading> {
    const { input: name, section } = await load(key);

    async function resolve(dependency: string): Promise<unknown> {
      const { value } = await read(dependency, chain);

      return value;
    }

    // @debt sections and refusals receive the open `Resolver<Context>`, not `Resolver<Context, Sections>`: a generic `Sections` is not assignable to `Section.resolve`'s open resolver, so key reads inside sections are untyped
    function input(dependency: string): Promise<unknown> {
      return readKeyInput(dependency, config);
    }

    function origin(dependency: string, path: string): Promise<ValueOrigin> {
      return readKeyOrigin(dependency, path, config);
    }

    const config: Resolver<Context> = {
      context,
      resolve,
      input,
      origin,
    };

    const chain: Chain<Context> = {
      key,
      trail,
      live: new Map(),
      reader: config,
      settled: false,
    };

    try {
      const { declaration } = section;

      const value = await section.resolve(
        name === undefined || declaration === undefined
          ? undefined
          : await inputs.read(name, declaration, config),
        config,
      );

      return { value, live: chain.live };
    } finally {
      chain.settled = true;
    }
  }

  function memoize(key: string, trail: readonly string[]): Promise<Reading> {
    const pending = compute(key, trail);

    memos.set(key, pending);

    pending.catch(() => {
      if (memos.get(key) === pending) {
        memos.delete(key);
      }
    });

    return pending;
  }

  async function isStale({ live }: Reading): Promise<boolean> {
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
  ): Promise<Reading> {
    if (parent?.delegates(key) === true) {
      return { value: await parent.resolver.resolve(key), live: new Map() };
    }

    const { section } = await load(key);

    if (section.live) {
      return compute(key, trail);
    }

    const pending = memos.get(key) ?? memoize(key, trail);

    const reading = await pending;

    if (!(await isStale(reading))) {
      return reading;
    }

    const current = memos.get(key);

    return current !== undefined && current !== pending
      ? current
      : memoize(key, trail);
  }

  async function read(
    key: string,
    chain: Chain<Context> | undefined,
  ): Promise<Reading> {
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

      known.add(name);

      try {
        await inputs.read(name, section.declaration, reader);
      } catch (error) {
        if (!(error instanceof Error)) {
          throw error;
        }

        failures.push(error.message);
      }
    }

    const unknown = keys(input).filter((key) => !known.has(key));

    if (unknown.length > 0) {
      const descriptions = unknown.map((key) => {
        return describeUnknown?.(key, input[key]);
      });

      const lines = unknown.map((key, index) => {
        const description = descriptions[index];

        return description === undefined
          ? `Unknown key "${key}"`
          : `Unknown key "${key}", ${description}`;
      });

      if (unknownNote !== undefined && descriptions.includes(undefined)) {
        lines.push(unknownNote);
      }

      failures.push(`Invalid ${source ?? "config"}:\n${lines.join("\n")}`);
    }

    if (failures.length > 0) {
      throw new Error(failures.join("\n\n"));
    }
  }

  async function readValue(key: string): Promise<unknown> {
    const { value } = await read(key, undefined);

    return value;
  }

  function readValueInput(key: string): Promise<unknown> {
    return readKeyInput(key, reader);
  }

  function origin(key: string, path: string): Promise<ValueOrigin> {
    return readKeyOrigin(key, path, reader);
  }

  function forget() {
    memos.clear();
    waits.clear();
  }

  const reader: Resolver<Context> = {
    context,
    resolve: readValue,
    input: readValueInput,
    origin,
  };

  function resolve<Key extends keyof Sections & string>(
    key: Key,
  ): Promise<Sections[Key]>;
  async function resolve(key: string): Promise<unknown> {
    return readValue(key);
  }

  return {
    context,
    resolve,
    input: readValueInput,
    origin,
    validate: validateKeys,
    forget,
  };
}
