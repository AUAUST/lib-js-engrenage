import { linkPackage } from "#tests/helpers/linkPackage.ts";

export function linkPrettier(target: string) {
  linkPackage("prettier", target);
}
