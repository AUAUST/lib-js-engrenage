import { loadConfig } from "@auaust/engrenage/extensions";

export async function loadStructure(root: string) {
  const config = await loadConfig(root);

  return config.resolve("structure");
}
