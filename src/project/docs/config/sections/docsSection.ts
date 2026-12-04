import { isArray, isFunction, iterable } from "@auaust/toolkit";
import {
  difference,
  intersection,
  isNonEmptyArray,
  map,
} from "@auaust/toolkit/array";
import { entries, freeze, getOwn } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules/index.ts";
import { declareSection } from "#foundation/options/index.ts";
import { docsSchema } from "#project/docs/config/schemas/docsSchema.ts";
import { docBudgets } from "#project/docs/constants.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { DocBudget } from "#project/docs/types/DocBudget.ts";
import type { TagDeclaration } from "#project/docs/types/TagDeclaration.ts";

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

  const sets = await Promise.all(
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

  return sets.flatMap(({ declarations }) => declarations);
}

function assertUniqueNames(
  declarations: readonly TagDeclaration[],
  option: string,
) {
  const seen = new Set<string>();

  for (const { name } of declarations) {
    if (seen.has(name)) {
      throw new Error(
        `${option} declares the doc tag "@${name}" more than once`,
      );
    }

    seen.add(name);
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
    throw new Error(`docs.tags both appends and excludes ${both.join(", ")}`);
  }

  const names = map(contributed, ({ name }) => name);

  const unknown = difference(exclude, names);

  if (isNonEmptyArray(unknown)) {
    throw new Error(
      `docs.tags excludes ${unknown.join(", ")}, which no active extension declares`,
    );
  }

  const appended = new Map(
    iterable.map(append, (declaration) => {
      return [declaration.name, declaration] as const;
    }),
  );

  const kept = contributed
    .filter(({ name }) => !exclude.includes(name))
    .map((declaration) => {
      return appended.get(declaration.name) ?? declaration;
    });

  const added = append.filter(({ name }) => !names.includes(name));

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
    input,
    config: ConfigResolver,
  ): Promise<{
    tags: readonly TagDeclaration[];
    budgets: Readonly<Record<string, DocBudget>>;
    overrun: number;
  }> {
    const {
      tags,
      budgets,
      overrun,
    } = docsSchema.resolve(input, undefined, "docs");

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
