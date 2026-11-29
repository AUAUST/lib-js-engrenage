export interface ResolvedDeclaration {
  readonly kind: "declaration";
  readonly type: string;
  readonly description: string | undefined;
}
