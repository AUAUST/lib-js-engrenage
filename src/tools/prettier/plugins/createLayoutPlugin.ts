import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { format } from "prettier";
import { parsers as acornParsers } from "prettier/plugins/acorn";
import { parsers as babelParsers } from "prettier/plugins/babel";
import { parsers as meriyahParsers } from "prettier/plugins/meriyah";
import { parsers as typescriptParsers } from "prettier/plugins/typescript";

import { isObject } from "@auaust/toolkit";
import { filter, findLast, flatMap } from "@auaust/toolkit/array";
import { mapValues, values } from "@auaust/toolkit/object";

import { applyLayoutEdits } from "#tools/prettier/utils/applyLayoutEdits.ts";
import type { TagDeclaration } from "#project/docs";
import type { LayoutConvention, Plugin } from "#tools/prettier/types";

type Parser = NonNullable<Plugin["parsers"]>[string];

const stockParsers = {
  "typescript": typescriptParsers.typescript,
  "babel-ts": babelParsers["babel-ts"],
  "babel": babelParsers.babel,
  "acorn": acornParsers.acorn,
  "espree": acornParsers.espree,
  "meriyah": meriyahParsers.meriyah,
};

function isProgram(value: unknown): value is TSESTree.Program {
  return (
    isObject(value) && "type" in value && value.type === AST_NODE_TYPES.Program
  );
}

function findParser(
  plugins: readonly Plugin[],
  name: string,
): Parser | undefined {
  return findLast(plugins, (plugin) => {
    return plugin.parsers?.[name] !== undefined;
  })?.parsers?.[name];
}

export function createLayoutPlugin(
  plugins: readonly Plugin[],
  conventions: Readonly<Record<string, LayoutConvention>>,
  tags: readonly TagDeclaration[],
): Plugin {
  const layoutPlugin: Plugin = {
    parsers: mapValues(stockParsers, (stock, name): Parser => {
      const parser = findParser(plugins, name) ?? stock;

      return {
        ...parser,
        // @debt the whole text is reformatted before Prettier reads `rangeStart`, `rangeEnd` and `cursorOffset`, which still point into the unformatted text
        async preprocess(text, options) {
          const source = parser.preprocess === undefined
            ? text
            : await parser.preprocess(text, options);

          const formatted = await format(source, {
            ...options,
            plugins: filter(options.plugins, (plugin) => {
              return plugin !== layoutPlugin;
            }),
          });

          // @debt the `typescript` parser cannot read the Flow syntax the `babel` parser accepts, so such files fail to format
          const program = await typescriptParsers.typescript.parse(
            formatted,
            options,
          );

          if (!isProgram(program)) {
            throw new Error(
              "Prettier's `typescript` parser returned no program",
            );
          }

          const edits = flatMap(values(conventions), (convention) => {
            return convention(program, formatted, {
              printWidth: options.printWidth,
              tabWidth: options.tabWidth,
              tags,
            });
          });

          return applyLayoutEdits(formatted, program, edits);
        },
      };
    }),
  };

  return layoutPlugin;
}
