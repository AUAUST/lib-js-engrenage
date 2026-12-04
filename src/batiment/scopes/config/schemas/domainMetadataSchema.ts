import { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";

export const domainMetadataSchema = declareStructureNodes().metadata.domain
  .schema;
