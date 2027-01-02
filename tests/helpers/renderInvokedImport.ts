export function renderInvokedImport(specifier: string, name: string) {
  return `import { ${name} } from "${specifier}";\n\nexport const value = ${name}();\n`;
}
