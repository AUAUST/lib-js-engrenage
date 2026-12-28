import {
  getJSDocTags,
  getTextOfJSDocComment,
  resolveModuleName,
  SymbolFlags,
  sys,
} from "typescript";

import { assemble } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import {
  readDocTag,
  readEffectLevel,
  type TagDeclaration,
} from "#project/docs";
import type { EffectHost, EnvironmentEffects } from "#batiment/typescript";
import type { BuildTool } from "#project/build/ports";
import type {
  EnvironmentGlobals,
  ResolvedExecution,
} from "#project/environments";

/**
 * Gives the effect analysis the project's doc tags, and each environment the
 * globals of its host and what the bundler building it replaces, erases and
 * loads through `loaders`.
 *
 * @confined
 */
export function createEffectHost({
  tags,
  globals,
  execution,
  tool,
  loaders,
}: {
  tags: readonly TagDeclaration[];
  globals: Readonly<Record<string, EnvironmentGlobals>>;
  execution: Readonly<Record<string, ResolvedExecution>>;
  tool: BuildTool | false;
  loaders: EnvironmentEffects["loaders"];
}): EffectHost {
  return {
    compiler: {
      SymbolFlags,
      getJSDocTags,
      getTextOfJSDocComment,
      resolveModuleName,
      sys,
    },
    levelOfTag({ name, text }) {
      const read = readDocTag(tags, {
        name,
        text,
        range: [0, 0],
      });

      return read.ok ? readEffectLevel(read.tag) : undefined;
    },
    effectsOf(environment) {
      if (environment === undefined) {
        return {
          globals: [],
          aliases: [],
          erased: {},
          loaders: {},
        };
      }

      const host = getOwn(globals, environment);
      const executed = getOwn(execution, environment);

      const bundler = executed?.bundled === true && tool !== false
        ? tool
        : undefined;

      const replaced = executed?.globals === undefined
        ? undefined
        : bundler?.globals?.[executed.globals];

      return {
        globals: assemble(replaced !== undefined && [replaced], host?.ranks),
        aliases: host?.aliases ?? [],
        erased: bundler?.imports ?? {},
        loaders: bundler === undefined ? {} : loaders,
      };
    },
  };
}
