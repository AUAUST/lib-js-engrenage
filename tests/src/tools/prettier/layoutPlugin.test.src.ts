import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { parsers } from "prettier/plugins/typescript";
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
import { collectStatementPairs } from "#tools/prettier/utils/collectStatementPairs.ts";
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

describe("layoutPlugin", () => {
  test("pads a declaration Prettier wraps past the print width, and formats its output unchanged", async () => {
    const source = `const before = 1;
const wrapped = [firstArgumentValue, secondArgumentValue, thirdArgumentValue, fourth];
const after = 2;
`;

    const output = await formatWithPrettierConfig(source);

    expect(output).toBe(`const before = 1;

const wrapped = [
  firstArgumentValue,
  secondArgumentValue,
  thirdArgumentValue,
  fourth,
];

const after = 2;
`);

    expect(await formatWithPrettierConfig(output)).toBe(output);
  });

  test("keeps the preprocess of a plugin overriding the same parser", async () => {
    const renaming = {
      parsers: {
        typescript: {
          ...parsers.typescript,
          preprocess(text: string) {
            return text.replaceAll("original", "renamed");
          },
        },
      },
    };

    const output = await formatWithPrettierConfig(
      "const original = {\n  value: 1,\n};\nconst after = original;\n",
      { plugins: [renaming] },
    );

    expect(output).toBe(
      "const renamed = {\n  value: 1,\n};\n\nconst after = renamed;\n",
    );
  });

  test("leaves a prettier-ignore statement without edits", async () => {
    const source = `const before = 1;
// prettier-ignore
const ignored = { a: 1, b: 2, c: 3 };
// prettier-ignore
const kept = [
  1, 2,
];
`;

    expect(await formatWithPrettierConfig(source)).toBe(source);
  });

  test.each([
    [
      "one property",
      "getLinter({ typeAware: false })",
      "getLinter({ typeAware: false })",
    ],
    [
      "two properties",
      "{ first: true, second: false }",
      "{ first: true, second: false }",
    ],
    [
      "existing newlines",
      "{\n typeAware: false,\n}",
      "{\n  typeAware: false,\n}",
    ],
    [
      "three properties",
      "{ first: true, second: false, third: true }",
      "{\n  first: true,\n  second: false,\n  third: true,\n}",
    ],
    [
      "nested objects",
      "{ value: { nested: true } }",
      "{\n  value: { nested: true },\n}",
    ],
    [
      "inline arguments",
      "await run({ first: true }, { second: false })",
      "await run({ first: true }, { second: false })",
    ],
    [
      "multiline arguments",
      "await run({ presets: [] }, {\n performance: { noZodClassic: true },\n})",
      "await run(\n  {\n    presets: [],\n  },\n  {\n    performance: { noZodClassic: true },\n  },\n)",
    ],
    [
      "three-property sibling",
      "[{ short: true }, { a: 1, b: 2, c: 3 }]",
      "[\n  {\n    short: true,\n  },\n  {\n    a: 1,\n    b: 2,\n    c: 3,\n  },\n]",
    ],
    [
      "nested arrays",
      "[[{ short: true }, true], [{\n other: false,\n}, false]]",
      "[\n  [\n    {\n      short: true,\n    },\n    true,\n  ],\n  [\n    {\n      other: false,\n    },\n    false,\n  ],\n]",
    ],
    [
      "constructor arguments",
      "new Config({ first: true }, {\n second: false,\n})",
      "new Config(\n  {\n    first: true,\n  },\n  {\n    second: false,\n  },\n)",
    ],
    [
      "unrelated calls",
      "[first({ short: true }), second({\n other: false,\n})]",
      "[\n  first({ short: true }),\n  second({\n    other: false,\n  }),\n]",
    ],
    [
      "multiline property value siblings",
      "{\n short: { a: 1 },\n long: { b: 1, c: 2, d: 3 },\n}",
      "{\n  short: {\n    a: 1,\n  },\n  long: {\n    b: 1,\n    c: 2,\n    d: 3,\n  },\n}",
    ],
    [
      "inline property value siblings",
      "{\n first: { a: 1 },\n second: { b: 2 },\n}",
      "{\n  first: { a: 1 },\n  second: { b: 2 },\n}",
    ],
    [
      "empty objects",
      "await run({}, {\n enabled: true,\n})",
      "await run(\n  {},\n  {\n    enabled: true,\n  },\n)",
    ],
    [
      "an overflowing value",
      'await run({ short: true }, { longProperty: "a deliberately long value that forces the object to wrap beyond the configured print width" })',
      'await run(\n  {\n    short: true,\n  },\n  {\n    longProperty: "a deliberately long value that forces the object to wrap beyond the configured print width",\n  },\n)',
    ],
  ])("breaks object braces with %s", async (_name, input, output) => {
    const formatted = await formatWithPrettierConfig(
      `export const result = ${input};\n`,
    );

    expect(formatted).toBe(`export const result = ${output};\n`);

    expect(await formatWithPrettierConfig(formatted)).toBe(formatted);
  });

  test("pads cases once a case body spans several lines or a case is padded", async () => {
    const output = await formatWithPrettierConfig(`export function inline(value: string) {
  switch (value) {
    case "a": {
      return 1;
    }
    default: {
      return 2;
    }
  }
}

export function multiline(value: string) {
  switch (value) {
    case "a": {
      return 1;
    }
    default: {
      const doubled = value + value;

      return doubled.length;
    }
  }
}

export function partlyPadded(value: string) {
  switch (value) {
    case "a": {
      return 1;
    }

    case "b": {
      return 2;
    }
    default: {
      return 3;
    }
  }
}
`);

    expect(output).toBe(`export function inline(value: string) {
  switch (value) {
    case "a": {
      return 1;
    }
    default: {
      return 2;
    }
  }
}

export function multiline(value: string) {
  switch (value) {
    case "a": {
      return 1;
    }

    default: {
      const doubled = value + value;

      return doubled.length;
    }
  }
}

export function partlyPadded(value: string) {
  switch (value) {
    case "a": {
      return 1;
    }

    case "b": {
      return 2;
    }

    default: {
      return 3;
    }
  }
}
`);
  });

  test.each([
    [
      "kept declaration groups",
      "let foo;\nlet bar;\nconst baz = 1;\nconst qux = 2;\n",
      "let foo;\nlet bar;\n\nconst baz = 1;\nconst qux = 2;\n",
    ],
    [
      "a declaration before a statement",
      "const bar = {};\nbar.foo();\n",
      "const bar = {};\n\nbar.foo();\n",
    ],
    [
      "a declaration after a statement",
      "let bar;\nbar = 1;\n",
      "let bar;\n\nbar = 1;\n",
    ],
    [
      "a declaration with a trailing comment",
      "let foo; // trailing comment\nconst bar = 1;\n",
      "let foo; // trailing comment\n\nconst bar = 1;\n",
    ],
    [
      "a loop declaration",
      "for (let index = 0; index < 2; index++) {}\n",
      "for (let index = 0; index < 2; index++) {}\n",
    ],
    [
      "awaited statements",
      "async function run() { before();\nawait work();\nafter(); }\n",
      "async function run() {\n  before();\n\n  await work();\n\n  after();\n}\n",
    ],
    [
      "awaited declarations",
      "async function run() {\n  const first = 1;\n  const result = await Promise.resolve(first);\n  const second = result;\n  const third = second;\n  return third;\n}\n",
      "async function run() {\n  const first = 1;\n\n  const result = await Promise.resolve(first);\n\n  const second = result;\n  const third = second;\n\n  return third;\n}\n",
    ],
    [
      "awaited assignments",
      "before();\nresult = await work();\nafter();\n",
      "before();\n\nresult = await work();\n\nafter();\n",
    ],
    [
      "consecutive awaits",
      "await first();\nawait second();\n",
      "await first();\n\nawait second();\n",
    ],
    [
      "nested awaits",
      "before();\nexpect(await runGate(config)).toEqual(1);\nconst result = wrap(await work());\n",
      "before();\nexpect(await runGate(config)).toEqual(1);\n\nconst result = wrap(await work());\n",
    ],
    [
      "yields",
      "function* run() { before();\nyield first();\nyield* second(); }\n",
      "function* run() {\n  before();\n\n  yield first();\n\n  yield* second();\n}\n",
    ],
    [
      "yielded declarations",
      "function* run() { const before = 1;\nconst result = yield work();\nconst after = 2; }\n",
      "function* run() {\n  const before = 1;\n\n  const result = yield work();\n\n  const after = 2;\n}\n",
    ],
    [
      "breaks",
      "while (ready) { before();\nbreak;\nbreak; }\n",
      "while (ready) {\n  before();\n\n  break;\n\n  break;\n}\n",
    ],
    [
      "labeled breaks",
      "outer: while (ready) { before();\nbreak outer; }\n",
      "outer: while (ready) {\n  before();\n\n  break outer;\n}\n",
    ],
    [
      "continues",
      "while (ready) { before();\ncontinue;\nafter(); }\n",
      "while (ready) {\n  before();\n\n  continue;\n\n  after();\n}\n",
    ],
    [
      "returns",
      "function run() { before();\nreturn 1; }\n",
      "function run() {\n  before();\n\n  return 1;\n}\n",
    ],
    [
      "throws",
      "function run() { before();\nthrow error; }\n",
      "function run() {\n  before();\n\n  throw error;\n}\n",
    ],
    [
      "a return after a statement Prettier wraps",
      'function run() {\n  report("a deliberately long message that forces Prettier to wrap this call", value);\n  return value;\n}\n',
      'function run() {\n  report(\n    "a deliberately long message that forces Prettier to wrap this call",\n    value,\n  );\n\n  return value;\n}\n',
    ],
    [
      "blocks",
      "const before = 1;\nif (before) run();\nexport class Foo {}\n",
      "const before = 1;\n\nif (before) run();\n\nexport class Foo {}\n",
    ],
    [
      "imports",
      'import { a } from "a";\nimport { b } from "b";\nrun(a, b);\n',
      'import { a } from "a";\nimport { b } from "b";\n\nrun(a, b);\n',
    ],
    [
      "exports",
      "run();\nexport const a = 1;\nexport const b = 2;\n",
      "run();\n\nexport const a = 1;\nexport const b = 2;\n",
    ],
    [
      "an implementation after its overload",
      "export function run(a: string): void;\nexport function run(a: unknown): void {}\nconst after = 1;\n",
      "export function run(a: string): void;\nexport function run(a: unknown): void {}\n\nconst after = 1;\n",
    ],
  ])("pads %s", async (_name, input, output) => {
    const formatted = await formatWithPrettierConfig(input);

    expect(formatted).toBe(output);

    expect(await formatWithPrettierConfig(formatted)).toBe(formatted);
  });

  test("groups overloads with their implementation, keeping comments attached to the implementation", async () => {
    const output = await formatWithPrettierConfig(`export function pick(value: string): string;

export function pick(value: number): number;

// Picks the value.
export function pick(value: unknown): unknown {
  return value;
}

function other(value: string): string;
/* Other implementation. */

function other(value: unknown): unknown {
  return value;
}
`);

    expect(output).toBe(`export function pick(value: string): string;
export function pick(value: number): number;
// Picks the value.
export function pick(value: unknown): unknown {
  return value;
}

function other(value: string): string;
/* Other implementation. */
function other(value: unknown): unknown {
  return value;
}
`);
  });

  test("keeps the blank line between signatures of different functions", async () => {
    const input = "function a(value: string): string;\n\nfunction b(value: unknown): unknown {\n  return value;\n}\n";

    expect(await formatWithPrettierConfig(input)).toBe(input);
  });
});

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

function createProgram(): TSESTree.Program {
  return {
    type: AST_NODE_TYPES.Program,
    body: [],
    comments: [],
    tokens: [],
    sourceType: "module",
    range: [0, 0],
    loc: {
      start: { line: 1, column: 0 },
      end: { line: 1, column: 0 },
    },
  };
}

describe("collectStatementPairs", () => {
  test("returns the same pairs for one program", () => {
    const program = createProgram();

    expect(collectStatementPairs(program)).toBe(collectStatementPairs(program));
  });

  test("returns distinct pairs for two programs", () => {
    expect(collectStatementPairs(createProgram())).not.toBe(
      collectStatementPairs(createProgram()),
    );
  });
});
