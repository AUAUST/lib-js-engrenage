import type { ListedScript } from "#project/package/types";

function findSetConflict(
  scripts: readonly ListedScript[],
): readonly ListedScript[] | undefined {
  for (const { script } of scripts) {
    const givers = scripts.filter((listed) => listed.script === script);

    if (
      givers.length > 1 &&
      givers.some(({ promise }) => promise === "pnpm <name>")
    ) {
      return givers;
    }
  }
}

/**
 * The command of each listed script: the commands given to it joined with
 * `&&`, in their order.
 *
 * @throws When a script a script set gives is given more than once, naming
 * what gives it.
 */
export function joinPackageScripts(
  scripts: readonly ListedScript[],
): ReadonlyMap<string, string> {
  const conflict = findSetConflict(scripts);

  if (conflict !== undefined) {
    const [{ script }] = conflict;

    throw new Error(
      `scripts.${script} is given by ${conflict
        .map(({ origin }) => {
          return origin;
        })
        .join(" and ")}, with no precedence between them; rename one of them`,
    );
  }

  const commands = new Map<string, string[]>();

  for (const { script, command } of scripts) {
    commands.set(script, [...(commands.get(script) ?? []), command]);
  }

  return new Map(
    [...commands].map(([script, parts]) => {
      return [script, parts.join(" && ")];
    }),
  );
}
