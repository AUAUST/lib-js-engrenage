import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { isArray, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

const repositoryRoot = fileURLToPath(new URL("../../", import.meta.url));

const loadedKey = "__engrenageLoadedModules";

const recorder = `import { registerHooks } from "node:module";

globalThis.${loadedKey} = [];

registerHooks({
  load(url, context, nextLoad) {
    globalThis.${loadedKey}.push(url);

    return nextLoad(url, context);
  },
});
`;

/**
 * The URLs of the modules a fresh Node process loads while running `script`,
 * after running `setup`, whose loaded modules it leaves out, in that process.
 */
export async function recordLoadedModules(
  script: string,
  setup = "",
): Promise<readonly string[]> {
  const { stdout } = await promisify(execFile)(
    process.execPath,
    [
      "--import",
      `data:text/javascript,${encodeURIComponent(recorder)}`,
      "--input-type=module",
      "--eval",
      `${setup}\nglobalThis.${loadedKey}.length = 0;\n${script}\nprocess.stdout.write(JSON.stringify(globalThis.${loadedKey}));\n`,
    ],
    { cwd: repositoryRoot, maxBuffer: 64 * 1024 * 1024 },
  );

  const loaded: unknown = JSON.parse(stdout);

  if (!isArray(loaded) || !every(loaded, isString)) {
    throw new Error(`Expected the loaded module URLs, got ${stdout}`);
  }

  return loaded;
}
