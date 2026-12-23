import type { DocumentField } from "#metalbrain/records/matching/types/DocumentField.ts";
import type { PreparedText } from "#metalbrain/records/matching/types/PreparedText.ts";

export interface PreparedDocuments<Document> {
  readonly documents: readonly Document[];
  readonly fields: readonly DocumentField<Document>[];
  readonly texts: readonly (readonly PreparedText[])[];
}
