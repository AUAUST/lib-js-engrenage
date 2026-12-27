import "vitest";

declare module "vitest" {
  interface ProvidedContext {
    readonly sourceExports: Readonly<Record<string, string>> | undefined;
  }
}
