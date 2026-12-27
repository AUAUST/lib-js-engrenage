import { composer, freeze, isNumber, isString, once } from "@auaust/toolkit";
import { includes, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { record } from "@auaust/toolkit/object";
import type { Reporter } from "@auaust/extendo/reports";

import { resolveRegisteredEnvironments } from "#batiment/environments";
import { declareSection } from "#foundation/options";
import {
  resolveBaselineRuntime,
  resolveNodeRuntime,
  type Runtime,
} from "#project/baseline";
import { listNamespaceEnvironments } from "#project/environments/operations/listNamespaceEnvironments.ts";
import type { ConfigResolver } from "#project/config";
import type { Execution, ResolvedExecution } from "#project/environments/types";

function assertExecution(
  name: string,
  { globals, apis, syntax }: Execution,
): void {
  const path = `environments.${name}.execution`;

  if (globals === "node" && isString(syntax)) {
    throw new Error(
      `${path}.syntax is the baseline snapshot ${syntax}, but its globals are Node's: set it to a Node major`,
    );
  }

  if (globals !== "node" && isNumber(syntax)) {
    throw new Error(
      `${path}.syntax is the Node major ${syntax}, but its globals are not Node's: set globals to "node" or syntax to a baseline snapshot`,
    );
  }

  if (apis === undefined || apis.length === 0) {
    return;
  }

  if (globals !== "isomorphic") {
    throw new Error(
      `${path}.apis only applies to isomorphic globals: the ${globals ?? "unset"} globals already provide or lack these APIs; unset ${path}.apis`,
    );
  }

  if (syntax === undefined) {
    throw new Error(
      `${path}.apis only applies to a baseline runtime: set ${path}.syntax to a baseline snapshot`,
    );
  }
}

function resolveRuntime(
  name: string,
  { globals, syntax }: Execution,
  node: number,
  reporter: Reporter,
): Runtime | undefined {
  if (globals === undefined) {
    return;
  }

  const subject = `environments.${name}.execution.syntax`;

  if (globals === "node") {
    return resolveNodeRuntime(
      isNumber(syntax) ? syntax : node,
      isNumber(syntax) ? subject : "runtime.node",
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
          assertExecution(name, execution);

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
                      config.context.reporter,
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
