import {
  freeze,
  isArray,
  isFunction,
  isNonEmptyArray,
  iterable,
} from "@auaust/toolkit";
import {
  difference,
  filter,
  flatMap,
  includes,
  intersection,
  join,
  map,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn } from "@auaust/toolkit/object";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import { loadLazy } from "#foundation/modules";
import { declareSection } from "#foundation/options";
import { docsSchema } from "#project/docs/config/schemas/docsSchema.ts";
import { docBudgets } from "#project/docs/constants";
import type { ConfigResolver } from "#project/config";
import type { DocBudget, TagDeclaration } from "#project/docs/types";

type DocBudgetInput = {
  readonly [Key in keyof DocBudget]: DocBudget[Key] | undefined;
};

async function collectTags(
  config: ConfigResolver,
): Promise<readonly TagDeclaration[]> {
  const contributions = await config.context.registry.contributions(
    "docs.tags",
    config,
  );

  const sets = await awaitAll(
    iterable.map(contributions, async ({ entry, extension }) => {
      const set = await loadLazy(entry);

      return {
        source: `${extension.name} (${entry.name})`,
        declarations: isFunction(set) ? await set(config) : set,
      };
    }),
  );

  const sources = new Map<string, string>();

  for (const { source, declarations } of sets) {
    for (const { name } of declarations) {
      const known = sources.get(name);

      if (known !== undefined) {
        throw new Error(
          `The doc tag "@${name}" is declared by both ${known} and ${source}`,
        );
      }

      sources.set(name, source);
    }
  }

  return flatMap(sets, ({ declarations }) => declarations);
}

function assertUniqueNames(
  declarations: readonly TagDeclaration[],
  option: string,
) {
  const seen = new Set<string>();

  for (const { name } of declarations) {
    if (!addIfAbsent(seen, name)) {
      throw new Error(
        `${option} declares the doc tag "@${name}" more than once`,
      );
    }
  }
}

function adjustTags(
  contributed: readonly TagDeclaration[],
  {
    append = [],
    exclude = [],
  }: {
    append?: readonly TagDeclaration[];
    exclude?: readonly string[];
  },
): readonly TagDeclaration[] {
  assertUniqueNames(append, "docs.tags.append");

  const both = intersection(
    map(append, ({ name }) => name),
    exclude,
  );

  if (isNonEmptyArray(both)) {
    throw new Error(`docs.tags both appends and excludes ${join(both, ", ")}`);
  }

  const names = map(contributed, ({ name }) => name);

  const unknown = difference(exclude, names);

  if (isNonEmptyArray(unknown)) {
    throw new Error(
      `docs.tags excludes ${join(unknown, ", ")}, which no active extension declares`,
    );
  }

  const appended = new Map(
    iterable.map(append, (declaration) => {
      return [declaration.name, declaration] as const;
    }),
  );

  const kept = map(
    filter(contributed, ({ name }) => {
      return !includes(exclude, name);
    }),
    (declaration) => {
      return appended.get(declaration.name) ?? declaration;
    },
  );

  const added = filter(append, ({ name }) => !includes(names, name));

  return [...kept, ...added];
}

function completeBudgets(
  given: Readonly<Record<string, DocBudgetInput>>,
): Readonly<Record<string, DocBudget>> {
  const budgets: Record<string, DocBudget> = { ...docBudgets };

  for (const [tier, budget] of entries(given)) {
    const fallback = getOwn(docBudgets, tier);

    const declaration = budget.declaration ?? fallback?.declaration;
    const member = budget.member ?? fallback?.member;
    const require = budget.require ?? fallback?.require;
    const reach = budget.reach ?? fallback?.reach;

    if (
      declaration === undefined ||
      member === undefined ||
      require === undefined ||
      reach === undefined
    ) {
      throw new Error(
        `docs.budgets.${tier} has no default tier, so it needs \`declaration\`, \`member\`, \`require\` and \`reach\``,
      );
    }

    budgets[tier] = freeze({
      declaration,
      member,
      require,
      reach,
    });
  }

  return freeze(budgets);
}

export const docsSection = declareSection({
  declaration: docsSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<{
    tags: readonly TagDeclaration[];
    budgets: Readonly<Record<string, DocBudget>>;
    overrun: number;
  }> {
    const { tags, budgets, overrun } = reading.resolve(undefined);

    const budgeted = { budgets: completeBudgets(budgets), overrun };

    if (isArray(tags)) {
      assertUniqueNames(tags, "docs.tags");

      return freeze({ tags: freeze([...tags]), ...budgeted });
    }

    const contributed = await collectTags(config);

    return freeze({
      tags: freeze(
        tags === undefined ? [...contributed] : adjustTags(contributed, tags),
      ),
      ...budgeted,
    });
  },
});
