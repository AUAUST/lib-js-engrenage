import type { Extension } from "#project/config/types/Extension.ts";

export type ExtensionOption = Extension | readonly ExtensionOption[];
