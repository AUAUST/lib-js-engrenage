import { expect, test } from "vitest";

import { collectLanguages } from "#batiment/languages";

test("takes a language entry holding unset options and unknown fields", () => {
  const entry = {
    name: "toml",
    extensions: [".toml"],
    indexFile: undefined,
    color: "brown",
  };

  const { get } = collectLanguages([
    {
      name: "example",
      contributes: { languages: [entry] },
    },
  ]);

  expect(get("toml")?.extensions).toEqual([".toml"]);
});

test("names the extension, slot and field of a malformed entry", () => {
  expect(() => {
    collectLanguages([
      {
        name: "example",
        contributes: { languages: [{ name: "toml", extensions: [] }] },
      },
    ]);
  }).toThrow(/example[\s\S]*languages[\s\S]*extensions/);
});
