import { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";

export const namespaceMetadataSchema = declareStructureNodes().metadata
  .namespace.schema;
