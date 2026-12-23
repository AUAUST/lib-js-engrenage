import { loadDomainContract, type DomainContract } from "#batiment/scopes";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

export const domainContractSection = declareSection({
  resolve(_input, config: ConfigResolver): Promise<DomainContract> {
    return loadDomainContract(config.context.languages.fields, {
      reporter: config.context.reporter,
    });
  },
});
