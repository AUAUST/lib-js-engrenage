// @debt a union of inline object shapes where the TypeScript rule asks for interfaces; the types role's one type per module forced it
export type MarkdownBlock =
  | {
      readonly kind: "heading";
      readonly depth: number;
      readonly name: string;
      readonly start: number;
      readonly end: number;
    }
  | {
      readonly kind: "code" | "list" | "other" | "paragraph" | "table";
      readonly start: number;
      readonly end: number;
    };
