export type MarkdownBlock =
  | {
      readonly kind: "heading";
      readonly depth: number;
      readonly name: string;
      readonly start: number;
      readonly end: number;
    }
  | {
      readonly kind: "code" | "list" | "other" | "paragraph";
      readonly start: number;
      readonly end: number;
    };
