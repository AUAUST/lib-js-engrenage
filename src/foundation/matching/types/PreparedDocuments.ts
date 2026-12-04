import type { DocumentField } from "#foundation/matching/types/DocumentField.ts";
import type { PreparedText } from "#foundation/matching/types/PreparedText.ts";

export interface PreparedDocuments<Document> {
  readonly documents: readonly Document[];
  readonly fields: readonly DocumentField<Document>[];
  readonly texts: readonly (readonly PreparedText[])[];
}
