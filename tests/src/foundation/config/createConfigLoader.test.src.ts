import { expect, test } from "vitest";

import { createConfigLoader } from "#foundation/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

function createLoader() {
  return createConfigLoader({
    name: "other",
    forms: ["root", "directory"],
    createRootCheck: () => {
      return () => false;
    },
    missing: () => "none",
  });
}

test("loads the config of any tool, a project without one keeping the start directory", async () => {
  const project = createTemporaryProject({
    ".config/other.ts": "export default () => ({ value: 1 });\n",
    "src/.gitkeep": "",
  });

  expect(await createLoader().load(project.resolve("src"))).toEqual({
    root: project.root,
    file: project.resolve(".config/other.ts"),
    input: { value: 1 },
  });

  const empty = createTemporaryProject({ "package.json": "{}" });

  expect(await createLoader().load(empty.root)).toEqual({
    root: empty.root,
    file: undefined,
    input: "none",
  });
});

test("keeps the root above `.config/` when loading from it", async () => {
  const project = createTemporaryProject({
    ".config/other.config.ts": "export default {};\n",
  });

  expect(await createLoader().load(project.resolve(".config"))).toMatchObject({
    root: project.root,
  });
});

test("never restores the config a refresh dropped while it was read", async () => {
  const project = createTemporaryProject({
    "other.config.ts": "globalThis.otherReading?.();\nawait globalThis.otherReleased;\n\nexport default { value: 1 };\n",
  });

  const reading = Promise.withResolvers<undefined>();
  const released = Promise.withResolvers<undefined>();

  Object.assign(globalThis, {
    otherReading: () => {
      reading.resolve(undefined);
    },
    otherReleased: released.promise,
  });

  const loader = createLoader();
  const pending = loader.load(project.root);

  await reading.promise;

  project.write("other.config.ts", "export default { value: 2 };\n");
  loader.refresh(project.root);
  released.resolve(undefined);

  await pending;

  expect(await loader.load(project.root)).toMatchObject({
    input: { value: 2 },
  });
});

test("drops the root least recently loaded beyond its bound", async () => {
  const loader = createLoader();

  const { root } = createTemporaryProject({ "package.json": "{}" });

  const first = await loader.load(root, { searchParents: false });

  expect(await loader.load(root, { searchParents: false })).toBe(first);

  for (let index = 0; index < 100; index += 1) {
    await loader.load(`${root}/${index}`, { searchParents: false });
  }

  expect(await loader.load(root, { searchParents: false })).not.toBe(first);
});
