import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";

const appendingGenerator = {
  command: "echo generated >> .runs-generated",
  inputs: "schema/**",
  outputs: ".runs-generated",
};

async function createGeneratorRepository(
  generator: typeof appendingGenerator = appendingGenerator,
) {
  const repository = await createGateRepository();

  const { project, commit } = repository;

  project.write(
    "engrenage.config.ts",
    `export default {
  environments: { src: { execution: { syntax: "2026-10" } } },
  src: { structure: { purpose: "The code." } },
  tooling: { structure: { purpose: "The config." } },
  agents: { gate: { commands: [] } },
  generators: { schema: ${JSON.stringify(generator)} },
};
`,
  );

  project.write("schema/a.graphql", "type Query { a: Int }\n");
  project.write(".runs-generated", "");

  commit("generators");

  loadConfig.refresh(project.root);

  return repository;
}

describe(
  "runGate generators",
  { timeout: measuredTimeout({ secondsAlone: 4.4 }) },
  () => {
    test("runs no generator when the staged files match no input and every output exists", async () => {
      const { project, git } = await createGeneratorRepository();

      project.write("src/index.ts", "export const value: number = 2;\n");

      git("add", "src/index.ts");

      const { failures } = await runGate(await loadConfig(project.root), {
        mode: "staged",
      });

      expect(failures).toEqual([]);

      expect(project.read(".runs-generated")).toBe("");
    });

    test("reruns, once the lockfile changes, only the generators reading dependencies, a workspace's included", async () => {
      const { project, commit } = await createGateRepository();

      function configureGenerator(name: string, readsDependencies: boolean) {
        return {
          [name]: {
            command: `echo ${name} >> .runs-${name}`,
            inputs: "schema/**",
            outputs: `.runs-${name}`,
            readsDependencies,
          },
        };
      }

      const generators = {
        ...configureGenerator("reading", true),
        ...configureGenerator("plain", false),
      };

      project.write(
        "engrenage.config.ts",
        `export default {
  environments: { src: { execution: { syntax: "2026-10" } } },
  src: { structure: { purpose: "The code." } },
  tooling: { structure: { purpose: "The config." } },
  agents: { gate: { commands: [] } },
  generators: ${JSON.stringify(generators)},
  workspaces: { globs: { app: { name: "@scope/app", generators: ${JSON.stringify(generators)} } } },
};
`,
      );

      const outputs = [
        ".runs-reading",
        ".runs-plain",
        "app/.runs-reading",
        "app/.runs-plain",
      ];

      project.write("app/.workspace.json", "{}\n");

      for (const output of outputs) {
        project.write(output, "");
      }

      commit("generators");

      project.write("pnpm-lock.yaml", "lockfileVersion: '9.0'\n");

      loadConfig.refresh(project.root);

      const config = await loadConfig(project.root);

      await runGate(config, { mode: "worktree" });

      expect(map(outputs, (output) => project.read(output))).toEqual([
        "reading\n",
        "",
        "reading\n",
        "",
      ]);
    });

    test("runs the generator whose input a staged deletion matches", async () => {
      const { project, git } = await createGeneratorRepository();

      git("rm", "--quiet", "schema/a.graphql");

      const { failures } = await runGate(await loadConfig(project.root), {
        mode: "staged",
      });

      expect(failures).toEqual([]);

      expect(project.read(".runs-generated")).toBe("generated\n");
    });

    test("runs every generator under --all", async () => {
      const { project } = await createGeneratorRepository();

      await runGate(await loadConfig(project.root), { mode: "all" });

      expect(project.read(".runs-generated")).toBe("generated\n");
    });

    test("fails --all under the name of a generator changing a tracked output", async () => {
      const { project, commit } = await createGeneratorRepository({
        command: "cp schema/a.graphql generated/schema.txt",
        inputs: "schema/**",
        outputs: "generated/schema.txt",
      });

      project.write("generated/schema.txt", "type Query { b: Int }\n");

      commit("stale output");

      const { failures } = await runGate(await loadConfig(project.root), {
        mode: "all",
      });

      expect(failures).toContainEqual({
        step: "schema",
        output: "Outputs out of date with their inputs, regenerated; commit them:\ngenerated/schema.txt",
      });
    });

    test("restages the tracked output a staged run regenerates", async () => {
      const { project, git, commit } = await createGeneratorRepository({
        command: "cp schema/a.graphql generated/schema.txt",
        inputs: "schema/**",
        outputs: "generated/schema.txt",
      });

      project.write("generated/schema.txt", "type Query { a: Int }\n");

      commit("output");

      project.write("schema/a.graphql", "type Query { b: Int }\n");

      git("add", "schema/a.graphql");

      const { failures } = await runGate(await loadConfig(project.root), {
        mode: "staged",
      });

      expect(failures).toEqual([]);

      expect(git("show", ":generated/schema.txt")).toBe(
        "type Query { b: Int }\n",
      );

      expect(git("diff", "--name-only")).toBe("");
    });

    test("reruns the generator whose ignored output a later run changed, once the tree returns to a passed state", async () => {
      const { project } = await createGeneratorRepository({
        command: "cp schema/a.graphql .runs-schema",
        inputs: "schema/**",
        outputs: ".runs-schema",
      });

      const config = await loadConfig(project.root);

      const passed = "type Query {\n  b: Int\n}\n";

      project.write("schema/a.graphql", passed);

      await runGate(config, { mode: "worktree" });

      project.write("schema/a.graphql", "type Query {\n  c: Int\n}\n");

      await runGate(config, { mode: "worktree" });

      project.write("schema/a.graphql", passed);

      const { failures } = await runGate(config, { mode: "worktree" });

      expect(failures).toEqual([]);

      expect(project.read(".runs-schema")).toBe(passed);
    });

    test("fails the gate under the name of a failing generator", async () => {
      const { project, git } = await createGeneratorRepository({
        command: "echo broken; exit 1",
        inputs: "schema/**",
        outputs: ".runs-generated",
      });

      git("rm", "--quiet", "schema/a.graphql");

      const { failures } = await runGate(await loadConfig(project.root), {
        mode: "staged",
      });

      expect(failures).toEqual([{ step: "schema", output: "broken\n" }]);
    });

    test("ends the run at a failing generator without running the other steps", async () => {
      const { project } = await createGeneratorRepository({
        command: "echo broken; exit 1",
        inputs: "schema/**",
        outputs: ".runs-generated",
      });

      project.write("src/index.ts", 'export const value: number = "text";\n');
      project.write("schema/a.graphql", "type Query { b: Int }\n");

      const config = await loadConfig(project.root);

      const worktree = await runGate(config, { mode: "worktree" });

      const all = await runGate(config, { mode: "all" });

      expect(worktree.failures).toEqual([
        { step: "schema", output: "broken\n" },
      ]);

      expect(all.failures).toEqual([{ step: "schema", output: "broken\n" }]);
    });
  },
);
