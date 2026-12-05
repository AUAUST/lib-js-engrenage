import type { Linter } from "eslint";

import type { Directory } from "#types";

export function createTypeAwareLanguageOptions(
  root: Directory,
): Linter.LanguageOptions {
  return {
    parserOptions: {
      projectService: true,
      // @debt opts out of single-run inference only while typescript-eslint's single-run Programs duplicate the project service's memory (BL-db0db4)
      disallowAutomaticSingleRunInference: true,
      tsconfigRootDir: root,
    },
  };
}
