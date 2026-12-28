import { composer, freeze, isNumber, isString, once } from "@auaust/toolkit";
import { includes, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { record } from "@auaust/toolkit/object";

import { resolveRegisteredEnvironments } from "#batiment/environments";
import { declareSection } from "#foundation/options";
import {
  resolveBaselineRuntime,
  resolveNodeRuntime,
  type Runtime,
} from "#project/baseline";
import { listNamespaceEnvironments } from "#project/environments/operations/listNamespaceEnvironments.ts";
import { describeScopedOption } from "#project/environments/utils/describeScopedOption.ts";
import type { ConfigContext, ConfigResolver } from "#project/config";
import type { Execution, ResolvedExecution } from "#project/environments/types";
import type { Directory } from "#types";

function assertExecution(
  name: string,
  { globals, apis, syntax }: Execution,
  scopeDir: Directory,
): void {
  const path = `environments.${name}.execution`;

  const apisOption = describeScopedOption(`${path}.apis`, scopeDir);

  const syntaxOption = describeScopedOption(`${path}.syntax`, scopeDir);

  if (globals === "node" && isString(syntax)) {
    throw new Error(
      `${syntaxOption} is the baseline snapshot ${syntax}, but its globals are Node's: set it to a Node major`,
    );
  }

  if (globals !== "node" && isNumber(syntax)) {
    throw new Error(
      `${syntaxOption} is the Node major ${syntax}, but its globals are not Node's: set globals to "node" or syntax to a baseline snapshot`,
    );
  }

  if (apis === undefined || apis.length === 0) {
    return;
  }

  if (globals !== "isomorphic") {
    throw new Error(
      `${apisOption} only applies to isomorphic globals: the ${globals ?? "unset"} globals already provide or lack these APIs; unset ${path}.apis`,
    );
  }

  if (syntax === undefined) {
    throw new Error(
      `${apisOption} only applies to a baseline runtime: set ${path}.syntax to a baseline snapshot`,
    );
  }
}

function resolveRuntime(
  name: string,
  { globals, syntax }: Execution,
  node: number,
  { scopeDir, reporter }: Pick<ConfigContext, "scopeDir" | "reporter">,
): Runtime | undefined {
  if (globals === undefined) {
    return;
  }

  const subject = describeScopedOption(
    `environments.${name}.execution.syntax`,
    scopeDir,
  );

  if (globals === "node") {
    return resolveNodeRuntime(
      isNumber(syntax) ? syntax : node,
      isNumber(syntax)
        ? subject
        : describeScopedOption("runtime.node", scopeDir),
    );
  }

  return resolveBaselineRuntime(
    isString(syntax) ? syntax : undefined,
    subject,
    reporter,
  );
}

export const executionSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<Readonly<Record<string, ResolvedExecution>>> {
    const [registrations, presets, { node }, entries] = await awaitAll([
      config.resolve("environments"),
      config.resolve("environmentPresets"),
      config.resolve("runtime"),
      listNamespaceEnvironments(config, (kind) => kind.entries === true),
    ]);

    const executed = map(
      resolveRegisteredEnvironments(
        presets,
        registrations,
        config.context.scopeDir,
      ),
      ({ registration, preset }) => {
        const execution: Execution = {
          ...preset.execution,
          ...registration.execution,
        };

        return {
          name: registration.name,
          execution,
          bundled: registration.bundled ?? preset.bundled,
        };
      },
    );

    // @debt `build.tool` is read structurally because `environments` sits below `build`; the bundling capability could live in a lower shared domain
    async function readToolBundled(): Promise<boolean> {
      const tool = await config.resolve("build.tool");

      return tool === false ? false : (tool.bundled ?? false);
    }

    const toolBundled = (
      some(executed, ({ name, bundled }) => {
        return bundled === undefined && includes(entries, name);
      })
    )
      ? await readToolBundled()
      : false;

    return freeze(
      record(
        map(executed, ({ name, execution, bundled }) => {
          assertExecution(name, execution, config.context.scopeDir);

          return [
            name,
            freeze(
              composer.compose(
                {
                  globals: execution.globals,
                  apis: execution.apis ?? [],
                  module: execution.module,
                  bundled: bundled ?? (includes(entries, name) && toolBundled),
                },
                composer.getters({
                  runtime: once(() => {
                    return resolveRuntime(
                      name,
                      execution,
                      node,
                      config.context,
                    );
                  }),
                }),
              ),
            ),
          ] as const;
        }),
      ),
    );
  },
});
