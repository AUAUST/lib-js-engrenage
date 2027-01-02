import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

export function createTsdownProject({
  config = {},
  files = {},
  manifest = {},
  tsconfig = {},
  compilerOptions = {},
}: {
  config?: Record<string, unknown>;
  files?: Readonly<Record<string, string>>;
  manifest?: Readonly<Record<string, unknown>>;
  tsconfig?: Readonly<Record<string, unknown>>;
  compilerOptions?: Readonly<Record<string, unknown>>;
} = {}) {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@scope/package",
      type: "module",
      ...manifest,
    }),
    "engrenage.config.ts": `export default ${JSON.stringify(withSourceRuntime(config))};\n`,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        outDir: "dist",
        paths: { "@scope/package": ["./src/index.ts"] },
        ...compilerOptions,
      },
      ...tsconfig,
    }),
    "src/index.ts": "export {};\n",
    ...files,
  });
}
