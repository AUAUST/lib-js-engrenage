import { printers } from "prettier/plugins/postcss";
import { describe, expect, test } from "vitest";

import { formatWithPrettierConfig } from "#tests/helpers/formatWithPrettierConfig.ts";

const prose = "This colour is used by every surface that sits above the page background, including dialogs, menus and the sticky header.";

const wrapped = `/**
 * This colour is used by every surface that sits above the page background,
 * including dialogs, menus and the sticky header.
 */
`;

describe("stylesheetPlugin", () => {
  test.each(["css", "scss", "less"])(
    "wraps the block comments of %s, and formats its output unchanged",
    async (parser) => {
      const output = await formatWithPrettierConfig(
        `/** ${prose} */\n.a{/** ${prose} */color:red}\n`,
        { parser },
      );

      expect(output).toBe(`${wrapped}.a {
  /**
   * This colour is used by every surface that sits above the page background,
   * including dialogs, menus and the sticky header.
   */
  color: red;
}
`);

      expect(await formatWithPrettierConfig(output, { parser })).toBe(output);
    },
  );

  test("joins lines broken early, and lays out lists and tags as in JSDoc", async () => {
    const output = await formatWithPrettierConfig(
      "/**\n * Broken\n * early.\n * - One\n *   item.\n * @see https://example.com\n */\n.a {\n}\n",
      { parser: "css" },
    );

    expect(output).toBe(
      "/**\n * Broken early.\n * - One item.\n *\n * @see https://example.com\n */\n.a {\n}\n",
    );
  });

  test("wraps the comments of a style block", async () => {
    const output = await formatWithPrettierConfig(
      `<style>\n/** ${prose} */\n.a {\n}\n</style>\n`,
      { parser: "vue" },
    );

    expect(output).toBe(`<style>\n${wrapped}.a {\n}\n</style>\n`);
  });

  test.each([
    ["a plain comment", `/* ${prose} */\n`],
    ["a license comment", `/*! ${prose} */\n`],
    ["a comment after code", `.a {\n  color: red; /** ${prose} */\n}\n`],
    ["a comment before another on its line", `/** ${prose} */ /* b */\n`],
    ["a comment in a selector", ".a /** b */ .c {\n}\n"],
    ["an ignored comment", `/* prettier-ignore */\n/** ${prose} */\n`],
    [
      "a comment in an ignored rule",
      `/* prettier-ignore */\n.a   {\n  /** ${prose} */\n  color:red }\n`,
    ],
    ["a disabled rule", "/**\n * .old {\n *   color: red;\n * }\n */\n"],
    ["a disabled rule on one line", "/** .old { color: red; } */\n"],
    ["disabled declarations", "/**\n * color: red;\n * --size: 1px;\n */\n"],
    ["a disabled at-rule", '/** @import "a.css"; */\n'],
    ["a banner", "/** ==========\n *  Buttons\n *  ========== */\n"],
  ])("keeps %s as written", async (_, source) => {
    expect(await formatWithPrettierConfig(source, { parser: "css" })).toBe(
      source,
    );
  });

  test("wraps prose beside fenced code, kept verbatim, and a closing link", async () => {
    const fence = " *\n * ```css\n * .a {\n *   color: red;\n * }\n * ```\n */\n";

    const output = await formatWithPrettierConfig(
      `/**\n * Broken early; see\n * {@link Foo}\n${fence}`,
      { parser: "css" },
    );

    expect(output).toBe(`/**\n * Broken early; see {@link Foo}\n${fence}`);
  });

  test("keeps the printer of a plugin overriding stylesheets", async () => {
    const output = await formatWithPrettierConfig(
      `/** ${prose} */\n.a { color: red }\n`,
      {
        parser: "css",
        plugins: [
          {
            printers: {
              postcss: {
                ...printers.postcss,
                print(path, ...rest) {
                  return path.node.type === "css-rule"
                    ? "replaced"
                    : printers.postcss.print(path, ...rest);
                },
              },
            },
          },
        ],
      },
    );

    expect(output).toBe(`${wrapped}replaced\n`);
  });
});
