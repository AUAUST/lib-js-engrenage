import { linkPackage } from "#tests/utils/linkPackage.ts";

export function linkPrettier(target: string) {
  linkPackage("prettier", target);
}
