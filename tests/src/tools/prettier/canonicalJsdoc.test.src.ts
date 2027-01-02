import { describe, expect, test } from "vitest";

import {
  every,
  indexOf,
  join,
  map,
  last as toolkitLast,
} from "@auaust/toolkit/array";
import { max, min } from "@auaust/toolkit/math";
import { split, startsWith } from "@auaust/toolkit/string";

import { formatWithPrettierConfig } from "#tests/helpers/formatWithPrettierConfig.ts";
import { wrapParagraph } from "#tools/prettier/utils/wrapParagraph.ts";

function wrapGreedily(words: readonly string[], width: number): string[] {
  const lines: string[] = [];

  for (const word of words) {
    const last = toolkitLast(lines);

    if (last != null && last.length + 1 + word.length <= width) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }

  return lines;
}

function getSpread(lines: readonly string[]): number {
  const lengths = map(lines.slice(0, -1), (line) => line.length);

  return max(...lengths) - min(...lengths);
}

describe("canonicalJsdoc", () => {
  test.each([
    [
      "/** Text. @experimental */\nexport function foo(): void {}\n",
      "/**\n * Text.\n *\n * @experimental\n */\nexport function foo(): void {}\n",
    ],
    [
      "/** Foo */\nexport const foo = 1;\n",
      "/**\n * Foo\n */\nexport const foo = 1;\n",
    ],
    [
      "/** @type {number} */\nexport const foo = 1;\n",
      "/**\n * @type {number}\n */\nexport const foo = 1;\n",
    ],
    [
      "/**\n * @internal\n */\nexport const foo = 1;\n",
      "/** @internal */\nexport const foo = 1;\n",
    ],
    [
      "/**\n * Text\n * @foo\n */\nexport const foo = 1;\n",
      "/**\n * Text\n *\n * @foo\n */\nexport const foo = 1;\n",
    ],
    [
      "/**\n * Foo.\n * @param value Input.\n */\nfunction foo(value: string): void {}\n",
      "/**\n * Foo.\n *\n * @param value - Input.\n */\nfunction foo(value: string): void {}\n",
    ],
    [
      "/**\n * @param value Input.\n * @description Foo.\n */\nfunction foo(value: string): void {}\n",
      "/**\n * @description Foo.\n * @param value - Input.\n */\nfunction foo(value: string): void {}\n",
    ],
  ])("lays out %s", async (source, expected) => {
    const output = await formatWithPrettierConfig(source);

    expect(output).toBe(expected);

    expect(await formatWithPrettierConfig(output)).toBe(output);
  });

  test("wraps a long description more evenly than greedy wrapping, keeping fences and tables verbatim", async () => {
    const description = "Each project reads its own manifest and the shared workspace configuration, overriding inherited options locally, then the resolved settings are validated against every declared schema and handed to the tools in order.";

    const fence = [
      " * ```ts",
      " * resolveWorkspace({ root: process.cwd(), presets: [] });",
      " * ```",
    ];

    const table = [
      " * | Option | Meaning |",
      " * | ------ | ------- |",
      " * | root | The workspace root directory, read once |",
    ];

    const source = join(
      [
        `/** ${description} */`,
        "export function resolve(): void {}",
        "",
        "/**",
        ` * ${description}`,
        " *",
        ...fence,
        " *",
        ...table,
        " */",
        "export function other(): void {}",
        "",
      ],
      "\n",
    );

    const output = await formatWithPrettierConfig(source);

    const lines = split(output, "\n");

    const wrapped = map(lines.slice(1, indexOf(lines, " */")), (line) => {
      return line.slice(3);
    });

    const words = split(description, " ");

    expect(join(wrapped, " ")).toBe(join(words, " "));
    expect(wrapped.length).toBeGreaterThan(2);
    expect(getSpread(wrapped)).toBeLessThan(getSpread(wrapGreedily(words, 77)));

    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(83);
    }

    expect(output).toContain(join([...fence, " *", ...table], "\n"));
    expect(await formatWithPrettierConfig(output)).toBe(output);
  });

  test("keeps a block sharing its line with code and a prettier-ignored block", async () => {
    const source = `const value = foo(/** @__PURE__ */ bar());

// prettier-ignore
/** Ignored. @experimental */
const ignored = 1;
`;

    expect(await formatWithPrettierConfig(source)).toBe(source);
  });

  test("wraps a long text body without hanging indent, the head shortening its first line", async () => {
    const words = split(
      "some long text describing the value passed to the function, which runs well past the print width of the block",
      " ",
    );

    const source = `/**\n * @param   value   ${join(words, " ")}\n */\nfunction foo(value: string): void {}\n`;

    const output = await formatWithPrettierConfig(source);

    const lines = map(
      split(output, "\n").slice(1, indexOf(split(output, "\n"), " */")),
      (line) => line.slice(3),
    );

    expect(lines.length).toBeGreaterThan(1);
    expect(lines[0]).toMatch(/^@param value - some long/);
    expect(every(lines.slice(1), (line) => !startsWith(line, " "))).toBe(true);
    expect(join(lines, " ")).toBe(`@param value - ${join(words, " ")}`);

    for (const line of split(output, "\n")) {
      expect(line.length).toBeLessThanOrEqual(83);
    }

    expect(await formatWithPrettierConfig(output)).toBe(output);
  });

  test("collapses an inline body and keeps a code body verbatim", async () => {
    const source = join(
      [
        "/**",
        " * @example",
        ' *   parse("value");',
        " * parse(",
        ' *       "other");',
        " * @see  https://example.com",
        " */",
        "export function parse(value: string): string {",
        "  return value;",
        "}",
        "",
      ],
      "\n",
    );

    expect(await formatWithPrettierConfig(source)).toBe(
      source.replace("@see  https", "@see https"),
    );
  });

  test("orders tags by their declarations, undeclared tags last", async () => {
    const source = join(
      [
        "/**",
        " * @returns Sum.",
        " * @param b - Second.",
        " * @foo Metadata.",
        " * @param a - First.",
        " */",
        "export function add(a: number, b: number): number {",
        "  return a + b;",
        "}",
        "",
      ],
      "\n",
    );

    expect(await formatWithPrettierConfig(source)).toBe(
      join(
        [
          "/**",
          " * @param b - Second.",
          " * @param a - First.",
          " * @returns Sum.",
          " * @foo Metadata.",
          " */",
          "export function add(a: number, b: number): number {",
          "  return a + b;",
          "}",
          "",
        ],
        "\n",
      ),
    );
  });

  test("keeps a tag its declaration rejects as written", async () => {
    const source = "/**\n * @stable trailing\n */\nexport const foo = 1;\n";

    expect(await formatWithPrettierConfig(source)).toBe(source);
  });

  test("wrapParagraph keeps inline code spans and links whole", () => {
    const words = split(
      "See `a long inline code span` and {@link Foo bar} here.",
      " ",
    );

    const lines = wrapParagraph(words, 10);

    expect(lines).toContain("`a long inline code span`");
    expect(lines).toContain("{@link Foo bar}");
  });

  test("wrapParagraph keeps Markdown links whole", () => {
    const words = split(
      "See [MDN Reference](https://example.com) and [a b][c] now.",
      " ",
    );

    const lines = wrapParagraph(words, 8);

    expect(lines).toContain("[MDN Reference](https://example.com)");
    expect(lines).toContain("[a b][c]");
  });

  test("wrapParagraph leaves no short last line", () => {
    const words = split(
      "Active when vite is installed; owns its cache and registers Vite as a build tool.",
      " ",
    );

    expect(wrapParagraph(words, 75)).toEqual([
      "Active when vite is installed; owns its cache and registers Vite",
      "as a build tool.",
    ]);
  });

  test("wrapParagraph keeps a short paragraph on one line", () => {
    expect(wrapParagraph(["Short."], 75)).toEqual(["Short."]);
  });

  test("wrapParagraph wraps the words after a lone bracket", () => {
    const words = split("See [ and then a few more words.", " ");

    expect(wrapParagraph(words, 10)).toEqual([
      "See [ and",
      "then a few",
      "more words.",
    ]);
  });

  test("wrapParagraph wraps the words after a lone backtick", () => {
    const words = split(
      "See ` and then {@link Foo bar} here and a few more words.",
      " ",
    );

    const lines = wrapParagraph(words, 16);

    expect(join(lines, " ")).toBe(join(words, " "));
    expect(lines).toContain("{@link Foo bar}");
    expect(every(lines, (line) => line.length <= 19)).toBe(true);
  });
});
