import { assemble } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import type { Registry } from "#nexus/extensions/apis";
import type {
  Contribution,
  DeclarationOf,
  EntryOf,
  EntryShape,
  ExtensionShape,
  HookEntry,
  KindOf,
  OfferedNames,
  OwnedDeclaration,
  PayloadOf,
  SlotOf,
} from "#nexus/extensions/types";

export function createRegistry<Extension extends ExtensionShape, Scope>(
  {
    extensions,
    kinds,
    slots,
    leftOut: excluded,
    chooseNames: chooseLoaded,
  }: {
    extensions: readonly Extension[];
    kinds: ReadonlyMap<
      string,
      ReadonlyMap<string, OwnedDeclaration<Extension, unknown>>
    >;
    // @debt the slot policy union is restated here and in `collectExtensions`' slot records
    slots: ReadonlyMap<
      string,
      {
        readonly policy: "list" | "bucket" | "hook";
        readonly order: readonly Contribution<Extension, EntryShape>[];
      }
    >;
    leftOut: ReadonlyMap<
      string,
      readonly Contribution<Extension, EntryShape>[]
    >;
    chooseNames(
      slot: string,
      offered: readonly OfferedNames[],
    ): readonly (readonly string[])[];
  },
  {
    isActive: evaluateActivation,
    explainInactive,
  }: {
    isActive(extension: Extension, scope: Scope): boolean | Promise<boolean>;
    explainInactive?(extension: Extension): string | undefined;
  },
): Registry<Extension, Scope> {
  const names = new Map(
    extensions.map((extension) => [extension.name, extension]),
  );

  function named(name: string): Extension {
    const extension = names.get(name);

    if (extension === undefined) {
      throw new Error(`Unknown extension "${name}"`);
    }

    return extension;
  }

  function explain(extension: Extension): string {
    const explanation = explainInactive?.(extension);

    return explanation === undefined ? "" : `: ${explanation}`;
  }

  async function evaluate(
    extension: Extension,
    scope: Scope,
  ): Promise<boolean> {
    return evaluateActivation(extension, scope);
  }

  async function activate(
    roots: readonly Extension[],
    scope: Scope,
  ): Promise<ReadonlySet<Extension>> {
    const evaluations = new Map<Extension, Promise<boolean>>();
    const visited = new Set<Extension>();
    const active = new Set<Extension>();
    const failures: string[] = [];

    function evaluateOnce(extension: Extension): Promise<boolean> {
      const evaluation = (
        evaluations.get(extension) ?? evaluate(extension, scope)
      );

      evaluations.set(extension, evaluation);

      return evaluation;
    }

    async function visit(extension: Extension): Promise<void> {
      if (visited.has(extension)) {
        return;
      }

      visited.add(extension);

      for (const required of extension.requires ?? []) {
        const dependency = named(required);

        if (await evaluateOnce(dependency)) {
          await visit(dependency);
        } else {
          failures.push(
            `${extension.name} requires ${required}, which is inactive${explain(dependency)}`,
          );
        }
      }
    }

    for (const root of roots) {
      if (!(await evaluateOnce(root))) {
        continue;
      }

      active.add(root);

      await visit(root);
    }

    if (failures.length > 0) {
      throw new Error(failures.join("\n"));
    }

    return active;
  }

  function slotRecord(slot: string) {
    const record = slots.get(slot);

    if (record === undefined) {
      throw new Error(`Unknown slot "${slot}"`);
    }

    return record;
  }

  async function activeOrder(
    slot: string,
    scope: Scope,
    policy?: "bucket" | "hook",
  ): Promise<readonly Contribution<Extension, EntryShape>[]> {
    const record = slotRecord(slot);

    if (policy !== undefined && record.policy !== policy) {
      throw new Error(`Slot "${slot}" is not a ${policy}`);
    }

    const contributors = new Set(
      record.order.map(({ extension }) => extension),
    );

    const active = await activate([...contributors], scope);

    return record.order.filter(({ extension }) => active.has(extension));
  }

  function owner(kind: KindOf<Extension>, key: string): Extension | undefined {
    return kinds.get(kind)?.get(key)?.owner;
  }

  // @debt the per-kind and per-slot maps erase each kind's declaration type and each slot's entry type, so reads cast them back
  function get<Kind extends KindOf<Extension>>(
    kind: Kind,
    key: string,
  ): DeclarationOf<Extension, Kind> | undefined {
    return kinds.get(kind)?.get(key)?.declaration as
      DeclarationOf<Extension, Kind> | undefined;
  }

  function list<Kind extends KindOf<Extension>>(
    kind: Kind,
  ): readonly OwnedDeclaration<Extension, DeclarationOf<Extension, Kind>>[] {
    const declarations = assemble(kinds.get(kind)?.values());

    return freeze(
      declarations as OwnedDeclaration<
        Extension,
        DeclarationOf<Extension, Kind>
      >[],
    );
  }

  function registered<Slot extends SlotOf<Extension>>(
    slot: Slot,
  ): readonly Contribution<Extension, EntryOf<Extension, Slot>>[] {
    const { order } = slotRecord(slot);

    return freeze(
      order as readonly Contribution<Extension, EntryOf<Extension, Slot>>[],
    );
  }

  function leftOut<Slot extends SlotOf<Extension>>(
    slot: Slot,
  ): readonly Contribution<Extension, EntryOf<Extension, Slot>>[] {
    slotRecord(slot);

    const contributed = excluded.get(slot) ?? [];

    return freeze(
      contributed as readonly Contribution<
        Extension,
        EntryOf<Extension, Slot>
      >[],
    );
  }

  function chooseNames(
    slot: SlotOf<Extension>,
    offered: readonly OfferedNames[],
  ): readonly (readonly string[])[] {
    slotRecord(slot);

    return chooseLoaded(slot, offered);
  }

  async function contributions<Slot extends SlotOf<Extension>>(
    slot: Slot,
    scope: Scope,
  ): Promise<readonly Contribution<Extension, EntryOf<Extension, Slot>>[]> {
    const order = await activeOrder(slot, scope);

    return freeze(
      order as readonly Contribution<Extension, EntryOf<Extension, Slot>>[],
    );
  }

  async function select<Slot extends SlotOf<Extension>>(
    slot: Slot,
    name: string,
    scope: Scope,
  ): Promise<Contribution<Extension, EntryOf<Extension, Slot>>> {
    const order = await activeOrder(slot, scope, "bucket");

    const selected = slots
      .get(slot)
      ?.order.find(({ entry }) => entry.name === name);

    if (selected === undefined) {
      const refused = leftOut(slot).find(({ entry }) => entry.name === name);

      if (refused !== undefined) {
        throw new Error(
          `Entry "${name}" of slot "${slot}" belongs to ${refused.extension.name}, of which the project leaves it out`,
        );
      }

      const active = order.map(({ entry }) => entry.name);

      throw new Error(
        `Slot "${slot}" has no entry "${name}"; active entries: ${active.length > 0 ? active.join(", ") : "none"}`,
      );
    }

    if (!order.includes(selected)) {
      throw new Error(
        `Entry "${name}" of slot "${slot}" belongs to ${selected.extension.name}, which is inactive${explain(selected.extension)}`,
      );
    }

    return selected as Contribution<Extension, EntryOf<Extension, Slot>>;
  }

  async function emit<Slot extends SlotOf<Extension>>(
    slot: Slot,
    payload: PayloadOf<EntryOf<Extension, Slot>>,
    scope: Scope,
  ): Promise<void> {
    const order = await activeOrder(slot, scope, "hook");

    for (const { entry } of order) {
      const subscriber = await loadLazy(entry as HookEntry<typeof payload>);

      await subscriber(payload);
    }
  }

  async function isActive(name: string, scope: Scope): Promise<boolean> {
    const extension = named(name);

    const active = await activate([extension], scope);

    return active.has(extension);
  }

  return freeze({
    extensions: freeze([...extensions]),
    owner,
    get,
    list,
    registered,
    leftOut,
    chooseNames,
    contributions,
    select,
    emit,
    isActive,
  });
}
