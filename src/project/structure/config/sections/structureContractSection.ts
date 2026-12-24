import {
  loadStructureContract,
  type StructureContract,
} from "#batiment/scopes";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

export const structureContractSection = declareSection({
  resolve(_input, config: ConfigResolver): Promise<StructureContract> {
    return loadStructureContract(config.context.languages.fields, {
      reporter: config.context.reporter,
    });
  },
});
